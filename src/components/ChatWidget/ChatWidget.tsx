'use client';

import { useEffect } from 'react';
import Script from 'next/script';
import { reportLeadConversion } from '@/lib/leadTracking';

/**
 * The chat window of the webshop, on this site too. The file and the assistant
 * live in the shop (repo czterypokoje-lgtm/shop, public/embed/as24-chat.js),
 * served under /webshop by the rewrite in next.config.ts. A request sent in the
 * window is an ordinary lead (POST /api/leads), so it is reported like one.
 */
export default function ChatWidget() {
  useEffect(() => {
    const onLead = (e: Event) => {
      const d = (e as CustomEvent<{ phone?: string; email?: string; postcode?: string; city?: string }>).detail;
      reportLeadConversion({ source: 'chat_form', ...d });
    };
    window.addEventListener('as24:lead', onLead);
    return () => window.removeEventListener('as24:lead', onLead);
  }, []);
  return <Script src="/webshop/embed/as24-chat.js" strategy="lazyOnload" />;
}
