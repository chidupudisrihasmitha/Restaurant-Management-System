import gsap from 'gsap';
import { BRAND_CONFIG } from '../../shared/brandConfig.js';
import { OFFER_SLIDES } from '../data/phase1fData.js';

function fmt(v) {
  return `${BRAND_CONFIG.currency}${v.toLocaleString('en-IN')}`;
}

/**
 * Phase 1F Section C: Cinematic Offers Slider.
 * - 4 mathematically verified demonstration bundles synced to centralized menuPrices.js
 * - Reuses existing approved overhead dish cutouts + extracted spice sprites
 * - Interruptible transitions, keyboard nav, dots, arrows, mobile swipe, pause/play autoplay
 */
export function createOffersSliderSection({ onExploreMenu }) {
  const section = document.createElement('section');
  section.id = 'offers';
  section.className = 'dv-offers';
  section.setAttribute('aria-label', 'Featured dining offers preview');

  const first = OFFER_SLIDES[0];
  const dotsHtml = OFFER_SLIDES.map(
    (s, i) => `<button type="button" class="dv-offers__dot${i === 0 ? ' dv-offers__dot--active' : ''}" data-offer-dot="${i}" aria-label="View offer ${i + 1}: ${s.titleLine1} ${s.titleLine2}"></button>`
  ).join('');

  section.innerHTML = `
    <div class="dv-offers__shell">
      <button type="button" class="dv-offers__arrow dv-offers__arrow--prev" data-offer-nav="-1" aria-label="Previous offer">‹</button>
      <div class="dv-offers__card" data-offer-card>
        <div class="dv-offers__copy" data-offer-copy>
          <span class="dv-offers__brand">${BRAND_CONFIG.name} · PREVIEW OFFERS</span>
          <span class="dv-offers__eyebrow" data-o-eyebrow>${first.eyebrow}</span>
          <h2 class="dv-offers__title">
            <span style="color:#fff" data-o-t1>${first.titleLine1}</span>
            <span data-o-t2>${first.titleLine2}</span>
          </h2>
          <span class="dv-offers__ribbon" data-o-ribbon>${first.ribbonTag}</span>
          <p class="dv-offers__bundle" data-o-bundle>${first.bundleText}</p>
          <div class="dv-offers__pricing">
            <span class="dv-offers__old" data-o-old>${fmt(first.originalTotal)}</span>
            <span class="dv-offers__price" data-o-price>${fmt(first.offerPrice)}</span>
          </div>
          <button type="button" class="dv-offers__cta" data-offer-cta>${first.ctaLabel}</button>
        </div>

        <div class="dv-offers__visual">
          <div class="dv-offers__orbit" aria-hidden="true"></div>
          <img class="dv-offers__plate" data-o-plate src="${first.dishImg}" alt="${first.dishAlt}" loading="lazy" decoding="async" />
          <img class="dv-offers__sprite dv-offers__sprite--0" data-o-s0 src="${first.sprites[0]}" alt="" loading="lazy" decoding="async" />
          <img class="dv-offers__sprite dv-offers__sprite--1" data-o-s1 src="${first.sprites[1]}" alt="" loading="lazy" decoding="async" />
          <img class="dv-offers__sprite dv-offers__sprite--2" data-o-s2 src="${first.sprites[2]}" alt="" loading="lazy" decoding="async" />
          <div class="dv-offers__badge" data-o-badge>
            <span class="dv-offers__badge-top">SAVE UP TO</span>
            <span class="dv-offers__badge-pct" data-o-pct>${first.pct}%</span>
            <span class="dv-offers__badge-save" data-o-save>Save ${fmt(first.savings)}</span>
          </div>
        </div>
      </div>
      <button type="button" class="dv-offers__arrow dv-offers__arrow--next" data-offer-nav="1" aria-label="Next offer">›</button>

      <div class="dv-offers__controls">
        <div class="dv-offers__dots">${dotsHtml}</div>
        <button type="button" class="dv-mini-toggle" data-offer-autoplay aria-pressed="false">Pause</button>
      </div>
    </div>
  `;

  const copyEl = section.querySelector('[data-offer-copy]');
  const plateEl = section.querySelector('[data-o-plate]');
  const badgeEl = section.querySelector('[data-o-badge]');
  const sEls = [0, 1, 2].map((i) => section.querySelector(`[data-o-s${i}]`));
  const dots = [...section.querySelectorAll('[data-offer-dot]')];
  const autoBtn = section.querySelector('[data-offer-autoplay]');

  const fields = {
    eyebrow: section.querySelector('[data-o-eyebrow]'),
    t1: section.querySelector('[data-o-t1]'),
    t2: section.querySelector('[data-o-t2]'),
    ribbon: section.querySelector('[data-o-ribbon]'),
    bundle: section.querySelector('[data-o-bundle]'),
    old: section.querySelector('[data-o-old]'),
    price: section.querySelector('[data-o-price]'),
    pct: section.querySelector('[data-o-pct]'),
    save: section.querySelector('[data-o-save]'),
  };

  let activeIdx = 0;
  let userPaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hovered = false;
  let isVisible = false;
  let timer = null;
  let activeTl = null;

  function updateUI(idx) {
    const s = OFFER_SLIDES[idx];
    fields.eyebrow.textContent = s.eyebrow;
    fields.t1.textContent = s.titleLine1;
    fields.t2.textContent = s.titleLine2;
    fields.ribbon.textContent = s.ribbonTag;
    fields.bundle.textContent = s.bundleText;
    fields.old.textContent = fmt(s.originalTotal);
    fields.price.textContent = fmt(s.offerPrice);
    fields.pct.textContent = `${s.pct}%`;
    fields.save.textContent = `Save ${fmt(s.savings)}`;
    plateEl.src = s.dishImg;
    plateEl.alt = s.dishAlt;
    sEls.forEach((img, i) => {
      img.src = s.sprites[i];
    });
    dots.forEach((d, i) => d.classList.toggle('dv-offers__dot--active', i === idx));
  }

  function goTo(nextIdx) {
    const target = ((nextIdx % OFFER_SLIDES.length) + OFFER_SLIDES.length) % OFFER_SLIDES.length;
    if (target === activeIdx) return;
    activeIdx = target;
    if (activeTl) activeTl.kill();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      updateUI(target);
      return;
    }
    activeTl = gsap.timeline();
    activeTl
      .to([copyEl, plateEl, badgeEl], { opacity: 0, y: 10, duration: 0.16, ease: 'power2.in' })
      .add(() => updateUI(target))
      .fromTo(copyEl, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.34, ease: 'power3.out' })
      .fromTo(plateEl, { opacity: 0, scale: 0.88, rotation: -12 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.44, ease: 'back.out(1.2)' }, '<')
      .fromTo(badgeEl, { opacity: 0, scale: 0.72, rotation: -6 }, { opacity: 1, scale: 1, rotation: 8, duration: 0.38, ease: 'back.out(1.5)' }, '<0.05');
  }

  function resetAuto() {
    if (timer) window.clearInterval(timer);
    timer = null;
    if (!userPaused && !hovered && isVisible && !document.hidden) {
      timer = window.setInterval(() => goTo(activeIdx + 1), 6200);
    }
  }

  if (userPaused && autoBtn) {
    autoBtn.textContent = 'Play';
    autoBtn.setAttribute('aria-pressed', 'true');
  }

  const io = new IntersectionObserver(
    (entries) => {
      isVisible = Boolean(entries[0]?.isIntersecting);
      resetAuto();
    },
    { threshold: 0.2 }
  );
  io.observe(section);

  function onClick(e) {
    const dot = e.target.closest('[data-offer-dot]');
    if (dot) {
      goTo(Number(dot.getAttribute('data-offer-dot')));
      resetAuto();
      return;
    }
    const nav = e.target.closest('[data-offer-nav]');
    if (nav) {
      goTo(activeIdx + Number(nav.getAttribute('data-offer-nav')));
      resetAuto();
      return;
    }
    if (e.target.closest('[data-offer-autoplay]')) {
      userPaused = !userPaused;
      autoBtn.textContent = userPaused ? 'Play' : 'Pause';
      autoBtn.setAttribute('aria-pressed', String(userPaused));
      resetAuto();
      return;
    }
    if (e.target.closest('[data-offer-cta]')) {
      if (onExploreMenu) onExploreMenu();
    }
  }

  function onEnter() {
    hovered = true;
    resetAuto();
  }
  function onLeave() {
    hovered = false;
    resetAuto();
  }
  function onVis() {
    resetAuto();
  }

  // Mobile swipe
  let startX = null;
  function onTouchStart(e) { startX = e.touches[0]?.clientX ?? null; }
  function onTouchEnd(e) {
    if (startX === null) return;
    const dx = (e.changedTouches[0]?.clientX ?? startX) - startX;
    startX = null;
    if (Math.abs(dx) > 48) {
      goTo(activeIdx + (dx < 0 ? 1 : -1));
      resetAuto();
    }
  }

  section.addEventListener('click', onClick);
  section.addEventListener('pointerenter', onEnter);
  section.addEventListener('pointerleave', onLeave);
  section.addEventListener('touchstart', onTouchStart, { passive: true });
  section.addEventListener('touchend', onTouchEnd, { passive: true });
  document.addEventListener('visibilitychange', onVis);

  function destroy() {
    io.disconnect();
    if (timer) window.clearInterval(timer);
    if (activeTl) activeTl.kill();
    section.removeEventListener('click', onClick);
    section.removeEventListener('pointerenter', onEnter);
    section.removeEventListener('pointerleave', onLeave);
    section.removeEventListener('touchstart', onTouchStart);
    section.removeEventListener('touchend', onTouchEnd);
    document.removeEventListener('visibilitychange', onVis);
  }

  return {
    section,
    goTo,
    getActiveIndex: () => activeIdx,
    getSlideCount: () => OFFER_SLIDES.length,
    destroy,
  };
}
