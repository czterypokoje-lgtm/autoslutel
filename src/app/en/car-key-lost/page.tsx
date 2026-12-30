import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/config/site.config';
import ServiceLayout from '@/components/ServiceLayout/ServiceLayout';
import { ARRIVAL } from '@/config/arrival';
import { languageAlternates } from '@/config/english';

/*
 * English version of /autosleutel-kwijt, for English-language ads.
 *
 * The same ServiceLayout from the same service, in English
 * (src/config/diensten.en.ts). The Dutch page also carries the VideoObject
 * markup because it is the video's watch page; that stays there, the video
 * being in Dutch.
 */

const SERVICE_SLUG = 'alle-sleutels-kwijt-auto';
const PATH = '/en/car-key-lost';
const TITLE = `Car Key Lost? New Key On Site Within ${ARRIVAL.replace('min', 'Min')} | All Makes`;

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: `Lost your car key, both keys gone or no spare key? Usually on site within ${ARRIVAL}, new key made on the spot. Price in advance, 24/7, all makes.`,
  alternates: {
    canonical: `${SITE_CONFIG.domain}${PATH}`,
    languages: languageAlternates('/autosleutel-kwijt'),
  },
  openGraph: {
    type: 'website',
    url: `${SITE_CONFIG.domain}${PATH}`,
    title: TITLE,
    description: `Lost your car key and no spare? Usually on site within ${ARRIVAL}, price in advance. All makes, 24/7.`,
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'Car Key Lost — Autosleutel24' }],
  },
};

export default function CarKeyLost() {
  return <ServiceLayout slug={SERVICE_SLUG} basePath={PATH} lang="en" />;
}
