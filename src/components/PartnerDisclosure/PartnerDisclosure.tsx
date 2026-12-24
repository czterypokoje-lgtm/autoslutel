import type { CSSProperties } from 'react';
import type { Lang } from '@/config/english';

/*
 * Who comes to the customer. The owner's words, 23 Dec 2026: jobs on location
 * go partly to independent technicians, and every customer is told beforehand
 * which company comes and who invoices. One text, used in the footer, on
 * /over-ons and beside every form for a job on location.
 */
const WHO = {
  nl: 'Klussen op locatie worden uitgevoerd door onze eigen monteurs of door aangesloten zelfstandige monteurs.',
  en: 'Jobs on location are carried out by our own technicians or by affiliated independent technicians.',
};

/** A promise about how the office works. Remove this constant if that rule is ever dropped. */
const TOLD_BEFOREHAND = {
  nl: 'U hoort vóór het bezoek welk bedrijf er komt en van wie u de factuur krijgt.',
  en: 'Before the visit we tell you which company is coming and who sends the invoice.',
};

export default function PartnerDisclosure({ lang = 'nl', style }: { lang?: Lang; style?: CSSProperties }) {
  return (
    <p style={{ margin: '0.6rem 0 0', fontSize: '0.8rem', lineHeight: 1.5, color: 'inherit', opacity: 0.85, ...style }}>
      {WHO[lang]} {TOLD_BEFOREHAND[lang]}
    </p>
  );
}
