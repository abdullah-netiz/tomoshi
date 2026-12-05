// No WebGL, or three.js could not load: show the flat panel instead, still
// running Tomoshi live, so the hero keeps its subject.
import { addScreen } from './screens.js';

export function initHeroFallback() {
  const section = document.querySelector('.hero');
  section.querySelector('.hero__device').hidden = true;
  const fb = section.querySelector('.hero__fallback');
  fb.hidden = false;
  addScreen(fb.querySelector('canvas'), { state: 'idle' });
}
