/**
 * DineVerse Authentication API client (Phase 2.3).
 * Uses same-origin HttpOnly cookies via the Vite /api proxy.
 * Never stores access tokens, refresh tokens, or passwords in Web Storage.
 */

export const AUTH_ENDPOINTS = Object.freeze({
  register: '/api/auth/register',
  login: '/api/auth/login',
  refresh: '/api/auth/refresh',
  logout: '/api/auth/logout',
  me: '/api/auth/me',
  forgotPassword: '/api/auth/forgot-password',
  resetPassword: '/api/auth/reset-password',
  userProfile: '/api/users/me',
});

function readCookie(name) {
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : '';
}

function extractErrorMessage(data, fallback) {
  if (!data) return fallback;
  if (typeof data.detail === 'string') return data.detail;
  if (Array.isArray(data.detail) && data.detail.length > 0) {
    const first = data.detail[0];
    if (first && typeof first.msg === 'string') {
      return first.msg.replace(/^Value error,\s*/i, '');
    }
  }
  return fallback;
}

async function requestJson(url, { method = 'GET', body, csrf = false } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (csrf) {
    const token = readCookie('dv_csrf');
    if (token) headers['X-CSRF-Token'] = token;
  }

  let res;
  try {
    res = await fetch(url, {
      method,
      headers,
      credentials: 'same-origin',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    return { ok: false, status: 0, message: 'Unable to reach authentication server. Please verify the backend is running.' };
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      message: extractErrorMessage(data, 'Request failed. Please try again.'),
      data,
    };
  }
  return { ok: true, status: res.status, data };
}

export function registerCustomer({ fullName, email, mobile, password, confirmPassword }) {
  return requestJson(AUTH_ENDPOINTS.register, {
    method: 'POST',
    body: {
      full_name: fullName,
      email,
      mobile: mobile || null,
      password,
      confirm_password: confirmPassword,
    },
  });
}

export function loginUser({ email, password, rememberMe }) {
  return requestJson(AUTH_ENDPOINTS.login, {
    method: 'POST',
    body: {
      email,
      password,
      remember_me: !!rememberMe,
    },
  });
}

export function refreshSession() {
  return requestJson(AUTH_ENDPOINTS.refresh, {
    method: 'POST',
    csrf: true,
  });
}

export function logoutUser() {
  return requestJson(AUTH_ENDPOINTS.logout, {
    method: 'POST',
    csrf: true,
  });
}

export async function getCurrentSessionUser() {
  const me = await requestJson(AUTH_ENDPOINTS.me, { method: 'GET' });
  if (me.ok) return me;
  if (me.status === 401 && readCookie('dv_csrf')) {
    const refreshed = await refreshSession();
    if (refreshed.ok) {
      return { ok: true, status: refreshed.status, data: refreshed.data.user };
    }
  }
  return { ok: false, status: me.status, data: null };
}

export function requestPasswordReset({ email }) {
  return requestJson(AUTH_ENDPOINTS.forgotPassword, {
    method: 'POST',
    body: { email },
  });
}

export function updateMyProfile({ fullName, mobile }) {
  return requestJson(AUTH_ENDPOINTS.userProfile, {
    method: 'PATCH',
    csrf: true,
    body: {
      full_name: fullName,
      mobile: mobile || null,
    },
  });
}
