/**
 * Authentication service boundary for future FastAPI integration.
 *
 * SECURITY BOUNDARY (Phase 2 — Frontend UI Only):
 * - NO fake JWTs, NO mock logins, NO client-side role granting.
 * - NO password logging or browser storage persistence.
 * - All endpoints below represent planned backend contracts only.
 */

export const PLANNED_AUTH_ENDPOINTS = Object.freeze({
  login: 'POST /api/auth/login',
  registerCustomer: 'POST /api/auth/register',
  logout: 'POST /api/auth/logout',
  session: 'GET /api/auth/me',
  forgotPassword: 'POST /api/auth/forgot-password',
  resetPassword: 'POST /api/auth/reset-password',
  verifyEmail: 'POST /api/auth/verify-email',
});

export async function submitAuthPreview(action) {
  const messages = {
    login:
      'Sign-in service is not yet connected to the backend. Secure authentication arrives in a later phase.',
    register:
      'Customer account registration is not yet connected to the backend. No account was created.',
    forgot:
      'Password recovery email service is not yet connected. No reset link was sent.',
  };
  return {
    connected: false,
    message: messages[action] || 'Authentication service is not yet connected.',
  };
}
