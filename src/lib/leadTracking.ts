/**
 * Report a submitted lead to the ad platforms, from the browser.
 *
 * WHY THIS EXISTS
 *
 * Five components create leads — ContactForm, LeadCaptureForm, the kenteken
 * form, the vehicle wizard and the B2B form — and until now exactly one of
 * them (ContactForm) told anyone about it. Measured against the leads table:
 * 61 from hero_form, 34 from kenteken_form, 28 from hero_wizard, 27 from
 * city_form, and 2 from contact_form. So 150 of 201 leads reached Google Ads
 * as silence, while the account ran Maximize Conversions — a bid strategy
 * deciding where to spend from almost no examples of success.
 *
 * ONE EVENT NAME
 *
 * Everything pushes `lead_form_submit`, so GTM needs one trigger rather than
 * five that drift. ContactForm keeps pushing its original
 * `contact_form_submit` alongside this, because a tag in the container is
 * already listening for that name and renaming it would silently break a
 * thing that currently works.
 *
 * WHAT IS SENT
 *
 * Only what the visitor just typed into the form they submitted, and only on
 * a genuinely successful submission. email and phone reach Google Ads'
 * Enhanced conversions for leads through gtag('set', 'user_data') below —
 * gtag hashes them in the browser. The dataLayer copy is for other tags;
 * nothing in the GTM container reads it for Google Ads.
 * Without the matching consent nothing is queued: the GA4 event needs
 * statistics, everything else (and any email or phone) needs marketing.
 *
 * Never throws. A blocked or missing tag manager is normal — an ad blocker,
 * a declined consent banner — and a lead that was already saved to the
 * database must not surface an error because a pixel was unavailable.
 */

import { toE164NL } from '@/lib/phone';
import { readConsent } from '@/lib/consent';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    oaiq?: ((...args: unknown[]) => void) & { q: unknown[][] };
    /* Microsoft Advertising's UET queue. An array until bat.js loads and
       replaces it with a UET instance — both accept .push(), which is all
       any caller here needs. */
    uetq?: unknown[];
  }
}

export interface LeadConversion {
  /** Matches leads.source: 'hero_form', 'kenteken_form', 'hero_wizard', … */
  source: string;
  email?: string | null;
  phone?: string | null;
  postcode?: string | null;
  city?: string | null;
}

/** Empty strings are as absent as undefined; never send "" as a value. */
const clean = (value: string | null | undefined): string | undefined => {
  const trimmed = typeof value === 'string' ? value.trim() : '';
  return trimmed ? trimmed : undefined;
};

export function reportLeadConversion(lead: LeadConversion): void {
  if (typeof window === 'undefined') return;
  const consent = readConsent();
  if (!consent?.statistics && !consent?.marketing) return;

  const email = clean(lead.email);
  const phone = clean(lead.phone);
  const postcode = clean(lead.postcode);
  const city = clean(lead.city);

  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: 'lead_form_submit',
      lead_source: lead.source,
      ...(consent.marketing && {
        email,
        phone_number: phone,
        /* The shape Facebook Pixel's advanced matching expects. */
        user_data: {
          email_address: email,
          phone_number: phone,
          address: { postal_code: postcode, city },
          external_id: email ?? phone,
        },
      }),
    });

    /* Direct gtag call as well as the dataLayer push: the container is the
       normal path, but a standalone gtag.js has existed on this site before
       and this costs nothing if no gtag is present. */
    if (consent.marketing && typeof window.gtag === 'function') {
      /* Enhanced conversions for leads: user data is set before the
         conversion so Google hashes it and attaches it to that ping. */
      // The phone must be E.164 ("+31611751231"): gtag hashes it as given, and
      // "06 11 75 12 31" hashes to something that matches nobody's upload.
      window.gtag('set', 'user_data', { email, phone_number: toE164NL(phone) ?? undefined });

      // The Google Ads action "Website lead form - submitted". No value here:
      // the action's own default value (set in Google Ads) is the one source
      // of truth, the same for calls, WhatsApp and forms.
      window.gtag('event', 'conversion', {
        send_to: 'AW-18511036958/jFYACMWqspwdEJ6E4PpE',
        transport_type: 'beacon',
      });
    }

    if (consent.statistics && typeof window.gtag === 'function') {
      // GA4 only, so GA4 can mark it a key event. The GTM container has no GA4
      // event tag for this; if one is ever added there, remove this call or
      // every form lead is counted twice. No personal data goes to GA4.
      window.gtag('event', 'generate_lead', {
        send_to: 'G-C4WR7TYCTV',
        lead_source: lead.source,
        transport_type: 'beacon',
      });
    }

    /*
     * Microsoft Advertising. UET reports a conversion as a named event, and
     * the goal in the Bing account has to be configured to listen for this
     * same name — `lead_form_submit`, deliberately identical to the GTM
     * trigger so there is one name to remember rather than two.
     */
    if (!consent.marketing) return;
    window.uetq = window.uetq || [];
    window.uetq.push('event', 'lead_form_submit', {
      event_category: lead.source,
    });

    window.oaiq?.('measure', 'lead_created', { type: 'customer_action' });
  } catch {
    /* Deliberately silent. The lead is already stored; a tracking failure is
       not the visitor's problem and must never reach their screen. */
  }
}
