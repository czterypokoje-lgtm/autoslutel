import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_CONFIG, WHATSAPP_URL } from '@/config/site.config';
import { BIZ_ID } from '@/utils/schema';
import { getProblemPage, problemHref, PROBLEM_PAGES, type ProblemPage as Problem } from '@/config/problemPages';
import SplitHero from '@/components/SplitHero/SplitHero';
import LeadCaptureForm from '@/components/LeadCaptureForm/LeadCaptureForm';
import { getEnglishProblemPage, PROBLEM_PAGES_EN } from '@/config/problemPages.en';
import { DUTCH_PAGES, inDutch, languageAlternates, type Lang } from '@/config/english';
import styles from './ProblemPage.module.css';

/*
 * One page per customer problem: what to do now, what we do and do not do,
 * what to have at hand, how to get help, and the five questions people ask.
 *
 * Built from the same parts as the other landing pages (SplitHero, the
 * LeadCaptureForm, the global section/faq/seo-hub classes) so it looks like
 * the rest of the site. Two things it deliberately does NOT reuse:
 *   - HeroQuickFacts, because it always prints the arrival time and "vaste
 *     prijs vooraf", neither of which the owner has confirmed;
 *   - VehicleWizard, because it shows a "vanaf" price.
 * The content lives in src/config/problemPages.ts.
 */

const url = (page: Problem) => `${SITE_CONFIG.domain}${problemHref(page)}`;

/*
 * The text the component itself prints, in both languages. Dutch is the
 * default, so every Dutch page renders as before; the English pages under
 * /en/ pass lang="en" (see src/config/english.ts).
 */
const UI = {
  nl: {
    facts: ['24/7 bereikbaar', 'Wij komen naar de auto toe', 'Prijs voor uw auto, incl. voorrijden en btw'],
    nowTitle: 'Wat u nu doet',
    safety: 'Eerst veilig.',
    doTitle: 'Wat wij doen, en wat niet',
    doList: 'Dit doen wij',
    dontList: 'Dit valt erbuiten',
    handTitle: 'Dit heeft u bij de hand',
    handIntro:
      'Zonder bewijs dat de auto van u is, maken wij geen sleutel en werken wij niet aan het slot, ook niet met spoed. Is de auto van iemand anders, dan moet de eigenaar of iemand met een machtiging dat kunnen laten zien.',
    forTech: 'Voor de monteur',
    forTechList: [
      'Uw legitimatie: paspoort, identiteitskaart of rijbewijs',
      'Het kentekenbewijs van de auto',
      'Alle sleutels en stukken die u nog heeft',
    ],
    whenCalling: 'Als u belt of appt',
    whenCallingList: [
      'Merk, model en bouwjaar',
      'Of u nog een sleutel heeft die werkt',
      'Of de auto keyless is (starten met een knop)',
      'De postcode of het adres waar de auto staat',
    ],
    helpTitle: 'Zo krijgt u hulp en een prijs',
    helpIntro:
      'Bel of app ons, of vul het formulier in. Wij zijn 24 uur per dag, 7 dagen per week bereikbaar en werken vanuit Bussum in een straal van ongeveer 75 km. Met merk, model en bouwjaar krijgt u een prijs voor uw auto, inclusief voorrijden en btw. Hebben wij voor uw auto geen prijs paraat, dan belt een collega u terug met een prijs. Welke tijden er vrij zijn, hoort u in hetzelfde gesprek.',
    call: 'Bel',
    form: 'Formulier invullen',
    faqTitle: 'Veelgestelde vragen',
    readMore: 'Verder lezen',
    otherProblem: 'Ander probleem met uw sleutel?',
  },
  en: {
    facts: ['Available 24/7', 'We come to your car', 'A price for your car, incl. call-out and VAT'],
    nowTitle: 'What to do now',
    safety: 'Safety first.',
    doTitle: 'What we do, and what we don’t',
    doList: 'What we do',
    dontList: 'Not included',
    handTitle: 'Have this to hand',
    handIntro:
      'Without proof that the car is yours, we do not make a key and do not work on the lock, not even in an emergency. If the car belongs to someone else, the owner or someone with written authorisation must be able to show this.',
    forTech: 'For the technician',
    forTechList: [
      'Your ID: passport, identity card or driving licence',
      'The car’s registration certificate (kentekenbewijs)',
      'All keys and pieces you still have',
    ],
    whenCalling: 'When you call or send a WhatsApp message',
    whenCallingList: [
      'Make, model and year',
      'Whether you still have a key that works',
      'Whether the car is keyless (started with a button)',
      'The postcode or address where the car is',
    ],
    helpTitle: 'How to get help and a price',
    helpIntro:
      'Call us, send us a WhatsApp message or fill in the form. You can reach us 24 hours a day, 7 days a week, and we work from Bussum within a radius of about 75 km. With the make, model and year you get a price for your car, including call-out and VAT. If we do not have a price to hand for your car, a colleague will call you back with one. You will hear which times are free in the same conversation.',
    call: 'Call',
    form: 'Fill in the form',
    faqTitle: 'Frequently asked questions',
    readMore: 'Read more',
    otherProblem: 'A different problem with your key?',
  },
} as const;

