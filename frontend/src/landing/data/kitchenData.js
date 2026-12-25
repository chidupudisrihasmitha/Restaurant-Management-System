import { COMBO_PRICES } from './menuPrices.js';

/**
 * Single source of truth for Phase 1D:
 * - Mini Category Icon Strip (reuses approved 512px transparent dish cutouts)
 * - Cinematic Kitchen Video Banner
 * - Four Signature Combo Cards (provisional demonstration pricing)
 * - Nine Expanding Dining Strips (default active: 02 — TANDOOR)
 */

export const CATEGORY_STRIP_ITEMS = [
  {
    id: 'cat-biryani',
    label: 'Biryani',
    tabId: 'biryani-rice',
    image: '/assets/hero/optimized/dishes/dish-biryani-sm.webp',
  },
  {
    id: 'cat-tandoor',
    label: 'Tandoor',
    tabId: 'from-the-tandoor',
    image: '/assets/hero/optimized/dishes/dish-tandoori-sm.webp',
  },
  {
    id: 'cat-curries',
    label: 'Curries',
    tabId: 'curries',
    image: '/assets/hero/optimized/dishes/dish-butterchicken-sm.webp',
  },
  {
    id: 'cat-starters',
    label: 'Starters',
    tabId: 'to-start',
    image: '/assets/hero/optimized/dishes/dish-chicken65-sm.webp',
  },
  {
    id: 'cat-breads',
    label: 'Breads',
    tabId: 'from-the-tandoor',
    image: '/assets/tables/optimized/dishes/dish-garlicnaan-sm.webp',
  },
  {
    id: 'cat-rice',
    label: 'Rice',
    tabId: 'biryani-rice',
    image: '/assets/tables/optimized/dishes/dish-jeerarice-sm.webp',
  },
  {
    id: 'cat-indochinese',
    label: 'Indo-Chinese',
    tabId: 'to-start',
    image: '/assets/tables/optimized/dishes/dish-chilligobi-sm.webp',
  },
  {
    id: 'cat-desserts',
    label: 'Desserts',
    tabId: 'something-sweet',
    image: '/assets/hero/optimized/dishes/dish-gulabjamun-sm.webp',
  },
];

export const KITCHEN_BANNER = {
  eyebrow: 'THE KITCHEN',
  headlineTop: 'WHERE FIRE',
  headlineHighlight: 'MEETS',
  headlineTail: 'FLAVOUR.',
  description:
    'From the roar of the tandoor to the slow magic of dum cooking, every dish begins with passion, tradition and fire.',
  ctaLabel: 'SEE THE MENU',
  captionIndex: '01',
  captionText: 'FULL FLAME · LIVE FROM THE LINE',
  posterLg: '/assets/kitchen/optimized/kitchen-fire-poster.webp',
  posterSm: '/assets/kitchen/optimized/kitchen-fire-poster-sm.webp',
  videoSrc: '/assets/kitchen/optimized/kitchen-fire-loop.mp4',
};

/**
 * Four overlapping signature combo cards.
 * NOTE: All prices, original prices, and ratings are provisional demonstration values.
 */
export const SIGNATURE_COMBOS = [
  {
    id: 'combo-tandoor',
    title: 'ROYAL TANDOOR BOX',
    badge: "CHEF'S PICK",
    tag: 'TANDOOR',
    rating: '4.9',
    reviews: '3.8K',
    description:
      'Flame-grilled tandoori chicken, succulent malai tikka, seekh kebabs and freshly baked naan.',
    price: COMBO_PRICES['combo-tandoor'].price,
    oldPrice: COMBO_PRICES['combo-tandoor'].oldPrice,
    image: '/assets/kitchen/optimized/combo-tandoor.webp',
    alt: 'Royal Tandoor Box platter with charred tandoori chicken, seekh kebabs, and mint chutney',
    objectPosition: '50% 48%',
    targetTab: 'from-the-tandoor',
  },
  {
    id: 'combo-biryani',
    title: 'HYDERABADI DUM FEAST',
    badge: 'SIGNATURE',
    tag: 'BIRYANI',
    rating: '4.9',
    reviews: '2.1K',
    description:
      'Authentic Hyderabadi dum biryani, spicy chicken starters, traditional accompaniments and a sweet finish.',
    price: COMBO_PRICES['combo-biryani'].price,
    oldPrice: COMBO_PRICES['combo-biryani'].oldPrice,
    image: '/assets/kitchen/optimized/combo-biryani.webp',
    alt: 'Hyderabadi Chicken Dum Biryani bowl with cooling raita and salan',
    objectPosition: '50% 50%',
    targetTab: 'biryani-rice',
  },
  {
    id: 'combo-kadhai',
    title: 'KADHAI & NAAN FOR TWO',
    badge: 'DATE NIGHT',
    tag: 'CURRY',
    rating: '4.8',
    reviews: '1.6K',
    description:
      'Rich Indian curries, aromatic rice and freshly prepared tandoor breads, perfect for sharing.',
    price: COMBO_PRICES['combo-kadhai'].price,
    oldPrice: COMBO_PRICES['combo-kadhai'].oldPrice,
    image: '/assets/kitchen/optimized/combo-kadhai.webp',
    alt: 'Chef cooking over blazing fire in an iron kadhai',
    objectPosition: '50% 46%',
    targetTab: 'curries',
  },
  {
    id: 'combo-feast',
    title: 'GRAND INDIAN FEAST',
    badge: 'GROUP',
    tag: 'SHARING',
    rating: '5.0',
    reviews: '940',
    description:
      'An extravagant selection of signature biryanis, tandoori delicacies, rich curries, breads and traditional desserts.',
    price: COMBO_PRICES['combo-feast'].price,
    oldPrice: COMBO_PRICES['combo-feast'].oldPrice,
    image: '/assets/kitchen/optimized/combo-feast.webp',
    alt: 'Candlelit Indian sharing dinner table with biryani, curries, and garlic naan',
    objectPosition: '50% 50%',
    targetTab: 'biryani-rice',
  },
];

