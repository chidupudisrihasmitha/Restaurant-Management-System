import { initLandingModule } from './landing/index.js';

const app = document.querySelector('#app');

if (app) {
  const cleanup = initLandingModule(app);
  if (import.meta.hot) {
    import.meta.hot.dispose(() => cleanup());
  }
}
