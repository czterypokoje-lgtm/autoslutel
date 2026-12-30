import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { breadcrumbSchema } from '@/utils/schema';
import { SITE_CONFIG } from '@/config/site.config';
import CompanyIdentity from '@/components/CompanyIdentity/CompanyIdentity';
import ConsentPreferencesButton from '@/components/ConsentBanner/ConsentPreferencesButton';

export const metadata: Metadata = {
  title: {
    absolute: 'Privacybeleid | Autosleutel24',
  },
  description: `Privacybeleid van ${SITE_CONFIG.fullName}: welke persoonsgegevens wij gebruiken, waarom, hoe lang, wie ze ontvangt en welke rechten u heeft.`,
  alternates: { canonical: `${SITE_CONFIG.domain}/privacybeleid` },
};

/** Change this by hand when the text changes; a build date is not an update. */
const LAST_UPDATED = '30 december 2026';

const PURPOSES = [
  ['Uw aanvraag behandelen, een prijs geven, een afspraak plannen en de klus uitvoeren', 'Naam, telefoonnummer, e-mailadres, locatie, kenteken, auto, foto’s en uw toelichting', 'Uitvoering van de overeenkomst, of stappen vooraf op uw verzoek'],
  ['Vragen beantwoorden via telefoon, WhatsApp, e-mail of chat', 'Contactgegevens en de inhoud van het gesprek', 'Uitvoering van de overeenkomst, of ons gerechtvaardigd belang om vragen te beantwoorden'],
  ['Controleren of u bij de auto hoort voordat wij openen of een sleutel maken', 'Legitimatie en kentekenbewijs', 'Gerechtvaardigd belang: misbruik en autodiefstal voorkomen'],
  ['Betaling, factuur en administratie', 'Naam, adres, bedrag en factuurgegevens', 'Uitvoering van de overeenkomst en wettelijke plicht'],
  ['Garantie en klachten', 'Klant- en klusgegevens', 'Uitvoering van de overeenkomst'],
  ['De website beveiligen en misbruik van formulieren en advertenties herkennen', 'IP-adres, browser en de advertentie waarop is geklikt. Schermgrootte, taal en tijdzone alleen als u statistieken toestaat', 'Gerechtvaardigd belang: beveiliging en fraudebestrijding'],
  ['Bezoeken tellen zonder cookies', 'Bezochte pagina, verwijzende pagina, land en type apparaat', 'Gerechtvaardigd belang: weten hoe vaak de site wordt gebruikt'],
  ['Statistieken en opnames van websessies', 'Gegevens uit statistiekcookies, klik- en scrollgedrag', 'Uw toestemming'],
  ['Advertenties meten en verbeteren', 'Gegevens uit marketingcookies, de klikcode van de advertentie en, als u een formulier verstuurt, uw versleutelde e-mailadres en telefoonnummer', 'Uw toestemming'],
];

const RECIPIENTS = [
  ['Aangesloten zelfstandige monteurs en partnerbedrijven', 'Voeren een deel van de klussen op locatie uit. Zij krijgen de gegevens die daarvoor nodig zijn: naam, telefoonnummer, locatie en gegevens over de auto.'],
  ['Vercel', 'Hosting van de website, opslag van foto’s die u meestuurt en bezoekcijfers zonder cookies'],
  ['Supabase', 'Database met aanvragen, klanten en klussen'],
  ['Upstash', 'Telt kort het aantal verzoeken per IP-adres, tegen misbruik'],
  ['Formspree', 'Stuurt berichten van het contactformulier aan ons door'],
  ['Resend', 'Verstuurt en ontvangt e-mail'],
  ['Telegram', 'Meldingen van nieuwe aanvragen via onze eigen Telegram-bot aan ons kantoor, en berichten aan monteurs. Daarin staan de gegevens van uw aanvraag'],
  ['Meta (WhatsApp)', 'Uw telefoonnummer en berichten als u ons via WhatsApp benadert'],
  ['ElevenLabs', 'Digitale assistent voor telefoon en WhatsApp, met een tekstverslag van het gesprek'],
  ['Anthropic', 'AI-dienst die conceptantwoorden op berichten schrijft'],
  ['RDW', 'Technische voertuiggegevens bij het kenteken dat u invult'],
  ['Google Maps', 'Reistijd naar uw locatie berekenen, en de kaart als u op "Kaart laden" klikt'],
  ['YouTube (Google)', 'De video, als u die afspeelt'],
  ['Mollie', 'Online betaling'],
  ['Moneybird', 'Boekhouding en facturen'],
  ['Google Analytics en Microsoft Clarity', 'Statistieken, alleen met uw toestemming'],
  ['Google Ads, Microsoft Advertising en OpenAI Ads', 'Advertenties meten, alleen met uw toestemming'],
];

