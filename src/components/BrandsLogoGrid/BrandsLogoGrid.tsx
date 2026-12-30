import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { Lang } from '@/config/english';
import styles from './BrandsLogoGrid.module.css';

interface BrandsLogoGridProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  hideSeoHeader?: boolean;
  /**
   * How many logos to show before the "show all" toggle. Eight fills exactly
   * one row on desktop, two on tablet, four on a phone.
   */
  initiallyVisible?: number;
  /** Language of the grid's own labels. The brand pages it links to are Dutch. */
  lang?: Lang;
}

export const BRANDS_WITH_LOGOS = [
  { name: 'Volkswagen', slug: 'volkswagen-autosleutel-bijmaken', models: 'Golf, Polo, Tiguan, Passat' },
  { name: 'BMW', slug: 'bmw-autosleutel-bijmaken', models: '1-, 3-, 5-Serie, X1, X3, X5' },
  { name: 'Mercedes-Benz', slug: 'mercedes-autosleutel-bijmaken', models: 'A-Klasse, C-Klasse, E-Klasse, Sprinter' },
  { name: 'Audi', slug: 'audi-autosleutel-bijmaken', models: 'A1, A3, A4, A6, Q3, Q5, Q7' },
  { name: 'Opel', slug: 'opel-autosleutel-bijmaken', models: 'Corsa, Astra, Mokka, Vivaro' },
  { name: 'Ford', slug: 'ford-autosleutel-bijmaken', models: 'Focus, Fiesta, Transit, Kuga' },
  { name: 'Renault', slug: 'renault-autosleutel-bijmaken', models: 'Clio, Captur, Megane, Trafic' },
  { name: 'Peugeot', slug: 'peugeot-autosleutel-bijmaken', models: '208, 308, 2008, 3008, Partner' },
  { name: 'Toyota', slug: 'toyota-autosleutel-bijmaken', models: 'Aygo, Yaris, Corolla, RAV4' },
  { name: 'Seat', slug: 'seat-autosleutel-bijmaken', models: 'Ibiza, Leon, Arona, Ateca' },
  { name: 'Skoda', slug: 'skoda-autosleutel-bijmaken', models: 'Fabia, Octavia, Superb, Kodiaq' },
  { name: 'Volvo', slug: 'volvo-autosleutel-bijmaken', models: 'V40, V60, XC40, XC60, XC90' },
  { name: 'Nissan', slug: 'nissan-autosleutel-bijmaken', models: 'Micra, Qashqai, Juke, Leaf' },
  { name: 'Hyundai', slug: 'hyundai-autosleutel-bijmaken', models: 'i10, i20, i30, Tucson, Kona' },
  { name: 'Kia', slug: 'kia-autosleutel-bijmaken', models: 'Picanto, Rio, Ceed, Sportage' },
  { name: 'Citroën', slug: 'citroen-autosleutel-bijmaken', models: 'C1, C3, C4, Berlingo, Jumper' },
  { name: 'Fiat', slug: 'fiat-autosleutel-bijmaken', models: '500, Panda, Ducato, Tipo' },
  { name: 'Honda', slug: 'honda-autosleutel-bijmaken', models: 'Civic, Jazz, CR-V, HR-V' },
  { name: 'Mazda', slug: 'mazda-autosleutel-bijmaken', models: 'Mazda2, Mazda3, CX-5, MX-5' },
  { name: 'Land Rover', slug: 'land-rover-autosleutel-bijmaken', models: 'Range Rover, Discovery, Evoque' },
  { name: 'Porsche', slug: 'porsche-autosleutel-bijmaken', models: 'Cayenne, Macan, 911, Panamera' },
  { name: 'Mini', slug: 'mini-autosleutel-bijmaken', models: 'Cooper, One, Countryman' },
  { name: 'Alfa Romeo', slug: 'alfa-romeo-autosleutel-bijmaken', models: 'Giulia, Stelvio, Giulietta, MiTo' },
  { name: 'Lexus', slug: 'lexus-autosleutel-bijmaken', models: 'CT200h, RX, IS, NX' },
  { name: 'Mitsubishi', slug: 'mitsubishi-autosleutel-bijmaken', models: 'Outlander, Space Star, Colt, ASX' },
  { name: 'Smart', slug: 'smart-autosleutel-bijmaken', models: 'Fortwo, Forfour' },
  { name: 'Maserati', slug: 'maserati-autosleutel-bijmaken', models: 'Ghibli, Levante, Quattroporte' },
  { name: 'Subaru', slug: 'subaru-autosleutel-bijmaken', models: 'Impreza, Forester, Outback' },
  { name: 'Dacia', slug: 'dacia-autosleutel-bijmaken', models: 'Duster, Sandero, Logan, Spring' },
  { name: 'Dodge', slug: 'dodge-autosleutel-bijmaken', models: 'RAM, Challenger, Charger, Caliber' },
  { name: 'Ferrari', slug: 'ferrari-autosleutel-bijmaken', models: '458, 488, California, F430' },
  { name: 'Jaguar', slug: 'jaguar-autosleutel-bijmaken', models: 'F-Type, XF, XE, F-Pace' },
  { name: 'Saab', slug: 'saab-autosleutel-bijmaken', models: '9-3, 9-5' },
  { name: 'GMC', slug: 'gmc-autosleutel-bijmaken', models: 'Sierra, Yukon, Acadia' },
  { name: 'Bentley', slug: 'bentley-autosleutel-bijmaken', models: 'Continental GT, Bentayga, Flying Spur' }
];

