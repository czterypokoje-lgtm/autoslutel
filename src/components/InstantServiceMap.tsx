import React from 'react';
import styles from './InstantServiceMap.module.css';
import ClickToLoadMap from './ClickToLoadMap/ClickToLoadMap';
import { MY_MAPS_EMBED_URL } from '@/config/myMaps';

/**
 * The service-area map: the Google My Maps embed, behind a tap.
 *
 * It loaded by itself from 25 Oct 2026, but the embed sets a Google cookie, so
 * it has to wait until the visitor asks for it (see ClickToLoadMap).
 */
export default function InstantServiceMap() {
  return (
    <div className={styles.mapRoot}>
      <ClickToLoadMap>
        <iframe
          className={styles.googleMapIframe}
          src={MY_MAPS_EMBED_URL}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="Autosleutel24 servicegebied — Utrecht, Randstad en omstreken"
        />
      </ClickToLoadMap>
    </div>
  );
}
