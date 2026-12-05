// Tomoshi Dot: boots each part of the page on its own, so one failure (no
// WebGL, a blocked CDN) never takes the rest of the story down with it.
import { initPixelLabels } from './pixel.js';
import { addScreen, CYCLES } from './screens.js';
import { initMood } from './mood.js';
import { initStatus } from './status.js';
import { initReserve } from './reserve.js';
import { webglOK } from './util.js';

const safely = (name, fn) => {
  try { return fn(); } catch (err) { console.warn(`[tomoshi] ${name} failed:`, err); return null; }
};

safely('pixel labels', () => initPixelLabels());
safely('mood', () => initMood());
safely('status', () => initStatus());

// The moods drawer: every panel runs its own state for real.
safely('moods', () => {
  document.querySelectorAll('.mood canvas[data-screen]').forEach((cv) => {
    const state = cv.dataset.screen;
    addScreen(cv, { state, cycle: CYCLES[state] || 0 });
  });
});

safely('reserve', () => initReserve());

// The 3D acts load three.js from the CDN, so they come in last and apart.
const gl = webglOK();
const heroFallback = () => import('./hero-fallback.js').then((f) => f.initHeroFallback());
if (gl) {
  import('./hero.js').then((h) => { if (!safely('hero', () => h.initHero())) heroFallback(); })
    .catch((err) => { console.warn('[tomoshi] hero 3D unavailable:', err); heroFallback(); });
  import('./inside.js').then((i) => safely('inside', () => i.initInside()))
    .catch((err) => console.warn('[tomoshi] inside unavailable:', err));
} else {
  heroFallback();
}
import('./origin.js').then((o) => safely('origin', () => o.initOrigin()));
