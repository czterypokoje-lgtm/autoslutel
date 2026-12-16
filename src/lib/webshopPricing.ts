import 'server-only';
import fixes from '@/data/webshop-price-fixes.json';
import { MARGIN_TIERS, MIN_PRICE, VAT_RATE } from './catalog';

/*
 * What the webshop charges and pays, for the product screens of the CRM.
 *
 * The webshop has its own repo and its own rule; this copies that rule
 * (shelfPrice in its src/lib/catalog.ts). The feed here carries the supplier's
 * price incl. 19% German VAT; the webshop calculates with the net price.
 * quote.ts and the other screens keep shelfPrice(): their prices do not change.
 */
const GERMAN_VAT = 1.19;
const PRICE_UPLIFT = 1.3;
const MARKET_MIN_MARKUP = 1.5;

const COST = fixes.cost as Record<string, number>;
const MARKET = fixes.market as Record<string, number>;

/** Net purchase price, excl. btw. */
export function webshopCost(slug: string, feedCost: number | null): number | null {
  return COST[slug] ?? (feedCost == null ? null : Math.round((feedCost / GERMAN_VAT) * 100) / 100);
}

/** Selling price incl. btw when the office typed none. `cost` is net. */
export function webshopPrice(slug: string, cost: number | null): number | null {
  if (cost == null || !Number.isFinite(cost)) return null;
  const market = MARKET[slug];
  if (market != null) {
    const floor = Math.ceil(cost * MARKET_MIN_MARKUP * (1 + VAT_RATE)) - 0.01;
    return Math.max(MIN_PRICE, Math.round(Math.max(Math.floor(market) - 0.01, floor) * 100) / 100);
  }
  const tier = MARGIN_TIERS.find((t) => cost < t.upTo) ?? MARGIN_TIERS.at(-1)!;
  return Math.max(MIN_PRICE, Math.round((Math.floor(cost * tier.multiplier * PRICE_UPLIFT * (1 + VAT_RATE)) + 0.95) * 100) / 100);
}

/** Profit on the article itself, excl. btw: before postage, payment fee and advertising. */
export function articleProfit(price: number | null, cost: number | null): { euro: number; percent: number } | null {
  if (price == null || cost == null || price <= 0) return null;
  const net = price / (1 + VAT_RATE);
  return { euro: net - cost, percent: ((net - cost) / net) * 100 };
}
