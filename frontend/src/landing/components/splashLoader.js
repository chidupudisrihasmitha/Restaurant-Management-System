import gsap from 'gsap';
import { BRAND_CONFIG } from '../../shared/brandConfig.js';

/**
 * Splash loader matched to landing_page.mp4 (00:00.000 - 00:02.000):
 * - Vessel stroke draw + rising ember sparks + glowing flame wordmark
 * - Circular clip-path iris exit sweeping into the centered 8-dish table
 * - Coordinates with real hero asset readiness, reduced-motion, and fallback timeout
 */
export function createSplashLoader() {
  const el = document.createElement('div');
  el.className = 'dv-splash';
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');
  el.setAttribute('aria-label', `Loading ${BRAND_CONFIG.name}`);

  const sparksHtml = Array.from({ length: 12 }, (_, i) => {
    const leftPct = 44 + ((i * 7) % 13);
    const size = i % 3 === 0 ? 5 : 3;
    return `<span class="dv-spark" style="left:${leftPct}%;width:${size}px;height:${size}px;"></span>`;
  }).join('');

  el.innerHTML = `
    <div class="dv-splash__sparks" aria-hidden="true">${sparksHtml}</div>
    <div class="dv-splash__emblem">
      <div class="dv-splash__glow" aria-hidden="true"></div>
      <svg class="dv-splash__vessel" viewBox="0 0 120 92" fill="none" aria-hidden="true">
        <g class="dv-splash__flame-group">
          <path
            d="M60 4C66 17 78 24 75 40C72 48 65 52 58 52C50 52 44 46 45 35C46 25 55 19 60 4Z"
            fill="url(#dvFlameOuter)"
          />
          <path
            d="M60 19C64 27 69 32 67 41C66 46 62 49 58 49C54 49 51 45 52 38C53 31 58 26 60 19Z"
            fill="url(#dvFlameInner)"
          />
        </g>
        <path
          class="dv-splash__stroke"
          d="M20 56C20 74 38 85 60 85C82 85 100 74 100 56"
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
          d="M92 48L109 37"
          stroke="#FFFFFF"
          stroke-width="3.2"
          stroke-linecap="round"
        />
        <defs>
          <linearGradient id="dvFlameOuter" x1="60" y1="4" x2="60" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#FFE070" />
            <stop offset="52%" stop-color="#F17A26" />
            <stop offset="100%" stop-color="#B42024" />
          </linearGradient>
          <linearGradient id="dvFlameInner" x1="60" y1="19" x2="60" y2="49" gradientUnits="userSpaceOnUse">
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
  const sparks = [...el.querySelectorAll('.dv-spark')];

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let timeline = null;
  let sparkTweens = [];
  let dismissed = false;

  strokes.forEach((path) => {
    const len = path.getTotalLength();
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = prefersReduced ? '0' : `${len}`;
  });

  function startSparks() {
    if (prefersReduced) return;
    sparkTweens = sparks.map((spark, i) =>
      gsap.fromTo(
        spark,
        { y: 20, x: 0, opacity: 0, scale: 0.6 },
        {
          y: -(90 + (i % 4) * 35),
          x: (i % 2 === 0 ? 1 : -1) * (10 + (i % 5) * 9),
          opacity: 0.9,
          scale: 1,
          duration: 1.05 + (i % 3) * 0.25,
          delay: i * 0.08,
          repeat: 1,
          ease: 'power1.out',
          onComplete: () => gsap.set(spark, { opacity: 0 }),
        }
      )
    );
  }

  function playIntro() {
    if (prefersReduced) {
      gsap.set([flame, glow, wordmark], { opacity: 1, y: 0, scale: 1 });
      return Promise.resolve();
    }

    startSparks();

    return new Promise((resolve) => {
      timeline = gsap.timeline({ onComplete: resolve });
      timeline
        .to(strokes, {
          strokeDashoffset: 0,
          duration: 0.48,
          ease: 'power2.out',
          stagger: 0.07,
        })
        .to(glow, { opacity: 1, scale: 1.08, duration: 0.5, ease: 'power2.out' }, '-=0.2')
        .to(flame, { opacity: 1, y: -2, scale: 1, duration: 0.42, ease: 'back.out(1.6)' }, '-=0.4')
        .to(wordmark, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }, '-=0.28')
        .to({}, { duration: 0.32 }); // Brief readable brand hold matching 00:01.0-00:01.6
    });
  }

  function setProgress(ratio) {
    const clamped = Math.max(0, Math.min(1, ratio));
    gsap.to(fillEl, { scaleX: clamped, duration: 0.2, ease: 'power1.out', overwrite: true });
    if (clamped >= 1) {
      statusEl.textContent = 'Ready';
    }
  }

  function dismiss() {
    if (dismissed) return Promise.resolve();
    dismissed = true;
    sparkTweens.forEach((tw) => tw.kill());

    if (prefersReduced) {
      el.classList.add('dv-splash--hidden');
      return Promise.resolve();
    }

    // Circular iris curtain collapse matching landing_page.mp4 at 00:02.000
    return new Promise((resolve) => {
      gsap.to(el, {
        clipPath: 'circle(0% at 50% 50%)',
        opacity: 0.92,
        duration: 0.56,
        ease: 'power3.inOut',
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
    sparkTweens.forEach((tw) => tw.kill());
    sparkTweens = [];
    el.remove();
  }

  return { el, playIntro, setProgress, dismiss, destroy };
}

/**
 * Preload critical hero assets with progress reporting and safe fallback timeout.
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
