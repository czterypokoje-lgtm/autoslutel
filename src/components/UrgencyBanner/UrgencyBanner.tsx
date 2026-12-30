import styles from './UrgencyBanner.module.css';
import { SITE_CONFIG } from '@/config/site.config';
import { ARRIVAL } from '@/config/arrival';
import type { Lang } from '@/config/english';

export default function UrgencyBanner({ lang = 'nl' }: { lang?: Lang } = {}) {
  if (lang === 'en') {
    return (
      <div className={styles.banner} role="alert" lang="en">
        <div className={styles.inner}>
          <div className={styles.dot} aria-hidden="true" />
          <span className={styles.text}>
            <strong>24/7 Emergency Service</strong> — Average response time {ARRIVAL} — Mobile in the Randstad, Gelderland and Flevoland
          </span>
          <a href={`tel:${SITE_CONFIG.phoneTel}`} className={styles.cta} id="banner-phone-cta">
            Call now: {SITE_CONFIG.phone}
          </a>
        </div>
      </div>
    );
  }
  return (
    <div className={styles.banner} role="alert">
      <div className={styles.inner}>
        <div className={styles.dot} aria-hidden="true" />
        <span className={styles.text}>
          <strong>24/7 Spoed Service</strong> — Gemiddelde reactietijd {SITE_CONFIG.responseTime} — Mobiel in de Randstad, Gelderland en Flevoland
        </span>
        <a href={`tel:${SITE_CONFIG.phoneTel}`} className={styles.cta} id="banner-phone-cta">
          Bel Direct: {SITE_CONFIG.phone}
        </a>
      </div>
    </div>
  );
}
