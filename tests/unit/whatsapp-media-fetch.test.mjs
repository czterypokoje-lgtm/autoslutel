import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchWhatsAppMedia } from '../../src/lib/inbox/mediaFetch.ts';

/* A fake Meta: the lookup answers with a download link, the link answers with bytes. Nothing leaves the machine. */
const GRAPH = 'https://graph.example.test/v22.0';
const LINK = 'https://files.example.test/download?mid=1';
const TOKEN = 'test-token-not-real';
const MAX = 1000;

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const file = (bytes, headers = {}) => new Response(bytes, { status: 200, headers });

function fakeMeta({ lookup, download }) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    calls.push({ url: String(url), auth: init?.headers?.Authorization ?? null });
    if (String(url).startsWith(GRAPH)) return lookup();
    return download();
  };
  return { calls, opts: { token: TOKEN, graph: GRAPH, maxBytes: MAX, fetchImpl } };
}

test('looks the id up, then downloads with the same Bearer token', async () => {
  const meta = fakeMeta({
    lookup: () => json({ url: LINK, mime_type: 'image/jpeg', file_size: 3, id: 'M1' }),
    download: () => file(new Uint8Array([1, 2, 3]), { 'Content-Type': 'image/jpeg' }),
  });
  const result = await fetchWhatsAppMedia('M1', null, meta.opts);
  assert.equal(result.ok, true);
  assert.deepEqual([...result.bytes], [1, 2, 3]);
  assert.equal(result.mime, 'image/jpeg');
  assert.deepEqual(meta.calls, [
    { url: `${GRAPH}/M1`, auth: `Bearer ${TOKEN}` },
    { url: LINK, auth: `Bearer ${TOKEN}` },
  ]);
});

test('the media id cannot steer the lookup to another path', async () => {
  const meta = fakeMeta({ lookup: () => json({ error: { message: 'nope' } }, 400), download: () => file(new Uint8Array([1])) });
  await fetchWhatsAppMedia('../me/accounts?x=1', null, meta.opts);
  assert.equal(meta.calls[0].url, `${GRAPH}/..%2Fme%2Faccounts%3Fx%3D1`);
});

test('type: Meta\'s lookup wins, then the webhook\'s, then the download header', async () => {
  const run = (lookupMime, fallback, header) => {
    const meta = fakeMeta({
      lookup: () => json({ url: LINK, ...(lookupMime ? { mime_type: lookupMime } : {}) }),
      download: () => file(new Uint8Array([1]), header ? { 'Content-Type': header } : {}),
    });
    return fetchWhatsAppMedia('M1', fallback, meta.opts);
  };
  assert.equal((await run('audio/ogg; codecs=opus', 'audio/mpeg', 'application/octet-stream')).mime, 'audio/ogg');
  assert.equal((await run(null, 'audio/mpeg', 'application/octet-stream')).mime, 'audio/mpeg');
  assert.equal((await run(null, null, 'application/pdf')).mime, 'application/pdf');
});

test('an expired or unknown id is a lookup failure, and nothing is downloaded', async () => {
  const meta = fakeMeta({ lookup: () => json({ error: { message: 'Unsupported get request' } }, 400), download: () => file(new Uint8Array([1])) });
  const result = await fetchWhatsAppMedia('GONE', null, meta.opts);
  assert.deepEqual(result, { ok: false, error: 'lookup_failed', detail: 'status 400' });
  assert.equal(meta.calls.length, 1);
});

test('the token is never sent to a link that is not https', async () => {
  const meta = fakeMeta({ lookup: () => json({ url: 'http://files.example.test/x' }), download: () => file(new Uint8Array([1])) });
  const result = await fetchWhatsAppMedia('M1', null, meta.opts);
  assert.equal(result.ok, false);
  assert.equal(result.error, 'lookup_failed');
  assert.equal(meta.calls.length, 1);
});

test('too large: announced by Meta, announced by the download, or simply arriving', async () => {
  const announced = fakeMeta({ lookup: () => json({ url: LINK, file_size: MAX + 1 }), download: () => file(new Uint8Array([1])) });
  assert.deepEqual(await fetchWhatsAppMedia('M1', null, announced.opts), { ok: false, error: 'too_large', size: MAX + 1 });
  assert.equal(announced.calls.length, 1, 'no download when Meta already says it is too big');

  const byHeader = fakeMeta({ lookup: () => json({ url: LINK }), download: () => file(new Uint8Array([1]), { 'Content-Length': String(MAX + 5) }) });
  assert.deepEqual(await fetchWhatsAppMedia('M1', null, byHeader.opts), { ok: false, error: 'too_large', size: MAX + 5 });

  /* No honest header: the stream itself is cut off once it passes the cap. */
  let sent = 0;
  const stream = new ReadableStream({
    pull(controller) {
      sent += 400;
      controller.enqueue(new Uint8Array(400));
      if (sent > 100_000) controller.close();
    },
  });
  const byStream = fakeMeta({ lookup: () => json({ url: LINK, file_size: 10 }), download: () => new Response(stream, { status: 200 }) });
  assert.deepEqual(await fetchWhatsAppMedia('M1', null, byStream.opts), { ok: false, error: 'too_large' });
  assert.ok(sent <= MAX + 800, `stopped reading early (read ${sent} bytes)`);
});

test('exactly at the cap is accepted', async () => {
  const meta = fakeMeta({ lookup: () => json({ url: LINK, file_size: MAX }), download: () => file(new Uint8Array(MAX)) });
  const result = await fetchWhatsAppMedia('M1', null, meta.opts);
  assert.equal(result.ok, true);
  assert.equal(result.bytes.byteLength, MAX);
});

test('a refused, empty or broken download fails without throwing, and the detail holds no link or token', async () => {
  const refused = fakeMeta({ lookup: () => json({ url: LINK }), download: () => new Response('gone', { status: 404 }) });
  assert.deepEqual(await fetchWhatsAppMedia('M1', null, refused.opts), { ok: false, error: 'download_failed', detail: 'status 404' });

  const empty = fakeMeta({ lookup: () => json({ url: LINK }), download: () => file(new Uint8Array(0)) });
  assert.deepEqual(await fetchWhatsAppMedia('M1', null, empty.opts), { ok: false, error: 'download_failed', detail: 'empty' });

  const broken = fakeMeta({
    lookup: () => json({ url: LINK }),
    download: () => {
      throw new TypeError(`fetch failed for ${LINK} with ${TOKEN}`);
    },
  });
  const result = await fetchWhatsAppMedia('M1', null, broken.opts);
  assert.deepEqual(result, { ok: false, error: 'download_failed', detail: 'TypeError' });

  const down = fakeMeta({
    lookup: () => {
      throw new Error('network');
    },
    download: () => file(new Uint8Array([1])),
  });
  assert.deepEqual(await fetchWhatsAppMedia('M1', null, down.opts), { ok: false, error: 'lookup_failed', detail: 'Error' });
});
