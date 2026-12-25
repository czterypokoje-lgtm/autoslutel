import { NextResponse } from 'next/server';
import { requireOfficeUserApi } from '@/lib/crmSession';
import { storeInboundMedia } from '@/lib/inbox/media';
import { MEDIA_BUCKET, downloadName, mediaView, readStoredMedia, showAs } from '@/lib/inbox/mediaMeta';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
/* A retry downloads up to 25 MB from Meta before it answers. */
export const maxDuration = 120;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/* Long enough for a voice note to be played and scrubbed, short enough that a copied link is soon worthless. */
const LINK_SECONDS = 300;
const NO_STORE = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' };

const fail = (error: string, status: number) => NextResponse.json({ error }, { status, headers: NO_STORE });

/**
 * A WhatsApp attachment, for a signed-in office user only.
 *
 * GET ?id=<message id>&status=1 answers with how the attachment stands (the
 * screen asks while a download is still running), nothing else.
 *
 * GET ?id=<message id>[&download=1] checks the session, reads the message
 * through the caller's own client (RLS 0105: owner and kantoor) and redirects
 * to a signed link on the private bucket that expires after LINK_SECONDS. The
 * bucket has no public URL; the object path never reaches the browser any other
 * way. Anything that is not a plain image, audio or video type is always sent
 * as a download, never opened in the tab.
 *
 * POST { id } fetches a file again that did not arrive the first time (Meta
 * keeps it for a while), and answers with the new state.
 */
export async function GET(request: Request) {
  const { response } = await requireOfficeUserApi();
  if (response) return response;
  const q = new URL(request.url).searchParams;
  const id = q.get('id') ?? '';
  if (!UUID.test(id)) return fail('Ongeldig bericht', 400);

  const db = await createSupabaseServerClient();
  const { data, error } = await db.from('inbox_messages').select('id, meta, created_at').eq('id', id).maybeSingle();
  if (error) return fail('Bestand kon niet worden geladen', 500);
  if (q.get('status') === '1') {
    const view = mediaView(data?.meta, data?.created_at);
    return view ? NextResponse.json({ media: view }, { headers: NO_STORE }) : fail('Bestand niet gevonden', 404);
  }
  const media = readStoredMedia(data?.meta);
  if (!media || media.status !== 'stored' || !media.path) return fail('Bestand niet gevonden', 404);

  const asDownload = q.get('download') === '1' || showAs(media.kind, media.mime) === 'file';
  const signed = await db.storage.from(MEDIA_BUCKET).createSignedUrl(media.path, LINK_SECONDS, asDownload ? { download: downloadName(media) } : undefined);
  if (signed.error || !signed.data?.signedUrl) {
    console.error('[inbox] media link failed', { message: id, reason: signed.error?.message ?? 'no url' });
    return fail('Bestand kon niet worden geladen', 502);
  }
  return NextResponse.redirect(signed.data.signedUrl, { status: 302, headers: { ...NO_STORE, 'Referrer-Policy': 'no-referrer' } });
}

export async function POST(request: Request) {
  const { response } = await requireOfficeUserApi();
  if (response) return response;
  let body: { id?: unknown };
  try {
    body = await request.json();
  } catch {
    return fail('Ongeldige aanvraag', 400);
  }
  const id = typeof body?.id === 'string' ? body.id : '';
  if (!UUID.test(id)) return fail('Ongeldig bericht', 400);

  /* The caller's own client decides whether this message exists for them; only then does the service role fetch. */
  const db = await createSupabaseServerClient();
  const { data } = await db.from('inbox_messages').select('id, meta').eq('id', id).maybeSingle();
  if (!readStoredMedia(data?.meta)) return fail('Bestand niet gevonden', 404);

  const next = await storeInboundMedia(id);
  if (!next) return fail('Ophalen mislukt', 502);
  return NextResponse.json({ media: mediaView({ media: next }) }, { headers: NO_STORE });
}
