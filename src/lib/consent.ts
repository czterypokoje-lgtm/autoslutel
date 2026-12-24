/**
 * Consent state — replaces the iubenda Cookie Solution.
 *
 * Three categories. "necessary" is always on and covers nothing that stores
 * personal data; the other two are opt-in and start denied, which is what the
 * AVG (and the Telecommunicatiewet art. 11.7a) requires for a Dutch audience.
 *
 * The stored record is versioned: bump CONSENT_VERSION whenever the categories
 * or the banner wording change, and every visitor is asked again — you cannot
 * rely on consent given for a different set of purposes.
 */

// 3: Microsoft Advertising in the shop. The service site and the shop share this record, so the number is the same in both.
export const CONSENT_VERSION = 3;
export const CONSENT_KEY = 'as24_consent';
/** Mirrors the choice into a cookie so the server could read it later if needed. */
export const CONSENT_COOKIE = 'as24_consent';
/** How long a choice stands before we ask again. AVG has no fixed term; 6 months is common practice. */
export const CONSENT_MAX_AGE_DAYS = 182;

export interface ConsentState {
  version: number;
  /** ISO timestamp — this is the proof that consent was given, and when. */
  at: string;
  statistics: boolean;
  marketing: boolean;
}

export const DENIED: Omit<ConsentState, 'at' | 'version'> = {
  statistics: false,
  marketing: false,
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
    oaiq?: ((...args: unknown[]) => void) & { q: unknown[][] };
    uetq?: unknown[];
  }
}

/**
 * The choice as recorded in the cookie: "10" is statistics yes, marketing no.
 *
 * The fallback for every device where localStorage is not available. It
 * carries no timestamp — the cookie's own max-age is what expires it.
 */
function readConsentCookie(): ConsentState | null {
  if (typeof document === 'undefined') return null;

  const raw = document.cookie
    .split('; ')
    .find((c) => c.startsWith(`${CONSENT_COOKIE}=`))
    ?.slice(CONSENT_COOKIE.length + 1);

  const value = raw ? decodeURIComponent(raw) : '';
  if (!/^[01]{2}$/.test(value)) return null;

  return {
    version: CONSENT_VERSION,
    at: new Date().toISOString(),
    statistics: value[0] === '1',
    marketing: value[1] === '1',
  };
}

/** Reads the stored choice, or null when the visitor has not decided yet. */
export function readConsent(): ConsentState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return readConsentCookie();
    const parsed = JSON.parse(raw) as ConsentState;

    // A record from an older wording is not consent for the current one.
    if (parsed.version !== CONSENT_VERSION) return null;

    const ageDays =
      (Date.now() - new Date(parsed.at).getTime()) / (1000 * 60 * 60 * 24);
    if (!Number.isFinite(ageDays) || ageDays > CONSENT_MAX_AGE_DAYS) return null;

    return parsed;
  } catch {
    // Private mode, blocked storage, corrupt JSON — try the cookie instead.
    return readConsentCookie();
  }
}

export function writeConsent(choice: { statistics: boolean; marketing: boolean }): ConsentState {
  const previous = readConsent();
  const state: ConsentState = {
    version: CONSENT_VERSION,
    at: new Date().toISOString(),
    statistics: choice.statistics,
    marketing: choice.marketing,
  };
  /*
   * The cookie is written first, and separately.
   *
   * These used to share one try block with localStorage first, so on a device
   * where localStorage throws — Safari in private browsing, or storage blocked
   * for an insecure origin — the write failed before the cookie line ran and
   * nothing was recorded at all. The banner then came back on every single
   * page load, with no way for the visitor to ever get rid of it.
   */
  try {
    const maxAge = CONSENT_MAX_AGE_DAYS * 24 * 60 * 60;
    document.cookie = `${CONSENT_COOKIE}=${encodeURIComponent(
      `${state.statistics ? 1 : 0}${state.marketing ? 1 : 0}`
    )};path=/;max-age=${maxAge};SameSite=Lax`;
  } catch {
    // Cookies blocked as well; the choice still applies for this page view.
  }

  try {
    window.localStorage.setItem(CONSENT_KEY, JSON.stringify(state));
  } catch {
    // Storage unavailable — the cookie above is the record.
  }
  applyConsent(state);
  notifyConsentChanged();

  /*
   * Consent withdrawn while the scripts are already running. A loaded script
   * cannot be unloaded, so Clarity is told to stop and the page is reloaded:
   * the fresh document reads the new choice and never loads them.
   */
  const withdrawn =
    (previous?.statistics && !state.statistics) || (previous?.marketing && !state.marketing);
  if (withdrawn) {
    if (!state.statistics) window.clarity?.('stop');
    window.location.reload();
  }
  return state;
}

