import gsap from 'gsap';
import './auth.css';
import { BRAND_CONFIG } from '../shared/brandConfig.js';
import { scorePassword, validateForgot, validateLogin, validateRegister } from './authValidation.js';
import { submitAuthPreview } from './authService.js';

const ICONS = {
  cloche: `<svg width="20" height="14" viewBox="0 0 42 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 23h32M8 23a13 13 0 0 1 26 0M21 10V7M18 7h6"/></svg>`,
  mail: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3 7 9 6 9-6"/></svg>`,
  lock: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
  user: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/></svg>`,
  phone: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 3.09 5.18 2 2 0 0 1 5.06 3h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L9 10.91a16 16 0 0 0 4.09 4.09l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  eyeOff: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a20.4 20.4 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a20.6 20.6 0 0 1-2.16 3.19M1 1l22 22"/></svg>`,
  eye: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
};

const VALID_MODES = ['login', 'register', 'forgot-password'];

function floatingField({ id, name, type = 'text', label, icon, autocomplete = 'off', isPassword = false }) {
  const trailing = isPassword
    ? `<button type="button" class="dv-dn-field__eye" data-eye="${id}" aria-label="Show password">${ICONS.eyeOff}</button>`
    : `<span class="dv-dn-field__icon" aria-hidden="true">${icon}</span>`;

  return `
    <div class="dv-dn-field" data-field="${name}">
      <div class="dv-dn-field__box">
        <input
          id="${id}"
          class="dv-dn-field__input"
          name="${name}"
          type="${type}"
          autocomplete="${autocomplete}"
          aria-describedby="${id}-err"
        />
        <label class="dv-dn-field__label" for="${id}">${label}</label>
        ${trailing}
      </div>
      <div class="dv-dn-field__err" id="${id}-err" data-err="${name}" role="alert"></div>
    </div>`;
}

/**
 * Mounts the Phase 2.1 Burgundy Noir Diagonal Authentication Experience.
 * Preserves all Phase 2 routing, validation, security boundaries, and backend-pending messaging.
 * Modes: 'login' | 'register' | 'forgot-password'
 */
