import gsap from 'gsap';
import { BRAND_CONFIG } from '../../shared/brandConfig.js';
import { HERO_DISHES, INGREDIENT_CATALOG } from '../data/heroDishes.js';

const DISH_COUNT = HERO_DISHES.length;
const STEP_DEG = 360 / DISH_COUNT; // 45 deg

function wrapIndex(i) {
  return ((i % DISH_COUNT) + DISH_COUNT) % DISH_COUNT;
}

function shortestDelta(fromDeg, toDeg) {
  return ((((toDeg - fromDeg) % 360) + 540) % 360) - 180;
}

/**
 * Authoritative Phase 1B Interactive Hero Controller.
 *
 * Manages:
 *  - Single source of truth state (activeIndex, tableAngle, isFocused, isDragging)
 *  - Continuous shortest-path table rotation + upright plate counter-rotation
 *  - Angular pointer/touch drag around table center with velocity inertia & snap
 *  - Click-vs-drag discrimination (> 7px movement suppresses accidental click/focus)
 *  - Synchronized masked text reveals, dietary badge, pagination & background hues
 *  - Non-modal FLIP dish-focus zoom with 14 dish-mapped flying Indian spice sprites
 *    and smooth exact-state reverse animations (Escape, Back button, or scrim click)
 */
export function createHeroController(refs, { updateDishAngles }) {
  const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCompact = () => window.matchMedia('(max-width: 980px)').matches;
  const isMobile = () => window.matchMedia('(max-width: 600px)').matches;

  const state = {
    activeIndex: 0,
    tableAngle: 0, // continuous degrees; dish i sits at spotlight when tableAngle ≡ -i*45 (mod 360)
    isFocused: false,
    isDragging: false,
  };

  let rotTween = null;
  let textTl = null;
  let focusTl = null;
  let bgTween = null;
  let lastOriginRect = null;
  let focusLocked = false;

  // Apply initial dish lighting CSS variables
  const initDish = HERO_DISHES[0];
  refs.section.style.setProperty('--dv-cur-glow', initDish.bgGlow);
  refs.section.style.setProperty('--dv-cur-top', initDish.bgTop);
  refs.section.style.setProperty('--dv-cur-mid', initDish.bgMid);
  refs.section.style.setProperty('--dv-cur-deep', initDish.bgDeep);

  function setTableAngleImmediate(angle) {
    state.tableAngle = angle;
    gsap.set(refs.table, { rotation: angle });
    gsap.set(refs.uprightNodes, { rotation: -angle });
  }

  function updateStaticMarkers(idx) {
    refs.dishNodes.forEach((node, i) => {
      const isActive = i === idx;
      node.classList.toggle('dv-dish--active', isActive);
      node.setAttribute('tabindex', isActive ? '0' : '-1');
    });
    refs.dotNodes.forEach((dot, i) => {
      const isActive = i === idx;
      dot.classList.toggle('dv-pager-dot--active', isActive);
      dot.setAttribute('aria-selected', String(isActive));
    });
  }

  function applyDishCopy(dish) {
    const f = refs.fields;
    f.index.innerHTML = `${dish.indexLabel} <span class="dv-hero__index-muted">/ 0${DISH_COUNT}</span>`;
    f.category.textContent = dish.category;
    f.title1.textContent = dish.titleLine1;
    f.title2.textContent = dish.titleLine2;
    f.desc.textContent = dish.description;
    f.notes.textContent = dish.notes;
    f.price.textContent = `${BRAND_CONFIG.currency}${dish.price}`;
    f.diet.classList.toggle('dv-diet--veg', dish.dietary === 'veg');
    const dLabel = dish.dietary === 'veg' ? 'Vegetarian' : 'Non-vegetarian';
    f.diet.title = dLabel;
    f.diet.setAttribute('aria-label', dLabel);
  }

  function transitionBackground(dish) {
    if (bgTween) bgTween.kill();
    bgTween = gsap.to(refs.section, {
      '--dv-cur-glow': dish.bgGlow,
      '--dv-cur-top': dish.bgTop,
      '--dv-cur-mid': dish.bgMid,
      '--dv-cur-deep': dish.bgDeep,
      duration: prefersReduced() ? 0 : 0.65,
      ease: 'power2.out',
    });
  }

  function animateDishCopy(dish) {
    if (textTl) textTl.kill();
    const targets = [
      refs.fields.index,
      refs.fields.category,
      refs.fields.title1,
      refs.fields.title2,
      refs.fields.desc,
      refs.fields.price,
    ];

    if (prefersReduced()) {
      applyDishCopy(dish);
      gsap.set(targets, { yPercent: 0, opacity: 1 });
      return;
    }

    textTl = gsap.timeline();
    textTl
      .to(targets, {
        yPercent: -108,
        opacity: 0,
        duration: 0.2,
        stagger: 0.018,
        ease: 'power2.in',
      })
      .add(() => applyDishCopy(dish))
      .fromTo(
        targets,
        { yPercent: 108, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.44,
          stagger: 0.032,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
  }

  /**
   * Rotate the table to a target dish index.
   * @param {number} rawIndex
   * @param {{ mode?: 'shortest' | 'next' | 'prev' | 'snap', targetAngle?: number, immediate?: boolean }} [opts]
   */
  function goToDish(rawIndex, opts = {}) {
    const idx = wrapIndex(rawIndex);
    const mode = opts.mode || 'shortest';
    const dishChanged = idx !== state.activeIndex;

    let targetAngle;
    if (typeof opts.targetAngle === 'number') {
      targetAngle = opts.targetAngle;
    } else if (mode === 'next') {
      targetAngle = state.tableAngle - STEP_DEG;
    } else if (mode === 'prev') {
      targetAngle = state.tableAngle + STEP_DEG;
    } else {
      const canonical = -idx * STEP_DEG;
      targetAngle = state.tableAngle + shortestDelta(state.tableAngle, canonical);
    }

    state.activeIndex = idx;
    updateStaticMarkers(idx);

    const dish = HERO_DISHES[idx];
    if (dishChanged || mode === 'snap') {
      transitionBackground(dish);
      if (dishChanged) {
        animateDishCopy(dish);
      }
    }

    if (rotTween) rotTween.kill();

    if (opts.immediate || prefersReduced()) {
      setTableAngleImmediate(targetAngle);
      return;
    }

    const proxy = { angle: state.tableAngle };
    const dist = Math.abs(targetAngle - state.tableAngle);
    const dur = Math.min(0.92, Math.max(0.44, 0.56 + (dist / 180) * 0.28));

    rotTween = gsap.to(proxy, {
      angle: targetAngle,
      duration: dur,
      ease: mode === 'snap' ? 'power3.out' : 'power3.inOut',
      onUpdate: () => {
        setTableAngleImmediate(proxy.angle);
      },
      onComplete: () => {
        state.tableAngle = targetAngle;
        rotTween = null;
      },
    });
  }

  function stepNext() {
    if (state.isFocused) return;
    goToDish(state.activeIndex + 1, { mode: 'next' });
  }

  function stepPrev() {
    if (state.isFocused) return;
    goToDish(state.activeIndex - 1, { mode: 'prev' });
  }

  /* ================= DISH FOCUS & FLYING INGREDIENTS ================= */

  function computeSpotlightLayout() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (isMobile()) {
      const plateSize = Math.min(vw * 0.58, vh * 0.27, 240);
      return {
        cx: vw * 0.5,
        cy: vh * 0.725,
        plateSize,
        slots: (count) => {
          const span = Math.min(vw - 92, 316);
          return Array.from({ length: count }, (_, i) => {
            const frac = count === 1 ? 0.5 : i / (count - 1);
            const x = vw * 0.5 - span * 0.5 + frac * span;
            const arch = Math.sin(frac * Math.PI) * 28;
            const y = vh * 0.505 - arch;
            return { x, y, rot: (frac - 0.5) * 18 };
          });
        },
      };
    }

    if (isCompact()) {
      const plateSize = Math.min(vw * 0.36, 290);
      return {
        cx: vw * 0.44,
        cy: vh * 0.70,
        plateSize,
        slots: (count) =>
          Array.from({ length: count }, (_, i) => {
            const frac = count === 1 ? 0.5 : i / (count - 1);
            return {
              x: vw * 0.76 + Math.sin(frac * Math.PI) * 28,
              y: vh * 0.52 + frac * (vh * 0.32),
              rot: (i % 2 === 0 ? -1 : 1) * (10 + i * 3),
            };
          }),
      };
    }

    // Desktop reference choreography: dish zooms gracefully toward center-right,
    // spices radiate outward in a crisp fanned vertical arc on the right side!
    const plateSize = Math.min(vh * 0.47, vw * 0.29, 430);
    const cx = vw * 0.565;
    const cy = vh * 0.54;
    const rx = Math.min(vw * 0.225, 340);
    const spanY = Math.min(vh * 0.50, 410);
    return {
      cx,
      cy,
      plateSize,
      slots: (count) =>
        Array.from({ length: count }, (_, i) => {
          const frac = count === 1 ? 0.5 : i / (count - 1);
          const ang = -0.82 + frac * 1.64; // fanned arc around right hemisphere
          const x = cx + Math.cos(ang) * (plateSize * 0.52 + rx * 0.54);
          const y = cy + (frac - 0.5) * spanY;
          return { x, y, rot: (i % 2 === 0 ? -1 : 1) * (8 + (i % 3) * 7) };
        }),
    };
  }

  function openFocus() {
    if (state.isFocused || focusLocked) return;
    if (rotTween) {
      rotTween.kill();
      rotTween = null;
      // Snap cleanly to active dish slot before measuring FLIP origin rect
      const canonical = -state.activeIndex * STEP_DEG;
      setTableAngleImmediate(state.tableAngle + shortestDelta(state.tableAngle, canonical));
    }

    const dish = HERO_DISHES[state.activeIndex];
    const activeNode = refs.dishNodes[state.activeIndex];
    const activePlate = activeNode.querySelector('.dv-dish__plate');
    const originRect = activePlate.getBoundingClientRect();
    lastOriginRect = originRect;

    state.isFocused = true;
    refs.section.classList.add('dv-hero--focused');
    refs.ctaBtn.setAttribute('aria-expanded', 'true');
    refs.fields.ctaLabel.textContent = 'CLOSE VIEW';
    refs.fields.ctaArrow.textContent = '×';

    // Populate dedicated spotlight plate & halo
    refs.focusPlate.src = dish.imageLg;
    refs.focusPlate.alt = dish.fullName;
    refs.focusHalo.style.filter = dish.haloFilter;

    // Layout geometry
    const layout = computeSpotlightLayout();
    const ox = originRect.left + originRect.width * 0.5;
    const oy = originRect.top + originRect.height * 0.5;
    const startScale = originRect.width / layout.plateSize;

    // Configure mapped Indian spice sprite slots
    const mapped = dish.ingredients.slice(0, 6);
    const targets = layout.slots(mapped.length);
    refs.ingSlots.forEach((slot, i) => {
      if (i < mapped.length) {
        const key = mapped[i];
        const meta = INGREDIENT_CATALOG[key];
        const img = slot.querySelector('.dv-ing-item__img');
        const label = slot.querySelector('.dv-ing-item__label');
        img.src = meta.src;
        img.alt = meta.label;
        label.textContent = meta.label;
        slot.dataset.activeIng = key;
        slot.style.display = 'flex';
      } else {
        slot.dataset.activeIng = '';
        slot.style.display = 'none';
      }
    });

    // Configure crisp ink leader lines connecting plate rim to each spice
    refs.lineSlots.forEach((line, i) => {
      if (i < mapped.length) {
        const t = targets[i];
        const dx = t.x - layout.cx;
        const dy = t.y - layout.cy;
        const d = Math.hypot(dx, dy) || 1;
        const x1 = layout.cx + (dx / d) * (layout.plateSize * 0.49);
        const y1 = layout.cy + (dy / d) * (layout.plateSize * 0.49);
        const x2 = t.x - (dx / d) * (isMobile() ? 26 : 48);
        const y2 = t.y - (dy / d) * (isMobile() ? 28 : 26);
        line.setAttribute('x1', String(Math.round(x1)));
        line.setAttribute('y1', String(Math.round(y1)));
        line.setAttribute('x2', String(Math.round(x2)));
        line.setAttribute('y2', String(Math.round(y2)));
        const len = Math.max(20, Math.hypot(x2 - x1, y2 - y1));
        line.style.strokeDasharray = `${len}`;
        line.style.strokeDashoffset = `${len}`;
        line.style.display = 'block';
      } else {
        line.style.display = 'none';
      }
    });

    refs.focusStage.classList.add('dv-focus-stage--active');
    refs.focusStage.setAttribute('aria-hidden', 'false');

    // Size & center spotlight wrapper at destination coordinates, then animate from FLIP origin offset
    gsap.set(refs.focusPlateWrap, {
      width: layout.plateSize,
      height: layout.plateSize,
      left: layout.cx - layout.plateSize * 0.5,
      top: layout.cy - layout.plateSize * 0.5,
      x: ox - layout.cx,
      y: oy - layout.cy,
      scale: startScale,
      opacity: 1,
    });

    const otherNodes = refs.dishNodes.filter((_, i) => i !== state.activeIndex);
    const activeSlots = refs.ingSlots.slice(0, mapped.length);
    const activeLines = refs.lineSlots.slice(0, mapped.length);

    if (focusTl) focusTl.kill();

    if (prefersReduced()) {
      gsap.set(activeNode, { opacity: 0 });
      gsap.set(otherNodes, { opacity: 0 });
      gsap.set(refs.scrim, { opacity: 1 });
      gsap.set(refs.focusPlateWrap, { x: 0, y: 0, scale: 1 });
      activeSlots.forEach((slot, i) => {
        const t = targets[i];
        gsap.set(slot, { x: t.x - (isMobile() ? 34 : isCompact() ? 39 : 48), y: t.y - 48, scale: 1, opacity: 1 });
        gsap.set(slot.querySelector('.dv-ing-item__img'), { rotation: t.rot });
      });
      activeLines.forEach((line) => gsap.set(line, { strokeDashoffset: 0 }));
      return;
    }

    focusTl = gsap.timeline();
    focusTl
      .set(activeNode, { opacity: 0 }, 0)
      .to(refs.scrim, { opacity: 1, duration: 0.45, ease: 'power2.out' }, 0)
      .to(
        otherNodes,
        {
          opacity: 0,
          scale: 0.86,
          duration: 0.36,
          stagger: 0.02,
          ease: 'power2.in',
        },
        0
      )
      .to(
        refs.focusPlateWrap,
        {
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.68,
          ease: 'power3.inOut',
        },
        0.04
      );

    // Staggered ingredient burst radiating outward from UNDER the focused plate!
    // Rotate only the sprite image so every callout label pill remains razor-sharp horizontal!
    activeSlots.forEach((slot, i) => {
      const t = targets[i];
      const imgEl = slot.querySelector('.dv-ing-item__img');
      const halfW = isMobile() ? 34 : isCompact() ? 39 : 48;
      focusTl.fromTo(
        slot,
        {
          x: layout.cx - halfW,
          y: layout.cy - halfW,
          scale: 0.25,
          rotation: 0,
          opacity: 0,
        },
        {
          x: t.x - halfW,
          y: t.y - halfW,
          scale: 1,
          rotation: 0,
          opacity: 1,
          duration: 0.62,
          ease: 'back.out(1.22)',
        },
        0.30 + i * 0.058
      );
      focusTl.fromTo(
        imgEl,
        { rotation: (i % 2 === 0 ? -1 : 1) * 42 },
        { rotation: t.rot, duration: 0.62, ease: 'back.out(1.22)' },
        0.30 + i * 0.058
      );
    });

    focusTl.to(
      activeLines,
      {
        strokeDashoffset: 0,
        duration: 0.4,
        stagger: 0.05,
        ease: 'power2.out',
      },
      0.42
    );
  }

  function closeFocus() {
    if (!state.isFocused || focusLocked) return;
    focusLocked = true;

    const dish = HERO_DISHES[state.activeIndex];
    const mappedCount = Math.min(6, dish.ingredients.length);
    const activeNode = refs.dishNodes[state.activeIndex];
    const otherNodes = refs.dishNodes.filter((_, i) => i !== state.activeIndex);
    const activePlate = activeNode.querySelector('.dv-dish__plate');
    const destRect = activePlate.getBoundingClientRect();
    const layout = computeSpotlightLayout();

    const dx = destRect.left + destRect.width * 0.5 - layout.cx;
    const dy = destRect.top + destRect.height * 0.5 - layout.cy;
    const endScale = (destRect.width || lastOriginRect?.width || layout.plateSize * 0.7) / layout.plateSize;

    const activeSlots = refs.ingSlots.slice(0, mappedCount);
    const activeLines = refs.lineSlots.slice(0, mappedCount);
    const halfW = isMobile() ? 34 : isCompact() ? 39 : 48;

    refs.section.classList.remove('dv-hero--focused');
    refs.ctaBtn.setAttribute('aria-expanded', 'false');
    refs.fields.ctaLabel.textContent = 'VIEW THE DISH';
    refs.fields.ctaArrow.textContent = '→';

    if (focusTl) focusTl.kill();

    const finalize = () => {
      state.isFocused = false;
      focusLocked = false;
      refs.focusStage.classList.remove('dv-focus-stage--active');
      refs.focusStage.setAttribute('aria-hidden', 'true');
      gsap.set(refs.dishNodes, { opacity: 1, scale: 1 });
      gsap.set(refs.scrim, { opacity: 0 });
    };

    if (prefersReduced()) {
      finalize();
      return;
    }

    focusTl = gsap.timeline({ onComplete: finalize });
    focusTl
      .to(activeLines, { opacity: 0, duration: 0.16, ease: 'power1.in' }, 0)
      .to(
        activeSlots,
        {
          x: layout.cx - halfW,
          y: layout.cy - halfW,
          scale: 0.25,
          opacity: 0,
          duration: 0.30,
          stagger: { each: 0.03, from: 'end' },
          ease: 'power2.in',
        },
        0
      )
      .to(
        refs.focusPlateWrap,
        {
          x: dx,
          y: dy,
          scale: endScale,
          duration: 0.56,
          ease: 'power3.inOut',
        },
        0.10
      )
      .to(refs.scrim, { opacity: 0, duration: 0.42, ease: 'power2.out' }, 0.14)
      .to(
        otherNodes,
        {
          opacity: 1,
          scale: 1,
          duration: 0.40,
          stagger: 0.025,
          ease: 'power2.out',
        },
        0.26
      )
      .set(activeLines, { opacity: 1 });
  }

  /* ================= ANGULAR DRAG + CLICK DISCRIMINATION ================= */

  let pointerId = null;
  let dragCenter = { cx: 0, cy: 0 };
  let startPtrAngle = 0;
  let startTableAngle = 0;
  let startClient = { x: 0, y: 0 };
  let prevAngle = 0;
  let prevTime = 0;
  let velocity = 0;
  let didDrag = false;
  let suppressClickUntil = 0;

  function pointerAngleDeg(clientX, clientY) {
    return (Math.atan2(clientY - dragCenter.cy, clientX - dragCenter.cx) * 180) / Math.PI;
  }

  function onPointerDown(e) {
    if (state.isFocused) return;
    if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;

    const rect = refs.table.getBoundingClientRect();
    dragCenter = { cx: rect.left + rect.width * 0.5, cy: rect.top + rect.height * 0.5 };
    startClient = { x: e.clientX, y: e.clientY };
    startPtrAngle = pointerAngleDeg(e.clientX, e.clientY);
    startTableAngle = state.tableAngle;
    prevAngle = state.tableAngle;
    prevTime = performance.now();
    velocity = 0;
    didDrag = false;
    pointerId = e.pointerId;
    state.isDragging = true;

    if (rotTween) {
      rotTween.kill();
      rotTween = null;
    }

    refs.table.setPointerCapture?.(e.pointerId);
  }

  function onPointerMove(e) {
    if (!state.isDragging || e.pointerId !== pointerId) return;

    const dist = Math.hypot(e.clientX - startClient.x, e.clientY - startClient.y);
    if (!didDrag && dist > 7) {
      didDrag = true;
      refs.table.classList.add('dv-table--dragging');
    }

    if (!didDrag) return;

    const curPtrAngle = pointerAngleDeg(e.clientX, e.clientY);
    const delta = shortestDelta(startPtrAngle, curPtrAngle);
    const nextAngle = startTableAngle + delta;

    const now = performance.now();
    const dt = Math.max(1, now - prevTime);
    const instVel = (nextAngle - prevAngle) / dt; // deg per ms
    velocity = velocity * 0.6 + instVel * 0.4;
    prevAngle = nextAngle;
    prevTime = now;

    setTableAngleImmediate(nextAngle);
  }

  function onPointerUp(e) {
    if (!state.isDragging || e.pointerId !== pointerId) return;

    state.isDragging = false;
    refs.table.classList.remove('dv-table--dragging');
    refs.table.releasePointerCapture?.(e.pointerId);
    pointerId = null;

    if (didDrag) {
      suppressClickUntil = performance.now() + 220;
      const clampedVel = Math.max(-0.55, Math.min(0.55, velocity));
      const predicted = state.tableAngle + clampedVel * 140;
      const snapped = Math.round(predicted / STEP_DEG) * STEP_DEG;
      const targetIdx = wrapIndex(-Math.round(snapped / STEP_DEG));
      goToDish(targetIdx, { mode: 'snap', targetAngle: snapped });
    }
  }

  /* ================= CLICK & KEYBOARD HANDLERS ================= */

  function onSectionClick(e) {
    const actionBtn = e.target.closest('[data-hero-action]');
    if (actionBtn) {
      const action = actionBtn.dataset.heroAction;
      if (action === 'prev') stepPrev();
      else if (action === 'next') stepNext();
      else if (action === 'view-dish') {
        if (state.isFocused) closeFocus();
        else openFocus();
      } else if (action === 'close-focus') {
        closeFocus();
      }
      return;
    }

    const dot = e.target.closest('[data-dot-index]');
    if (dot) {
      if (state.isFocused) return;
      goToDish(Number(dot.dataset.dotIndex), { mode: 'shortest' });
      return;
    }

    if (e.target === refs.scrim) {
      closeFocus();
      return;
    }

    if (e.target.closest('[data-focus-plate-wrap]')) {
      closeFocus();
      return;
    }

    const dishEl = e.target.closest('.dv-dish');
    if (dishEl) {
      if (performance.now() < suppressClickUntil) return;
      const idx = Number(dishEl.dataset.dishIndex);
      if (idx === state.activeIndex) {
        openFocus();
      } else if (!state.isFocused) {
        goToDish(idx, { mode: 'shortest' });
      }
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Escape' && state.isFocused) {
      e.preventDefault();
      closeFocus();
      return;
    }
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepPrev();
    } else if ((e.key === 'Enter' || e.key === ' ') && document.activeElement?.classList?.contains('dv-dish')) {
      e.preventDefault();
      if (state.isFocused) closeFocus();
      else openFocus();
    }
  }

  let resizeTimer = null;
  function onResize() {
    updateDishAngles();
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (state.isFocused) {
        // Re-align focused spotlight cleanly after viewport resize without freezing state
        const dish = HERO_DISHES[state.activeIndex];
        const layout = computeSpotlightLayout();
        const mapped = dish.ingredients.slice(0, 6);
        const targets = layout.slots(mapped.length);
        const halfW = isMobile() ? 34 : isCompact() ? 39 : 48;
        gsap.set(refs.focusPlateWrap, {
          width: layout.plateSize,
          height: layout.plateSize,
          left: layout.cx - layout.plateSize * 0.5,
          top: layout.cy - layout.plateSize * 0.5,
          x: 0,
          y: 0,
          scale: 1,
        });
        refs.ingSlots.slice(0, mapped.length).forEach((slot, i) => {
          const t = targets[i];
          gsap.set(slot, { x: t.x - halfW, y: t.y - halfW, rotation: 0, scale: 1, opacity: 1 });
          gsap.set(slot.querySelector('.dv-ing-item__img'), { rotation: t.rot });
        });
        refs.lineSlots.slice(0, mapped.length).forEach((line, i) => {
          const t = targets[i];
          const dx = t.x - layout.cx;
          const dy = t.y - layout.cy;
          const d = Math.hypot(dx, dy) || 1;
          line.setAttribute('x1', String(Math.round(layout.cx + (dx / d) * (layout.plateSize * 0.49))));
          line.setAttribute('y1', String(Math.round(layout.cy + (dy / d) * (layout.plateSize * 0.49))));
          line.setAttribute('x2', String(Math.round(t.x - (dx / d) * (isMobile() ? 26 : 48))));
          line.setAttribute('y2', String(Math.round(t.y - (dy / d) * (isMobile() ? 28 : 26))));
          gsap.set(line, { strokeDashoffset: 0, opacity: 1 });
        });
      }
    }, 80);
  }

  refs.table.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  refs.section.addEventListener('click', onSectionClick);
  document.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', onResize);

  function destroy() {
    if (rotTween) rotTween.kill();
    if (textTl) textTl.kill();
    if (focusTl) focusTl.kill();
    if (bgTween) bgTween.kill();
    if (resizeTimer) window.clearTimeout(resizeTimer);
    refs.table.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    refs.section.removeEventListener('click', onSectionClick);
    document.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', onResize);
  }

  return {
    goToDish,
    stepNext,
    stepPrev,
    openFocus,
    closeFocus,
    getState: () => ({ ...state }),
    destroy,
  };
}
