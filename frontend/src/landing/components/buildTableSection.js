import { BRAND_CONFIG } from '../../shared/brandConfig.js';
import { MENU_BY_ID, PREORDER_STORAGE_KEY, TABLE_CATEGORIES, TABLE_MENU } from '../data/tableMenu.js';
import { animatePlateFlight, animatePlateOut, animateTabRowsIn, pulseElement, reflowTablePlates, setupBuildTableEntrance } from '../animations/buildTableMotion.js';

const MAX_VISIBLE_PLATES = 8;

function formatINR(amount) {
  return `${BRAND_CONFIG.currency}${amount.toLocaleString('en-IN')}`;
}

/**
 * Deterministic polar/geometric plate slots inside the inner linen circle.
 * Returns normalized offsets relative to inner circle center (x, y in -1..1 of R_in)
 * plus normalized plate diameter fraction (of inner circle diameter D_in).
 */
export function getTableSlotLayout(count) {
  const n = Math.min(count, MAX_VISIBLE_PLATES);
  if (n <= 0) return [];
  if (n === 1) return [{ x: 0, y: 0, size: 0.46 }];
  if (n === 2) return [{ x: -0.42, y: 0, size: 0.39 }, { x: 0.42, y: 0, size: 0.39 }];
  if (n === 3) {
    return [
      { x: 0, y: -0.40, size: 0.36 },
      { x: -0.40, y: 0.30, size: 0.36 },
      { x: 0.40, y: 0.30, size: 0.36 },
    ];
  }
  if (n === 4) {
    return [
      { x: -0.35, y: -0.33, size: 0.33 },
      { x: 0.35, y: -0.33, size: 0.33 },
      { x: -0.35, y: 0.33, size: 0.33 },
      { x: 0.35, y: 0.33, size: 0.33 },
    ];
  }
  if (n === 5) {
    // Verified pentagon ring matching 02-set-your-own-table.png!
    return Array.from({ length: 5 }, (_, i) => {
      const a = ((-90 + i * 72) * Math.PI) / 180;
      return { x: Math.cos(a) * 0.50, y: Math.sin(a) * 0.50, size: 0.31 };
    });
  }
  const ringR = n === 6 ? 0.54 : n === 7 ? 0.555 : 0.56;
  const size = n === 6 ? 0.275 : n === 7 ? 0.25 : 0.228;
  return Array.from({ length: n }, (_, i) => {
    const a = ((-90 + i * (360 / n)) * Math.PI) / 180;
    return { x: Math.cos(a) * ringR, y: Math.sin(a) * ringR, size };
  });
}

function loadSavedOrder() {
  try {
    const raw = window.sessionStorage.getItem(PREORDER_STORAGE_KEY);
    if (!raw) return new Map();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.items)) return new Map();
    const map = new Map();
    for (const entry of parsed.items) {
      if (entry && MENU_BY_ID[entry.id] && Number(entry.qty) > 0) {
        map.set(entry.id, Math.floor(Number(entry.qty)));
      }
    }
    return map;
  } catch {
    return new Map();
  }
}

function saveOrder(orderMap) {
  try {
    const items = [];
    let total = 0;
    let count = 0;
    for (const [id, qty] of orderMap.entries()) {
      const d = MENU_BY_ID[id];
      if (!d || qty <= 0) continue;
      items.push({ id, name: d.name, price: d.price, qty, subtotal: d.price * qty });
      total += d.price * qty;
      count += qty;
    }
    window.sessionStorage.setItem(
      PREORDER_STORAGE_KEY,
      JSON.stringify({ currency: BRAND_CONFIG.currency, count, total, items, updatedAt: Date.now() })
    );
    window.dispatchEvent(new CustomEvent('dineverse:preorder-change'));
    return { count, total, items };
  } catch {
    return { count: 0, total: 0, items: [] };
  }
}

