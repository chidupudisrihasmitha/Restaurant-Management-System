const app = document.querySelector('#app');

let activeCleanup = null;
let mountToken = 0;

function parseRoute() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/auth') {
    const mode = new URLSearchParams(window.location.search).get('mode');
    return {
      view: 'auth',
      mode: ['login', 'register', 'forgot-password'].includes(mode) ? mode : 'login',
    };
  }
  return { view: 'landing', mode: null };
}

function authModeToUrl(mode) {
  if (mode === 'register') return '/auth?mode=register';
  if (mode === 'forgot-password') return '/auth?mode=forgot-password';
  return '/auth';
}

function navigate(url, { replace = false } = {}) {
  const current = window.location.pathname + window.location.search;
  if (current !== url) {
    if (replace) window.history.replaceState({}, '', url);
    else window.history.pushState({}, '', url);
  }
  renderRoute();
}

function cleanupActive() {
  if (!activeCleanup) return;
  try {
    if (typeof activeCleanup === 'function') activeCleanup();
    else if (typeof activeCleanup.destroy === 'function') activeCleanup.destroy();
  } finally {
    activeCleanup = null;
  }
}

async function renderRoute() {
  if (!app) return;
  const token = ++mountToken;
  const route = parseRoute();

  cleanupActive();
  window.scrollTo(0, 0);

  if (route.view === 'auth') {
    const { initAuthModule } = await import('./auth/authPage.js');
    if (token !== mountToken) return;
    activeCleanup = initAuthModule(app, {
      initialMode: route.mode,
      onNavigateHome: () => navigate('/'),
      onModeChange: (nextMode) => {
        const nextUrl = authModeToUrl(nextMode);
        if (window.location.pathname + window.location.search !== nextUrl) {
          window.history.pushState({}, '', nextUrl);
        }
      },
    });
    return;
  }

  const { initLandingModule } = await import('./landing/index.js');
  if (token !== mountToken) return;
  activeCleanup = initLandingModule(app, {
    onNavigateAuth: (url = '/auth') => navigate(url),
  });
}

function onPopState() {
  renderRoute();
}

if (app) {
  window.addEventListener('popstate', onPopState);
  renderRoute();

  if (import.meta.hot) {
    import.meta.hot.dispose(() => {
      window.removeEventListener('popstate', onPopState);
      cleanupActive();
    });
  }
}
