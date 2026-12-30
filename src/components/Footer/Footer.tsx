import Link from 'next/link';
import ConsentPreferencesButton from '@/components/ConsentBanner/ConsentPreferencesButton';
import Image from 'next/image';
import styles from './Footer.module.css';
import PartnerDisclosure from '@/components/PartnerDisclosure/PartnerDisclosure';
import { SITE_CONFIG, WHATSAPP_URL, isBtwConfigured } from '@/config/site.config';
import { BRANDS } from '../../config/brands';
import { BRAND_COUNT } from '@/config/brands';
import { COMPANY } from '@/config/companies';
import { ENGLISH_NAV, inDutch, type Lang } from '@/config/english';

const diensten = [
  ['Autosleutel Bijmaken', '/diensten/autosleutel-bijmaken'],
  ['Transponder Sleutel', '/diensten/transponder-programmeren'],
  ['Smart Key / Keyless', '/diensten/smart-key-programmeren'],
  ['Contactslot Auto Vervangen', '/diensten/contactslot-auto-vervangen'],
  ['Reservesleutel Maken', '/diensten/reservesleutel-maken'],
  ['Autosleutels Repareren', '/diensten/autosleutels-repareren'],
  /*
   * These three were live, in the sitemap, and linked from nowhere. A page
   * nothing points at is one Google finds and nobody else does -- and the
   * queries behind them are 708, 798 and a position-8 local term, which is
   * exactly the traffic an orphan cannot collect.
   */
  ['Autosleutel Kopiëren', '/autosleutel-kopieren'],
  ['Mobiele Sleutelmaker', '/mobiele-sleutelmaker'],
  ['Bijmaken in de Buurt', '/autosleutel-bijmaken-in-de-buurt'],
  ['Autosleutel Laten Maken', '/autosleutel-laten-maken'],
  ['Renault Sleutelkaart', '/renault-sleutelkaart-kwijt-of-kapot'],
  ['Motorsleutel Bijmaken', '/motorsleutel-bijmaken'],
  ['Alle diensten →', '/diensten'],
];

const steden = [
  ['Regio Zuid-Holland', '/regio/zuid-holland'],
  ['Regio Gelderland', '/regio/gelderland'],
  ['Regio Utrecht', '/regio/utrecht'],
  ['Regio Noord-Holland', '/regio/noord-holland'],
  ['Amsterdam', '/autosleutel-bijmaken-amsterdam'],
  ['Den Haag', '/steden/den-haag'],
  ['Utrecht', '/autosleutel-bijmaken-utrecht'],
  ['Arnhem', '/steden/arnhem'],
  ['Nijmegen', '/steden/nijmegen'],
  ['Apeldoorn', '/steden/apeldoorn'],
  ['Almere', '/autosleutel-bijmaken-almere'],
  ['Amersfoort', '/steden/amersfoort'],
  ['Ede', '/steden/ede'],
  ['Hilversum', '/steden/hilversum'],
  ['Bussum', '/steden/bussum'],
  ['Zeist', '/steden/zeist'],
  ['Nieuwegein', '/steden/nieuwegein'],
  ['Houten', '/steden/houten'],
  ['Amstelveen', '/autosleutel-bijmaken-amstelveen'],
  ['Breukelen', '/steden/breukelen'],
  ['Naarden', '/steden/naarden'],
  ['Soest', '/steden/soest'],
  ['Diemen', '/steden/diemen'],
  ['Woerden', '/steden/woerden'],
  ['Alle steden & regio\'s →', '/steden'],
];

const spoed = [
  ['Autosleutel Kwijt', '/autosleutel-kwijt'],
  /* Stolen sits beside lost because it is the same panic with a thief in it. */
  ['Autosleutel Gestolen', '/autosleutel-gestolen'],
  ['Auto Openen Zonder Sleutel', '/diensten/auto-openen-zonder-sleutel'],
  ['24/7 Spoedhulp', '/diensten/auto-slotenmaker'],
];

