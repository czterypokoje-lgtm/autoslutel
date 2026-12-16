import { SITE_CONFIG } from '../config/site.config.ts';
import { serviceLimit } from './serviceLimits.ts';
import type { Scenario } from './scenarios.ts';

/**
 * What the request form in the chat window shows for a job: the same "vanaf"
 * prices as the hero wizard (SITE_CONFIG.prices) and the same workshop limits,
 * so the chat can never say something else than the page it sits on.
 * No published price means null, and the form says the price follows by phone.
 */
export interface WidgetQuote {
  /** Whole euros, incl. btw, always "vanaf". */
  from: number | null;
  scenario: Scenario | null;
  /** Why we cannot do it (stop), or why it takes longer. */
  limit: { stop: boolean; title: string; detail: string } | null;
}

const P = SITE_CONFIG.prices;
const KEY_PRICE: Record<string, string> = { keyless: P.smartKey, met_afstandsbediening: P.remote, zonder_afstandsbediening: P.transponder };

export function widgetQuote(q: { service?: string | null; keyType?: string | null; make?: string | null; year?: string | null }): WidgetQuote {
  const key = q.service === 'extra-sleutel';
  const lost = q.service === 'sleutels-kwijt';
  const verdict = key || lost ? serviceLimit(q.make, q.year, lost ? 'akl' : 'add-key') : { status: 'ok' as const };
  const limit = verdict.status === 'ok' ? null : { stop: verdict.status === 'unavailable', title: verdict.title, detail: verdict.detail };
  const price = key ? KEY_PRICE[q.keyType ?? ''] : lost ? P.allKeysLost : q.service === 'auto-openen' ? P.unlock : q.service === 'contactslot' ? P.ignition : undefined;
  return {
    from: price && !limit?.stop ? Number(price) : null,
    scenario: key ? 'bijmaken' : lost ? 'alle_sleutels_kwijt' : q.service === 'contactslot' ? 'slot' : q.service === 'reparatie' ? 'reparatie' : null,
    limit,
  };
}
