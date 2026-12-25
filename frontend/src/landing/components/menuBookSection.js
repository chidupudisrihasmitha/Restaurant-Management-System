import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BRAND_CONFIG } from '../../shared/brandConfig.js';
import { MENU_CHAPTER_CHIPS, MENU_SPREADS } from '../data/menuBookData.js';

gsap.registerPlugin(ScrollTrigger);

const FLAME_SVG = `<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.2 2.4c.3 3.2-1.8 5.2-1.8 7.5 0 1.4.9 2.6 2.1 2.9 1.8-.9 2.7-3.1 2.1-5.2 2.8 1.9 4.4 5 4.4 8.2 0 3.7-3 6.7-7 6.7s-7-3-7-6.7c0-4.4 3.4-8.1 7.2-13.4zm-.2 17.8c2 0 3.5-1.5 3.5-3.4 0-1.1-.6-2.1-1.6-2.8-.1 1-.6 1.7-1.4 2.1-.6-.4-.9-1.1-.9-1.8 0-.9.5-1.8 1-2.6-2.1 1.4-4.1 3.3-4.1 5.3 0 1.9 1.5 3.2 3.5 3.2z"/></svg>`;

const WAVE_SVG = `<svg class="dv-ch__wave" viewBox="0 0 240 12" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M2 7c22-6 44 6 66 0s44 6 66 0 44 6 66 0 22-4 38-1"/></svg>`;

function fmt(n) {
  return `${BRAND_CONFIG.currency}${n.toLocaleString('en-IN')}`;
}

function renderItemRow(item) {
  const vegClass = item.dietary === 'veg' ? ' dv-ch__dot--veg' : '';
  return `
    <li class="dv-ch__item">
      <div class="dv-ch__row">
        <span class="dv-ch__dot${vegClass}" aria-label="${item.dietary === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}"></span>
        <span class="dv-ch__name">${item.name}</span>
        <span class="dv-ch__leader" aria-hidden="true"></span>
        <span class="dv-ch__price">${fmt(item.price)}</span>
      </div>
      <span class="dv-ch__desc">${item.desc}</span>
    </li>`;
}

function renderCoverFront() {
  return `
    <div class="dv-cover">
      <div class="dv-cover__border">
        <div class="dv-cover__emblem">${FLAME_SVG}</div>
        <span class="dv-cover__brand">${BRAND_CONFIG.name}</span>
        <h3 class="dv-cover__title">THE<br/>MENU</h3>
        <span class="dv-cover__rule" aria-hidden="true"></span>
        <p class="dv-cover__sub">A Journey Through Indian Flavours</p>
      </div>
      <div class="dv-cover__sheen" data-cover-sheen aria-hidden="true"></div>
    </div>`;
}

function renderLeftSpread(sp) {
  if (sp.toc) {
    const tocHtml = sp.toc
      .map((t) => `<li><span>${t.label}</span><span class="dv-page__toc-dots"></span><span class="dv-page__toc-pg">${t.page}</span></li>`)
      .join('');
    return `
      <div class="dv-paper">
        <div class="dv-page__photo"><img src="${sp.photo}" alt="${sp.photoAlt}" loading="lazy" decoding="async" /></div>
        <h3 class="dv-page__intro-title">${sp.introHeading} <span>${sp.introAccent}</span></h3>
        <p class="dv-page__intro-copy">${sp.introText}</p>
        <ul class="dv-page__toc">${tocHtml}</ul>
        <div class="dv-page__foot"><span>${BRAND_CONFIG.name}</span><span>${sp.pageLeft}</span></div>
      </div>`;
  }
  if (sp.combos) {
    const cards = sp.combos
      .map(
        (c) => `
        <div class="dv-feast-card">
          <img src="${c.image}" alt="${c.title}" loading="lazy" decoding="async" />
          <div class="dv-feast-card__body">
            <div class="dv-feast-card__title">${c.title}</div>
            <div class="dv-feast-card__price">${fmt(c.price)}</div>
          </div>
        </div>`
      )
      .join('');
    return `
      <div class="dv-paper">
        <div class="dv-ch__eyebrow">${sp.chapterNum}</div>
        <h3 class="dv-ch__title">${sp.title}</h3>
        ${WAVE_SVG}
        <p class="dv-ch__sub">${sp.subtitle}</p>
        <div class="dv-feast-grid">${cards}</div>
        <div class="dv-page__foot"><span>Provisional Demonstration Pricing</span><span>${sp.pageLeft}</span></div>
      </div>`;
  }
  return `
    <div class="dv-paper">
      <div class="dv-page__photo dv-page__photo--tall"><img src="${sp.photo}" alt="${sp.photoAlt}" loading="lazy" decoding="async" /></div>
      <p class="dv-page__photo-cap">${sp.photoCaption || ''}</p>
      <div class="dv-page__foot"><span>${sp.featureTag || BRAND_CONFIG.name}</span><span>${sp.pageLeft}</span></div>
    </div>`;
}

