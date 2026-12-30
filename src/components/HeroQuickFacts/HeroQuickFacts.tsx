import { ARRIVAL } from '@/config/arrival';
import type { Lang } from '@/config/english';
import styles from './HeroQuickFacts.module.css';

/*
 * What a person standing next to a locked car, or without a key, needs to see
 * before they scroll: how fast and how much, in one small line under the lead. The
 * Bel direct / WhatsApp buttons are not repeated here: they are the top row of the
 * wizard and the form below it (with their tracking ids), and the fixed bar on phones.
 *
 * The price is passed in (each service has its own, from SITE_CONFIG.prices) and
 * the arrival time comes from src/config/arrival.ts, so neither is typed here.
 */
export default function HeroQuickFacts({ price, tone = 'light', lang = 'nl' }: { price?: string; tone?: 'light' | 'dark'; lang?: Lang }) {
  if (lang === 'en') {
    return (
      <div className={`${styles.facts} ${tone === 'dark' ? styles.dark : ''}`}>
        <ul className={styles.list}>
          <li>
            <strong>Usually on site within {ARRIVAL}</strong>
          </li>
          {price ? (
            <li>
              <strong>{price}</strong>, fixed price in advance
            </li>
          ) : null}
          <li>Available 24/7</li>
        </ul>
      </div>
    );
  }
  return (
    <div className={`${styles.facts} ${tone === 'dark' ? styles.dark : ''}`}>
      <ul className={styles.list}>
        <li>
          <strong>Meestal binnen {ARRIVAL}</strong> ter plaatse
        </li>
        {price ? (
          <li>
            <strong>{price}</strong>, vaste prijs vooraf
          </li>
        ) : null}
        <li>24/7 bereikbaar</li>
      </ul>
    </div>
  );
}
