import type { MediaError } from './mediaMeta.ts';
import { baseMime } from './whatsappParse.ts';

/*
 * The two requests that turn Meta's media id into the file itself. Pure (the
 * token, the Graph base and `fetch` are passed in), so tests/unit can run it
 * against a fake Meta; `media.ts` is the server-only caller that stores the
 * result.
 *
 *   1. GET {graph}/{media-id}  -> { url, mime_type, file_size }
 *   2. GET url                 -> the bytes; same Bearer token, and the link
 *                                 lives about five minutes
 *
 * The size cap is checked three times: what Meta announces, what the download
 * announces, and what actually arrives, so a wrong header cannot make us hold
 * more than the cap in memory.
 */

export interface MediaFetchOptions {
  token: string;
  /** e.g. https://graph.facebook.com/v22.0 */
  graph: string;
  maxBytes: number;
  fetchImpl?: typeof fetch;
  lookupTimeoutMs?: number;
  downloadTimeoutMs?: number;
}

export type MediaFetchResult =
  | { ok: true; bytes: Uint8Array; mime: string | null }
  /** `detail` is safe to log: an HTTP status or an error name, never a URL or a token. */
  | { ok: false; error: MediaError; size?: number; detail?: string };

/** Read the body, giving up as soon as it is larger than the cap. */
async function readCapped(res: Response, max: number): Promise<Uint8Array | 'too_large'> {
  const reader = res.body?.getReader();
  if (!reader) {
    const all = new Uint8Array(await res.arrayBuffer());
    return all.byteLength > max ? 'too_large' : all;
  }
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await reader.cancel().catch(() => undefined);
      return 'too_large';
    }
    chunks.push(value);
  }
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
}

const nameOf = (error: unknown) => (error instanceof Error ? error.name : 'unknown');

export async function fetchWhatsAppMedia(mediaId: string, fallbackMime: string | null, opts: MediaFetchOptions): Promise<MediaFetchResult> {
  const doFetch = opts.fetchImpl ?? fetch;
  const headers = { Authorization: `Bearer ${opts.token}` };

  let url: string;
  let mime = fallbackMime;
  try {
    const res = await doFetch(`${opts.graph.replace(/\/+$/, '')}/${encodeURIComponent(mediaId)}`, {
      headers,
      signal: AbortSignal.timeout(opts.lookupTimeoutMs ?? 10_000),
      cache: 'no-store',
    });
    const json = (await res.json().catch(() => null)) as { url?: unknown; mime_type?: unknown; file_size?: unknown } | null;
    if (!res.ok || typeof json?.url !== 'string') return { ok: false, error: 'lookup_failed', detail: `status ${res.status}` };
    /* The token goes along with the download, so only ever to an https address Meta itself returned. */
    if (new URL(json.url).protocol !== 'https:') return { ok: false, error: 'lookup_failed', detail: 'not https' };
    url = json.url;
    mime = baseMime(json.mime_type) ?? mime;
    const announced = Number(json.file_size);
    if (Number.isFinite(announced) && announced > opts.maxBytes) return { ok: false, error: 'too_large', size: announced };
  } catch (error) {
    return { ok: false, error: 'lookup_failed', detail: nameOf(error) };
  }

  try {
    const res = await doFetch(url, { headers, signal: AbortSignal.timeout(opts.downloadTimeoutMs ?? 60_000), cache: 'no-store' });
    if (!res.ok) return { ok: false, error: 'download_failed', detail: `status ${res.status}` };
    const length = Number(res.headers.get('content-length'));
    if (Number.isFinite(length) && length > opts.maxBytes) {
      await res.body?.cancel().catch(() => undefined);
      return { ok: false, error: 'too_large', size: length };
    }
    const bytes = await readCapped(res, opts.maxBytes);
    if (bytes === 'too_large') return { ok: false, error: 'too_large' };
    if (!bytes.byteLength) return { ok: false, error: 'download_failed', detail: 'empty' };
    return { ok: true, bytes, mime: mime ?? baseMime(res.headers.get('content-type')) };
  } catch (error) {
    return { ok: false, error: 'download_failed', detail: nameOf(error) };
  }
}
