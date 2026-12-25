/*
 * The WhatsApp webhook payload, reduced to what we act on. Pure on purpose (no
 * `server-only`, no env, no aliases) so tests/unit can import it directly.
 * `whatsapp.ts` re-exports everything here; server code keeps importing from there.
 */

/** What a customer can attach. `voice` is an audio message recorded in the app. */
export type MediaKind = 'image' | 'audio' | 'voice' | 'video' | 'document' | 'sticker';

export interface InboundMedia {
  /** Meta's media id: exchanged for a short-lived download URL (`GET /{media-id}`). */
  id: string;
  kind: MediaKind;
  /** As Meta reports it, parameters stripped ("audio/ogg; codecs=opus" becomes "audio/ogg"). */
  mime: string | null;
  /** Documents only: the name the customer's phone gave the file. */
  filename: string | null;
  caption: string | null;
}

export interface InboundText {
  id: string;
  from: string; // digits, no plus
  name: string | null;
  /** The text, the caption of a media message, or a placeholder such as "[foto]". */
  text: string;
  type: string;
  timestamp: number;
  media: InboundMedia | null;
}
export interface StatusUpdate {
  id: string;
  status: 'sent' | 'delivered' | 'read' | 'failed';
  error: string | null;
}

const MEDIA_TYPES = ['image', 'audio', 'video', 'document', 'sticker'] as const;

/** What the thread shows when a media message has no caption. Dutch, like the rest of the CRM. */
export const MEDIA_PLACEHOLDER: Record<MediaKind, string> = {
  image: '[foto]',
  audio: '[audio]',
  voice: '[spraakbericht]',
  video: '[video]',
  document: '[document]',
  sticker: '[sticker]',
};

const clean = (value: unknown, max: number): string | null => {
  if (typeof value !== 'string') return null;
  const v = value.trim();
  return v ? v.slice(0, max) : null;
};

export const baseMime = (value: unknown): string | null => {
  const v = clean(value, 200)?.split(';')[0].trim().toLowerCase() ?? '';
  return /^[a-z0-9][a-z0-9.+-]*\/[a-z0-9][a-z0-9.+-]*$/.test(v) ? v : null;
};

function mediaOf(type: string, m: Record<string, unknown>): InboundMedia | null {
  if (!(MEDIA_TYPES as readonly string[]).includes(type)) return null;
  const part = m[type];
  if (!part || typeof part !== 'object') return null;
  const p = part as Record<string, unknown>;
  const id = clean(p.id, 200);
  if (!id) return null;
  return {
    id,
    kind: type === 'audio' && p.voice === true ? 'voice' : (type as MediaKind),
    mime: baseMime(p.mime_type),
    filename: type === 'document' ? clean(p.filename, 200) : null,
    caption: clean(p.caption, 4096),
  };
}

/** The parts of the webhook we act on. Anything else is logged and dropped. */
export function parseWebhook(payload: unknown): { messages: InboundText[]; statuses: StatusUpdate[] } {
  const messages: InboundText[] = [];
  const statuses: StatusUpdate[] = [];
  const root = payload as { entry?: { changes?: { value?: Record<string, unknown> }[] }[] } | null;
  for (const entry of root?.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const value = change.value ?? {};
      const contacts = (value.contacts as { wa_id?: string; profile?: { name?: string } }[] | undefined) ?? [];
      const nameOf = (waId: string) => contacts.find((c) => c.wa_id === waId)?.profile?.name ?? null;
      for (const m of (value.messages as Record<string, unknown>[] | undefined) ?? []) {
        const id = String(m.id ?? '');
        const from = String(m.from ?? '').replace(/\D/g, '');
        if (!id || !from) continue;
        const type = String(m.type ?? 'unknown');
        const media = mediaOf(type, m);
        const text = media
          ? (media.caption ?? (media.kind === 'document' && media.filename ? `[document: ${media.filename}]` : MEDIA_PLACEHOLDER[media.kind]))
          : type === 'text'
            ? String((m.text as { body?: string })?.body ?? '')
            : type === 'button'
              ? String((m.button as { text?: string })?.text ?? '')
              : type === 'interactive'
                ? String(
                    (m.interactive as { button_reply?: { title?: string }; list_reply?: { title?: string } })?.button_reply?.title ??
                      (m.interactive as { list_reply?: { title?: string } })?.list_reply?.title ??
                      ''
                  )
                : `[${type}]`; // location, contacts, reaction…: noted, nothing to fetch
        messages.push({ id, from, name: nameOf(from), text: text.trim() || `[${type}]`, type, timestamp: Number(m.timestamp ?? 0) * 1000, media });
      }
      for (const s of (value.statuses as Record<string, unknown>[] | undefined) ?? []) {
        const status = String(s.status ?? '');
        if (status !== 'sent' && status !== 'delivered' && status !== 'read' && status !== 'failed') continue;
        const errors = s.errors as { title?: string; message?: string }[] | undefined;
        statuses.push({ id: String(s.id ?? ''), status, error: errors?.[0]?.message ?? errors?.[0]?.title ?? null });
      }
    }
  }
  return { messages, statuses };
}
