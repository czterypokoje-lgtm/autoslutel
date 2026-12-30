/*
 * Towns and makes that are in the data but have no indexable page.
 *
 *  - Cities: the towns below are in Noord-Brabant and Limburg, outside the
 *    provinces we serve (Zuid-Holland, Utrecht, Noord-Holland, Gelderland,
 *    Flevoland). They have no page: the old URLs redirect to /steden
 *    (next.config.ts) and they are left out of the sitemap, the map and every
 *    list of towns. The records stay in CITIES because the dispatch and CRM
 *    code reads them.
 *  - Brands: three makes stay out of the index for now (noindex, follow).
 */

export const NOINDEX_CITY_SLUGS: ReadonlySet<string> = new Set([
  // Noord-Brabant and Limburg: not served. Keep equal to the redirect in next.config.ts.
  'breda', 'eindhoven', 'helmond', 'roermond',
  'venlo', 'sittard-geleen', 'heerlen', 'maastricht',
  // District pages (Amsterdam Oost, Utrecht Centrum, ...) are ordinary indexable pages and are not listed here.
]);

export const NOINDEX_BRAND_SLUGS: ReadonlySet<string> = new Set([
  // Stays out of the index for now.
  'daihatsu', 'rolls-royce', 'bentley',
]);

export const isNoindexCity = (slug: string) => NOINDEX_CITY_SLUGS.has(slug);
export const isNoindexBrand = (nameSlug: string) => NOINDEX_BRAND_SLUGS.has(nameSlug.toLowerCase());
