import { BEVERAGE_PRICES, COMBO_PRICES, DISH_PRICES, SIGNATURE_BEVERAGE_PRICES } from './menuPrices.js';

/**
 * Single source of truth for Phase 1F:
 * - Section A: 8 Signature Non-Alcoholic Beverages (horizontal 3D reel)
 * - Section B: Elastic SVG Jelly Ribbon
 * - Section C: 4 Mathematically Verified Demonstration Offers
 * - Section D: 8 Night Mood Architectural Cards (4 new + 4 reused approved photos)
 *
 * ALL prices pull strictly from centralized menuPrices.js (zero duplicates).
 */

export const JELLY_RIBBON_TEXT =
  'SIP SOMETHING EXTRAORDINARY  ◆  INDIAN SOUL, GLOBAL SPIRIT  ◆  GOOD FOOD, GREAT MOODS  ◆  ';

export const REEL_HEADLINE_PREFIXES = Object.freeze([
  'SERIOUSLY',
  'DANGEROUSLY',
  'MUCH TOO',
  'WILDLY',
]);

export const BEVERAGES = Object.freeze([
  {
    id: 'drink-01-saffron',
    index: '01',
    name: 'ROYAL SAFFRON COOLER',
    note: 'Saffron strands · citrus zest · crushed pistachio',
    price: SIGNATURE_BEVERAGE_PRICES['drink-01-saffron'],
    aura: 'rgba(217, 155, 6, 0.14)',
    tilt: -2.4,
    image: '/assets/beverages/optimized/drink-01-saffron.webp',
    imageSm: '/assets/beverages/optimized/drink-01-saffron-sm.webp',
    alt: 'Royal Saffron Cooler in tall ribbed crystal glass with saffron strands and orange zest',
  },
  {
    id: 'drink-02-mango',
    index: '02',
    name: 'MANGO PASSION',
    note: 'Alphonso mango · passionfruit · sparkling lift',
    price: SIGNATURE_BEVERAGE_PRICES['drink-02-mango'],
    aura: 'rgba(232, 118, 28, 0.15)',
    tilt: 2.0,
    image: '/assets/beverages/optimized/drink-02-mango.webp',
    imageSm: '/assets/beverages/optimized/drink-02-mango-sm.webp',
    alt: 'Mango Passion mocktail in crystal coupe glass with mango slice',
  },
  {
    id: 'drink-03-jamun',
    index: '03',
    name: 'JAMUN FIZZ',
    note: 'Indian black plum · black salt · mint',
    price: SIGNATURE_BEVERAGE_PRICES['drink-03-jamun'],
    aura: 'rgba(116, 48, 158, 0.14)',
    tilt: -1.8,
    image: '/assets/beverages/optimized/drink-03-jamun.webp',
    imageSm: '/assets/beverages/optimized/drink-03-jamun-sm.webp',
    alt: 'Jamun Fizz deep purple sparkling mocktail with plum slice and mint',
  },
  {
    id: 'drink-04-mojito',
    index: '04',
    name: 'MINT MOJITO',
    note: 'Fresh muddled mint · pressed lime · soda',
    price: SIGNATURE_BEVERAGE_PRICES['drink-04-mojito'],
    aura: 'rgba(30, 148, 88, 0.14)',
    tilt: 2.4,
    image: '/assets/beverages/optimized/drink-04-mojito.webp',
    imageSm: '/assets/beverages/optimized/drink-04-mojito-sm.webp',
    alt: 'Mint Mojito overflowing with fresh mint leaves, lime wheels and sparkling ice',
  },
  {
    id: 'drink-05-rose',
    index: '05',
    name: 'ROSE & LYCHEE COOLER',
    note: 'Rose petal infusion · sweet lychee · ice sphere',
    price: SIGNATURE_BEVERAGE_PRICES['drink-05-rose'],
    aura: 'rgba(196, 72, 112, 0.14)',
    tilt: -2.2,
    image: '/assets/beverages/optimized/drink-05-rose.webp',
    imageSm: '/assets/beverages/optimized/drink-05-rose-sm.webp',
    alt: 'Rose and Lychee Cooler blush-pink drink with lychee garnish and rose petals',
  },
  {
    id: 'drink-06-blue',
    index: '06',
    name: 'BLUE LAGOON',
    note: 'Curacao citrus · chilled tonic · lemon wheel',
    price: SIGNATURE_BEVERAGE_PRICES['drink-06-blue'],
    aura: 'rgba(18, 138, 186, 0.15)',
    tilt: 1.9,
    image: '/assets/beverages/optimized/drink-06-blue.webp',
    imageSm: '/assets/beverages/optimized/drink-06-blue-sm.webp',
    alt: 'Blue Lagoon layered cyan citrus refresher with glistening ice cubes',
  },
  {
    id: 'drink-07-kokum',
    index: '07',
    name: 'KOKUM SPRITZ',
    note: 'Goan kokum · toasted cumin · lime twist',
    price: SIGNATURE_BEVERAGE_PRICES['drink-07-kokum'],
    aura: 'rgba(169, 28, 63, 0.16)',
    tilt: -2.0,
    image: '/assets/beverages/optimized/drink-07-kokum.webp',
    imageSm: '/assets/beverages/optimized/drink-07-kokum-sm.webp',
    alt: 'Kokum Spritz ruby-crimson drink over clear ice block with cumin rim',
  },
  {
    id: 'drink-08-lemonade',
    index: '08',
    name: 'MASALA LEMONADE',
    note: 'Charred lime · roasted jeera · crisp fizz',
    price: SIGNATURE_BEVERAGE_PRICES['drink-08-lemonade'],
    aura: 'rgba(224, 178, 22, 0.15)',
    tilt: 2.2,
    image: '/assets/beverages/optimized/drink-08-lemonade.webp',
    imageSm: '/assets/beverages/optimized/drink-08-lemonade-sm.webp',
    alt: 'Masala Lemonade shikanji with charred lime wheels and sparkling bubbles',
  },
]);

