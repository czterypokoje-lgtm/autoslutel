import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';

/*
 * Meta WhatsApp Cloud API — the official channel, so the number stays in the
 * business's own Meta Business portfolio and nothing runs an unofficial
 * WhatsApp Web session that Meta can ban.
 *
 * Env: WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_ACCESS_TOKEN (a System User token,
 * never a 24-hour user token), WHATSAPP_VERIFY_TOKEN (any random string, typed
 * into the Meta app's webhook form), META_APP_SECRET (signs every webhook).
 */

const GRAPH = `https://graph.facebook.com/${process.env.WHATSAPP_GRAPH_VERSION ?? 'v22.0'}`;

export function verifyMetaSignature(rawBody: string, header: string | null, appSecret: string | undefined): boolean {
  if (!appSecret || !header?.startsWith('sha256=')) return false;
  const expected = createHmac('sha256', appSecret).update(rawBody, 'utf8').digest('hex');
  const given = header.slice('sha256='.length);
  return given.length === expected.length && timingSafeEqual(Buffer.from(given, 'hex'), Buffer.from(expected, 'hex'));
}

/* The payload parser lives in a pure module so the unit tests can import it. */
export { parseWebhook } from './whatsappParse';
export type { InboundMedia, InboundText, MediaKind, StatusUpdate } from './whatsappParse';

/** The Graph API base (with version) or a path under it. */
export const graphUrl = (path = '') => (path ? `${GRAPH}/${path.replace(/^\/+/, '')}` : GRAPH);

/**
 * Free-form text is allowed only within 24 hours of the customer's last
 * message. Outside that window Meta rejects it; the office then has to ring,
 * or we need an approved template (not built: nobody has written one yet).
 */
export function withinServiceWindow(lastInboundAt: string | null): boolean {
  if (!lastInboundAt) return false;
  return Date.now() - new Date(lastInboundAt).getTime() < 24 * 3_600_000;
}

export const whatsappConfigured = () => Boolean(process.env.WHATSAPP_PHONE_NUMBER_ID && process.env.WHATSAPP_ACCESS_TOKEN);

export async function sendWhatsAppText(toE164: string, text: string): Promise<{ ok: true; id: string } | { ok: false; error: string }> {
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  if (!phoneId || !token) return { ok: false, error: 'WhatsApp is niet geconfigureerd' };
  try {
    const res = await fetch(`${GRAPH}/${phoneId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: toE164.replace(/\D/g, ''),
        type: 'text',
        text: { preview_url: false, body: text.slice(0, 4096) },
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const json = (await res.json().catch(() => null)) as { messages?: { id: string }[]; error?: { message?: string } } | null;
    if (!res.ok || !json?.messages?.[0]?.id) {
      return { ok: false, error: json?.error?.message ?? `Meta antwoordde ${res.status}` };
    }
    return { ok: true, id: json.messages[0].id };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Verzenden mislukt' };
  }
}
