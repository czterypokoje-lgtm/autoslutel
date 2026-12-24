'use client';

import { useEffect, Suspense, useSyncExternalStore } from 'react';
import { useSearchParams } from 'next/navigation';
import { LANDING_SEARCH } from '@/lib/adClickId';
import {
  clearRefusedCookies,
  getConsentServerSnapshot,
  getConsentSnapshot,
  readConsent,
  subscribeConsent,
} from '@/lib/consent';

function TrackerLogic() {
  const searchParams = useSearchParams();
  // Re-runs the effect when the visitor accepts or withdraws.
  const consent = useSyncExternalStore(subscribeConsent, getConsentSnapshot, getConsentServerSnapshot);

  useEffect(() => {
    // Read directly: during hydration `consent` is still the empty server value.
    const choice = readConsent();
    // Also clears ad cookies an earlier version of the site set without asking.
    clearRefusedCookies(choice);
    if (!choice?.marketing) return;

    const landing = new URLSearchParams(LANDING_SEARCH);
    const param = (name: string) => searchParams?.get(name) ?? landing.get(name);

    const gclid = param('gclid');
    const wbraid = param('wbraid');
    const gbraid = param('gbraid');
    /*
     * Microsoft Advertising's click id. leads.msclkid has existed since 0045
     * and nothing ever filled it, because nothing captured the parameter —
     * so a Bing click could never be reported back as a conversion, the same
     * gap Google had before gclid was stored here.
     */
    const msclkid = param('msclkid');

    const setCookie = (name: string, value: string, days: number) => {
      const date = new Date();
      date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
      const expires = "; expires=" + date.toUTCString();
      document.cookie = name + "=" + (value || "")  + expires + "; path=/";
    };

    if (gclid) setCookie('gclid', gclid, 90);
    if (wbraid) setCookie('wbraid', wbraid, 90);
    if (gbraid) setCookie('gbraid', gbraid, 90);
    /* Microsoft's conversion window is 90 days too, so the same lifetime. */
    if (msclkid) setCookie('msclkid', msclkid, 90);
  }, [searchParams, consent]);

  return null;
}

export default function AdParameterTracker() {
  return (
    <Suspense fallback={null}>
      <TrackerLogic />
    </Suspense>
  );
}
