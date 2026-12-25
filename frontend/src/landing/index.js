import './styles/tokens.css';
import './styles/splash.css';
import './styles/nav.css';
import './styles/hero.css';

import { HERO_ASSETS, HERO_DISHES, INGREDIENT_CATALOG } from './data/heroDishes.js';
import { createSplashLoader, preloadCriticalAssets } from './components/splashLoader.js';
import { createNavigation } from './components/navigation.js';
import { createHeroSection } from './components/heroSection.js';
import { createHeroController } from './animations/heroController.js';
import { runHeroEntrance } from './animations/heroEntrance.js';

/**
 * Phase 1B Landing module bootstrap.
 * Mounts splash loader, floating navigation, interactive rotating dining table hero,
 * dish-focus experience with 14 mapped Indian spice sprites, and persistent ticker.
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
    }, 2600);
  }

  const splash = createSplashLoader();
  const nav = createNavigation({ onToast: showToast });
  const hero = createHeroSection();
  const controller = createHeroController(hero.refs, {
    updateDishAngles: hero.updateDishAngles,
  });

  mountEl.innerHTML = '';
  mountEl.append(nav.wrap, nav.drawer, hero.section, hero.ticker, toast, splash.el);

  const criticalUrls = [
    HERO_ASSETS.linen,
    HERO_ASSETS.brushHalo,
    ...HERO_DISHES.map((d) => d.imageSm),
  ];

  // Background-preload all 14 ingredient sprites after hero entrance starts so focus clicks are instant
  function preloadIngredientSprites() {
    Object.values(INGREDIENT_CATALOG).forEach(({ src }) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });
  }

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
    preloadIngredientSprites();
  });

  // Read-only & QA verification hooks
  window.__DINEVERSE_HERO__ = {
    phase: '1B.1',
    dishCount: HERO_DISHES.length,
    getState: () => controller.getState(),
    getActiveDish: () => HERO_DISHES[controller.getState().activeIndex],
    getUpgradedCount: () => hero.getUpgradedCount(),
    goTo: (i, mode) => controller.goToDish(i, { mode }),
    next: () => controller.stepNext(),
    prev: () => controller.stepPrev(),
    openFocus: () => controller.openFocus(),
    closeFocus: () => controller.closeFocus(),
    skipSplash: () => splash.dismiss(),
  };

  return function destroyLandingModule() {
    disposed = true;
    if (toastTimer) window.clearTimeout(toastTimer);
    revertEntrance();
    controller.destroy();
    splash.destroy();
    nav.destroy();
    hero.destroy();
    toast.remove();
    delete window.__DINEVERSE_HERO__;
  };
}
