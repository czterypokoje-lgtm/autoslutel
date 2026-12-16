// The prices and limits the chat window shows (src/lib/widgetQuote.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SITE_CONFIG } from '../../src/config/site.config.ts';
import { widgetQuote } from '../../src/lib/widgetQuote.ts';

const P = SITE_CONFIG.prices;
const golf = { make: 'VOLKSWAGEN', year: '2010' };

test('the chat shows the published prices', () => {
  assert.equal(widgetQuote({ service: 'extra-sleutel', keyType: 'keyless', ...golf }).from, Number(P.smartKey));
  assert.equal(widgetQuote({ service: 'extra-sleutel', keyType: 'met_afstandsbediening', ...golf }).from, Number(P.remote));
  assert.equal(widgetQuote({ service: 'extra-sleutel', keyType: 'zonder_afstandsbediening', ...golf }).from, Number(P.transponder));
  assert.equal(widgetQuote({ service: 'sleutels-kwijt', ...golf }).from, Number(P.allKeysLost));
  assert.equal(widgetQuote({ service: 'auto-openen', ...golf }).from, Number(P.unlock));
  assert.equal(widgetQuote({ service: 'contactslot', ...golf }).from, Number(P.ignition));
});

test('no price when the key kind or the job has none', () => {
  for (const q of [{ service: 'extra-sleutel', keyType: 'weet_ik_niet', ...golf }, { service: 'reparatie', ...golf }, { service: 'anders' }, { service: 'toString' }, {}]) {
    assert.equal(widgetQuote(q).from, null);
  }
});

test('a car we cannot do gets the reason and no price', () => {
  const old = widgetQuote({ service: 'extra-sleutel', keyType: 'keyless', make: 'VOLKSWAGEN', year: '1995' });
  assert.equal(old.from, null);
  assert.equal(old.limit.stop, true);
});
