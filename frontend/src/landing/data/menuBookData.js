import { BEVERAGE_PRICES, COMBO_PRICES, DISH_PRICES } from './menuPrices.js';
import { MENU_BY_ID } from './tableMenu.js';
import { SIGNATURE_COMBOS } from './kitchenData.js';

/**
 * Single source of truth for Phase 1E Scroll-Driven 3D Menu Book.
 * ALL prices are pulled verbatim from menuPrices.js (zero duplicated price numbers).
 * Refreshment preview entries are explicitly marked previewOnly: true and do NOT
 * modify the 20-dish Set Your Own Table inventory.
 */

const pickDish = (id) => {
  const d = MENU_BY_ID[id];
  return {
    name: d.name,
    desc: d.description,
    price: DISH_PRICES[id],
    dietary: d.dietary,
  };
};

export const MENU_BOOK_REFRESHMENTS = Object.freeze([
  { name: 'Masala Chai', desc: 'Aromatic whole-spice tea simmered fresh with milk.', price: BEVERAGE_PRICES['masala-chai'], dietary: 'veg', previewOnly: true },
  { name: 'Fresh Lime Soda', desc: 'Chilled sparkling citrus with roasted cumin salt.', price: BEVERAGE_PRICES['fresh-lime-soda'], dietary: 'veg', previewOnly: true },
  { name: 'Sweet Lassi', desc: 'Thick whisked yoghurt finished with cardamom.', price: BEVERAGE_PRICES['sweet-lassi'], dietary: 'veg', previewOnly: true },
  { name: 'Mango Lassi', desc: 'Velvety Alphonso mango blended with chilled curd.', price: BEVERAGE_PRICES['mango-lassi'], dietary: 'veg', previewOnly: true },
  { name: 'Signature Mocktail', desc: 'Kokum, mint and spiced citrus served over crushed ice.', price: BEVERAGE_PRICES['signature-mocktail'], dietary: 'veg', previewOnly: true },
]);

export const MENU_CHAPTER_CHIPS = Object.freeze([
  { index: 0, label: 'COVER' },
  { index: 1, label: 'STARTERS' },
  { index: 2, label: 'TANDOOR' },
  { index: 3, label: 'CURRIES' },
  { index: 4, label: 'BIRYANI' },
  { index: 5, label: 'SWEETS & DRINKS' },
  { index: 6, label: 'FEASTS' },
]);

/**
 * 6 physical turning leaves (front = right side before flip, back = left side after flip).
 * Spread index s (0..6):
 *   0 = Closed Cover
 *   1 = Leaf 0 back (Welcome + Index)  | Leaf 1 front (Ch I Starters)
 *   2 = Leaf 1 back (Tandoor photo)    | Leaf 2 front (Ch II Tandoor)
 *   3 = Leaf 2 back (Curries photo)    | Leaf 3 front (Ch III Curries)
 *   4 = Leaf 3 back (Biryani photo)    | Leaf 4 front (Ch IV Biryani)
 *   5 = Leaf 4 back (Chai photo)       | Leaf 5 front (Ch V Sweets & Drinks)
 *   6 = Leaf 5 back (Feasts combos)    | Back cover inner (Closing mark)
 */
