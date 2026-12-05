// The signature move: the page runs Tomoshi's own state machine.
//   awake  normal
//   sleep  after 12 s with no input; the page dims to sleep contrast
//   wake   any input while asleep; Tomoshi hops on every screen
//   shake  scrolling hard; every screen gets dizzy at once
// Same thresholds in spirit as the firmware: idle timeout, then a wake on any
// button, and a shake detector on sustained high acceleration.
import { broadcast } from './screens.js';

const SLEEP_AFTER = 12000;
const SHAKE_SPEED = 5.5;     // px per ms, sustained
const SHAKE_HOLD = 140;      // ms above the threshold before it counts
const SHAKE_COOLDOWN = 4200; // the shake animation is ~3.8 s

const listeners = new Set();
let mood = 'awake';
let sleepTimer = 0;
let lastShake = -Infinity;

export const onMood = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const currentMood = () => mood;

function set(next) {
  if (next === mood && next !== 'shake') return;
  mood = next === 'wake' ? 'awake' : next;
  document.body.dataset.mood = mood === 'shake' ? 'awake' : mood;
  broadcast(next);
  listeners.forEach((fn) => fn(next));
}

function armSleep() {
  clearTimeout(sleepTimer);
  sleepTimer = setTimeout(() => {
    if (document.visibilityState === 'visible') set('sleep');
  }, SLEEP_AFTER);
}

function activity() {
  if (mood === 'sleep') set('wake');
  armSleep();
}

export function initMood() {
  const opts = { passive: true };
  ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'focusin'].forEach((t) => window.addEventListener(t, activity, opts));

  // Shake: sustained scroll speed. Smoothed so one fast wheel notch is not a shake.
  let lastY = window.scrollY, lastT = performance.now(), v = 0, above = 0;
  window.addEventListener('scroll', () => {
    activity();
    const now = performance.now(), dt = Math.max(1, now - lastT);
    const inst = Math.abs(window.scrollY - lastY) / dt;
    v = v * 0.6 + inst * 0.4;
    above = v > SHAKE_SPEED ? above + dt : 0;
    lastY = window.scrollY; lastT = now;
    if (above > SHAKE_HOLD && now - lastShake > SHAKE_COOLDOWN) {
      lastShake = now; above = 0;
      set('shake');
      setTimeout(() => { if (mood === 'shake') { mood = 'awake'; listeners.forEach((fn) => fn('settle')); } }, 3800);
    }
  }, opts);

  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') activity(); });
  armSleep();
}
