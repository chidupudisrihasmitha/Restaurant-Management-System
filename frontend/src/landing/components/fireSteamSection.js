/**
 * Phase 1G — Outlined Typography Marquees + Interactive Fire & Steam Split-Video Theatre.
 * - Single authoritative split position (0..100%)
 * - Pure GPU clip-path wipe (zero layout reflow!)
 * - Tactile 3D brass handle with pointer capture, click-to-jump & keyboard arrows/Home/End
 * - Lazy dual H.264 video loading (preload="none", IntersectionObserver play/pause, hidden tab pause)
 * - Gentle intro sweep that permanently yields to manual interaction
 */
export function createFireSteamSection({ onBookTable, onExploreVenue }) {
  const wrap = document.createElement('div');
  wrap.className = 'dv-fs-wrap';

  const makeMarquee = (text, reverse = false) => {
    const row = document.createElement('div');
    row.className = `dv-fs-marquee${reverse ? ' dv-fs-marquee--reverse' : ''}`;
    row.setAttribute('aria-hidden', 'true');
    const chunk = `<span class="dv-fs-marquee__text">${text}</span><span class="dv-fs-marquee__text dv-fs-marquee__text--accent">◆</span>`;
    row.innerHTML = `<div class="dv-fs-marquee__track">${chunk.repeat(6)}</div>`;
    return row;
  };

  const upperMarquee = makeMarquee('THE ART OF COOKING', false);
  const lowerMarquee = makeMarquee('FIRE ◆ STEAM ◆ FLAVOUR ◆ SOUL', true);

  const section = document.createElement('section');
  section.id = 'fire-steam';
  section.className = 'dv-fs';
  section.setAttribute('aria-label', 'Fire and Steam interactive cooking comparison');

  const isNarrow = window.matchMedia('(max-width: 780px)').matches;
  const firePoster = isNarrow
    ? '/assets/fire-steam/optimized/fire-poster-sm.webp'
    : '/assets/fire-steam/optimized/fire-poster.webp';
  const steamPoster = isNarrow
    ? '/assets/fire-steam/optimized/steam-poster-sm.webp'
    : '/assets/fire-steam/optimized/steam-poster.webp';

  section.innerHTML = `
    <div
      class="dv-fs__stage"
      data-fs-stage
      role="slider"
      tabindex="0"
      aria-label="Compare Fire and Steam cooking videos"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow="50"
    >
      <div class="dv-fs__layer dv-fs__layer--steam">
        <img class="dv-fs__poster" src="${steamPoster}" alt="Traditional copper handi releasing aromatic Hyderabadi dum biryani steam" loading="lazy" decoding="async" />
        <video class="dv-fs__video" data-fs-vid="steam" data-src="/assets/fire-steam/optimized/steam-loop.mp4" poster="${steamPoster}" muted loop playsinline preload="none" aria-hidden="true"></video>
      </div>

      <div class="dv-fs__layer dv-fs__layer--fire">
        <img class="dv-fs__poster" src="${firePoster}" alt="Tandoori chicken roasting over glowing clay tandoor flames" loading="lazy" decoding="async" />
        <video class="dv-fs__video" data-fs-vid="fire" data-src="/assets/fire-steam/optimized/fire-loop.mp4" poster="${firePoster}" muted loop playsinline preload="none" aria-hidden="true"></video>
      </div>

      <div class="dv-fs__scrim" aria-hidden="true"></div>

      <button type="button" class="dv-fs__toggle" data-fs-action="toggle-video" aria-label="Pause Fire and Steam videos" aria-pressed="false">❚❚</button>

      <div class="dv-fs__top">
        <h2 class="dv-fs__heading">FIRE &amp; STEAM<span>TWO ELEMENTS. ONE SOUL.</span></h2>
        <p class="dv-fs__sub">Drag across to compare live tandoor &amp; slow dum</p>
        <button type="button" class="dv-fs__cta" data-fs-action="book">BOOK A TABLE →</button>
      </div>

      <div class="dv-fs__venue-card">
        <div class="dv-fs__venue-eyebrow">COMING SOON</div>
        <div class="dv-fs__venue-title">Pick your seat in 3D</div>
        <button type="button" class="dv-fs__venue-btn" data-fs-action="venue">EXPLORE THE VENUE →</button>
      </div>

      <div class="dv-fs__label dv-fs__label--fire" aria-hidden="true">
        <div class="dv-fs__label-idx">02</div>
        <div class="dv-fs__label-word">FIRE</div>
        <div class="dv-fs__label-cap">Live Clay Tandoor</div>
      </div>

      <div class="dv-fs__label dv-fs__label--steam" aria-hidden="true">
        <div class="dv-fs__label-idx">03</div>
        <div class="dv-fs__label-word">STEAM</div>
        <div class="dv-fs__label-cap">Copper Handi Dum</div>
      </div>

      <div class="dv-fs__divider" aria-hidden="true"></div>
      <div class="dv-fs__handle" aria-hidden="true">← →</div>
    </div>
  `;

  wrap.append(upperMarquee, section, lowerMarquee);

  const stage = section.querySelector('[data-fs-stage]');
  const fireVid = section.querySelector('[data-fs-vid="fire"]');
  const steamVid = section.querySelector('[data-fs-vid="steam"]');
  const toggleBtn = section.querySelector('[data-fs-action="toggle-video"]');

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let splitPct = 50;
  let userTouched = false;
  let dragging = false;
  let videosLoaded = false;
  let userPaused = prefersReduced;
  let isVisible = false;
  let sweepRaf = 0;
  let sweepStart = 0;

  function setSplit(pct) {
    splitPct = Math.max(0, Math.min(100, pct));
    stage.style.setProperty('--split', `${splitPct.toFixed(2)}%`);
    stage.setAttribute('aria-valuenow', String(Math.round(splitPct)));
  }
  setSplit(50);

  function updateToggleUI() {
    if (!toggleBtn) return;
    toggleBtn.textContent = userPaused ? '▶' : '❚❚';
    toggleBtn.setAttribute('aria-label', userPaused ? 'Play Fire and Steam videos' : 'Pause Fire and Steam videos');
    toggleBtn.setAttribute('aria-pressed', String(userPaused));
  }
  updateToggleUI();

  function loadVideosIfNeeded() {
    if (videosLoaded || prefersReduced) return;
    [fireVid, steamVid].forEach((vid) => {
      const src = vid.getAttribute('data-src');
      if (!src) return;
      vid.src = src;
      vid.load();
      vid.addEventListener(
        'canplay',
        () => {
          vid.classList.add('dv-fs__video--ready');
          if (isVisible && !userPaused && !document.hidden) {
            vid.play().catch(() => {});
          }
        },
        { once: true }
      );
    });
    videosLoaded = true;
  }

  function syncPlayback() {
    if (!videosLoaded) return;
    [fireVid, steamVid].forEach((vid) => {
      if (isVisible && !userPaused && !document.hidden) {
        vid.play().catch(() => {});
      } else {
        vid.pause();
      }
    });
  }

  function stopSweep() {
    if (sweepRaf) {
      window.cancelAnimationFrame(sweepRaf);
      sweepRaf = 0;
    }
  }

  function runIntroSweep(now) {
    if (userTouched || !isVisible || prefersReduced || document.hidden) {
      sweepRaf = 0;
      return;
    }
    if (!sweepStart) sweepStart = now;
    const elapsed = (now - sweepStart) / 1000;
    const wave = 50 + Math.sin(elapsed * 0.9) * 16;
    setSplit(wave);
    sweepRaf = window.requestAnimationFrame(runIntroSweep);
  }

  const loadIO = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        loadVideosIfNeeded();
        loadIO.disconnect();
      }
    },
    { rootMargin: '600px 0px' }
  );
  loadIO.observe(section);

  const playIO = new IntersectionObserver(
    (entries) => {
      isVisible = Boolean(entries[0]?.intersectionRatio >= 0.15);
      upperMarquee.classList.toggle('dv-fs-marquee--paused', !isVisible || prefersReduced);
      lowerMarquee.classList.toggle('dv-fs-marquee--paused', !isVisible || prefersReduced);
      syncPlayback();
      if (isVisible && !userTouched && !prefersReduced && !sweepRaf) {
        sweepStart = 0;
        sweepRaf = window.requestAnimationFrame(runIntroSweep);
      } else if (!isVisible) {
        stopSweep();
      }
    },
    { threshold: [0, 0.15] }
  );
  playIO.observe(section);

  function updateFromClientX(clientX) {
    const r = stage.getBoundingClientRect();
    if (r.width <= 0) return;
    setSplit(((clientX - r.left) / r.width) * 100);
  }

  function onPointerDown(e) {
    if (e.target.closest('button')) return;
    userTouched = true;
    stopSweep();
    dragging = true;
    stage.classList.add('dv-fs__stage--dragging');
    stage.setPointerCapture?.(e.pointerId);
    updateFromClientX(e.clientX);
  }

  function onPointerMove(e) {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  }

  function onPointerUp() {
    dragging = false;
    stage.classList.remove('dv-fs__stage--dragging');
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      userTouched = true; stopSweep(); setSplit(splitPct - 5);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      userTouched = true; stopSweep(); setSplit(splitPct + 5);
    } else if (e.key === 'Home') {
      e.preventDefault();
      userTouched = true; stopSweep(); setSplit(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      userTouched = true; stopSweep(); setSplit(100);
    }
  }

  function onClick(e) {
    const btn = e.target.closest('[data-fs-action]');
    if (!btn) return;
    const act = btn.getAttribute('data-fs-action');
    if (act === 'book') {
      if (onBookTable) onBookTable();
    } else if (act === 'venue') {
      if (onExploreVenue) onExploreVenue();
    } else if (act === 'toggle-video') {
      userPaused = !userPaused;
      updateToggleUI();
      if (!userPaused && !videosLoaded) {
        loadVideosIfNeeded();
      } else {
        syncPlayback();
      }
    }
  }

  function onVis() {
    syncPlayback();
    if (document.hidden) stopSweep();
  }

  stage.addEventListener('pointerdown', onPointerDown);
  stage.addEventListener('pointermove', onPointerMove);
  stage.addEventListener('pointerup', onPointerUp);
  stage.addEventListener('pointercancel', onPointerUp);
  stage.addEventListener('keydown', onKeyDown);
  section.addEventListener('click', onClick);
  document.addEventListener('visibilitychange', onVis);

  function destroy() {
    stopSweep();
    loadIO.disconnect();
    playIO.disconnect();
    stage.removeEventListener('pointerdown', onPointerDown);
    stage.removeEventListener('pointermove', onPointerMove);
    stage.removeEventListener('pointerup', onPointerUp);
    stage.removeEventListener('pointercancel', onPointerUp);
    stage.removeEventListener('keydown', onKeyDown);
    section.removeEventListener('click', onClick);
    document.removeEventListener('visibilitychange', onVis);
    [fireVid, steamVid].forEach((v) => {
      v.pause();
      v.removeAttribute('src');
    });
  }

  return {
    el: wrap,
    setSplit: (pct) => { userTouched = true; stopSweep(); setSplit(pct); },
    getSplit: () => splitPct,
    getVideoState: () => ({
      loaded: videosLoaded,
      firePaused: fireVid.paused,
      steamPaused: steamVid.paused,
      userPaused,
    }),
    toggleVideo: () => toggleBtn?.click(),
    destroy,
  };
}
