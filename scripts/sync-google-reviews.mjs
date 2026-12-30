#!/usr/bin/env node
/*
 * Google rating and reviews, refreshed on every build.
 *
 * Writes src/config/googleReviews.json, the one file the site reads its
 * rating, review count and review cards from. Nobody types those numbers by
 * hand any more: what the site shows is what the Google Business Profile
 * shows, good and bad alike, in the order Google returns it.
 *
 * Needs GOOGLE_PLACES_API_KEY (or the existing GOOGLE_MAPS_API_KEY) with the
 * Places API enabled. Without a key, or when Google does not answer, the file
 * in the repository is left as it is and the build carries on: a failed
 * refresh must never take the site down.
 *
 * Two calls, because each returns at most five reviews:
 *   - Places API (New): Google's "most relevant" five, plus rating and count.
 *   - Places API (legacy), reviews_sort=newest: the five most recent.
 * Either one alone is enough. Texts are the originals, not translations.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const FILE = fileURLToPath(new URL('../src/config/googleReviews.json', import.meta.url));
const KEY = process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY || '';
const TIMEOUT_MS = 8000;
const MAX_REVIEWS = 8;

const log = (msg) => console.log(`[google-reviews] ${msg}`);

async function getJson(url, headers = {}) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(`${res.status} ${body?.error?.message ?? body?.error_message ?? ''}`.trim());
  return body;
}

/** Places API (New): rating, count and the five most relevant reviews. */
export function parseNew(body) {
  return {
    name: body?.displayName?.text ?? '',
    rating: typeof body?.rating === 'number' ? body.rating : null,
    count: typeof body?.userRatingCount === 'number' ? body.userRatingCount : null,
    reviews: (body?.reviews ?? []).map((r) => ({
      name: r?.authorAttribution?.displayName ?? '',
      rating: r?.rating ?? null,
      language: r?.originalText?.languageCode ?? r?.text?.languageCode ?? '',
      publishedAt: r?.publishTime ?? null,
      text: r?.originalText?.text ?? r?.text?.text ?? '',
    })),
  };
}

/** Places API (legacy), newest first. */
export function parseLegacy(body) {
  const result = body?.result ?? {};
  return {
    name: result.name ?? '',
    rating: typeof result.rating === 'number' ? result.rating : null,
    count: typeof result.user_ratings_total === 'number' ? result.user_ratings_total : null,
    reviews: (result.reviews ?? []).map((r) => ({
      name: r?.author_name ?? '',
      rating: r?.rating ?? null,
      language: r?.original_language ?? r?.language ?? '',
      publishedAt: typeof r?.time === 'number' ? new Date(r.time * 1000).toISOString() : null,
      text: r?.text ?? '',
    })),
  };
}

/** Newest first, one card per author, only reviews that say something. */
export function mergeReviews(...lists) {
  const seen = new Set();
  const out = [];
  for (const r of lists.flat()) {
    const stars = Number(r.rating);
    if (!r.name || !r.text?.trim() || !(stars >= 1 && stars <= 5)) continue;
    if (seen.has(r.name)) continue;
    seen.add(r.name);
    out.push({ name: r.name, rating: Math.round(stars), language: (r.language || '').slice(0, 2), publishedAt: r.publishedAt, text: r.text.trim() });
  }
  out.sort((a, b) => String(b.publishedAt ?? '').localeCompare(String(a.publishedAt ?? '')));
  return out.slice(0, MAX_REVIEWS);
}

async function main() {
  const current = JSON.parse(await readFile(FILE, 'utf8'));
  if (!KEY) return log('no GOOGLE_PLACES_API_KEY or GOOGLE_MAPS_API_KEY: keeping the file as it is');
  const placeId = process.env.GOOGLE_PLACE_ID || current.placeId;

  const [fresh, newest] = await Promise.allSettled([
    getJson(`https://places.googleapis.com/v1/places/${placeId}?languageCode=nl`, {
      'X-Goog-Api-Key': KEY,
      'X-Goog-FieldMask': 'displayName,rating,userRatingCount,reviews',
    }).then(parseNew),
    getJson(
      `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}` +
        `&fields=name,rating,user_ratings_total,reviews&reviews_sort=newest&reviews_no_translations=true&language=nl&key=${KEY}`
    ).then((b) => {
      if (b?.status !== 'OK') throw new Error(`${b?.status} ${b?.error_message ?? ''}`.trim());
      return parseLegacy(b);
    }),
  ]);
  for (const [label, r] of [['Places API (New)', fresh], ['Places API (legacy)', newest]]) {
    if (r.status === 'rejected') log(`${label} did not answer: ${r.reason?.message ?? r.reason}`);
  }

  const answers = [newest, fresh].filter((r) => r.status === 'fulfilled').map((r) => r.value);
  const head = answers.find((a) => a.rating !== null && a.count !== null);
  if (!head) return log('no usable answer from Google: keeping the file as it is');
  // The wrong place would put someone else's reviews on the site.
  if (!/autosleutel\s?24/i.test(head.name)) return log(`place is "${head.name}", not Autosleutel24: keeping the file as it is`);

  const reviews = mergeReviews(...answers.map((a) => a.reviews));
  const next = {
    placeId,
    source: 'api',
    fetchedAt: new Date().toISOString(),
    rating: Math.round(head.rating * 10) / 10,
    count: head.count,
    // Google returned no review text at all (it happens): keep the cards we had.
    reviews: reviews.length ? reviews : current.reviews,
  };
  await writeFile(FILE, JSON.stringify(next, null, 2) + '\n');
  log(`rating ${next.rating}, ${next.count} reviews, ${next.reviews.length} cards`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((err) => log(`failed, keeping the file as it is: ${err?.message ?? err}`));
}
