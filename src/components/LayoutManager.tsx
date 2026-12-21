'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Navigation from '@/components/Navigation/Navigation';
import Footer from '@/components/Footer/Footer';
import UrgencyBanner from '@/components/UrgencyBanner/UrgencyBanner';
import StickyCallBar from '@/components/StickyCallBar/StickyCallBar';
import { isEnglishPath } from '@/config/english';

/*
 * The CRM is not a page of the website.
 *
 * It lives in the same Next app — one deploy, one env set, one Supabase client
 * — but a sales navigation and a "bel ons nu" bar on top of a lead table is
 * noise, and the sticky bars eat the vertical space a dense list needs.
 */
function isCrm(pathname: string): boolean {
  return pathname.startsWith('/admin');
}

export function GlobalHeader() {
  const pathname = usePathname() || '';
  if (isCrm(pathname)) return null;

  // The English pages (/en/…) get the same chrome in English; see src/config/english.ts.
  const lang = isEnglishPath(pathname) ? 'en' : 'nl';
  return (
    <>
      <UrgencyBanner lang={lang} />
      <Navigation lang={lang} />
    </>
  );
}

export function GlobalFooter() {
  const pathname = usePathname() || '';
  if (isCrm(pathname)) return null;

  return <Footer lang={isEnglishPath(pathname) ? 'en' : 'nl'} />;
}

/** Chrome that has no business on an internal panel. */
export function GlobalWidgets({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || '';
  if (isCrm(pathname)) return null;
  return <>{children}</>;
}

export function GlobalStickyBar() {
  const pathname = usePathname() || '';
  if (isCrm(pathname)) return null;

  return <StickyCallBar lang={isEnglishPath(pathname) ? 'en' : 'nl'} />;
}
