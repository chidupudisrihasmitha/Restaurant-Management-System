import gsap from 'gsap';
import './auth.css';
import { BRAND_CONFIG } from '../shared/brandConfig.js';
import { scorePassword, validateForgot, validateLogin, validateRegister } from './authValidation.js';
import { submitAuthPreview } from './authService.js';

const ICONS = {
  cloche: `<svg width="42" height="28" viewBox="0 0 42 28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M5 23h32M8 23a13 13 0 0 1 26 0M21 10V7M18 7h6M16 4c1-1.5 1-2.5 0-3M26 4c1-1.5 1-2.5 0-3"/></svg>`,
  mail: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 7 9 6 9-6"/></svg>`,
  lock: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
  user: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/></svg>`,
  phone: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 3.09 5.18 2 2 0 0 1 5.06 3h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L9 10.91a16 16 0 0 0 4.09 4.09l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  eyeOff: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a20.4 20.4 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a20.6 20.6 0 0 1-2.16 3.19M1 1l22 22"/></svg>`,
  eye: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
};

/**
 * Mounts the complete Phase 2 Liquid Glass Authentication Experience.
 * Modes: 'login' | 'register' | 'forgot-password'
 */
export function initAuthModule(mountEl, { initialMode = 'login', onNavigateHome, onModeChange } = {}) {
  let mode = ['login', 'register', 'forgot-password'].includes(initialMode) ? initialMode : 'login';
  let alertMessage = '';
  let cachedForm = { fullName: '', email: '', phone: '', remember: false };

  const root = document.createElement('main');
  root.className = 'dv-auth';
  root.setAttribute('aria-label', 'DineVerse authentication');

  // NOTE: auth-desktop.webp on disk was an invalid 1.8 KB SVG diagram; using our approved
  // golden-hour architectural photograph for desktop until the user supplies the real raster.
  const desktopBg = '/assets/moods/optimized/mood-01-golden-hour.webp';
  const mobileBg = '/assets/auth/optimized/auth-mobile.webp';

  root.innerHTML = `
    <div class="dv-auth__bg" aria-hidden="true">
      <picture>
        <source media="(max-width: 780px)" srcset="${mobileBg}" />
        <img class="dv-auth__bg-img" data-auth-bg src="${desktopBg}" alt="" decoding="async" />
      </picture>
      <div class="dv-auth__bg-vignette"></div>
    </div>

    <button type="button" class="dv-auth__back" data-auth-home aria-label="Back to Home">
      <span aria-hidden="true">←</span>
      <span>Back to Home</span>
    </button>

    <div class="dv-auth__stage">
      <section class="dv-glass" data-auth-glass aria-live="polite">
        <div class="dv-glass__inner">
          <div class="dv-auth__brand">
            <span class="dv-auth__emblem">${ICONS.cloche}</span>
            <span class="dv-auth__wordmark">${BRAND_CONFIG.name}</span>
            <span class="dv-auth__submark">RESTAURANT</span>
          </div>

          <h1 class="dv-auth__title" data-auth-title></h1>
          <p class="dv-auth__lead" data-auth-lead></p>

          <div class="dv-seg" data-auth-seg role="tablist" aria-label="Authentication mode">
            <span class="dv-seg__thumb" aria-hidden="true"></span>
            <button type="button" class="dv-seg__btn" role="tab" data-auth-mode="login">Sign In</button>
            <button type="button" class="dv-seg__btn" role="tab" data-auth-mode="register">Create Account</button>
          </div>

          <div data-auth-body></div>
        </div>
      </section>
    </div>
  `;

  mountEl.innerHTML = '';
  mountEl.appendChild(root);

  const glassEl = root.querySelector('[data-auth-glass]');
  const bgImg = root.querySelector('[data-auth-bg]');
  const titleEl = root.querySelector('[data-auth-title]');
  const leadEl = root.querySelector('[data-auth-lead]');
  const segEl = root.querySelector('[data-auth-seg]');
  const bodyEl = root.querySelector('[data-auth-body]');
  const segBtns = [...root.querySelectorAll('[data-auth-mode]')];

  function fieldHtml({ id, name, type = 'text', placeholder, label, icon, value = '', autocomplete = 'off', isPassword = false }) {
    return `
      <div class="dv-field" data-field="${name}">
        <label class="dv-field__sr" for="${id}">${label}</label>
        <div class="dv-field__wrap" data-wrap="${name}">
          <span class="dv-field__icon">${icon}</span>
          <input
            class="dv-field__input"
            id="${id}"
            name="${name}"
            type="${type}"
            placeholder="${placeholder}"
            value="${value.replace(/"/g, '&quot;')}"
            autocomplete="${autocomplete}"
          />
          ${isPassword ? `<button type="button" class="dv-field__eye" data-eye="${id}" aria-label="Show password">${ICONS.eyeOff}</button>` : ''}
        </div>
        <span class="dv-field__error" data-err="${name}" role="alert"></span>
      </div>`;
  }

  function renderBody(animate = true) {
    const isReg = mode === 'register';
    const isForgot = mode === 'forgot-password';

    titleEl.textContent = isForgot ? 'Reset Password' : isReg ? 'Create Account' : 'Welcome Back';
    leadEl.textContent = isForgot
      ? 'Enter your email to view password recovery options'
      : isReg
        ? 'Join DineVerse for effortless dining previews'
        : 'Sign in to continue your dining journey';

    segEl.style.display = isForgot ? 'none' : 'grid';
    segEl.classList.toggle('dv-seg--register', isReg);
    segBtns.forEach((b) => {
      const active = b.getAttribute('data-auth-mode') === mode;
      b.classList.toggle('dv-seg__btn--active', active);
      b.setAttribute('aria-selected', String(active));
    });

    const alertHtml = alertMessage ? `<div class="dv-auth__alert" role="status">${alertMessage}</div>` : '';

    if (isForgot) {
      bodyEl.innerHTML = `
        <form class="dv-auth__form" data-auth-form novalidate>
          ${fieldHtml({ id: 'au-f-email', name: 'email', type: 'email', placeholder: 'Enter your email', label: 'Email address', icon: ICONS.mail, value: cachedForm.email, autocomplete: 'email' })}
          ${alertHtml}
          <button type="submit" class="dv-auth__primary"><span>Send Reset Link</span><span aria-hidden="true">→</span></button>
          <button type="button" class="dv-auth__secondary" data-auth-mode="login">Back to Sign In</button>
        </form>`;
    } else if (isReg) {
      bodyEl.innerHTML = `
        <form class="dv-auth__form" data-auth-form novalidate>
          ${fieldHtml({ id: 'au-r-name', name: 'fullName', placeholder: 'Full name', label: 'Full name', icon: ICONS.user, value: cachedForm.fullName, autocomplete: 'name' })}
          ${fieldHtml({ id: 'au-r-email', name: 'email', type: 'email', placeholder: 'Enter your email', label: 'Email address', icon: ICONS.mail, value: cachedForm.email, autocomplete: 'email' })}
          ${fieldHtml({ id: 'au-r-phone', name: 'phone', type: 'tel', placeholder: 'Mobile number (optional)', label: 'Mobile number', icon: ICONS.phone, value: cachedForm.phone, autocomplete: 'tel' })}
          ${fieldHtml({ id: 'au-r-pw', name: 'password', type: 'password', placeholder: 'Create password (8+ chars)', label: 'Password', icon: ICONS.lock, autocomplete: 'new-password', isPassword: true })}
          <div class="dv-strength" data-strength>
            <div class="dv-strength__bars"><span class="dv-strength__bar"></span><span class="dv-strength__bar"></span><span class="dv-strength__bar"></span><span class="dv-strength__bar"></span></div>
            <span data-strength-label></span>
          </div>
          ${fieldHtml({ id: 'au-r-pw2', name: 'confirmPassword', type: 'password', placeholder: 'Confirm password', label: 'Confirm password', icon: ICONS.lock, autocomplete: 'new-password', isPassword: true })}
          ${alertHtml}
          <button type="submit" class="dv-auth__primary"><span>Create Account</span><span aria-hidden="true">→</span></button>
          <p class="dv-auth__foot-note">Customer accounts only. <button type="button" data-auth-mode="login">Already have an account?</button></p>
        </form>`;
    } else {
      bodyEl.innerHTML = `
        <form class="dv-auth__form" data-auth-form novalidate>
          ${fieldHtml({ id: 'au-l-email', name: 'email', type: 'email', placeholder: 'Enter your email', label: 'Email address', icon: ICONS.mail, value: cachedForm.email, autocomplete: 'email' })}
          ${fieldHtml({ id: 'au-l-pw', name: 'password', type: 'password', placeholder: 'Enter your password', label: 'Password', icon: ICONS.lock, autocomplete: 'current-password', isPassword: true })}
          <div class="dv-auth__row">
            <label class="dv-check"><input type="checkbox" name="remember" ${cachedForm.remember ? 'checked' : ''} /><span>Remember me</span></label>
            <button type="button" class="dv-text-link" data-auth-mode="forgot-password">Forgot password?</button>
          </div>
          ${alertHtml}
          <button type="submit" class="dv-auth__primary"><span>Sign In</span><span aria-hidden="true">→</span></button>
          <div class="dv-auth__or">or</div>
          <button type="button" class="dv-auth__secondary" data-auth-guest>${ICONS.user}<span>Continue as Guest</span></button>
          <p class="dv-auth__foot-note">Team member? <button type="button" data-auth-staff>Staff / Management Access</button></p>
        </form>`;
    }

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (animate && !prefersReduced) {
      gsap.fromTo(
        bodyEl.querySelectorAll('.dv-field, .dv-auth__row, .dv-auth__primary, .dv-auth__secondary'),
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.34, stagger: 0.035, ease: 'power3.out', clearProps: 'transform' }
      );
    }
  }

  function snapshotNonSensitive(form) {
    if (!form) return;
    if (form.fullName) cachedForm.fullName = form.fullName.value;
    if (form.email) cachedForm.email = form.email.value;
    if (form.phone) cachedForm.phone = form.phone.value;
    if (form.remember) cachedForm.remember = form.remember.checked;
  }

  function setMode(nextMode, { pushHistory = true } = {}) {
    if (!['login', 'register', 'forgot-password'].includes(nextMode)) return;
    snapshotNonSensitive(bodyEl.querySelector('form'));
    mode = nextMode;
    alertMessage = '';
    renderBody(true);
    if (pushHistory && onModeChange) onModeChange(mode);
  }

  function showErrors(errors) {
    bodyEl.querySelectorAll('[data-err]').forEach((el) => { el.textContent = ''; });
    bodyEl.querySelectorAll('[data-wrap]').forEach((el) => el.classList.remove('dv-field__wrap--error'));
    Object.entries(errors).forEach(([k, msg]) => {
      const errEl = bodyEl.querySelector(`[data-err="${k}"]`);
      const wrapEl = bodyEl.querySelector(`[data-wrap="${k}"]`);
      if (errEl) errEl.textContent = msg;
      if (wrapEl) wrapEl.classList.add('dv-field__wrap--error');
    });
  }

  function onInput(e) {
    if (e.target.name === 'password' && mode === 'register') {
      const { score, label } = scorePassword(e.target.value);
      const bars = bodyEl.querySelectorAll('.dv-strength__bar');
      const cls = ['', 'weak', 'fair', 'good', 'strong'][score];
      bars.forEach((b, i) => {
        b.className = `dv-strength__bar${i < score ? ` dv-strength__bar--${cls}` : ''}`;
      });
      const lbl = bodyEl.querySelector('[data-strength-label]');
      if (lbl) lbl.textContent = label;
    }
  }

  async function onSubmit(e) {
    const form = e.target.closest('[data-auth-form]');
    if (!form) return;
    e.preventDefault();
    snapshotNonSensitive(form);

    const payload = {
      fullName: form.fullName?.value || '',
      email: form.email?.value || '',
      phone: form.phone?.value || '',
      password: form.password?.value || '',
      confirmPassword: form.confirmPassword?.value || '',
    };

    const errors =
      mode === 'register'
        ? validateRegister(payload)
        : mode === 'forgot-password'
          ? validateForgot(payload)
          : validateLogin(payload);

    showErrors(errors);
    if (Object.keys(errors).length) return;

    const action = mode === 'forgot-password' ? 'forgot' : mode;
    const res = await submitAuthPreview(action);
    alertMessage = res.message;
    renderBody(false);
  }

  function onClick(e) {
    const eye = e.target.closest('[data-eye]');
    if (eye) {
      const inp = document.getElementById(eye.getAttribute('data-eye'));
      if (inp) {
        const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        eye.innerHTML = show ? ICONS.eye : ICONS.eyeOff;
        eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      }
      return;
    }
    const modeBtn = e.target.closest('[data-auth-mode]');
    if (modeBtn) {
      setMode(modeBtn.getAttribute('data-auth-mode'));
      return;
    }
    if (e.target.closest('[data-auth-home]') || e.target.closest('[data-auth-guest]')) {
      if (onNavigateHome) onNavigateHome();
      return;
    }
    if (e.target.closest('[data-auth-staff]')) {
      alertMessage =
        'Staff & management access requires backend role-based authentication (scheduled for Phase 5).';
      renderBody(false);
    }
  }

  // Subtle pointer-responsive 3D crystal tilt & specular highlight (fine pointer only; suspended while typing!)
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFine = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function onPointerMove(e) {
    if (prefersReduced || !isFine()) return;
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
    const r = glassEl.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / Math.max(1, r.width)) * 100;
    const my = ((e.clientY - r.top) / Math.max(1, r.height)) * 100;
    glassEl.style.setProperty('--mx', `${mx.toFixed(1)}%`);
    glassEl.style.setProperty('--my', `${my.toFixed(1)}%`);

    const nx = e.clientX / Math.max(1, window.innerWidth) - 0.5;
    const ny = e.clientY / Math.max(1, window.innerHeight) - 0.5;
    glassEl.classList.add('dv-glass--tilting');
    glassEl.style.transform = `rotateX(${(-ny * 5.2).toFixed(2)}deg) rotateY(${(nx * 6.0).toFixed(2)}deg)`;
    if (bgImg) {
      bgImg.style.transform = `scale(1.05) translate3d(${(-nx * 14).toFixed(1)}px, ${(-ny * 10).toFixed(1)}px, 0)`;
    }
  }

  function onPointerLeave() {
    glassEl.classList.remove('dv-glass--tilting');
    glassEl.style.transform = 'rotateX(0deg) rotateY(0deg)';
    if (bgImg) bgImg.style.transform = 'scale(1.04)';
  }

  root.addEventListener('click', onClick);
  root.addEventListener('submit', onSubmit);
  root.addEventListener('input', onInput);
  root.addEventListener('pointermove', onPointerMove, { passive: true });
  root.addEventListener('pointerleave', onPointerLeave);

  renderBody(false);

  if (!prefersReduced) {
    gsap.from(glassEl, { y: 22, opacity: 0, scale: 0.965, duration: 0.55, ease: 'power3.out', clearProps: 'transform' });
  }

  // Expose QA hook
  window.__DINEVERSE_AUTH__ = {
    getMode: () => mode,
    setMode: (m) => setMode(m),
  };

  function destroy() {
    root.removeEventListener('click', onClick);
    root.removeEventListener('submit', onSubmit);
    root.removeEventListener('input', onInput);
    root.removeEventListener('pointermove', onPointerMove);
    root.removeEventListener('pointerleave', onPointerLeave);
    delete window.__DINEVERSE_AUTH__;
    root.remove();
  }

  return { setMode, destroy };
}
