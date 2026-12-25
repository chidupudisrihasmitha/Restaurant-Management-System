import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Refined ScrollTrigger choreography for Phase 1D Kitchen & Combo Cards.
 * Honors prefers-reduced-motion cleanly and cleans up all triggers on destroy.
 */
export function setupKitchenEntrance(cravingSection, kitchenSection) {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) return () => {};

  const triggers = [];

  // Category strip subtle stagger entrance
  const cravingItems = cravingSection.querySelectorAll('.dv-craving__item');
  const cravHead = cravingSection.querySelector('.dv-craving__heading');
  const t1 = gsap.timeline({
    scrollTrigger: {
      trigger: cravingSection,
      start: 'top 86%',
      once: true,
    },
  });
  if (cravHead) {
    t1.from(cravHead, { y: 18, opacity: 0, duration: 0.5, ease: 'power3.out' });
  }
  t1.from(
    cravingItems,
    { y: 20, opacity: 0, duration: 0.48, stagger: 0.045, ease: 'power3.out', clearProps: 'transform' },
    '-=0.3'
  );
  triggers.push(t1);

  // Kitchen banner masked reveal + headline + staggered combos
  const banner = kitchenSection.querySelector('.dv-kitchen__banner');
  const media = kitchenSection.querySelector('.dv-kitchen__media');
  const eyebrow = kitchenSection.querySelector('.dv-kitchen__eyebrow');
  const headlineInners = kitchenSection.querySelectorAll('.dv-kitchen__headline-inner');
  const desc = kitchenSection.querySelector('.dv-kitchen__desc');
  const cta = kitchenSection.querySelector('.dv-kitchen__cta-row');
  const caption = kitchenSection.querySelector('.dv-kitchen__caption');
  const combos = kitchenSection.querySelectorAll('.dv-combo');

  const t2 = gsap.timeline({
    scrollTrigger: {
      trigger: kitchenSection,
      start: 'top 82%',
      once: true,
    },
  });

  if (banner) {
    t2.from(banner, { y: 28, opacity: 0, duration: 0.62, ease: 'power3.out', clearProps: 'transform' });
  }
  if (media) {
    t2.from(media, { scale: 1.07, duration: 1.0, ease: 'power2.out', clearProps: 'transform' }, '<');
  }
  if (eyebrow) {
    t2.from(eyebrow, { y: 12, opacity: 0, duration: 0.36, ease: 'power2.out' }, '-=0.72');
  }
  if (headlineInners.length) {
    t2.from(
      headlineInners,
      { yPercent: 110, opacity: 0, duration: 0.62, stagger: 0.09, ease: 'power3.out' },
      '-=0.62'
    );
  }
  if (desc) {
    t2.from(desc, { y: 14, opacity: 0, duration: 0.44, ease: 'power2.out' }, '-=0.36');
  }
  if (cta) {
    t2.from(cta, { y: 12, opacity: 0, duration: 0.4, ease: 'power2.out' }, '-=0.30');
  }
  if (caption) {
    t2.from(caption, { opacity: 0, duration: 0.36, ease: 'power2.out' }, '-=0.22');
  }
  if (combos.length) {
    t2.from(
      combos,
      { y: 34, opacity: 0, duration: 0.56, stagger: 0.08, ease: 'power3.out', clearProps: 'transform' },
      '-=0.38'
    );
  }
  triggers.push(t2);

  return () => {
    triggers.forEach((tl) => {
      if (tl.scrollTrigger) tl.scrollTrigger.kill();
      tl.kill();
    });
  };
}
