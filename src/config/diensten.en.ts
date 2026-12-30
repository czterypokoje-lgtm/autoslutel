import { SITE_CONFIG } from '@/config/site.config';
import type { Service } from '@/config/diensten';
import type { ServiceHeadings } from '@/config/serviceHeadings';

/*
 * English version of the all-keys-lost service record (src/config/diensten.ts)
 * and its headings (src/config/serviceHeadings.ts), for /en/car-key-lost.
 *
 * A translation, not new copy: the prices come from the same SITE_CONFIG
 * values and every claim is one the Dutch record makes. When the Dutch record
 * changes, change this one in the same commit.
 */

const AKL = SITE_CONFIG.prices.allKeysLost;

export const DIENSTEN_EN: Service[] = [
  {
    slug: 'alle-sleutels-kwijt-auto',
    title: 'Car Key Lost',
    metaTitle: 'Lost All Your Car Keys? | AKL Specialist on Location | 24/7',
    metaDesc:
      'Lost all your car keys? Don’t have your car towed to the dealer! We make new keys on location. Programming included. Call now!',
    h1: 'Lost Your Car Key? Usually On Site Within 30–60 Min',
    intro:
      'Lost all your keys? No tow truck needed — we program new keys at your car, on location, today.',
    system: 'All Keys Lost (AKL) bypass software, EEPROM programming, MCU data reading, OBD key writing',
    priceFrom: `From €${AKL}`,
    duration: '60–180 minutes',
    heroImage: {
      src: '/images/seo/autosleutel24_autosleutelspecialist_op_locatie.webp',
      alt: 'Autosleutel24 car key specialist in work clothes on location, with the service van in the background',
    },
    pricing: [
      {
        service: 'All keys lost (All Keys Lost)',
        features: 'Reading the key code from the car, cutting and programming a new key',
        ours: `From €${AKL}`,
        dealer: '€500 – €1,500 (1–2 weeks delivery)',
      },
      {
        service: 'Smart key or keyless key lost',
        features: 'New proximity key, fully programmed',
        ours: `From €${SITE_CONFIG.prices.smartKey}`,
        dealer: '€500 – €1,500 (1–2 weeks delivery)',
      },
      {
        service: 'Flip key with remote lost',
        features: 'New key, remote paired',
        ours: `From €${SITE_CONFIG.prices.klapsleutel}`,
        dealer: '€500 – €1,500 (1–2 weeks delivery)',
      },
      {
        service: 'Key lost, one working key left',
        features: 'A second key: the cheapest route',
        ours: `From €${SITE_CONFIG.prices.transponder}`,
        dealer: '€400 – €800 (1–2 weeks delivery)',
      },
    ],
    steps: [
      'We verify your identity and proof of ownership',
      'The car is opened without damage',
      'The mechanical key code is decoded or read from the lock cylinder',
      'The ECU or immobiliser module (such as BMW BDC or Mercedes EIS) is read out',
      'New transponder keys are written directly into its memory',
      'The lost keys are permanently blocked',
    ],
    faq: [
      { q: 'Car key lost and no spare key: what now?', a: `Then it is an All Keys Lost situation and the price starts at €${AKL}. We come to your car, open it without damage if it is locked, read out the key code and program a new key. You do not need to have it towed and you do not have to wait days for the dealer. Have the make, the licence plate, your ID and the registration certificate (kentekenbewijs) to hand.` },
      { q: 'Lost both car keys: what does that cost?', a: `If all your keys are gone, it is the same job as above and the price starts at €${AKL}, including cutting and programming. You hear the exact price by phone before we set off. If you want a spare key at the same time, we give you that price in advance too, so you do not end up in this situation again.` },
      { q: 'Is a stolen key different from a lost key?', a: 'Not for the car, but it is for security. After a theft the stolen key must be erased from the car’s memory straight away, because someone else can use it. We do that when we program the new key. Also read what else you need to arrange on our page about a stolen car key (in Dutch).' },
      { q: 'I have lost my car key — what should I do now?', a: 'Leave the car in a safe place and first check whether there is still a spare key. If there is not, note the make, model, year and licence plate and call us. Our technician comes to your location, opens the car without damage, reads out the immobiliser, blocks the lost key and programs a new one on the spot. You will be driving again the same day.' },
      { q: 'What does a new car key cost?', a: `Between €${SITE_CONFIG.prices.transponder} and €350, depending on the make, the year and whether it is a transponder key, a flip key or a smart key. If you have lost all your keys and there is no spare, it starts at €${AKL}: the door lock then has to be decoded before programming can start. You hear the exact price by phone, before we set off. A dealer usually charges double for the same work, plus towing costs.` },
      { q: 'How quickly will I have a new key?', a: 'Usually within 30 to 60 minutes of arrival, ready and programmed on the spot. At the dealer this usually takes 3 to 10 working days, because the key has to be ordered by chassis number. We are available 24/7, including at night and at weekends.' },
      { q: 'Can a key be made if I no longer have one?', a: 'Yes. We determine the mechanical cut by decoding the cylinder of the door lock. We then pair the transponder and the remote with the on-board computer via the OBD2 port. So there does not need to be an original key — that is exactly the case we exist for.' },
      { q: 'Will my lost key be made unusable?', a: 'Yes, and that is the most important part of the job. We erase the codes of the lost key from the immobiliser, so whoever finds it can no longer start the car. Having a new key made without blocking the old one leaves your car open to the finder.' },
      { q: 'Does my insurance cover a lost car key?', a: 'With WA+ (limited comprehensive) and All Risk cover, loss or theft of car keys is often covered; with third-party only (WA) it is not. The excess differs per policy. You get an official, itemised invoice from us that you can submit directly to your insurer.' },
      { q: 'What happens if I have lost all my keys?', a: 'Then there are two routes. Have the car towed to the dealer, which is expensive and takes days. Or call us: we come to the car, open it without damage, cut a new key blade and program the transponder on the spot. The car does not have to move.' },
      { q: 'How exactly does programming work?', a: 'The technician connects a programming computer to the OBD port. It is used to erase the old key codes from the immobiliser and to pair the transponder chip and the remote of the new key with the car. Some models — including BMW with BDC2 and the VAG group with SFD — need an extra release; we tell you that in advance.' },
      { q: 'Can I order a key online myself and have it programmed?', a: 'You can buy a housing or a universal key online, but a working transponder key is more than the plastic: the chip has to be paired with your car. Many keys sold online also cannot be programmed for the model in question. We supply and program high-quality keys in one visit, with 12 months warranty on the part.' },
      { q: 'Can you also open the car if the key is inside?', a: 'Yes, without damage. We work with professional Lishi decoders on the lock itself — no wedge, no air cushion, no damage to paintwork or rubber seals. The same tools we can then use to copy the key.' },
      { q: 'Does the car have to be towed if I have lost all my keys?', a: 'No. Unlike the dealer (who often wants the car in their workshop), we do everything where the car is parked. This saves you expensive towing costs.' },
      { q: 'Can you do this for every car make?', a: 'We can make replacement keys when all keys are lost for 98% of the makes on the road, including complex VAG MQB48 (VW Golf 8, Audi A3 8Y) and Mercedes FBS3 systems.' },
    ],
    relatedSlugs: ['noodopening-auto', 'reservesleutel-maken', 'smart-key-programmeren', 'contactslot-auto-vervangen'],
  },
];

export const SERVICE_HEADINGS_EN: Record<string, ServiceHeadings> = {
  'alle-sleutels-kwijt-auto': {
    when: 'Car key lost: when do we come out?',
    cost: 'What does a new car key cost if you have lost them all?',
    regions: 'Car key lost? This is where we come to you',
    topic: 'a lost car key',
    steps: {
      question: 'What should you do if you have lost your car key?',
      items: [
        'Search carefully first: think back to where you last had the key, at home and on the way.',
        'Lost it in the street? Report it to the municipality via verlorenofgevonden.nl. Stolen? Report it to the police.',
        'Do not have the car towed to the dealer: a mobile car key specialist makes the key at your car. That saves towing costs and days of waiting.',
        'Have your licence plate and ID ready, so we can check that the car is yours.',
        `The technician makes a new key on the spot and erases the lost key from the car’s memory, so nobody can drive away with it. With us from €${AKL}.`,
      ],
    },
  },
};