const pageFor = (slug: string, lang: Lang) => (lang === 'en' ? getEnglishProblemPage(slug) : getProblemPage(slug));

export function problemPageMetadata(slug: string, lang: Lang = 'nl'): Metadata {
  const page = pageFor(slug, lang);
  // Both languages name the same pair of pages: the Dutch original and, where there is one, its English version.
  const dutchPath = lang === 'en' ? DUTCH_PAGES[problemHref(page)] : problemHref(page);
  return {
    title: { absolute: page.metaTitle },
    description: page.metaDesc,
    alternates: {
      canonical: url(page),
      languages: languageAlternates(dutchPath),
    },
    openGraph: {
      type: 'website',
      url: url(page),
      title: page.metaTitle,
      description: page.metaDesc,
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: `${page.name} — Autosleutel24` }],
    },
  };
}

/* JSON-LD must not be able to close its own <script> tag. */
function jsonLd(data: object) {
  return { __html: JSON.stringify(data).replace(/</g, '\\u003c') };
}

function schemaFor(page: Problem, lang: Lang) {
  const pageUrl = url(page);
  const trail = [
    { name: 'Home', item: SITE_CONFIG.domain },
    ...(page.parent ? [{ name: page.parent.label, item: `${SITE_CONFIG.domain}${page.parent.href}` }] : []),
    { name: page.name, item: pageUrl },
  ];
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, ...t })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faq.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: page.serviceName,
      serviceType: page.serviceType,
      description: page.lead,
      url: pageUrl,
      provider: { '@id': BIZ_ID },
      ...(lang === 'en' && { inLanguage: 'en' }),
      // The page says "ongeveer 75 km rond Bussum"; this is that circle.
      areaServed: {
        '@type': 'GeoCircle',
        geoMidpoint: {
          '@type': 'GeoCoordinates',
          latitude: Number(SITE_CONFIG.serviceArea.lat),
          longitude: Number(SITE_CONFIG.serviceArea.lng),
        },
        geoRadius: Number(SITE_CONFIG.serviceArea.radiusMeters),
      },
      availableChannel: {
        '@type': 'ServiceChannel',
        // schema.org types servicePhone as a ContactPoint, not a bare string.
        servicePhone: { '@type': 'ContactPoint', telephone: SITE_CONFIG.phoneTel, contactType: 'customer service' },
        serviceUrl: pageUrl,
      },
    },
  ];
}

