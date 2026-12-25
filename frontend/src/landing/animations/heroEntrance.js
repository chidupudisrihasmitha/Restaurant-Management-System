import gsap from 'gsap';

/**
 * Hero entrance choreography matched to reference transition (00:02.000 - 00:03.500).
 * Keeps transforms/opacity only for 60fps compositor performance and returns cleanup.
 */
export function runHeroEntrance(rootEl) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = rootEl.querySelector('.dv-nav');
  const table = rootEl.querySelector('[data-hero-table]');
  const dishes = rootEl.querySelectorAll('.dv-dish');
  const reveals = rootEl.querySelectorAll('[data-hero-reveal]');
  const openPill = rootEl.querySelector('.dv-open-pill');

  if (prefersReduced) {
    return () => {};
  }

  const ctx = gsap.context(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    if (nav) {
      tl.from(nav, { y: -22, opacity: 0, duration: 0.55 }, 0);
    }

    if (table) {
      tl.from(table, { scale: 0.88, opacity: 0, duration: 0.85, ease: 'power2.out' }, 0.05);
    }

    if (dishes.length) {
      tl.from(
        dishes,
        {
          scale: 0.72,
          opacity: 0,
          duration: 0.52,
          stagger: 0.045,
          ease: 'back.out(1.25)',
          clearProps: 'scale,opacity',
        },
        0.18
      );
    }

    if (reveals.length) {
      tl.from(
        reveals,
        {
          y: 22,
          opacity: 0,
          duration: 0.58,
          stagger: 0.06,
          clearProps: 'transform,opacity',
        },
        0.24
      );
    }

    if (openPill) {
      tl.from(openPill, { y: 12, opacity: 0, duration: 0.45, clearProps: 'transform,opacity' }, 0.58);
    }
  }, rootEl);

  return () => ctx.revert();
}
