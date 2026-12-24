'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { isEnglishPath } from '@/config/english';
import styles from './ClickToLoadMap.module.css';

/**
 * Stands in for a Google Maps embed until the visitor asks for it.
 *
 * The embed answers with a google.com NID cookie and sees the visitor's IP
 * address, so it may not load by itself (Telecommunicatiewet art. 11.7a). The
 * press is the consent, for this map only. The cookie banner does not mention
 * Google Maps, so "Accepteren" there does not cover it either.
 */
export default function ClickToLoadMap({ children }: { children: ReactNode }) {
  const [loaded, setLoaded] = useState(false);
  const en = isEnglishPath(usePathname() || '');

  if (loaded) return children;

  return (
    <div className={styles.placeholder} lang={en ? 'en' : undefined}>
      <button type="button" className={styles.button} onClick={() => setLoaded(true)}>
        {en ? 'Load map' : 'Kaart laden'}
      </button>
      <p className={styles.note}>
        {en
          ? 'If you load the map, Google receives data such as your IP address and may place cookies. '
          : 'Als u de kaart laadt, ontvangt Google gegevens zoals uw IP-adres en kan Google cookies plaatsen. '}
        <Link href="/privacybeleid">{en ? 'Privacy policy (in Dutch)' : 'Privacybeleid'}</Link>
      </p>
    </div>
  );
}
