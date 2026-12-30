/*
 * Make logos for the internal CRM screens only (jobs, leads, invoices), where
 * they help a technician scan a list. The public site shows makes as plain
 * names and never renders these.
 */
const CRM_BRAND_LOGOS: Record<string, string> = {
  'volkswagen': '/brands/volkswagen_sleutel_bijmaken.svg',
  'bmw': '/brands/bmw_sleutel_bijmaken.svg',
  'mercedes-benz': 'https://upload.wikimedia.org/wikipedia/commons/9/90/Mercedes-Logo.svg',
  'audi': '/brands/audi_sleutel_bijmaken.svg',
  'opel': '/brands/opel_sleutel_bijmaken.webp',
  'ford': '/brands/ford_sleutel_bijmaken.svg',
  'renault': '/brands/renault_sleutel_bijmaken.svg',
  'peugeot': '/brands/peugeot_sleutel_bijmaken.svg',
  'toyota': '/brands/toyota_sleutel_bijmaken.svg',
  'seat': '/brands/seat_sleutel_bijmaken.webp',
  'skoda': '/brands/skoda_sleutel_bijmaken.webp',
  'volvo': '/brands/volvo_sleutel_bijmaken.webp',
  'nissan': '/brands/nissan_sleutel_bijmaken.svg',
  'hyundai': '/brands/hyundai_sleutel_bijmaken.svg',
  'kia': '/brands/kia_sleutel_bijmaken.svg',
  'citroën': '/brands/citroen_sleutel_bijmaken.webp',
  'fiat': '/brands/fiat_sleutel_bijmaken.webp',
  'honda': '/brands/honda_sleutel_bijmaken.webp',
  'mazda': '/brands/mazda_sleutel_bijmaken.svg',
  'land rover': '/brands/land_rover_sleutel_bijmaken.webp',
  'porsche': '/brands/porsche_sleutel_bijmaken.webp',
  'mini': '/brands/mini_sleutel_bijmaken.webp',
  'alfa romeo': '/brands/alfa_romeo_sleutel_bijmaken.webp',
  'lexus': '/brands/lexus_sleutel_bijmaken.webp',
  'mitsubishi': '/brands/mitsubishi_sleutel_bijmaken.webp',
  'smart': '/brands/smart_sleutel_bijmaken.webp',
  'maserati': '/brands/maserati_sleutel_bijmaken.webp',
  'subaru': '/brands/subaru_sleutel_bijmaken.svg',
  'dacia': '/brands/dacia_sleutel_bijmaken.svg',
  'dodge': '/brands/dodge_sleutel_bijmaken.webp',
  'ferrari': '/brands/ferrari_sleutel_bijmaken.webp',
  'jaguar': '/brands/jaguar_sleutel_bijmaken.webp',
  'saab': '/brands/saab_sleutel_bijmaken.webp',
  'gmc': '/brands/gmc_sleutel_bijmaken.webp',
  'bentley': '/brands/bentley_sleutel_bijmaken.webp',
};

/**
 * Returns the logo URL for a make, for CRM screens. Normalizes input
 * (e.g. "Mercedes" vs "Mercedes-Benz", "VW" vs "Volkswagen").
 */
export function getBrandLogo(brandName: string | null | undefined): string | null {
  if (!brandName) return null;

  const normalized = brandName.toLowerCase().trim();

  // Handle common variations
  const aliases: Record<string, string> = {
    'vw': 'volkswagen',
    'mercedes': 'mercedes-benz',
    'mb': 'mercedes-benz',
    'mini cooper': 'mini',
    'alfa': 'alfa romeo',
    'landrover': 'land rover',
    'range rover': 'land rover',
  };

  return CRM_BRAND_LOGOS[aliases[normalized] || normalized] ?? null;
}