function renderRightSpread(sp) {
  if (sp.combos) {
    return `
      <div class="dv-paper">
        <div class="dv-closing">
          <div class="dv-closing__seal">${FLAME_SVG}</div>
          <h3 class="dv-closing__title">THANK YOU</h3>
          <p class="dv-closing__sub">Crafted fresh every evening with whole spices, live fire, and warm hospitality.</p>
          <span class="dv-ch__eyebrow">${BRAND_CONFIG.name} · HYDERABAD</span>
        </div>
        <div class="dv-page__foot"><span>All prices in INR · Taxes extra</span><span>${sp.pageRight}</span></div>
      </div>`;
  }
  const compact = Boolean(sp.refreshments) || sp.items.length >= 6;
  const rowsHtml = sp.items.map(renderItemRow).join('');
  const refHtml = sp.refreshments
    ? `<div class="dv-ch__divider">House Refreshments · Preview</div><ul class="dv-ch__list dv-ch__list--compact">${sp.refreshments.map(renderItemRow).join('')}</ul>`
    : '';
  return `
    <div class="dv-paper">
      <div class="dv-ch__head">
        <div>
          <div class="dv-ch__eyebrow">${sp.chapterNum}</div>
          <h3 class="dv-ch__title">${sp.title}</h3>
        </div>
        <div class="dv-ch__stamp" aria-hidden="true">${sp.stamp}</div>
      </div>
      ${WAVE_SVG}
      <p class="dv-ch__sub">${sp.subtitle}</p>
      <ul class="dv-ch__list${compact ? ' dv-ch__list--compact' : ''}">${rowsHtml}</ul>
      ${refHtml}
      <div class="dv-page__foot"><span>● Veg &nbsp;● Non-veg · Demo prices</span><span>${sp.pageRight}</span></div>
    </div>`;
}

/**
 * Enhanced Cinematic Scroll-Driven 3D Menu Book (CSS 3D + GSAP ScrollTrigger).
 * - 6 physical leaves (0..5), 7 chapter jump states (0=COVER .. 6=FEASTS)
 * - Exact translateZ(0) snap when flat for razor-sharp live HTML text
 * - Dynamic paper stack thickness (left grows, right shrinks)
 * - Moving gold cover sheen & pointer-responsive ±3° tilt wrapper on fine-pointer desktop
 * - Mobile (<820px) readable single-page book view with chapter chip & arrow navigation
 */
