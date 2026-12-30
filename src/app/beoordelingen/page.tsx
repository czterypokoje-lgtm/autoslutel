import type { Metadata } from 'next';
import Link from 'next/link';
import GoogleReviewsCta, { Stars } from '@/components/GoogleReviewsCta/GoogleReviewsCta';
import { GOOGLE_RATING_VALUE } from '@/config/googleReviews';
import { SITE_CONFIG } from '@/config/site.config';

export const metadata: Metadata = {
  title: {
    absolute: `Autosleutel24 Reviews | ${SITE_CONFIG.rating.replace('.', ',')}★ op Google`,
  },
  description: `Lees de Google-reviews over ${SITE_CONFIG.fullName}. Sleutel bijgemaakt of kwijt? Zie de beoordelingen op ons Google-bedrijfsprofiel.`,
  alternates: { canonical: `${SITE_CONFIG.domain}/beoordelingen` },
};

export default function BeoordelingenPage() {
  /*
   * No Review or AggregateRating markup. Ratings a business publishes about
   * itself are self-serving under Google's rules and earn no stars; the score
   * and the reviews below are Google's and link to the Google profile.
   */
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_CONFIG.domain },
      { '@type': 'ListItem', position: 2, name: 'Beoordelingen', item: `${SITE_CONFIG.domain}/beoordelingen` },
    ],
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <section style={{ background: 'linear-gradient(135deg, #070e1a 0%, #0a1628 100%)', padding: '5rem 2rem', textAlign: 'center' }}>
        <span className="section-label">BEOORDELINGEN</span>
        <h1 style={{ color: '#fff', marginBottom: '1rem' }}>Klantbeoordelingen</h1>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginTop: '1rem' }}>
          <span style={{ fontSize: '3.5rem', fontWeight: 700, color: '#f59e0b' }}>{SITE_CONFIG.rating}</span>
          <div>
            <div><Stars value={GOOGLE_RATING_VALUE} size="1.5rem" /></div>
            <a href={SITE_CONFIG.social.google} target="_blank" rel="noopener noreferrer" style={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.9rem', textDecoration: 'underline' }}>
              {SITE_CONFIG.reviewCount} Google-reviews
            </a>
          </div>
        </div>
      </section>

      <div className="container" style={{ padding: '4rem 2rem' }}>
        <GoogleReviewsCta />

        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <a href={SITE_CONFIG.social.google} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-lg" id="all-google-reviews">
            Schrijf uw beoordeling op Google →
          </a>
        </div>
      </div>
    </main>
  );
}
