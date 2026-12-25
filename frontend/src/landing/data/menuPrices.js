/**
 * Centralized DineVerse menu & combo demonstration pricing (INR).
 * Single source of truth consumed by:
 * - Hero Rotating Dining Table (heroDishes.js)
 * - Set Your Own Table & Dynamic Receipt (tableMenu.js)
 * - Signature Combo Cards (kitchenData.js)
 * - Upcoming Phase 1E Menu Book
 *
 * Pricing band: Affordable mid-range Indian restaurant (Hyderabad-comparable).
 * NOTE: All prices remain demonstration values pending final restaurant launch.
 */

export const DISH_PRICES = Object.freeze({
  // Starters (₹60–₹250)
  'dish-samosa': 60,
  'dish-chilligobi': 160,
  'dish-chicken65': 220,

  // Tandoori dishes (₹180–₹350)
  'dish-paneer': 210,
  'dish-malaitikka': 260,
  'dish-seekhkebab': 260,
  'dish-tandoori': 320,

  // Indian breads (₹25–₹70)
  'dish-tandooriroti': 25,
  'dish-garlicnaan': 55,

  // Curries & gravies (₹180–₹350)
  'dish-dal': 220,
  'dish-butterchicken': 280,
  'dish-mutton': 320,

  // Biryani & rice (₹130–₹320)
  'dish-jeerarice': 130,
  'dish-vegpulao': 160,
  'dish-biryani': 250,

  // Desserts (₹60–₹120)
  'dish-gulabjamun': 70,
  'dish-kulfi': 80,
  'dish-rasmalai': 90,
  'dish-shahi-tukda': 90,
  'dish-halwa': 100,
});

export const COMBO_PRICES = Object.freeze({
  'combo-tandoor': { price: 699, oldPrice: 899 },
  'combo-biryani': { price: 799, oldPrice: 999 },
  'combo-kadhai': { price: 899, oldPrice: 1149 },
  'combo-feast': { price: 1999, oldPrice: 2499 },
});

/** Planned Phase 1E beverages & refreshments pricing (INR). */
export const BEVERAGE_PRICES = Object.freeze({
  'masala-chai': 45,
  'rose-lassi': 95,
  'mango-lassi': 110,
  'mint-mojito': 120,
  'kokum-fizz': 130,
  'spiced-jamun-spritz': 160,
});

export function getDishPrice(id) {
  return DISH_PRICES[id] ?? 0;
}

export function getComboPrice(id) {
  return COMBO_PRICES[id] ?? { price: 0, oldPrice: 0 };
}
