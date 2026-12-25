import gsap from 'gsap';

/**
 * Refined cinematic opening sequence (landing_page.mp4 00:02.000 - 00:03.75):
 *   1. Full centered 8-dish table glides in with subtle rotation settle
 *   2. Brief overview hold (~0.42s)
 *   3. Coordinated translation + scale + slight rotational settle into the hero focal arc
 *   4. Synchronized masked headline/copy reveal, nav & ticker arrival, and brush halo bloom
 */
export function runHeroEntrance(rootEl) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = rootEl.querySelector('.dv-nav');
  const ticker = rootEl.querySelector('.dv-ticker');
  const anchor = rootEl.querySelector('[data-hero-table-anchor]');
  const activeHalo = rootEl.querySelector('.dv-dish--active .dv-dish__halo-img');
  const reveals = rootEl.querySelectorAll('[data-hero-reveal]');
  const openPill = rootEl.querySelector('.dv-open-pill');

  if (prefersReduced) {
    return () => {};
  }

  const isCompact = window.matchMedia('(max-width: 980px)').matches;

  let fromX = 0;
  let fromY = 0;
  let fromScale = 0.44;
  if (anchor) {
    const rect = anchor.getBoundingClientRect();
    const curCx = rect.left + rect.width * 0.5;
    const curCy = rect.top + rect.height * 0.5;
    fromX = window.innerWidth * 0.5 - curCx;
    fromY = window.innerHeight * 0.52 - curCy;
    fromScale = isCompact ? 0.54 : Math.min(0.46, (window.innerHeight * 0.72) / rect.height);
  }

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    if (nav) {
      tl.from(nav, { y: -24, opacity: 0, duration: 0.46, clearProps: 'transform,opacity' }, 0);
    }

    if (ticker) {
      tl.from(ticker, { y: 38, duration: 0.46, ease: 'power2.out', clearProps: 'transform' }, 0.04);
    }

    if (activeHalo) {
      gsap.set(activeHalo, { opacity: 0, scale: 0.82 });
    }

    if (reveals.length) {
      gsap.set(reveals, { opacity: 0, y: 20 });
    }

    if (openPill) {
      gsap.set(openPill, { opacity: 0, y: 12 });
    }

    if (anchor) {
      tl.fromTo(
        anchor,
        { x: fromX, y: fromY, scale: fromScale, rotation: -12, opacity: 1 },
        {
          x: fromX,
          y: fromY,
          scale: fromScale,
          rotation: -6,
          opacity: 1,
          duration: 0.42,
          ease: 'power1.out',
        },
        0
      ).to(anchor, {
        x: 0,
        y: 0,
        scale: 1,
        rotation: 0,
        duration: 0.88,
        ease: 'power3.inOut',
        clearProps: 'transform',
      });
    }

    if (reveals.length) {
      tl.to(
        reveals,
        {
          y: 0,
          opacity: 1,
          duration: 0.56,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        '-=0.58'
      );
    }

    if (activeHalo) {
      tl.to(
        activeHalo,
        {
          opacity: 1,
          scale: 1,
          duration: 0.55,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
        '-=0.42'
      );
    }

    if (openPill) {
      tl.to(openPill, { opacity: 1, y: 0, duration: 0.42, clearProps: 'transform,opacity' }, '-=0.28');
    }
  }, rootEl);

  return () => ctx.revert();
}
