import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BRAND_CONFIG } from '../../shared/brandConfig.js';

gsap.registerPlugin(ScrollTrigger);

const FLAME_SVG = `<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.2 2.4c.3 3.2-1.8 5.2-1.8 7.5 0 1.4.9 2.6 2.1 2.9 1.8-.9 2.7-3.1 2.1-5.2 2.8 1.9 4.4 5 4.4 8.2 0 3.7-3 6.7-7 6.7s-7-3-7-6.7c0-4.4 3.4-8.1 7.2-13.4zm-.2 17.8c2 0 3.5-1.5 3.5-3.4 0-1.1-.6-2.1-1.6-2.8-.1 1-.6 1.7-1.4 2.1-.6-.4-.9-1.1-.9-1.8 0-.9.5-1.8 1-2.6-2.1 1.4-4.1 3.3-4.1 5.3 0 1.9 1.5 3.2 3.5 3.2z"/></svg>`;

/**
 * Phase 1G — Premium Animated DineVerse Footer.
 * - Zero invented addresses, phone numbers, emails, or confirmed hours
 * - Real working internal section navigation
 * - Oversized scroll-revealed metallic gold DINEVERSE wordmark
 * - Smooth Back to Top using the single existing Lenis instance
 */
export function createFooterSection({ onNavigate, onBackToTop }) {
  const footer = document.createElement('footer');
  footer.id = 'site-footer';
  footer.className = 'dv-footer';
  footer.setAttribute('aria-label', 'DineVerse footer');

  footer.innerHTML = `
    <div class="dv-footer__inner">
      <div class="dv-footer__top">
        <div>
          <div style="display:inline-flex;align-items:center;gap:10px;color:#f9c21f;">
            ${FLAME_SVG}
            <span style="font-family:var(--dv-font-heading);font-size:0.74rem;font-weight:800;letter-spacing:0.28em;text-transform:uppercase;">${BRAND_CONFIG.name}</span>
          </div>
          <h2 class="dv-footer__tagline">
            INDIAN SOUL.
            <span>UNFORGETTABLE EXPERIENCES.</span>
          </h2>
        </div>

        <nav aria-label="Explore sections">
          <h3 class="dv-footer__col-title">Explore</h3>
          <ul class="dv-footer__list">
            <li><button type="button" class="dv-footer__link" data-ft-target="hero">Home</button></li>
            <li><button type="button" class="dv-footer__link" data-ft-target="menu-book">Our Menu</button></li>
            <li><button type="button" class="dv-footer__link" data-ft-target="kitchen">The Kitchen</button></li>
            <li><button type="button" class="dv-footer__link" data-ft-target="book-preview">Book a Table</button></li>
          </ul>
        </nav>

        <nav aria-label="Dining experiences">
          <h3 class="dv-footer__col-title">Experiences</h3>
          <ul class="dv-footer__list">
            <li><button type="button" class="dv-footer__link" data-ft-target="beverages">Signature Sips</button></li>
            <li><button type="button" class="dv-footer__link" data-ft-target="night-moods">Dining Moods</button></li>
            <li><button type="button" class="dv-footer__link" data-ft-target="offers">Special Offers</button></li>
            <li><button type="button" class="dv-footer__link" data-ft-target="fire-steam">Fire &amp; Steam</button></li>
          </ul>
        </nav>

        <div>
          <h3 class="dv-footer__col-title">Visit Us</h3>
          <p class="dv-footer__note">Venue details coming soon.<br/>Opening hours to be announced.</p>
        </div>
      </div>

      <div class="dv-footer__wordmark-wrap">
        <p class="dv-footer__wordmark" data-ft-wordmark aria-hidden="true">${BRAND_CONFIG.name}</p>
      </div>

      <div class="dv-footer__bottom">
        <span>© 2026 ${BRAND_CONFIG.name} · Crafted with passion.</span>
        <button type="button" class="dv-footer__top-btn" data-ft-top aria-label="Back to top">
          <span>Back to Top</span>
          <span aria-hidden="true">↑</span>
        </button>
      </div>
    </div>
  `;

  function onClick(e) {
    const link = e.target.closest('[data-ft-target]');
    if (link) {
      if (onNavigate) onNavigate(link.getAttribute('data-ft-target'));
      return;
    }
    if (e.target.closest('[data-ft-top]')) {
      if (onBackToTop) onBackToTop();
    }
  }
  footer.addEventListener('click', onClick);

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let tl = null;
  if (!prefersReduced) {
    const wm = footer.querySelector('[data-ft-wordmark]');
    tl = gsap.from(wm, {
      yPercent: 32,
      opacity: 0.2,
      duration: 0.85,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: footer,
        start: 'top 78%',
        once: true,
      },
    });
  }

  function destroy() {
    if (tl) {
      if (tl.scrollTrigger) tl.scrollTrigger.kill();
      tl.kill();
    }
    footer.removeEventListener('click', onClick);
  }

  return { el: footer, destroy };
}