export const DEFAULT_ACTIVE_STRIP_INDEX = 1; // 02 — TANDOOR

export const DINING_STRIPS = [
  {
    id: 'strip-biryani',
    index: '01',
    label: 'BIRYANI',
    displayTitle: 'Biryani',
    description:
      'Slow-cooked tradition, fragrant basmati and the unmistakable magic of dum.',
    image: '/assets/kitchen/optimized/strip-01-biryani.webp',
    imageSm: '/assets/kitchen/optimized/strip-01-biryani-sm.webp',
    alt: 'Steaming brass handi of fragrant saffron Hyderabadi biryani',
    objectPosition: '50% 54%',
  },
  {
    id: 'strip-tandoor',
    index: '02',
    label: 'TANDOOR',
    displayTitle: 'Tandoor',
    description:
      'Marinated to perfection and kissed by the intense heat of the clay oven.',
    image: '/assets/kitchen/optimized/strip-02-tandoor.webp',
    imageSm: '/assets/kitchen/optimized/strip-02-tandoor-sm.webp',
    alt: 'Blistered tandoori skewers and freshly baked naan with rising steam',
    objectPosition: '58% 50%',
  },
  {
    id: 'strip-live-fire',
    index: '03',
    label: 'LIVE FIRE',
    displayTitle: 'Live Fire',
    description:
      'Bold flavours come alive in the heat of our open-flame kitchen.',
    image: '/assets/kitchen/optimized/strip-03-live-fire.webp',
    imageSm: '/assets/kitchen/optimized/strip-03-live-fire-sm.webp',
    alt: 'Golden flame surging over an open stove burner',
    objectPosition: '50% 42%',
  },
  {
    id: 'strip-bread-bar',
    index: '04',
    label: 'BREAD BAR',
    displayTitle: 'Bread Bar',
    description:
      'Handcrafted breads, freshly baked and served straight from the tandoor.',
    image: '/assets/kitchen/optimized/strip-04-bread-bar.webp',
    imageSm: '/assets/kitchen/optimized/strip-04-bread-bar-sm.webp',
    alt: 'Fresh blistered garlic butter naan brushed with ghee',
    objectPosition: '50% 50%',
  },
  {
    id: 'strip-masala-chai',
    index: '05',
    label: 'MASALA CHAI',
    displayTitle: 'Masala Chai',
    description:
      'A comforting ritual of aromatic spices, warm milk and freshly brewed tea.',
    image: '/assets/kitchen/optimized/strip-05-masala-chai.webp',
    imageSm: '/assets/kitchen/optimized/strip-05-masala-chai-sm.webp',
    alt: 'Steaming spiced masala chai pouring into a terracotta kulhad cup',
    objectPosition: '52% 48%',
  },
  {
    id: 'strip-spice-pantry',
    index: '06',
    label: 'SPICE PANTRY',
    displayTitle: 'Spice Pantry',
    description:
      'Hand-ground spices and timeless ingredients at the heart of Indian cooking.',
    image: '/assets/kitchen/optimized/strip-06-spice-pantry.webp',
    imageSm: '/assets/kitchen/optimized/strip-06-spice-pantry-sm.webp',
    alt: 'Whole Indian spices and hammered brass mortar and pestle',
    objectPosition: '50% 50%',
  },
  {
    id: 'strip-chaat-bar',
    index: '07',
    label: 'CHAAT BAR',
    displayTitle: 'Chaat Bar',
    description:
      'The vibrant streets of India, reimagined through an elegant dining experience.',
    image: '/assets/kitchen/optimized/strip-07-chaat-bar.webp',
    imageSm: '/assets/kitchen/optimized/strip-07-chaat-bar-sm.webp',
    alt: 'Fine-dining pani puri and chaat plating at the pass',
    objectPosition: '50% 44%',
  },
  {
    id: 'strip-the-bar',
    index: '08',
    label: 'THE BAR',
    displayTitle: 'The Bar',
    description:
      'Signature refreshments and sophisticated evenings in an intimate setting.',
    image: '/assets/kitchen/optimized/strip-08-the-bar.webp',
    imageSm: '/assets/kitchen/optimized/strip-08-the-bar-sm.webp',
    alt: 'Amber spiced craft cocktail in crystal glass on dark marble bar',
    objectPosition: '50% 44%',
  },
  {
    id: 'strip-long-tables',
    index: '09',
    label: 'LONG TABLES',
    displayTitle: 'Long Tables',
    description:
      'Beautiful spaces for shared meals, celebrations and unforgettable conversations.',
    image: '/assets/kitchen/optimized/strip-09-long-tables.webp',
    imageSm: '/assets/kitchen/optimized/strip-09-long-tables-sm.webp',
    alt: 'Candlelit communal walnut long dining tables with brass pendants',
    objectPosition: '50% 52%',
  },
];
