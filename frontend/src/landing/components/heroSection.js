import { BRAND_CONFIG, getOpeningStatus } from '../../shared/brandConfig.js';
import { HERO_DISHES, INITIAL_DISH_INDEX } from '../data/heroDishes.js';

/**
 * Hero Rotating Table visual foundation (Phase 1A).
 * Renders the 8 independent Indian signature dishes radially using polar math.
 * Full drag, rotation, dish-focus, and flying ingredient burst interactions are
 * intentionally deferred to Phase 1B.
 */
export function createHeroSection({ onToast }) {
  const activeDish = HERO_DISHES[INITIAL_DISH_INDEX];
  const opening = getOpeningStatus();
  const isCompactViewport = () => window.matchMedia('(max-width: 980px)').matches;
  const activeAngleOffset = () => (isCompactViewport() ? 270 : 202);

  const section = document.createElement('section');
  section.id = 'home';
  section.className = 'dv-hero';
  section.setAttribute('aria-label', `${BRAND_CONFIG.name} signature dishes showcase`);

  const dotsHtml = HERO_DISHES.map(
    (dish, i) =>
      `<span class="dv-pager-dot${i === INITIAL_DISH_INDEX ? ' dv-pager-dot--active' : ''}" data-dot-index="${i}" aria-hidden="true"></span>`
  ).join('');

  const dishesHtml = HERO_DISHES.map((dish, i) => {
    const angle = (activeAngleOffset() + i * (360 / HERO_DISHES.length)) % 360;
    const isActive = i === INITIAL_DISH_INDEX;
    return `
      <div
        class="dv-dish${isActive ? ' dv-dish--active' : ''}"
        data-dish-id="${dish.id}"
        data-dish-index="${i}"
        style="--dish-angle: ${angle}deg;"
        role="button"
        tabindex="0"
        aria-label="${dish.fullName}, ${BRAND_CONFIG.currency}${dish.price}"
      >
        ${
          isActive
            ? `
          <svg class="dv-dish__halo" viewBox="0 0 260 260" fill="none" aria-hidden="true">
            <defs>
              <radialGradient id="dvHaloSoft-${dish.id}" cx="50%" cy="50%" r="50%">
                <stop offset="68%" stop-color="${dish.haloAccent}" stop-opacity="0"/>
                <stop offset="81%" stop-color="${dish.haloAccent}" stop-opacity="0.34"/>
                <stop offset="93%" stop-color="${dish.haloAccent}" stop-opacity="0.16"/>
                <stop offset="100%" stop-color="${dish.haloAccent}" stop-opacity="0"/>
              </radialGradient>
            </defs>
            <circle cx="130" cy="130" r="126" fill="url(#dvHaloSoft-${dish.id})"/>
            <path d="M130 18 C192 16 244 68 242 132 C240 194 190 242 128 242 C66 241 18 190 20 128 C21 68 68 20 130 18Z" stroke="${dish.haloAccent}" stroke-width="14" stroke-dasharray="140 10 220 12 180 14 100 18" opacity="0.48" stroke-linecap="round"/>
            <path d="M130 28 C186 27 231 73 232 130 C233 186 186 232 130 232 C73 232 28 186 28 130 C28 73 73 28 130 28Z" stroke="${dish.haloAccent}" stroke-width="6" stroke-dasharray="80 8 150 10 95 14 160 12" opacity="0.72" stroke-linecap="round"/>
            <path d="M130 12 C196 12 248 64 248 130 C248 196 196 248 130 248 C64 248 12 196 12 130 C12 64 64 12 130 12Z" stroke="${dish.haloAccent}" stroke-width="2.5" stroke-dasharray="32 18 76 14 48 22 110 18" opacity="0.42" stroke-linecap="round"/>
            <circle cx="48" cy="54" r="2.6" fill="${dish.haloAccent}" opacity="0.62"/>
            <circle cx="214" cy="60" r="2.1" fill="${dish.haloAccent}" opacity="0.54"/>
            <circle cx="222" cy="192" r="3" fill="${dish.haloAccent}" opacity="0.58"/>
            <circle cx="44" cy="196" r="2.2" fill="${dish.haloAccent}" opacity="0.48"/>
            <circle cx="176" cy="24" r="1.8" fill="${dish.haloAccent}" opacity="0.55"/>
            <circle cx="88" cy="236" r="2.4" fill="${dish.haloAccent}" opacity="0.52"/>
          </svg>`
            : ''
        }
        <img
          class="dv-dish__plate"
          src="${dish.imageSm}"
          data-hi-res="${dish.imageLg}"
          alt="${dish.fullName}"
          width="512"
          height="512"
          loading="${i <= 2 || i === HERO_DISHES.length - 1 ? 'eager' : 'lazy'}"
          decoding="async"
          draggable="false"
        />
      </div>`;
  }).join('');

  section.innerHTML = `
    <div class="dv-hero__info" data-hero-info>
      <div class="dv-hero__eyebrow" data-hero-reveal>
        <span class="dv-hero__eyebrow-rule" aria-hidden="true"></span>
        <span class="dv-hero__eyebrow-glyph" aria-hidden="true">${BRAND_CONFIG.eyebrowGlyph}</span>
        <span class="dv-hero__eyebrow-text">${BRAND_CONFIG.name} · ${BRAND_CONFIG.tagline}</span>
      </div>

      <div class="dv-hero__meta" data-hero-reveal>
        <span class="dv-hero__index">${activeDish.indexLabel} <span class="dv-hero__index-muted">/ 0${HERO_DISHES.length}</span></span>
        <span class="dv-hero__meta-line" aria-hidden="true"></span>
        <span class="dv-hero__category">${activeDish.category}</span>
      </div>

      <h1 class="dv-hero__title" data-hero-reveal>
        <span class="dv-hero__title-line1">${activeDish.titleLine1}</span>
        <span class="dv-hero__title-line2">${activeDish.titleLine2}</span>
      </h1>

      <p class="dv-hero__desc" data-hero-reveal>${activeDish.description}</p>

      <div class="dv-hero__purchase" data-hero-reveal>
        <span
          class="dv-diet${activeDish.dietary === 'veg' ? ' dv-diet--veg' : ''}"
          title="${activeDish.dietary === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}"
          aria-label="${activeDish.dietary === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}"
        ></span>
        <span class="dv-hero__price">${BRAND_CONFIG.currency}${activeDish.price}</span>
        <button type="button" class="dv-hero__cta" data-hero-action="view-dish">
          <span>VIEW THE DISH</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      <div class="dv-hero__pager" data-hero-reveal>
        <button type="button" class="dv-pager-btn" data-hero-action="prev" aria-label="Previous dish">←</button>
        <div class="dv-pager-dots" role="tablist" aria-label="Signature dishes">${dotsHtml}</div>
        <button type="button" class="dv-pager-btn" data-hero-action="next" aria-label="Next dish">→</button>
      </div>

      <div class="dv-hero__hint" data-hero-reveal>
        <span class="dv-hero__hint-dot" aria-hidden="true"></span>
        <span>DRAG THE TABLE · TAP THE DISH TO SEE WHAT'S INSIDE</span>
      </div>
    </div>

    <div class="dv-table-stage" aria-label="Circular dining table displaying eight signature Indian dishes">
      <div class="dv-table-anchor">
        <div class="dv-table" data-hero-table>
          <svg class="dv-table__ring-svg" viewBox="0 0 1000 1000" aria-hidden="true">
            <defs>
              <path
                id="dvTableTextRing"
                d="M 500,500 m -212,0 a 212,212 0 1,1 424,0 a 212,212 0 1,1 -424,0"
              />
            </defs>
            <circle cx="500" cy="500" r="244" fill="none" stroke="rgba(90, 56, 36, 0.16)" stroke-width="1.2"/>
            <circle cx="500" cy="500" r="184" fill="none" stroke="rgba(90, 56, 36, 0.14)" stroke-width="1.2"/>
            <text
              fill="rgba(78, 48, 30, 0.34)"
              font-family="Archivo, Arial, sans-serif"
              font-size="22"
              font-weight="700"
              letter-spacing="7"
            >
              <textPath href="#dvTableTextRing" startOffset="0%">
                FIRE &amp; SMOKE · ${BRAND_CONFIG.name.toUpperCase()} · MODERN INDIAN KITCHEN ·
              </textPath>
            </text>
          </svg>
          <div class="dv-table__dishes">${dishesHtml}</div>
        </div>
      </div>
    </div>

    <div class="dv-open-pill" role="status" aria-live="polite">
      <span class="dv-open-pill__dot${opening.isOpen ? '' : ' dv-open-pill__dot--closed'}" aria-hidden="true"></span>
      <span>${opening.label}</span>
    </div>
  `;

  // Update polar dish angles cleanly on viewport class change (desktop <-> mobile)
  const dishNodes = [...section.querySelectorAll('.dv-dish')];
  function updateDishAngles() {
    const offset = activeAngleOffset();
    dishNodes.forEach((node, i) => {
      const angle = (offset + i * (360 / HERO_DISHES.length)) % 360;
      node.style.setProperty('--dish-angle', `${angle}deg`);
    });
  }

  // Progressive image upgrade: show 512px first, swap 1024px after decode completes
  let disposed = false;
  function upgradeHighResImages() {
    const imgs = section.querySelectorAll('.dv-dish__plate[data-hi-res]');
    imgs.forEach((img) => {
      const hiRes = img.dataset.hiRes;
      if (!hiRes) return;
      const loader = new Image();
      loader.decoding = 'async';
      loader.src = hiRes;
      const apply = () => {
        if (!disposed) {
          img.src = hiRes;
        }
      };
      if (typeof loader.decode === 'function') {
        loader.decode().then(apply).catch(() => {});
      } else {
        loader.onload = apply;
      }
    });
  }

  function handleClick(event) {
    const btn = event.target.closest('[data-hero-action]');
    if (btn) {
      const action = btn.dataset.heroAction;
      if (action === 'view-dish') {
        onToast('Dish focus & spice-ingredient reveal unlock in Phase 1B.');
      } else {
        onToast('Interactive rotating table controls unlock in Phase 1B.');
      }
      return;
    }

    const dishEl = event.target.closest('.dv-dish');
    if (dishEl) {
      onToast('Drag-to-rotate and dish focus animations unlock in Phase 1B.');
    }
  }

  function handleKeyDown(event) {
    if ((event.key === 'Enter' || event.key === ' ') && event.target.classList?.contains('dv-dish')) {
      event.preventDefault();
      onToast('Drag-to-rotate and dish focus animations unlock in Phase 1B.');
    }
  }

  section.addEventListener('click', handleClick);
  section.addEventListener('keydown', handleKeyDown);
  window.addEventListener('resize', updateDishAngles);

  // Persistent bottom ticker
  const ticker = document.createElement('div');
  ticker.className = 'dv-ticker';
  ticker.setAttribute('aria-hidden', 'true');
  const groupHtml = BRAND_CONFIG.tickerItems
    .map((text) => `<span class="dv-ticker__item">${text}</span><span class="dv-ticker__sep">✦</span>`)
    .join('');
  ticker.innerHTML = `
    <div class="dv-ticker__track">
      <div class="dv-ticker__group">${groupHtml}</div>
      <div class="dv-ticker__group">${groupHtml}</div>
    </div>
  `;

  function destroy() {
    disposed = true;
    section.removeEventListener('click', handleClick);
    section.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('resize', updateDishAngles);
    section.remove();
    ticker.remove();
  }

  return { section, ticker, upgradeHighResImages, destroy };
}
