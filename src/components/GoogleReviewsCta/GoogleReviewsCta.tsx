import React from 'react';
import { SITE_CONFIG } from '@/config/site.config';
import { GOOGLE_REVIEWS, GOOGLE_RATING_VALUE } from '@/config/googleReviews';
import type { Lang } from '@/config/english';
import styles from './GoogleReviewsCta.module.css';

interface GoogleReviewsCtaProps {
  /** Optional heading override, e.g. "Beoordelingen uit Utrecht". */
  title?: string;
  /** Optional intro line shown under the heading. */
  intro?: string;
  /** Show only the first N reviews; the link below goes to all of them on Google. */
  limit?: number;
  /** 'en' leads with the reviews written in English and labels the block in English. */
  lang?: Lang;
}

/*
 * The review cards come from the Google Business Profile, refreshed on every
 * build (src/config/googleReviews.ts). Name, stars and text are shown as the
 * reviewer wrote them, in the order Google returns them, whatever the score.
 */
export const REVIEWS = GOOGLE_REVIEWS;

const MONTHS_NL = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Month and year a review was published. A fixed date, so it never goes stale the way "2 weeks ago" does. */
export function reviewWhen(publishedAt: string | null, lang: Lang = 'nl'): string {
  const d = publishedAt ? new Date(publishedAt) : null;
  if (!d || Number.isNaN(d.getTime())) return '';
  return `${(lang === 'en' ? MONTHS_EN : MONTHS_NL)[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** Five stars with the first `value` of them filled, so 4.6 reads as 4.6 and not as 5. */
export function Stars({ value, lang = 'nl', size }: { value: number; lang?: Lang; size?: string }) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  return (
    <span
      role="img"
      aria-label={lang === 'en' ? `${value} out of 5 stars` : `${String(value).replace('.', ',')} van 5 sterren`}
      style={{ position: 'relative', display: 'inline-block', color: '#d1d5db', letterSpacing: '2px', fontSize: size ?? '0.95rem', lineHeight: 1 }}
    >
      ★★★★★
      <span aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, width: `${pct}%`, overflow: 'hidden', whiteSpace: 'nowrap', color: '#f59e0b' }}>
        ★★★★★
      </span>
    </span>
  );
}

/* Omnibus rules: say whether and how reviews are checked. We copy them from Google and check nothing ourselves. */
export function reviewSource(lang: Lang = 'nl'): string {
  return lang === 'en'
    ? 'Reviews come from our Google profile. We do not check ourselves whether the writer was a customer.'
    : 'Reviews komen van ons Google-profiel. Wij controleren niet zelf of de schrijver klant was.';
}

export default function GoogleReviewsCta({ title, intro, limit, lang = 'nl' }: GoogleReviewsCtaProps) {
  const profileUrl = SITE_CONFIG.social.google;
  const en = lang === 'en';
  // Google's order. On an English page the reviews written in English come first.
  const ordered = en
    ? [...REVIEWS.filter((r) => r.language === 'en'), ...REVIEWS.filter((r) => r.language !== 'en')]
    : REVIEWS;

  return (
    <div>
      {title && <h2>{title}</h2>}
      {intro && <p>{intro}</p>}

      <div className={styles.ratingBig}>
        <span className={styles.ratingNum}>{SITE_CONFIG.rating}</span>
        <div>
          <div><Stars value={GOOGLE_RATING_VALUE} lang={lang} /></div>
          <span style={{ fontSize: '0.8rem', color: 'var(--gray-500)' }}>
            {en ? `${SITE_CONFIG.reviewCount} Google reviews` : `${SITE_CONFIG.reviewCount} Google-beoordelingen`}
          </span>
        </div>
      </div>
      <div className={styles.reviewGrid}>
        {ordered.slice(0, limit ?? REVIEWS.length).map((r) => (
          <div key={r.name} className={styles.reviewCard}>
            <div><Stars value={r.rating} lang={lang} /></div>
            <p className={styles.reviewText}>&ldquo;{r.text}&rdquo;</p>
            <div className={styles.reviewMeta}>
              <div className={styles.reviewAvatar}>{r.name[0]}</div>
              <div>
                <strong>{r.name}</strong>
                <span>{['Google', reviewWhen(r.publishedAt, lang)].filter(Boolean).join(' · ')}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <p style={{ margin: '1.25rem 0 0', fontSize: '0.8rem', color: 'var(--gray-500)' }}>{reviewSource(lang)}</p>
      <div style={{ marginTop: '0.75rem' }}>
        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ fontSize: '0.9rem', color: '#b93c20', fontWeight: 600, textDecoration: 'none' }}
        >
          {en ? 'See all reviews on Google →' : 'Bekijk alle reviews op Google →'}
        </a>
      </div>
    </div>
  );
}
