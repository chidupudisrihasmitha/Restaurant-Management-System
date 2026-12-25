import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DEFAULT_ACTIVE_STRIP_INDEX, DINING_STRIPS } from '../data/kitchenData.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Builds Phase 1D Section D: 9 Expanding Dining Strips ("DINING AT DINEVERSE").
 * - Default active panel: 02 — TANDOOR (index 1)
 * - Desktop: pointer hover (guarded against stationary-pointer thrashing) + click + keyboard arrows
 * - Mobile (<780px): vertical expanding stack activated near 55% viewport height;
 *   manual tap overrides scroll-activation until user scrolls ~1/3 viewport height further.
 */
export function createDiningStripsSection() {
  const section = document.createElement('section');
  section.id = 'dining-experiences';
  section.className = 'dv-strips';
  section.setAttribute('aria-label', 'Dining experiences at DineVerse');

  const stripsHtml = DINING_STRIPS.map((s, idx) => {
    const active = idx === DEFAULT_ACTIVE_STRIP_INDEX;
    return `
      <button
        type="button"
        class="dv-strip${active ? ' dv-strip--active' : ''}"
        data-strip-index="${idx}"
        data-strip-id="${s.id}"
        aria-expanded="${active}"
        aria-label="${s.index} ${s.label}: ${s.description}"
      >
        <img
          class="dv-strip__img"
          src="${s.image}"
          srcset="${s.imageSm} 720w, ${s.image} 1200w"
          sizes="(max-width: 780px) 100vw, 40vw"
          alt="${s.alt}"
          loading="lazy"
          decoding="async"
          width="1200"
          height="900"
          style="object-position: ${s.objectPosition};"
        />
        <div class="dv-strip__scrim" aria-hidden="true"></div>
        <span class="dv-strip__collapsed-label" aria-hidden="true">
          <span class="dv-strip__collapsed-num">${s.index}</span>
          <span class="dv-strip__collapsed-text">${s.label}</span>
        </span>
        <div class="dv-strip__expanded-info">
          <div class="dv-strip__expanded-eyebrow">
            <span class="dv-strip__expanded-num">${s.index}</span>
            <span>DINEVERSE</span>
          </div>
          <h3 class="dv-strip__expanded-title">${s.displayTitle}</h3>
          <p class="dv-strip__expanded-desc">${s.description}</p>
        </div>
      </button>`;
  }).join('');

  section.innerHTML = `
    <div class="dv-strips__head">
      <span class="dv-strips__eyebrow">FOOD &amp; DRINKS</span>
      <h2 class="dv-strips__title">DINING AT DINEVERSE</h2>
      <p class="dv-strips__subtitle">
        A curated culinary journey: honest plates built around whole spices, live fire, and warm hospitality.
      </p>
    </div>
    <div class="dv-strips__track" data-strips-track>${stripsHtml}</div>
  `;

  const stripEls = [...section.querySelectorAll('.dv-strip')];
  let activeIndex = DEFAULT_ACTIVE_STRIP_INDEX;

  // Hover guard prevents stationary cursor from triggering re-expansion loops while widths animate
  let lastPointerX = -1;
  let lastPointerY = -1;

  // Mobile tap-vs-scroll override state
  let tapOverrideY = null;
  let lastScrollTick = 0;

  function setActive(index) {
    const clamped = Math.max(0, Math.min(DINING_STRIPS.length - 1, index));
    if (clamped === activeIndex) return;
    const prevEl = stripEls[activeIndex];
    const nextEl = stripEls[clamped];
    if (prevEl) {
      prevEl.classList.remove('dv-strip--active');
      prevEl.setAttribute('aria-expanded', 'false');
    }
    if (nextEl) {
      nextEl.classList.add('dv-strip--active');
      nextEl.setAttribute('aria-expanded', 'true');
    }
    activeIndex = clamped;
  }

  const isFinePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isMobileStack = () => window.matchMedia('(max-width: 780px)').matches;

  function onPointerMove(e) {
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
  }

  function onPointerEnterStrip(e) {
    if (!isFinePointer() || isMobileStack()) return;
    // Only expand if the pointer actually moved recently rather than panel sliding beneath cursor
    const dx = Math.abs(e.clientX - lastPointerX);
    const dy = Math.abs(e.clientY - lastPointerY);
    if (lastPointerX === -1 || dx + dy > 0 || e.pointerType === 'mouse') {
      const idx = Number(e.currentTarget.getAttribute('data-strip-index'));
      if (Number.isFinite(idx)) setActive(idx);
    }
  }

  function onClickStrip(e) {
    const btn = e.target.closest('.dv-strip');
    if (!btn) return;
    const idx = Number(btn.getAttribute('data-strip-index'));
    if (!Number.isFinite(idx)) return;
    setActive(idx);
    if (isMobileStack()) {
      tapOverrideY = window.scrollY;
    }
  }

  function onKeyDown(e) {
    const btn = e.target.closest('.dv-strip');
    if (!btn) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = (activeIndex + 1) % DINING_STRIPS.length;
      setActive(next);
      stripEls[next].focus();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = (activeIndex - 1 + DINING_STRIPS.length) % DINING_STRIPS.length;
      setActive(prev);
      stripEls[prev].focus();
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActive(0);
      stripEls[0].focus();
    } else if (e.key === 'End') {
      e.preventDefault();
      setActive(DINING_STRIPS.length - 1);
      stripEls[DINING_STRIPS.length - 1].focus();
    }
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function onMobileScroll() {
    if (prefersReduced || !isMobileStack()) return;
    const now = performance.now();
    if (now - lastScrollTick < 60) return;
    lastScrollTick = now;

    if (tapOverrideY !== null) {
      if (Math.abs(window.scrollY - tapOverrideY) < window.innerHeight * 0.34) {
        return;
      }
      tapOverrideY = null;
    }

    const probeY = window.innerHeight * 0.55;
    let bestIdx = -1;
    let bestDist = Infinity;
    stripEls.forEach((el, idx) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      const center = r.top + r.height * 0.5;
      const d = Math.abs(center - probeY);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = idx;
      }
    });
    if (bestIdx !== -1 && bestIdx !== activeIndex) {
      setActive(bestIdx);
    }
  }

  section.addEventListener('pointermove', onPointerMove, { passive: true });
  section.addEventListener('click', onClickStrip);
  section.addEventListener('keydown', onKeyDown);
  stripEls.forEach((el) => el.addEventListener('pointerenter', onPointerEnterStrip));
  window.addEventListener('scroll', onMobileScroll, { passive: true });

  // Subtle entrance reveal
  let entranceTl = null;
  if (!prefersReduced) {
    entranceTl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 84%',
        once: true,
      },
    });
    entranceTl.from(section.querySelector('.dv-strips__head'), {
      y: 22,
      opacity: 0,
      duration: 0.55,
      ease: 'power3.out',
    });
    entranceTl.from(
      stripEls,
      { y: 28, opacity: 0, duration: 0.55, stagger: 0.04, ease: 'power3.out', clearProps: 'transform' },
      '-=0.35'
    );
  }

  function destroy() {
    if (entranceTl) {
      if (entranceTl.scrollTrigger) entranceTl.scrollTrigger.kill();
      entranceTl.kill();
    }
    section.removeEventListener('pointermove', onPointerMove);
    section.removeEventListener('click', onClickStrip);
    section.removeEventListener('keydown', onKeyDown);
    stripEls.forEach((el) => el.removeEventListener('pointerenter', onPointerEnterStrip));
    window.removeEventListener('scroll', onMobileScroll);
  }

  return {
    section,
    setActive,
    getActiveIndex: () => activeIndex,
    getStripCount: () => stripEls.length,
    destroy,
  };
}