/*
 * The footer of the English pages. The Dutch one is a hundred Dutch links to
 * Dutch pages; this keeps what an English visitor can use -- who we are, how
 * to reach us, the opening hours, the legal pages -- translated, and links the
 * other English pages.
 */
function EnglishFooter() {
  const year = new Date().getFullYear();
  return (
    <footer className={styles.footer} lang="en">
      <div className={styles.footerGrid}>
        <div>
          <div className={styles.footerBrand}>
            <Image
              src="/images/logo/autosleutel24-logo-footer-wit-utrecht.webp"
              alt="Autosleutel24 logo (white)"
              width={160}
              height={42}
              style={{ height: '42px', width: 'auto', display: 'block' }}
            />
          </div>
          <p className={styles.footerDesc}>Mobile car key specialist for all makes: car key lost, broken or a spare key, and cars opened without damage. On site within 30-60 min, 24/7. We come to you in Amsterdam, Utrecht, Almere, The Hague, Rotterdam, Arnhem, Amersfoort, Hilversum, Nijmegen and Apeldoorn, and throughout the provinces of Utrecht, North Holland, South Holland, Gelderland and Flevoland.</p>
          <div className={styles.footerBadges}>
            <span>KVK: {SITE_CONFIG.kvk}</span>
            {isBtwConfigured() && <span>VAT: {SITE_CONFIG.btw}</span>}
            <span><a href={SITE_CONFIG.social.google} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>{SITE_CONFIG.rating} ★ Google-reviews</a></span>
            <span>12-month warranty</span>
          </div>
          <div className={styles.footerContact}>
            <a href={`tel:${SITE_CONFIG.phoneTel}`}>{SITE_CONFIG.phone}</a>
            <a href={`mailto:${SITE_CONFIG.email}`}>{SITE_CONFIG.email}</a>
            <span className={styles.hours}>Available 24/7</span>
          </div>
        </div>

        <div>
          <h3 className={styles.colTitle}>In English</h3>
          <ul className={styles.linkList}>
            {ENGLISH_NAV.map((l) => (
              <li key={l.href}><Link href={l.href}>{l.label}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className={styles.colTitle}>Opening hours</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', color: 'rgba(255,255,255,0.65)' }}>
            <tbody>
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => (
                <tr key={day} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <td style={{ padding: '0.35rem 0', fontWeight: 500 }}>{day}</td>
                  <td style={{ padding: '0.35rem 0', textAlign: 'right', color: 'var(--orange-400)', fontWeight: 600 }}>Open 24 hours</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <div className={styles.bottomInner}>
          <p>© {year} {SITE_CONFIG.fullName}. All rights reserved.</p>
          <p style={{ fontSize: '0.8rem' }}>
            {SITE_CONFIG.name} is a trade name of {COMPANY.name} · {COMPANY.address} (no shop, we come to you) · KvK {COMPANY.kvk}{isBtwConfigured() && <> · VAT {COMPANY.btw}</>}
          </p>
          <p style={{ fontSize: '0.75rem', opacity: 0.75 }}>
            {SITE_CONFIG.name} is an independent specialist and is not affiliated with the car makes mentioned. Brand names and logos are the property of their respective manufacturers.
          </p>
          <PartnerDisclosure lang="en" style={{ margin: 0, fontSize: '0.75rem', color: 'rgba(255,255,255,0.65)', opacity: 1 }} />
          <div className={styles.bottomLinks}>
            <Link href="/privacybeleid">{inDutch('Privacy policy')}</Link>
            <Link href="/cookiebeleid">{inDutch('Cookie policy')}</Link>
            <Link href="/algemene-voorwaarden">{inDutch('Terms and conditions')}</Link>
            {/* Lets visitors change or withdraw consent (AVG art. 7 lid 3) */}
            <ConsentPreferencesButton lang="en" />
            <Link href="/contact">{inDutch('Contact')}</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function Footer({ lang = 'nl' }: { lang?: Lang } = {}) {
  if (lang === 'en') return <EnglishFooter />;
  const year = new Date().getFullYear();
  return (
    <>
      <footer className={styles.footer}>
        <div className={styles.footerGrid}>
          {/* Brand column */}
          <div>
            <div className={styles.footerBrand}>
              <Image
                src="/images/logo/autosleutel24-logo-footer-wit-utrecht.webp"
                alt="Autosleutel24 Logo (Wit)"
                width={160}
                height={42}
                style={{ height: '42px', width: 'auto', display: 'block' }}
              />
            </div>
            <p className={styles.footerDesc}>Mobiele autosleutelspecialist voor alle merken: autosleutel kwijt, kapot of bijmaken, en auto open zonder schade. Binnen 30-60 min ter plaatse, 24/7. Wij komen naar u toe in <Link href="/autosleutel-bijmaken-amsterdam" className={styles.seoLink}>Amsterdam</Link>, <Link href="/autosleutel-bijmaken-utrecht" className={styles.seoLink}>Utrecht</Link>, <Link href="/autosleutel-bijmaken-almere" className={styles.seoLink}>Almere</Link>, <Link href="/steden/den-haag" className={styles.seoLink}>Den Haag</Link>, <Link href="/steden/rotterdam" className={styles.seoLink}>Rotterdam</Link>, <Link href="/steden/arnhem" className={styles.seoLink}>Arnhem</Link>, <Link href="/steden/amersfoort" className={styles.seoLink}>Amersfoort</Link>, <Link href="/steden/hilversum" className={styles.seoLink}>Hilversum</Link>, <Link href="/steden/nijmegen" className={styles.seoLink}>Nijmegen</Link> en <Link href="/steden/apeldoorn" className={styles.seoLink}>Apeldoorn</Link>, en in heel <Link href="/regio/utrecht" className={styles.seoLink}>Utrecht</Link>, <Link href="/regio/noord-holland" className={styles.seoLink}>Noord-Holland</Link>, <Link href="/regio/zuid-holland" className={styles.seoLink}>Zuid-Holland</Link>, <Link href="/regio/gelderland" className={styles.seoLink}>Gelderland</Link> en <Link href="/regio/flevoland" className={styles.seoLink}>Flevoland</Link>.</p>
            <div className={styles.footerBadges}>
              <span>KVK: {SITE_CONFIG.kvk}</span>
              {isBtwConfigured() && <span>BTW: {SITE_CONFIG.btw}</span>}
              <span><a href={SITE_CONFIG.social.google} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'none' }}>{SITE_CONFIG.rating} ★ Google-reviews</a></span>
              <span>12 mnd garantie</span>
            </div>
            <div style={{ marginTop: '1.25rem', marginBottom: '1.5rem' }}>
              <a
                href={SITE_CONFIG.social.marktplaats}
                target="_blank"
                rel="noopener noreferrer"
                style={{ display: 'inline-block', textDecoration: 'none' }}
              >
                <Image
                  src="/images/seo/marktplaats-autosleutel24-verifieerd.webp"
                  alt="Autosleutel24 op Marktplaats - Geverifieerde verkoper"
                  width={200}
                  height={60}
                  style={{ height: '60px', width: 'auto', display: 'block', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.12)' }}
                />
              </a>
              <div className={styles.googleBtnWrapper}>
                <div {...{ 'google-add-preferred-source-btn': 'true' }} data-theme="dark" data-lang="nl" style={{ width: '100%' }}></div>
              </div>
            </div>
            <div className={styles.footerContact}>
              <a href={`tel:${SITE_CONFIG.phoneTel}`}>{SITE_CONFIG.phone}</a>
              <a href={`mailto:${SITE_CONFIG.email}`}>{SITE_CONFIG.email}</a>
              <span className={styles.hours}>24/7 Bereikbaar</span>
            </div>
          </div>

          {/* Diensten & Spoed */}
          <div>
            <h3 className={styles.colTitle}>Spoedhulp</h3>
            <ul className={styles.linkList}>
              {spoed.map(([label, href]) => <li key={href}><Link href={href} style={{ color: 'var(--orange-400)' }}>{label}</Link></li>)}
            </ul>
            <h3 className={styles.colTitle} style={{ marginTop: '1.5rem' }}>Diensten</h3>
            <ul className={styles.linkList}>
              {diensten.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}
            </ul>
          </div>

          {/* Merken */}
          <div>
            <h3 className={styles.colTitle}>Merken</h3>
            <ul className={styles.linkList}>
              {BRANDS.filter(b => b.priority === 'P1').map(b => (
                <li key={b.slug}><Link href={`/merken/${b.nameSlug}-autosleutel-bijmaken`}>{b.name} sleutel bijmaken</Link></li>
              ))}
              <li><Link href="/merken">Alle {BRAND_COUNT} merken →</Link></li>
              <li><Link href="/zakelijk">Zakelijk &amp; partners</Link></li>
              <li><Link href="/monteur-worden">Monteur worden</Link></li>
            </ul>
            {/*
              The webshop's main entry points, from every page of this site:
              the links that let search engines find and rank the shop fastest.
              Plain <a>: /webshop is a separate app behind a rewrite.
            */}
            <h3 className={styles.colTitle} style={{ marginTop: '1.5rem' }}>Webshop</h3>
            <ul className={styles.linkList}>
              <li><a href="/webshop/categorie/afstandsbedieningen">Autosleutels met afstandsbediening</a></li>
              <li><a href="/webshop/categorie/behuizingen">Sleutelbehuizingen</a></li>
              <li><a href="/webshop/categorie/smart-keys">Smart keys</a></li>
              <li><a href="/webshop/categorie/batterijen">Sleutelbatterijen</a></li>
              <li><a href="/webshop/advies">Advies over autosleutels</a></li>
              <li><a href="/webshop" style={{ color: 'var(--orange-400)', fontWeight: 600 }}>Naar de webshop →</a></li>
            </ul>
            <h3 className={styles.colTitle} style={{ marginTop: '1.5rem' }}>Blog &amp; Advies</h3>
            <ul className={styles.linkList}>
              <li><Link href="/blog/autosleutel-batterij-vervangen-stappenplan">Batterij Vervangen</Link></li>
              <li><Link href="/blog/autosleutel-gestolen-wat-te-doen">Sleutel Gestolen?</Link></li>
              <li><Link href="/kennisbank" style={{ color: 'var(--orange-400)', fontWeight: 600 }}>Technische Kennisbank →</Link></li>
            </ul>
          </div>

          {/* Steden */}
          <div>
            {/*
              The phrase belongs in the heading, once — not on every link.
              This list used to render "Amsterdam autosleutel bijmaken", "Den
              Haag autosleutel bijmaken" and so on for twenty cities, on every
              page of the site. That is roughly 900 repetitions of one phrase
              across the footer alone, which is keyword stuffing rather than
              navigation, and it made the links harder to scan for the
              visitors they are actually there for. The city name is what
              someone is looking for in a list of cities.
            */}
            <h3 className={styles.colTitle}>Autosleutel bijmaken per stad</h3>
            <ul className={styles.linkList}>
              {steden.map(([label, href]) => (
                <li key={href}>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Over Ons & Openingstijden */}
          <div>
            <h3 className={styles.colTitle}>Over Ons</h3>
            <ul className={styles.linkList} style={{ marginBottom: '1.5rem' }}>
              <li><Link href="/beoordelingen">Klantbeoordelingen</Link></li>
              <li><Link href="/galerij">Onze Galerij</Link></li>
              <li><Link href="/over-ons">Over Ons</Link></li>
            </ul>

            <h3 className={styles.colTitle}>Openingstijden</h3>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', color: 'rgba(255,255,255,0.65)' }}>
              <tbody>
                {[
                  ['Maandag', '24 uur geopend'],
                  ['Dinsdag', '24 uur geopend'],
                  ['Woensdag', '24 uur geopend'],
                  ['Donderdag', '24 uur geopend'],
                  ['Vrijdag', '24 uur geopend'],
                  ['Zaterdag', '24 uur geopend'],
                  ['Zondag', '24 uur geopend'],
                ].map(([dag, tijd]) => (
                  <tr key={dag} style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <td style={{ padding: '0.35rem 0', fontWeight: 500 }}>{dag}</td>
                    <td style={{ padding: '0.35rem 0', textAlign: 'right', color: 'var(--orange-400)', fontWeight: 600 }}>{tijd}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className={styles.bottomBar}>
          <div className={styles.bottomInner}>
            <div className={styles.footerSeoText} style={{ marginBottom: '2rem', paddingBottom: '2rem', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.85rem', lineHeight: '1.6', marginBottom: '1rem' }}>
                Autosleutel24 is uw betrouwbare, mobiele autosleutelspecialist in Nederland. Met onze geavanceerde diagnoseapparatuur en CNC-freesmachines openen wij schadevrij deuren, programmeren wij smart keys en lossen wij 'All Keys Lost' situaties op locatie op. 24/7 bereikbaar in regio <Link href="/autosleutel-bijmaken-utrecht" className={styles.seoLink}>Utrecht</Link>, <Link href="/autosleutel-bijmaken-amsterdam" className={styles.seoLink}>Amsterdam</Link>, <Link href="/steden/den-haag" className={styles.seoLink}>Den Haag</Link>, <Link href="/autosleutel-bijmaken-almere" className={styles.seoLink}>Almere</Link>, <Link href="/steden/amersfoort" className={styles.seoLink}>Amersfoort</Link>, <Link href="/steden/arnhem" className={styles.seoLink}>Arnhem</Link>, <Link href="/steden/nijmegen" className={styles.seoLink}>Nijmegen</Link>, <Link href="/steden/apeldoorn" className={styles.seoLink}>Apeldoorn</Link> en de rest van de Randstad met standaard 12 maanden garantie.
              </p>
            </div>
            <p>© {year} {SITE_CONFIG.fullName}. Alle rechten voorbehouden.</p>
            {/* Legal identity on every page (art. 3:15d BW): name, address, KvK, btw. */}
            <p style={{ fontSize: '0.8rem' }}>
              {SITE_CONFIG.name} is een handelsnaam van {COMPANY.name} · {COMPANY.address} (geen winkel, wij komen naar u toe) · KvK {COMPANY.kvk}{isBtwConfigured() && <> · btw {COMPANY.btw}</>}
            </p>
            {/* The car-brand logos and names describe which cars we work on; we are not a dealer. */}
            <p style={{ fontSize: '0.75rem', opacity: 0.75 }}>
              {SITE_CONFIG.name} is een onafhankelijke specialist en niet verbonden aan de genoemde automerken. Merknamen en logo&apos;s zijn eigendom van de betreffende fabrikanten.
            </p>
            <PartnerDisclosure style={{ margin: 0, fontSize: '0.75rem', color: 'rgba(255,255,255,0.65)', opacity: 1 }} />
            <div className={styles.bottomLinks}>
              {/* Legal pages are served by the site itself. The previous
                  iubenda-hosted URLs returned 404, so both footer links were dead. */}
              <Link href="/privacybeleid">Privacybeleid</Link>
              <Link href="/cookiebeleid">Cookiebeleid</Link>
              <Link href="/algemene-voorwaarden">Algemene voorwaarden</Link>
              {/* Lets visitors change or withdraw consent (AVG art. 7 lid 3) */}
              <ConsentPreferencesButton />
              <Link href="/veelgestelde-vragen">FAQ</Link>
              <Link href="/blog">Blog</Link>
              <Link href="/contact">Contact</Link></div>
          </div>
        </div>
      </footer>
    </>
  );
}
