import React from 'react';
import styles from './BrandsMarquee.module.css';

/*
 * The makes we work on, as plain names. No manufacturer logos: we are an
 * independent specialist, not a dealer, and the row should not suggest
 * otherwise. It also keeps every request on our own domain.
 */
const marqueeBrands = [
  'Ford', 'Renault', 'Opel', 'Hyundai', 'Citroën', 'Kia',
  'Volkswagen', 'BMW', 'Audi', 'Mercedes-Benz', 'Toyota', 'Peugeot',
];

export default function BrandsMarquee() {
  return (
    <div className={styles.marqueeContainer}>
      <ul className={styles.marqueeTrack} aria-label="Merken waarvoor wij sleutels maken">
        {marqueeBrands.map((name) => (
          <li key={name} className={styles.marqueeItem}>{name}</li>
        ))}
      </ul>
    </div>
  );
}