export function createMenuBookSection({ getLenis }) {
  const section = document.createElement('section');
  section.id = 'menu-book';
  section.className = 'dv-book-sec';
  section.setAttribute('aria-label', 'The DineVerse interactive menu book');

  // Construct 6 physical leaves (each has front face & back face)
  const leafPairs = [
    { front: renderCoverFront(), back: renderLeftSpread(MENU_SPREADS[0]) },
    { front: renderRightSpread(MENU_SPREADS[0]), back: renderLeftSpread(MENU_SPREADS[1]) },
    { front: renderRightSpread(MENU_SPREADS[1]), back: renderLeftSpread(MENU_SPREADS[2]) },
    { front: renderRightSpread(MENU_SPREADS[2]), back: renderLeftSpread(MENU_SPREADS[3]) },
    { front: renderRightSpread(MENU_SPREADS[3]), back: renderLeftSpread(MENU_SPREADS[4]) },
    { front: renderRightSpread(MENU_SPREADS[4]), back: renderLeftSpread(MENU_SPREADS[5]) },
  ];

  const leavesHtml = leafPairs
    .map(
      (lp, i) => `
      <div class="dv-leaf" data-leaf-index="${i}">
        <div class="dv-face dv-face--front">${lp.front}<div class="dv-face__shade" data-shade-front="${i}" aria-hidden="true"></div></div>
        <div class="dv-face dv-face--back">${lp.back}<div class="dv-face__shade" data-shade-back="${i}" aria-hidden="true"></div></div>
      </div>`
    )
    .join('');

  const chipsHtml = MENU_CHAPTER_CHIPS.map(
    (c, i) => `<button type="button" class="dv-book-chip${i === 0 ? ' dv-book-chip--active' : ''}" data-book-chip="${c.index}">${c.label}</button>`
  ).join('');

  // Back inner right page (visible underneath leaf 5 after all leaves turn)
  const finalRightInner = renderRightSpread(MENU_SPREADS[5]);

  section.innerHTML = `
    <div class="dv-book-sec__watermark" aria-hidden="true">
      <span class="dv-book-sec__watermark-text">SPICE &amp; FIRE</span>
    </div>
    <div class="dv-book-pin" data-book-pin>
      <div class="dv-book-head">
        <span class="dv-book-head__eyebrow">THE MENU</span>
        <h2 class="dv-book-head__title">OPEN THE <span class="dv-book-head__accent">BOOK</span></h2>
      </div>

      <div class="dv-book-stage" data-book-stage>
        <div class="dv-book-tilt" data-book-tilt>
          <div class="dv-book" data-book>
            <div class="dv-book-board dv-book-board--left" data-board-left aria-hidden="true"></div>
            <div class="dv-book-board dv-book-board--right" aria-hidden="true"></div>
            <div class="dv-book-spine" aria-hidden="true"></div>
            <div class="dv-book-stack dv-book-stack--left" data-stack-left aria-hidden="true"></div>
            <div class="dv-book-stack dv-book-stack--right" data-stack-right aria-hidden="true"></div>
            <div class="dv-book-ribbon" aria-hidden="true"></div>
            <div class="dv-book-shadow" data-book-shadow aria-hidden="true"></div>

            <!-- Static back cover right inner page -->
            <div class="dv-leaf" style="z-index: 0; transform: translateZ(0);" aria-hidden="true" data-final-right>
              <div class="dv-face dv-face--front">${finalRightInner}</div>
            </div>

            ${leavesHtml}
          </div>
        </div>
      </div>

      <div class="dv-book-mobile" data-book-mobile aria-live="polite">
        <div class="dv-book-mobile__card" data-mobile-card></div>
      </div>

      <div class="dv-book-nav" role="navigation" aria-label="Menu book chapters">
        <button type="button" class="dv-book-arrow" data-book-nav="prev" aria-label="Previous chapter">←</button>
        <div class="dv-book-chips">${chipsHtml}</div>
        <button type="button" class="dv-book-arrow" data-book-nav="next" aria-label="Next chapter">→</button>
      </div>
    </div>
  `;

  const pinEl = section.querySelector('[data-book-pin]');
  const tiltEl = section.querySelector('[data-book-tilt]');
  const bookEl = section.querySelector('[data-book]');
  const boardLeft = section.querySelector('[data-board-left]');
  const stackLeft = section.querySelector('[data-stack-left]');
  const stackRight = section.querySelector('[data-stack-right]');
  const shadowEl = section.querySelector('[data-book-shadow]');
  const sheenEl = section.querySelector('[data-cover-sheen]');
  const leafEls = [...section.querySelectorAll('.dv-leaf[data-leaf-index]')];
  const shadeFronts = leafEls.map((_, i) => section.querySelector(`[data-shade-front="${i}"]`));
  const shadeBacks = leafEls.map((_, i) => section.querySelector(`[data-shade-back="${i}"]`));
  const chipEls = [...section.querySelectorAll('[data-book-chip]')];
  const prevBtn = section.querySelector('[data-book-nav="prev"]');
  const nextBtn = section.querySelector('[data-book-nav="next"]');
  const mobileCard = section.querySelector('[data-mobile-card]');

  const TOTAL_LEAVES = leafEls.length; // 6
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.matchMedia('(max-width: 820px)').matches;

  let activeChapter = 0;
  let currentProgress = 0; // 0..6
  let scrollTrigger = null;

  function renderMobilePage(idx) {
    if (!mobileCard) return;
    if (idx <= 0) {
      mobileCard.className = 'dv-book-mobile__card dv-cover';
      mobileCard.innerHTML = renderCoverFront();
    } else {
      const sp = MENU_SPREADS[Math.min(MENU_SPREADS.length - 1, idx - 1)];
      mobileCard.className = 'dv-book-mobile__card dv-paper';
      mobileCard.innerHTML = sp.combos ? renderLeftSpread(sp) : renderRightSpread(sp);
    }
  }

  function updateNavUI(idx) {
    if (idx !== activeChapter) {
      activeChapter = idx;
      chipEls.forEach((c, i) => {
        c.classList.toggle('dv-book-chip--active', i === idx);
        c.setAttribute('aria-current', i === idx ? 'true' : 'false');
      });
      if (prevBtn) prevBtn.disabled = idx <= 0;
      if (nextBtn) nextBtn.disabled = idx >= TOTAL_LEAVES;
      if (isMobile()) renderMobilePage(idx);
    }
  }

  function applyBookProgress(p) {
    currentProgress = Math.max(0, Math.min(TOTAL_LEAVES, p));
    const openFrac = Math.min(1, currentProgress); // 0 = closed, 1 = open

    // Center closed cover horizontally -> shift smoothly to centered double spread as cover opens!
    const shiftPct = -25 * (1 - openFrac); // -25% of double-spread width = -0.5 pageWidth
    const entranceTilt = (1 - openFrac) * -8;
    const bookScale = 0.94 + 0.06 * openFrac;
    bookEl.style.transform = `translate3d(${shiftPct.toFixed(3)}%, 0, 0) rotateY(${entranceTilt.toFixed(2)}deg) scale(${bookScale.toFixed(4)})`;

    if (boardLeft) boardLeft.style.opacity = openFrac.toFixed(3);
    if (sheenEl) {
      const sheenX = -110 + openFrac * 240;
      sheenEl.style.transform = `translateX(${sheenX.toFixed(1)}%)`;
    }
    if (shadowEl) {
      shadowEl.style.opacity = (0.72 + 0.28 * openFrac).toFixed(3);
    }

    // Dynamic left/right paper stack thickness
    const stackR = Math.max(0.08, 1 - currentProgress / TOTAL_LEAVES);
    const stackL = Math.max(0.08, currentProgress / TOTAL_LEAVES);
    if (stackRight) stackRight.style.transform = `scaleX(${stackR.toFixed(3)})`;
    if (stackLeft) stackLeft.style.transform = `scaleX(${stackL.toFixed(3)})`;

    // Position all 6 leaves with curved lighting sheen + exact translateZ(0) flat snap
    leafEls.forEach((leaf, i) => {
      const raw = currentProgress - i;
      const t = Math.max(0, Math.min(1, raw));
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

      if (t <= 0.002) {
        // Resting flat right pile — exact translateZ(0) keeps HTML razor sharp!
        leaf.style.transform = 'rotateY(0deg) translateZ(0px)';
        leaf.style.zIndex = String(TOTAL_LEAVES - i + 2);
        shadeFronts[i].style.opacity = '0';
        shadeBacks[i].style.opacity = '0';
      } else if (t >= 0.998) {
        // Resting flat left pile — exact translateZ(0) keeps HTML razor sharp!
        leaf.style.transform = 'rotateY(-180deg) translateZ(0px)';
        leaf.style.zIndex = String(i + 2);
        shadeFronts[i].style.opacity = '0';
        shadeBacks[i].style.opacity = '0';
      } else {
        // Actively turning leaf with subtle parabolic lift & dynamic curved shade
        const lift = Math.sin(Math.PI * eased);
        const angle = -180 * eased;
        leaf.style.transform = `translateZ(${(lift * 26).toFixed(2)}px) rotateY(${angle.toFixed(2)}deg)`;
        leaf.style.zIndex = String(TOTAL_LEAVES + 10);
        shadeFronts[i].style.opacity = (lift * 0.65).toFixed(3);
        shadeBacks[i].style.opacity = (lift * 0.65).toFixed(3);
      }
    });

    updateNavUI(Math.round(currentProgress));
  }

  // Initial state
  applyBookProgress(0);
  renderMobilePage(0);
  if (prevBtn) prevBtn.disabled = true;

  // Desktop pinned ScrollTrigger timeline wrapped in gsap.matchMedia so
  // resizing/rotating between desktop and mobile cleanly creates/tears down the pin!
  const mm = gsap.matchMedia();
  mm.add('(min-width: 821px) and (prefers-reduced-motion: no-preference)', () => {
    scrollTrigger = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: '+=420%',
      pin: pinEl,
      scrub: 0.45,
      anticipatePin: 1,
      onUpdate: (self) => {
        applyBookProgress(self.progress * TOTAL_LEAVES);
      },
    });
    return () => {
      if (scrollTrigger) {
        scrollTrigger.kill();
        scrollTrigger = null;
      }
    };
  });

  // Pointer-responsive subtle 3D tilt (fine-pointer desktop only, damped while turning)
  const isFine = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  function onPointerMove(e) {
    if (prefersReduced || isMobile() || !isFine() || !tiltEl) return;
    const rect = section.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    tiltEl.classList.add('dv-book-tilt--tilting');
    tiltEl.style.transform = `rotateX(${(-ny * 5.2).toFixed(2)}deg) rotateY(${(nx * 6.0).toFixed(2)}deg)`;
  }
  function onPointerLeave() {
    if (!tiltEl) return;
    tiltEl.classList.remove('dv-book-tilt--tilting');
    tiltEl.style.transform = 'rotateX(0deg) rotateY(0deg)';
  }
  section.addEventListener('pointermove', onPointerMove, { passive: true });
  section.addEventListener('pointerleave', onPointerLeave);

  function goToChapter(idx, { immediate = false } = {}) {
    const clamped = Math.max(0, Math.min(TOTAL_LEAVES, idx));
    if (scrollTrigger && !isMobile() && !prefersReduced) {
      const targetY = scrollTrigger.start + (scrollTrigger.end - scrollTrigger.start) * (clamped / TOTAL_LEAVES);
      const lenis = getLenis ? getLenis() : null;
      if (lenis) lenis.scrollTo(targetY, { duration: immediate ? 0 : 0.9, immediate });
      else window.scrollTo({ top: targetY, behavior: immediate ? 'instant' : 'smooth' });
      if (immediate) applyBookProgress(clamped);
    } else {
      applyBookProgress(clamped);
      renderMobilePage(clamped);
      updateNavUI(clamped);
    }
  }

  function onNavClick(e) {
    const chip = e.target.closest('[data-book-chip]');
    if (chip) {
      goToChapter(Number(chip.getAttribute('data-book-chip')));
      return;
    }
    const navBtn = e.target.closest('[data-book-nav]');
    if (navBtn) {
      const dir = navBtn.getAttribute('data-book-nav');
      goToChapter(activeChapter + (dir === 'next' ? 1 : -1));
    }
  }
  section.addEventListener('click', onNavClick);

  function destroy() {
    mm.revert();
    if (scrollTrigger) scrollTrigger.kill();
    section.removeEventListener('pointermove', onPointerMove);
    section.removeEventListener('pointerleave', onPointerLeave);
    section.removeEventListener('click', onNavClick);
  }

  return {
    section,
    goToChapter,
    setProgress: (p) => applyBookProgress(p),
    getActiveChapter: () => activeChapter,
    getProgress: () => currentProgress,
    destroy,
  };
}