export default function BrandsLogoGrid({
  title,
  subtitle,
  hideSeoHeader = false,
  initiallyVisible = 8,
  lang = 'nl',
}: BrandsLogoGridProps) {
  const en = lang === 'en';
  // Build-time check for localization safety (prevent German/English leaks on Dutch pages)
  if (!en && process.env.NODE_ENV !== 'production') {
    const textToCheck = `${title || ''} ${subtitle || ''}`;
    if (textToCheck && (textToCheck.includes('Welche') || textToCheck.includes('Marken') || textToCheck.includes('What') || textToCheck.includes('brands'))) {
      console.warn('BrandsLogoGrid: Possible language leak detected. Component text appears to be non-Dutch.');
    }
  }

  /*
   * Thirty-five logos at once buried Volkswagen and BMW — the makes people
   * actually arrive looking for — under Bentley, Ferrari and Saab. The common
   * ones lead; the rest are one click away.
   */
  const lead = BRANDS_WITH_LOGOS.slice(0, initiallyVisible);
  const rest = BRANDS_WITH_LOGOS.slice(initiallyVisible);

  return (
    <section className={styles.brandsSection}>
      <div className={`container ${styles.brandsLayout}`}>

        {/* Left Side: Technician Hero */}
        <div className={styles.brandsHero}>
          {/*
           * Hidden below 1024px — see the CSS. This photo exists to sit beside
           * the grid, and on a phone, where it cannot, it becomes a full screen
           * of stock photography between the visitor and the thing they came
           * for. No `priority`: the section sits well below the fold, so
           * preloading it only competed with the real LCP image.
           */}
          <Image
            src="/images/technician_pointing.jpg"
            alt={en ? 'Car key specialist pointing at the car makes' : 'Autosleutel specialist wijst naar merken'}
            width={500}
            height={600}
            className={styles.heroImg}
            loading="lazy"
            sizes="(max-width: 1024px) 0px, 400px"
          />
        </div>

        {/* Right Side: Content and Grid */}
        <div className={styles.brandsContent}>
          {!hideSeoHeader && (
            <div className={styles.brandsSeoHeader}>
              <h2 className={styles.brandsHeading}>{title || 'Autosleutel Bijmaken — Alle Merken'}</h2>
              <p className={styles.brandsLead}>
                {subtitle || 'Wij maken en programmeren autosleutels voor alle gangbare merken direct ter plaatse. Selecteer uw merk:'}
              </p>
            </div>
          )}

          <ul className={styles.brandsLogoGrid}>
            {lead.map((brand) => (
              <BrandCard key={brand.slug} brand={brand} en={en} />
            ))}
          </ul>

          {rest.length > 0 && (
            /*
             * <details> rather than a useState toggle: this stays a server
             * component, ships no JavaScript, and works before hydration. The
             * hidden logos are real markup in the page either way, so every
             * /merken link is still there for a crawler to follow.
             */
            <details className={styles.moreBrands}>
              <summary className={styles.moreToggle}>
                {/*
                  * Names the remainder, not a total. "Alle 35 merken tonen"
                  * read as though we serve 35 makes, while the navigation,
                  * footer and /merken all correctly say 59 — 35 is just how
                  * many makes this grid lists.
                  */}
                <span className={styles.moreOpen}>
                  {en ? `Show ${rest.length} more makes` : `Nog ${rest.length} merken tonen`}
                </span>
                <span className={styles.moreClose}>{en ? 'Show fewer makes' : 'Minder merken tonen'}</span>
              </summary>

              <ul className={`${styles.brandsLogoGrid} ${styles.restGrid}`}>
                {rest.map((brand) => (
                  <BrandCard key={brand.slug} brand={brand} en={en} />
                ))}
              </ul>
            </details>
          )}
        </div>

      </div>
    </section>
  );
}

function BrandCard({ brand, en = false }: { brand: (typeof BRANDS_WITH_LOGOS)[number]; en?: boolean }) {
  return (
    <li className={styles.brandLogoItem}>
      <Link
        href={`/merken/${brand.slug}`}
        className={styles.brandLogoCard}
        title={`${brand.name} — ${brand.models}`}
      >
        <span className={styles.brandWordmark}>{brand.name}</span>
        <span className={styles.brandLogoName}>{en ? 'car keys' : 'sleutel bijmaken'}</span>
      </Link>
    </li>
  );
}
