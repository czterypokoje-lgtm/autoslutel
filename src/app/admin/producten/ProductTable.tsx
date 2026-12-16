'use client';

import { Fragment } from 'react';
import Link from 'next/link';
import styles from '../klanten/klanten.module.css';
import jobStyles from '../jobs/jobs.module.css';

export interface ProductRow {
  slug: string;
  title: string;
  category: string;
  audience: string;
  makes: string[];
  image: string | null;
  /** Net purchase price and selling price incl. btw, as the webshop uses them. */
  cost: number | null;
  price: number | null;
  profit: { euro: number; percent: number } | null;
  published: boolean | null;
  priceOverride: number | null;
  titleOverride: string | null;
  trackStock: boolean;
  stockQuantity: number;
  minQuantity: number;
  featured: boolean;
}

const MONEY = new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' });

export default function ProductTable({
  rows,
  page,
  pages,
}: {
  rows: ProductRow[];
  page: number;
  pages: number;
}) {
  if (rows.length === 0) {
    return (
      <>
        <div className={styles.wrap}>
          <p className={styles.empty}>Geen producten met deze filters.</p>
        </div>
        <div className={styles.cards}>
          <p className={styles.empty}>Geen producten met deze filters.</p>
        </div>
      </>
    );
  }

  return (
    <>
      <div className={styles.wrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Product</th>
              <th>Categorie</th>
              <th>Voor</th>
              <th style={{ textAlign: 'right' }}>Inkoop</th>
              <th style={{ textAlign: 'right' }}>Prijs</th>
              <th style={{ textAlign: 'right' }}>Winst</th>
              <th>Voorraad</th>
              <th>Zichtbaar</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const hidden = row.published === false;
              const low = row.trackStock && row.stockQuantity <= row.minQuantity;

              return (
                <Fragment key={row.slug}>
                  <tr style={hidden ? { opacity: 0.55 } : undefined}>
                    <td>
                      <span className={styles.strong}>
                        {row.titleOverride ?? row.title}
                      </span>
                      <span className={styles.sub}>
                        {row.makes.join(', ') || 'geen merk'} · {row.slug}
                      </span>
                    </td>
                    <td>{row.category}</td>
                    <td>
                      <span className={`${styles.badge} ${styles.no}`}>
                        {row.audience === 'trade' ? 'vakhandel' : 'publiek'}
                      </span>
                    </td>
                    <td className={styles.money}>
                      {row.cost !== null ? MONEY.format(row.cost) : '—'}
                    </td>
                    <td className={styles.money}>
                      {row.price !== null ? MONEY.format(row.price) : '—'}
                      {row.priceOverride !== null && (
                        <span className={styles.sub}>eigen prijs</span>
                      )}
                    </td>
                    <td className={styles.money}>
                      {row.profit ? (
                        <span style={row.profit.euro < 0 ? { color: 'var(--crm-stop)', fontWeight: 700 } : undefined}>
                          {MONEY.format(row.profit.euro)}
                          <span className={styles.sub}>{row.profit.percent.toFixed(0)}% marge</span>
                        </span>
                      ) : '—'}
                    </td>
                    <td>
                      {row.trackStock ? (
                        <span style={low ? { color: 'var(--crm-stop)', fontWeight: 700 } : undefined}>
                          {row.stockQuantity}
                          {low && ' · bijbestellen'}
                        </span>
                      ) : (
                        <span className={styles.sub}>niet bijgehouden</span>
                      )}
                    </td>
                    <td>
                      <span className={`${styles.badge} ${hidden ? styles.no : styles.ok}`}>
                        {hidden ? 'verborgen' : 'zichtbaar'}
                      </span>
                    </td>
                    <td>
                      <Link
                        className={jobStyles.navBtn}
                        href={`/admin/producten/${encodeURIComponent(row.slug)}`}
                      >
                        Bewerk
                      </Link>
                    </td>
                  </tr>
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className={styles.cards}>
        {rows.map((row) => {
          const hidden = row.published === false;
          const low = row.trackStock && row.stockQuantity <= row.minQuantity;

          return (
            <div key={row.slug} className={styles.card} style={hidden ? { opacity: 0.55 } : undefined}>
              <div className={styles.cardHead}>
                <Link
                  className={`${styles.strong} ${styles.link} ${styles.cardTitle}`}
                  href={`/admin/producten/${encodeURIComponent(row.slug)}`}
                >
                  {row.titleOverride ?? row.title}
                  <span className={styles.sub}>{row.makes.join(', ') || 'geen merk'} · {row.slug}</span>
                </Link>
                <span className={`${styles.badge} ${hidden ? styles.no : styles.ok}`}>
                  {hidden ? 'verborgen' : 'zichtbaar'}
                </span>
              </div>
              <div className={styles.cardRow}>
                <span className={styles.cardLabel}>Categorie</span>
                <span className={styles.cardValue}>{row.category}</span>
              </div>
              <div className={styles.cardRow}>
                <span className={styles.cardLabel}>Voor</span>
                <span className={styles.cardValue}>{row.audience === 'trade' ? 'vakhandel' : 'publiek'}</span>
              </div>
              <div className={styles.cardRow}>
                <span className={styles.cardLabel}>Inkoop</span>
                <span className={styles.cardValue}>
                  {row.cost !== null ? MONEY.format(row.cost) : '—'}
                </span>
              </div>
              <div className={styles.cardRow}>
                <span className={styles.cardLabel}>Prijs</span>
                <span className={styles.cardValue}>
                  {row.price !== null ? MONEY.format(row.price) : '—'}
                  {row.priceOverride !== null && ` (eigen prijs)`}
                </span>
              </div>
              <div className={styles.cardRow}>
                <span className={styles.cardLabel}>Winst</span>
                <span className={styles.cardValue} style={row.profit && row.profit.euro < 0 ? { color: 'var(--crm-stop)', fontWeight: 700 } : undefined}>
                  {row.profit ? `${MONEY.format(row.profit.euro)} (${row.profit.percent.toFixed(0)}%)` : '—'}
                </span>
              </div>
              <div className={styles.cardRow}>
                <span className={styles.cardLabel}>Voorraad</span>
                <span
                  className={styles.cardValue}
                  style={low ? { color: 'var(--crm-stop)', fontWeight: 700 } : undefined}
                >
                  {row.trackStock ? `${row.stockQuantity}${low ? ' · bijbestellen' : ''}` : 'niet bijgehouden'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {pages > 1 && (
        <div className={styles.head} style={{ marginTop: 12, justifyContent: 'flex-end' }}>
          <span className={styles.count}>Pagina {page} van {pages}</span>
          {page > 1 && (
            <Link className={styles.link} href={`?p=${page - 1}`}>Vorige</Link>
          )}
          {page < pages && (
            <Link className={styles.link} href={`?p=${page + 1}`}>Volgende</Link>
          )}
        </div>
      )}
    </>
  );
}
