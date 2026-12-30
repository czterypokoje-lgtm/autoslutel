import React from 'react';
import { breadcrumbSchema } from '@/utils/schema';
import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/config/site.config';
import { VAT_RATE } from '@/lib/catalog';
import CompanyIdentity from '@/components/CompanyIdentity/CompanyIdentity';
import { COMPANY } from '@/config/companies';

/**
 * Algemene voorwaarden for the mobile car-key service: identity, pricing, the
 * agreement, the cooling-off period for a service agreed at a distance
 * (BW 6:230o, 6:230p), warranty, liability and complaints. Orders in the
 * webshop have their own terms under /webshop.
 */

export const metadata: Metadata = {
  title: { absolute: 'Algemene voorwaarden | Autosleutel24' },
  description:
    'De voorwaarden waaronder Autosleutel24 een autosleutel bijmaakt of monteert aan huis: prijs, betaling, bedenktijd, garantie en aansprakelijkheid.',
  alternates: { canonical: `${SITE_CONFIG.domain}/algemene-voorwaarden` },
};

const h2: React.CSSProperties = {
  fontSize: '1.2rem',
  fontWeight: 800,
  color: '#0f172a',
  margin: '2.25rem 0 0.6rem',
};

const p: React.CSSProperties = { color: '#334155', lineHeight: 1.7, margin: '0 0 1rem' };

