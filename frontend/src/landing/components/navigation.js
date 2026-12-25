import { BRAND_CONFIG } from '../../shared/brandConfig.js';

/**
 * Floating pill navigation bar matching the reference composition.
 * Unimplemented sections provide honest non-breaking feedback without dead routes.
 */
export function createNavigation({ onToast, onNavigateAuth }) {
  const wrap = document.createElement('header');
  wrap.className = 'dv-nav-wrap';

  const navLinksHtml = BRAND_CONFIG.navLinks
    .map(
      (item) => `
        <li>
          <a
            href="${item.href}"
            class="dv-nav__link${item.active ? ' dv-nav__link--active' : ''}"
            data-nav-id="${item.id}"
            data-available="${item.available}"
            data-phase="${item.targetPhase || ''}"
            ${item.active ? 'aria-current="page"' : ''}
          >${item.label}</a>
        </li>`
    )
    .join('');

  const actionsHtml = BRAND_CONFIG.navActions
    .map((action) => {
      if (action.variant === 'primary') {
        return `
          <button
            type="button"
            class="dv-btn-nav dv-btn-nav--primary"
            data-action-id="${action.id}"
            data-phase="${action.targetPhase || ''}"
          >
            <span>${action.label}</span>
            <span class="dv-btn-nav__arrow" aria-hidden="true">→</span>
          </button>`;
      }
      if (action.variant === 'ghost' && action.route) {
        return `
          <a
            href="${action.route}"
            class="dv-btn-nav dv-btn-nav--ghost"
            data-action-id="${action.id}"
            data-route="${action.route}"
          >${action.label}</a>`;
      }
      return `
        <button
          type="button"
          class="dv-btn-nav dv-btn-nav--outline"
          data-action-id="${action.id}"
          data-phase="${action.targetPhase || ''}"
        >${action.label}</button>`;
    })
    .join('');

  wrap.innerHTML = `
    <nav class="dv-nav" aria-label="Primary navigation">
      <a href="#home" class="dv-nav__brand" aria-label="${BRAND_CONFIG.name} home">
        <svg class="dv-nav__logo-mark" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="16.5" stroke="rgba(254,213,87,0.6)" stroke-width="1.2"/>
          <path d="M18 7C20.5 12 24 14 23 20C22.4 23.2 20 25 17.8 25C15.2 25 13 22.8 13.4 18.8C13.8 15 16.2 12.6 18 7Z" fill="url(#dvNavFlame)"/>
          <path d="M9.5 23.5C11.5 27 14.5 28.5 18 28.5C21.5 28.5 24.5 27 26.5 23.5" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/>
          <defs>
            <linearGradient id="dvNavFlame" x1="18" y1="7" x2="18" y2="25" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#FFE070"/>
              <stop offset="100%" stop-color="#EB5E28"/>
            </linearGradient>
          </defs>
        </svg>
        <span class="dv-nav__logo-text">
          <span>${BRAND_CONFIG.wordmarkTop}</span>
          <span class="accent">${BRAND_CONFIG.wordmarkBottom}</span>
        </span>
      </a>

      <ul class="dv-nav__links">${navLinksHtml}</ul>

      <div class="dv-nav__actions">${actionsHtml}</div>

      <button
        type="button"
        class="dv-nav__toggle"
        aria-label="Toggle navigation menu"
        aria-expanded="false"
        aria-controls="dv-mobile-drawer"
      >
        <svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden="true">
          <path d="M1 2H17M1 7H17M1 12H17" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
      </button>
    </nav>
  `;

  // Mobile drawer sibling
  const drawer = document.createElement('div');
  drawer.id = 'dv-mobile-drawer';
  drawer.className = 'dv-nav__drawer';
  drawer.setAttribute('aria-hidden', 'true');
  drawer.innerHTML = `
    <ul class="dv-nav__drawer-links">${navLinksHtml}</ul>
    <div class="dv-nav__drawer-actions">${actionsHtml}</div>
  `;

  const toggleBtn = wrap.querySelector('.dv-nav__toggle');
  let menuOpen = false;

  function setDrawerOpen(next) {
    menuOpen = next;
    drawer.classList.toggle('dv-nav__drawer--open', menuOpen);
    drawer.setAttribute('aria-hidden', String(!menuOpen));
    toggleBtn.setAttribute('aria-expanded', String(menuOpen));
  }

  function handleInteraction(event) {
    const link = event.target.closest('[data-nav-id]');
    if (link) {
      const available = link.dataset.available === 'true';
      if (!available) {
        event.preventDefault();
        setDrawerOpen(false);
        onToast(`${link.textContent.trim()} section is scheduled for ${link.dataset.phase}.`);
      } else {
        setDrawerOpen(false);
      }
      return;
    }

    const actionBtn = event.target.closest('[data-action-id]');
    if (actionBtn) {
      if (actionBtn.dataset.route) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        setDrawerOpen(false);
        if (onNavigateAuth) onNavigateAuth(actionBtn.dataset.route);
        else window.location.assign(actionBtn.dataset.route);
        return;
      }
      event.preventDefault();
      setDrawerOpen(false);
      const label = actionBtn.querySelector('span')?.textContent.trim() || actionBtn.textContent.trim();
      onToast(`${label} opens in ${actionBtn.dataset.phase}.`);
    }
  }

  function onToggleClick() {
    setDrawerOpen(!menuOpen);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape' && menuOpen) {
      setDrawerOpen(false);
      toggleBtn.focus();
    }
  }

  wrap.addEventListener('click', handleInteraction);
  drawer.addEventListener('click', handleInteraction);
  toggleBtn.addEventListener('click', onToggleClick);
  document.addEventListener('keydown', onKeyDown);

  function destroy() {
    wrap.removeEventListener('click', handleInteraction);
    drawer.removeEventListener('click', handleInteraction);
    toggleBtn.removeEventListener('click', onToggleClick);
    document.removeEventListener('keydown', onKeyDown);
    wrap.remove();
    drawer.remove();
  }

  return { wrap, drawer, destroy };
}
