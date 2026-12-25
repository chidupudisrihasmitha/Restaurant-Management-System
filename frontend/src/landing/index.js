import './styles/tokens.css';
import './styles/splash.css';
import './styles/nav.css';
import './styles/hero.css';
import './styles/buildTable.css';
import './styles/kitchen.css';
import './styles/diningStrips.css';
import './styles/menuBook.css';
import './styles/bookingPreview.css';
import './styles/phase1f.css';
import './styles/phase1g.css';

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

import { HERO_ASSETS, HERO_DISHES, INGREDIENT_CATALOG } from './data/heroDishes.js';
import { createSplashLoader, preloadCriticalAssets } from './components/splashLoader.js';
import { createNavigation } from './components/navigation.js';
import { createHeroSection } from './components/heroSection.js';
import { createBuildTableSection } from './components/buildTableSection.js';
import { createKitchenSections } from './components/kitchenSection.js';
import { createDiningStripsSection } from './components/diningStrips.js';
import { createMenuBookSection } from './components/menuBookSection.js';
import { createBookingPreviewSection } from './components/bookingPreviewSection.js';
import { createJellyRibbon } from './components/jellyRibbon.js';
import { createBeverageReelSection } from './components/beverageReelSection.js';
import { createOffersSliderSection } from './components/offersSliderSection.js';
import { createNightMoodsSection } from './components/nightMoodsSection.js';
import { createFireSteamSection } from './components/fireSteamSection.js';
import { createFooterSection } from './components/footerSection.js';
import { createHeroController } from './animations/heroController.js';
import { runHeroEntrance } from './animations/heroEntrance.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * Landing module bootstrap (Phase 1A–1C).
 * Mounts splash loader, floating navigation, interactive rotating dining table hero,
 * crimson marquee divider ticker, and Set Your Own Table interactive experience.
 * Initializes a single Lenis instance synchronized with GSAP ScrollTrigger.
 */