export const MENU_SPREADS = Object.freeze([
  {
    id: 'starters',
    chapterNum: 'CHAPTER I',
    stamp: 'I',
    title: 'STARTERS',
    subtitle: 'Crisp bites & bright chutneys to awaken the table',
    pageLeft: '02',
    pageRight: '03',
    photo: '/assets/kitchen/optimized/strip-07-chaat-bar.webp',
    photoAlt: 'Fine-dining Indian starters plated at the pass',
    introHeading: 'WELCOME TO',
    introAccent: 'DINEVERSE',
    introText:
      'Every plate balances heirloom Indian spices, open-fire smoke, and warm hospitality — crafted fresh daily at fair neighbourhood prices.',
    toc: [
      { label: 'Starters', page: '03' },
      { label: 'Tandoor', page: '05' },
      { label: 'Curries', page: '07' },
      { label: 'Biryani', page: '09' },
      { label: 'Sweets & Drinks', page: '11' },
      { label: 'Feasts', page: '12' },
    ],
    items: [pickDish('dish-samosa'), pickDish('dish-chilligobi'), pickDish('dish-chicken65')],
  },
  {
    id: 'tandoor',
    chapterNum: 'CHAPTER II',
    stamp: 'II',
    title: 'TANDOOR',
    subtitle: 'Char-roasted over glowing coals & served blistering hot',
    pageLeft: '04',
    pageRight: '05',
    photo: '/assets/kitchen/optimized/strip-02-tandoor.webp',
    photoAlt: 'Skewers roasting over a glowing clay tandoor oven',
    photoCaption: 'MARINATED OVERNIGHT · FIRED AT 400°C',
    items: [
      pickDish('dish-paneer'),
      pickDish('dish-malaitikka'),
      pickDish('dish-seekhkebab'),
      pickDish('dish-tandoori'),
      pickDish('dish-garlicnaan'),
      pickDish('dish-tandooriroti'),
    ],
  },
  {
    id: 'curries',
    chapterNum: 'CHAPTER III',
    stamp: 'III',
    title: 'CURRIES',
    subtitle: 'Slow-simmered gravies finished with butter & aromatic spices',
    pageLeft: '06',
    pageRight: '07',
    photo: '/assets/kitchen/optimized/combo-kadhai.webp',
    photoAlt: 'Rich Indian curries served in traditional kadhai bowls',
    photoCaption: 'VELVETY MASALAS · SLOW-SIMMERED DAILY',
    items: [pickDish('dish-dal'), pickDish('dish-butterchicken'), pickDish('dish-mutton')],
  },
  {
    id: 'biryani',
    chapterNum: 'CHAPTER IV',
    stamp: 'IV',
    title: 'BIRYANI',
    subtitle: 'Fragrant saffron basmati sealed slow on traditional dum',
    pageLeft: '08',
    pageRight: '09',
    photo: '/assets/kitchen/optimized/strip-01-biryani.webp',
    photoAlt: 'Steaming brass handi of fragrant saffron Hyderabadi biryani',
    photoCaption: 'HYDERABADI DUM · SEALED WITH SAFFRON',
    featureTag: 'HOUSE SIGNATURE',
    items: [pickDish('dish-biryani'), pickDish('dish-jeerarice'), pickDish('dish-vegpulao')],
  },
  {
    id: 'sweets-drinks',
    chapterNum: 'CHAPTER V',
    stamp: 'V',
    title: 'SWEETS & DRINKS',
    subtitle: 'Traditional mithai & refreshing house coolers',
    pageLeft: '10',
    pageRight: '11',
    photo: '/assets/kitchen/optimized/strip-05-masala-chai.webp',
    photoAlt: 'Steaming spiced masala chai poured into a terracotta kulhad',
    photoCaption: 'CARDAMOM, SAFFRON & COOLING GLASSES',
    items: [
      pickDish('dish-gulabjamun'),
      pickDish('dish-rasmalai'),
      pickDish('dish-kulfi'),
      pickDish('dish-shahi-tukda'),
      pickDish('dish-halwa'),
    ],
    refreshments: MENU_BOOK_REFRESHMENTS,
  },
  {
    id: 'feasts',
    chapterNum: 'CHAPTER VI',
    stamp: 'VI',
    title: 'FEASTS',
    subtitle: 'Curated sharing boxes & signature celebration spreads',
    pageLeft: '12',
    pageRight: '13',
    combos: SIGNATURE_COMBOS.map((c) => ({
      id: c.id,
      title: c.title,
      badge: c.badge,
      price: COMBO_PRICES[c.id].price,
      image: c.image,
      desc: c.description,
    })),
  },
]);

