'use client';

import { useState } from 'react';
import Image from 'next/image';
import { SITE_CONFIG } from '@/config/site.config';
import { VIDEO } from './video';
import type { Lang } from '@/config/english';
import styles from './VideoEmbed.module.css';

/* The video itself is in Dutch; on an English page its title is translated and says so. */
const VIDEO_NAME_EN = 'Car key lost? How to get a new car key quickly (video in Dutch)';

export default function VideoEmbed({
  heading,
  headingClassName,
  caption = true,
  lang = 'nl',
}: {
  heading?: string;
  headingClassName?: string;
  /** The line under the player. Pass false where a call to action already sits next to it. */
  caption?: boolean;
  lang?: Lang;
}) {
  const en = lang === 'en';
  const [playing, setPlaying] = useState(false);

  return (
    <>
      {heading ? (
        <h2 className={`${styles.heading} ${headingClassName ?? ''}`}>{heading}</h2>
      ) : null}

      <div className={styles.frame}>
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${VIDEO.id}?rel=0&modestbranding=1&autoplay=1`}
            title={en ? VIDEO_NAME_EN : VIDEO.name}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          /*
           * A poster and a play button, not the player.
           *
           * The iframe used to render on load behind loading="lazy", which
           * produced the two things it was least supposed to: a black
           * rectangle while roughly 700KB of YouTube JavaScript arrived, and
           * a late arrival at that, because lazy defers until the frame is
           * near the viewport — and this block now sits one screen below the
           * hero, which is exactly where "near" starts to fight you.
           *
           * The poster is one optimised image from our own origin, marked
           * priority so it is fetched with the page rather than after it. The
           * player is built only when somebody presses play, and then with
           * autoplay so the press is the only one needed.
           *
           * youtube-nocookie still loads nothing until that press, and the line
           * under the player says what the press does.
           */
          <button
            type="button"
            className={styles.poster}
            onClick={() => setPlaying(true)}
            aria-label={en ? `Play video: ${VIDEO_NAME_EN}` : `Video afspelen: ${VIDEO.name}`}
          >
            <Image
              src={VIDEO.poster}
              alt=""
              fill
              priority
              sizes="(max-width: 960px) 100vw, 960px"
              style={{ objectFit: 'cover' }}
            />
            <span className={styles.play} aria-hidden="true">
              <svg viewBox="0 0 68 48" width="68" height="48" focusable="false">
                <path
                  className={styles.playBg}
                  d="M66.52 7.74a8.57 8.57 0 0 0-6-6C55.2.24 34 .24 34 .24s-21.2 0-26.52 1.5a8.57 8.57 0 0 0-6 6A89.3 89.3 0 0 0 0 24a89.3 89.3 0 0 0 1.48 16.26 8.57 8.57 0 0 0 6 6C12.8 47.76 34 47.76 34 47.76s21.2 0 26.52-1.5a8.57 8.57 0 0 0 6-6A89.3 89.3 0 0 0 68 24a89.3 89.3 0 0 0-1.48-16.26z"
                />
                <path d="M45 24 27 14v20" fill="#fff" />
              </svg>
            </span>
          </button>
        )}
      </div>

      {playing ? null : (
        <p className={styles.privacy}>
          {en
            ? 'When you play the video, YouTube (Google) receives data such as your IP address.'
            : 'Als u de video afspeelt, ontvangt YouTube (Google) gegevens zoals uw IP-adres.'}
        </p>
      )}

      {caption ? (
        en ? (
          <p className={styles.caption}>
            Call{' '}
            <a href={`tel:${SITE_CONFIG.phoneTel}`}>{SITE_CONFIG.phone}</a> if you are standing next to your car now.
          </p>
        ) : (
        <p className={styles.caption}>
          Bel{' '}
          <a href={`tel:${SITE_CONFIG.phoneTel}`}>{SITE_CONFIG.phone}</a> als u nu naast uw auto
          staat.
        </p>
        )
      ) : null}
    </>
  );
}
