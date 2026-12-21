import { inDutch } from '@/config/english';
import type { ProblemPage } from '@/config/problemPages';

/*
 * English versions of three problem pages (src/config/problemPages.ts),
 * rendered by ProblemPage with lang="en" at /en/<path>.
 *
 * A translation of the Dutch entries and nothing more: the same rules apply
 * (no price, no arrival time, no guarantee, no "all makes"). When a Dutch
 * entry changes, change its English twin here in the same commit.
 *
 * `slug` is the Dutch slug on purpose: it builds the element ids the call and
 * WhatsApp buttons carry (probleem-<slug>-bel), so the English buttons are
 * tracked exactly like the Dutch ones. Links go to the English page where one
 * exists and are marked "(in Dutch)" where they do not.
 */

const PRICE_ANSWER =
  'That depends on your car and on what needs doing. Tell us the make, model and year, and whether you still have a key that works. You will then get a price for your car, including call-out and VAT. If we do not have a price to hand for your car, a colleague will call you back with one. We do not give an amount on this page, because it differs from car to car.';

const WHEN_ANSWER =
  'You can reach us 24 hours a day, 7 days a week. Which times are free depends on the technician near you; you will hear those times when you call, send a WhatsApp message or send the form. We work from Bussum within a radius of about 75 km. If your car is further away, just ask us.';

const DEALER_ANSWER =
  'No, we come to the car. We check whether we can help with your car from its make, model and year before you book an appointment.';

const COME_TO_CAR = 'We come to the car: at home, at work or wherever it is parked.';
const NO_TOWING = 'Towing the car away: towing costs are not included in our price.';
const NO_PROOF = 'Any work without proof that the car is yours. Not even in an emergency.';
const NO_TIME = 'A fixed arrival time on this page. You will hear which time is possible when you get in touch.';
const PRICE_INCLUDES = 'The price we quote includes the call-out, cutting and programming the key, and VAT.';

