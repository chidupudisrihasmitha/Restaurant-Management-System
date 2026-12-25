import { HERO_DISHES } from './heroDishes.js';

/**
 * Complete 20-dish DineVerse menu inventory across 5 balanced categories:
 * - 8 existing approved hero dishes (reusing existing hero prices & optimized assets)
 * - 12 newly supplied approved dishes from frontend/public/assets/tables/optimized/dishes/
 *
 * NOTE: Prices and descriptions for the 12 newly added dishes are DEMONSTRATION
 * sample content pending final restaurant branding and menu curation in Phase 7.
 */

const HERO_BY_ID = Object.fromEntries(HERO_DISHES.map((d) => [d.id, d]));

export const TABLE_CATEGORIES = Object.freeze([
  { id: 'to-start', label: 'TO START' },
  { id: 'from-the-tandoor', label: 'FROM THE TANDOOR' },
  { id: 'curries', label: 'CURRIES & GRAVIES' },
  { id: 'biryani-rice', label: 'BIRYANI & RICE' },
  { id: 'something-sweet', label: 'SOMETHING SWEET' },
]);

const heroEntry = (id, category) => {
  const h = HERO_BY_ID[id];
  return {
    id: h.id,
    category,
    name: h.fullName,
    shortName: h.fullName.replace('Hyderabadi Chicken Dum Biryani', 'Hyderabadi biryani'),
    description: h.description,
    price: h.price,
    dietary: h.dietary,
    imageSm: h.imageSm,
    imageLg: h.imageLg,
    isHeroDish: true,
    isProvisionalPrice: true,
  };
};

const tableEntry = (stem, category, name, shortName, description, price, dietary) => ({
  id: stem,
  category,
  name,
  shortName,
  description,
  price,
  dietary,
  imageSm: `/assets/tables/optimized/dishes/${stem}-sm.webp`,
  imageLg: `/assets/tables/optimized/dishes/${stem}.webp`,
  isHeroDish: false,
  isProvisionalPrice: true,
});

export const TABLE_MENU = Object.freeze([
  // TO START (4)
  heroEntry('dish-chicken65', 'to-start'),
  heroEntry('dish-paneer', 'to-start'),
  tableEntry(
    'dish-samosa',
    'to-start',
    'Crispy Vegetable Samosa',
    'Vegetable samosa',
    'Flaky golden pastry filled with spiced potato and peas, served with mint and tamarind chutneys.',
    295,
    'veg'
  ),
  tableEntry(
    'dish-chilligobi',
    'to-start',
    'Garlic Chilli Gobi',
    'Garlic chilli gobi',
    'Crisp cauliflower florets glazed in smoky roasted garlic-chilli sauce with toasted sesame and spring onion.',
    365,
    'veg'
  ),

  // FROM THE TANDOOR (5)
  heroEntry('dish-tandoori', 'from-the-tandoor'),
  tableEntry(
    'dish-malaitikka',
    'from-the-tandoor',
    'Malai Chicken Tikka',
    'Malai chicken tikka',
    'Creamy cardamom-marinated chicken char-roasted over live coals with slivered almonds and lime.',
    565,
    'non-veg'
  ),
  tableEntry(
    'dish-seekhkebab',
    'from-the-tandoor',
    'Lamb Seekh Kebab',
    'Lamb seekh kebab',
    'Hand-minced spiced lamb skewers brushed with ghee, served with mint leaves and red onion rings.',
    645,
    'non-veg'
  ),
  tableEntry(
    'dish-garlicnaan',
    'from-the-tandoor',
    'Garlic Butter Naan',
    'Garlic butter naan',
    'Blistered tandoor-baked flatbread brushed with cultured ghee, roasted minced garlic and coriander.',
    145,
    'veg'
  ),
  tableEntry(
    'dish-tandooriroti',
    'from-the-tandoor',
    'Tandoori Roti',
    'Tandoori roti',
    'Crisp whole-wheat flatbread fired in the clay tandoor with a light brush of warm melted ghee.',
    95,
    'veg'
  ),

  // CURRIES & GRAVIES (3)
  heroEntry('dish-butterchicken', 'curries'),
  heroEntry('dish-mutton', 'curries'),
  heroEntry('dish-dal', 'curries'),

  // BIRYANI & RICE (3)
  heroEntry('dish-biryani', 'biryani-rice'),
  tableEntry(
    'dish-jeerarice',
    'biryani-rice',
    'Jeera Basmati Rice',
    'Jeera basmati rice',
    'Fluffy aged basmati steamed with roasted whole cumin seeds, golden ghee and fresh coriander.',
    285,
    'veg'
  ),
  tableEntry(
    'dish-vegpulao',
    'biryani-rice',
    'Subz Veg Pulao',
    'Subz veg pulao',
    'Fragrant saffron basmati tossed with garden vegetables, cashews, whole spices and crisp shallots.',
    395,
    'veg'
  ),

  // SOMETHING SWEET (5)
  heroEntry('dish-gulabjamun', 'something-sweet'),
  tableEntry(
    'dish-rasmalai',
    'something-sweet',
    'Saffron Rasmalai',
    'Saffron rasmalai',
    'Soft poached cottage cheese medallions steeped in chilled cardamom-saffron milk with pistachios.',
    365,
    'veg'
  ),
  tableEntry(
    'dish-kulfi',
    'something-sweet',
    'Pistachio Kulfi',
    'Pistachio kulfi',
    'Slow-reduced creamy malai kulfi scented with green cardamom, saffron strands and crushed pistachios.',
    325,
    'veg'
  ),
  tableEntry(
    'dish-halwa',
    'something-sweet',
    'Gajar Ka Halwa',
    'Gajar ka halwa',
    'Warm slow-simmered red carrot pudding enriched with khoya, roasted cashews and toasted almonds.',
    355,
    'veg'
  ),
  tableEntry(
    'dish-shahi-tukda',
    'something-sweet',
    'Shahi Tukda',
    'Shahi tukda',
    'Crisp ghee-toasted brioche soaked in rose-saffron rabri and topped with pistachio slivers and petals.',
    375,
    'veg'
  ),
]);

export const MENU_BY_ID = Object.freeze(Object.fromEntries(TABLE_MENU.map((d) => [d.id, d])));
export const PREORDER_STORAGE_KEY = 'dineverse_preorder_v1';
