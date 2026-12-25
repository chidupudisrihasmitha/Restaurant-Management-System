import gsap from 'gsap';
import { BRAND_CONFIG } from '../../shared/brandConfig.js';
import { HERO_DISHES, INGREDIENT_CATALOG } from '../data/heroDishes.js';

const DISH_COUNT = HERO_DISHES.length;
const STEP_DEG = 360 / DISH_COUNT;

function wrapIndex(i) {
  return ((i % DISH_COUNT) + DISH_COUNT) % DISH_COUNT;
}

function shortestDelta(fromDeg, toDeg) {
  return ((((toDeg - fromDeg) % 360) + 540) % 360) - 180;
}

/**
 * Phase 1B.1 Interactive Hero Controller.
 *
 * Refinements:
 *  - GPU-only 2-layer opacity background crossfade (no CSS-var gradient repaint!)
 *  - Dual-layer zero-blank cross-mask text swap (no empty headline gap!)
 *  - Stronger cinematic dish-focus prominence (~48vh desktop plate) with warm golden lighting
 *  - Organic curved culinary spice constellation radiating tightly around the right 180°
 *    hemisphere on desktop (matching reference 00:06.333) & clean staggered 2-row constellation
 *    directly on the cream linen beneath the plate on mobile!
 */
export function createHeroController(refs, { updateDishAngles }) {
  const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isCompact = () => window.matchMedia('(max-width: 980px)').matches;
  const isMobile = () => window.matchMedia('(max-width: 600px)').matches;

  const state = {
    activeIndex: 0,
    tableAngle: 0,
    isFocused: false,
    isDragging: false,
  };

  let rotTween = null;
  let textTl = null;
  let focusTl = null;
  let bgTween = null;
  let bgFrontIsA = true;
  let lastOriginRect = null;
  let focusLocked = false;
  let activeGhosts = [];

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

  /* Pure GPU opacity crossfade between two pre-painted background layers (zero repaint!) */
  function transitionBackground(dish) {
    if (bgTween) bgTween.kill();
    const front = bgFrontIsA ? refs.bgA : refs.bgB;
    const back = bgFrontIsA ? refs.bgB : refs.bgA;
    back.style.background = refs.makeBgGradient(dish);
    back.style.zIndex = '0';
    front.style.zIndex = '0';
    // Put incoming layer on top with opacity 0 -> 1 while outgoing stays solid underneath!
    refs.section.insertBefore(front, back);
    bgFrontIsA = !bgFrontIsA;

    if (prefersReduced()) {
      gsap.set(back, { opacity: 1 });
      gsap.set(front, { opacity: 0 });
      return;
    }

    gsap.set(back, { opacity: 0 });
    bgTween = gsap.to(back, {
      opacity: 1,
      duration: 0.62,
      ease: 'power2.out',
      onComplete: () => {
        gsap.set(front, { opacity: 0 });
        bgTween = null;
      },
    });
  }

  function clearGhosts() {
    activeGhosts.forEach((g) => g.remove());
    activeGhosts = [];
  }

  /* Zero-blank simultaneous cross-mask text transition (old exits upward while new enters upward) */
  function animateDishCopy(dish, dir = 1) {
    if (textTl) textTl.kill();
    clearGhosts();

    const maskEls = [
      refs.fields.index,
      refs.fields.category,
      refs.fields.title1,
      refs.fields.title2,
      refs.fields.desc,
      refs.fields.price,
    ];

    if (prefersReduced()) {
      applyDishCopy(dish);
      gsap.set(maskEls, { yPercent: 0, opacity: 1 });
      return;
    }

    // Clone current outgoing text inside each overflow:hidden mask wrapper
    const ghosts = maskEls.map((el) => {
      const ghost = el.cloneNode(true);
      ghost.removeAttribute('data-field');
      ghost.classList.add('dv-mask-ghost');
      ghost.setAttribute('aria-hidden', 'true');
      el.parentElement.appendChild(ghost);
      activeGhosts.push(ghost);
      return ghost;
    });

    // Update live text immediately so screen readers & rapid clicks always see truth
    applyDishCopy(dish);

    const outY = dir >= 0 ? -104 : 104;
    const inY = dir >= 0 ? 104 : -104;

    textTl = gsap.timeline({
      onComplete: () => {
        clearGhosts();
        textTl = null;
      },
    });

    textTl
      .fromTo(
        ghosts,
        { yPercent: 0, opacity: 1 },
        {
          yPercent: outY,
          opacity: 0.15,
          duration: 0.34,
          stagger: 0.018,
          ease: 'power2.inOut',
        },
        0
      )
      .fromTo(
        maskEls,
        { yPercent: inY, opacity: 0.2 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.44,
          stagger: 0.022,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        0.04
      );
  }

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

    const dir = targetAngle <= state.tableAngle ? 1 : -1;
    state.activeIndex = idx;
    updateStaticMarkers(idx);

    const dish = HERO_DISHES[idx];
    if (dishChanged || mode === 'snap') {
      transitionBackground(dish);
      if (dishChanged) {
        animateDishCopy(dish, dir);
      }
    }

    if (rotTween) rotTween.kill();

    if (opts.immediate || prefersReduced()) {
      setTableAngleImmediate(targetAngle);
      return;
    }

    const proxy = { angle: state.tableAngle };
    const dist = Math.abs(targetAngle - state.tableAngle);
    const dur = Math.min(0.88, Math.max(0.46, 0.56 + (dist / 180) * 0.24));

    rotTween = gsap.to(proxy, {
      angle: targetAngle,
      duration: dur,
      ease: mode === 'snap' ? 'power3.out' : 'power3.inOut',
      onUpdate: () => setTableAngleImmediate(proxy.angle),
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

  /* ================= ORGANIC CONSTELLATION DISH-FOCUS LAYOUT ================= */

  function computeSpotlightLayout() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Mobile (reference 00:06.333 phone pane!): plate centered mid-lower,
    // spices fanned cleanly in a natural 2-row constellation RIGHT ON the warm linen beneath!
    if (isMobile()) {
      const plateSize = Math.min(vw * 0.52, vh * 0.23, 206);
      const cx = vw * 0.5;
      const cy = vh * 0.575;
      const presets = {
        3: [
          { x: cx - 102, y: vh * 0.77, rot: -14, scale: 0.96, labelPos: 'bottom' },
          { x: cx, y: vh * 0.805, rot: 8, scale: 1.02, labelPos: 'bottom' },
          { x: cx + 102, y: vh * 0.77, rot: 14, scale: 0.96, labelPos: 'bottom' },
        ],
        5: [
          { x: cx - 122, y: vh * 0.76, rot: -14, scale: 0.92, labelPos: 'bottom' },
          { x: cx, y: vh * 0.765, rot: 6, scale: 0.92, labelPos: 'bottom' },
          { x: cx + 122, y: vh * 0.76, rot: 14, scale: 0.92, labelPos: 'bottom' },
          { x: cx - 64, y: vh * 0.855, rot: -10, scale: 0.92, labelPos: 'bottom' },
          { x: cx + 64, y: vh * 0.855, rot: 10, scale: 0.92, labelPos: 'bottom' },
        ],
      };
      return {
        cx,
        cy,
        plateSize,
        halfW: 31,
        slots: (count) => {
          if (presets[count]) return presets[count];
          return Array.from({ length: count }, (_, i) => ({
            x: cx + (i - (count - 1) / 2) * 76,
            y: vh * 0.81,
            rot: (i % 2 === 0 ? -1 : 1) * 10,
            scale: 0.94,
            labelPos: 'bottom',
          }));
        },
      };
    }

    // Tablet portrait (768x1024)
    if (isCompact()) {
      const plateSize = Math.min(vw * 0.39, 305);
      const cx = vw * 0.36;
      const cy = vh * 0.695;
      const presets = {
        3: [
          { x: cx + plateSize * 0.78, y: cy - 115, rot: -14, scale: 1.04, labelPos: 'right' },
          { x: cx + plateSize * 0.92, y: cy + 2, rot: 12, scale: 0.98, labelPos: 'right' },
          { x: cx + plateSize * 0.76, y: cy + 116, rot: -8, scale: 1.0, labelPos: 'right' },
        ],
        5: [
          { x: cx + plateSize * 0.56, y: cy - 182, rot: -18, scale: 0.98, labelPos: 'right' },
          { x: cx + plateSize * 0.90, y: cy - 92, rot: 14, scale: 0.94, labelPos: 'right' },
          { x: cx + plateSize * 0.96, y: cy + 4, rot: -10, scale: 1.02, labelPos: 'right' },
          { x: cx + plateSize * 0.86, y: cy + 98, rot: 16, scale: 0.92, labelPos: 'right' },
          { x: cx + plateSize * 0.52, y: cy + 168, rot: -12, scale: 0.94, labelPos: 'right' },
        ],
      };
      return {
        cx,
        cy,
        plateSize,
        halfW: 42,
        slots: (count) => presets[count] || presets[5].slice(0, count),
      };
    }

    // Desktop (reference 00:06.333 organic radial constellation outside the painted halo!)
    const plateSize = Math.min(vh * 0.50, vw * 0.315, 456);
    const cx = vw * 0.555;
    const cy = vh * 0.545;
    const rBase = plateSize * 0.5;

    const presets = {
      3: [
        { x: cx + rBase * 1.02, y: cy - rBase * 1.08, rot: -18, scale: 1.08, labelPos: 'right' },
        { x: cx + rBase * 1.54, y: cy + rBase * 0.02, rot: 14, scale: 1.14, labelPos: 'right' },
        { x: cx + rBase * 0.98, y: cy + rBase * 1.10, rot: -10, scale: 0.96, labelPos: 'right' },
      ],
      5: [
        { x: cx + rBase * 0.78, y: cy - rBase * 1.24, rot: -20, scale: 0.98, labelPos: 'right' },
        { x: cx + rBase * 1.38, y: cy - rBase * 0.72, rot: 15, scale: 1.10, labelPos: 'right' },
        { x: cx + rBase * 1.62, y: cy + rBase * 0.12, rot: -8, scale: 1.00, labelPos: 'right' },
        { x: cx + rBase * 1.34, y: cy + rBase * 0.92, rot: 16, scale: 1.06, labelPos: 'right' },
        { x: cx + rBase * 0.74, y: cy + rBase * 1.30, rot: -12, scale: 0.94, labelPos: 'right' },
      ],
    };

    return {
      cx,
      cy,
      plateSize,
      halfW: 56,
      slots: (count) => {
        const chosen = presets[count] || presets[5].slice(0, count);
        // Clamp right edge safely so label pills never clip outside viewport
        const maxX = vw - 220;
        return chosen.map((p) => ({
          ...p,
          x: Math.min(p.x, maxX),
          y: Math.max(110, Math.min(vh - 96, p.y)),
        }));
      },
    };
  }

  function applyLabelPos(slot, pos) {
    slot.classList.remove('dv-ing-item--label-bottom', 'dv-ing-item--label-top');
    if (pos === 'bottom') slot.classList.add('dv-ing-item--label-bottom');
    else if (pos === 'top') slot.classList.add('dv-ing-item--label-top');
  }

  function openFocus() {
    if (state.isFocused || focusLocked) return;
    if (rotTween) {
      rotTween.kill();
      rotTween = null;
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

    refs.focusPlate.src = dish.imageLg;
    refs.focusPlate.alt = dish.fullName;
    refs.focusHalo.style.filter = dish.haloFilter;

    const layout = computeSpotlightLayout();
    const ox = originRect.left + originRect.width * 0.5;
    const oy = originRect.top + originRect.height * 0.5;
    const startScale = originRect.width / layout.plateSize;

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
        applyLabelPos(slot, targets[i].labelPos);
      } else {
        slot.dataset.activeIng = '';
        slot.style.display = 'none';
      }
    });

    refs.focusStage.classList.add('dv-focus-stage--active');
    refs.focusStage.setAttribute('aria-hidden', 'false');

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

    if (focusTl) focusTl.kill();

    if (prefersReduced()) {
      gsap.set(activeNode, { opacity: 0 });
      gsap.set(otherNodes, { opacity: 0 });
      gsap.set(refs.scrim, { opacity: 1 });
      gsap.set(refs.focusPlateWrap, { x: 0, y: 0, scale: 1 });
      activeSlots.forEach((slot, i) => {
        const t = targets[i];
        gsap.set(slot, { x: t.x - layout.halfW, y: t.y - layout.halfW, scale: t.scale, opacity: 1 });
        gsap.set(slot.querySelector('.dv-ing-item__img'), { rotation: t.rot });
      });
      return;
    }

    focusTl = gsap.timeline();
    focusTl
      .set(activeNode, { opacity: 0 }, 0)
      .to(refs.scrim, { opacity: 1, duration: 0.44, ease: 'power2.out' }, 0)
      .to(
        otherNodes,
        {
          opacity: 0,
          scale: 0.80,
          duration: 0.34,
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
          duration: 0.66,
          ease: 'power3.inOut',
        },
        0.02
      );

    // Curved organic spice trajectories (different x vs y easing creates authentic swept arc!)
    activeSlots.forEach((slot, i) => {
      const t = targets[i];
      const imgEl = slot.querySelector('.dv-ing-item__img');
      const startX = layout.cx - layout.halfW;
      const startY = layout.cy - layout.halfW;
      const endX = t.x - layout.halfW;
      const endY = t.y - layout.halfW;
      const delay = 0.24 + i * 0.055;

      // X sweeps smoothly outward while Y curves slightly with soft overshoot -> authentic arc!
      focusTl.fromTo(
        slot,
        { x: startX, y: startY, scale: 0.28, opacity: 0 },
        {
          x: endX,
          duration: 0.64,
          ease: i % 2 === 0 ? 'power3.out' : 'back.out(1.08)',
        },
        delay
      );
      focusTl.to(
        slot,
        {
          y: endY,
          duration: 0.68,
          ease: 'back.out(1.24)',
        },
        delay
      );
      focusTl.to(
        slot,
        {
          scale: t.scale,
          opacity: 1,
          duration: 0.48,
          ease: 'power2.out',
        },
        delay
      );
      focusTl.fromTo(
        imgEl,
        { rotation: (i % 2 === 0 ? -1 : 1) * 52 },
        { rotation: t.rot, duration: 0.66, ease: 'power3.out' },
        delay
      );
    });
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

    refs.section.classList.remove('dv-hero--focused');
    refs.ctaBtn.setAttribute('aria-expanded', 'false');
    refs.fields.ctaLabel.textContent = 'VIEW THE DISH';
    refs.fields.ctaArrow.textContent = '→';

    if (focusTl) {
      focusTl.kill();
      focusTl = null;
    }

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
      .to(
        activeSlots,
        {
          x: layout.cx - layout.halfW,
          y: layout.cy - layout.halfW,
          scale: 0.25,
          opacity: 0,
          duration: 0.28,
          stagger: { each: 0.025, from: 'end' },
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
          duration: 0.54,
          ease: 'power3.inOut',
        },
        0.08
      )
      .to(refs.scrim, { opacity: 0, duration: 0.40, ease: 'power2.out' }, 0.12)
      .to(
        otherNodes,
        {
          opacity: 1,
          scale: 1,
          duration: 0.38,
          stagger: 0.022,
          ease: 'power2.out',
        },
        0.22
      );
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
    const instVel = (nextAngle - prevAngle) / dt;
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

    if (e.target === refs.scrim || e.target.closest('[data-focus-plate-wrap]')) {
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
        const dish = HERO_DISHES[state.activeIndex];
        const layout = computeSpotlightLayout();
        const mapped = dish.ingredients.slice(0, 6);
        const targets = layout.slots(mapped.length);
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
          applyLabelPos(slot, t.labelPos);
          gsap.set(slot, { x: t.x - layout.halfW, y: t.y - layout.halfW, scale: t.scale, opacity: 1 });
          gsap.set(slot.querySelector('.dv-ing-item__img'), { rotation: t.rot });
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
    clearGhosts();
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