/** Campaign labels of this visit (PhoneConversionTracker), only kept with marketing consent. */
export const AD_SOURCE_KEY = 'as24_ad_source';

/*
 * First-party cookies of the tags below, per category, plus our own ad-click
 * cookies. Third-party cookies (IDE, MUID, CLID) are on the providers' domains
 * and cannot be removed from here.
 */
const STATISTICS_COOKIES = /^(_ga|_ga_.+|_clck|_clsk)$/;
const MARKETING_COOKIES =
  /^(_gcl_.+|_uetsid|_uetvid|_fbp|_fbc|__oppref|__oppcref|__obref|as24_clickid|gclid|wbraid|gbraid|msclkid)$/;

/** Removes the cookies of every category the visitor has not (or no longer) accepted. */
export function clearRefusedCookies(state: ConsentState | null): void {
  if (typeof document === 'undefined') return;
  try {
    const root = window.location.hostname.replace(/^www\./, '');
    for (const pair of document.cookie.split('; ')) {
      const name = pair.split('=')[0];
      const refused =
        (!state?.statistics && STATISTICS_COOKIES.test(name)) ||
        (!state?.marketing && MARKETING_COOKIES.test(name));
      if (!refused) continue;
      // Host-only and on the root domain: the tags use the second, our own code the first.
      document.cookie = `${name}=;path=/;max-age=0`;
      document.cookie = `${name}=;path=/;domain=.${root};max-age=0`;
    }
    if (!state?.marketing) window.sessionStorage.removeItem(AD_SOURCE_KEY);
  } catch {
    // Storage blocked: then there is nothing to remove either.
  }
}

function gtag(..._args: unknown[]) {
  window.dataLayer = window.dataLayer || [];
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments);
}

/**
 * Pushes the choice into Google Consent Mode v2 and starts any script that was
 * held back. Safe to call repeatedly.
 */
export function applyConsent(state: ConsentState | null): void {
  if (typeof window === 'undefined') return;

  const statistics = state?.statistics ?? false;
  const marketing = state?.marketing ?? false;

  gtag('consent', 'update', {
    analytics_storage: statistics ? 'granted' : 'denied',
    ad_storage: marketing ? 'granted' : 'denied',
    ad_user_data: marketing ? 'granted' : 'denied',
    ad_personalization: marketing ? 'granted' : 'denied',
  });

  /*
   * Microsoft Advertising, from the same decision.
   *
   * UET has its own consent channel and does not read Google's, so without
   * this the Bing tag would sit on the 'denied' default forever and every
   * conversion it measured would be unattributed. Pushed here rather than in
   * its own listener so one banner choice can never leave the two networks
   * disagreeing about what the visitor allowed.
   */
  window.uetq = window.uetq || [];
  window.uetq.push('consent', 'update', {
    ad_storage: marketing ? 'granted' : 'denied',
  });

  // Let GTM trigger tags that wait for a decision.
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: 'consent_update',
    consent_statistics: statistics,
    consent_marketing: marketing,
  });

  clearRefusedCookies(state);

  if (statistics) {
    loadTagManager();
    loadClarity();
  }
  if (marketing) {
    loadGoogleAds();
    loadUet();
    loadOpenAIPixel();
  }
}

/*
 * The third-party tags. None of them is in the page until the visitor accepts
 * its category: with Consent Mode alone they still loaded and sent "cookieless"
 * requests to Google and Microsoft after a refusal, and Clarity recorded.
 *
 * Production hostname only, so previews and localhost never count as visitors,
 * and never on /admin: the CRM is staff traffic.
 */
function mayLoadTags(): boolean {
  return (
    PROD_HOSTNAMES.includes(window.location.hostname) &&
    !window.location.pathname.startsWith('/admin')
  );
}

function addScript(id: string, src: string): HTMLScriptElement {
  const s = document.createElement('script');
  s.id = id;
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
  return s;
}

/**
 * Google Tag Manager, with GA4 (G-C4WR7TYCTV) inside it.
 *
 * Under statistics, not marketing, because the container also carries its own
 * Microsoft Clarity tag (project y6cltt94dd, seen in version 13). That tag does
 * not wait for Consent Mode: it is what kept recording after "Weigeren".
 */
function loadTagManager(): void {
  if (!mayLoadTags() || document.getElementById('as24-gtm')) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  addScript('as24-gtm', 'https://www.googletagmanager.com/gtm.js?id=GTM-PRT75SWX');
}

