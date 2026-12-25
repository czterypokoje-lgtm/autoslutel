// The lead pipeline board: columns read from existing statuses and jobs (src/lib/leadPipeline.ts). Pure.
//   node --test tests/unit/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { stageOf, moveTo, parseAmount, isLiveJob, STAGES } from '../../src/lib/leadPipeline.ts';

test('columns come from the statuses the CRM already has', () => {
  assert.equal(stageOf('new', false), 'nieuw');
  assert.equal(stageOf(null, false), 'nieuw');
  assert.equal(stageOf('qualified', false), 'gekwalificeerd');
  assert.equal(stageOf('contacted', false), 'offerte');
  assert.equal(stageOf('sold', false), 'verkocht');
  assert.equal(stageOf('rejected', false), 'verloren');
  assert.equal(stageOf('duplicate', false), null);
  assert.equal(stageOf('spam', true), null);
  assert.deepEqual(STAGES.map((s) => s.id), ['nieuw', 'gekwalificeerd', 'offerte', 'ingepland', 'verkocht', 'verloren']);
});

test('a job puts an open lead in Ingepland; sold and lost win over the job', () => {
  assert.equal(stageOf('new', true), 'ingepland');
  assert.equal(stageOf('contacted', true), 'ingepland');
  assert.equal(stageOf('sold', true), 'verkocht');
  assert.equal(stageOf('rejected', true), 'verloren');
  assert.equal(isLiveJob('gepland'), true);
  assert.equal(isLiveJob('afgerond'), true);
  assert.equal(isLiveJob('geannuleerd'), false);
});

test('moving a card: a status change, an amount, a job to plan, or a refusal', () => {
  assert.deepEqual(moveTo('nieuw', 'nieuw', false, true), { kind: 'none' });
  assert.deepEqual(moveTo('nieuw', 'gekwalificeerd', false, true), { kind: 'status', status: 'qualified' });
  assert.deepEqual(moveTo('gekwalificeerd', 'offerte', false, true), { kind: 'status', status: 'contacted' });
  assert.deepEqual(moveTo('offerte', 'nieuw', false, true), { kind: 'status', status: 'new' });
  assert.deepEqual(moveTo('offerte', 'verkocht', false, true), { kind: 'sold' });
  assert.deepEqual(moveTo('ingepland', 'verkocht', true, true), { kind: 'sold' });
  assert.deepEqual(moveTo('offerte', 'verloren', false, true), { kind: 'status', status: 'rejected' });
  assert.deepEqual(moveTo('offerte', 'ingepland', false, true), { kind: 'plan' });
  assert.equal(moveTo('offerte', 'ingepland', false, false).kind, 'refuse');
  /* A planned lead cannot go back: its job would pull it straight into Ingepland again. */
  assert.equal(moveTo('ingepland', 'offerte', true, true).kind, 'refuse');
  /* A lost lead can be picked up again. */
  assert.deepEqual(moveTo('verloren', 'offerte', false, true), { kind: 'status', status: 'contacted' });
});

test('amounts: Dutch notation in, euros out, nothing free or malformed', () => {
  assert.equal(parseAmount('289'), 289);
  assert.equal(parseAmount('289,50'), 289.5);
  assert.equal(parseAmount('€ 1.250,00'), 1250);
  assert.equal(parseAmount('1.250'), 1250);
  assert.equal(parseAmount('12.5'), 12.5);
  assert.equal(parseAmount('0'), null);
  assert.equal(parseAmount(''), null);
  assert.equal(parseAmount('abc'), null);
  assert.equal(parseAmount('-5'), null);
  assert.equal(parseAmount('12,345'), null);
});
