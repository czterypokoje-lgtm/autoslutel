import type { InboundMedia, MediaKind } from './whatsappParse.ts';

/*
 * How a WhatsApp attachment is described in `inbox_messages.meta.media`, and
 * what of that the browser is allowed to see. Pure (no `server-only`, no env),
 * so the screens, the routes and tests/unit share one definition.
 */

/** Private bucket (migration 0182). Never public: these are customers' own photos and documents. */
export const MEDIA_BUCKET = 'whatsapp-media';
/** Larger files are noted, not fetched. The bucket enforces the same cap. */
export const MAX_MEDIA_BYTES = 25 * 1024 * 1024;
/** A download still "pending" after this long was cut off; the screen offers to fetch it again. */
export const PENDING_GRACE_MS = 3 * 60_000;

export type MediaError = 'not_configured' | 'too_large' | 'lookup_failed' | 'download_failed' | 'store_failed';

/** `inbox_messages.meta.media`. */
export interface StoredMedia {
  status: 'pending' | 'stored' | 'failed';
  kind: MediaKind;
  /** Meta's media id, kept so a failed download can be tried again while Meta still has the file. */
  media_id: string;
  mime: string | null;
  size: number | null;
  filename: string | null;
  caption: string | null;
  /** Object path in MEDIA_BUCKET once stored: `<thread id>/<message id>.<ext>`. */
  path: string | null;
  error: MediaError | null;
}

/** What the webhook stores with the message, before anything is downloaded. */
export const pendingMedia = (m: InboundMedia): StoredMedia => ({
  status: 'pending',
  kind: m.kind,
  media_id: m.id,
  mime: m.mime,
  size: null,
  filename: m.filename,
  caption: m.caption,
  path: null,
  error: null,
});

const KINDS: readonly MediaKind[] = ['image', 'audio', 'voice', 'video', 'document', 'sticker'];
const ERRORS: readonly MediaError[] = ['not_configured', 'too_large', 'lookup_failed', 'download_failed', 'store_failed'];
const str = (v: unknown) => (typeof v === 'string' && v ? v : null);

/** Read `meta.media` defensively: the column is free-form jsonb. */
export function readStoredMedia(meta: unknown): StoredMedia | null {
  const raw = (meta as { media?: unknown } | null)?.media;
  if (!raw || typeof raw !== 'object') return null;
  const m = raw as Record<string, unknown>;
  const kind = KINDS.find((k) => k === m.kind);
  const mediaId = str(m.media_id);
  if (!kind || !mediaId) return null;
  const status = m.status === 'stored' || m.status === 'failed' ? m.status : 'pending';
  const path = str(m.path);
  return {
    status: status === 'stored' && !path ? 'failed' : status,
    kind,
    media_id: mediaId,
    mime: str(m.mime),
    size: typeof m.size === 'number' && Number.isFinite(m.size) ? m.size : null,
    filename: str(m.filename),
    caption: str(m.caption),
    path,
    error: ERRORS.find((e) => e === m.error) ?? null,
  };
}

/** Types a browser may render in place. Everything else is offered as a download only. */
const INLINE_IMAGE = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const INLINE_VIDEO = new Set(['video/mp4', 'video/3gpp', 'video/quicktime', 'video/webm']);

export type MediaShow = 'image' | 'audio' | 'video' | 'file';

export function showAs(kind: MediaKind, mime: string | null): MediaShow {
  const type = mime ?? '';
  if ((kind === 'image' || kind === 'sticker') && INLINE_IMAGE.has(type)) return 'image';
  if ((kind === 'audio' || kind === 'voice') && type.startsWith('audio/')) return 'audio';
  if (kind === 'video' && INLINE_VIDEO.has(type)) return 'video';
  return 'file';
}

/** What the browser gets: no storage path and no Meta id, only how to draw it. */
export interface MediaView {
  kind: MediaKind;
  show: MediaShow;
  state: 'ready' | 'pending' | 'failed';
  error: MediaError | null;
  mime: string | null;
  size: number | null;
  filename: string | null;
  /** False when the message body is only the "[foto]" placeholder, so the screen can leave it out. */
  hasCaption: boolean;
}

export function mediaView(meta: unknown, createdAt?: string | null, now: number = Date.now()): MediaView | null {
  const m = readStoredMedia(meta);
  if (!m) return null;
  const age = createdAt ? now - new Date(createdAt).getTime() : 0;
  const stale = m.status === 'pending' && age > PENDING_GRACE_MS;
  return {
    kind: m.kind,
    show: showAs(m.kind, m.mime),
    state: m.status === 'stored' ? 'ready' : m.status === 'failed' || stale ? 'failed' : 'pending',
    error: m.status === 'failed' ? (m.error ?? 'download_failed') : stale ? 'download_failed' : null,
    mime: m.mime,
    size: m.size,
    filename: m.filename,
    hasCaption: Boolean(m.caption),
  };
}

const EXT: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'audio/ogg': 'ogg',
  'audio/opus': 'opus',
  'audio/mpeg': 'mp3',
  'audio/mp4': 'm4a',
  'audio/aac': 'aac',
  'audio/amr': 'amr',
  'video/mp4': 'mp4',
  'video/3gpp': '3gp',
  'video/quicktime': 'mov',
  'application/pdf': 'pdf',
  'text/plain': 'txt',
  'text/csv': 'csv',
  'application/msword': 'doc',
  'application/vnd.ms-excel': 'xls',
  'application/vnd.ms-powerpoint': 'ppt',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
};

/** File extension for the stored object: by type first, then from the customer's file name, else "bin". */
export function mediaExtension(mime: string | null, filename: string | null): string {
  const known = mime ? EXT[mime] : undefined;
  if (known) return known;
  const fromName = /\.([a-z0-9]{1,8})$/i.exec(filename ?? '')?.[1]?.toLowerCase();
  return fromName ?? 'bin';
}

/** A name for the download: the customer's own file name made safe, else "<kind>.<ext>". */
export function downloadName(m: Pick<StoredMedia, 'kind' | 'mime' | 'filename'>): string {
  const safe = (m.filename ?? '')
    .replace(/[\u0000-\u001f\u007f"\\/:*?<>|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120);
  if (safe && safe !== '.' && safe !== '..') return safe;
  const base = m.kind === 'image' ? 'foto' : m.kind === 'voice' ? 'spraakbericht' : m.kind;
  return `${base}.${mediaExtension(m.mime, null)}`;
}
