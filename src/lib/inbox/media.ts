import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { MAX_MEDIA_BYTES, MEDIA_BUCKET, mediaExtension, readStoredMedia, type MediaError, type StoredMedia } from './mediaMeta';
import { fetchWhatsAppMedia } from './mediaFetch';
import { graphUrl } from './whatsapp';

/*
 * Fetching what a customer attached on WhatsApp.
 *
 * Meta hands the webhook a media id, not the file. `GET /{media-id}` answers
 * with a URL that lives about five minutes and needs the same Bearer token, so
 * the download starts right after the message is stored (in the webhook's
 * `after()`), never when somebody opens the thread.
 *
 * The file goes into a private bucket; the message row keeps the path, type and
 * size in `meta.media`. A failure is written there too, so the thread shows the
 * message with "kon niet worden opgehaald" instead of losing it.
 *
 * Nothing here logs the token, the download URL or anything about the customer:
 * only our own message id and a reason.
 */

type Outcome = { ok: true; path: string; mime: string | null; size: number } | { ok: false; error: MediaError; size?: number };

async function fetchAndStore(messageId: string, threadId: string, media: StoredMedia, db: SupabaseClient): Promise<Outcome> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  if (!token) return { ok: false, error: 'not_configured' };

  const file = await fetchWhatsAppMedia(media.media_id, media.mime, { token, graph: graphUrl(''), maxBytes: MAX_MEDIA_BYTES });
  if (!file.ok) {
    console.error('[whatsapp] media fetch failed', { message: messageId, reason: file.error, detail: file.detail ?? null });
    return { ok: false, error: file.error, size: file.size };
  }

  /* Our own ids only: nothing of the customer (number, file name) ends up in an object path. */
  const path = `${threadId}/${messageId}.${mediaExtension(file.mime, media.filename)}`;
  const { error } = await db.storage.from(MEDIA_BUCKET).upload(path, file.bytes, { contentType: file.mime ?? 'application/octet-stream', upsert: true });
  if (error) {
    console.error('[whatsapp] media store failed', { message: messageId, reason: error.message });
    return { ok: false, error: 'store_failed' };
  }
  return { ok: true, path, mime: file.mime, size: file.bytes.byteLength };
}

/**
 * Download the attachment of one stored message and record the result in its
 * `meta.media`. Safe to call again: a message whose file is already stored is
 * left alone. Never throws; returns the new state, or null when the message has
 * no attachment.
 */
export async function storeInboundMedia(messageId: string, db: SupabaseClient = createSupabaseAdminClient()): Promise<StoredMedia | null> {
  try {
    const { data, error } = await db.from('inbox_messages').select('id, thread_id, meta').eq('id', messageId).maybeSingle();
    if (error || !data) return null;
    const current = readStoredMedia(data.meta);
    if (!current) return null;
    if (current.status === 'stored') return current;

    const result = await fetchAndStore(String(data.id), String(data.thread_id), current, db);
    const next: StoredMedia = result.ok
      ? { ...current, status: 'stored', path: result.path, mime: result.mime, size: result.size, error: null }
      : { ...current, status: 'failed', path: null, size: result.size ?? current.size, error: result.error };
    const meta = { ...((data.meta as Record<string, unknown> | null) ?? {}), media: next };
    const saved = await db.from('inbox_messages').update({ meta }).eq('id', messageId);
    if (saved.error) console.error('[whatsapp] media state not saved', { message: messageId, reason: saved.error.message });
    return next;
  } catch (error) {
    console.error('[whatsapp] media step failed', { message: messageId, reason: error instanceof Error ? error.name : 'unknown' });
    return null;
  }
}
