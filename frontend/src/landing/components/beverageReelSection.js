import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BRAND_CONFIG } from '../../shared/brandConfig.js';
import { BEVERAGES, REEL_HEADLINE_PREFIXES } from '../data/phase1fData.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Phase 1F Section A: Cinematic 3D Beverage Theatre.
 * - Desktop: gsap.matchMedia() pinned vertical-to-horizontal scroll with velocity banking,
 *   active depth focus, cycling headline prefix, ambient color aura, and 01/08..08/08 pill.
 * - Mobile (<780px): Native horizontal swipe & snap scroll (zero vertical pin lock!).
 */
export function createBeverageReelSection() {
  const section = document.createElement('section');
  section.id = 'beverages';
  section.className = 'dv-reel';
  section.setAttribute('aria-label', 'Signature non-alcoholic beverages reel');

  const cardsHtml = BEVERAGES.map(
    (b, i) => `
      <article
        class="dv-drink-card${i === 0 ? ' dv-drink-card--active' : ''}"
        data-drink-index="${i}"
        data-drink-id="${b.id}"
        style="transform: rotate(${b.tilt}deg);"
      >
        <span class="dv-drink-card__index" aria-hidden="true">${b.index}</span>
        <div class="dv-drink-card__tilt" data-drink-tilt>
          <img
            class="dv-drink-card__img"
            src="${b.image}"
            srcset="${b.imageSm} 540w, ${b.image} 900w"
            sizes="(max-width: 780px) 74vw, 22vw"
            alt="${b.alt}"
            loading="lazy"
            decoding="async"
            width="900"
            height="1200"
          />
          <div class="dv-drink-card__scrim" aria-hidden="true"></div>
          <div class="dv-drink-card__sheen" aria-hidden="true"></div>
          <div class="dv-drink-card__info">
            <h3 class="dv-drink-card__name">${b.name}</h3>
            <div class="dv-drink-card__meta">
              <span class="dv-drink-card__note">${b.note}</span>
              <span class="dv-drink-card__price">${BRAND_CONFIG.currency}${b.price}</span>
            </div>
          </div>
        </div>
      </article>`
  ).join('');

  const aurasHtml = BEVERAGES.map(
    (b, i) => `<div class="dv-reel__aura" data-aura-idx="${i}" style="background:radial-gradient(circle at 50% 56%, ${b.aura} 0%, transparent 62%);opacity:${i === 0 ? 1 : 0};" aria-hidden="true"></div>`
  ).join('');

  section.innerHTML = `
    ${aurasHtml}
    <div class="dv-reel__pin" data-reel-pin>
      <div class="dv-reel__headline-wrap">
        <span class="dv-reel__eyebrow">ZERO-PROOF BAR · SIGNATURE COOLERS</span>
        <h2 class="dv-reel__headline">
          <span class="dv-reel__prefix" data-reel-prefix>${REEL_HEADLINE_PREFIXES[0]}</span>
          <span class="dv-reel__suffix"> DELICIOUS.</span>
        </h2>
      </div>

      <div class="dv-reel__viewport" data-reel-viewport>
        <div class="dv-reel__track" data-reel-track>${cardsHtml}</div>
      </div>

      <div class="dv-reel__progress-wrap">
        <div class="dv-reel__progress-pill">
          <span>SCROLL →</span>
          <span class="dv-reel__bar"><span class="dv-reel__bar-fill" data-reel-bar></span></span>
          <span data-reel-count>01 / 08</span>
        </div>
      </div>
    </div>
  `;

  const pinEl = section.querySelector('[data-reel-pin]');
  const viewportEl = section.querySelector('[data-reel-viewport]');
  const trackEl = section.querySelector('[data-reel-track]');
  const barEl = section.querySelector('[data-reel-bar]');
  const countEl = section.querySelector('[data-reel-count]');
  const prefixEl = section.querySelector('[data-reel-prefix]');
  const auraLayers = [...section.querySelectorAll('[data-aura-idx]')];
  const cardEls = [...section.querySelectorAll('.dv-drink-card')];

  let activeIndex = 0;
  let prefixIdx = 0;
  let scrollTrigger = null;

  function applyActive(idx, progress) {
    const clamped = Math.max(0, Math.min(BEVERAGES.length - 1, idx));
    if (barEl) {
      barEl.style.transform = `scaleX(${Math.max(0.125, Math.min(1, progress)).toFixed(3)})`;
    }
    if (clamped !== activeIndex) {
      activeIndex = clamped;
      cardEls.forEach((c, i) => {
        c.classList.toggle('dv-drink-card--active', i === clamped);
      });
      if (countEl) {
        countEl.textContent = `${String(clamped + 1).padStart(2, '0')} / ${String(BEVERAGES.length).padStart(2, '0')}`;
      }
      auraLayers.forEach((layer, i) => {
        layer.style.opacity = i === clamped ? '1' : '0';
      });
      const nextPref = Math.min(REEL_HEADLINE_PREFIXES.length - 1, Math.floor((clamped / BEVERAGES.length) * REEL_HEADLINE_PREFIXES.length));
      if (nextPref !== prefixIdx && prefixEl) {
        prefixIdx = nextPref;
        prefixEl.classList.add('dv-reel__prefix--swap');
        window.setTimeout(() => {
          prefixEl.textContent = REEL_HEADLINE_PREFIXES[nextPref];
          prefixEl.classList.remove('dv-reel__prefix--swap');
        }, 120);
      }
    }
  }

  // Desktop pinned horizontal scroll via gsap.matchMedia (auto teardown on mobile!)
  // Caches maxX on setup & refresh so onUpdate performs ZERO layout reads per frame!
  const mm = gsap.matchMedia();
  mm.add('(min-width: 781px) and (prefers-reduced-motion: no-preference)', () => {
    let cachedMaxX = Math.max(0, trackEl.scrollWidth - viewportEl.clientWidth + 64);
    const updateMaxX = () => {
      cachedMaxX = Math.max(0, trackEl.scrollWidth - viewportEl.clientWidth + 64);
    };

    scrollTrigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: () => `+=${Math.max(900, Math.round(cachedMaxX * 1.15))}`,
      pin: pinEl,
      scrub: 0.45,
      invalidateOnRefresh: true,
      anticipatePin: 1,
      onRefreshInit: updateMaxX,
      onUpdate: (self) => {
        const p = self.progress;
        trackEl.style.transform = `translate3d(${(-p * cachedMaxX).toFixed(1)}px, 0, 0)`;
        const idx = Math.min(BEVERAGES.length - 1, Math.round(p * (BEVERAGES.length - 1)));
        applyActive(idx, p);
      },
    });

    return () => {
      trackEl.style.transform = '';
      if (scrollTrigger) {
        scrollTrigger.kill();
        scrollTrigger = null;
      }
    };
  });

  // Mobile horizontal snap-scroll indicator sync
  function onMobileScroll() {
    if (!window.matchMedia('(max-width: 780px)').matches) return;
    const maxScroll = Math.max(1, viewportEl.scrollWidth - viewportEl.clientWidth);
    const p = viewportEl.scrollLeft / maxScroll;
    const idx = Math.round(p * (BEVERAGES.length - 1));
    applyActive(idx, p);
  }
  viewportEl.addEventListener('scroll', onMobileScroll, { passive: true });

  // Subtle fine-pointer card tilt
  const isFine = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const tiltHandlers = cardEls.map((card) => {
    const inner = card.querySelector('[data-drink-tilt]');
    const onMove = (e) => {
      if (!isFine()) return;
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;
      const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;
      inner.style.transform = `rotateX(${(-ny * 8).toFixed(2)}deg) rotateY(${(nx * 10).toFixed(2)}deg) translateZ(18px)`;
    };
    const onLeave = () => {
      inner.style.transform = '';
    };
    card.addEventListener('pointermove', onMove, { passive: true });
    card.addEventListener('pointerleave', onLeave);
    return { card, onMove, onLeave };
  });

  function destroy() {
    mm.revert();
    viewportEl.removeEventListener('scroll', onMobileScroll);
    tiltHandlers.forEach(({ card, onMove, onLeave }) => {
      card.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerleave', onLeave);
    });
  }

  return {
    section,
    getActiveIndex: () => activeIndex,
    getCardCount: () => cardEls.length,
    destroy,
  };
}