/**
 * 4 mathematically verified demonstration offers (every originalTotal === Σ actual centralized prices).
 */
const makeOffer = (o) => {
  const originalTotal = o.originalTotal;
  const savings = originalTotal - o.offerPrice;
  const pct = Math.round((savings / originalTotal) * 100);
  return Object.freeze({ ...o, savings, pct });
};

export const OFFER_SLIDES = Object.freeze([
  makeOffer({
    id: 'offer-biryani',
    eyebrow: 'Weekday Favourite',
    titleLine1: 'BIRYANI',
    titleLine2: 'SPECIAL',
    ribbonTag: 'Mon – Thu · Dine-In Preview',
    bundleText: 'Hyderabadi Dum Biryani + Chicken 65',
    originalTotal: DISH_PRICES['dish-biryani'] + DISH_PRICES['dish-chicken65'], // 250 + 220 = 470
    offerPrice: 399, // Save 71 (15%)
    ctaLabel: 'EXPLORE MENU',
    dishImg: '/assets/hero/optimized/dishes/dish-biryani.webp',
    dishAlt: 'Hyderabadi Chicken Dum Biryani overhead cutout',
    sprites: [
      '/assets/hero/optimized/props/saffron.webp',
      '/assets/hero/optimized/props/mint.webp',
      '/assets/hero/optimized/props/star-anise.webp',
    ],
  }),
  makeOffer({
    id: 'offer-tandoor',
    eyebrow: 'Char-Grilled Classic',
    titleLine1: 'TANDOOR',
    titleLine2: 'SHARING BOX',
    ribbonTag: 'Signature Combo Preview',
    bundleText: 'Tandoori chicken · malai tikka · seekh kebab · naan',
    originalTotal: COMBO_PRICES['combo-tandoor'].oldPrice, // 899
    offerPrice: COMBO_PRICES['combo-tandoor'].price, // 699 -> Save 200 (22%)
    ctaLabel: 'EXPLORE MENU',
    dishImg: '/assets/hero/optimized/dishes/dish-tandoori.webp',
    dishAlt: 'Tandoori Chicken overhead cutout',
    sprites: [
      '/assets/hero/optimized/props/dried-red-chilli.webp',
      '/assets/hero/optimized/props/lemon.webp',
      '/assets/hero/optimized/props/red-onion.webp',
    ],
  }),
  makeOffer({
    id: 'offer-dinner-two',
    eyebrow: 'Evening Pairing',
    titleLine1: 'DINNER',
    titleLine2: 'FOR TWO',
    ribbonTag: 'Demo Pairing Preview',
    bundleText: 'Butter Chicken + 2 Garlic Naan + Jeera Rice',
    originalTotal:
      DISH_PRICES['dish-butterchicken'] + DISH_PRICES['dish-garlicnaan'] * 2 + DISH_PRICES['dish-jeerarice'], // 280 + 110 + 130 = 520
    offerPrice: 449, // Save 71 (14%)
    ctaLabel: 'EXPLORE MENU',
    dishImg: '/assets/hero/optimized/dishes/dish-butterchicken.webp',
    dishAlt: 'Butter Chicken overhead cutout',
    sprites: [
      '/assets/hero/optimized/props/garlic.webp',
      '/assets/hero/optimized/props/coriander.webp',
      '/assets/hero/optimized/props/cinnamon.webp',
    ],
  }),
  makeOffer({
    id: 'offer-sweet-ending',
    eyebrow: 'Warm & Sweet',
    titleLine1: 'SWEET',
    titleLine2: 'ENDING',
    ribbonTag: 'Evening Treat Preview',
    bundleText: 'Gulab Jamun + Rasmalai + 2 Masala Chai',
    originalTotal:
      DISH_PRICES['dish-gulabjamun'] + DISH_PRICES['dish-rasmalai'] + BEVERAGE_PRICES['masala-chai'] * 2, // 70 + 90 + 80 = 240
    offerPrice: 199, // Save 41 (17%)
    ctaLabel: 'EXPLORE MENU',
    dishImg: '/assets/hero/optimized/dishes/dish-gulabjamun.webp',
    dishAlt: 'Gulab Jamun overhead cutout',
    sprites: [
      '/assets/hero/optimized/props/pistachios.webp',
      '/assets/hero/optimized/props/cardamom.webp',
      '/assets/hero/optimized/props/saffron.webp',
    ],
  }),
]);

