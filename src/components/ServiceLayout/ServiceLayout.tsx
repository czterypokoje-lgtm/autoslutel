import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DIENSTEN, REDIRECTED_SERVICE_SLUGS } from '@/config/diensten';
import { getRelatedBlogPosts } from '@/config/services';
import { problemHref, problemPagesForService } from '@/config/problemPages';
import { SITE_CONFIG, WHATSAPP_URL } from '@/config/site.config';
import LeadCaptureForm from '@/components/LeadCaptureForm/LeadCaptureForm';
import SplitHero from '@/components/SplitHero/SplitHero';
import GalleryMarquee from '@/components/GallerySlider/GalleryMarquee';
import VehicleWizard from '@/components/VehicleWizard/VehicleWizard';
import GallerySlider from '@/components/GallerySlider/GallerySlider';
import FeatureCards from '@/components/FeatureCards/FeatureCards';
import Image from 'next/image';
import HowItWorks from '@/components/HowItWorks/HowItWorks';
import BrandsLogoGrid from '@/components/BrandsLogoGrid/BrandsLogoGrid';
import BrandsMarquee from '@/components/BrandsMarquee/BrandsMarquee';
import VerifiedReviewBanner from '@/components/VerifiedReviewBanner/VerifiedReviewBanner';
import HeroQuickFacts from '@/components/HeroQuickFacts/HeroQuickFacts';

import { CITIES } from '@/config/cities';
import { ARRIVAL } from '@/config/arrival';
import { BRANDS } from '@/config/brands';
import GoogleReviewsCta from '@/components/GoogleReviewsCta/GoogleReviewsCta';
import HeroTrustBadge from '@/components/HeroTrustBadge/HeroTrustBadge';
import { getBaseLocalBusinessSchema } from '@/utils/schema';
import { headingsFor } from '@/config/serviceHeadings';
import { captionFromFilename } from '@/lib/imageCaption';
import { isFlyer } from '@/lib/jobPhotos';
import styles from '@/app/diensten/[slug]/page.module.css';
import fs from 'fs';
import path from 'path';
import { cityPath } from '@/config/cityUrls';
import { DIENSTEN_EN, SERVICE_HEADINGS_EN } from '@/config/diensten.en';
import { inDutch, type Lang } from '@/config/english';

/*
 * The whole service page, as a component two routes can render.
 *
 * It was the body of /diensten/[slug]. /autosleutel-kwijt needs exactly the
 * same page -- the gallery, the brand grid, the regions, both long articles,
 * the emergency CTA and the related posts -- because that is the page the
 * merged AKL service had and the one people were reading. Hand-copying six
 * hundred lines into a second route would guarantee the two drift apart, and
 * the drift would be invisible until a price or a claim changed on one of
 * them and not the other.
 *
 * `basePath` is why this is a parameter and not a constant: every canonical,
 * breadcrumb and element id has to name the URL the reader is actually on,
 * not the slug the content is filed under.
 */
/*
 * `lang="en"` renders the English version (src/config/english.ts). Only the
 * all-keys-lost service has one (src/config/diensten.en.ts), so the English
 * text below covers the sections that service shows; any other slug in
 * English is a 404 rather than a page half in Dutch.
 */
