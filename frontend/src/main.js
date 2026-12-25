/**
 * Phase 0 application entry point.
 * Feature modules (landing, auth, booking3d) will be mounted here
 * after Phase 0 approval.
 */

import { APP_CONFIG } from './shared/config.js';

const app = document.querySelector('#app');

if (app) {
  app.innerHTML = `
    <section style="font-family: system-ui, sans-serif; padding: 2rem;">
      <h1>${APP_CONFIG.name}</h1>
      <p>Phase 0 foundation initialized. Feature modules pending approval.</p>
      <ul>
        <li><code>src/landing/</code> — Landing page module (not yet implemented)</li>
        <li><code>src/auth/</code> — Authentication module (not yet implemented)</li>
        <li><code>src/booking3d/</code> — 3D booking module (not yet implemented)</li>
        <li><code>src/shared/</code> — Shared config and API client</li>
      </ul>
    </section>
  `;
}
