import { JELLY_RIBBON_TEXT } from '../data/phase1fData.js';

/**
 * Interactive Elastic SVG Jelly Ribbon (Phase 1F Section B).
 * - Dynamic SVG Bezier curve deformed by gentle sine sway + scroll velocity + pointer pull
 * - Smooth repeating uppercase copy via SVG <textPath>
 * - Zero heavy SVG filters, auto-pauses offscreen and when document is hidden
 * - Respects prefers-reduced-motion with a crisp static wave
 */
export function createJellyRibbon() {
  const el = document.createElement('div');
  el.className = 'dv-ribbon';
  el.setAttribute('aria-hidden', 'true');

  const pathId = 'dv-jelly-path-main';
  const repeatedText = JELLY_RIBBON_TEXT.repeat(6);

  el.innerHTML = `
    <svg class="dv-ribbon__svg" viewBox="0 0 1600 120" preserveAspectRatio="none">
      <defs>
        <linearGradient id="dv-jelly-grad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#4e0b1a" />
          <stop offset="50%" stop-color="#6d1226" />
          <stop offset="100%" stop-color="#4e0b1a" />
        </linearGradient>
        <path id="${pathId}" d="M -80 62 C 260 40, 560 84, 860 60 C 1160 36, 1420 82, 1700 58" />
      </defs>
      <path
        data-ribbon-band
        d="M -80 62 C 260 40, 560 84, 860 60 C 1160 36, 1420 82, 1700 58"
        fill="none"
        stroke="url(#dv-jelly-grad)"
        stroke-width="62"
        stroke-linecap="round"
      />
      <path
        data-ribbon-edge
        d="M -80 62 C 260 40, 560 84, 860 60 C 1160 36, 1420 82, 1700 58"
        fill="none"
        stroke="rgba(249, 194, 31, 0.22)"
        stroke-width="64"
        stroke-linecap="round"
      />
      <text class="dv-ribbon__text" dy="6">
        <textPath data-ribbon-text href="#${pathId}" startOffset="0%">${repeatedText}</textPath>
      </text>
    </svg>
  `;

  const pathDef = el.querySelector(`#${pathId}`);
  const bandPath = el.querySelector('[data-ribbon-band]');
  const edgePath = el.querySelector('[data-ribbon-edge]');
  const textPath = el.querySelector('[data-ribbon-text]');

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = false;
  let rafId = 0;
  let t = 0;
  let offset = 0;
  let pullTarget = 0;
  let pullCurrent = 0;
  let lastScrollY = window.scrollY;
  let scrollVel = 0;

  function buildPath(amp, phase, pull) {
    const y1 = 60 + Math.sin(phase) * amp + pull * 0.45;
    const y2 = 60 - Math.sin(phase * 0.9 + 1.1) * amp + pull;
    const y3 = 60 + Math.sin(phase * 1.1 + 2.2) * amp + pull * 0.45;
    return `M -80 60 C 260 ${y1.toFixed(1)}, 560 ${y2.toFixed(1)}, 860 ${y3.toFixed(1)} C 1160 ${y2.toFixed(1)}, 1420 ${y1.toFixed(1)}, 1700 60`;
  }

  function step() {
    if (!visible || document.hidden) {
      rafId = 0;
      return;
    }
    const sy = window.scrollY;
    const dv = sy - lastScrollY;
    lastScrollY = sy;
    scrollVel += (Math.max(-24, Math.min(24, dv)) - scrollVel) * 0.14;
    pullCurrent += (pullTarget - pullCurrent) * 0.12;
    pullTarget *= 0.92;

    t += 0.022;
    offset -= 0.11 + Math.abs(scrollVel) * 0.015;
    if (offset < -33.3) offset += 33.3;

    const amp = 14 + Math.min(18, Math.abs(scrollVel) * 0.8);
    const d = buildPath(amp, t, pullCurrent);
    pathDef.setAttribute('d', d);
    bandPath.setAttribute('d', d);
    edgePath.setAttribute('d', d);
    textPath.setAttribute('startOffset', `${offset.toFixed(2)}%`);

    rafId = window.requestAnimationFrame(step);
  }

  function start() {
    if (prefersReduced || rafId || !visible || document.hidden) return;
    lastScrollY = window.scrollY;
    rafId = window.requestAnimationFrame(step);
  }

  const io = new IntersectionObserver(
    (entries) => {
      visible = Boolean(entries[0]?.isIntersecting);
      if (visible) start();
    },
    { threshold: 0 }
  );
  io.observe(el);

  function onPointerMove(e) {
    if (prefersReduced) return;
    const rect = el.getBoundingClientRect();
    const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    pullTarget = Math.max(-20, Math.min(20, ny * 38));
  }
  function onVisibility() {
    if (!document.hidden && visible) start();
  }

  el.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('visibilitychange', onVisibility);

  function destroy() {
    io.disconnect();
    if (rafId) window.cancelAnimationFrame(rafId);
    el.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('visibilitychange', onVisibility);
  }

  return { el, destroy };
}
