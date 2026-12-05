// Every Tomoshi screen on the page, run from one clock.
// Screens only draw while they are on screen, at the panel's own pace (30 fps),
// and they all answer to the page's mood: sleep, wake and shake reach every
// screen at once.
import { Screen } from './oled.js';

const screens = new Set();
const visible = new WeakSet();
const FRAME_MS = 1000 / 30;
let last = 0;
let running = false;

const io = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const s = e.target.__screen;
      if (!s) return;
      if (e.isIntersecting) visible.add(s); else visible.delete(s);
    });
  }, { rootMargin: '120px' })
  : null;

function tick(now) {
  if (now - last >= FRAME_MS) {
    last = now;
    screens.forEach((s) => {
      if (!s.always && !visible.has(s)) return;
      // A screen whose resting state never ends on its own (a caption that
      // plays once) is restarted after `cycle` ms so the drawer keeps talking.
      if (s.cycle && s.state === s.base && now - s.t0 > s.cycle) s.set(s.base);
      s.frame(now);
    });
  }
  requestAnimationFrame(tick);
}

/**
 * Register a screen.
 *   canvas   the canvas to draw on (its width / 128 sets the pixel scale)
 *   state    resting state
 *   watch    element whose visibility gates drawing (defaults to the canvas)
 *   always   draw even when off screen (for textures whose host is a 3D scene)
 */
export function addScreen(canvas, { state = 'idle', opts = {}, cycle = 0, watch = null, always = false, onFrame = null } = {}) {
  const s = new Screen(canvas, { state, opts, onFrame });
  s.cycle = cycle;
  s.always = always;
  screens.add(s);
  const target = watch || canvas;
  target.__screen = s;
  if (io) io.observe(target); else visible.add(s);
  if (!running) { running = true; requestAnimationFrame(tick); }
  return s;
}

/** Let a 3D scene say whether its screen is in view. */
export function setVisible(s, on) { if (on) visible.add(s); else visible.delete(s); }

let wakeLine = 0;
/** Push a mood to every screen on the page. */
export function broadcast(mood) {
  screens.forEach((s) => {
    if (s.locked) return;
    if (mood === 'sleep') s.set('sleep');
    else if (mood === 'wake') s.set('wake', { line: wakeLine });
    else if (mood === 'shake') s.set('shake');
  });
  if (mood === 'wake') wakeLine++;
}

// The caption cycle lengths for states that do not loop by themselves.
export const CYCLES = { covered: 8800, sleep: 9000, idle: 0, wake: 0, shake: 0, charging: 0, lowbatt: 0, milestone: 0 };
