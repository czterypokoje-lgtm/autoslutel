import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import './framer-theme.css';
import Script from 'next/script';
import { Analytics } from '@vercel/analytics/next';
import ConsentBanner from '@/components/ConsentBanner/ConsentBanner';
import LocalBusinessSchema from '@/components/Schema/LocalBusinessSchema';


import WhatsAppButton from '@/components/WhatsAppButton/WhatsAppButton';
import ChatWidget from '@/components/ChatWidget/ChatWidget';


import { SITE_CONFIG } from '@/config/site.config';
import { IS_KEYFORCARS } from '@/config/install';

/*
 * The two fonts the stylesheet actually uses, self-hosted.
 *
 * They were pulled from fonts.googleapis.com with a plain <link>: a
 * render-blocking stylesheet on a third-party origin, on all 190 pages,
 * needing two preconnects to soften a round trip that next/font removes
 * entirely by serving the woff2 from our own origin.
 *
 * A third family, Big Shoulders Display weight 900, was being downloaded
 * with them and is NOT loaded here, because it never rendered: every
 * font-family token in framer-theme.css asks for "Big Shoulders", and
 * "Big Shoulders Display" is a different family name, so every heading has
 * been falling back to sans-serif while paying for the download. Turning it
 * on is a visible change to every heading on the site and is a design
 * decision, not a cleanup one -- see the token comment in framer-theme.css.
 */
const ibmPlexSans = localFont({
  src: [
    { path: './fonts/ibm-plex-sans-latin-400-normal.woff2', weight: '400' },
    { path: './fonts/ibm-plex-sans-latin-500-normal.woff2', weight: '500' },
    { path: './fonts/ibm-plex-sans-latin-600-normal.woff2', weight: '600' },
    { path: './fonts/ibm-plex-sans-latin-700-normal.woff2', weight: '700' },
  ],
  display: 'swap',
  variable: '--ff-body',
});

