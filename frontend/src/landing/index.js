import './styles/tokens.css';
import './styles/splash.css';
import './styles/nav.css';
import './styles/hero.css';

import { HERO_ASSETS, HERO_DISHES } from './data/heroDishes.js';
import { createSplashLoader, preloadCriticalAssets } from './components/splashLoader.js';
import { createNavigation } from './components/navigation.js';
import { createHeroSection } from './components/heroSection.js';
import { runHeroEntrance } from './animations/heroEntrance.js';

/**
 * Phase 1A Landing module bootstrap.
 * Mounts splash loader, floating navigation, initial hero composition, and ticker.
 * Returns a full cleanup handle to prevent leaked timers or event listeners.
 */
export function initLandingModule(mountEl) {
  if (!mountEl) {
    throw new Error('Landing module mount element not found.');
  }

  const toast = document.createElement('div');
  toast.className = 'dv-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  let toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('dv-toast--visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('dv-toast--visible');
    }, 2800);
  }

  const splash = createSplashLoader();
  const nav = createNavigation({ onToast: showToast });
  const hero = createHeroSection({ onToast: showToast });

  mountEl.innerHTML = '';
  mountEl.append(nav.wrap, nav.drawer, hero.section, hero.ticker, toast, splash.el);

  const criticalUrls = [
    HERO_ASSETS.linen,
    HERO_ASSETS.brushHalo,
    ...HERO_DISHES.map((d) => d.imageSm),
  ];

  let revertEntrance = () => {};
  let disposed = false;

  Promise.all([
    splash.playIntro(),
    preloadCriticalAssets(criticalUrls, (ratio) => splash.setProgress(ratio), 3500),
  ]).then(async () => {
    if (disposed) return;
    splash.setProgress(1);
    await splash.dismiss();
    if (disposed) return;
    revertEntrance = runHeroEntrance(mountEl);
    hero.upgradeHighResImages();
  });

  // Expose minimal read-only verification hook for Phase 1A.1 QA scripts
  window.__DINEVERSE_HERO__ = {
    phase: '1A.1',
    dishCount: HERO_DISHES.length,
    activeDishId: HERO_DISHES[0].id,
    getUpgradedCount: () => hero.getUpgradedCount(),
    skipSplash: () => splash.dismiss(),
  };

  return function destroyLandingModule() {
    disposed = true;
    if (toastTimer) window.clearTimeout(toastTimer);
    revertEntrance();
    splash.destroy();
    nav.destroy();
    hero.destroy();
    toast.remove();
    delete window.__DINEVERSE_HERO__;
  };
}
