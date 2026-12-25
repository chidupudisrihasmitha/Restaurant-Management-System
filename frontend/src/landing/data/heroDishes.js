/**
 * Centralized hero asset paths and signature Indian dish metadata.
 *
 * NOTE: Descriptions, prices, and accent hues below are PROVISIONAL sample content
 * pending final menu curation and branding approval in Phase 7.
 * All image paths point to optimized non-destructive variants generated from
 * approved master files in frontend/public/assets/hero/.
 */

export const HERO_ASSETS = Object.freeze({
  linen: '/assets/hero/optimized/linen.webp',
  linenSm: '/assets/hero/optimized/linen-sm.webp',
  brushHalo: '/assets/hero/optimized/brush-halo.webp',
  propsBase: '/assets/hero/optimized/props',
});

export const HERO_DISHES = Object.freeze([
  {
    id: 'dish-biryani',
    indexLabel: '01',
    category: 'SIGNATURE BIRYANI',
    titleLine1: 'HYDERABADI',
    titleLine2: 'DUM BIRYANI',
    fullName: 'Hyderabadi Chicken Dum Biryani',
    description:
      'Long-grain saffron basmati slow-sealed over spiced chicken, caramelised onions, fresh mint and whole garam masala.',
    price: 645,
    dietary: 'non-veg',
    imageSm: '/assets/hero/optimized/dishes/dish-biryani-sm.webp',
    imageLg: '/assets/hero/optimized/dishes/dish-biryani.webp',
    bgAccent: '#6D2B0E',
    haloAccent: '#E26A2C',
    isProvisionalCopy: true,
    ingredients: ['saffron', 'star-anise', 'cardamom', 'mint', 'coriander'],
  },
  {
    id: 'dish-tandoori',
    indexLabel: '02',
    category: 'FROM THE TANDOOR',
    titleLine1: 'TANDOORI',
    titleLine2: 'CHICKEN',
    fullName: 'Tandoori Chicken',
    description:
      'Char-roasted bone-in chicken marinated overnight in hung curd, Kashmiri chilli, roasted spices and charred lemon.',
    price: 595,
    dietary: 'non-veg',
    imageSm: '/assets/hero/optimized/dishes/dish-tandoori-sm.webp',
    imageLg: '/assets/hero/optimized/dishes/dish-tandoori.webp',
    bgAccent: '#6E2212',
    haloAccent: '#E85D2A',
    isProvisionalCopy: true,
    ingredients: ['dried-red-chilli', 'lemon', 'red-onion', 'mint', 'coriander'],
  },
  {
    id: 'dish-butterchicken',
    indexLabel: '03',
    category: 'SIGNATURE CURRY',
    titleLine1: 'BUTTER',
    titleLine2: 'CHICKEN',
    fullName: 'Butter Chicken',
    description:
      'Tandoor-seared chicken simmered in velvety heirloom tomato-butter makhani gravy with kasuri methi and cream.',
    price: 625,
    dietary: 'non-veg',
    imageSm: '/assets/hero/optimized/dishes/dish-butterchicken-sm.webp',
    imageLg: '/assets/hero/optimized/dishes/dish-butterchicken.webp',
    bgAccent: '#782B0E',
    haloAccent: '#EA6E28',
    isProvisionalCopy: true,
    ingredients: ['dried-red-chilli', 'ginger', 'garlic', 'cinnamon', 'coriander'],
  },
  {
    id: 'dish-paneer',
    indexLabel: '04',
    category: 'FROM THE TANDOOR',
    titleLine1: 'PANEER',
    titleLine2: 'TIKKA',
    fullName: 'Paneer Tikka',
    description:
      'Hand-cut cottage cheese cubes blistered over live coals with bell peppers, red onion, mint and roasted cumin.',
    price: 495,
    dietary: 'veg',
    imageSm: '/assets/hero/optimized/dishes/dish-paneer-sm.webp',
    imageLg: '/assets/hero/optimized/dishes/dish-paneer.webp',
    bgAccent: '#64310D',
    haloAccent: '#D98C26',
    isProvisionalCopy: true,
    ingredients: ['lemon', 'red-onion', 'mint', 'coriander', 'green-chilli'],
  },
  {
    id: 'dish-mutton',
    indexLabel: '05',
    category: 'SLOW BRAISED',
    titleLine1: 'MUTTON',
    titleLine2: 'ROGAN JOSH',
    fullName: 'Mutton Rogan Josh',
    description:
      'Kashmiri-style braised lamb shanks in aromatic Kashmiri chilli oil with black cardamom, cinnamon and ginger.',
    price: 795,
    dietary: 'non-veg',
    imageSm: '/assets/hero/optimized/dishes/dish-mutton-sm.webp',
    imageLg: '/assets/hero/optimized/dishes/dish-mutton.webp',
    bgAccent: '#6A1912',
    haloAccent: '#D94326',
    isProvisionalCopy: true,
    ingredients: ['cinnamon', 'cardamom', 'dried-red-chilli', 'garlic', 'coriander'],
  },
  {
    id: 'dish-chicken65',
    indexLabel: '06',
    category: 'TO START',
    titleLine1: 'CHICKEN',
    titleLine2: '65',
    fullName: 'Chicken 65',
    description:
      'Crisp Southern-spiced chicken morsels tossed with blistered curry leaves, green chillies, red onion rings and lime.',
    price: 475,
    dietary: 'non-veg',
    imageSm: '/assets/hero/optimized/dishes/dish-chicken65-sm.webp',
    imageLg: '/assets/hero/optimized/dishes/dish-chicken65.webp',
    bgAccent: '#6C1E10',
    haloAccent: '#E05224',
    isProvisionalCopy: true,
    ingredients: ['curry-leaves', 'green-chilli', 'red-onion', 'lemon', 'garlic'],
  },
  {
    id: 'dish-dal',
    indexLabel: '07',
    category: 'HOUSE CLASSIC',
    titleLine1: 'DAL',
    titleLine2: 'MAKHANI',
    fullName: 'Dal Makhani',
    description:
      'Whole black urad lentils slow-simmered overnight over gentle embers with white butter, ginger and fresh cream.',
    price: 445,
    dietary: 'veg',
    imageSm: '/assets/hero/optimized/dishes/dish-dal-sm.webp',
    imageLg: '/assets/hero/optimized/dishes/dish-dal.webp',
    bgAccent: '#58240E',
    haloAccent: '#C97B2E',
    isProvisionalCopy: true,
    ingredients: ['ginger', 'garlic', 'cardamom', 'coriander', 'cinnamon'],
  },
  {
    id: 'dish-gulabjamun',
    indexLabel: '08',
    category: 'SOMETHING SWEET',
    titleLine1: 'GULAB',
    titleLine2: 'JAMUN',
    fullName: 'Gulab Jamun',
    description:
      'Warm khoya dumplings steeped in cardamom-rose saffron syrup, finished with slivered green pistachios and petals.',
    price: 345,
    dietary: 'veg',
    imageSm: '/assets/hero/optimized/dishes/dish-gulabjamun-sm.webp',
    imageLg: '/assets/hero/optimized/dishes/dish-gulabjamun.webp',
    bgAccent: '#5E2610',
    haloAccent: '#D99226',
    isProvisionalCopy: true,
    ingredients: ['saffron', 'pistachios', 'cardamom'],
  },
]);

export const INITIAL_DISH_INDEX = 0;