const chivo = localFont({
  src: './fonts/chivo-latin-500-normal.woff2',
  weight: '500',
  display: 'swap',
  variable: '--ff-accent',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.domain),
  title: {
    template: '%s | Autosleutel24',
    default: 'Autosleutel Bijmaken of Kwijt? Op Locatie | Autosleutel24',
  },
  description: `Autosleutel bijmaken of alle sleutels kwijt? Onze mobiele monteurs komen direct naar u toe in de Randstad. Schadevrij openen & inleren. Bel direct!`,
  alternates: {
    canonical: SITE_CONFIG.domain,
    languages: {
      'nl-NL': SITE_CONFIG.domain,
      'x-default': SITE_CONFIG.domain,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'nl_NL',
    url: SITE_CONFIG.domain,
    siteName: SITE_CONFIG.name,
    title: 'Autosleutel Bijmaken & Programmeren | Mobiele Specialist 24/7',
    description: 'Mobiele autosleutelspecialist voor alle merken. Utrecht, Amsterdam, Almere & omstreken. Zelfde dag. Goedkoper dan dealer. Bel nu.',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Autosleutel24 — Mobiele Autosleutelspecialist Utrecht Amsterdam' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Autosleutel Bijmaken & Programmeren | Autosleutel24',
    description: 'Mobiele autosleutelspecialist voor alle merken. 24/7 service. Bel 06 11 75 12 31',
    images: ['/og-image.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: [
      { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  verification: {
    yandex: '94f695ae8808f677',
    // Google Merchant Center: online store claim (22-10-2026).
    google: '9pB-P7HYgyVPFmvO7frcVHpa9y7Lv4lYy5zvjbiXXaU',
  },
  // Google Search Console: verify via the HTML-tag method in GSC (Settings → Ownership verification → HTML tag)
  // Paste the <meta name="google-site-verification" content="..."> tag directly in this <head> block
};

// LocalBusiness schema removed. Now handled dynamically in page components.

// ── WebSite Schema (enables Google Sitelinks Searchbox) ──
const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_CONFIG.domain}/#website`,
  name: SITE_CONFIG.name,
  url: SITE_CONFIG.domain,
  description: 'Mobiele autosleutelspecialist — alle merken — 24/7',
  inLanguage: 'nl-NL',
  publisher: { '@id': `${SITE_CONFIG.domain}/#localbusiness` },
  // SearchAction removed — Next.js has no ?s= endpoint; prevents schema error in GSC
};

import { GlobalHeader, GlobalFooter, GlobalStickyBar, GlobalWidgets } from '@/components/LayoutManager';
import PhoneConversionTracker from '@/components/PhoneConversionTracker';
import AdParameterTracker from '@/components/Tracking/AdParameterTracker';
import AdVisitBeacon from '@/components/Tracking/AdVisitBeacon';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  if (IS_KEYFORCARS) {
    return (
      <html lang="nl" className={`${ibmPlexSans.variable} ${chivo.variable}`}>
        <body>{children}</body>
      </html>
    );
  }
  return (
    <html lang="nl" className={`${ibmPlexSans.variable} ${chivo.variable}`}>
      <head>
        {/*
          ── CONSENT MODE v2 DEFAULTS ──
          Must be a plain <script> (not next/script) and must run BEFORE the GTM
          and gtag tags below, so no advertising or analytics storage is created
          until the visitor actually accepts. `wait_for_update` gives the CMP
          time to send the real choice. Required by GDPR/AVG art. 6 and the
          Telecommunicatiewet 11.7a, and by Google's EU user consent policy —
          defaulting to "granted" puts the Ads account at risk.
        */}
        {/*
          Microsoft Clarity is loaded from src/lib/consent.ts only after the
          visitor accepts statistics cookies. It records sessions and is not
          Consent Mode aware, so unlike the Google tags it cannot be allowed to
          start and simply withhold storage.
        */}

        <meta name="theme-color" content="#0d2137" />
        {/* ── BUSINESS META TAGS — Open Graph extensions ── */}
        <meta property="business:contact_data:street_address" content={SITE_CONFIG.address.street} />
        <meta property="business:contact_data:locality" content={SITE_CONFIG.address.city} />
        <meta property="business:contact_data:postal_code" content={SITE_CONFIG.address.postal} />
        <meta property="business:contact_data:country_name" content="Nederland" />
        <meta property="business:contact_data:phone_number" content={SITE_CONFIG.phoneTel} />
        <meta property="business:contact_data:email" content={SITE_CONFIG.email} />
        <meta property="business:contact_data:website" content={SITE_CONFIG.domain} />

        {/* ── SERVICE TYPE META ── */}
        <meta name="classification" content="Autosleutelspecialist, Slotenmaker, Auto Locksmith" />
        <meta name="category" content="Automotive, Locksmith Services, Mobile Car Key Programming" />
        <meta name="coverage" content="Utrecht, Amsterdam, Almere, Amersfoort, Nederland" />
        {/* distribution, rating, revisit-after removed — not recognised by Google, add noise to head */}

        {/* ── GOOGLE BUSINESS PROFILE LINK ── */}
        <link rel="me" href={SITE_CONFIG.social.google} />

      </head>
      <body>
        {/* Keep JSON-LD with the other structured data, outside the extension-managed head. */}
        <script
          id="schema-website"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
        {/* The one full description of the business; every other page's markup refers to it by @id. */}
        <LocalBusinessSchema />
        <Script id="consent-defaults">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('consent','default',{
              ad_storage:'denied',
              ad_user_data:'denied',
              ad_personalization:'denied',
              analytics_storage:'denied',
              functionality_storage:'granted',
              security_storage:'granted',
              personalization_storage:'denied',
              wait_for_update: 500
            });
            gtag('set','ads_data_redaction', true);
            gtag('set','url_passthrough', true);
          `}
        </Script>
        {/*
          Google Tag Manager, Google Ads, Microsoft UET and Clarity are not in
          this file. src/lib/consent.ts adds each one only after the visitor
          accepts its category, on the production hostname and never on /admin.
          There is no GTM <noscript> iframe either: a browser without JavaScript
          cannot show the banner, so it cannot have consented.
        */}

        {/*
          Microsoft Advertising has its own consent channel. Queued before the
          tag can load, for the same reason as the Google defaults above; the
          real "granted" comes from applyConsent() in src/lib/consent.ts.
        */}
        <Script id="uet-consent-default" strategy="beforeInteractive">
          {`
            window.uetq = window.uetq || [];
            window.uetq.push('consent', 'default', { ad_storage: 'denied' });
          `}
        </Script>
        {/*
          GA4 (G-C4WR7TYCTV) is no longer loaded here directly — it's now
          configured as a "Google Tag" inside the GTM container itself
          (GTM-PRT75SWX), which runs its own gtag-compatible runtime. Loading
          both would double-fire every pageview and event: one hit from this
          script, one from GTM's copy, doubling every number in GA4 for no
          reason.

          The Google Ads "Click to call" conversion used to be reported from
          a window.gtag_report_conversion() defined here, called directly from
          PhoneConversionTracker with preventDefault() first — so the actual
          phone call only happened inside that call's callback. If the
          callback never ran (and it stopped running once the standalone
          gtag.js above was removed), the click just did nothing: no call, no
          error. That function and its call site are gone; the "Click to
          call" tag already exists in GTM itself, wired to the click_to_call
          dataLayer event PhoneConversionTracker still sends on every tel:
          click, everywhere on the site.
        */}

        <AdParameterTracker />
        <AdVisitBeacon />
        <PhoneConversionTracker />
        
        <GlobalHeader />
        {children}
        <GlobalFooter />
        <GlobalWidgets>
          <WhatsAppButton />
          <ChatWidget />
        </GlobalWidgets>
        <GlobalStickyBar />
        <GlobalWidgets>
          <ConsentBanner />
        </GlobalWidgets>
        {/*
          Vercel Web Analytics — the traffic number that does not depend on
          consent.

          Since the consent banner went in on 31 August, Google Analytics has
          only received anonymous pings, and this site is far below the volume
          Google needs to model those into a user count — so GA4 has reported
          zero active users while real customers kept arriving. This counts
          page views without a cookie or any device identifier, so it needs no
          consent under the AVG and sees every visitor rather than only those
          who accept. GA4 stays where it is for the funnel and Ads attribution
          it does when consent is granted; this is the number to trust for
          "how many people actually came".

          Inside GlobalWidgets so it never mounts on /admin — the CRM is staff
          traffic and has no business in the site's visitor numbers, the same
          reason the GTM snippet above is gated to the production hostname.
        */}
        <GlobalWidgets>
          <Analytics />
        </GlobalWidgets>
      </body>
    </html>
  );
}
