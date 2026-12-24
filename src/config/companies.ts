import { SITE_CONFIG } from '@/config/site.config';

/**
 * The company behind the site, for the identity block (CompanyIdentity).
 *
 * Owner, 23 Dec 2026: there is one operating company, CarKey24 — the same legal
 * entity as the webshop. The website's brand/handelsnaam stays "Autosleutel24"
 * (domain, titles, logo); this is only the legal seller identity (art. 3:15d BW).
 * Values mirror the webshop's src/config/site.config.ts via SITE_CONFIG.
 */
export interface Company {
  /** Legal name, as in the KvK register. */
  name: string;
  /** Street, number, postcode and town of the registered office. */
  address: string;
  kvk: string;
  btw: string;
}

export const COMPANY: Company = {
  name: 'CarKey24',
  address: `${SITE_CONFIG.address.street}, ${SITE_CONFIG.address.postal} ${SITE_CONFIG.address.city}`,
  kvk: SITE_CONFIG.kvk,
  btw: SITE_CONFIG.btw,
};