export default function ProblemPage({ slug, lang = 'nl' }: { slug: string; lang?: Lang }) {
  const page = pageFor(slug, lang);
  const t = UI[lang];
  const others = (lang === 'en' ? PROBLEM_PAGES_EN : PROBLEM_PAGES).filter((p) => p.slug !== page.slug);

  return (
    <div>
      {schemaFor(page, lang).map((s, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={jsonLd(s)} />
      ))}

      <SplitHero
        crumbs={[
          { label: 'Home', href: '/' },
          ...(page.parent ? [page.parent] : []),
          { label: page.name },
        ]}
        titleTop={page.titleTop}
        titleAccent={page.titleAccent}
        lead={page.lead}
        facts={
          <ul className={styles.facts}>
            {t.facts.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        }
        image={page.image}
        lang={lang}
      >
        <div id="formulier">
          <LeadCaptureForm phone={SITE_CONFIG.phone} theme="light" lang={lang} />
        </div>
      </SplitHero>

      {/* 1. What to do right now */}
      <section className="section">
        <div className={`container ${styles.narrow}`}>
          <h2 className={styles.sectionTitle}>{t.nowTitle}</h2>
          {page.safety && (
            <p className={styles.safety} role="note">
              <strong>{t.safety}</strong> {page.safety}
            </p>
          )}
          <ol className={styles.steps}>
            {page.now.map((s, i) => (
              <li key={s.title} className={styles.step}>
                <span className={styles.stepNumber} aria-hidden="true">
                  {i + 1}
                </span>
                <span>
                  <strong className={styles.stepTitle}>{s.title}</strong>
                  <span className={styles.muted}>{s.desc}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 2. Which case is it */}
      <section className="section-alt">
        <div className={`container ${styles.narrow}`}>
          <h2 className={styles.sectionTitle}>{page.casesTitle}</h2>
          <div className={styles.cases}>
            {page.cases.map((c) => (
              <article key={c.title} className={styles.case}>
                <h3>{c.title}</h3>
                <p className={styles.muted}>{c.desc}</p>
                {c.link && (
                  <Link href={c.link.href} className={styles.link}>
                    {`${c.link.label} →`}
                  </Link>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. What we do and do not do */}
      <section className="section">
        <div className={`container ${styles.narrow}`}>
          <h2 className={styles.sectionTitle}>{t.doTitle}</h2>
          <div className={styles.twoCols}>
            <div>
              <h3 className={styles.listTitle}>{t.doList}</h3>
              <ul className={styles.list}>
                {page.included.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className={styles.listTitle}>{t.dontList}</h3>
              <ul className={styles.list}>
                {page.notIncluded.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 4. What to have at hand */}
      <section className="section-alt">
        <div className={`container ${styles.narrow}`}>
          <h2 className={styles.sectionTitle}>{t.handTitle}</h2>
          <p className={styles.intro}>{t.handIntro}</p>
          <div className={styles.twoCols}>
            <div>
              <h3 className={styles.listTitle}>{t.forTech}</h3>
              <ul className={styles.list}>
                {t.forTechList.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className={styles.listTitle}>{t.whenCalling}</h3>
              <ul className={styles.list}>
                {t.whenCallingList.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 5. How to get help */}
      <section className="section">
        <div className={`container ${styles.narrow}`}>
          <h2 className={styles.sectionTitle}>{t.helpTitle}</h2>
          <p className={styles.intro}>{t.helpIntro}</p>
          <div className={styles.contact}>
            <a href={`tel:${SITE_CONFIG.phoneTel}`} className={styles.btnCall} id={`probleem-${page.slug}-bel`}>
              {t.call} {SITE_CONFIG.phone}
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnWa}
              id={`probleem-${page.slug}-whatsapp`}
            >
              WhatsApp
            </a>
            <a href="#formulier" className={styles.btnForm}>
              {t.form}
            </a>
          </div>
        </div>
      </section>

      {/* 6. The five questions */}
      <section className="section-alt">
        <div className={`container ${styles.narrow}`}>
          <h2 className={styles.sectionTitle}>{t.faqTitle}</h2>
          {page.faq.map((f) => (
            <details key={f.q} className="faq-item">
              <summary className="faq-question">
                {f.q}
                <svg
                  className="faq-chevron"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </summary>
              <p className="faq-answer">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* 7. Where to go next */}
      <section className="section">
        <div className="container">
          <div className="seo-hub-box">
            <div className="seo-hub-grid">
              <div>
                <div className="seo-hub-title">{t.readMore}</div>
                <div className="seo-hub-col">
                  {page.related.map((l) => (
                    <Link key={l.href} href={l.href} className="seo-hub-link">
                      {`${l.label} →`}
                    </Link>
                  ))}
                </div>
              </div>
              <div>
                <div className="seo-hub-title">{t.otherProblem}</div>
                {lang === 'en' ? (
                  <div className="seo-hub-col">
                    <Link href="/en/car-key-lost" className="seo-hub-link">
                      Car key lost →
                    </Link>
                    <Link href="/autosleutel-gestolen" className="seo-hub-link">
                      {`${inDutch('Car key stolen')} →`}
                    </Link>
                    {others.map((p) => (
                      <Link key={p.slug} href={problemHref(p)} className="seo-hub-link">
                        {`${p.name} →`}
                      </Link>
                    ))}
                    <Link href="/autosleutel-afgebroken" className="seo-hub-link">
                      {`${inDutch('Car key broken or damaged')} →`}
                    </Link>
                    <Link href="/diensten/auto-openen-zonder-sleutel" className="seo-hub-link">
                      {`${inDutch('Locked out, key inside the car')} →`}
                    </Link>
                  </div>
                ) : (
                  <div className="seo-hub-col">
                    <Link href="/autosleutel-kwijt" className="seo-hub-link">
                      Autosleutel kwijt →
                    </Link>
                    <Link href="/autosleutel-gestolen" className="seo-hub-link">
                      Autosleutel gestolen →
                    </Link>
                    {others.map((p) => (
                      <Link key={p.slug} href={problemHref(p)} className="seo-hub-link">
                        {`${p.name} →`}
                      </Link>
                    ))}
                    <Link href="/diensten/auto-openen-zonder-sleutel" className="seo-hub-link">
                      Buitengesloten, sleutel in de auto →
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
