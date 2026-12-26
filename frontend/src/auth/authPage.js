import './auth.css';
import { BRAND_CONFIG } from '../shared/brandConfig.js';
import { scorePassword, validateForgot, validateLogin, validateRegister } from './authValidation.js';
import {
  getCurrentSessionUser,
  loginUser,
  logoutUser,
  registerCustomer,
  requestPasswordReset,
} from './authService.js';

const ICONS = {
  cloche: `<svg width="18" height="12" viewBox="0 0 42 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 23h32M8 23a13 13 0 0 1 26 0M21 10V7M18 7h6"/></svg>`,
  mail: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/></svg>`,
  lock: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1s3.1 1.39 3.1 3.1v2z"/></svg>`,
  user: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>`,
  phone: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>`,
  eyeOff: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a20.4 20.4 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a20.6 20.6 0 0 1-2.16 3.19M1 1l22 22"/></svg>`,
  eye: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
};

const VALID_MODES = ['login', 'register', 'forgot-password'];

function field({ id, name, type = 'text', label, icon, autocomplete = 'off', isPassword = false }) {
  const trailing = isPassword
    ? `<button type="button" class="dv-dn-field__eye" data-eye="${id}" aria-label="Show password">${ICONS.eyeOff}</button>`
    : `<span class="dv-dn-field__icon" aria-hidden="true">${icon}</span>`;

  return `
    <div class="dv-dn-field dv-dn-slide" data-field="${name}">
      <div class="dv-dn-field__box">
        <input id="${id}" class="dv-dn-field__input" name="${name}" type="${type}" autocomplete="${autocomplete}" aria-describedby="${id}-err" />
        <label class="dv-dn-field__label" for="${id}">${label}</label>
        ${trailing}
      </div>
      <div class="dv-dn-field__err" id="${id}-err" data-err="${name}" role="alert"></div>
    </div>`;
}

/**
 * Mounts the Phase 2.3 Burgundy Noir Diagonal Authentication Experience connected to FastAPI.
 * All session checks occur strictly inside /auth — never on the public landing page.
 */
