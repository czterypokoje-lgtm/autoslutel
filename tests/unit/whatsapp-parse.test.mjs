import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseWebhook, MEDIA_PLACEHOLDER } from '../../src/lib/inbox/whatsappParse.ts';
import { downloadName, mediaExtension, mediaView, pendingMedia, readStoredMedia, showAs, PENDING_GRACE_MS } from '../../src/lib/inbox/mediaMeta.ts';

/* Invented numbers and ids in Meta's webhook shape; nothing here is a real customer. */
const FROM = '31600000001';
const envelope = (messages, extra = {}) => ({
  object: 'whatsapp_business_account',
  entry: [
    {
      id: 'waba-1',
      changes: [
        {
          field: 'messages',
          value: {
            messaging_product: 'whatsapp',
            contacts: [{ wa_id: FROM, profile: { name: 'Test Klant' } }],
            messages,
            ...extra,
          },
        },
      ],
    },
  ],
});
const msg = (type, part, more = {}) => ({ id: `wamid.${type}`, from: FROM, timestamp: '1766650000', type, [type]: part, ...more });
const one = (m) => {
  const { messages } = parseWebhook(envelope([m]));
  assert.equal(messages.length, 1);
  return messages[0];
};

test('a text message is unchanged and carries no media', () => {
  const m = one(msg('text', { body: '  Hallo, ik ben mijn sleutel kwijt  ' }));
  assert.equal(m.text, 'Hallo, ik ben mijn sleutel kwijt');
  assert.equal(m.media, null);
  assert.equal(m.from, FROM);
  assert.equal(m.name, 'Test Klant');
  assert.equal(m.timestamp, 1766650000000);
});

test('a photo without a caption becomes "[foto]" with its media id and type', () => {
  const m = one(msg('image', { id: 'MEDIA1', mime_type: 'image/jpeg', sha256: 'abc' }));
  assert.equal(m.type, 'image');
  assert.equal(m.text, '[foto]');
  assert.deepEqual(m.media, { id: 'MEDIA1', kind: 'image', mime: 'image/jpeg', filename: null, caption: null });
});

test('a photo with a caption uses the caption as the message text', () => {
  const m = one(msg('image', { id: 'MEDIA2', mime_type: 'image/png', caption: ' Dit is de sleutel ' }));
  assert.equal(m.text, 'Dit is de sleutel');
  assert.equal(m.media.caption, 'Dit is de sleutel');
});

test('a voice note is audio with voice=true; codec parameters are stripped from the type', () => {
  const voice = one(msg('audio', { id: 'MEDIA3', mime_type: 'audio/ogg; codecs=opus', voice: true }));
  assert.equal(voice.type, 'audio');
  assert.equal(voice.media.kind, 'voice');
  assert.equal(voice.media.mime, 'audio/ogg');
  assert.equal(voice.text, MEDIA_PLACEHOLDER.voice);

  const audio = one(msg('audio', { id: 'MEDIA4', mime_type: 'audio/mpeg' }));
  assert.equal(audio.media.kind, 'audio');
  assert.equal(audio.text, '[audio]');
});

test('a document keeps its file name; the caption wins over the name as text', () => {
  const plain = one(msg('document', { id: 'MEDIA5', mime_type: 'application/pdf', filename: 'kentekenbewijs.pdf' }));
  assert.equal(plain.text, '[document: kentekenbewijs.pdf]');
  assert.equal(plain.media.filename, 'kentekenbewijs.pdf');

  const captioned = one(msg('document', { id: 'MEDIA6', mime_type: 'application/pdf', filename: 'a.pdf', caption: 'Zie bijlage' }));
  assert.equal(captioned.text, 'Zie bijlage');
  assert.equal(captioned.media.filename, 'a.pdf');
});

test('video and sticker are recognised', () => {
  assert.equal(one(msg('video', { id: 'MEDIA7', mime_type: 'video/mp4', caption: 'Zo doet hij' })).media.kind, 'video');
  const sticker = one(msg('sticker', { id: 'MEDIA8', mime_type: 'image/webp', animated: false }));
  assert.equal(sticker.media.kind, 'sticker');
  assert.equal(sticker.text, '[sticker]');
});

test('a media message without an id, or a type we do not fetch, is noted without media', () => {
  const noId = one(msg('image', { mime_type: 'image/jpeg' }));
  assert.equal(noId.media, null);
  assert.equal(noId.text, '[image]');

  const location = one(msg('location', { latitude: 52.1, longitude: 5.1 }));
  assert.equal(location.media, null);
  assert.equal(location.text, '[location]');
});