export function createBuildTableSection({ onToast }) {
  const orderMap = loadSavedOrder(); // Starts empty on fresh session!
  let activeCategory = TABLE_CATEGORIES[0].id;
  const plateNodes = new Map(); // dishId -> HTMLElement

  const section = document.createElement('section');
  section.id = 'set-your-table';
  section.className = 'dv-build';
  section.setAttribute('aria-label', 'Set your own table interactive menu');

  const tabsHtml = TABLE_CATEGORIES.map(
    (cat, i) => `
      <button
        type="button"
        class="dv-build__tab${i === 0 ? ' dv-build__tab--active' : ''}"
        data-cat-id="${cat.id}"
        role="tab"
        aria-selected="${i === 0}"
      >${cat.label}</button>`
  ).join('');

  section.innerHTML = `
    <div class="dv-build__table-col" data-bt-reveal>
      <div class="dv-build__table-rim">
        <div class="dv-build__table-linen" data-bt-linen>
          <div class="dv-build__empty" data-bt-empty>
            <div class="dv-build__empty-ring">
              <div class="dv-build__empty-title">Your Table</div>
              <div class="dv-build__empty-sub">Tap + to place a dish</div>
            </div>
          </div>
          <div class="dv-build__plates" data-bt-plates aria-label="Selected dishes placed on table"></div>
          <div class="dv-build__overflow-pill" data-bt-overflow></div>
        </div>
      </div>
    </div>

    <div class="dv-build__menu-col">
      <h2 class="dv-build__title" data-bt-reveal>
        <span>SET YOUR OWN</span>
        <span>TABLE</span>
      </h2>
      <div class="dv-build__tabs" role="tablist" aria-label="Menu categories" data-bt-reveal>${tabsHtml}</div>
      <div class="dv-build__list" data-bt-list></div>
    </div>

    <div class="dv-build__ticket-col" data-bt-reveal>
      <aside class="dv-ticket" aria-label="Your table pre-order receipt">
        <div class="dv-ticket__head">
          <div class="dv-ticket__meta-row">
            <span class="dv-ticket__count" data-bt-count>— 0 ITEMS</span>
            <button type="button" class="dv-ticket__clear" data-bt-action="clear" disabled>CLEAR TABLE</button>
          </div>
          <h3 class="dv-ticket__title">YOUR TABLE</h3>
        </div>
        <div class="dv-ticket__body" data-bt-receipt></div>
        <div class="dv-ticket__perf" aria-hidden="true"><span class="dv-ticket__perf-line"></span></div>
        <div class="dv-ticket__stub">
          <div class="dv-ticket__total-row">
            <span class="dv-ticket__total-label">TOTAL</span>
            <span class="dv-ticket__total-val" data-bt-total>₹0</span>
          </div>
          <button type="button" class="dv-ticket__cta" data-bt-action="order">
            <span>ORDER WITH MY BOOKING</span>
            <span class="dv-ticket__cta-arrow" aria-hidden="true">→</span>
          </button>
        </div>
      </aside>
    </div>

    <div class="dv-mobile-bar" data-bt-mobile-bar>
      <div class="dv-mobile-bar__total">
        <span class="dv-mobile-bar__label" data-bt-mobile-count>0 ITEMS</span>
        <span class="dv-mobile-bar__val" data-bt-mobile-total>₹0</span>
      </div>
      <button type="button" class="dv-mobile-bar__cta" data-bt-action="order">ORDER WITH MY BOOKING</button>
    </div>
  `;

  const linenEl = section.querySelector('[data-bt-linen]');
  const platesEl = section.querySelector('[data-bt-plates]');
  const emptyEl = section.querySelector('[data-bt-empty]');
  const overflowEl = section.querySelector('[data-bt-overflow]');
  const listEl = section.querySelector('[data-bt-list]');
  const receiptEl = section.querySelector('[data-bt-receipt]');
  const countEl = section.querySelector('[data-bt-count]');
  const clearBtn = section.querySelector('[data-bt-action="clear"]');
  const totalEl = section.querySelector('[data-bt-total]');
  const mobCountEl = section.querySelector('[data-bt-mobile-count]');
  const mobTotalEl = section.querySelector('[data-bt-mobile-total]');
  const tabBtns = [...section.querySelectorAll('[data-cat-id]')];

  function renderMenuRows(animate = false) {
    const items = TABLE_MENU.filter((d) => d.category === activeCategory);
    listEl.innerHTML = items
      .map((dish) => {
        const qty = orderMap.get(dish.id) || 0;
        return `
          <article class="dv-menu-row${qty > 0 ? ' dv-menu-row--selected' : ''}" data-row-id="${dish.id}">
            <div class="dv-menu-row__thumb-wrap">
              <img class="dv-menu-row__thumb" src="${dish.imageSm}" alt="${dish.name}" width="144" height="144" loading="lazy" decoding="async" />
              <span class="dv-menu-row__count${qty > 0 ? ' dv-menu-row__count--visible' : ''}" data-row-count="${dish.id}">${qty}</span>
            </div>
            <div class="dv-menu-row__info">
              <div class="dv-menu-row__head">
                <h3 class="dv-menu-row__name">${dish.name}</h3>
                <span class="dv-menu-row__dot${dish.dietary === 'veg' ? ' dv-menu-row__dot--veg' : ''}" aria-label="${dish.dietary === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}"></span>
              </div>
              <p class="dv-menu-row__desc">${dish.description}</p>
            </div>
            <span class="dv-menu-row__price">${formatINR(dish.price)}</span>
            <button type="button" class="dv-menu-row__add" data-add-id="${dish.id}" aria-label="Add ${dish.name}">+</button>
          </article>`;
      })
      .join('');
    if (animate) {
      animateTabRowsIn(listEl.querySelectorAll('.dv-menu-row'));
    }
  }

  function updateRowCounts() {
    listEl.querySelectorAll('[data-row-id]').forEach((row) => {
      const id = row.dataset.rowId;
      const qty = orderMap.get(id) || 0;
      row.classList.toggle('dv-menu-row--selected', qty > 0);
      const badge = row.querySelector(`[data-row-count="${id}"]`);
      if (badge) {
        badge.textContent = String(qty);
        badge.classList.toggle('dv-menu-row__count--visible', qty > 0);
      }
    });
  }

  function renderReceipt() {
    const { count, total, items } = saveOrder(orderMap);
    countEl.textContent = `— ${count} ${count === 1 ? 'ITEM' : 'ITEMS'}`;
    mobCountEl.textContent = `${count} ${count === 1 ? 'ITEM' : 'ITEMS'}`;
    const totalStr = formatINR(total);
    if (totalEl.textContent !== totalStr) {
      totalEl.textContent = totalStr;
      mobTotalEl.textContent = totalStr;
      pulseElement(totalEl, 1.09);
    }
    clearBtn.disabled = count === 0;

    if (!items.length) {
      receiptEl.innerHTML = `<div class="dv-ticket__empty">Your table is waiting.<br/>Tap <strong>+</strong> on any dish to begin.</div>`;
      return;
    }

    receiptEl.innerHTML = items
      .map(
        (it) => `
          <div class="dv-ticket__row" data-ticket-id="${it.id}">
            <span class="dv-ticket__item-name">${it.qty > 1 ? `<span class="dv-ticket__item-qty">${it.qty} ×</span>` : ''}${MENU_BY_ID[it.id].shortName}</span>
            <span class="dv-ticket__item-price">${formatINR(it.subtotal)}</span>
            <button type="button" class="dv-ticket__dec" data-dec-id="${it.id}" aria-label="Remove one ${it.name}">−</button>
          </div>`
      )
      .join('');
  }

  function syncTablePlates({ newDishId = null, sourceThumbRect = null, animateReflow = true } = {}) {
    const uniqueIds = [...orderMap.keys()];
    emptyEl.classList.toggle('dv-build__empty--hidden', uniqueIds.length > 0);

    const visibleIds = uniqueIds.slice(0, MAX_VISIBLE_PLATES);
    const hiddenCount = Math.max(0, uniqueIds.length - MAX_VISIBLE_PLATES);
    overflowEl.textContent = hiddenCount > 0 ? `+${hiddenCount} more ${hiddenCount === 1 ? 'dish' : 'dishes'} on receipt` : '';
    overflowEl.classList.toggle('dv-build__overflow-pill--visible', hiddenCount > 0);

    // Remove plates no longer in visibleIds
    for (const [id, node] of plateNodes.entries()) {
      if (!visibleIds.includes(id)) {
        plateNodes.delete(id);
        animatePlateOut(node);
      }
    }

    const linenRect = linenEl.getBoundingClientRect();
    const dIn = Math.max(200, linenRect.width);
    const rIn = dIn * 0.5;
    const layout = getTableSlotLayout(visibleIds.length);
    const targets = [];

    visibleIds.forEach((id, i) => {
      const slot = layout[i];
      const dish = MENU_BY_ID[id];
      const qty = orderMap.get(id) || 0;
      const platePx = Math.round(dIn * slot.size);
      const tx = slot.x * rIn;
      const ty = slot.y * rIn;

      let node = plateNodes.get(id);
      const isNew = !node;
      if (isNew) {
        node = document.createElement('div');
        node.className = 'dv-placed';
        node.dataset.placedId = id;
        node.setAttribute('role', 'button');
        node.setAttribute('tabindex', '0');
        node.setAttribute('aria-label', `Highlight ${dish.name} in menu`);
        node.innerHTML = `
          <img class="dv-placed__img" src="${dish.imageSm}" alt="${dish.name}" width="256" height="256" decoding="async" draggable="false" />
          <span class="dv-placed__badge" data-plate-badge>× ${qty}</span>
        `;
        platesEl.appendChild(node);
        plateNodes.set(id, node);
      }

      const badge = node.querySelector('[data-plate-badge]');
      badge.textContent = `× ${qty}`;
      badge.classList.toggle('dv-placed__badge--visible', qty > 1);

      node.style.width = `${platePx}px`;
      node.style.height = `${platePx}px`;
      node.style.marginLeft = `${-platePx / 2}px`;
      node.style.marginTop = `${-platePx / 2}px`;

      if (isNew && id === newDishId && sourceThumbRect) {
        const destX = linenRect.left + rIn + tx;
        const destY = linenRect.top + rIn + ty;
        animatePlateFlight({
          dish,
          sourceRect: sourceThumbRect,
          destCenter: { x: destX, y: destY },
          destSize: platePx,
          realNode: node,
          tx,
          ty,
        });
      } else {
        targets.push({ node, tx, ty, isNew });
      }
    });

    if (targets.length) {
      reflowTablePlates(targets, animateReflow);
    }
  }

  function addDish(id, sourceThumbEl = null) {
    if (!MENU_BY_ID[id]) return;
    const prevQty = orderMap.get(id) || 0;
    const nextQty = prevQty + 1;
    orderMap.set(id, nextQty);

    const isNewPlate = prevQty === 0;
    const thumbRect = isNewPlate && sourceThumbEl ? sourceThumbEl.getBoundingClientRect() : null;

    updateRowCounts();
    renderReceipt();
    syncTablePlates({ newDishId: isNewPlate ? id : null, sourceThumbRect: thumbRect, animateReflow: true });

    if (!isNewPlate && plateNodes.has(id)) {
      pulseElement(plateNodes.get(id), 1.07);
    }
  }

  function decrementDish(id) {
    const qty = orderMap.get(id) || 0;
    if (qty <= 0) return;
    if (qty <= 1) orderMap.delete(id);
    else orderMap.set(id, qty - 1);

    updateRowCounts();
    renderReceipt();
    syncTablePlates({ animateReflow: true });
  }

  function clearTable() {
    if (!orderMap.size) return;
    orderMap.clear();
    updateRowCounts();
    renderReceipt();
    syncTablePlates({ animateReflow: true });
    onToast?.('Table cleared.');
  }

  function highlightDish(id) {
    const dish = MENU_BY_ID[id];
    if (!dish) return;
    if (activeCategory !== dish.category) {
      activeCategory = dish.category;
      tabBtns.forEach((btn) => {
        const match = btn.dataset.catId === activeCategory;
        btn.classList.toggle('dv-build__tab--active', match);
        btn.setAttribute('aria-selected', String(match));
      });
      renderMenuRows(false);
    }
    const row = listEl.querySelector(`[data-row-id="${id}"]`);
    const tRow = receiptEl.querySelector(`[data-ticket-id="${id}"]`);
    const pNode = plateNodes.get(id);
    if (row) {
      row.classList.add('dv-menu-row--pulse');
      row.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      window.setTimeout(() => row.classList.remove('dv-menu-row--pulse'), 1400);
    }
    if (tRow) {
      tRow.classList.add('dv-ticket__row--pulse');
      tRow.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      window.setTimeout(() => tRow.classList.remove('dv-ticket__row--pulse'), 1400);
    }
    if (pNode) {
      pNode.classList.add('dv-placed--highlight');
      pulseElement(pNode, 1.08);
      window.setTimeout(() => pNode.classList.remove('dv-placed--highlight'), 900);
    }
  }

  function onClick(e) {
    const tabBtn = e.target.closest('[data-cat-id]');
    if (tabBtn) {
      const nextCat = tabBtn.dataset.catId;
      if (nextCat === activeCategory) return;
      activeCategory = nextCat;
      tabBtns.forEach((b) => {
        const active = b.dataset.catId === activeCategory;
        b.classList.toggle('dv-build__tab--active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderMenuRows(true);
      return;
    }

    const addBtn = e.target.closest('[data-add-id]');
    if (addBtn) {
      const id = addBtn.dataset.addId;
      const thumb = addBtn.closest('[data-row-id]')?.querySelector('.dv-menu-row__thumb') || addBtn;
      addDish(id, thumb);
      return;
    }

    const decBtn = e.target.closest('[data-dec-id]');
    if (decBtn) {
      decrementDish(decBtn.dataset.decId);
      return;
    }

    const actionBtn = e.target.closest('[data-bt-action]');
    if (actionBtn) {
      const act = actionBtn.dataset.btAction;
      if (act === 'clear') clearTable();
      else if (act === 'order') {
        const saved = saveOrder(orderMap);
        if (!saved.count) {
          onToast?.('Add at least one dish before attaching to your booking.');
        } else {
          onToast?.(`Pre-order saved (${formatINR(saved.total)} · ${saved.count} items). Booking submission unlocks in a later phase.`);
        }
      }
      return;
    }

    const placed = e.target.closest('[data-placed-id]');
    if (placed) {
      highlightDish(placed.dataset.placedId);
    }
  }

  function onKeyDown(e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset?.placedId) {
      e.preventDefault();
      highlightDish(e.target.dataset.placedId);
    }
  }

  let resizeTimer = null;
  function onResize() {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => syncTablePlates({ animateReflow: false }), 100);
  }

  // Initial render
  renderMenuRows(false);
  renderReceipt();
  // Defer initial plate layout slightly until CSS grid width settles
  window.requestAnimationFrame(() => syncTablePlates({ animateReflow: false }));

  section.addEventListener('click', onClick);
  section.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', onResize);
  const revertEntrance = setupBuildTableEntrance(section);

  function destroy() {
    if (resizeTimer) window.clearTimeout(resizeTimer);
    revertEntrance();
    section.removeEventListener('click', onClick);
    section.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', onResize);
    section.remove();
  }

  return {
    section,
    addDish: (id) => addDish(id, listEl.querySelector(`[data-row-id="${id}"] .dv-menu-row__thumb`)),
    decrementDish,
    clearTable,
    setCategory: (catId) => {
      const btn = section.querySelector(`[data-cat-id="${catId}"]`);
      btn?.click();
    },
    getOrder: () => saveOrder(orderMap),
    getActiveCategory: () => activeCategory,
    getVisiblePlateCount: () => plateNodes.size,
    destroy,
  };
}
