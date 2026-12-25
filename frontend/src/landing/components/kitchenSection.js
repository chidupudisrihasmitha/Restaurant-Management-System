import { BRAND_CONFIG } from '../../shared/brandConfig.js';
import { CATEGORY_STRIP_ITEMS, KITCHEN_BANNER, SIGNATURE_COMBOS } from '../data/kitchenData.js';
import { setupKitchenEntrance } from '../animations/kitchenMotion.js';

function formatINR(val) {
  return `${BRAND_CONFIG.currency}${val.toLocaleString('en-IN')}`;
}

/**
 * Builds Phase 1D Sections A, B & C:
 * - Section A: Mini Category Icon Strip ("CHOOSE BY craving")
 * - Section B: The Cinematic Kitchen video banner (lazy-loaded, poster fallback, accessible toggle)
 * - Section C: Four overlapping Signature Combo cards
 */
export function createKitchenSections({ onSelectCategory, onNavigateMenu, onToast }) {
  // ---------- SECTION A: MINI CATEGORY ICON STRIP ----------
  const cravingSection = document.createElement('section');
  cravingSection.id = 'craving-strip';
  cravingSection.className = 'dv-craving';
  cravingSection.setAttribute('aria-label', 'Browse menu categories by craving');

  const railHtml = CATEGORY_STRIP_ITEMS.map(
    (item) => `
      <button
        type="button"
        class="dv-craving__item"
        data-craving-tab="${item.tabId}"
        data-craving-id="${item.id}"
      >
        <img
          class="dv-craving__thumb"
          src="${item.image}"
          alt="${item.label}"
          loading="lazy"
          decoding="async"
          width="96"
          height="96"
        />
        <span class="dv-craving__label">${item.label}</span>
      </button>`
  ).join('');

  cravingSection.innerHTML = `
    <div class="dv-craving__inner">
      <div class="dv-craving__heading">
        <span class="dv-craving__eyebrow">CHOOSE BY</span>
        <span class="dv-craving__word">craving</span>
      </div>
      <div class="dv-craving__rail">${railHtml}</div>
    </div>
  `;

  // ---------- SECTIONS B & C: KITCHEN BANNER + 4 COMBO CARDS ----------
  const kitchenSection = document.createElement('section');
  kitchenSection.id = 'kitchen';
  kitchenSection.className = 'dv-kitchen';
  kitchenSection.setAttribute('aria-label', 'The Kitchen and signature combos');

  const isNarrow = window.matchMedia('(max-width: 780px)').matches;
  const posterUrl = isNarrow ? KITCHEN_BANNER.posterSm : KITCHEN_BANNER.posterLg;

  const combosHtml = SIGNATURE_COMBOS.map((c) => {
    const savings = Math.max(0, c.oldPrice - c.price);
    return `
      <button
        type="button"
        class="dv-combo"
        data-combo-id="${c.id}"
        data-combo-tab="${c.targetTab}"
        aria-label="${c.title}, ${formatINR(c.price)} provisional price"
      >
        <div class="dv-combo__media">
          <img
            class="dv-combo__img"
            src="${c.image}"
            alt="${c.alt}"
            loading="lazy"
            decoding="async"
            width="960"
            height="720"
            style="object-position: ${c.objectPosition};"
          />
          <span class="dv-combo__badge">${c.badge}</span>
          <div class="dv-combo__meta-bottom">
            <span class="dv-combo__tag">${c.tag}</span>
            <span class="dv-combo__rating">
              <span class="dv-combo__star" aria-hidden="true">★</span>
              <span>${c.rating}</span>
              <span class="dv-combo__count">| ${c.reviews}</span>
            </span>
          </div>
        </div>
        <div class="dv-combo__body">
          <h3 class="dv-combo__title">${c.title}</h3>
          <p class="dv-combo__desc">${c.description}</p>
          <div class="dv-combo__footer">
            <div class="dv-combo__prices">
              <span class="dv-combo__old">${formatINR(c.oldPrice)}</span>
              <span class="dv-combo__price">${formatINR(c.price)}</span>
            </div>
            <span class="dv-combo__save">Save ${formatINR(savings)}</span>
          </div>
        </div>
      </button>`;
  }).join('');

  kitchenSection.innerHTML = `
    <div class="dv-kitchen__shell">
      <div class="dv-kitchen__banner">
        <div class="dv-kitchen__media">
          <img
            class="dv-kitchen__poster"
            src="${posterUrl}"
            alt="Chef tossing a blazing iron kadhai over golden flames in our kitchen"
            loading="lazy"
            decoding="async"
            width="1600"
            height="900"
          />
          <video
            class="dv-kitchen__video"
            data-src="${KITCHEN_BANNER.videoSrc}"
            poster="${posterUrl}"
            muted
            loop
            playsinline
            preload="none"
            aria-hidden="true"
          ></video>
        </div>
        <div class="dv-kitchen__scrim" aria-hidden="true"></div>
        <button
          type="button"
          class="dv-kitchen__toggle"
          data-kitchen-action="toggle-video"
          aria-label="Pause kitchen video"
          aria-pressed="false"
        >❚❚</button>
        <div class="dv-kitchen__content">
          <span class="dv-kitchen__eyebrow">${KITCHEN_BANNER.eyebrow}</span>
          <h2 class="dv-kitchen__headline">
            <span class="dv-kitchen__headline-line"><span class="dv-kitchen__headline-inner">${KITCHEN_BANNER.headlineTop}</span></span>
            <span class="dv-kitchen__headline-line"><span class="dv-kitchen__headline-inner"><span class="dv-kitchen__accent">${KITCHEN_BANNER.headlineHighlight}</span> ${KITCHEN_BANNER.headlineTail}</span></span>
          </h2>
          <p class="dv-kitchen__desc">${KITCHEN_BANNER.description}</p>
          <div class="dv-kitchen__cta-row">
            <button type="button" class="dv-kitchen__cta" data-kitchen-action="see-menu">
              <span>${KITCHEN_BANNER.ctaLabel}</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
          <div class="dv-kitchen__caption">
            <span class="dv-kitchen__caption-num">${KITCHEN_BANNER.captionIndex}</span>
            <span>/ ${KITCHEN_BANNER.captionText}</span>
          </div>
        </div>
      </div>

      <div class="dv-combos" aria-label="Signature combo offers">${combosHtml}</div>
      <div class="dv-combos__hint" aria-hidden="true">Swipe to explore all 4 combos →</div>
    </div>
  `;

  // ---------- LAZY VIDEO LIFECYCLE ----------
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const videoEl = kitchenSection.querySelector('.dv-kitchen__video');
  const toggleBtn = kitchenSection.querySelector('[data-kitchen-action="toggle-video"]');
  let videoLoaded = false;
  let userPaused = prefersReduced;
  let isVisible = false;

  function updateToggleUI() {
    if (!toggleBtn) return;
    toggleBtn.textContent = userPaused ? '▶' : '❚❚';
    toggleBtn.setAttribute('aria-label', userPaused ? 'Play kitchen video' : 'Pause kitchen video');
    toggleBtn.setAttribute('aria-pressed', String(userPaused));
  }
  updateToggleUI();

  function loadVideoIfNeeded() {
    if (videoLoaded || prefersReduced || !videoEl) return;
    const src = videoEl.getAttribute('data-src');
    if (!src) return;
    videoEl.src = src;
    videoEl.load();
    videoLoaded = true;
    videoEl.addEventListener(
      'canplay',
      () => {
        videoEl.classList.add('dv-kitchen__video--ready');
        if (isVisible && !userPaused && !document.hidden) {
          videoEl.play().catch(() => {});
        }
      },
      { once: true }
    );
  }

  function syncPlayback() {
    if (!videoEl || !videoLoaded) return;
    if (isVisible && !userPaused && !document.hidden) {
      videoEl.play().catch(() => {});
    } else {
      videoEl.pause();
    }
  }

  const loadObserver = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        loadVideoIfNeeded();
        loadObserver.disconnect();
      }
    },
    { rootMargin: '600px 0px' }
  );
  loadObserver.observe(kitchenSection);

  const playObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      isVisible = Boolean(entry && entry.intersectionRatio >= 0.15);
      syncPlayback();
    },
    { threshold: [0, 0.15, 0.5] }
  );
  playObserver.observe(kitchenSection);

  function onVisibilityChange() {
    syncPlayback();
  }
  document.addEventListener('visibilitychange', onVisibilityChange);

  // ---------- INTERACTIONS ----------
  function onCravingClick(e) {
    const btn = e.target.closest('[data-craving-tab]');
    if (!btn) return;
    const tabId = btn.getAttribute('data-craving-tab');
    const label = btn.querySelector('.dv-craving__label')?.textContent || 'menu';
    if (onSelectCategory) onSelectCategory(tabId);
    if (onToast) onToast(`Showing ${label} inside Set Your Own Table`);
  }
  cravingSection.addEventListener('click', onCravingClick);

  function onKitchenClick(e) {
    const actionBtn = e.target.closest('[data-kitchen-action]');
    if (actionBtn) {
      const action = actionBtn.getAttribute('data-kitchen-action');
      if (action === 'see-menu') {
        if (onNavigateMenu) onNavigateMenu();
      } else if (action === 'toggle-video') {
        userPaused = !userPaused;
        updateToggleUI();
        if (!userPaused && !videoLoaded) {
          // Explicit user request overrides reduced-motion lazy guard
          const src = videoEl.getAttribute('data-src');
          if (src) {
            videoEl.src = src;
            videoEl.load();
            videoLoaded = true;
            videoEl.addEventListener(
              'canplay',
              () => {
                videoEl.classList.add('dv-kitchen__video--ready');
                videoEl.play().catch(() => {});
              },
              { once: true }
            );
          }
        } else {
          syncPlayback();
        }
      }
      return;
    }

    const comboBtn = e.target.closest('[data-combo-id]');
    if (comboBtn) {
      const id = comboBtn.getAttribute('data-combo-id');
      const combo = SIGNATURE_COMBOS.find((c) => c.id === id);
      if (combo && onToast) {
        onToast(`${combo.title} — ${formatINR(combo.price)} (provisional preview; ordering opens in a later phase)`);
      }
    }
  }
  kitchenSection.addEventListener('click', onKitchenClick);

  const cleanupEntrance = setupKitchenEntrance(cravingSection, kitchenSection);

  function destroy() {
    cleanupEntrance();
    loadObserver.disconnect();
    playObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    cravingSection.removeEventListener('click', onCravingClick);
    kitchenSection.removeEventListener('click', onKitchenClick);
    if (videoEl) {
      videoEl.pause();
      videoEl.removeAttribute('src');
    }
  }

  return {
    cravingSection,
    kitchenSection,
    getVideoState: () => ({
      loaded: videoLoaded,
      paused: videoEl ? videoEl.paused : true,
      userPaused,
      ready: videoEl ? videoEl.classList.contains('dv-kitchen__video--ready') : false,
    }),
    toggleVideo: () => toggleBtn?.click(),
    destroy,
  };
}
