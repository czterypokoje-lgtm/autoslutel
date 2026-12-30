import data from './googleReviews.json';

/*
 * The Google rating, review count and review cards, in one place.
 *
 * googleReviews.json is rewritten on every build by
 * scripts/sync-google-reviews.mjs from the Google Business Profile, and a
 * daily check (/api/cron/google-reviews) starts a new build when the profile
 * has changed. Do not type numbers or reviews in by hand: the site shows what
 * Google shows, in the order Google returns it.
 */
export interface GoogleReview {
  name: string;
  /** Stars this reviewer gave, 1 to 5. */
  rating: number;
  /** Language the review was written in, e.g. "nl" or "en". */
  language: string;
  /** ISO date the review was published, when Google gave one. */
  publishedAt: string | null;
  text: string;
}

export const GOOGLE_RATING: string = data.rating.toFixed(1);
export const GOOGLE_RATING_VALUE: number = data.rating;
export const GOOGLE_REVIEW_COUNT: string = String(data.count);
export const GOOGLE_REVIEWS: readonly GoogleReview[] = data.reviews;
export const GOOGLE_PLACE_ID: string = data.placeId;