export function initAuthModule(mountEl, { initialMode = 'login', onNavigateHome, onModeChange } = {}) {
  let mode = VALID_MODES.includes(initialMode) ? initialMode : 'login';
  let activeTl = null;
  let lastTransitionMs = 0;

  const root = document.createElement('main');
  root.className = 'dv-dn';
  root.setAttribute('aria-label', `${BRAND_CONFIG.name} authentication`);

  root.innerHTML = `
    <button type="button" class="dv-dn__back" data-auth-home aria-label="Back to Home">
      <span aria-hidden="true">←</span>
      <span>Back to Home</span>
    </button>

    <section class="dv-dn-shell" data-dn-shell>
      <div class="dv-dn-shape-primary" data-shape-primary aria-hidden="true"></div>
      <div class="dv-dn-shape-secondary" data-shape-secondary aria-hidden="true"></div>

      <div class="dv-dn-mobile-band" data-mobile-band aria-hidden="true">
        <span class="dv-dn-mobile-band__kicker">${BRAND_CONFIG.name}</span>
        <p class="dv-dn-mobile-band__title" data-mob-title>WELCOME BACK</p>
        <p class="dv-dn-mobile-band__sub" data-mob-sub>Your dining journey awaits.</p>
      </div>

      <!-- LOGIN PANEL (Left) -->
      <div class="dv-dn-panel dv-dn-panel--signin" data-panel="login">
        <div class="dv-dn-brand" data-stagger>${ICONS.cloche}<span>${BRAND_CONFIG.name}</span></div>
        <h1 class="dv-dn-title" data-stagger>Sign In</h1>
        <p class="dv-dn-sub" data-stagger>Continue your evening with ${BRAND_CONFIG.name}.</p>

        <form class="dv-dn-form" data-auth-form="login" novalidate>
          <div data-stagger>
            ${floatingField({ id: 'dn-l-email', name: 'email', type: 'email', label: 'Email address', icon: ICONS.mail, autocomplete: 'email' })}
          </div>
          <div data-stagger>
            ${floatingField({ id: 'dn-l-pw', name: 'password', type: 'password', label: 'Password', icon: ICONS.lock, autocomplete: 'current-password', isPassword: true })}
          </div>
          <div class="dv-dn-row" data-stagger>
            <label class="dv-dn-check">
              <input type="checkbox" name="remember" />
              <span>Remember me</span>
            </label>
            <button type="button" class="dv-dn-link" data-auth-mode="forgot-password">Forgot password?</button>
          </div>
          <div class="dv-dn-alert" data-alert="login" role="status" hidden></div>
          <div data-stagger>
            <button type="submit" class="dv-dn-btn"><span>Sign In</span><span aria-hidden="true">→</span></button>
          </div>
          <p class="dv-dn-switch" data-stagger>
            Don't have an account? <button type="button" class="dv-dn-link" data-auth-mode="register">Create Account</button>
          </p>
        </form>
      </div>

      <!-- REGISTER PANEL (Right) -->
      <div class="dv-dn-panel dv-dn-panel--register" data-panel="register">
        <h1 class="dv-dn-title" data-stagger>Create Account</h1>
        <p class="dv-dn-sub" data-stagger>Customer registration for dining previews.</p>

        <form class="dv-dn-form" data-auth-form="register" novalidate>
          <div data-stagger>
            ${floatingField({ id: 'dn-r-name', name: 'fullName', label: 'Full name', icon: ICONS.user, autocomplete: 'name' })}
          </div>
          <div data-stagger>
            ${floatingField({ id: 'dn-r-email', name: 'email', type: 'email', label: 'Email address', icon: ICONS.mail, autocomplete: 'email' })}
          </div>
          <div data-stagger>
            ${floatingField({ id: 'dn-r-phone', name: 'phone', type: 'tel', label: 'Mobile number (optional)', icon: ICONS.phone, autocomplete: 'tel' })}
          </div>
          <div data-stagger>
            ${floatingField({ id: 'dn-r-pw', name: 'password', type: 'password', label: 'Password (8+ chars)', icon: ICONS.lock, autocomplete: 'new-password', isPassword: true })}
          </div>
          <div class="dv-dn-strength" data-stagger>
            <div class="dv-dn-strength__bars">
              <span class="dv-dn-strength__bar"></span>
              <span class="dv-dn-strength__bar"></span>
              <span class="dv-dn-strength__bar"></span>
              <span class="dv-dn-strength__bar"></span>
            </div>
            <span data-strength-label></span>
          </div>
          <div data-stagger>
            ${floatingField({ id: 'dn-r-pw2', name: 'confirmPassword', type: 'password', label: 'Confirm password', icon: ICONS.lock, autocomplete: 'new-password', isPassword: true })}
          </div>
          <div class="dv-dn-alert" data-alert="register" role="status" hidden></div>
          <div data-stagger>
            <button type="submit" class="dv-dn-btn"><span>Create Account</span><span aria-hidden="true">→</span></button>
          </div>
          <p class="dv-dn-switch" data-stagger>
            Already have an account? <button type="button" class="dv-dn-link" data-auth-mode="login">Sign In</button>
          </p>
          <p class="dv-dn-note" data-stagger>Customer accounts only.</p>
        </form>
      </div>

      <!-- FORGOT PASSWORD PANEL (Left) -->
      <div class="dv-dn-panel dv-dn-panel--forgot" data-panel="forgot-password">
        <div class="dv-dn-brand" data-stagger>${ICONS.cloche}<span>${BRAND_CONFIG.name}</span></div>
        <h1 class="dv-dn-title" data-stagger>Reset Password</h1>
        <p class="dv-dn-sub" data-stagger>Enter your email to view recovery options.</p>

        <form class="dv-dn-form" data-auth-form="forgot-password" novalidate>
          <div data-stagger>
            ${floatingField({ id: 'dn-f-email', name: 'email', type: 'email', label: 'Email address', icon: ICONS.mail, autocomplete: 'email' })}
          </div>
          <div class="dv-dn-alert" data-alert="forgot-password" role="status" hidden></div>
          <div data-stagger>
            <button type="submit" class="dv-dn-btn"><span>Send Reset Link</span><span aria-hidden="true">→</span></button>
          </div>
          <p class="dv-dn-switch" data-stagger>
            Remembered your password? <button type="button" class="dv-dn-link" data-auth-mode="login">Back to Sign In</button>
          </p>
        </form>
      </div>

      <!-- WELCOME PANEL RIGHT (Sign In & Forgot) -->
      <div class="dv-dn-welcome dv-dn-welcome--right" data-welcome="right" aria-hidden="true">
        <span class="dv-dn-welcome__mark" data-w-stagger>${ICONS.cloche}<span>${BRAND_CONFIG.name}</span></span>
        <h2 class="dv-dn-welcome__title" data-w-stagger data-wr-title>WELCOME<br/>BACK</h2>
        <p class="dv-dn-welcome__copy" data-w-stagger data-wr-copy>Your dining journey awaits.</p>
      </div>

      <!-- WELCOME PANEL LEFT (Create Account) -->
      <div class="dv-dn-welcome dv-dn-welcome--left" data-welcome="left" aria-hidden="true">
        <span class="dv-dn-welcome__mark" data-w-stagger>${ICONS.cloche}<span>${BRAND_CONFIG.name}</span></span>
        <h2 class="dv-dn-welcome__title" data-w-stagger>WELCOME TO<br/>${BRAND_CONFIG.name.toUpperCase()}</h2>
        <p class="dv-dn-welcome__copy" data-w-stagger>Discover a new dining experience.</p>
      </div>
    </section>

    <div class="dv-dn-meta">
      <button type="button" class="dv-dn-link" data-auth-guest>Continue as Guest</button>
      <span class="dv-dn-meta__dot" aria-hidden="true">·</span>
      <button type="button" class="dv-dn-link" data-auth-staff>Staff / Management Access</button>
    </div>
    <div class="dv-dn-alert" data-meta-alert role="status" hidden style="max-width: 540px; text-align: center;"></div>
  `;

  mountEl.innerHTML = '';
  mountEl.appendChild(root);

  const shapePrimary = root.querySelector('[data-shape-primary]');
  const shapeSecondary = root.querySelector('[data-shape-secondary]');
  const panels = {
    login: root.querySelector('[data-panel="login"]'),
    register: root.querySelector('[data-panel="register"]'),
    'forgot-password': root.querySelector('[data-panel="forgot-password"]'),
  };
  const welcomeRight = root.querySelector('[data-welcome="right"]');
  const welcomeLeft = root.querySelector('[data-welcome="left"]');
  const wrTitle = root.querySelector('[data-wr-title]');
  const wrCopy = root.querySelector('[data-wr-copy]');
  const mobTitle = root.querySelector('[data-mob-title]');
  const mobSub = root.querySelector('[data-mob-sub]');
  const metaAlert = root.querySelector('[data-meta-alert]');

  const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.matchMedia('(max-width: 780px)').matches;

  function syncFieldState(input) {
    const field = input.closest('.dv-dn-field');
    if (!field) return;
    const filled = input.value.length > 0;
    field.classList.toggle('is-filled', filled);
  }

  function syncAllFields() {
    root.querySelectorAll('.dv-dn-field__input').forEach(syncFieldState);
  }

  function setPanelActive(targetMode) {
    Object.entries(panels).forEach(([key, el]) => {
      const active = key === targetMode;
      el.setAttribute('aria-hidden', String(!active));
      if ('inert' in el) el.inert = !active;
    });
  }

  function updateWelcomeText(targetMode) {
    if (targetMode === 'forgot-password') {
      wrTitle.innerHTML = 'RECOVER<br/>ACCESS';
      wrCopy.textContent = 'Return safely when backend recovery is enabled.';
      mobTitle.textContent = 'RECOVER ACCESS';
      mobSub.textContent = 'Enter your email for recovery options.';
    } else if (targetMode === 'register') {
      mobTitle.textContent = `WELCOME TO ${BRAND_CONFIG.name.toUpperCase()}`;
      mobSub.textContent = 'Discover a new dining experience.';
    } else {
      wrTitle.innerHTML = 'WELCOME<br/>BACK';
      wrCopy.textContent = 'Your dining journey awaits.';
      mobTitle.textContent = 'WELCOME BACK';
      mobSub.textContent = 'Your dining journey awaits.';
    }
  }

  function setAlert(targetMode, message) {
    const box = root.querySelector(`[data-alert="${targetMode}"]`);
    if (!box) return;
    if (!message) {
      box.textContent = '';
      box.hidden = true;
    } else {
      box.textContent = message;
      box.hidden = false;
    }
  }

  function clearErrors(form) {
    if (!form) return;
    form.querySelectorAll('[data-err]').forEach((el) => { el.textContent = ''; });
    form.querySelectorAll('.dv-dn-field').forEach((el) => el.classList.remove('is-invalid'));
  }

  function showErrors(form, errors) {
    clearErrors(form);
    Object.entries(errors).forEach(([name, msg]) => {
      const errEl = form.querySelector(`[data-err="${name}"]`);
      const field = form.querySelector(`[data-field="${name}"]`);
      if (errEl) errEl.textContent = msg;
      if (field) field.classList.add('is-invalid');
    });
  }

  function applyInstantState(targetMode) {
    const isReg = targetMode === 'register';
    gsap.set(shapePrimary, { rotate: isReg ? 0 : 10, skewY: isReg ? 0 : 38 });
    gsap.set(shapeSecondary, { rotate: isReg ? -10 : 0, skewY: isReg ? -38 : 0 });

    Object.entries(panels).forEach(([key, el]) => {
      const active = key === targetMode;
      const items = el.querySelectorAll('[data-stagger]');
      const xOff = key === 'register' ? 96 : -96;
      gsap.set(items, { x: active ? 0 : xOff, y: 0, opacity: active ? 1 : 0 });
    });

    gsap.set(welcomeRight.querySelectorAll('[data-w-stagger]'), { x: isReg ? 90 : 0, opacity: isReg ? 0 : 1 });
    gsap.set(welcomeLeft.querySelectorAll('[data-w-stagger]'), { x: isReg ? 0 : -90, opacity: isReg ? 1 : 0 });

    updateWelcomeText(targetMode);
    setPanelActive(targetMode);
    syncAllFields();
  }

  function animateTransition(fromMode, toMode) {
    if (activeTl) {
      activeTl.kill();
      activeTl = null;
    }

    const fromPanel = panels[fromMode];
    const toPanel = panels[toMode];
    const t0 = performance.now();

    if (prefersReduced()) {
      applyInstantState(toMode);
      lastTransitionMs = Math.round(performance.now() - t0);
      return;
    }

    if (isMobile()) {
      updateWelcomeText(toMode);
      setPanelActive(toMode);
      const tl = gsap.timeline({
        onComplete: () => {
          lastTransitionMs = Math.round(performance.now() - t0);
          activeTl = null;
        },
      });
      tl.fromTo(
        toPanel.querySelectorAll('[data-stagger]'),
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.30, stagger: 0.032, ease: 'power3.out', clearProps: 'transform' }
      );
      activeTl = tl;
      return;
    }

    const toIsReg = toMode === 'register';
    const fromIsReg = fromMode === 'register';
    const outX = fromIsReg ? 110 : -110;
    const inX = toIsReg ? 110 : -110;
    const fromItems = fromPanel.querySelectorAll('[data-stagger]');
    const toItems = toPanel.querySelectorAll('[data-stagger]');
    const wrItems = welcomeRight.querySelectorAll('[data-w-stagger]');
    const wlItems = welcomeLeft.querySelectorAll('[data-w-stagger]');

    const tl = gsap.timeline({
      onComplete: () => {
        setPanelActive(toMode);
        lastTransitionMs = Math.round(performance.now() - t0);
        activeTl = null;
      },
    });

    // Enable target immediately for zero dead click window while old exits
    setPanelActive(toMode);

    // 1. Outgoing form exits with snappy stagger
    tl.to(fromItems, {
      x: outX,
      opacity: 0,
      duration: 0.24,
      stagger: 0.028,
      ease: 'power2.in',
    }, 0);

    // 2. Signature Diagonal Geometric Sweep (when crossing between left and right sides)
    if (fromIsReg !== toIsReg) {
      if (toIsReg) {
        // Sign In / Forgot -> Register
        tl.to(wrItems, { x: 100, opacity: 0, duration: 0.22, stagger: 0.025, ease: 'power2.in' }, 0);
        tl.to(shapePrimary, { rotate: 0, skewY: 0, duration: 0.50, ease: 'power3.inOut' }, 0.06);
        tl.to(shapeSecondary, { rotate: -10, skewY: -38, duration: 0.52, ease: 'power3.inOut' }, 0.30);
        tl.call(() => updateWelcomeText(toMode), [], 0.44);
        tl.fromTo(wlItems, { x: -100, opacity: 0 }, { x: 0, opacity: 1, duration: 0.34, stagger: 0.04, ease: 'power3.out' }, 0.50);
      } else {
        // Register -> Sign In / Forgot
        tl.to(wlItems, { x: -100, opacity: 0, duration: 0.22, stagger: 0.025, ease: 'power2.in' }, 0);
        tl.to(shapeSecondary, { rotate: 0, skewY: 0, duration: 0.50, ease: 'power3.inOut' }, 0.06);
        tl.to(shapePrimary, { rotate: 10, skewY: 38, duration: 0.52, ease: 'power3.inOut' }, 0.30);
        tl.call(() => updateWelcomeText(toMode), [], 0.38);
        tl.fromTo(wrItems, { x: 100, opacity: 0 }, { x: 0, opacity: 1, duration: 0.34, stagger: 0.04, ease: 'power3.out' }, 0.50);
      }

      // 3. Incoming form staggers into place
      tl.fromTo(toItems, { x: inX, opacity: 0 }, { x: 0, opacity: 1, duration: 0.34, stagger: 0.038, ease: 'power3.out' }, 0.46);
    } else {
      // Login <-> Forgot Password (same side, coordinated welcome text refresh)
      tl.to(wrItems, { x: 36, opacity: 0, duration: 0.18, stagger: 0.02, ease: 'power2.in' }, 0);
      tl.call(() => updateWelcomeText(toMode), [], 0.20);
      tl.fromTo(wrItems, { x: 36, opacity: 0 }, { x: 0, opacity: 1, duration: 0.28, stagger: 0.035, ease: 'power3.out' }, 0.22);
      tl.fromTo(toItems, { x: -64, opacity: 0 }, { x: 0, opacity: 1, duration: 0.34, stagger: 0.042, ease: 'power3.out' }, 0.16);
    }

    activeTl = tl;
  }

  function setMode(nextMode, { pushHistory = true } = {}) {
    if (!VALID_MODES.includes(nextMode) || nextMode === mode) return;
    const prevMode = mode;
    // Copy non-sensitive email across panels if user typed it
    const prevEmail = panels[prevMode]?.querySelector('input[name="email"]')?.value || '';
    const nextEmailInput = panels[nextMode]?.querySelector('input[name="email"]');
    if (prevEmail && nextEmailInput && !nextEmailInput.value) {
      nextEmailInput.value = prevEmail;
      syncFieldState(nextEmailInput);
    }

    mode = nextMode;
    metaAlert.hidden = true;
    setAlert(prevMode, '');
    setAlert(nextMode, '');
    clearErrors(panels[nextMode]?.querySelector('form'));

    animateTransition(prevMode, nextMode);
    if (pushHistory && onModeChange) onModeChange(nextMode);
  }

  function onFocusIn(e) {
    const field = e.target.closest?.('.dv-dn-field');
    if (field) field.classList.add('is-focused');
  }

  function onFocusOut(e) {
    const input = e.target;
    const field = input.closest?.('.dv-dn-field');
    if (field) {
      field.classList.remove('is-focused');
      syncFieldState(input);
    }
  }

  function onInput(e) {
    const input = e.target;
    if (input.classList?.contains('dv-dn-field__input')) {
      syncFieldState(input);
      const field = input.closest('.dv-dn-field');
      if (field?.classList.contains('is-invalid')) {
        field.classList.remove('is-invalid');
        const err = field.querySelector('[data-err]');
        if (err) err.textContent = '';
      }
    }

    if (input.name === 'password' && input.closest('[data-auth-form="register"]')) {
      const { score, label } = scorePassword(input.value);
      const bars = panels.register.querySelectorAll('.dv-dn-strength__bar');
      const cls = ['', 'weak', 'fair', 'good', 'strong'][score];
      bars.forEach((b, i) => {
        b.className = `dv-dn-strength__bar${i < score ? ` dv-dn-strength__bar--${cls}` : ''}`;
      });
      const lbl = panels.register.querySelector('[data-strength-label]');
      if (lbl) lbl.textContent = label;
    }
  }

  function onAnimationStart(e) {
    if (e.animationName === 'dvDnAutofill') {
      syncFieldState(e.target);
    }
  }

  async function onSubmit(e) {
    const form = e.target.closest('[data-auth-form]');
    if (!form) return;
    e.preventDefault();

    const formMode = form.getAttribute('data-auth-form');
    const payload = {
      fullName: form.fullName?.value || '',
      email: form.email?.value || '',
      phone: form.phone?.value || '',
      password: form.password?.value || '',
      confirmPassword: form.confirmPassword?.value || '',
    };

    const errors =
      formMode === 'register'
        ? validateRegister(payload)
        : formMode === 'forgot-password'
          ? validateForgot(payload)
          : validateLogin(payload);

    showErrors(form, errors);
    if (Object.keys(errors).length) {
      setAlert(formMode, '');
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    try {
      const action = formMode === 'forgot-password' ? 'forgot' : formMode;
      const res = await submitAuthPreview(action);
      setAlert(formMode, res.message);
    } finally {
      if (btn) btn.disabled = false;
    }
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
      e.preventDefault();
      setMode(modeBtn.getAttribute('data-auth-mode'));
      return;
    }

    if (e.target.closest('[data-auth-home]') || e.target.closest('[data-auth-guest]')) {
      if (onNavigateHome) onNavigateHome();
      return;
    }

    if (e.target.closest('[data-auth-staff]')) {
      metaAlert.textContent =
        'Staff & management access requires backend role-based authentication (scheduled for Phase 5).';
      metaAlert.hidden = false;
    }
  }

  root.addEventListener('click', onClick);
  root.addEventListener('submit', onSubmit);
  root.addEventListener('input', onInput);
  root.addEventListener('focusin', onFocusIn);
  root.addEventListener('focusout', onFocusOut);
  root.addEventListener('animationstart', onAnimationStart);

  applyInstantState(mode);

  // Clean subtle entrance on initial mount
  if (!prefersReduced()) {
    gsap.from(root.querySelector('[data-dn-shell]'), {
      y: 18,
      opacity: 0,
      scale: 0.985,
      duration: 0.45,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });
  }

  // Expose QA hook
  window.__DINEVERSE_AUTH__ = {
    theme: 'burgundy-noir-diagonal',
    getMode: () => mode,
    setMode: (m, opts) => setMode(m, opts),
    getLastTransitionMs: () => lastTransitionMs,
    isAnimating: () => !!activeTl,
  };

  function destroy() {
    if (activeTl) {
      activeTl.kill();
      activeTl = null;
    }
    root.removeEventListener('click', onClick);
    root.removeEventListener('submit', onSubmit);
    root.removeEventListener('input', onInput);
    root.removeEventListener('focusin', onFocusIn);
    root.removeEventListener('focusout', onFocusOut);
    root.removeEventListener('animationstart', onAnimationStart);
    delete window.__DINEVERSE_AUTH__;
    root.remove();
  }

  return { setMode, destroy };
}
