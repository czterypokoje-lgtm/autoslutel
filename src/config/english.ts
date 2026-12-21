import { SITE_CONFIG } from '@/config/site.config';

/*
 * The English pages, for English-language ads aimed at expats.
 *
 * Four Dutch pages have an English version under /en/. The English text is a
 * translation of the Dutch page, not new copy: no claim, price or review
 * appears on an English page that is not on the Dutch one. Shared components
 * take an optional `lang` prop that defaults to 'nl', so every Dutch page
 * renders exactly as it did before.
 *
 * Phone numbers, WhatsApp links, forms, element ids and conversion events are
 * the same on both languages. What a form sends to /api/leads stays in Dutch,
 * so a lead from an English page looks like any other lead in the CRM.
 */

export type Lang = 'nl' | 'en';

/** Dutch page → its English version. Only these four have one. */
export const ENGLISH_PAGES: Record<string, string> = {
  '/autosleutel-kwijt': '/en/car-key-lost',
  '/diensten/autosleutel-bijmaken': '/en/spare-car-key',
  '/contactslot-draait-niet': '/en/ignition-lock-repair',
  '/autosleutel-werkt-niet': '/en/car-key-not-working',
};

/** English page → its Dutch original. */
export const DUTCH_PAGES: Record<string, string> = Object.fromEntries(
  Object.entries(ENGLISH_PAGES).map(([nl, en]) => [en, nl]),
);

export function isEnglishPath(pathname: string): boolean {
  return pathname === '/en' || pathname.startsWith('/en/');
}

/**
 * hreflang alternates for a page that exists in both languages, for
 * `metadata.alternates.languages`. x-default stays on the Dutch page: the
 * site is Dutch, and a visitor whose language is neither gets that one.
 * Pages without an English version keep their Dutch-only alternates.
 */
export function languageAlternates(dutchPath: string): Record<string, string> {
  const nl = `${SITE_CONFIG.domain}${dutchPath}`;
  const en = ENGLISH_PAGES[dutchPath];
  return en
    ? { 'nl-NL': nl, en: `${SITE_CONFIG.domain}${en}`, 'x-default': nl }
    : { 'nl-NL': nl, 'x-default': nl };
}

/** The English pages as menu and footer links. */
export const ENGLISH_NAV = [
  { href: '/en/car-key-lost', label: 'Car key lost' },
  { href: '/en/spare-car-key', label: 'Spare car key' },
  { href: '/en/car-key-not-working', label: 'Car key not working' },
  { href: '/en/ignition-lock-repair', label: 'Key won’t turn in the ignition' },
];

/** Label for a link from an English page to a page that exists only in Dutch. */
export const inDutch = (label: string) => `${label} (in Dutch)`;
