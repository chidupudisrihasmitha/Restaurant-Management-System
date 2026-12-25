import { BRAND_CONFIG, getOpeningStatus } from '../../shared/brandConfig.js';
import { HERO_ASSETS, HERO_DISHES, INITIAL_DISH_INDEX } from '../data/heroDishes.js';

/**
 * Hero Rotating Table composition (Phase 1A.1 — reference-fitted geometry).
 * Active dish angle on desktop = 216.7deg (circle-fit from 01-hero-rotating-table.png).
 * Mobile/tablet uses 270deg (12 o'clock facing the headline block above).
 * Full drag, rotation, dish-focus, and flying ingredient bursts remain in Phase 1B.
 */
export function createHeroSection({ onToast }) {
  const activeDish = HERO_DISHES[INITIAL_DISH_INDEX];
  const opening = getOpeningStatus();
  const isCompactViewport = () => window.matchMedia('(max-width: 980px)').matches;
  const activeAngleOffset = () => (isCompactViewport() ? 270 : 216.7);

  const section = document.createElement('section');
  section.id = 'home';
  section.className = 'dv-hero';
  section.setAttribute('aria-label', `${BRAND_CONFIG.name} signature dishes showcase`);

  const dotsHtml = HERO_DISHES.map(
    (_, i) =>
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
            ? `<img class="dv-dish__halo-img" src="${HERO_ASSETS.brushHalo}" alt="" aria-hidden="true" width="800" height="800" decoding="async" draggable="false" />`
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
      <div class="dv-table-anchor" data-hero-table-anchor>
        <div class="dv-table" data-hero-table>
          <svg class="dv-table__ring-svg" viewBox="0 0 1000 1000" aria-hidden="true">
            <defs>
              <path
                id="dvTableTextRing"
                d="M 500,500 m -176,0 a 176,176 0 1,1 352,0 a 176,176 0 1,1 -352,0"
              />
            </defs>
            <circle cx="500" cy="500" r="218" fill="none" stroke="rgba(96, 62, 38, 0.16)" stroke-width="1.4"/>
            <circle cx="500" cy="500" r="154" fill="none" stroke="rgba(96, 62, 38, 0.14)" stroke-width="1.4"/>
            <text
              fill="rgba(92, 58, 36, 0.34)"
              font-family="Anton, Archivo, Arial, sans-serif"
              font-size="38"
              letter-spacing="4"
            >
              <textPath href="#dvTableTextRing" startOffset="8%">
                FIRE &amp; SMOKE · ${BRAND_CONFIG.name.toUpperCase()} · MODERN INDIAN ·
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

  const dishNodes = [...section.querySelectorAll('.dv-dish')];
  function updateDishAngles() {
    const offset = activeAngleOffset();
    dishNodes.forEach((node, i) => {
      const angle = (offset + i * (360 / HERO_DISHES.length)) % 360;
      node.style.setProperty('--dish-angle', `${angle}deg`);
    });
  }

  let disposed = false;
  let upgradedCount = 0;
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
          img.dataset.upgraded = 'true';
          upgradedCount += 1;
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

  return {
    section,
    ticker,
    upgradeHighResImages,
    getUpgradedCount: () => upgradedCount,
    destroy,
  };
}
