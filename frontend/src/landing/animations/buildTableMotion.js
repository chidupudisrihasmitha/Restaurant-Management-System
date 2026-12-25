import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function setupBuildTableEntrance(sectionEl) {
  if (prefersReduced()) return () => {};
  const ctx = gsap.context(() => {
    const items = sectionEl.querySelectorAll('[data-bt-reveal]');
    gsap.from(items, {
      y: 28,
      opacity: 0,
      duration: 0.65,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
      scrollTrigger: {
        trigger: sectionEl,
        start: 'top 80%',
        once: true,
      },
    });
  }, sectionEl);
  return () => ctx.revert();
}

export function animateTabRowsIn(rows) {
  if (!rows?.length || prefersReduced()) return;
  gsap.fromTo(
    rows,
    { y: 12, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: 0.30,
      stagger: 0.035,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    }
  );
}

export function reflowTablePlates(targets, animate = true) {
  targets.forEach(({ node, tx, ty, isNew }) => {
    if (!animate || prefersReduced()) {
      gsap.set(node, { x: tx, y: ty, scale: 1, opacity: 1 });
      return;
    }
    if (isNew) {
      gsap.fromTo(
        node,
        { x: tx, y: ty - 22, scale: 0.72, opacity: 0 },
        { x: tx, y: ty, scale: 1, opacity: 1, duration: 0.44, ease: 'power3.out' }
      );
    } else {
      gsap.to(node, {
        x: tx,
        y: ty,
        scale: 1,
        opacity: 1,
        duration: 0.44,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  });
}

/**
 * Cinematic curved serving-plate flight from clicked menu thumbnail onto the dining table.
 * Split X/Y easing yields a natural arc trajectory without generic bounce.
 */
export function animatePlateFlight({ dish, sourceRect, destCenter, destSize, realNode, tx, ty }) {
  if (prefersReduced()) {
    gsap.set(realNode, { x: tx, y: ty, scale: 1, opacity: 1 });
    return;
  }

  // Keep target plate hidden until flying plate arrives cleanly
  gsap.set(realNode, { x: tx, y: ty, scale: 0.94, opacity: 0 });

  const flyer = document.createElement('img');
  flyer.className = 'dv-flying-plate';
  flyer.src = dish.imageSm;
  flyer.alt = '';
  flyer.width = Math.round(destSize);
  flyer.height = Math.round(destSize);
  const startCx = sourceRect.left + sourceRect.width * 0.5;
  const startCy = sourceRect.top + sourceRect.height * 0.5;
  const startScale = Math.max(0.28, sourceRect.width / destSize);

  flyer.style.width = `${destSize}px`;
  flyer.style.height = `${destSize}px`;
  document.body.appendChild(flyer);

  const tl = gsap.timeline({
    onComplete: () => {
      flyer.remove();
      gsap.fromTo(
        realNode,
        { opacity: 1, scale: 1.03 },
        { opacity: 1, scale: 1, duration: 0.22, ease: 'power2.out' }
      );
    },
  });

  tl.fromTo(
    flyer,
    {
      x: startCx - destSize * 0.5,
      y: startCy - destSize * 0.5,
      scale: startScale,
      rotation: -14,
      opacity: 0.96,
    },
    {
      x: destCenter.x - destSize * 0.5,
      duration: 0.52,
      ease: 'power2.inOut',
    },
    0
  )
    .to(
      flyer,
      {
        y: destCenter.y - destSize * 0.5,
        duration: 0.52,
        ease: 'power3.out',
      },
      0
    )
    .to(
      flyer,
      {
        scale: 1,
        rotation: 0,
        duration: 0.52,
        ease: 'power3.out',
      },
      0
    );
}

export function animatePlateOut(node) {
  if (prefersReduced()) {
    node.remove();
    return;
  }
  gsap.to(node, {
    scale: 0.72,
    opacity: 0,
    duration: 0.24,
    ease: 'power2.in',
    onComplete: () => node.remove(),
  });
}

export function pulseElement(el, peak = 1.08) {
  if (!el || prefersReduced()) return;
  gsap.fromTo(
    el,
    { scale: 1 },
    {
      scale: peak,
      duration: 0.14,
      yoyo: true,
      repeat: 1,
      ease: 'power2.out',
      overwrite: 'auto',
    }
  );
}
