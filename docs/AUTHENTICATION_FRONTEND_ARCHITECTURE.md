# Authentication Frontend Architecture (Phase 2)

**Project:** `DineVerse` — Immersive 3D Dining and Smart Restaurant Management System  
**Module Path:** `frontend/src/auth/`  
**Scope:** Frontend UI, routing, client-side validation, and Phase 5 API contract boundary only.

---

## 1. SPA Routing & Module Isolation

Implemented inside [main.js](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/main.js) using `history.pushState` + `popstate` with dynamic `import()` code-splitting:

| Route | View / Mode | Behavior |
|---|---|---|
| `/` | Landing Module | Lazy-imports `landing/index.js`; preserves `sessionStorage['dineverse_preorder_v1']` |
| `/auth` | Auth (`login`) | Lazy-imports `auth/authPage.js` |
| `/auth?mode=register` | Auth (`register`) | Direct deep link & browser refresh supported |
| `/auth?mode=forgot-password` | Auth (`forgot-password`) | Direct deep link & browser refresh supported |

When switching routes, `cleanupActive()` cleanly tears down the outgoing module (stopping Lenis, GSAP ScrollTrigger, videos, and DOM event listeners) before mounting the incoming route.

---

## 2. File Breakdown

- **[authPage.js](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/auth/authPage.js)** — Mounts the single morphing Liquid Glass panel with Login, Register, and Forgot Password views, GSAP staggered transitions, password visibility toggles, pointer-responsive 3D tilt (suspended while typing in inputs, on touch, or under reduced motion), non-sensitive form draft retention across mode switches, `Continue as Guest`, `Back to Home`, and `Staff / Management Access` notice. Exposes `window.__DINEVERSE_AUTH__` for QA.
- **[auth.css](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/auth/auth.css)** — Fully scoped `.dv-auth` styling with `box-sizing: border-box`, optical glass layers (`backdrop-filter`, `mask-composite` rim bevel, specular radial gradient), recessed crystal pill inputs, autofill styling, custom translucent checkbox, password strength bars, and responsive mobile breakpoints (`520px`).
- **[authValidation.js](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/auth/authValidation.js)** — Pure client-side validation (`validateLogin`, `validateRegister`, `validateForgot`, `scorePassword`). Passwords are never persisted, cached across mode switches, or logged.
- **[authService.js](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/auth/authService.js)** — Documents the planned Phase 5 FastAPI endpoints (`PLANNED_AUTH_ENDPOINTS`) and provides honest `submitAuthPreview()` messaging stating that backend authentication is not yet connected.

---

## 3. Navigation Integration

- Added `{ id: 'sign-in', label: 'SIGN IN', variant: 'ghost', available: true, route: '/auth' }` to `BRAND_CONFIG.navActions` in [brandConfig.js](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/shared/brandConfig.js).
- Wired `onNavigateAuth` through [index.js](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/landing/index.js) and [navigation.js](file:///d:/II%20YEAR/TERM%20II/ADS/Project/Restaurant-Management-System/frontend/src/landing/components/navigation.js), preserving `cmd`/`ctrl`/`shift` new-tab behavior and the existing desktop/mobile navbar aesthetic.

---

## 4. Security Posture (Phase 2 Boundary)

- **Zero mock JWTs or fake login sessions.**
- **Zero fake "account created" or "reset link sent" confirmations.**
- **Zero password logging, `localStorage`, or `sessionStorage` storage.**
- Full authentication, Argon2/bcrypt hashing, token/cookie sessions, CSRF protection, rate limiting, and role-based access control (Customer vs Staff/Management) are reserved for **Phase 5 (FastAPI + SQLite)**.