export function initLandingModule(mountEl, { onNavigateAuth } = {}) {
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
    }, 2900);
  }

  const splash = createSplashLoader();
  const nav = createNavigation({ onToast: showToast, onNavigateAuth });
  const hero = createHeroSection();
  const controller = createHeroController(hero.refs, {
    updateDishAngles: hero.updateDishAngles,
  });
  const buildTable = createBuildTableSection({ onToast: showToast });

  function scrollToElement(el) {
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY;
    if (lenis) lenis.scrollTo(y, { duration: 0.9 });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  }

  const kitchen = createKitchenSections({
    onSelectCategory: (tabId) => {
      buildTable.setCategory(tabId);
      scrollToElement(buildTable.section);
    },
    onNavigateMenu: () => scrollToElement(menuBook.section),
    onToast: showToast,
  });
  const diningStrips = createDiningStripsSection();
  const menuBook = createMenuBookSection({ getLenis: () => lenis });
  const bookingPreview = createBookingPreviewSection({
    onScrollToTable: () => scrollToElement(buildTable.section),
    onToast: showToast,
  });
  const jellyRibbon = createJellyRibbon();
  const beverageReel = createBeverageReelSection();
  const offersSlider = createOffersSliderSection({
    onExploreMenu: () => scrollToElement(menuBook.section),
  });
  const nightMoods = createNightMoodsSection();
  const fireSteam = createFireSteamSection({
    onBookTable: () => scrollToElement(bookingPreview.section),
    onExploreVenue: () => showToast('Interactive 3D venue exploration is planned for a future phase.'),
  });
  const footer = createFooterSection({
    onNavigate: (targetId) => {
      if (targetId === 'hero') {
        if (lenis) lenis.scrollTo(0, { duration: 1.0 });
        else window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(targetId);
      if (el) scrollToElement(el);
    },
    onBackToTop: () => {
      if (lenis) lenis.scrollTo(0, { duration: 1.05 });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    },
  });

  mountEl.innerHTML = '';
  mountEl.append(
    nav.wrap,
    nav.drawer,
    hero.section,
    hero.ticker,
    buildTable.section,
    kitchen.cravingSection,
    kitchen.kitchenSection,
    diningStrips.section,
    menuBook.section,
    bookingPreview.section,
    jellyRibbon.el,
    beverageReel.section,
    offersSlider.section,
    nightMoods.section,
    fireSteam.el,
    footer.el,
    toast,
    splash.el
  );

  // Single Lenis smooth-scroll instance synchronized with GSAP ScrollTrigger
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lenis = null;
  let onTick = null;
  if (!prefersReduced) {
    lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      touchMultiplier: 1.2,
    });
    lenis.on('scroll', ScrollTrigger.update);
    onTick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);
  }

  const criticalUrls = [
    HERO_ASSETS.linen,
    HERO_ASSETS.brushHalo,
    ...HERO_DISHES.map((d) => d.imageSm),
  ];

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
    ScrollTrigger.refresh();
  });

  // Read-only & QA verification hooks
  window.__DINEVERSE_HERO__ = {
    phase: '1G',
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

  window.__DINEVERSE_TABLE__ = {
    addDish: (id) => buildTable.addDish(id),
    decrementDish: (id) => buildTable.decrementDish(id),
    clearTable: () => buildTable.clearTable(),
    setCategory: (catId) => buildTable.setCategory(catId),
    getOrder: () => buildTable.getOrder(),
    getActiveCategory: () => buildTable.getActiveCategory(),
    getVisiblePlateCount: () => buildTable.getVisiblePlateCount(),
    scrollTo: () => {
      const y = buildTable.section.getBoundingClientRect().top + window.scrollY;
      if (lenis) lenis.scrollTo(y, { immediate: true });
      else window.scrollTo(0, y);
    },
  };

  window.__DINEVERSE_KITCHEN__ = {
    getVideoState: () => kitchen.getVideoState(),
    toggleVideo: () => kitchen.toggleVideo(),
    scrollToCraving: () => {
      const y = kitchen.cravingSection.getBoundingClientRect().top + window.scrollY;
      if (lenis) lenis.scrollTo(y, { immediate: true });
      else window.scrollTo(0, y);
    },
    scrollToKitchen: () => {
      const y = kitchen.kitchenSection.getBoundingClientRect().top + window.scrollY;
      if (lenis) lenis.scrollTo(y, { immediate: true });
      else window.scrollTo(0, y);
    },
  };

  window.__DINEVERSE_STRIPS__ = {
    setActive: (idx) => diningStrips.setActive(idx),
    getActiveIndex: () => diningStrips.getActiveIndex(),
    getStripCount: () => diningStrips.getStripCount(),
    scrollTo: () => {
      const y = diningStrips.section.getBoundingClientRect().top + window.scrollY;
      if (lenis) lenis.scrollTo(y, { immediate: true });
      else window.scrollTo(0, y);
    },
  };

  window.__DINEVERSE_BOOK__ = {
    goToChapter: (idx, immediate) => menuBook.goToChapter(idx, { immediate }),
    setProgress: (p) => menuBook.setProgress(p),
    getActiveChapter: () => menuBook.getActiveChapter(),
    getProgress: () => menuBook.getProgress(),
    scrollTo: () => {
      const y = menuBook.section.getBoundingClientRect().top + window.scrollY;
      if (lenis) lenis.scrollTo(y, { immediate: true });
      else window.scrollTo(0, y);
    },
  };

  window.__DINEVERSE_BOOKING__ = {
    selectZone: (id) => bookingPreview.selectZone(id),
    setGuests: (n) => bookingPreview.setGuests(n),
    getState: () => bookingPreview.getState(),
    scrollTo: () => {
      const y = bookingPreview.section.getBoundingClientRect().top + window.scrollY;
      if (lenis) lenis.scrollTo(y, { immediate: true });
      else window.scrollTo(0, y);
    },
  };

  window.__DINEVERSE_1F__ = {
    reel: {
      getCount: () => beverageReel.getCardCount(),
      getActiveIndex: () => beverageReel.getActiveIndex(),
      scrollTo: () => {
        const y = beverageReel.section.getBoundingClientRect().top + window.scrollY;
        if (lenis) lenis.scrollTo(y, { immediate: true });
        else window.scrollTo(0, y);
      },
    },
    offers: {
      goTo: (idx) => offersSlider.goTo(idx),
      getActiveIndex: () => offersSlider.getActiveIndex(),
      getCount: () => offersSlider.getSlideCount(),
      scrollTo: () => {
        const y = offersSlider.section.getBoundingClientRect().top + window.scrollY;
        if (lenis) lenis.scrollTo(y, { immediate: true });
        else window.scrollTo(0, y);
      },
    },
    moods: {
      setOpen: (idx) => nightMoods.setOpen(idx),
      getOpenIndex: () => nightMoods.getOpenIndex(),
      getCount: () => nightMoods.getCardCount(),
      scrollTo: () => {
        const y = nightMoods.section.getBoundingClientRect().top + window.scrollY;
        if (lenis) lenis.scrollTo(y, { immediate: true });
        else window.scrollTo(0, y);
      },
    },
  };

  window.__DINEVERSE_1G__ = {
    setSplit: (pct) => fireSteam.setSplit(pct),
    getSplit: () => fireSteam.getSplit(),
    getVideoState: () => fireSteam.getVideoState(),
    toggleVideo: () => fireSteam.toggleVideo(),
  };

  return function destroyLandingModule() {
    disposed = true;
    if (toastTimer) window.clearTimeout(toastTimer);
    if (onTick) gsap.ticker.remove(onTick);
    if (lenis) lenis.destroy();
    revertEntrance();
    controller.destroy();
    buildTable.destroy();
    kitchen.destroy();
    diningStrips.destroy();
    menuBook.destroy();
    bookingPreview.destroy();
    jellyRibbon.destroy();
    beverageReel.destroy();
    offersSlider.destroy();
    nightMoods.destroy();
    fireSteam.destroy();
    footer.destroy();
    splash.destroy();
    nav.destroy();
    hero.destroy();
    toast.remove();
    delete window.__DINEVERSE_HERO__;
    delete window.__DINEVERSE_TABLE__;
    delete window.__DINEVERSE_KITCHEN__;
    delete window.__DINEVERSE_STRIPS__;
    delete window.__DINEVERSE_BOOK__;
    delete window.__DINEVERSE_BOOKING__;
    delete window.__DINEVERSE_1F__;
    delete window.__DINEVERSE_1G__;
  };
}
