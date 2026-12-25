import gsap from 'gsap';
import { BRAND_CONFIG } from '../../shared/brandConfig.js';

/**
 * Splash loader styled after the reference opening sequence (00:00 - 00:01.5).
 * Coordinates reveal with actual hero asset preload progress, respects
 * prefers-reduced-motion, and enforces a safe timeout fallback.
 */
export function createSplashLoader() {
  const el = document.createElement('div');
  el.className = 'dv-splash';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.setAttribute('aria-label', `Loading ${BRAND_CONFIG.name}`);

  el.innerHTML = `
    <div class="dv-splash__emblem">
      <div class="dv-splash__glow" aria-hidden="true"></div>
      <svg class="dv-splash__vessel" viewBox="0 0 120 92" fill="none" aria-hidden="true">
        <!-- Flame bloom above handi/wok -->
        <g class="dv-splash__flame-group">
          <path
            d="M60 6C65 18 76 23 73 38C71 46 64 50 58 50C51 50 45 45 46 35C47 26 55 21 60 6Z"
            fill="url(#dvFlameOuter)"
          />
          <path
            d="M60 20C63 27 68 31 66 40C65 45 61 48 58 48C54 48 52 44 53 38C54 32 58 27 60 20Z"
            fill="url(#dvFlameInner)"
          />
        </g>
        <!-- Crisp stylized vessel outline matching opening loader cue -->
        <path
          class="dv-splash__stroke"
          d="M20 56C20 73 38 84 60 84C82 84 100 73 100 56"
          stroke="#FFFFFF"
          stroke-width="3.2"
          stroke-linecap="round"
        />
        <path
          class="dv-splash__stroke"
          d="M14 54H106"
          stroke="#FED557"
          stroke-width="2.4"
          stroke-linecap="round"
        />
        <path
          class="dv-splash__stroke"
          d="M92 48L108 38"
          stroke="#FFFFFF"
          stroke-width="3.2"
          stroke-linecap="round"
        />
        <defs>
          <linearGradient id="dvFlameOuter" x1="60" y1="6" x2="60" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFE070" />
            <stop offset="55%" stop-color="#F17A26" />
            <stop offset="100%" stop-color="#B42024" />
          </linearGradient>
          <linearGradient id="dvFlameInner" x1="60" y1="20" x2="60" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFF5C2" />
            <stop offset="100%" stop-color="#F7B733" />
          </linearGradient>
        </defs>
      </svg>

      <div class="dv-splash__wordmark">
        <div class="dv-splash__brand">${BRAND_CONFIG.wordmarkTop}<span>${BRAND_CONFIG.wordmarkBottom}</span></div>
        <div class="dv-splash__tagline">${BRAND_CONFIG.tagline}</div>
      </div>
    </div>

    <div class="dv-splash__progress" aria-hidden="true">
      <div class="dv-splash__track">
        <div class="dv-splash__fill"></div>
      </div>
      <div class="dv-splash__status">Preparing the table</div>
    </div>
  `;

  const fillEl = el.querySelector('.dv-splash__fill');
  const statusEl = el.querySelector('.dv-splash__status');
  const strokes = el.querySelectorAll('.dv-splash__stroke');
  const flame = el.querySelector('.dv-splash__flame-group');
  const glow = el.querySelector('.dv-splash__glow');
  const wordmark = el.querySelector('.dv-splash__wordmark');

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timeline = null;
  let dismissed = false;

  // Prepare stroke-draw lengths
  strokes.forEach((path) => {
    const len = path.getTotalLength();
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = prefersReduced ? '0' : `${len}`;
  });

  function playIntro() {
    if (prefersReduced) {
      gsap.set([flame, glow, wordmark], { opacity: 1, y: 0, scale: 1 });
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      timeline = gsap.timeline({ onComplete: resolve });
      timeline
        .to(strokes, {
          strokeDashoffset: 0,
          duration: 0.52,
          ease: 'power2.out',
          stagger: 0.08,
        })
        .to(
          glow,
          { opacity: 1, scale: 1.05, duration: 0.55, ease: 'power2.out' },
          '-=0.22'
        )
        .to(
          flame,
          { opacity: 1, y: -2, scale: 1, duration: 0.45, ease: 'back.out(1.6)' },
          '-=0.45'
        )
        .to(
          wordmark,
          { opacity: 1, y: 0, duration: 0.48, ease: 'power3.out' },
          '-=0.32'
        );
    });
  }

  function setProgress(ratio) {
    const clamped = Math.max(0, Math.min(1, ratio));
    gsap.to(fillEl, {
      scaleX: clamped,
      duration: 0.2,
      ease: 'power1.out',
      overwrite: true,
    });
    if (clamped >= 1) {
      statusEl.textContent = 'Ready';
    }
  }

  function dismiss() {
    if (dismissed) return Promise.resolve();
    dismissed = true;

    if (prefersReduced) {
      el.classList.add('dv-splash--hidden');
      return Promise.resolve();
    }

    return new Promise((resolve) => {
      gsap.to(el, {
        opacity: 0,
        duration: 0.42,
        ease: 'power2.inOut',
        onComplete: () => {
          el.classList.add('dv-splash--hidden');
          resolve();
        },
      });
    });
  }

  function destroy() {
    if (timeline) {
      timeline.kill();
      timeline = null;
    }
    el.remove();
  }

  return { el, playIntro, setProgress, dismiss, destroy };
}

/**
 * Preload critical hero assets with progress reporting and safe per-asset fallback.
 * @param {string[]} urls
 * @param {(ratio: number) => void} onProgress
 * @param {number} [timeoutMs=3500]
 */
export function preloadCriticalAssets(urls, onProgress, timeoutMs = 3500) {
  const unique = [...new Set(urls)];
  if (!unique.length) {
    onProgress(1);
    return Promise.resolve({ loaded: 0, failed: 0 });
  }

  let done = 0;
  let failed = 0;

  const perAsset = unique.map(
    (url) =>
      new Promise((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          done += 1;
          onProgress(done / unique.length);
          resolve();
        };
        img.onerror = () => {
          done += 1;
          failed += 1;
          onProgress(done / unique.length);
          resolve();
        };
        img.src = url;
      })
  );

  const guard = new Promise((resolve) => {
    window.setTimeout(() => {
      onProgress(1);
      resolve();
    }, timeoutMs);
  });

  return Promise.race([Promise.all(perAsset), guard]).then(() => ({
    loaded: unique.length - failed,
    failed,
  }));
}
