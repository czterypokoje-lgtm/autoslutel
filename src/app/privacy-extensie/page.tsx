import type { Metadata } from 'next';
import Link from 'next/link';
import { breadcrumbSchema } from '@/utils/schema';
import { SITE_CONFIG } from '@/config/site.config';
import { COMPANY } from '@/config/companies';

/**
 * Privacy page of the Chrome extension Autosleutel Hulp (Car Key Help).
 * The Chrome Web Store listing links here, so keep the URL and keep the
 * text equal to what the extension really does. Dutch first, then English.
 */

const PATH = '/privacy-extensie';

export const metadata: Metadata = {
  title: {
    absolute: 'Privacy Chrome-extensie Autosleutel Hulp | Autosleutel24',
  },
  description:
    'De Chrome-extensie Autosleutel Hulp verzamelt geen gegevens. Lees wat er alleen in uw eigen browser blijft en hoe u dat zelf wist.',
  alternates: { canonical: `${SITE_CONFIG.domain}${PATH}` },
};

const h2 = { fontSize: '1.15rem', margin: '2rem 0 0.5rem' };
const p = { lineHeight: 1.7, fontSize: '1rem' };
const mail = { textDecoration: 'underline' };

export default function PrivacyExtensiePage() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema([{ name: 'Privacy extensie', path: PATH }])) }}
      />
      <section style={{ background: 'linear-gradient(135deg, #070e1a 0%, #0a1628 100%)', padding: '4rem 2rem' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <h1 style={{ color: '#fff' }}>Privacy van de extensie Autosleutel Hulp</h1>
          <p style={{ color: 'rgba(255,255,255,0.75)' }}>
            Laatst bijgewerkt: 17 december 2026. Read this in{' '}
            <a href="#english" style={{ color: '#fff', textDecoration: 'underline' }}>English</a>.
          </p>
        </div>
      </section>

      <div className="container" style={{ padding: '3rem 2rem', maxWidth: 900 }}>
        <p style={p}>
          Deze pagina gaat alleen over de Chrome-extensie Autosleutel Hulp. Voor onze website geldt het{' '}
          <Link href="/privacybeleid" style={mail}>privacybeleid van Autosleutel24</Link>.
        </p>

        <h2 style={h2}>Wat we verzamelen</h2>
        <p style={p}>Niets. De extensie stuurt geen gegevens naar ons of naar anderen. Er zit geen tracking in en geen reclame van derden.</p>

        <h2 style={h2}>Wat in uw browser blijft</h2>
        <p style={p}>De extensie onthoudt drie dingen op uw eigen apparaat: uw taal, het automerk dat u koos en de stappen die u hebt afgevinkt. Dat is alleen om verder te gaan waar u gebleven was. Wij kunnen dit niet zien.</p>

        <h2 style={h2}>Gegevens wissen</h2>
        <p style={p}>Klik in de extensie op Over en dan op &quot;Bewaarde gegevens wissen&quot;. Verwijdert u de extensie, dan verdwijnen de gegevens ook.</p>

        <h2 style={h2}>Toegang tot websites</h2>
        <p style={p}>De extensie vraagt geen toestemmingen aan Chrome. Ze kan niet zien welke websites u bezoekt.</p>

        <h2 style={h2}>Links en bellen</h2>
        <p style={p}>Klikt u op een link, dan opent een website met een eigen privacybeleid. Klikt u op het telefoonnummer, dan start uw apparaat een gesprek met Autosleutel24. Dat gebeurt alleen als u zelf klikt.</p>

        <h2 style={h2}>Contact</h2>
        <p style={p}>
          {COMPANY.name} (handelsnaam {SITE_CONFIG.fullName}), KVK {COMPANY.kvk}<br />
          <a href={`mailto:${SITE_CONFIG.email}`} style={mail}>{SITE_CONFIG.email}</a>
        </p>

        <section
          id="english"
          lang="en"
          style={{ marginTop: '3rem', paddingTop: '3rem', borderTop: '1px solid var(--color-border)', scrollMarginTop: '6rem' }}
        >
          <h2 style={{ fontSize: '1.6rem', marginBottom: '0.75rem' }}>Privacy of the Car Key Help extension</h2>
          <p style={p}>Last updated: 17 December 2026. This page covers only the Chrome extension Car Key Help (Autosleutel Hulp).</p>

          <h3 style={h2}>What we collect</h3>
          <p style={p}>Nothing. The extension sends no data to us or to anyone else. It has no tracking and no third-party ads.</p>

          <h3 style={h2}>What stays in your browser</h3>
          <p style={p}>The extension remembers three things on your own device: your language, the car brand you chose and the steps you ticked. This only lets you continue where you left off. We cannot see it.</p>

          <h3 style={h2}>Deleting data</h3>
          <p style={p}>In the extension, click About and then &quot;Delete saved data&quot;. Removing the extension also deletes the data.</p>

          <h3 style={h2}>Access to websites</h3>
          <p style={p}>The extension asks Chrome for no permissions. It cannot see which websites you visit.</p>

          <h3 style={h2}>Links and calls</h3>
          <p style={p}>If you click a link, a website opens with its own privacy policy. If you click the phone number, your device starts a call to Autosleutel24. This only happens when you click.</p>

          <h3 style={h2}>Contact</h3>
          <p style={p}>
            {COMPANY.name} (trading as {SITE_CONFIG.fullName}), Chamber of Commerce (KVK) {COMPANY.kvk}<br />
            <a href={`mailto:${SITE_CONFIG.email}`} style={mail}>{SITE_CONFIG.email}</a>
          </p>
        </section>
      </div>
    </main>
  );
}