export const PROBLEM_PAGES_EN: ProblemPage[] = [
  {
    slug: 'autosleutel-bijmaken',
    path: '/en/spare-car-key',
    name: 'Spare car key',
    metaTitle: 'Spare Car Key Made on Location | Autosleutel24',
    metaDesc:
      'Down to one car key? Have a spare key made on location: cut and programmed to your car. What you need and how to get a price for your car.',
    titleTop: 'Need a spare car key?',
    titleAccent: 'Have a spare made while you still have one',
    lead:
      'If you still have a key that works, we make another one: we come to the car, make the new key and program it to your car. If you lose that last key as well, it becomes a different job.',
    image: {
      src: '/images/seo/auto-slotenmaker-audi-inleren-amersfoort.webp',
      alt: 'Original car key next to a newly made spare key',
    },
    now: [
      {
        title: 'Check that your key still works properly',
        desc: 'Start the car with it and try the buttons. If it no longer works (properly), see below which case fits yours.',
      },
      {
        title: 'Find your papers',
        desc: 'Your ID and the car’s registration certificate (kentekenbewijs). Without those two, the technician will not make a key.',
      },
      {
        title: 'Note the make, model and year',
        desc: 'And whether the car is keyless (started with a button). That is all we need to know for a price.',
      },
      {
        title: 'Get in touch',
        desc: 'Call, send a WhatsApp message or fill in the form. You will get a price for your car, including call-out and VAT, and hear which times are free.',
      },
    ],
    casesTitle: 'Which case fits yours?',
    cases: [
      {
        title: 'You have one key that works properly',
        desc: 'Then it is a spare key: we make a second key and program it to your car.',
      },
      {
        title: 'Your only key is half broken',
        desc: 'If it still works in the ignition, a copy can still be made. If it no longer works, it is the same job for us as losing all keys.',
        link: { href: '/autosleutel-afgebroken', label: inDutch('Car key broken or damaged') },
      },
      {
        title: 'You only want to order the key itself',
        desc: 'In our webshop you can look up a key by licence plate. Whether it then still needs to be programmed differs per car; feel free to ask us.',
        link: { href: '/webshop', label: inDutch('Go to the webshop') },
      },
      {
        title: 'You no longer have a key that works',
        desc: 'Then it is no longer a spare key, but all keys lost.',
        link: { href: '/en/car-key-lost', label: 'Car key lost' },
      },
    ],
    included: [
      COME_TO_CAR,
      'Making a new key (cutting) and programming it to your car.',
      PRICE_INCLUDES,
      'You get an invoice after the job.',
    ],
    notIncluded: [
      NO_PROOF,
      'A price before we know which car it is.',
      'Instructions for programming a key yourself: most cars need special equipment for that.',
      NO_TIME,
    ],
    faq: [
      { q: 'How much does a spare key cost?', a: PRICE_ANSWER },
      {
        q: 'Can I just have a car key copied?',
        a: 'Yes, if the car is yours. The technician will ask for your ID and the registration certificate. If the car belongs to someone else, the owner or someone with written authorisation must be able to show this. Without that proof we do not make a key.',
      },
      {
        q: 'Can a key be made without the original key?',
        a: 'Yes, but that is a different job from making a spare: then all keys are lost and the new key is made and programmed without an original. See car key lost for that.',
      },
      {
        q: 'Can I copy or program a car key myself?',
        a: 'Most cars need special equipment to program a key. If you only want the part, you can look up a key by licence plate in our webshop; whether it then still needs to be programmed differs per car.',
      },
      { q: 'Where and when can the key be made?', a: `${COME_TO_CAR} ${WHEN_ANSWER}` },
    ],
    related: [
      { href: '/diensten/transponder-programmeren', label: inDutch('Transponder programming') },
      { href: '/diensten/afstandsbediening-bijmaken', label: inDutch('Spare remote key') },
      { href: '/diensten/smart-key-programmeren', label: inDutch('Smart key / keyless programming') },
      { href: '/autosleutel-bestellen-op-kenteken', label: inDutch('Car key by licence plate') },
      { href: '/merken', label: inDutch('Spare key by car make') },
    ],
    fromServices: [],
    serviceName: 'Spare car key made on location',
    serviceType: 'Making and programming a spare key on location',
  },
  {
    slug: 'autosleutel-werkt-niet',
    path: '/en/car-key-not-working',
    name: 'Car key not working',
    metaTitle: 'Car Key Not Working or Not Recognised? What to Do Now',
    metaDesc:
      'Will the car not unlock with the button, or not start because the key is not recognised? How to see what is wrong, what to try yourself and how we help.',
    titleTop: 'Car key stopped working?',
    titleAccent: 'First check what exactly is not working',
    lead:
      'These are two different faults: the buttons no longer open the doors, or the car does not recognise the key and will not start. Below you can see how to tell them apart, what you can try yourself and when to call us.',
    image: {
      src: '/images/seo/reserve_autosleutel_transponder_programmeren_utrecht.webp',
      alt: 'Autosleutel24 technician programming a transponder key to the car',
    },
    now: [
      {
        title: 'Try your spare key',
        desc: 'If that one works, the problem is in the first key and not in the car. That saves searching.',
      },
      {
        title: 'See what is not working',
        desc: 'Do the doors not lock or unlock with the button? Then it is the remote. Does the car not start, or is there a warning light with a key or lock on the dashboard? Then the car does not recognise the key.',
      },
      {
        title: 'Buttons do nothing: replace the battery',
        desc: 'A flat battery is the most common cause. The type is usually in the car’s owner’s manual or on the battery itself. If your key has a separate metal emergency key, you can use it to open the door by hand in the meantime.',
      },
      {
        title: 'Car will not start: the battery usually does not help',
        desc: 'The chip the car uses to recognise the key does not need a battery. If you have a keyless car (started with a button), check the owner’s manual for the emergency procedure for your model.',
      },
      {
        title: 'Still not solved? Get in touch',
        desc: 'Call us or send a WhatsApp message with the make, model and year, and tell us whether you still have a key that does work.',
      },
    ],
    casesTitle: 'Which fault do you have?',
    cases: [
      {
        title: 'The buttons do not work, but the car starts',
        desc: 'Tried a new battery and still nothing? Then the remote may need to be programmed again, or the buttons or the circuit board are broken.',
        link: { href: '/diensten/afstandsbediening-bijmaken', label: inDutch('Spare remote key or reprogramming') },
      },
      {
        title: 'The car does not recognise the key and will not start',
        desc: 'If the spare key does work, the faulty key needs to be replaced or programmed again. If no key works any more, it is the same job for us as losing all keys.',
        link: { href: '/en/car-key-lost', label: 'Car key lost or no working key left' },
      },
      {
        title: 'It stopped working after the battery was replaced',
        desc: 'With some cars the key has to be recognised again after a battery change. Check the owner’s manual; if it is not in there, get in touch.',
      },
    ],
    included: [
      COME_TO_CAR,
      'The technician checks at the car what is needed.',
      'Making a new key and programming it to your car, or programming your key again.',
      PRICE_INCLUDES,
      'You get an invoice after the job.',
    ],
    notIncluded: [
      'Only need a battery? You can usually replace it yourself; there is no need for a technician to come out.',
      NO_TOWING,
      NO_PROOF,
      NO_TIME,
    ],
    faq: [
      {
        q: 'Why does my car not recognise my key?',
        a: 'The most common causes are a flat battery (on keyless cars), a damaged chip in the key, or a key that was not programmed (properly) after a copy or a battery change. Try your spare key first: if that one works, the problem is the first key. The technician will see exactly what is wrong at the car.',
      },
      {
        q: 'Will a new battery help?',
        a: 'If the buttons no longer do anything, often yes. If the car will not start while the doors do open, usually not: the chip the car recognises works without a battery.',
      },
      { q: 'How much does it cost?', a: PRICE_ANSWER },
      { q: 'Do I have to go to the dealer?', a: DEALER_ANSWER },
      { q: 'When can someone come?', a: WHEN_ANSWER },
    ],
    related: [
      { href: '/diensten/batterij-vervangen', label: inDutch('Replacing a car key battery') },
      { href: '/diensten/transponder-programmeren', label: inDutch('Transponder programming') },
      { href: '/diensten/smart-key-programmeren', label: inDutch('Smart key / keyless programming') },
      { href: '/diensten/afstandsbediening-bijmaken', label: inDutch('Spare remote key') },
      { href: '/en/car-key-lost', label: 'Car key lost' },
    ],
    fromServices: [],
    serviceName: 'Help when the car key does not work or is not recognised',
    serviceType: 'Programming or replacing a car key on location',
  },
  {
    slug: 'contactslot-draait-niet',
    path: '/en/ignition-lock-repair',
    name: 'Key won’t turn in the ignition',
    metaTitle: 'Key Won’t Turn in the Ignition? What to Do Now',
    metaDesc:
      'Does the key not turn in the ignition, or is it stuck? What to try first, what better not to do and how to get help on location with a faulty ignition lock.',
    titleTop: 'Key won’t turn in the ignition?',
    titleAccent: 'Try this first, do not force it',
    lead:
      'Often it is only the steering lock that is stuck, or the key is worn. Sometimes the ignition lock itself is broken. Below you can see what to try first and when to call us.',
    image: {
      src: '/images/seo/auto-slotenmaker-volkswagen-golf-almere.webp',
      alt: 'Autosleutel24 technician at work on a Volkswagen Golf',
    },
    safety:
      'Are you on the side of the motorway or in another dangerous place? Move somewhere safe first. In an emergency, call 112.',
    now: [
      {
        title: 'Move the steering wheel back and forth',
        desc: 'Turn the key gently while moving the steering wheel a little to the left and right. Often the steering lock is stuck and that is what holds the key back.',
      },
      {
        title: 'Try your spare key',
        desc: 'If that one turns, the first key is worn or bent, not the lock.',
      },
      {
        title: 'Do not force it',
        desc: 'No pliers, no force. Otherwise the key breaks off in the lock and the job gets bigger.',
      },
      {
        title: 'Get in touch',
        desc: 'Call us or send a WhatsApp message with the make, model and year, and tell us what happens: it does not turn, it is stuck, or it will not come out.',
      },
    ],
    casesTitle: 'What could it be?',
    cases: [
      {
        title: 'The steering lock is stuck',
        desc: 'Usually solved by moving the steering wheel back and forth while you turn the key. If that does not work, get in touch.',
      },
      {
        title: 'The key is worn',
        desc: 'If the spare key does work, you need a new key rather than a new lock.',
        link: { href: '/en/spare-car-key', label: 'Spare car key' },
      },
      {
        title: 'The ignition lock is broken',
        desc: 'If no key turns, the lock needs to be repaired or replaced.',
        link: { href: '/diensten/contactslot-auto-vervangen', label: inDutch('Ignition lock replacement') },
      },
      {
        title: 'A piece of key has broken off in the lock',
        desc: 'Leave it there and do not push it in further.',
        link: { href: '/diensten/sleutel-afgebroken-in-slot', label: inDutch('Key broken off in the lock') },
      },
    ],
    included: [
      COME_TO_CAR,
      'The technician checks at the car whether it is the key, the steering lock or the ignition lock.',
      'Repairing or replacing the ignition lock, or a new key if the key is worn.',
      'You get a price for your car first, including call-out and VAT. Only then do you make an appointment.',
      'You get an invoice after the job.',
    ],
    notIncluded: [
      NO_TOWING,
      'Whether the problem is in the lock or in the electronics behind it, the technician can only see at the car. He will tell you what can be done then.',
      NO_PROOF,
      NO_TIME,
    ],
    faq: [
      {
        q: 'Why will my key not turn in the ignition?',
        a: 'The three most common causes: the steering lock is stuck, the key is worn, or the ignition lock itself is worn or broken. First move the steering wheel back and forth while turning gently, and try the spare key.',
      },
      {
        q: 'How do I know if the ignition lock is broken?',
        a: 'If the spare key does not turn either while the steering wheel moves freely, it is probably the lock. If the key has been sticking for a while, or you have to wiggle it to start the car, that is often a first sign.',
      },
      { q: 'How much does a new ignition lock cost?', a: PRICE_ANSWER },
      {
        q: 'Can the ignition lock be replaced on location?',
        a: 'We come to the car. Whether the lock in your car can be repaired or replaced on the spot depends on the model; you will hear that when you give us the make, model and year.',
      },
      { q: 'When can someone come?', a: WHEN_ANSWER },
    ],
    related: [
      { href: '/diensten/contactslot-auto-vervangen', label: inDutch('Ignition lock replacement') },
      { href: '/diensten/sleutel-afgebroken-in-slot', label: inDutch('Key broken off in the lock') },
      { href: '/en/spare-car-key', label: 'Spare car key' },
      { href: '/autosleutel-afgebroken', label: inDutch('Car key broken or damaged') },
    ],
    fromServices: [],
    serviceName: 'Help when the key will not turn in the ignition',
    serviceType: 'Repairing or replacing an ignition lock on location',
  },
];

export function getEnglishProblemPage(slug: string): ProblemPage {
  const page = PROBLEM_PAGES_EN.find((p) => p.slug === slug);
  if (!page) throw new Error(`No English problem page: ${slug}`);
  return page;
}
