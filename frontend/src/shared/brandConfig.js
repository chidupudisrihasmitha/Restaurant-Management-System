/**
 * Centralized, replaceable restaurant brand configuration.
 * Currently uses the temporary "DineVerse" project identity.
 * Final brand name, logo mark, hours, and copy are finalized in Phase 7.
 */
export const BRAND_CONFIG = Object.freeze({
  id: 'dineverse-temp',
  name: 'DineVerse',
  tagline: 'Modern Indian Kitchen',
  eyebrowGlyph: 'अ',
  wordmarkTop: 'DINE',
  wordmarkBottom: 'VERSE',
  subtitle: 'Immersive 3D Dining',
  currency: '₹',
  // Opening hours used dynamically by the hero "Open Now" indicator (24h local time)
  openingHours: Object.freeze({
    openHour: 12,
    openMinute: 0,
    closeHour: 23,
    closeMinute: 30,
    displayClose: '23:30',
  }),
  navLinks: Object.freeze([
    { id: 'home', label: 'HOME', href: '#home', active: true, available: true },
    { id: 'cocktails', label: 'COCKTAILS', href: '#cocktails', active: false, available: false, targetPhase: 'Phase 1F' },
    { id: 'menu', label: 'MENU', href: '#menu', active: false, available: false, targetPhase: 'Phase 1E' },
    { id: 'kitchen', label: 'KITCHEN', href: '#kitchen', active: false, available: false, targetPhase: 'Phase 1D' },
  ]),
  navActions: Object.freeze([
    { id: 'sign-in', label: 'SIGN IN', variant: 'ghost', available: true, route: '/auth' },
    { id: 'book-3d', label: 'BOOK IN 3D', variant: 'outline', available: false, targetPhase: 'Phase 3–4' },
    { id: 'book-table', label: 'BOOK A TABLE', variant: 'primary', available: false, targetPhase: 'Phase 1E / 4' },
  ]),
  tickerItems: Object.freeze([
    'SUNSET TABLES OPEN FROM 5:45 PM',
    'PRIVATE CABANAS FOR CELEBRATIONS',
    'MASALA & CHAI PAIRING NOW POURING',
    'LIVE TANDOOR STATION EVERY EVENING',
    'ROYAL DUM BRUNCH · SATURDAY & SUNDAY',
  ]),
});

/**
 * Compute live open/closed label from configured opening hours.
 * @param {Date} [now]
 * @returns {{ isOpen: boolean, label: string }}
 */
export function getOpeningStatus(now = new Date()) {
  const { openHour, openMinute, closeHour, closeMinute, displayClose } = BRAND_CONFIG.openingHours;
  const mins = now.getHours() * 60 + now.getMinutes();
  const openMins = openHour * 60 + openMinute;
  const closeMins = closeHour * 60 + closeMinute;
  const isOpen = mins >= openMins && mins < closeMins;
  return {
    isOpen,
    label: isOpen ? `OPEN NOW · UNTIL ${displayClose}` : `OPENS TODAY · ${String(openHour).padStart(2, '0')}:${String(openMinute).padStart(2, '0')}`,
  };
}
