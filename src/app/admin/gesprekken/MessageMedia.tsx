'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, FileText, RotateCw, X } from 'lucide-react';
import type { MediaView } from '@/lib/inbox/mediaMeta';
import { usePreviewLanguage } from '../PreviewLanguage';
import styles from './MessageMedia.module.css';

/*
 * A WhatsApp attachment inside a message: a photo as a thumbnail that opens
 * large, a voice note or audio file as a player, a video as a player, anything
 * else as a download link. Shared by the three conversation screens (the old
 * console, the Studio chat and Gesprekken v2), so it brings its own styles and
 * leans on `currentColor` instead of any one screen's variables.
 *
 * The file itself comes from /api/admin/inbox/media, which checks the session
 * and redirects to a signed link that expires in minutes. The browser never
 * learns where the file is stored.
 */

const NAME: Record<MediaView['kind'], string> = {
  image: 'Foto',
  sticker: 'Sticker',
  audio: 'Audio',
  voice: 'Spraakbericht',
  video: 'Video',
  document: 'Document',
};

const WHY: Record<NonNullable<MediaView['error']>, string> = {
  too_large: 'te groot (meer dan 25 MB)',
  not_configured: 'WhatsApp is niet gekoppeld',
  lookup_failed: 'niet meer beschikbaar bij WhatsApp',
  download_failed: 'ophalen mislukt',
  store_failed: 'opslaan mislukt',
};

function sizeLabel(bytes: number | null): string | null {
  if (!bytes || bytes <= 0) return null;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} kB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

export function MessageMedia({ messageId, media }: { messageId: string; media: MediaView }) {
  const { t } = usePreviewLanguage();
  /* The result of "Opnieuw proberen"; the server's own answer wins again as soon as it says the file is there. */
  const [retried, setRetried] = useState<MediaView | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [broken, setBroken] = useState(false);
  const view = media.state === 'ready' ? media : (retried ?? media);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const src = `/api/admin/inbox/media?id=${encodeURIComponent(messageId)}`;
  const download = `${src}&download=1`;

  /*
   * The page can be open while the download is still running (it takes seconds).
   * Ask a few times how it stands, so the photo appears without a reload; after a
   * minute the server's own verdict (stored or failed) is what the next load shows.
   */
  const pending = view.state === 'pending';
  useEffect(() => {
    if (!pending) return;
    let stopped = false;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;
    const ask = async () => {
      tries += 1;
      try {
        const res = await fetch(`${src}&status=1`, { cache: 'no-store' });
        const json = (await res.json().catch(() => null)) as { media?: MediaView } | null;
        if (stopped) return;
        if (res.ok && json?.media && json.media.state !== 'pending') return setRetried(json.media);
      } catch {
        /* offline for a moment: the next round asks again */
      }
      if (!stopped && tries < 12) timer = setTimeout(ask, 5000);
    };
    timer = setTimeout(ask, 3000);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [pending, src]);
  const name = t(NAME[view.kind]);
  const size = sizeLabel(view.size);

  const retry = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch('/api/admin/inbox/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: messageId }),
      });
      const json = (await res.json().catch(() => null)) as { media?: MediaView } | null;
      if (res.ok && json?.media) {
        setRetried(json.media);
        setBroken(false);
      } else {
        setRetried({ ...view, state: 'failed', error: view.error ?? 'download_failed' });
      }
    } catch {
      setRetried({ ...view, state: 'failed', error: view.error ?? 'download_failed' });
    } finally {
      setBusy(false);
    }
  };

  if (view.state === 'pending') {
    return <span className={styles.note}>{name} · {t('wordt opgehaald…')}</span>;
  }

  if (view.state === 'failed' || broken) {
    const why = broken && view.state === 'ready' ? t('laden mislukt') : t(WHY[view.error ?? 'download_failed']);
    return (
      <span className={styles.note}>
        {name} · {t('niet beschikbaar')}: {why}
        {view.state === 'ready' ? (
          <a className={styles.action} href={download}><Download size={13} aria-hidden="true" /> {t('Downloaden')}</a>
        ) : (
          view.error !== 'too_large' && (
            <button type="button" className={styles.action} onClick={retry} disabled={busy}>
              <RotateCw size={13} aria-hidden="true" /> {busy ? t('Bezig…') : t('Opnieuw proberen')}
            </button>
          )
        )}
      </span>
    );
  }

  if (view.show === 'image') {
    return (
      <>
        <button type="button" className={styles.thumb} onClick={() => setOpen(true)} aria-label={`${name}: ${t('vergroten')}`}>
          {/* A signed redirect on a private bucket: next/image cannot fetch it, and must not cache it. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={name} loading="lazy" decoding="async" onError={() => setBroken(true)} />
        </button>
        {/* On the body, so a scrolling or transformed thread cannot clip the enlarged photo. */}
        {open && createPortal(
          <div className={styles.overlay} role="dialog" aria-modal="true" aria-label={name} onClick={() => setOpen(false)}>
            <div className={styles.bar} onClick={(e) => e.stopPropagation()}>
              <a className={styles.barBtn} href={download}><Download size={16} aria-hidden="true" /> {t('Downloaden')}</a>
              <button type="button" className={styles.barBtn} onClick={() => setOpen(false)} autoFocus><X size={16} aria-hidden="true" /> {t('Sluiten')}</button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={styles.full} src={src} alt={name} onClick={(e) => e.stopPropagation()} />
          </div>,
          document.body
        )}
      </>
    );
  }

  if (view.show === 'audio') {
    return (
      <span className={styles.player}>
        <audio controls preload="none" src={src} aria-label={name} onError={() => setBroken(true)} />
        <a className={styles.action} href={download}><Download size={13} aria-hidden="true" /> {name}{size ? ` · ${size}` : ''}</a>
      </span>
    );
  }

  if (view.show === 'video') {
    return (
      <span className={styles.player}>
        <video className={styles.video} controls preload="metadata" playsInline src={src} aria-label={name} onError={() => setBroken(true)} />
        <a className={styles.action} href={download}><Download size={13} aria-hidden="true" /> {name}{size ? ` · ${size}` : ''}</a>
      </span>
    );
  }

  return (
    <a className={styles.file} href={download}>
      <FileText size={18} aria-hidden="true" />
      <span className={styles.fileName}>{view.filename ?? name}</span>
      <span className={styles.fileMeta}>{[size, t('Downloaden')].filter(Boolean).join(' · ')}</span>
    </a>
  );
}
