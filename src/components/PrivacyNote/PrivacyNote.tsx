import type { CSSProperties } from 'react';
import Link from 'next/link';
import type { Lang } from '@/config/english';

/** The line under every form that sends us contact details (AVG art. 13). Takes the colour of its form. */
export default function PrivacyNote({ lang = 'nl', style }: { lang?: Lang; style?: CSSProperties }) {
  const link = { color: 'inherit', textDecoration: 'underline' };
  return (
    <p style={{ margin: '0.6rem 0 0', fontSize: '0.8rem', lineHeight: 1.5, color: 'inherit', opacity: 0.85, ...style }}>
      {lang === 'en' ? (
        <>
          We use your details to handle your request. Read more in our{' '}
          <Link href="/privacybeleid" style={link}>privacy policy (in Dutch)</Link>.
        </>
      ) : (
        <>
          Wij gebruiken uw gegevens om uw aanvraag te behandelen. Lees meer in ons{' '}
          <Link href="/privacybeleid" style={link}>privacybeleid</Link>.
        </>
      )}
    </p>
  );
}
