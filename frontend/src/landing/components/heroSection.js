import { BRAND_CONFIG, getOpeningStatus } from '../../shared/brandConfig.js';
import { HERO_ASSETS, HERO_DISHES, INITIAL_DISH_INDEX } from '../data/heroDishes.js';

/**
 * Builds the Hero Rotating Table DOM once (zero DOM reconstruction during interaction).
 * Phase 1B.1:
 *  - Two GPU crossfade background layers (eliminates CSS-var gradient repaints)
 *  - Clean organic spice layer with sleek horizontal pill tags (no spider-web lines)
 */
export function createHeroSection() {
  const activeDish = HERO_DISHES[INITIAL_DISH_INDEX];
  const opening = getOpeningStatus();
  const isCompactViewport = () => window.matchMedia('(max-width: 980px)').matches;
  const activeAngleOffset = () => (isCompactViewport() ? 270 : 216.7);

  const section = document.createElement('section');
  section.id = 'home';
  section.className = 'dv-hero';
  section.setAttribute('aria-label', `${BRAND_CONFIG.name} signature dishes showcase`);

  const dotsHtml = HERO_DISHES.map(
    (dish, i) =>
      `<button
        type="button"
        class="dv-pager-dot${i === INITIAL_DISH_INDEX ? ' dv-pager-dot--active' : ''}"
        data-dot-index="${i}"
        role="tab"
        aria-selected="${i === INITIAL_DISH_INDEX}"
        aria-label="Show ${dish.fullName}"
      ></button>`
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
        tabindex="${isActive ? 0 : -1}"
        aria-label="${dish.fullName}, ${BRAND_CONFIG.currency}${dish.price}"
      >
        <div class="dv-dish__upright" data-upright>
          <img
            class="dv-dish__halo-img"
            src="${HERO_ASSETS.brushHalo}"
            alt=""
            aria-hidden="true"
            width="800"
            height="800"
            decoding="async"
            draggable="false"
            style="filter: ${dish.haloFilter};"
          />
          <img
            class="dv-dish__plate"
            src="${dish.imageSm}"
            data-hi-res="${dish.imageLg}"
            alt="${dish.fullName}"
            width="512"
            height="512"
            loading="eager"
            decoding="async"
            draggable="false"
          />
        </div>
      </div>`;
  }).join('');

  const ingSlotsHtml = Array.from(
    { length: 6 },
    (_, i) => `
      <div class="dv-ing-item" data-ing-slot="${i}" aria-hidden="true">
        <img class="dv-ing-item__img" src="" alt="" width="160" height="160" decoding="async" draggable="false" />
        <span class="dv-ing-item__label"></span>
      </div>`
  ).join('');

  const makeBgGradient = (d) =>
    `radial-gradient(ellipse 46% 52% at 32% 31%, ${d.bgGlow} 0%, rgba(112, 47, 20, 0.58) 48%, rgba(75, 27, 9, 0) 100%), radial-gradient(circle at 12% 16%, ${d.bgTop} 0%, ${d.bgMid} 40%, ${d.bgDeep} 100%)`;

  section.innerHTML = `
    <div class="dv-hero__bg" data-bg-a style="background: ${makeBgGradient(activeDish)}; opacity: 1;"></div>
    <div class="dv-hero__bg" data-bg-b style="opacity: 0;"></div>
    <div class="dv-focus-scrim" data-focus-scrim aria-hidden="true"></div>

    <div class="dv-hero__info" data-hero-info>
      <div class="dv-hero__eyebrow" data-hero-reveal>
        <span class="dv-hero__eyebrow-rule" aria-hidden="true"></span>
        <span class="dv-hero__eyebrow-glyph" aria-hidden="true">${BRAND_CONFIG.eyebrowGlyph}</span>
        <span class="dv-hero__eyebrow-text">${BRAND_CONFIG.name} · ${BRAND_CONFIG.tagline}</span>
      </div>

      <div class="dv-hero__meta" data-hero-reveal>
        <span class="dv-mask"><span class="dv-mask-inner" data-field="index">${activeDish.indexLabel} <span class="dv-hero__index-muted">/ 0${HERO_DISHES.length}</span></span></span>
        <span class="dv-hero__meta-line" aria-hidden="true"></span>
        <span class="dv-mask"><span class="dv-mask-inner dv-hero__category" data-field="category">${activeDish.category}</span></span>
      </div>

      <h1 class="dv-hero__title" data-hero-reveal>
        <span class="dv-mask"><span class="dv-mask-inner dv-hero__title-line1" data-field="title1">${activeDish.titleLine1}</span></span>
        <span class="dv-mask"><span class="dv-mask-inner dv-hero__title-line2" data-field="title2">${activeDish.titleLine2}</span></span>
      </h1>

      <p class="dv-hero__desc" data-hero-reveal>
        <span class="dv-mask"><span class="dv-mask-inner" data-field="desc">${activeDish.description}</span></span>
      </p>

      <div class="dv-hero__notes" data-field="notes">${activeDish.notes}</div>

      <div class="dv-hero__purchase" data-hero-reveal>
        <span
          class="dv-diet${activeDish.dietary === 'veg' ? ' dv-diet--veg' : ''}"
          data-field="diet"
          title="${activeDish.dietary === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}"
          aria-label="${activeDish.dietary === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}"
        ></span>
        <span class="dv-mask"><span class="dv-mask-inner dv-hero__price" data-field="price">${BRAND_CONFIG.currency}${activeDish.price}</span></span>
        <button type="button" class="dv-hero__cta" data-hero-action="view-dish" aria-expanded="false">
          <span data-field="ctaLabel">VIEW THE DISH</span>
          <span aria-hidden="true" data-field="ctaArrow">→</span>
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

    <div class="dv-table-stage" aria-label="Interactive circular dining table displaying eight signature Indian dishes">
      <div class="dv-table-anchor" data-hero-table-anchor>
        <div class="dv-table" data-hero-table>
          <svg class="dv-table__ring-svg" viewBox="0 0 1000 1000" aria-hidden="true">
            <defs>
              <path
                id="dvTableTextRing"
                d="M 500,500 m -176,0 a 176,176 0 1,1 352,0 a 176,176 0 1,1 -352,0"
              />
            </defs>
            <circle cx="500" cy="500" r="218" fill="none" stroke="rgba(96, 62, 38, 0.13)" stroke-width="1.2"/>
            <circle cx="500" cy="500" r="154" fill="none" stroke="rgba(96, 62, 38, 0.11)" stroke-width="1.2"/>
            <text
              fill="rgba(92, 58, 36, 0.24)"
              font-family="Anton, Archivo, Arial, sans-serif"
              font-size="36"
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

    <div class="dv-focus-stage" data-focus-stage aria-hidden="true">
      <div class="dv-focus-ingredients" data-focus-ingredients>${ingSlotsHtml}</div>
      <div class="dv-focus-plate-wrap" data-focus-plate-wrap>
        <img class="dv-focus-halo" data-focus-halo src="${HERO_ASSETS.brushHalo}" alt="" width="800" height="800" decoding="async" draggable="false" />
        <img class="dv-focus-plate" data-focus-plate src="${activeDish.imageLg}" alt="${activeDish.fullName}" width="1024" height="1024" decoding="async" draggable="false" />
      </div>
    </div>

    <button type="button" class="dv-focus-close" data-hero-action="close-focus" aria-label="Close dish view">
      <span aria-hidden="true">←</span>
      <span>BACK TO TABLE</span>
    </button>

    <div class="dv-open-pill" role="status" aria-live="polite">
      <span class="dv-open-pill__dot${opening.isOpen ? '' : ' dv-open-pill__dot--closed'}" aria-hidden="true"></span>
      <span>${opening.label}</span>
    </div>
  `;

  const dishNodes = [...section.querySelectorAll('.dv-dish')];
  const uprightNodes = [...section.querySelectorAll('[data-upright]')];
  const dotNodes = [...section.querySelectorAll('.dv-pager-dot')];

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

  const refs = {
    section,
    ticker,
    bgA: section.querySelector('[data-bg-a]'),
    bgB: section.querySelector('[data-bg-b]'),
    makeBgGradient,
    scrim: section.querySelector('[data-focus-scrim]'),
    tableAnchor: section.querySelector('[data-hero-table-anchor]'),
    table: section.querySelector('[data-hero-table]'),
    dishNodes,
    uprightNodes,
    dotNodes,
    ctaBtn: section.querySelector('[data-hero-action="view-dish"]'),
    focusStage: section.querySelector('[data-focus-stage]'),
    focusPlateWrap: section.querySelector('[data-focus-plate-wrap]'),
    focusPlate: section.querySelector('[data-focus-plate]'),
    focusHalo: section.querySelector('[data-focus-halo]'),
    ingSlots: [...section.querySelectorAll('[data-ing-slot]')],
    fields: {
      index: section.querySelector('[data-field="index"]'),
      category: section.querySelector('[data-field="category"]'),
      title1: section.querySelector('[data-field="title1"]'),
      title2: section.querySelector('[data-field="title2"]'),
      desc: section.querySelector('[data-field="desc"]'),
      notes: section.querySelector('[data-field="notes"]'),
      diet: section.querySelector('[data-field="diet"]'),
      price: section.querySelector('[data-field="price"]'),
      ctaLabel: section.querySelector('[data-field="ctaLabel"]'),
      ctaArrow: section.querySelector('[data-field="ctaArrow"]'),
    },
  };

  function destroy() {
    disposed = true;
    section.remove();
    ticker.remove();
  }

  return {
    section,
    ticker,
    refs,
    updateDishAngles,
    upgradeHighResImages,
    getUpgradedCount: () => upgradedCount,
    destroy,
  };
}