export default function ServiceLayout({ slug, basePath, lang = 'nl' }: { slug: string; basePath: string; lang?: Lang }) {
  const en = lang === 'en';
  const service = (en ? DIENSTEN_EN : DIENSTEN).find(s => s.slug === slug);
  if (!service) notFound();
  const headings = en ? SERVICE_HEADINGS_EN[service.slug] : headingsFor(service.slug, service.title);
  if (!headings) notFound();

  const p1Cities = CITIES.filter(c => c.priority === 'P1').slice(0, 8);
  const popularBrands = BRANDS.filter(b => b.priority === 'P1').slice(0, 8);

  const isOpening = ['auto-openen-zonder-sleutel', 'sleutel-in-auto', 'deur-dichtgevallen', 'kofferbak-openen', 'sleutel-afgebroken-in-slot', 'noodopening-auto', 'auto-openen-zonder-sleutel'].includes(slug);
  /*
   * The lost-key page is not a bijmaken page. It renders this same layout, and the
   * isKey copy (reserve sleutel laten bijmaken, extra sleutel, behuizing) told someone who
   * had lost every key that they were in the wrong place. isLost swaps those sections.
   */
  const isLost = ['autosleutel-kwijt', 'alle-sleutels-kwijt-auto'].includes(slug);
  const isKey = ['sleutel-bijmaken', 'autosleutel-kwijt', 'alle-sleutels-kwijt-auto', 'reserve-autosleutel', 'transponder-programmeren', 'smart-key-programmeren', 'autosleutel-bijmaken'].includes(slug);

  let howItWorksVariant: 'default' | 'akl' | 'ignition' | 'lockout' = 'default';
  if (['autosleutel-kwijt', 'alle-sleutels-kwijt-auto'].includes(slug)) {
    howItWorksVariant = 'akl';
  } else if (['auto-openen-zonder-sleutel', 'sleutel-in-auto', 'deur-dichtgevallen', 'kofferbak-openen', 'noodopening-auto', 'auto-slotenmaker'].includes(slug)) {
    howItWorksVariant = 'lockout';
  } else if (['contactslot-auto-vervangen', 'sleutel-afgebroken-in-slot', 'contactslot-vervangen'].includes(slug)) {
    howItWorksVariant = 'ignition';
  }

  // Load recent work images for this service
  const imagesDirMerken = path.join(process.cwd(), 'public', 'images', 'merken');
  const imagesDirDiensten = path.join(process.cwd(), 'public', 'images', 'diensten');
  let serviceImages: string[] = [];
  try {
    if (fs.existsSync(imagesDirMerken)) {
      const files = fs.readdirSync(imagesDirMerken);
      const matched = files.filter(f => {
        if (isFlyer(f)) return false;
        if (isOpening && f.includes('auto-openen-zonder-sleutel')) return true;
        if (isKey && !isLost && f.includes('autosleutel-bijmaken')) return true;
        return false;
      });
      // Mix up the array to get a variety
      const shuffled = matched.sort(() => 0.5 - Math.random());
      serviceImages.push(...shuffled.slice(0, 4).map(f => `/images/merken/${f}`));
    }
    
    // Fallback/fill with general equipment if needed
    if (!isLost && fs.existsSync(imagesDirDiensten) && serviceImages.length < 4) {
      const equipFiles = fs.readdirSync(imagesDirDiensten);
      serviceImages.push(...equipFiles.slice(0, 4 - serviceImages.length).map(f => `/images/diensten/${f}`));
    }
  } catch (e) {}

  // Dynamic scenarios for better SEO & human tone
  const bulletItems = isLost && en ? [
    { strong: 'All keys lost and no spare key:', text: 'We open the car without damage if it is locked, read out the key code and make a new key on the spot. There is no need to tow it to the dealer.' },
    { strong: 'Key lost or stolen:', text: 'The lost key is erased from the car’s memory, so nobody can start or drive the car with it any more.' },
    { strong: 'Key lost in the street, at work or in a car park:', text: 'We come to where the car is. You do not have to walk back or have the car towed away.' },
    { strong: 'Smart key or keyless key lost:', text: 'We also make and program proximity and keyless keys on the spot.' },
    { strong: 'Key locked in the car and no spare anywhere:', text: 'First we open the car without damage, then, if needed, we make a new key straight away.' }
  ] : isLost ? [
    { strong: 'Alle sleutels kwijt en geen reservesleutel:', text: 'Wij openen de auto schadevrij als hij op slot zit, lezen de sleutelcode uit en maken ter plaatse een nieuwe sleutel. Slepen naar de dealer is niet nodig.' },
    { strong: 'Sleutel verloren of gestolen:', text: 'De verloren sleutel wordt uit het geheugen van de auto gewist, zodat niemand er nog mee kan starten of rijden.' },
    { strong: 'Sleutel kwijt op straat, bij uw werk of in een parkeergarage:', text: 'Wij komen naar de plek waar de auto staat. U hoeft niet terug te lopen of de auto te laten wegslepen.' },
    { strong: 'Smart key of keyless sleutel kwijt:', text: 'Ook proximity- en keyless-sleutels maken en programmeren wij ter plaatse.' },
    { strong: 'Sleutel in de auto opgesloten en nergens een reserve:', text: 'Eerst openen wij de auto schadevrij, daarna maken wij zo nodig meteen een nieuwe sleutel.' }
  ] : isOpening ? [
    { strong: 'Sleutel op de autostoel of in het contact laten liggen:', text: 'U stapt even uit en de centrale deurvergrendeling springt automatisch dicht terwijl de sleutel nog binnen ligt.' },
    { strong: 'Sleutel in de kofferbak beland:', text: 'Tijdens het inladen van boodschappen, sportspullen of bagage klapt de klep dicht terwijl uw sleutel nog in de laadruimte ligt.' },
    { strong: 'Batterij afstandsbediening of smart key leeg:', text: 'De auto reageert niet meer op het signaal en de mechanische noodsleutel in de portiergreep draait niet door vuil of vorst.' },
    { strong: 'Kind of huisdier per ongeluk ingesloten:', text: 'Een acute noodsituatie waarin wij direct met de hoogste prioriteit én schadevrij ingrijpen.' },
    { strong: 'Elektronische storing in de centrale vergrendeling:', text: 'Het slot weigert dienst of de keyless-entry module detecteert de sleutel niet meer na een spanningsdip.' }
  ] : isKey ? [
    { strong: 'U heeft slechts één werkende sleutel over:', text: 'Voorkom acute stress en hoge wegsleepkosten door tijdig een reserve autosleutel met startonderbreker te laten bijmaken.' },
    { strong: 'Autosleutel kwijtgeraakt of gestolen:', text: 'Wij wissen direct de verloren of gestolen sleutels uit de boordcomputer (ECU) zodat uw auto 100% beveiligd blijft tegen diefstal.' },
    { strong: 'Behuizing versleten of knoppen ingedrukt:', text: 'Het sleutelblad is krom of de rubberen drukknoppen zijn kapot waardoor vocht de printplaat kan beschadigen.' },
    { strong: 'Transponder of chip wordt niet meer herkend:', text: 'De startmotor draait wel, maar de motor slaat niet aan omdat het startblokkeringssignaal niet doorkomt.' },
    { strong: 'Extra sleutel nodig voor partner of gezinslid:', text: 'Direct ter plaatse ingeleerd en getest op alle portieren en het contactslot.' }
  ] : [
    { strong: 'Contactslot draait niet of zit muurvast:', text: 'De sleutel wil niet meer draaien in het stuurslot door interne slijtage van de cilinder of het stuurkolomscharnier.' },
    { strong: 'Sleutel afgebroken in het contact of portierslot:', text: 'Wij verwijderen het afgebroken sleutelstuk met speciale extractietools zonder het slot te beschadigen.' },
    { strong: 'Elektronische storing of communicatiefout:', text: 'De startonderbreker of BCM-module blokkeert de startvrijgave van uw voertuig.' },
    { strong: 'Slijtage aan sleutelblad of sleutelbaard:', text: 'Door jarenlang gebruik is het metaal afgesleten waardoor de sleutel hakt of blijft hangen.' }
  ];

  /*
   * Photographs of this service, read off disk rather than listed in code:
   * drop a file into public/images/<slug>/ and it appears. The filename is the
   * caption and the alt text, so it has to read like one —
   * auto_contactslot_vervangen_mercedes_eis_utrecht.webp, not IMG_4821.
   */
  let servicePhotos: string[] = [];
  try {
    servicePhotos = fs
      .readdirSync(path.join(process.cwd(), 'public', 'images', slug))
      .filter((f) => /\.(webp|jpe?g|png)$/i.test(f))
      .sort();
  } catch {
    // No folder for this service yet.
  }

  const pricingHeaders = en
    ? ['Service / Key type', 'Features', 'Our prices', 'Dealer price']
    : ['Dienst / Sleuteltype', 'Kenmerken', 'Onze tarieven', 'Dealer Prijs'];

  /*
   * A service with its own price rows shows only those. The generic table
   * below is the fallback for services that have not been given one — on the
   * contactslot page it meant five of its six rows were about smart keys and
   * behuizingen, which is not what the visitor came for.
   */
  const genericPricingRows = [
    ['Standaard autosleutel (mechanisch)', 'Zonder afstandsbediening, incl. transponder chip', `Vanaf € ${SITE_CONFIG.prices.transponder},-`, '€ 400,- – € 800,- (1-2 wk levertijd)'],
    ['Autosleutel met afstandsbediening', 'Originele kwaliteit, incl. inleren & slijpen', `Vanaf € ${SITE_CONFIG.prices.remote},-`, '€ 500,- – € 1500,- (1-2 wk levertijd)'],
    ['Smart Key / Keyless Entry', 'Proximity start, volledig geprogrammeerd', `Vanaf € ${SITE_CONFIG.prices.smartKey},-`, '€ 500,- – € 1500,- (1-2 wk levertijd)'],
    ['Sleutel behuizing / batterij vervangen', 'Nieuwe behuizing, micro-switches & batterij', `Vanaf € ${SITE_CONFIG.prices.casing},-`, 'Vaak hele sleutel (€ 200+)'],
    ['All Keys Lost (alle sleutels kwijt)', 'Gespecialiseerde noodprogrammering op locatie', `Vanaf € ${SITE_CONFIG.prices.allKeysLost},-`, '€ 500,- – € 1500,- (1-2 wk levertijd)'],
    ['Contactslot reparatie / vervanging', 'Reviseren of nieuw slot incl. sleutels', `Vanaf € ${SITE_CONFIG.prices.ignition},-`, 'Vaak hele stuurkolom (€ 600+)']
  ];

  const pricingRows = service.pricing
    ? service.pricing.map((r) => [r.service, r.features, r.ours, r.dealer])
    : genericPricingRows;

  const howToSchema = {
    '@context': 'https://schema.org', '@type': 'HowTo',
    name: service.h1, description: service.intro,
    step: service.steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, text: s })),
  };
  const faqSchema = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: service.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  const serviceSchema = {
    '@context': 'https://schema.org', '@type': 'Service',
    name: service.title,
    provider: getBaseLocalBusinessSchema(),
    description: service.metaDesc,
    ...(service.priceFrom && { offers: { '@type': 'Offer', priceCurrency: 'EUR', description: service.priceFrom } }),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_CONFIG.domain },
      // The English page has no English services overview to sit under.
      ...(en
        ? [{ '@type': 'ListItem', position: 2, name: service.title, item: `${SITE_CONFIG.domain}${basePath}` }]
        : [
            { '@type': 'ListItem', position: 2, name: 'Diensten', item: `${SITE_CONFIG.domain}/diensten` },
            { '@type': 'ListItem', position: 3, name: service.title, item: `${SITE_CONFIG.domain}${basePath}` },
          ]),
    ],
  };

  return (
    <>
      <script id={`howto-${slug}`} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />
      <script id={`faq-${slug}`} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script id={`svc-${slug}`} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }} />
      <script id={`bc-${slug}`} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <main>
        {/* ── HERO ─────────────────────────────────────────────────────
          *
          * Two layouts, chosen by whether the service has a photograph.
          *
          * With one, it gets SplitHero — the same white hero as the home page
          * and /diensten/autosleutel-bijmaken, with the kenteken wizard beside
          * the picture. Somebody arriving here from an ad used to meet a dark
          * navy band and a flat row of fields: visibly a different site from
          * the one the same campaign shows on the home page.
          *
          * Without one, the dark band stays. The split hero has a picture in
          * it, so a page with no picture cannot use it — most services have no
          * photo of their own yet, and filling the gap with a generic stock
          * image would be worse than the honest dark band. Add a heroImage to
          * a service in diensten.ts and that page upgrades on its own.
          */}
        {service.heroImage ? (
          <SplitHero
            crumbs={[
              { label: 'Home', href: '/' },
              ...(en ? [] : [{ label: 'Diensten', href: '/diensten' }]),
              { label: service.title },
            ]}
            titleTop={service.h1.includes('—') ? service.h1.split('—')[0].trim() : service.h1}
            titleAccent={service.h1.includes('—') ? service.h1.split('—').slice(1).join('—').trim() : undefined}
            lead={service.intro}
            facts={<HeroQuickFacts price={service.priceFrom} lang={lang} />}
            image={service.heroImage}
            lang={lang}
          >
            <VehicleWizard lang={lang} fallback={<LeadCaptureForm phone={SITE_CONFIG.phone} theme="light" lang={lang} />} />
          </SplitHero>
        ) : (
          <section
            className={styles.hero}
            style={slug === 'autosleutels-repareren' ? {
              backgroundImage: `linear-gradient(to right, rgba(15, 23, 42, 0.95) 0%, rgba(15, 23, 42, 0.7) 100%), url('/images/seo/autosleutel_reparatie_hero.webp')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            } : undefined}
          >
            <div className={styles.heroInner}>
              <nav className={styles.breadcrumb} aria-label="Breadcrumb">
                <Link href="/">Home</Link> <span>/</span>
                <Link href="/diensten">Diensten</Link> <span>/</span>
                <span>{service.title}</span>
              </nav>

              <div style={{ marginBottom: '1.25rem', marginTop: '0.25rem' }}>
                <HeroTrustBadge />
              </div>

              <h1>
                {service.h1.includes('—') ? (
                  <>
                    {service.h1.split('—')[0]} — <span style={{ color: 'var(--orange-500)' }}>{service.h1.split('—').slice(1).join('—')}</span>
                  </>
                ) : (
                  service.h1
                )}
              </h1>

              <p className={styles.heroLead}>{service.intro}</p>

              <HeroQuickFacts price={service.priceFrom} tone="dark" />


              <div style={{ marginTop: '2rem' }}>
                <LeadCaptureForm phone={SITE_CONFIG.phone} />
              </div>
            </div>
          </section>
        )}

        {/*
          * The home page's sliding photo wall, for services that have enough
          * photographs of their own to fill it.
          *
          * SIX IS NOT ARBITRARY. GalleryMarquee splits the list across two rows
          * travelling in opposite directions and repeats a row until it is long
          * enough to loop. Below six that repetition is visible — the same
          * photo passing three times in one row reads as a bug, and a wall of
          * work you have not done yet is worse than no wall. Drop more files
          * into public/images/<slug>/ and the grid further down becomes this.
          */}
        {servicePhotos.length >= 6 && (
          <GalleryMarquee
            images={servicePhotos.map((file) => ({
              src: `/images/${slug}/${file}`,
              caption: captionFromFilename(file),
              width: 1000,
              height: 750,
            }))}
            title={`${service.title} — Recent Werk`}
            subtitle="Elke dag op locatie in ons werkgebied."
          />
        )}

        <VerifiedReviewBanner lang={lang} />

        <BrandsMarquee />

        {/* ── TRUST FEATURE CARDS ───────────────────────────────────────────── */}
        {en ? (
        <FeatureCards
          lang="en"
          title={`Your specialist for ${headings.topic}`}
          subtitle={<><span style={{ color: '#f97316' }}>AutoSleutel24</span> solves it quickly for you, right on location.</>}
          videoHeading="How it works — in 40 seconds (video in Dutch)"
          features={[
              {
                id: 'feature-1',
                icon: <Image src="/images/icon_van.webp" alt="Mobile service" width={90} height={90} style={{ borderRadius: '12px' }} />,
                title: 'Car Key Lost? Immediate Help',
                description: 'We come straight to your location for repair or replacement.',
                linkText: inDutch('More about our mobile service'),
                linkUrl: '/diensten'
              },
              {
                id: 'feature-2',
                icon: <Image src="/images/icon_map.webp" alt="Local and nearby" width={90} height={90} style={{ borderRadius: '12px' }} />,
                title: 'Car Locked? Opened Without Damage',
                description: `Usually on site within ${ARRIVAL}. The technician comes to your location.`,
                linkText: inDutch('Find a technician'),
                linkUrl: '/contact'
              },
              {
                id: 'feature-3',
                icon: <Image src="/images/icon_price.webp" alt="Fixed price" width={90} height={90} style={{ borderRadius: '12px' }} />,
                title: 'Fixed price in advance',
                description: 'No surprises afterwards. You know exactly what you will pay before we start.',
                linkText: inDutch('See our prices'),
                linkUrl: '/prijzen'
              },
              {
                id: 'feature-4',
                icon: <Image src="/images/icon_car_check.webp" alt="Warranty" width={90} height={90} style={{ borderRadius: '12px' }} />,
                title: '12 Months Warranty',
                description: 'We give a full 12-month warranty on all our keys as standard.',
                linkText: inDutch('See where we provide our service'),
                linkUrl: '/steden'
              },
              {
                id: 'feature-5',
                icon: <Image src="/images/icon_insurance.webp" alt="24/7 emergency help" width={90} height={90} style={{ borderRadius: '12px' }} />,
                title: '24/7 Emergency Help, Call Now',
                description: '12 months warranty on our work. Available day and night for every emergency.',
                linkText: 'Call now',
                linkUrl: `tel:${SITE_CONFIG.phoneTel}`
              }
            ]}
          />
        ) : (
        <FeatureCards 
          title={`Uw specialist voor ${headings.topic}`}
          subtitle={<><span style={{ color: '#f97316' }}>AutoSleutel24</span> lost het snel voor u op, direct op locatie.</>}
          features={[
              {
                id: 'feature-1',
                icon: <Image src="/images/icon_van.webp" alt="Mobiele Service" width={90} height={90} style={{ borderRadius: '12px' }} />,
                title: 'Autosleutel Kwijt? Direct Hulp',
                description: 'We komen direct naar uw locatie voor reparatie of vervanging.',
                linkText: 'Meer over mobiele service',
                linkUrl: '/diensten'
              },
              {
                id: 'feature-2',
                icon: <Image src="/images/icon_map.webp" alt="Lokaal in de buurt" width={90} height={90} style={{ borderRadius: '12px' }} />,
                title: 'Auto Op Slot? Schadevrij openen',
                description: `Meestal binnen ${SITE_CONFIG.responseTime} ter plaatse. Bel ons en u hoort meteen hoe laat de monteur bij u kan zijn.`,
                linkText: 'Vind een monteur',
                linkUrl: '/contact'
              },
              {
                id: 'feature-3',
                icon: <Image src="/images/icon_price.webp" alt="Vaste prijs" width={90} height={90} style={{ borderRadius: '12px' }} />,
                title: 'Vaste prijs vooraf',
                description: 'Geen verrassingen achteraf. U weet direct wat u betaalt voordat we beginnen.',
                linkText: 'Bekijk onze tarieven',
                linkUrl: '/prijzen'
              },
              {
                id: 'feature-4',
                icon: <Image src="/images/icon_car_check.webp" alt="Garantie" width={90} height={90} style={{ borderRadius: '12px' }} />,
                title: '12 Maanden Garantie',
                description: 'Wij bieden standaard 12 maanden volledige garantie op al onze sleutels.',
                linkText: 'Bekijk waar wij service verlenen',
                linkUrl: '/steden'
              },
              {
                id: 'feature-5',
                icon: <Image src="/images/icon_insurance.webp" alt="24/7 Spoedhulp" width={90} height={90} style={{ borderRadius: '12px' }} />,
                title: '24/7 Spoedhulp Bel Nu',
                description: '12 maanden garantie op ons werk. Dag en nacht bereikbaar voor alle noodgevallen.',
                linkText: 'Bel direct',
                linkUrl: `tel:${SITE_CONFIG.phoneTel}`
              }
            ]}
          />
        )}

        {/* ── HOW IT WORKS (Full width under hero) ── */}
        <HowItWorks variant={howItWorksVariant} lang={lang} />

        {/* ── CONTENT SECTION ─────────────────────────────────────── */}
        <section className={styles.section}>
          <div className={styles.container}>
            <div className={styles.contentGrid}>
              <div className={styles.mainContent}>

                {/* Not sure this is the right service? The problem page sorts that out first. */}
                {!en && problemPagesForService(service.slug).length > 0 && (
                  <p style={{ margin: 0 }}>
                    Liever beginnen bij uw probleem?{' '}
                    {problemPagesForService(service.slug).map((p, i) => (
                      <span key={p.slug}>
                        {i > 0 && ' · '}
                        <Link href={problemHref(p)} style={{ color: 'var(--orange-600)', fontWeight: 600 }}>
                          {`${p.name} →`}
                        </Link>
                      </span>
                    ))}
                  </p>
                )}

                {/* Answer-first steps: the list Google's AI Overview quotes for "wat moet ik doen als…". */}
                {headings.steps && (
                  <div>
                    <h2>{headings.steps.question}</h2>
                    <ol className={styles.bulletList}>
                      {headings.steps.items.map((item) => (
                        <li key={item.slice(0, 40)}>{item}</li>
                      ))}
                    </ol>
                  </div>
                )}

                {/* Section 1: Wanneer Heeft U Dienst Nodig */}
                <div>
                  <h2>{headings.when}</h2>
                  {/* The direct answer, as ordinary text in the body. It used to be a boxed block in the hero, which pushed the call buttons down; here it still answers the question for anyone (or anything) reading the page. */}
                  {service.directAnswer && <p>{service.directAnswer}</p>}
                  {en ? (
                  <p>
                    Problems with car locks or car keys always happen at an inconvenient moment. At {SITE_CONFIG.name} we understand how frustrating and stressful that is. Our specialist technicians are ready for you day and night, and every day they solve the situations below for customers, without damage:
                  </p>
                  ) : (
                  <p>
                    Problemen met autovergrendeling of autosleutels doen zich altijd op een ongelegen moment voor. Bij {SITE_CONFIG.name} begrijpen wij hoe frustrerend en stressvol dit is. Onze gespecialiseerde monteurs staan dag en nacht voor u klaar en lossen onderstaande situaties dagelijks schadevrij voor u op:
                  </p>
                  )}
                  <ul className={styles.bulletList}>
                    {bulletItems.map((item, idx) => (
                      <li key={idx}>
                        <strong>{item.strong}</strong> {item.text}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Section 2: Prijzen Tabel of Openingsmethoden */}
                {isOpening ? (
                  <div>
                    <h2>Schadevrije Openingsmethoden & Garantie</h2>
                    <p>
                      Onze monteurs maken uitsluitend gebruik van geavanceerd, merkspecifiek slotenmakersgereedschap. In tegenstelling tot traditionele garages of bergingdiensten openen wij uw voertuig schadevrij. Wij verbuigen geen deurstijlen, veroorzaken geen lakbeschadigingen en breken nooit ruiten in.
                    </p>
                    <div className={styles.tableWrapper} style={{ marginBottom: '2rem' }}>
                      <table className={styles.pricingTable}>
                        <thead>
                          <tr>
                            <th>Techniek / Gereedschap</th>
                            <th>Toepassing & Situatie</th>
                            <th>Schadevrij Openen</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td><strong>Air Wedge + Long Reach Tool</strong></td>
                            <td>Standaard bij 95% van alle moderne personenauto&apos;s</td>
                            <td>schadevrij, geen druk op lak of rubber</td>
                          </tr>
                          <tr>
                            <td><strong>Lishi 2-in-1 Pick / Decoder</strong></td>
                            <td>Rechtstreeks via het portierslot lockpicken en uitlezen</td>
                            <td>100% mechanische precisie zonder geweld</td>
                          </tr>
                          <tr>
                            <td><strong>Turbo Decoder</strong></td>
                            <td>Hoogbeveiligde sloten (zoals BMW, VAG en Porsche)</td>
                            <td>Veilig en bliksemsnel zonder braaksporen</td>
                          </tr>
                          <tr>
                            <td><strong>Extractie & Cilinder Bypass</strong></td>
                            <td>Bij afgebroken sleutelstukjes in het contact of portierslot</td>
                            <td>Behoud van uw originele slotcilinder</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                    <div className={styles.callout}>
                      <strong>Schadevrije garantie:</strong> Wij werken schadevrij. Mocht er in een uitzonderlijk geval vooraf een risico zijn, dan bespreekt onze monteur dit altijd transparant met u vóór aanvang van de werkzaamheden.
                    </div>
                  </div>
                ) : (
                  <div>
                    <h2>{headings.cost}</h2>
                    {en ? (
                    <p>
                      We believe in fair, clear prices with no hidden costs afterwards. Because we work directly from our fully equipped mobile service vans, you save up to 50% with us compared with the official brand dealer — and you do not have to pay expensive towing costs!
                    </p>
                    ) : (
                    <p>
                      Wij geloven in eerlijke en heldere tarieven zonder verborgen kosten achteraf. Omdat wij rechtstreeks vanuit onze volledig uitgeruste mobiele servicebussen werken, bespaart u bij ons tot wel 50% vergeleken met de officiële merkdealer — én u hoeft geen dure wegsleepkosten te betalen!
                    </p>
                    )}
                    <div className={styles.tableWrapper}>
                      <table className={styles.pricingTable}>
                        <thead>
                          <tr>
                            {pricingHeaders.map((h, i) => (
                              <th key={i}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {/*
                            * data-label carries the column heading down to the
                            * phone layout, where the <thead> is hidden and each
                            * row becomes a card — otherwise "€ 300 - € 500"
                            * would sit there with nothing saying what it is.
                            */}
                          {pricingRows.map((row, idx) => (
                            <tr key={idx}>
                              <td data-label={pricingHeaders[0]}>{row[0]}</td>
                              <td data-label={pricingHeaders[1]}>{row[1]}</td>
                              <td data-label={pricingHeaders[2]}><strong>{row[2]}</strong></td>
                              <td data-label={pricingHeaders[3]}>{row[3]}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {en ? (
                    <div className={styles.callout}>
                      <strong>Transparency in advance:</strong> The exact price depends on your car’s make, model, year and key type. Contact us straight away by phone or WhatsApp and you will immediately receive a fixed quote from us, with no surprises afterwards.
                    </div>
                    ) : (
                    <div className={styles.callout}>
                      <strong>Transparantie vooraf:</strong> De exacte prijs is afhankelijk van uw automerk, model, bouwjaar en sleuteltype. Neem direct contact op via telefoon of WhatsApp en u ontvangt van ons direct een vaste prijsopgave zonder verrassingen achteraf.
                    </div>
                    )}
                  </div>
                )}

                {en ? (
                <div className={styles.callout}>
                  <strong>Need help right now?</strong> Call{' '}
                  <a href={`tel:${SITE_CONFIG.phoneTel}`} style={{ fontWeight: 800 }}>{SITE_CONFIG.phone}</a>
                  {' '}or <a href={WHATSAPP_URL} style={{ fontWeight: 800 }}>send a WhatsApp message</a>: on site usually within {ARRIVAL}, price in advance.
                </div>
                ) : (
                <div className={styles.callout}>
                  <strong>Direct hulp nodig?</strong> Bel{' '}
                  <a href={`tel:${SITE_CONFIG.phoneTel}`} style={{ fontWeight: 800 }}>{SITE_CONFIG.phone}</a>
                  {' '}of <a href={WHATSAPP_URL} style={{ fontWeight: 800 }}>stuur een WhatsApp</a>: meestal binnen {ARRIVAL} ter plaatse, prijs vooraf.
                </div>
                )}

                {/* Section 2.5: SEO Image & Expert Description */}
                <div>
                  <h2>{en ? 'Professional Mobile Service — Right on Location' : 'Professionele Mobiele Service — Direct Ter Plaatse'}</h2>
                  
                  {isLost ? null : slug === 'auto-openen-zonder-sleutel' ? (
                    <img 
                      src="/images/seo/auto_deur_openen_slotenmaker_utrecht_schadevrij.webp" 
                      alt="Autodeur schadevrij openen door monteur" 
                      style={{ width: '100%', borderRadius: '12px', margin: '1.25rem 0', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', objectFit: 'cover', aspectRatio: '16/9' }}
                    />
                  ) : slug === 'autosleutels-repareren' ? (
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, 1fr)',
                      gap: '1rem',
                      margin: '1.25rem 0'
                    }}>
                      <img 
                        src="/images/seo/autosleutels-repareren-werkplaats-utrecht.webp" 
                        alt="SMD-solderen van microswitches en knoppen onder microscoop" 
                        style={{ width: '100%', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.06)', objectFit: 'cover', aspectRatio: '4/3' }} 
                      />
                      <img 
                        src="/images/seo/autosleutels-repareren-inventaris-amsterdam.webp" 
                        alt="Voorraad van behuizingen en reservesleutel onderdelen" 
                        style={{ width: '100%', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.06)', objectFit: 'cover', aspectRatio: '4/3' }} 
                      />
                      <img 
                        src="/images/seo/autosleutels-repareren-onderdelen-almere.webp" 
                        alt="Reservesleutel printplaten, transponders en spoelen" 
                        style={{ width: '100%', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.06)', objectFit: 'cover', aspectRatio: '4/3' }} 
                      />
                      <img 
                        src="/images/seo/autosleutels-repareren-service-amersfoort.webp" 
                        alt="Monteur repareert sleutels ter plaatse" 
                        style={{ width: '100%', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.06)', objectFit: 'cover', aspectRatio: '4/3' }} 
                      />
                    </div>
                  ) : servicePhotos.length > 0 ? (
                    /*
                     * Photos of this service from public/images/<slug>/. Two
                     * hard-coded <img> tags used to sit here repeating the
                     * same files the hero already shows.
                     */
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
                      gap: '1rem',
                      margin: '1.25rem 0'
                    }}>
                      {servicePhotos.map((file) => (
                        <Image
                          key={file}
                          src={`/images/${slug}/${file}`}
                          alt={captionFromFilename(file)}
                          width={480}
                          height={360}
                          style={{ width: '100%', height: 'auto', borderRadius: '8px', boxShadow: '0 4px 15px rgba(0,0,0,0.06)', objectFit: 'cover', aspectRatio: '4/3' }}
                          loading="lazy"
                        />
                      ))}
                    </div>
                  ) : serviceImages.length > 0 ? (
                    <GallerySlider 
                      images={serviceImages.map(src => ({
                        src,
                        caption: captionFromFilename(src),
                      }))}
                      title="Onze service in de hele regio — Galerij"
                    />
                  ) : (
                    <img 
                      src="/autosleutel24-sleutelbijmaken-utrecht.webp" 
                      alt={`Professionele mobiele service voor ${service.title.toLowerCase()} - direct ter plaatse en schadevrij`} 
                      style={{ width: '100%', borderRadius: '12px', margin: '1.25rem 0', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', objectFit: 'cover', aspectRatio: '16/9' }}
                    />
                  )}
                  {en ? (
                  <>
                  <p>
                    When you are dealing with a car lock problem or a broken key, a fast and expert solution is vital. Our mobile service vans work as high-tech workshops on wheels. They are equipped with the same advanced diagnostic equipment and key cutting machines as the official brand dealers. That means your vehicle does not need to be towed; we carry out the full service on your own driveway, at your workplace or on the side of the motorway.
                  </p>
                  <p>
                    Our way of working is based on speed, craftsmanship and reliability. Where a garage often needs several working days or even weeks to order and program a new car key or ignition lock, we arrange it the same day in almost all cases. We read the security codes via the OBD2 diagnostic port, cut the key blade with laser precision and program the immobiliser (transponder) directly into your car’s engine management system.
                  </p>
                  </>
                  ) : (
                  <>
                  <p>
                    Wanneer u te maken krijgt met een autovergrendelingsprobleem of een kapotte sleutel, is een snelle en deskundige oplossing van vitaal belang. Onze mobiele servicebussen fungeren als rijdende high-tech werkplaatsen. Ze zijn uitgerust met dezelfde geavanceerde diagnoseapparatuur en sleutelslijpmachines als de officiële merkdealers. Hierdoor hoeft u uw voertuig niet op te laten slepen; wij voeren de volledige service direct op uw eigen oprit, op uw werkplek of langs de snelweg uit.
                  </p>
                  <p>
                    Onze werkwijze is gebaseerd op snelheid, vakmanschap en betrouwbaarheid. Waar een garage vaak meerdere werkdagen tot zelfs weken levertijd heeft voor het bestellen en inleren van een nieuwe autosleutel of contactslot, regelen wij dit in vrijwel alle gevallen dezelfde dag nog. Wij lezen de beveiligingscodes uit via de OBD2-diagnosepoort, frezen het sleutelblad met laserprecisie en programmeren de startonderbreker (transponder) direct in het motorregelsysteem van uw auto.
                  </p>
                  </>
                  )}
                </div>



                {/* Section 4: Welke Merken Bedienen Wij */}
                <details style={{ margin: '2rem 0' }}>
                  {en ? (
                  <>
                  <summary style={{ cursor: 'pointer', fontSize: '1.3rem', fontWeight: 800 }}>Which car makes do we cover for a lost car key?</summary>
                  <BrandsLogoGrid
                    lang="en"
                    title="Your make? We make the key on the spot"
                    subtitle="Our programming equipment and Lishi opening tools support more than 95% of all car makes on Dutch roads. Among others, we specialise in the makes below (each make’s page is in Dutch):"
                  />
                  </>
                  ) : (
                  <>
                  <summary style={{ cursor: 'pointer', fontSize: '1.3rem', fontWeight: 800 }}>{`Voor welke merken bieden wij ${service.title}?`}</summary>
                  <BrandsLogoGrid
                    title={isLost ? 'Uw merk? Wij maken de sleutel ter plaatse' : 'Voor welke automerken komen wij?'}
                    subtitle="Onze programmeerapparatuur en Lishi-openingsgereedschappen ondersteunen meer dan 95% van alle automerken op de Nederlandse wegen. Wij zijn specialist in onder andere:"
                  />
                  </>
                  )}
                </details>

                {/* Section 5: Waar Komen Wij */}
                <div>
                  <h2>{headings.regions}</h2>
                  <p>
                    {en
                      ? 'With a network of affiliated car key specialists, we serve a large area of the Netherlands every day. Among other places, we come to:'
                      : 'Met een netwerk van aangesloten autosleutelspecialisten bedienen wij dagelijks een groot werkgebied in Nederland. Wij komen onder meer in:'}
                  </p>
                  {/* No arrival time per city here. city.travelTime read "30-60 min"
                      on 61 of 62 records — a constant wearing a data field's clothes,
                      and false for every region beyond the Randstad. The real figure
                      depends on which partner covers the city, which only the city
                      page knows; this list links there rather than guessing. */}
                  <p>
                    {CITIES.filter((c) => c.priority === 'P1').map((c, i, all) => (
                      <span key={c.slug}>
                        <Link href={cityPath(c.slug)}>{c.city}</Link>
                        {i < all.length - 1 ? ' · ' : ''}
                      </span>
                    ))}
                  </p>
                  {/* The other towns stay in the page, collapsed: a 60-item list was a large part of a 28,000px page. */}
                  <details>
                    <summary style={{ cursor: 'pointer', fontWeight: 700, margin: '0.5rem 0' }}>{en ? 'All other cities' : 'Alle overige steden'}</summary>
                    <ul className={styles.bulletList}>
                      {CITIES.filter((c) => c.priority !== 'P1').map((c) => (
                        <li key={c.slug}>
                          <Link href={cityPath(c.slug)}>
                            {c.city}
                          </Link>
                          {` — ${c.region}`}
                        </li>
                      ))}
                    </ul>
                  </details>
                  <p>
                    <Link href="/steden" style={{ fontWeight: 700, color: '#f97316' }}>{en ? `${inDutch('See our full service area by province and city')} →` : 'Bekijk ons volledige werkgebied per provincie en stad →'}</Link>
                  </p>
                </div>

                {/* Section 5.5: Comprehensive Dutch SEO Guide */}
                {en ? (
                <details className="seo-article-block" style={{ marginTop: '3rem', marginBottom: '3rem' }}>
                  <summary style={{ cursor: 'pointer', fontSize: '1.4rem', fontWeight: 800 }}>Everything About a Lost Car Key: Mobile Service, Technology and Insurance</summary>
                  <p>
                    When you need help with <strong>{headings.topic}</strong>, you do not want to depend on long waiting times or expensive towing services from traditional garages. Our experienced mobile locksmiths come straight to your car 24 hours a day, 7 days a week, across our service area. Whether you are at home on the driveway, at work or stranded by the roadside: we are on site within 30 minutes on average.
                  </p>
                  <h3>Advanced Equipment &amp; Opening Without Damage</h3>
                  <p>
                    We work exclusively with high-tech diagnostic equipment and original dealer tokens. To open car doors we use special Lishi 2-in-1 lock decoders, which open the lock through the cylinder without damage. Does a new key need to be programmed? Via the OBD2 diagnostic port we pair the new transponder chip or Keyless Go smart key directly with your car’s immobiliser.
                  </p>
                  <h3>Save Costs Compared with the Dealer &amp; 12 Months Warranty</h3>
                  <p>
                    Because we do not run expensive showrooms or logistics chains, you are often <strong>considerably better off</strong> with us than at the official brand dealer. A spare key costs €{SITE_CONFIG.prices.transponder} to €299 with us. For &quot;all keys lost&quot; you pay €299 to €500 (programming included). And because we come to you on location, you pay <strong>no towing costs</strong>! You get a 12-month written warranty on all our keys and repairs as standard.
                  </p>
                </details>
                ) : (
                <details className="seo-article-block" style={{ marginTop: '3rem', marginBottom: '3rem' }}>
                  <summary style={{ cursor: 'pointer', fontSize: '1.4rem', fontWeight: 800 }}>Alles over {service.title}: Mobiele Service, Techniek en Verzekering</summary>
                  <p>
                    Wanneer u hulp nodig heeft met <strong>{service.title.toLowerCase()}</strong>, wilt u niet afhankelijk zijn van lange wachttijden of dure wegsleepservices van traditionele garages. Onze ervaren mobiele slotenmakers komen 24 uur per dag, 7 dagen per week rechtstreeks naar uw auto toe in ons werkgebied. Of u nu thuis op de oprit staat, op uw werk, of langs de weg bent gestrand: binnen gemiddeld 30 minuten zijn wij ter plaatse.
                  </p>
                  <h3>Geavanceerde Apparatuur &amp; Schadevrij Openen</h3>
                  <p>
                    Wij werken uitsluitend met hightech diagnoseapparatuur en originele dealer-tokens. Voor het openen van autodeuren gebruiken wij speciale Lishi 2-in-1 lock decoders waarmee we het slot schadevrij openen via de cilinder. Moet er een nieuwe sleutel worden ingeleerd? Via de OBD2-diagnosepoort koppelen wij de nieuwe transponderchip of Keyless Go smart key rechtstreeks aan de startonderbreker van uw auto.
                  </p>
                  <h3>Kosten Besparen t.o.v. de Dealer & 12 Maanden Garantie</h3>
                  <p>
                    Doordat wij geen dure showrooms of logistieke ketens onderhouden, bent u bij ons vaak <strong>flink voordeliger uit</strong> dan bij de officiële merkdealer. Een reservesleutel kost bij ons €{SITE_CONFIG.prices.transponder},- tot €299,-. Bij "alle sleutels kwijt" betaalt u €299,- tot €500,- (inclusief programmeren). Bovendien komen wij naar u toe op locatie, dus u betaalt <strong>géén wegsleepkosten</strong>! U ontvangt standaard 12 maanden schriftelijke garantie op al onze sleutels en reparaties.
                  </p>
                </details>
                )}

                {/* Section 6: FAQ Accordion */}
                <div>
                  <h2>{en ? `Frequently asked questions about ${headings.topic}` : `Veelgestelde vragen over ${headings.topic}`}</h2>
                  {service.faq.slice(0, 6).map((f, i) => (
                    <details key={i} className={styles.faqItem}>
                      <summary className={styles.faqQuestion}>
                        {f.q}
                        <span className={styles.faqChevron}>+</span>
                      </summary>
                      <p className={styles.faqAnswer}>
                        {f.a}
                      </p>
                    </details>
                  ))}
                  {service.faq.length > 6 && (
                    <details style={{ margin: '0.75rem 0' }}>
                      <summary style={{ cursor: 'pointer', fontWeight: 700 }}>{en ? `${service.faq.length - 6} more questions` : `Nog ${service.faq.length - 6} vragen`}</summary>
                      {service.faq.slice(6).map((f, i) => (
                    <details key={i} className={styles.faqItem}>
                      <summary className={styles.faqQuestion}>
                        {f.q}
                        <span className={styles.faqChevron}>+</span>
                      </summary>
                      <p className={styles.faqAnswer}>
                        {f.a}
                      </p>
                    </details>
                  ))}
                    </details>
                  )}
                </div>

              </div>

              {/* Sidebar */}
              <aside className={styles.sidebar}>
                <div className={styles.sideCard}>
                  <h3>{en ? 'Need Help Right Now?' : 'Direct Hulp Nodig?'}</h3>
                  {en ? (
                  <p>Call or WhatsApp us directly. We are available 24/7 and with you on location within {ARRIVAL} on average.</p>
                  ) : (
                  <p>Bel of WhatsApp ons direct. Wij zijn 24/7 bereikbaar en gemiddeld binnen {SITE_CONFIG.responseTime} bij u op locatie.</p>
                  )}
                  <a href={`tel:${SITE_CONFIG.phoneTel}`} className={styles.sidePhone} id={`svc-sidebar-${slug}-phone`}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16" aria-hidden="true"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.01 1.18 2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/></svg>
                    {en ? 'Call:' : 'Bel:'} {SITE_CONFIG.phone}
                  </a>
                  <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={styles.sideWa} id={`svc-sidebar-${slug}-wa`}>{en ? 'WhatsApp us' : 'WhatsApp Direct'}</a>
                  <div className={styles.sideList}>
                    {(en
                      ? ['No towing costs', 'Fixed price in advance', 'Invoice ready for your insurer', '12 months warranty', 'Available 24/7']
                      : ['Geen sleepkosten', 'Vaste prijs vooraf', 'Verzekeringsklare factuur', '12 maanden garantie', '24/7 beschikbaar']).map(item => (
                      <div key={item} className={styles.sideListItem}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" width="14" height="14" style={{ color: '#22c55e', flexShrink: 0 }} aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </aside>

            </div>

            {/* Bottom CTA block */}
            <div className={styles.ctaBlock}>
              {en ? (
              <>
              <h2>Need help? Call our mobile emergency service</h2>
              <p>No long waiting times, no expensive towing to the garage. We are available 24 hours a day, 7 days a week and come straight to you.</p>
              </>
              ) : (
              <>
              <h2>Hulp nodig? Bel onze mobiele spoedservice</h2>
              <p>Geen lange wachttijden, geen dure sleepkosten naar de garage. Wij zijn 24 uur per dag, 7 dagen per week beschikbaar en komen direct naar u toe.</p>
              </>
              )}
              <div className={styles.ctaBtnsGrid}>
                <a href={`tel:${SITE_CONFIG.phoneTel}`} className={styles.btnPrimary} id={`svc-cta-${slug}-phone`}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18" aria-hidden="true"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.01 1.18 2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z"/></svg>
                  {en ? 'Call:' : 'Bel:'} {SITE_CONFIG.phone}
                </a>
                <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={styles.btnWhatsapp} id={`svc-cta-${slug}-wa`}>{en ? 'WhatsApp us' : 'WhatsApp Direct'}</a>
              </div>
              {en ? (
              <div className={styles.microText}>
                <span>✓ Direct contact with a technician</span>
                <span>✓ Fixed price in advance, no surprises</span>
                <span>✓ Opening without damage</span>
              </div>
              ) : (
              <div className={styles.microText}>
                <span>✓ Direct contact met monteur</span>
                <span>✓ Vaste prijs vooraf, geen verrassingen</span>
                <span>✓ Schadevrij openen</span>
              </div>
              )}
            </div>

            {/* ── RELATED BLOGS SECTION ────────────────────────────────── */}
            {/* The articles are Dutch, so the English page leaves them out. */}
            {!en && (() => {
              const relatedPosts = getRelatedBlogPosts(slug);
              if (!relatedPosts || relatedPosts.length === 0) return null;
              return (
                <section className={styles.relatedBlogsSection} style={{ borderBottom: 'none', paddingBottom: 0 }}>
                  <div className={styles.relatedBlogsContainer} style={{ padding: 0 }}>
                    <p style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#f97316', marginBottom: '0.5rem' }}>
                      GERELATEERDE KENNIS &amp; ADVIES
                    </p>
                    <h2 className={styles.relatedBlogsTitle}>
                      Handige artikelen over {headings.topic}
                    </h2>
                    <div className={styles.relatedBlogsGrid}>
                      {relatedPosts.map((post) => (
                        <Link
                          key={post.slug}
                          href={`/blog/${post.slug}`}
                          className={styles.blogPostCard}
                          id={`related-blog-${post.slug}`}
                        >
                          <div className={styles.blogPostMeta}>
                            <span className={styles.blogPostReadTime}>{post.readTime} lezen</span>
                            <span className={styles.blogPostDate}>
                              {new Date(post.publishDate).toLocaleDateString('nl-NL', { year: 'numeric', month: 'long', day: 'numeric' })}
                            </span>
                          </div>
                          <h3 className={styles.blogPostTitle}>{post.title}</h3>
                          <p className={styles.blogPostExcerpt}>{post.excerpt}</p>
                          <span className={styles.blogPostLink}>Lees artikel →</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </section>
              );
            })()}

            {/* ── REVIEWS SECTION ────────────────────────────────────── */}
            <section className={styles.reviews}>
              <p style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#f97316', marginBottom: '0.5rem', textAlign: 'center' }}>
                {en ? 'CUSTOMER REVIEWS' : 'KLANTBEOORDELINGEN'}
              </p>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0f172a', margin: '0 0 2rem 0', textAlign: 'center' }}>
                {en ? `What customers say about our help with ${headings.topic}` : `Wat klanten zeggen over ${headings.topic}`}
              </h2>
              <GoogleReviewsCta limit={3} lang={lang} />
            </section>

            {/* ── COMPREHENSIVE SERVICE TECHNICAL SEO GUIDE ── */}
            {en ? (
            <details className="seo-article-block" style={{ marginTop: '3.5rem', marginBottom: '3.5rem', background: '#ffffff', padding: '1.5rem 2.5rem', borderRadius: '16px', border: '1px solid var(--gray-200)' }}>
              <summary style={{ cursor: 'pointer', fontSize: '1.4rem', fontWeight: 800 }}>Everything About a Lost Car Key, from Our Experienced Locksmiths</summary>
              <p>
                Dealing properly with <strong>{headings.topic}</strong> requires precision, specialist tools and up-to-date knowledge of vehicle electronics. In modern cars and commercial vehicles every part — from the ignition lock and the door lock to the remote and the transponder chip — is seamlessly connected to the central on-board computer (ECU, BSI or CAS module). Where conventional garages or general breakdown services often lack the right specialist equipment, <strong>{SITE_CONFIG.name}</strong> is equipped to step in directly on location.
              </p>
              <h3>Why professional mobile help is essential</h3>
              <p>
                When you are dealing with a lockout, a broken key or a fault in your immobiliser, you want to avoid damage to your paintwork, door or electronics. Our technicians work with damage-free Lishi 2-in-1 lock decoders, professional diagnostic computers and high-tech CNC laser machines. We solve the problem right at your door — whether you are at home, at work or on the road.
              </p>
              <h3>Transparent All-In Prices, Insurance and 12 Months Warranty</h3>
              <p>
                We always agree a fixed, clear price in advance, so you are never faced with unexpected costs or high towing costs to a dealer. You also get a 12-month written warranty on all keys, parts and repairs we supply, as standard. Many insurers reimburse our invoice under your WA Extra (third party plus) or Allrisk (comprehensive) car insurance.
              </p>
            </details>
            ) : (
            <details className="seo-article-block" style={{ marginTop: '3.5rem', marginBottom: '3.5rem', background: '#ffffff', padding: '1.5rem 2.5rem', borderRadius: '16px', border: '1px solid var(--gray-200)' }}>
              <summary style={{ cursor: 'pointer', fontSize: '1.4rem', fontWeight: 800 }}>Alles over {service.title} door Onze Ervaren Slotenmakers</summary>
              <p>
                Het vakkundig uitvoeren van <strong>{service.title.toLowerCase()}</strong> vereist nauwkeurigheid, gespecialiseerde gereedschappen en actuele kennis van voertuigelektronica. Bij moderne personenauto&apos;s en bedrijfswagens is elk onderdeel — van het contactslot en het portierslot tot de afstandsbediening en transponderchip — naadloos verbonden met de centrale boordcomputer (ECU, BSI of CAS module). Waar conventionele garages of algemene pechhulpdiensten vaak niet over de juiste specialistische apparatuur beschikken, is <strong>{SITE_CONFIG.name}</strong> uitgerust om direct op locatie in te grijpen.
              </p>
              <h3>Waarom professionele mobiele hulp essentieel is</h3>
              <p>
                Wanneer u te maken heeft met een buitensluiting, een kapotte sleutel of een storing in uw startonderbreker, wilt u voorkomen dat er schade ontstaat aan uw autolak, portier of elektronica. Onze monteurs werken met schadevrije Lishi 2-in-1 lockdecoders, professionele diagnosecomputers en hightech CNC lasermachines. Wij lossen het probleem direct bij u voor de deur op — of u nu thuis bent, op het werk staat of onderweg langs de weg.
              </p>
              <h3>Transparante All-In Prijzen, Verzekering en 12 Maanden Garantie</h3>
              <p>
                Wij hanteren vooraf altijd een vaste en heldere prijsafspraak, zodat u nooit wordt geconfronteerd met onverwachte kosten of hoge sleepkosten naar een dealer. Bovendien ontvangt u op al onze geleverde sleutels, onderdelen en reparaties standaard 12 maanden schriftelijke garantie. U krijgt een factuur die u bij uw eigen verzekeraar kunt indienen. Of u iets vergoed krijgt, hangt af van uw polis.
              </p>
            </details>
            )}

            {/* ── INTERNAL LINKING NETWORK SECTION ── (Dutch pages under Dutch names, so not on the English page) */}
            {!en && (
            <details className="seo-hub-box" style={{ marginTop: '4rem' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 800, fontSize: '1.15rem' }}>Meer diensten, automerken en steden</summary>
              <div className="seo-hub-grid">
                <div>
                  <div className="seo-hub-title">Andere Diensten</div>
                  <div className="seo-hub-col">
                    {DIENSTEN.filter(s => s.slug !== service.slug && !REDIRECTED_SERVICE_SLUGS.has(s.slug)).map(s => (
                      <Link key={s.slug} href={`/diensten/${s.slug}`} className="seo-hub-link">
                        {`${s.title} →`}
                      </Link>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="seo-hub-title">Automerken voor {service.title}</div>
                  <div className="seo-hub-col">
                    {BRANDS.map(b => (
                      <Link key={b.slug} href={`/merken/${b.nameSlug.toLowerCase()}-autosleutel-bijmaken${isLost ? '#sleutel-kwijt' : ''}`} className="seo-hub-link">
                        {isLost ? `${b.name} sleutel kwijt →` : `${b.name} Autosleutel Bijmaken →`}
                      </Link>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="seo-hub-title">{service.title} in de Regio</div>
                  <div className="seo-hub-col">
                    <Link href="/steden" className="seo-hub-link" style={{ fontWeight: 'bold' }}>
                      Bekijk alle steden →
                    </Link>
                    {p1Cities.map(c => (
                      <Link key={c.slug} href={cityPath(c.slug)} className="seo-hub-link">
                        {`${service.title} ${c.city} →`}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </details>
            )}

          </div>
        </section>
      </main>
    </>
  );
}
