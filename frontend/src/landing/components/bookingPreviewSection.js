import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BRAND_CONFIG } from '../../shared/brandConfig.js';
import { DISH_PRICES } from '../data/menuPrices.js';
import { PREORDER_STORAGE_KEY } from '../data/tableMenu.js';
import { BOOKING_TIME_SLOTS, BOOKING_ZONES } from '../data/bookingPreviewData.js';

gsap.registerPlugin(ScrollTrigger);

function getKolkataNow() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return {
    year: Number(map.year),
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour),
    minute: Number(map.minute),
    isoDate: `${map.year}-${map.month}-${map.day}`,
  };
}

function buildUpcomingDates(daysCount = 7) {
  const now = getKolkataNow();
  const base = new Date(Date.UTC(now.year, now.month - 1, now.day));
  const list = [];
  for (let i = 0; i < daysCount; i++) {
    const d = new Date(base.getTime() + i * 86400000);
    const iso = d.toISOString().slice(0, 10);
    const wk = new Intl.DateTimeFormat('en-IN', { weekday: 'short', timeZone: 'UTC' }).format(d);
    const md = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(d);
    list.push({
      iso,
      isToday: i === 0,
      label: i === 0 ? `Today · ${md}` : `${wk} · ${md}`,
    });
  }
  return list;
}

function readPreorderRepriced() {
  try {
    const raw = window.sessionStorage.getItem(PREORDER_STORAGE_KEY);
    if (!raw) return { count: 0, total: 0, unique: 0 };
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.items)) return { count: 0, total: 0, unique: 0 };
    let count = 0;
    let total = 0;
    let unique = 0;
    for (const it of parsed.items) {
      const price = DISH_PRICES[it.id];
      const qty = Math.floor(Number(it.qty) || 0);
      if (price && qty > 0) {
        count += qty;
        total += price * qty;
        unique += 1;
      }
    }
    return { count, total, unique };
  } catch {
    return { count: 0, total: 0, unique: 0 };
  }
}

/**
 * Phase 1E Section B: Inline Booking Preview Card.
 * - 4 seating zones with smooth decoded crossfade/scale transitions
 * - Dynamic Asia/Kolkata dates & past-time disabled slots
 * - Guest stepper (1..12, default 2)
 * - Live pre-order summary synced directly from dineverse_preorder_v1 + menuPrices.js
 * - Honest preview-only CTA (no fake reservation confirmation or ID!)
 */