export default function TermsPage() {
  return (
    <main style={{ background: '#fff' }}>
      <script id="bc-voorwaarden" type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema([{ name: 'Algemene voorwaarden', path: '/algemene-voorwaarden' }])) }} />
      <section style={{ background: 'linear-gradient(135deg, #070e1a 0%, #0a1628 100%)', padding: '4rem 1.5rem', textAlign: 'center' }}>
        <h1 style={{ color: '#fff', margin: 0, fontSize: 'clamp(1.6rem, 5vw, 2.4rem)' }}>
          Algemene voorwaarden
        </h1>
      </section>

      <div style={{ maxWidth: 760, margin: '0 auto', padding: '2.5rem 1.25rem 5rem' }}>
        <h2 style={{ ...h2, marginTop: 0 }}>1. Wie wij zijn</h2>
        <p style={p}>
          Deze website en de handelsnaam {SITE_CONFIG.fullName} worden geëxploiteerd door onze
          mobiele autosleutelservice, werkzaam in {SITE_CONFIG.serviceAreaString}:
        </p>
        <CompanyIdentity />
        <p style={p}>
          E-mail: {SITE_CONFIG.email} · Telefoon: {SITE_CONFIG.phone}
        </p>

        <h2 style={h2}>2. Waarop deze voorwaarden gelden</h2>
        <p style={p}>
          Op elke opdracht aan onze monteur. Wijkt er iets af, dan leggen wij dat schriftelijk
          vast; dan gaat die afspraak voor.
        </p>

        <h2 style={h2}>3. Prijzen</h2>
        <p style={p}>
          Alle prijzen zijn in euro&apos;s en inclusief {Math.round(VAT_RATE * 100)}% btw. U krijgt
          de prijs voordat de monteur begint; wat is afgesproken is het bedrag dat wordt
          afgerekend — daar komt niets bij.
        </p>

        <h2 style={h2}>4. De overeenkomst</h2>
        <p style={p}>
          De opdracht komt tot stand zodra wij uw afspraak bevestigen. Bleek de eerder genoemde
          prijs door een kennelijke fout verkeerd, dan laten wij dat vóór aanvang van het werk
          weten; u bent dan niet aan die foutieve prijs gehouden.
        </p>
        <p style={p}>
          U sluit de overeenkomst met {COMPANY.name} ({SITE_CONFIG.fullName}), of met het
          zelfstandige partnerbedrijf dat de klus bij u uitvoert. Welk bedrijf dat is, hoort u
          van ons vóór het bezoek; van dat bedrijf krijgt u ook de factuur.
        </p>

        <h2 style={h2} id="bedenktijd">5. Bedenktijd (herroepingsrecht)</h2>
        <p style={p}>
          Spreekt u als consument een opdracht met ons af op afstand, bijvoorbeeld per telefoon,
          WhatsApp, e-mail of via de website, dan mag u die opdracht binnen 14 dagen na de dag
          van de afspraak zonder opgave van reden annuleren (herroepen). Dat kan met een bericht
          aan {SITE_CONFIG.email}, per telefoon op {SITE_CONFIG.phone}, of met het
          modelformulier onderaan deze pagina. Wij bevestigen uw herroeping. Heeft u al betaald,
          dan betalen wij dat bedrag binnen 14 dagen na uw herroeping terug, met hetzelfde
          betaalmiddel.
        </p>
        <p style={p}>
          Wilt u dat wij binnen die 14 dagen al beginnen, dan vragen wij u daar uitdrukkelijk om.
          Herroept u daarna terwijl het werk nog niet af is, dan betaalt u het deel van de prijs
          dat hoort bij het werk dat al is gedaan.
        </p>
        <p style={p}>In twee gevallen heeft u geen bedenktijd (artikel 6:230p BW):</p>
        <ul style={{ ...p, paddingLeft: '1.2rem' }}>
          <li>
            Spoed op uw verzoek: u vraagt ons naar u toe te komen voor een dringende
            herstelling, bijvoorbeeld omdat u buitengesloten bent. Voor extra werk waar u niet
            zelf om heeft gevraagd, geldt de bedenktijd wel.
          </li>
          <li>
            Het werk is af: wij zijn met uw uitdrukkelijke instemming begonnen en u heeft
            verklaard dat u afstand doet van uw herroepingsrecht zodra wij de opdracht volledig
            hebben uitgevoerd.
          </li>
        </ul>

        <h2 style={h2}>6. Garantie en conformiteit</h2>
        <p style={p}>
          Wij geven 12 maanden garantie op ons werk en de ingebouwde elektronica. Daarnaast heeft
          u altijd recht op een resultaat dat doet wat u ervan mag verwachten (BW 7:17); die
          wettelijke aanspraak vervalt niet door onze garantietermijn.
        </p>

        <h2 style={h2}>7. Werk aan uw voertuig</h2>
        <p style={p}>
          Onze monteur werkt alleen aan een voertuig wanneer u kunt aantonen dat u eigenaar bent
          of daartoe gemachtigd. Wij vragen daarom om uw kenteken en een legitimatie. Wij openen
          of programmeren geen voertuig zonder dat bewijs — ook niet met spoed.
        </p>
        <p style={p}>
          Voor het inleren van een sleutel wordt met de boordelektronica van uw auto gewerkt. Wij
          zijn niet aansprakelijk voor gebreken die daar al waren, of voor gevolgschade door een
          storing die losstaat van ons werk.
        </p>

        <h2 style={h2}>8. Aansprakelijkheid</h2>
        <p style={p}>
          Onze aansprakelijkheid is beperkt tot het bedrag van de betreffende opdracht. Deze
          beperking geldt niet bij opzet of bewuste roekeloosheid en evenmin waar de wet dwingend
          anders bepaalt.
        </p>

        <h2 style={h2}>9. Klachten en geschillen</h2>
        <p style={p}>
          Meld een klacht binnen bekwame tijd bij {SITE_CONFIG.email}. Wij reageren binnen twee
          werkdagen. Op deze voorwaarden is Nederlands recht van toepassing. Komen wij er samen
          niet uit, dan kunt u terecht bij de bevoegde Nederlandse rechter.
        </p>

        <h2 style={h2} id="modelformulier">Modelformulier voor herroeping</h2>
        <p style={p}>
          Dit formulier alleen invullen en terugsturen als u de overeenkomst wilt herroepen.
        </p>
        <div style={{ ...p, border: '1px solid #cbd5e1', borderRadius: 8, padding: '1rem 1.25rem' }}>
          <p style={{ margin: '0 0 .6rem' }}>
            Aan: {COMPANY.name} ({SITE_CONFIG.fullName}), {COMPANY.address}, {SITE_CONFIG.email}
          </p>
          <p style={{ margin: '0 0 .6rem' }}>
            Ik deel u hierbij mede dat ik onze overeenkomst over de volgende dienst herroep:
            ……………………………………
          </p>
          <p style={{ margin: '0 0 .6rem' }}>Afgesproken op: ……………………………………</p>
          <p style={{ margin: '0 0 .6rem' }}>Naam: ……………………………………</p>
          <p style={{ margin: '0 0 .6rem' }}>Adres: ……………………………………</p>
          <p style={{ margin: '0 0 .6rem' }}>
            Handtekening (alleen als u dit formulier op papier instuurt): ……………………………………
          </p>
          <p style={{ margin: 0 }}>Datum: ……………………………………</p>
        </div>

        <p style={{ ...p, marginTop: '2.5rem', fontSize: '.9rem', color: '#64748b' }}>
          Laatst bijgewerkt: 30 december 2026.
        </p>
      </div>
    </main>
  );
}
