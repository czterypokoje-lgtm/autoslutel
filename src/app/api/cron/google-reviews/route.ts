import { NextResponse } from 'next/server';
import { GOOGLE_PLACE_ID, GOOGLE_RATING_VALUE, GOOGLE_REVIEW_COUNT } from '@/config/googleReviews';

export const dynamic = 'force-dynamic';

/**
 * Daily check: does the site still show what the Google profile shows?
 *
 * The rating, the review count and the review cards are written into the
 * build by scripts/sync-google-reviews.mjs. This route asks Google for the
 * current rating and count and, when they differ from the ones in this build,
 * starts a new build through a Vercel deploy hook, which fetches everything
 * again. No new review, no new build.
 *
 * Needs CRON_SECRET, a Google key with the Places API enabled
 * (GOOGLE_PLACES_API_KEY or GOOGLE_MAPS_API_KEY) and REVIEWS_DEPLOY_HOOK_URL.
 * Without the hook it only reports the difference; the next ordinary deploy
 * picks the new reviews up anyway.
 */

const TIMEOUT_MS = 8000;
const HOOK_PREFIX = 'https://api.vercel.com/v1/integrations/deploy/';

type Live = { rating: number; count: number };

async function fromPlacesNew(key: string): Promise<Live | null> {
  const res = await fetch(`https://places.googleapis.com/v1/places/${GOOGLE_PLACE_ID}`, {
    headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'rating,userRatingCount' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
    cache: 'no-store',
  });
  if (!res.ok) return null;
  const body = (await res.json()) as { rating?: number; userRatingCount?: number };
  return typeof body.rating === 'number' && typeof body.userRatingCount === 'number'
    ? { rating: body.rating, count: body.userRatingCount }
    : null;
}

async function fromPlacesLegacy(key: string): Promise<Live | null> {
  const url =
    `https://maps.googleapis.com/maps/api/place/details/json?place_id=${GOOGLE_PLACE_ID}` +
    `&fields=rating,user_ratings_total&key=${key}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), cache: 'no-store' });
  if (!res.ok) return null;
  const body = (await res.json()) as { status?: string; result?: { rating?: number; user_ratings_total?: number } };
  const r = body.result;
  return body.status === 'OK' && typeof r?.rating === 'number' && typeof r?.user_ratings_total === 'number'
    ? { rating: r.rating, count: r.user_ratings_total }
    : null;
}

export async function GET(request: Request) {
  if (!process.env.CRON_SECRET) {
    return NextResponse.json({ error: 'CRON_SECRET not configured' }, { status: 503 });
  }
  if (request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) {
    return new NextResponse('Unauthorized', { status: 401 });
  }

  const key = process.env.GOOGLE_PLACES_API_KEY || process.env.GOOGLE_MAPS_API_KEY;
  if (!key) return NextResponse.json({ skipped: true, reason: 'no Google API key set' });

  const built = { rating: GOOGLE_RATING_VALUE, count: Number(GOOGLE_REVIEW_COUNT) };
  let live: Live | null = null;
  try {
    live = (await fromPlacesNew(key)) ?? (await fromPlacesLegacy(key));
  } catch {
    live = null;
  }
  if (!live) return NextResponse.json({ skipped: true, reason: 'Google did not answer', built });

  const liveRating = Math.round(live.rating * 10) / 10;
  const changed = liveRating !== built.rating || live.count !== built.count;
  if (!changed) return NextResponse.json({ changed: false, built });

  const hook = process.env.REVIEWS_DEPLOY_HOOK_URL || '';
  if (!hook.startsWith(HOOK_PREFIX)) {
    return NextResponse.json({ changed: true, redeploy: false, reason: 'REVIEWS_DEPLOY_HOOK_URL not set', built, live: { rating: liveRating, count: live.count } });
  }
  const started = await fetch(hook, { method: 'POST', signal: AbortSignal.timeout(TIMEOUT_MS) })
    .then((r) => r.ok)
    .catch(() => false);
  return NextResponse.json({ changed: true, redeploy: started, built, live: { rating: liveRating, count: live.count } });
}
