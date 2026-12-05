// Pixel labels: any [data-px] element is redrawn in Tomoshi's 5x7 font.
// The real text stays in the DOM (visually hidden) for search, translation and
// screen readers; the canvas is decoration and is hidden from assistive tech.
import { glyph } from './oled.js';

const SCALE = 2;

function draw(el, str) {
  const cv = el.__pxCanvas;
  const dpr = Math.max(1, Math.round(window.devicePixelRatio || 1));
  const w = Math.max(1, str.length * 6 - 1), h = 7;
  cv.width = w * SCALE * dpr;
  cv.height = h * SCALE * dpr;
  cv.style.width = `${w * SCALE}px`;
  cv.style.height = `${h * SCALE}px`;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = getComputedStyle(el).color;
  const s = SCALE * dpr;
  let x = 0;
  for (const ch of str) {
    const g = glyph(ch);
    for (let i = 0; i < 5; i++) for (let r = 0; r < 7; r++) if ((g[i] >> r) & 1) ctx.fillRect((x + i) * s, r * s, s, s);
    x += 6;
  }
  el.__pxText.textContent = str;
}

export function pixelLabel(el) {
  const str = el.textContent.trim().replace(/\s+/g, ' ');
  el.textContent = '';
  const text = document.createElement('span');
  text.className = 'px__text';
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  el.append(text, cv);
  el.classList.add('px');
  el.__pxCanvas = cv;
  el.__pxText = text;
  draw(el, str);
}

/** Change a pixel label's text (the status line's registers use this). */
export function setPixelText(el, str) {
  if (!el.__pxCanvas) { el.textContent = str; pixelLabel(el); return; }
  if (el.__pxText.textContent !== str) draw(el, str);
}

export function initPixelLabels(root = document) {
  root.querySelectorAll('[data-px]').forEach(pixelLabel);
}