/** Google Ads gtag.js (AW-18511036958), next to GTM so conversions do not depend on the container. */
function loadGoogleAds(): void {
  if (!mayLoadTags() || document.getElementById('as24-gads')) return;
  gtag('js', new Date());
  // Page views on, so the tag shows as active and remarketing lists fill.
  gtag('config', 'AW-18511036958', { allow_enhanced_conversions: true });
  addScript('as24-gads', 'https://www.googletagmanager.com/gtag/js?id=AW-18511036958');
}

/** Microsoft Advertising UET (ti 97270067): its standard loader. */
function loadUet(): void {
  if (!mayLoadTags() || document.getElementById('as24-uet')) return;
  const ts = Date.now();
  addScript('as24-uet', 'https://bat.bing.net/bat.js?ti=97270067').onload = () => {
    const w = window as unknown as {
      uetq: unknown;
      UET?: new (options: object) => { push: (event: string) => void };
    };
    if (!w.UET) return;
    const uet = new w.UET({ ti: '97270067', enableAutoSpaTracking: true, ts, q: w.uetq });
    w.uetq = uet;
    uet.push('pageLoad');
  };
}

/**
 * Microsoft Clarity records sessions and is not Consent Mode aware, so unlike
 * the Google tags it must not be loaded at all until the visitor agrees.
 */
const CLARITY_ID = 'y9gjejwp8z';
let clarityRequested = false;

const PROD_HOSTNAMES = ['www.autosleutel24.nl', 'autosleutel24.nl'];

export function loadClarity(): void {
  if (typeof window === 'undefined' || clarityRequested) return;
  if (!PROD_HOSTNAMES.includes(window.location.hostname)) return;
  if (document.getElementById('ms-clarity')) return;
  clarityRequested = true;

  const s = document.createElement('script');
  s.id = 'ms-clarity';
  s.async = true;
  s.src = `https://www.clarity.ms/tag/${CLARITY_ID}`;
  document.head.appendChild(s);
}

/**
 * OpenAI Ads Manager pixel (ads.openai.com). Same reasoning as Clarity above:
 * it is a marketing/ad-matching pixel, not a Consent-Mode-aware Google tag,
 * so it must not load at all until marketing consent is actually granted —
 * loading it under "denied" would defeat the point of asking.
 */
const OPENAI_PIXEL_ID = '88ci7ALEwxU73NJc95KEpo';
let openaiPixelRequested = false;

export function loadOpenAIPixel(): void {
  if (typeof window === 'undefined' || openaiPixelRequested) return;
  if (!PROD_HOSTNAMES.includes(window.location.hostname)) return;
  if (window.oaiq) return;
  openaiPixelRequested = true;

  const q = ((...args: unknown[]) => {
    q.q.push(args);
  }) as { q: unknown[][] } & ((...args: unknown[]) => void);
  q.q = [];
  window.oaiq = q;

  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://bzrcdn.openai.com/sdk/oaiq.min.js';
  document.head.appendChild(s);

  window.oaiq('init', { pixelId: OPENAI_PIXEL_ID });
}

/** Opens the preferences panel from anywhere (footer link, cookie policy page). */
export const OPEN_PREFERENCES_EVENT = 'as24:open-consent';

export function openConsentPreferences(): void {
  window.dispatchEvent(new CustomEvent(OPEN_PREFERENCES_EVENT));
}

/* ──────────────────────────────────────────────────────────────────────────
   External store
   ──────────────────────────────────────────────────────────────────────────
   The stored choice lives in localStorage, which does not exist during SSR.
   Reading it in an effect and calling setState causes a cascading render
   (react-hooks/set-state-in-effect), so it is exposed as an external store
   for useSyncExternalStore instead.

   getSnapshot must return a stable reference or React re-renders forever,
   hence the cache — it is refreshed only when the choice actually changes.
   ────────────────────────────────────────────────────────────────────────── */

const CONSENT_CHANGED_EVENT = 'as24:consent-changed';

let snapshot: ConsentState | null = null;
let snapshotLoaded = false;

function refreshSnapshot(): void {
  snapshot = readConsent();
  snapshotLoaded = true;
}

export function subscribeConsent(onChange: () => void): () => void {
  const handler = () => {
    refreshSnapshot();
    onChange();
  };
  window.addEventListener(CONSENT_CHANGED_EVENT, handler);
  return () => window.removeEventListener(CONSENT_CHANGED_EVENT, handler);
}

export function getConsentSnapshot(): ConsentState | null {
  if (!snapshotLoaded) refreshSnapshot();
  return snapshot;
}

/** Server render has no stored choice, so the banner is never in the SSR HTML. */
export function getConsentServerSnapshot(): ConsentState | null {
  return null;
}

function notifyConsentChanged(): void {
  refreshSnapshot();
  window.dispatchEvent(new CustomEvent(CONSENT_CHANGED_EVENT));
}