const p: React.CSSProperties = { lineHeight: 1.7, fontSize: '0.95rem', marginBottom: '0.75rem' };
const cell: React.CSSProperties = {
  padding: '0.6rem 0.75rem',
  borderBottom: '1px solid var(--color-border)',
  fontSize: '0.875rem',
  lineHeight: 1.5,
  verticalAlign: 'top',
  textAlign: 'left',
};

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ borderCollapse: 'collapse', width: '100%', minWidth: 520 }}>
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h} style={{ ...cell, fontWeight: 700 }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]}>
              {r.map((c) => (
                <td key={c} style={cell}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const SECTIONS: { title: string; content: ReactNode }[] = [
  {
    title: '1. Verantwoordelijke',
    content: (
      <>
        <p style={p}>
          {SITE_CONFIG.fullName} is de naam van deze website. Verantwoordelijk voor de verwerking van uw persoonsgegevens:
        </p>
        <CompanyIdentity />
        <p style={p}>
          E-mail: {SITE_CONFIG.email} | Telefoon: {SITE_CONFIG.phone}. Voor bestellingen in de webshop geldt het{' '}
          {/* A plain link: the webshop is a separate app behind a rewrite. */}
          <a href="/webshop/privacybeleid">privacybeleid van de webshop</a>.
        </p>
      </>
    ),
  },
  {
    title: '2. Welke gegevens, waarom en op welke grond',
    content: (
      <>
        <p style={p}>
          Wij krijgen deze gegevens van uzelf, of ze ontstaan als u de website gebruikt. Voertuiggegevens halen wij met uw
          kenteken op bij de RDW. Zonder telefoonnummer en locatie kunnen wij geen monteur sturen.
        </p>
        <Table head={['Waarvoor', 'Welke gegevens', 'Grond']} rows={PURPOSES} />
        <p style={{ ...p, marginTop: '0.75rem' }}>
          Zoekt u een monteur in de buurt met uw locatie? Dan berekent uw eigen browser de afstand. Die locatie wordt niet
          naar ons gestuurd.
        </p>
      </>
    ),
  },
  {
    title: '3. Wie ontvangt uw gegevens?',
    content: (
      <>
        <p style={p}>Wij delen alleen wat nodig is voor het doel dat erbij staat.</p>
        <Table head={['Ontvanger', 'Waarvoor']} rows={RECIPIENTS} />
        <p style={{ ...p, marginTop: '0.75rem' }}>
          Daarnaast geven wij gegevens aan overheidsinstanties als de wet dat verplicht, zoals de Belastingdienst.
        </p>
      </>
    ),
  },
  {
    title: '4. Gegevens buiten de Europese Economische Ruimte',
    content: (
      <p style={p}>
        Een deel van deze bedrijven verwerkt gegevens ook buiten de Europese Economische Ruimte, vooral in de Verenigde
        Staten. Dat mag alleen met een adequaatheidsbesluit, zoals het EU-VS Data Privacy Framework, of met
        standaardcontractbepalingen van de Europese Commissie. Mail ons als u wilt weten wat voor een bepaald bedrijf geldt.
      </p>
    ),
  },
  {
    title: '5. Hoe lang bewaren wij uw gegevens?',
    // TODO (owner): nothing in the code deletes leads, photos, chats or call
    // transcripts after two years, and nothing calls crm_prune_ad_visits()
    // (migration 0073) for the 90 days. Both terms need a scheduled job or a
    // fixed manual routine to be true.
    content: (
      <ul style={{ ...p, paddingLeft: '1.2rem' }}>
        <li>Facturen en administratie: 7 jaar (wettelijke bewaarplicht).</li>
        <li>Aanvragen, klantgegevens, foto’s, berichten en gespreksverslagen: maximaal 2 jaar na het laatste contact.</li>
        <li>Gegevens over advertentieklikken voor fraudebestrijding, met IP-adres: 90 dagen.</li>
        <li>Cookies: zie de termijn per cookie in ons <Link href="/cookiebeleid">cookiebeleid</Link>.</li>
      </ul>
    ),
  },
  {
    title: '6. Uw rechten',
    content: (
      <>
        <p style={p}>
          U heeft het recht op inzage, correctie, verwijdering, beperking van de verwerking en dataportabiliteit. U kunt
          bezwaar maken tegen verwerking op grond van een gerechtvaardigd belang. Toestemming kunt u altijd intrekken; wat
          daarvóór is gebeurd, blijft geldig.
        </p>
        <p style={p}>
          Mail uw verzoek naar {SITE_CONFIG.email}. Wij reageren binnen een maand. Soms vragen wij u eerst te laten zien
          dat het om uw eigen gegevens gaat.
        </p>
      </>
    ),
  },
  {
    title: '7. Cookies',
    content: (
      <p style={p}>
        Google Analytics, Microsoft Clarity en advertentiecookies laden wij pas nadat u daarvoor toestemming geeft. Kaarten
        en video’s laden pas als u er zelf op klikt. Uw keuze wijzigen of intrekken kan altijd via <ConsentPreferencesButton />,
        ook onderaan elke pagina. Het overzicht per cookie staat in ons <Link href="/cookiebeleid">cookiebeleid</Link>.
      </p>
    ),
  },
  {
    title: '8. Contact en klachten',
    content: (
      <p style={p}>
        Vragen of een klacht? Mail naar {SITE_CONFIG.email}. U kunt ook een klacht indienen bij de{' '}
        <a href="https://www.autoriteitpersoonsgegevens.nl" target="_blank" rel="noopener noreferrer">Autoriteit Persoonsgegevens</a>.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <main>
      <script id="bc-privacy" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema([{ name: 'Privacybeleid', path: '/privacybeleid' }])) }} />
      <section style={{ background: 'linear-gradient(135deg, #070e1a 0%, #0a1628 100%)', padding: '4rem 2rem' }}>
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <h1 style={{ color: '#fff' }}>Privacybeleid</h1>
          <p style={{ color: 'rgba(255,255,255,0.6)' }}>Laatste update: {LAST_UPDATED}</p>
        </div>
      </section>

      <div className="container" style={{ padding: '3rem 2rem', maxWidth: 900 }}>
        {SECTIONS.map((section) => (
          <div key={section.title} style={{ marginBottom: '2rem', paddingBottom: '2rem', borderBottom: '1px solid var(--color-border)' }}>
            <h2 style={{ fontSize: '1.15rem', marginBottom: '0.75rem' }}>{section.title}</h2>
            {section.content}
          </div>
        ))}
      </div>
    </main>
  );
}
