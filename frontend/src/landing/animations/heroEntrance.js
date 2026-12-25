import gsap from 'gsap';

/**
 * Reference-matched Hero entrance choreography (landing_page.mp4 00:02.000 - 00:03.667):
 *   1. Table enters centered & compact showing all 8 signature dishes around the ring
 *   2. Brief overview hold (~0.42s)
 *   3. Smooth zoom & slide into the bottom-right focal arc while left text block slides in,
 *      organic painted brush halo blooms around Dish 01, nav & ticker lock in place.
 *
 * Uses compositor-only transform & opacity properties. Returns cleanup callback.
 */
export function runHeroEntrance(rootEl) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = rootEl.querySelector('.dv-nav');
  const ticker = rootEl.querySelector('.dv-ticker');
  const anchor = rootEl.querySelector('[data-hero-table-anchor]');
  const halo = rootEl.querySelector('.dv-dish__halo-img');
  const reveals = rootEl.querySelectorAll('[data-hero-reveal]');
  const openPill = rootEl.querySelector('.dv-open-pill');

  if (prefersReduced) {
    return () => {};
  }

  const isCompact = window.matchMedia('(max-width: 980px)').matches;

  // Compute exact translation offset from final anchor center to viewport center for the opening overview shot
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
      tl.from(nav, { y: -24, opacity: 0, duration: 0.48 }, 0);
    }

    if (ticker) {
      tl.from(ticker, { y: 38, duration: 0.48, ease: 'power2.out' }, 0.05);
    }

    if (halo) {
      gsap.set(halo, { opacity: 0, scale: 0.8 });
    }

    if (reveals.length) {
      gsap.set(reveals, { opacity: 0, y: 20 });
    }

    if (openPill) {
      gsap.set(openPill, { opacity: 0, y: 12 });
    }

    // Step 1: Compact centered 8-dish table overview (00:02.333 - 00:02.85)
    if (anchor) {
      tl.fromTo(
        anchor,
        { x: fromX, y: fromY, scale: fromScale, opacity: 1 },
        {
          x: fromX,
          y: fromY,
          scale: fromScale,
          opacity: 1,
          duration: 0.42,
          ease: 'none',
        },
        0
      )
        // Step 2: Glide & zoom table into bottom-right focal arc (00:02.85 - 00:03.75)
        .to(anchor, {
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.88,
          ease: 'power3.inOut',
          clearProps: 'transform',
        });
    }

    // Step 3: Slide in dish copy & fade up organic brush halo simultaneously with zoom arrival
    if (reveals.length) {
      tl.to(
        reveals,
        {
          y: 0,
          opacity: 1,
          duration: 0.56,
          stagger: 0.055,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        },
        '-=0.58'
      );
    }

    if (halo) {
      tl.to(
        halo,
        {
          opacity: 0.96,
          scale: 1,
          duration: 0.55,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        },
        '-=0.45'
      );
    }

    if (openPill) {
      tl.to(
        openPill,
        { opacity: 1, y: 0, duration: 0.42, clearProps: 'transform,opacity' },
        '-=0.3'
      );
    }
  }, rootEl);

  return () => ctx.revert();
}