export function initAuthModule(mountEl, { initialMode = 'login', onNavigateHome, onModeChange } = {}) {
  let mode = VALID_MODES.includes(initialMode) ? initialMode : 'login';
  let activeUser = null;
  let disposed = false;

  const root = document.createElement('main');
  root.className = 'dv-dn';
  root.setAttribute('aria-label', `${BRAND_CONFIG.name} authentication`);

  root.innerHTML = `
    <button type="button" class="dv-dn__back" data-auth-home aria-label="Back to Home">
      <span aria-hidden="true">←</span><span>Back to Home</span>
    </button>

    <section class="dv-dn-shell" data-dn-shell>
      <div class="dv-dn-shape-primary" aria-hidden="true"></div>
      <div class="dv-dn-shape-secondary" aria-hidden="true"></div>

      <div class="dv-dn-mobile-band" aria-hidden="true">
        <span class="dv-dn-mobile-band__kicker">${BRAND_CONFIG.name}</span>
        <p class="dv-dn-mobile-band__title" data-mob-title>WELCOME BACK!</p>
        <p class="dv-dn-mobile-band__sub" data-mob-sub>Your dining journey awaits.</p>
      </div>

      <!-- LOGIN & AUTHENTICATED SESSION PANEL (Left) -->
      <div class="dv-dn-panel dv-dn-panel--signin" data-panel="login">
        <div class="dv-dn-brand dv-dn-slide">${ICONS.cloche}<span>${BRAND_CONFIG.name}</span></div>
        <h1 class="dv-dn-title dv-dn-slide" data-login-heading>Sign In</h1>

        <form data-auth-form="login" novalidate>
          ${field({ id: 'dn-l-email', name: 'email', type: 'email', label: 'Email', icon: ICONS.mail, autocomplete: 'email' })}
          ${field({ id: 'dn-l-pw', name: 'password', type: 'password', label: 'Password', icon: ICONS.lock, autocomplete: 'current-password', isPassword: true })}
          <div class="dv-dn-row dv-dn-slide">
            <label class="dv-dn-check"><input type="checkbox" name="remember" /><span>Remember me</span></label>
            <button type="button" class="dv-dn-link" data-auth-mode="forgot-password">Forgot password?</button>
          </div>
          <div class="dv-dn-alert" data-alert="login" role="status" hidden></div>
          <div class="dv-dn-btn-wrap dv-dn-slide">
            <button type="submit" class="dv-dn-btn">Sign In</button>
          </div>
          <p class="dv-dn-switch dv-dn-slide">
            Don't have an account?<br /><button type="button" class="dv-dn-link" data-auth-mode="register">Create Account</button>
          </p>
        </form>

        <div class="dv-dn-session" data-session-view hidden>
          <span class="dv-dn-role" data-session-role>CUSTOMER</span>
          <div class="dv-dn-session__name" data-session-name></div>
          <div class="dv-dn-session__email" data-session-email></div>
          <p class="dv-dn-note" style="max-width: 30ch; margin-top: 6px;">
            Your account session is active. Interactive 3D restaurant booking is prepared for Phase 3.
          </p>
          <div class="dv-dn-btn-wrap" style="width: 100%; margin-top: 10px;">
            <button type="button" class="dv-dn-btn" data-auth-logout>Sign Out</button>
          </div>
          <p class="dv-dn-switch" style="margin-top: 10px;">
            <button type="button" class="dv-dn-link" data-auth-home>Return to Landing Page</button>
          </p>
        </div>
      </div>

      <!-- REGISTER PANEL (Right) -->
      <div class="dv-dn-panel dv-dn-panel--register" data-panel="register">
        <h1 class="dv-dn-title dv-dn-slide">Create Account</h1>
        <form data-auth-form="register" novalidate>
          ${field({ id: 'dn-r-name', name: 'fullName', label: 'Full name', icon: ICONS.user, autocomplete: 'name' })}
          ${field({ id: 'dn-r-email', name: 'email', type: 'email', label: 'Email', icon: ICONS.mail, autocomplete: 'email' })}
          ${field({ id: 'dn-r-phone', name: 'phone', type: 'tel', label: 'Mobile (optional)', icon: ICONS.phone, autocomplete: 'tel' })}
          ${field({ id: 'dn-r-pw', name: 'password', type: 'password', label: 'Password (8+ chars)', icon: ICONS.lock, autocomplete: 'new-password', isPassword: true })}
          <div class="dv-dn-strength dv-dn-slide">
            <div class="dv-dn-strength__bars">
              <span class="dv-dn-strength__bar"></span><span class="dv-dn-strength__bar"></span><span class="dv-dn-strength__bar"></span><span class="dv-dn-strength__bar"></span>
            </div>
            <span data-strength-label></span>
          </div>
          ${field({ id: 'dn-r-pw2', name: 'confirmPassword', type: 'password', label: 'Confirm password', icon: ICONS.lock, autocomplete: 'new-password', isPassword: true })}
          <div class="dv-dn-alert" data-alert="register" role="status" hidden></div>
          <div class="dv-dn-btn-wrap dv-dn-slide">
            <button type="submit" class="dv-dn-btn">Create Account</button>
          </div>
          <p class="dv-dn-switch dv-dn-slide">
            Already have an account? <button type="button" class="dv-dn-link" data-auth-mode="login">Sign In</button>
          </p>
          <p class="dv-dn-note dv-dn-slide">Customer accounts only.</p>
        </form>
      </div>

      <!-- FORGOT PASSWORD PANEL (Left) -->
      <div class="dv-dn-panel dv-dn-panel--forgot" data-panel="forgot-password">
        <div class="dv-dn-brand dv-dn-slide">${ICONS.cloche}<span>${BRAND_CONFIG.name}</span></div>
        <h1 class="dv-dn-title dv-dn-slide">Reset Password</h1>
        <form data-auth-form="forgot-password" novalidate>
          ${field({ id: 'dn-f-email', name: 'email', type: 'email', label: 'Email', icon: ICONS.mail, autocomplete: 'email' })}
          <div class="dv-dn-alert" data-alert="forgot-password" role="status" hidden></div>
          <div class="dv-dn-btn-wrap dv-dn-slide">
            <button type="submit" class="dv-dn-btn">Send Reset Link</button>
          </div>
          <p class="dv-dn-switch dv-dn-slide">
            Remembered your password?<br /><button type="button" class="dv-dn-link" data-auth-mode="login">Back to Sign In</button>
          </p>
        </form>
      </div>

      <!-- WELCOME RIGHT (Sign In & Forgot) -->
      <div class="dv-dn-welcome dv-dn-welcome--right" aria-hidden="true">
        <span class="dv-dn-welcome__mark dv-dn-slide">${ICONS.cloche}<span>${BRAND_CONFIG.name}</span></span>
        <h2 class="dv-dn-welcome__title dv-dn-slide" data-wr-title>WELCOME<br />BACK!</h2>
        <p class="dv-dn-welcome__copy dv-dn-slide" data-wr-copy>Your dining journey awaits.</p>
      </div>

      <!-- WELCOME LEFT (Register) -->
      <div class="dv-dn-welcome dv-dn-welcome--left" aria-hidden="true">
        <span class="dv-dn-welcome__mark dv-dn-slide">${ICONS.cloche}<span>${BRAND_CONFIG.name}</span></span>
        <h2 class="dv-dn-welcome__title dv-dn-slide">WELCOME<br />TO ${BRAND_CONFIG.name.toUpperCase()}!</h2>
        <p class="dv-dn-welcome__copy dv-dn-slide">Discover a new dining experience.</p>
      </div>
    </section>

    <div class="dv-dn-meta">
      <button type="button" class="dv-dn-link" data-auth-guest>Continue as Guest</button>
      <span class="dv-dn-meta__dot" aria-hidden="true">·</span>
      <button type="button" class="dv-dn-link" data-auth-staff>Staff / Management Access</button>
    </div>
    <div class="dv-dn-alert" data-meta-alert role="status" hidden style="max-width: 540px; margin-top: -6px;"></div>
  `;

  mountEl.innerHTML = '';
  mountEl.appendChild(root);

  const shell = root.querySelector('[data-dn-shell]');
  const panels = {
    login: root.querySelector('[data-panel="login"]'),
    register: root.querySelector('[data-panel="register"]'),
    'forgot-password': root.querySelector('[data-panel="forgot-password"]'),
  };
  const loginForm = panels.login.querySelector('[data-auth-form="login"]');
  const loginHeading = panels.login.querySelector('[data-login-heading]');
  const sessionView = panels.login.querySelector('[data-session-view]');
  const sessionRole = panels.login.querySelector('[data-session-role]');
  const sessionName = panels.login.querySelector('[data-session-name]');
  const sessionEmail = panels.login.querySelector('[data-session-email]');
  const wrTitle = root.querySelector('[data-wr-title]');
  const wrCopy = root.querySelector('[data-wr-copy]');
  const mobTitle = root.querySelector('[data-mob-title]');
  const mobSub = root.querySelector('[data-mob-sub]');
  const metaAlert = root.querySelector('[data-meta-alert]');

  function syncFieldState(input) {
    const f = input.closest('.dv-dn-field');
    if (f) f.classList.toggle('is-filled', input.value.length > 0);
  }

  function clearPasswords(form) {
    if (!form) return;
    form.querySelectorAll('input[name="password"], input[name="confirmPassword"]').forEach((inp) => {
      inp.value = '';
      syncFieldState(inp);
    });
  }

  function renderSessionView(user) {
    activeUser = user;
    if (user) {
      loginHeading.textContent = 'Signed In';
      loginForm.hidden = true;
      sessionView.hidden = false;
      sessionRole.textContent = (user.role || 'customer').toUpperCase();
      sessionName.textContent = user.full_name || '';
      sessionEmail.textContent = user.email || '';
      wrTitle.innerHTML = 'YOU ARE<br />SIGNED IN!';
      wrCopy.textContent = 'Your secure session is active.';
      mobTitle.textContent = 'SIGNED IN!';
      mobSub.textContent = 'Your secure session is active.';
    } else {
      loginHeading.textContent = 'Sign In';
      loginForm.hidden = false;
      sessionView.hidden = true;
      applyModeClasses(mode);
    }
  }

  function applyModeClasses(targetMode) {
    shell.classList.toggle('dv-dn-shell--register', targetMode === 'register');
    shell.classList.toggle('dv-dn-shell--forgot', targetMode === 'forgot-password');

    Object.entries(panels).forEach(([key, el]) => {
      const active = key === targetMode;
      el.setAttribute('aria-hidden', String(!active));
      if ('inert' in el) el.inert = !active;
    });

    if (targetMode === 'forgot-password') {
      wrTitle.innerHTML = 'RECOVER<br />ACCESS';
      wrCopy.textContent = 'Enter your email for recovery options.';
      mobTitle.textContent = 'RECOVER ACCESS';
      mobSub.textContent = 'Enter your email for recovery options.';
    } else if (targetMode === 'register') {
      mobTitle.textContent = `WELCOME TO ${BRAND_CONFIG.name.toUpperCase()}!`;
      mobSub.textContent = 'Discover a new dining experience.';
    } else if (!activeUser) {
      wrTitle.innerHTML = 'WELCOME<br />BACK!';
      wrCopy.textContent = 'Your dining journey awaits.';
      mobTitle.textContent = 'WELCOME BACK!';
      mobSub.textContent = 'Your dining journey awaits.';
    }
  }

  function setAlert(targetMode, message, variant = 'info') {
    const box = root.querySelector(`[data-alert="${targetMode}"]`);
    if (!box) return;
    box.textContent = message || '';
    box.hidden = !message;
    box.classList.toggle('dv-dn-alert--success', variant === 'success');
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
      const fieldEl = form.querySelector(`[data-field="${name}"]`);
      if (errEl) errEl.textContent = msg;
      if (fieldEl) fieldEl.classList.add('is-invalid');
    });
  }

  function setMode(nextMode, { pushHistory = true, preserveLoginAlert = false } = {}) {
    if (!VALID_MODES.includes(nextMode) || nextMode === mode) return;
    const prevEmail = panels[mode]?.querySelector('input[name="email"]')?.value || '';
    const nextEmail = panels[nextMode]?.querySelector('input[name="email"]');
    if (prevEmail && nextEmail && !nextEmail.value) {
      nextEmail.value = prevEmail;
      syncFieldState(nextEmail);
    }
    setAlert(mode, '');
    if (!preserveLoginAlert) setAlert(nextMode, '');
    metaAlert.hidden = true;
    clearErrors(panels[nextMode]?.querySelector('form'));

    mode = nextMode;
    applyModeClasses(mode);
    if (pushHistory && onModeChange) onModeChange(mode);
  }

  function onFocusIn(e) {
    const f = e.target.closest?.('.dv-dn-field');
    if (f) f.classList.add('is-focused');
  }

  function onFocusOut(e) {
    const f = e.target.closest?.('.dv-dn-field');
    if (f) {
      f.classList.remove('is-focused');
      syncFieldState(e.target);
    }
  }

  function onInput(e) {
    const input = e.target;
    if (input.classList?.contains('dv-dn-field__input')) {
      syncFieldState(input);
      const f = input.closest('.dv-dn-field');
      if (f?.classList.contains('is-invalid')) {
        f.classList.remove('is-invalid');
        const err = f.querySelector('[data-err]');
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
    if (e.animationName === 'dvDnAutofill') syncFieldState(e.target);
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
      rememberMe: !!form.remember?.checked,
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
      if (formMode === 'register') {
        const res = await registerCustomer({
          fullName: payload.fullName,
          email: payload.email,
          mobile: payload.phone,
          password: payload.password,
          confirmPassword: payload.confirmPassword,
        });
        if (!res.ok) {
          setAlert('register', res.message);
          return;
        }
        // Clear sensitive fields, prefill email on Sign In, switch smoothly!
        const registeredEmail = res.data?.user?.email || payload.email;
        clearPasswords(form);
        const loginEmail = loginForm.querySelector('input[name="email"]');
        if (loginEmail) {
          loginEmail.value = registeredEmail;
          syncFieldState(loginEmail);
        }
        clearPasswords(loginForm);
        setAlert('login', res.data?.message || 'Account created successfully. Please sign in.', 'success');
        setMode('login', { preserveLoginAlert: true });
      } else if (formMode === 'login') {
        const res = await loginUser({
          email: payload.email,
          password: payload.password,
          rememberMe: payload.rememberMe,
        });
        clearPasswords(form);
        if (!res.ok) {
          setAlert('login', res.message);
          return;
        }
        setAlert('login', '');
        renderSessionView(res.data?.user || null);
      } else {
        const res = await requestPasswordReset({ email: payload.email });
        setAlert('forgot-password', res.ok ? res.data?.message : res.message, res.ok ? 'success' : 'info');
      }
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  async function onClick(e) {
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
    if (e.target.closest('[data-auth-logout]')) {
      await logoutUser();
      renderSessionView(null);
      setAlert('login', 'Signed out successfully.', 'success');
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
        'Staff and administrator accounts are provisioned securely and enforced via server-side role checks.';
      metaAlert.hidden = false;
    }
  }

  root.addEventListener('click', onClick);
  root.addEventListener('submit', onSubmit);
  root.addEventListener('input', onInput);
  root.addEventListener('focusin', onFocusIn);
  root.addEventListener('focusout', onFocusOut);
  root.addEventListener('animationstart', onAnimationStart);

  applyModeClasses(mode);

  // Check existing HttpOnly session strictly when visiting /auth (never on landing page!)
  getCurrentSessionUser().then((res) => {
    if (disposed) return;
    if (res.ok && res.data && mode === 'login') {
      renderSessionView(res.data);
    }
  });

  window.__DINEVERSE_AUTH__ = {
    theme: 'burgundy-noir-diagonal-v2',
    getMode: () => mode,
    setMode: (m, opts) => setMode(m, opts),
    getActiveUser: () => activeUser,
  };

  function destroy() {
    disposed = true;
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