export const NIGHT_MOODS = Object.freeze([
  {
    id: 'mood-01',
    tag: 'GOLDEN HOUR',
    title: 'GOLDEN HOUR',
    when: 'SUNSET CONCEPT',
    desc: 'Warm amber skies filtering through sandstone arches, emerald seating, and unhurried coolers.',
    image: '/assets/moods/optimized/mood-01-golden-hour.webp',
    imageSm: '/assets/moods/optimized/mood-01-golden-hour-sm.webp',
    alt: 'Golden-hour sunset across sandstone arches and emerald velvet terrace seating',
    tilt: -2.2,
  },
  {
    id: 'mood-02',
    tag: 'EVENINGS',
    title: 'CANDLELIGHT',
    when: 'INTIMATE ATMOSPHERE',
    desc: 'Walnut tables aglow with brass tea-light lanterns and crisp shadows dancing through jali screens.',
    image: '/assets/moods/optimized/mood-02-candlelight.webp',
    imageSm: '/assets/moods/optimized/mood-02-candlelight-sm.webp',
    alt: 'Candlelit walnut dining table with flickering brass lanterns and jali shadows',
    tilt: 1.8,
  },
  {
    id: 'mood-03',
    tag: 'LIVE VIBE',
    title: 'ACOUSTIC NIGHTS',
    when: 'WEEKEND CONCEPT',
    desc: 'Soft acoustic melodies beneath warm brass pendants, crafted mocktails, and relaxed company.',
    image: '/assets/moods/optimized/mood-03-acoustic.webp',
    imageSm: '/assets/moods/optimized/mood-03-acoustic-sm.webp',
    alt: 'Warm acoustic guitarist silhouetted beneath antique brass pendant lighting',
    tilt: -1.6,
  },
  {
    id: 'mood-04',
    tag: 'COZY',
    title: 'MONSOON MOOD',
    when: 'SEASONAL CONCEPT',
    desc: 'Gentle rain glistening beyond carved arches, steaming kulhad chai, and plush emerald corners.',
    image: '/assets/moods/optimized/mood-04-monsoon.webp',
    imageSm: '/assets/moods/optimized/mood-04-monsoon-sm.webp',
    alt: 'Rain-lit terrace viewed from inside a warm emerald lounge with steaming kulhad chai',
    tilt: 2.3,
  },
  {
    id: 'mood-05',
    tag: 'THE BAR',
    title: 'SIGNATURE SIPS',
    when: 'REFRESHMENT BAR',
    desc: 'Hand-crafted saffron, kokum, and mango coolers poured over crystal-clear ice at dusk.',
    image: '/assets/kitchen/optimized/strip-08-the-bar.webp',
    imageSm: '/assets/kitchen/optimized/strip-08-the-bar-sm.webp',
    alt: 'Amber craft mocktail glowing on a dark veined marble bar counter',
    tilt: -2.0,
  },
  {
    id: 'mood-06',
    tag: 'SHARING',
    title: 'LONG TABLES',
    when: 'MAIN DINING',
    desc: 'Generous walnut communal tables designed for shared biryanis, celebrations, and laughter.',
    image: '/assets/kitchen/optimized/strip-09-long-tables.webp',
    imageSm: '/assets/kitchen/optimized/strip-09-long-tables-sm.webp',
    alt: 'Candlelit walnut communal long dining tables beneath antique brass pendants',
    tilt: 1.9,
  },
  {
    id: 'mood-07',
    tag: 'ROOFTOP',
    title: 'OPEN TERRACE',
    when: 'OPEN-AIR DINING',
    desc: 'Evening breeze, warm glowing brass lanterns, and panoramic skyline views under the open sky.',
    image: '/assets/booking/optimized/zone-terrace.webp',
    imageSm: '/assets/booking/optimized/zone-terrace-sm.webp',
    alt: 'Open-air rooftop terrace with sandstone arches and brass lanterns at twilight',
    tilt: -1.7,
  },
  {
    id: 'mood-08',
    tag: 'PRIVATE',
    title: 'PRIVATE LOUNGE',
    when: 'QUIET ESCAPE',
    desc: 'Curved emerald velvet banquettes framed by illuminated carved jali for intimate conversations.',
    image: '/assets/booking/optimized/zone-lounge.webp',
    imageSm: '/assets/booking/optimized/zone-lounge-sm.webp',
    alt: 'Curved emerald velvet private lounge booth framed by illuminated jali partitions',
    tilt: 2.1,
  },
]);
