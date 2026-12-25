import { NIGHT_MOODS } from '../data/phase1fData.js';

/**
 * Phase 1F Section D: "AT DINEVERSE — EVERY NIGHT HAS A MOOD."
 * - Seamless infinite CSS marquee (duplicated track marked aria-hidden="true" so
 *   zero duplicate focus targets or screen-reader announcements!)
 * - Hover / focus / tap straightens card, lifts it, fills circular arrow crimson,
 *   expands details drawer, and pauses marquee smoothly.
 * - Includes accessible Pause/Play toggle & honors prefers-reduced-motion.
 */
export function createNightMoodsSection() {
  const section = document.createElement('section');
  section.id = 'night-moods';
  section.className = 'dv-moods';
  section.setAttribute('aria-label', 'Every night has a mood gallery');

  const renderCard = (m, idx, isClone) => `
    <button
      type="button"
      class="dv-mood-card"
      data-mood-idx="${idx}"
      style="transform: rotate(${m.tilt}deg);"
      ${isClone ? 'tabindex="-1" aria-hidden="true"' : `aria-expanded="false"`}
    >
      <div class="dv-mood-card__media">
        <img
          src="${m.image}"
          srcset="${m.imageSm} 720w, ${m.image} 1200w"
          sizes="(max-width: 780px) 76vw, 22vw"
          alt="${isClone ? '' : m.alt}"
          loading="lazy"
          decoding="async"
          width="1200"
          height="900"
        />
        <span class="dv-mood-card__tag">${m.tag}</span>
      </div>
      <div class="dv-mood-card__bar">
        <h3 class="dv-mood-card__title">${m.title}</h3>
        <span class="dv-mood-card__arrow" aria-hidden="true">↗</span>
      </div>
      <div class="dv-mood-card__drawer">
        <div class="dv-mood-card__when"><span>Mood</span><span>${m.when}</span></div>
        <p class="dv-mood-card__desc">${m.desc}</p>
      </div>
    </button>`;

  const primaryHtml = NIGHT_MOODS.map((m, i) => renderCard(m, i, false)).join('');
  const cloneHtml = NIGHT_MOODS.map((m, i) => renderCard(m, i, true)).join('');

  section.innerHTML = `
    <div class="dv-moods__head">
      <div class="dv-moods__titles">
        <span class="dv-moods__eyebrow">AT DINEVERSE</span>
        <h2 class="dv-moods__title">EVERY NIGHT HAS A MOOD.</h2>
      </div>
      <button type="button" class="dv-moods__toggle" data-mood-toggle aria-pressed="false">Pause</button>
    </div>
    <div class="dv-moods__viewport">
      <div class="dv-moods__track" data-mood-track>${primaryHtml}${cloneHtml}</div>
    </div>
  `;

  const trackEl = section.querySelector('[data-mood-track]');
  const toggleBtn = section.querySelector('[data-mood-toggle]');

  let userPaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let hovered = false;
  let openIdx = -1;
  let visible = false;

  function syncPause() {
    const shouldPause = userPaused || hovered || openIdx !== -1 || !visible || document.hidden;
    trackEl.classList.toggle('dv-moods__track--paused', shouldPause);
  }

  if (userPaused && toggleBtn) {
    toggleBtn.textContent = 'Play';
    toggleBtn.setAttribute('aria-pressed', 'true');
  }

  function setOpen(idx) {
    openIdx = openIdx === idx ? -1 : idx;
    section.querySelectorAll('.dv-mood-card').forEach((card) => {
      const match = Number(card.getAttribute('data-mood-idx')) === openIdx && openIdx !== -1;
      card.classList.toggle('dv-mood-card--open', match);
      if (card.hasAttribute('aria-expanded')) {
        card.setAttribute('aria-expanded', String(match));
      }
    });
    syncPause();
  }

  const io = new IntersectionObserver(
    (entries) => {
      visible = Boolean(entries[0]?.isIntersecting);
      syncPause();
    },
    { threshold: 0.05 }
  );
  io.observe(section);

  function onClick(e) {
    if (e.target.closest('[data-mood-toggle]')) {
      userPaused = !userPaused;
      toggleBtn.textContent = userPaused ? 'Play' : 'Pause';
      toggleBtn.setAttribute('aria-pressed', String(userPaused));
      syncPause();
      return;
    }
    const card = e.target.closest('.dv-mood-card');
    if (card) {
      setOpen(Number(card.getAttribute('data-mood-idx')));
    }
  }

  function onEnter() { hovered = true; syncPause(); }
  function onLeave() { hovered = false; syncPause(); }
  function onVis() { syncPause(); }

  section.addEventListener('click', onClick);
  section.addEventListener('pointerenter', onEnter);
  section.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', onVis);

  function destroy() {
    io.disconnect();
    section.removeEventListener('click', onClick);
    section.removeEventListener('pointerenter', onEnter);
    section.removeEventListener('pointerleave', onLeave);
    document.removeEventListener('visibilitychange', onVis);
  }

  return {
    section,
    setOpen,
    getOpenIndex: () => openIdx,
    getCardCount: () => NIGHT_MOODS.length,
    destroy,
  };
}
