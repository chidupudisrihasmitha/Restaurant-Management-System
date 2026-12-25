/**
 * Phase 1E — Inline Booking Preview Card data.
 * Uses the 2 newly approved booking zone photographs (optimized WebP derivatives)
 * and reuses Phase 1D Long Tables & The Bar photographs.
 *
 * NOTE: Dates, time slots, and seating zones are visual preview concepts only —
 * zero real table availability, IDs, or reservation submission is performed.
 */

export const BOOKING_ZONES = Object.freeze([
  {
    id: 'main-dining',
    index: '01',
    label: 'Main Dining',
    description: 'An inviting dining space for shared meals, celebrations and everyday gatherings.',
    image: '/assets/kitchen/optimized/strip-09-long-tables.webp',
    imageSm: '/assets/kitchen/optimized/strip-09-long-tables-sm.webp',
    alt: 'Main dining room with candlelit walnut long tables and antique brass pendants',
    objectPosition: '50% 52%',
  },
  {
    id: 'the-bar',
    index: '02',
    label: 'The Bar',
    description: 'A sophisticated setting for signature refreshments and relaxed conversations.',
    image: '/assets/kitchen/optimized/strip-08-the-bar.webp',
    imageSm: '/assets/kitchen/optimized/strip-08-the-bar-sm.webp',
    alt: 'Moody marble bar counter with warm amber lighting and craft cocktail',
    objectPosition: '50% 44%',
  },
  {
    id: 'open-terrace',
    index: '03',
    label: 'Open Terrace',
    description: 'Golden sunsets, open-air dining and beautiful city views.',
    image: '/assets/booking/optimized/zone-terrace.webp',
    imageSm: '/assets/booking/optimized/zone-terrace-sm.webp',
    alt: 'Open-air terrace with sandstone arches, emerald seating, dark walnut tables, and brass lanterns at sunset',
    objectPosition: '50% 50%',
  },
  {
    id: 'private-lounge',
    index: '04',
    label: 'Private Lounge',
    description: 'An intimate setting with comfortable seating and a warm private atmosphere.',
    image: '/assets/booking/optimized/zone-lounge.webp',
    imageSm: '/assets/booking/optimized/zone-lounge-sm.webp',
    alt: 'Private lounge with curved emerald velvet banquettes, jali partitions, and warm brass lanterns',
    objectPosition: '50% 50%',
  },
]);

export const BOOKING_TIME_SLOTS = Object.freeze([
  { id: '12:00', label: '12:00 PM', hour24: 12 },
  { id: '13:00', label: '1:00 PM', hour24: 13 },
  { id: '14:00', label: '2:00 PM', hour24: 14 },
  { id: '18:00', label: '6:00 PM', hour24: 18 },
  { id: '19:00', label: '7:00 PM', hour24: 19 },
  { id: '20:00', label: '8:00 PM', hour24: 20 },
  { id: '21:00', label: '9:00 PM', hour24: 21 },
]);