test('an odd mime type is dropped instead of trusted', () => {
  assert.equal(one(msg('image', { id: 'MEDIA9', mime_type: 'not a type' })).media.mime, null);
  assert.equal(one(msg('image', { id: 'MEDIA9', mime_type: 42 })).media.mime, null);
});

test('buttons, interactive replies, statuses and junk still parse as before', () => {
  const { messages, statuses } = parseWebhook(
    envelope(
      [
        msg('button', { text: 'Ja graag' }, { id: 'wamid.b' }),
        msg('interactive', { type: 'list_reply', list_reply: { id: 'x', title: 'Sleutel bijmaken' } }, { id: 'wamid.i' }),
        { type: 'text', text: { body: 'geen afzender' } },
      ],
      {
        statuses: [
          { id: 'wamid.out1', status: 'delivered' },
          { id: 'wamid.out2', status: 'failed', errors: [{ title: 'Re-engagement message', message: 'Outside window' }] },
          { id: 'wamid.out3', status: 'deleted' },
        ],
      }
    )
  );
  assert.deepEqual(messages.map((m) => m.text), ['Ja graag', 'Sleutel bijmaken']);
  assert.deepEqual(statuses, [
    { id: 'wamid.out1', status: 'delivered', error: null },
    { id: 'wamid.out2', status: 'failed', error: 'Outside window' },
  ]);
  assert.deepEqual(parseWebhook(null), { messages: [], statuses: [] });
  assert.deepEqual(parseWebhook({ entry: [{}] }), { messages: [], statuses: [] });
});

test('meta.media: pending at first, and the browser never gets the path or the Meta id', () => {
  const media = one(msg('image', { id: 'MEDIA1', mime_type: 'image/jpeg' })).media;
  const stored = pendingMedia(media);
  assert.equal(stored.status, 'pending');
  assert.equal(stored.media_id, 'MEDIA1');

  const at = '2026-12-25T10:00:00.000Z';
  const now = new Date(at).getTime();
  assert.equal(mediaView({ media: stored }, at, now + 5_000).state, 'pending');
  /* A download that never reported back is offered for retry instead of spinning forever. */
  const stale = mediaView({ media: stored }, at, now + PENDING_GRACE_MS + 1);
  assert.equal(stale.state, 'failed');
  assert.equal(stale.error, 'download_failed');

  const ready = mediaView({ media: { ...stored, status: 'stored', path: 'thread/message.jpg', size: 1234 } }, at, now);
  assert.equal(ready.state, 'ready');
  assert.equal(ready.show, 'image');
  assert.equal(ready.size, 1234);
  assert.equal(ready.hasCaption, false);
  assert.ok(!('path' in ready) && !('media_id' in ready));

  assert.equal(mediaView({ type: 'text' }), null);
  assert.equal(mediaView(null), null);
  assert.equal(readStoredMedia({ media: { kind: 'virus', media_id: 'x' } }), null);
  /* "stored" without a path cannot be served, so it reads as failed. */
  assert.equal(readStoredMedia({ media: { kind: 'image', media_id: 'x', status: 'stored' } }).status, 'failed');
});

test('only plain image, audio and video types are shown in place; the rest is a download', () => {
  assert.equal(showAs('image', 'image/jpeg'), 'image');
  assert.equal(showAs('sticker', 'image/webp'), 'image');
  assert.equal(showAs('image', 'image/svg+xml'), 'file');
  assert.equal(showAs('image', 'text/html'), 'file');
  assert.equal(showAs('voice', 'audio/ogg'), 'audio');
  assert.equal(showAs('audio', null), 'file');
  assert.equal(showAs('video', 'video/mp4'), 'video');
  assert.equal(showAs('document', 'application/pdf'), 'file');
  assert.equal(showAs('document', 'image/jpeg'), 'file');
});

test('stored file names: extension by type, and a download name without path tricks', () => {
  assert.equal(mediaExtension('image/jpeg', null), 'jpg');
  assert.equal(mediaExtension('audio/ogg', null), 'ogg');
  assert.equal(mediaExtension('application/x-unknown', 'Tekening.DWG'), 'dwg');
  assert.equal(mediaExtension(null, '../../etc/passwd'), 'bin');
  assert.equal(downloadName({ kind: 'document', mime: 'application/pdf', filename: '../..\\kenteken:"bewijs".pdf' }), '.. .. kenteken bewijs .pdf');
  assert.equal(downloadName({ kind: 'image', mime: 'image/jpeg', filename: null }), 'foto.jpg');
  assert.equal(downloadName({ kind: 'voice', mime: 'audio/ogg', filename: null }), 'spraakbericht.ogg');
});