export function createBookingPreviewSection({ onScrollToTable, onToast }) {
  const dates = buildUpcomingDates(7);
  const now = getKolkataNow();

  let selectedDate = dates[0].iso;
  let selectedZoneId = BOOKING_ZONES[0].id;
  let guests = 2;

  const isSlotPast = (dateIso, hour24) => {
    if (dateIso !== now.isoDate) return false;
    return hour24 <= now.hour;
  };

  let selectedTimeId =
    BOOKING_TIME_SLOTS.find((s) => !isSlotPast(selectedDate, s.hour24))?.id ||
    BOOKING_TIME_SLOTS[BOOKING_TIME_SLOTS.length - 1].id;

  const section = document.createElement('section');
  section.id = 'book-preview';
  section.className = 'dv-booking';
  section.setAttribute('aria-label', 'Book a table preview');

  const imgsHtml = BOOKING_ZONES.map(
    (z, i) => `
      <img
        class="dv-booking__img${i === 0 ? ' dv-booking__img--active' : ''}"
        data-zone-img="${z.id}"
        src="${z.image}"
        srcset="${z.imageSm} 720w, ${z.image} 1200w"
        sizes="(max-width: 1020px) 100vw, 42vw"
        alt="${z.alt}"
        loading="lazy"
        decoding="async"
        width="1200"
        height="900"
        style="object-position: ${z.objectPosition};"
      />`
  ).join('');

  const dateChipsHtml = dates
    .map(
      (d, i) => `<button type="button" class="dv-bk-chip${i === 0 ? ' dv-bk-chip--active' : ''}" data-bk-date="${d.iso}">${d.label}</button>`
    )
    .join('');

  const timeChipsHtml = BOOKING_TIME_SLOTS.map(
    (t) => `<button type="button" class="dv-bk-chip${t.id === selectedTimeId ? ' dv-bk-chip--active' : ''}" data-bk-time="${t.id}" ${isSlotPast(selectedDate, t.hour24) ? 'disabled' : ''}>${t.label}</button>`
  ).join('');

  const zoneChipsHtml = BOOKING_ZONES.map(
    (z, i) => `
      <button type="button" class="dv-zone-chip${i === 0 ? ' dv-zone-chip--active' : ''}" data-bk-zone="${z.id}">
        <img src="${z.imageSm}" alt="" loading="lazy" decoding="async" />
        <span>${z.label}</span>
      </button>`
  ).join('');

  const firstZone = BOOKING_ZONES[0];

  section.innerHTML = `
    <div class="dv-booking__card" data-bk-card>
      <div class="dv-booking__media">
        ${imgsHtml}
        <div class="dv-booking__scrim" aria-hidden="true"></div>
        <div class="dv-booking__zone-caption">
          <div class="dv-booking__zone-idx" data-bk-zidx>${firstZone.index} · SEATING ZONE</div>
          <h3 class="dv-booking__zone-name" data-bk-zname>${firstZone.label}</h3>
          <p class="dv-booking__zone-desc" data-bk-zdesc>${firstZone.description}</p>
        </div>
      </div>

      <div class="dv-booking__panel">
        <div>
          <span class="dv-booking__eyebrow">RESERVE AN EVENING</span>
          <h2 class="dv-booking__title">BOOK A TABLE<span class="dv-booking__dot">.</span></h2>
          <p class="dv-booking__sub">Good food. Great company. A table waiting for your next memorable evening.</p>
        </div>

        <div class="dv-booking__group">
          <span class="dv-booking__label">Date (IST Preview)</span>
          <div class="dv-booking__chips" role="group" aria-label="Select date">${dateChipsHtml}</div>
        </div>

        <div class="dv-booking__group">
          <span class="dv-booking__label">Time</span>
          <div class="dv-booking__chips" role="group" aria-label="Select time">${timeChipsHtml}</div>
        </div>

        <div class="dv-booking__group">
          <span class="dv-booking__label">Seating Zone</span>
          <div class="dv-booking__zones" role="group" aria-label="Select seating zone">${zoneChipsHtml}</div>
        </div>

        <div class="dv-booking__row">
          <div class="dv-stepper" role="group" aria-label="Number of guests">
            <button type="button" class="dv-stepper__btn" data-bk-guests="-1" aria-label="Decrease guests">−</button>
            <span class="dv-stepper__val" data-bk-guests-val>2 Guests</span>
            <button type="button" class="dv-stepper__btn" data-bk-guests="1" aria-label="Increase guests">+</button>
          </div>

          <div class="dv-booking__preorder" data-bk-preorder>
            <span data-bk-preorder-text>No dishes pre-selected yet.</span>
            <button type="button" class="dv-booking__preorder-link" data-bk-action="edit-table">Set Table</button>
          </div>
        </div>

        <div class="dv-booking__cta-row">
          <button type="button" class="dv-booking__cta" data-bk-action="submit">
            <span>BOOK A TABLE</span>
            <span aria-hidden="true">→</span>
          </button>
          <span class="dv-booking__note">Preview only · Live reservations &amp; 3D seating open in a later phase.</span>
        </div>
      </div>
    </div>
  `;

  const zoneIdxEl = section.querySelector('[data-bk-zidx]');
  const zoneNameEl = section.querySelector('[data-bk-zname]');
  const zoneDescEl = section.querySelector('[data-bk-zdesc]');
  const guestsValEl = section.querySelector('[data-bk-guests-val]');
  const decBtn = section.querySelector('[data-bk-guests="-1"]');
  const incBtn = section.querySelector('[data-bk-guests="1"]');
  const preorderTextEl = section.querySelector('[data-bk-preorder-text]');

  function refreshPreorder() {
    const info = readPreorderRepriced();
    if (!preorderTextEl) return;
    if (info.count <= 0) {
      preorderTextEl.textContent = 'No dishes pre-selected yet.';
    } else {
      preorderTextEl.textContent = `${info.count} item${info.count > 1 ? 's' : ''} (${info.unique} dish${info.unique > 1 ? 'es' : ''}) · Est. ${BRAND_CONFIG.currency}${info.total.toLocaleString('en-IN')}`;
    }
  }
  refreshPreorder();

  function refreshTimeChips() {
    const chips = [...section.querySelectorAll('[data-bk-time]')];
    let currentStillValid = false;
    chips.forEach((btn) => {
      const id = btn.getAttribute('data-bk-time');
      const slot = BOOKING_TIME_SLOTS.find((s) => s.id === id);
      const past = slot ? isSlotPast(selectedDate, slot.hour24) : false;
      btn.disabled = past;
      if (id === selectedTimeId && !past) currentStillValid = true;
    });
    if (!currentStillValid) {
      const firstOpen = BOOKING_TIME_SLOTS.find((s) => !isSlotPast(selectedDate, s.hour24));
      if (firstOpen) selectedTimeId = firstOpen.id;
    }
    chips.forEach((btn) => {
      btn.classList.toggle('dv-bk-chip--active', btn.getAttribute('data-bk-time') === selectedTimeId);
    });
  }

  function selectZone(zoneId) {
    const zone = BOOKING_ZONES.find((z) => z.id === zoneId);
    if (!zone) return;
    selectedZoneId = zone.id;
    section.querySelectorAll('[data-bk-zone]').forEach((b) => {
      b.classList.toggle('dv-zone-chip--active', b.getAttribute('data-bk-zone') === zoneId);
    });

    const targetImg = section.querySelector(`[data-zone-img="${zoneId}"]`);
    const swap = () => {
      section.querySelectorAll('.dv-booking__img').forEach((img) => {
        img.classList.toggle('dv-booking__img--active', img.getAttribute('data-zone-img') === zoneId);
      });
      if (zoneIdxEl) zoneIdxEl.textContent = `${zone.index} · SEATING ZONE`;
      if (zoneNameEl) zoneNameEl.textContent = zone.label;
      if (zoneDescEl) zoneDescEl.textContent = zone.description;
    };

    if (targetImg && typeof targetImg.decode === 'function') {
      targetImg.decode().then(swap).catch(swap);
    } else {
      swap();
    }
  }

  function setGuests(next) {
    guests = Math.max(1, Math.min(12, next));
    if (guestsValEl) guestsValEl.textContent = `${guests} Guest${guests > 1 ? 's' : ''}`;
    if (decBtn) decBtn.disabled = guests <= 1;
    if (incBtn) incBtn.disabled = guests >= 12;
  }
  setGuests(2);

  function onClick(e) {
    const dateBtn = e.target.closest('[data-bk-date]');
    if (dateBtn) {
      selectedDate = dateBtn.getAttribute('data-bk-date');
      section.querySelectorAll('[data-bk-date]').forEach((b) => b.classList.toggle('dv-bk-chip--active', b === dateBtn));
      refreshTimeChips();
      return;
    }
    const timeBtn = e.target.closest('[data-bk-time]');
    if (timeBtn && !timeBtn.disabled) {
      selectedTimeId = timeBtn.getAttribute('data-bk-time');
      section.querySelectorAll('[data-bk-time]').forEach((b) => b.classList.toggle('dv-bk-chip--active', b === timeBtn));
      return;
    }
    const zoneBtn = e.target.closest('[data-bk-zone]');
    if (zoneBtn) {
      selectZone(zoneBtn.getAttribute('data-bk-zone'));
      return;
    }
    const stepBtn = e.target.closest('[data-bk-guests]');
    if (stepBtn && !stepBtn.disabled) {
      setGuests(guests + Number(stepBtn.getAttribute('data-bk-guests')));
      return;
    }
    const actBtn = e.target.closest('[data-bk-action]');
    if (actBtn) {
      const act = actBtn.getAttribute('data-bk-action');
      if (act === 'edit-table') {
        if (onScrollToTable) onScrollToTable();
      } else if (act === 'submit') {
        const z = BOOKING_ZONES.find((x) => x.id === selectedZoneId);
        const t = BOOKING_TIME_SLOTS.find((x) => x.id === selectedTimeId);
        if (onToast) {
          onToast(
            `Preview saved: ${guests} guest${guests > 1 ? 's' : ''}, ${z?.label || ''}, ${selectedDate} at ${t?.label || ''}. Live reservations launch in a future phase.`
          );
        }
      }
    }
  }

  section.addEventListener('click', onClick);
  window.addEventListener('dineverse:preorder-change', refreshPreorder);

  // Refined entrance animation
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let entranceTl = null;
  if (!prefersReduced) {
    entranceTl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: 'top 82%',
        once: true,
      },
    });
    entranceTl.from(section.querySelector('[data-bk-card]'), {
      y: 34,
      opacity: 0,
      duration: 0.65,
      ease: 'power3.out',
      clearProps: 'transform',
    });
  }

  function destroy() {
    if (entranceTl) {
      if (entranceTl.scrollTrigger) entranceTl.scrollTrigger.kill();
      entranceTl.kill();
    }
    section.removeEventListener('click', onClick);
    window.removeEventListener('dineverse:preorder-change', refreshPreorder);
  }

  return {
    section,
    selectZone,
    setGuests,
    refreshPreorder,
    getState: () => ({
      selectedDate,
      selectedTimeId,
      selectedZoneId,
      guests,
      preorder: readPreorderRepriced(),
    }),
    destroy,
  };
}
