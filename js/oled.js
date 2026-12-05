// Tomoshi's 128x64 1-bit screen, drawn exactly like the firmware draws it.
// This is the same renderer as the device (src/render.cpp), so every screen on
// the site shows real frames, not an illustration of them.

export const W = 128;
export const H = 64;

// Classic 5x7 column font, LSB = top row. Lowercase only, like Tomoshi.
const F = {
  ' ': [0, 0, 0, 0, 0], '!': [0, 0, 95, 0, 0], "'": [0, 0, 3, 0, 0], ',': [0, 80, 48, 0, 0],
  '.': [0, 96, 96, 0, 0], '?': [2, 1, 81, 9, 6], '-': [8, 8, 8, 8, 8], ':': [0, 54, 54, 0, 0],
  '%': [35, 19, 8, 100, 98], '·': [0, 0, 8, 0, 0],
  '0': [62, 81, 73, 69, 62], '1': [0, 66, 127, 64, 0], '2': [66, 97, 81, 73, 70], '3': [33, 65, 69, 75, 49],
  '4': [24, 20, 18, 127, 16], '5': [39, 69, 69, 69, 57], '6': [60, 74, 73, 73, 48], '7': [1, 113, 9, 5, 3],
  '8': [54, 73, 73, 73, 54], '9': [6, 73, 73, 41, 30],
  a: [32, 84, 84, 84, 120], b: [127, 72, 68, 68, 56], c: [56, 68, 68, 68, 32], d: [56, 68, 68, 72, 127],
  e: [56, 84, 84, 84, 24], f: [8, 126, 9, 1, 2], g: [12, 82, 82, 82, 62], h: [127, 8, 4, 4, 120],
  i: [0, 68, 125, 64, 0], j: [32, 64, 68, 61, 0], k: [127, 16, 40, 68, 0], l: [0, 65, 127, 64, 0],
  m: [124, 4, 24, 4, 120], n: [124, 8, 4, 4, 120], o: [56, 68, 68, 68, 56], p: [124, 20, 20, 20, 8],
  q: [8, 20, 20, 24, 124], r: [124, 8, 4, 4, 8], s: [72, 84, 84, 84, 32], t: [4, 63, 68, 64, 32],
  u: [60, 64, 64, 32, 124], v: [28, 32, 64, 32, 28], w: [60, 64, 48, 64, 60], x: [68, 40, 16, 40, 68],
  y: [12, 80, 80, 80, 60], z: [68, 100, 84, 76, 68],
};

/** The 5x7 glyph for a character, as five column bytes (LSB = top row). */
export const glyph = (ch) => F[ch] || F[ch.toLowerCase()] || F['?'];

const parse = (rows) => {
  const pts = [];
  rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#') pts.push([x, y]); }));
  return { w: rows[0].length, h: rows.length, pts };
};
export const BODY = parse([
  '......#########......', '....#############....', '...###############...', '..#################..',
  '.###################.', '#####################', '#####################', '#####################',
  '#####################', '#####################', '.###################.', '..#################..',
  '....#############....',
]);
const SMALL = parse([
  '...#######...', '.###########.', '#############', '#############',
  '#############', '#############', '.###########.', '...#######...',
]);
export const OX = 53;
export const OY = 20;

export const LINES = {
  boot: ['tomoshi.', '...still on.'],
  wake: ["oh! you're back.", 'i was dreaming of voltage.', 'lights on. hi.'],
  idle: ['just a dot. a loud one.', 'nothing to report. love it.', 'i counted my pixels. all here.', 'is that lint? hello, lint.'],
  charging: ['mmm. electricity.', 'top me up. gently.', 'warm. fizzy. good.'],
  lowbatt: ['getting dim...', 'five more minutes?'],
  covered: ["it's dark. i'm fine.", "i'll keep a light on."],
  shake: ['whoa whoa whoa', 'my pixels!'],
  sleep: ['still on. just resting.'],
  milestone: ['100 days together.', "we've been through a lot of pockets."],
  full: ['full! i could glow forever.'],
};

export const px = (fb, x, y, v = 1) => {
  x = Math.round(x); y = Math.round(y);
  if (x >= 0 && y >= 0 && x < W && y < H) fb[y * W + x] = v;
};
const body = (fb, s, ox, oy, rev) => { for (const [x, y] of s.pts) if (!rev || rev(x, y)) px(fb, ox + x, oy + y, 1); };

function eyes(fb, mode, ox, oy, dx = 0, t = 0) {
  const L = 6 + dx, R = 14 + dx, c = (x, y) => px(fb, ox + x, oy + y, 0);
  if (mode === 'open') for (let y = 5; y <= 7; y++) { c(L, y); c(R, y); }
  else if (mode === 'wide') for (let y = 4; y <= 7; y++) { c(L, y); c(R, y); }
  else if (mode === 'closed') for (let k = -1; k <= 1; k++) { c(L + k, 7); c(R + k, 7); }
  else if (mode === 'happy') [[-1, 7], [0, 6], [1, 7]].forEach(([a, b]) => { c(L + a, b); c(R + a, b); });
  else if (mode === 'half') for (let y = 6; y <= 7; y++) { c(L, y); c(R, y); }
  else if (mode === 'dizzy') {
    const ring = [[-1, 5], [0, 5], [1, 5], [1, 6], [1, 7], [0, 7], [-1, 7], [-1, 6]], k = Math.floor(t / 90) % 8;
    ring.forEach((p, i) => { if (i !== k) c(L + p[0], p[1]); if (i !== 7 - k) c(R + p[0], p[1]); });
  }
}
const mouth = (fb, ox, oy) => px(fb, ox + 10, oy + 9, 0);
function smallEyes(fb, mode, ox, oy) {
  const c = (x, y) => px(fb, ox + x, oy + y, 0);
  if (mode === 'closed') { for (let k = -1; k <= 1; k++) { c(4 + k, 4); c(8 + k, 4); } }
  else { c(4, 4); c(8, 4); if (mode === 'open') { c(4, 3); c(8, 3); } }
}

export function text(fb, str, x, y) {
  for (const ch of str) {
    const g = glyph(ch);
    for (let i = 0; i < 5; i++) for (let r = 0; r < 7; r++) if ((g[i] >> r) & 1) px(fb, x + i, y + r, 1);
    x += 6;
  }
}
export function wrap(s, max = 21) {
  const out = []; let cur = '';
  for (const w of s.split(' ')) {
    if (!cur) cur = w;
    else if ((cur + ' ' + w).length <= max) cur += ' ' + w;
    else { out.push(cur); cur = w; }
  }
  if (cur) out.push(cur);
  return out.slice(0, 2);
}
function caption(fb, lines, n) {
  let left = n;
  const ys = lines.length === 1 ? [50] : [44, 54];
  lines.forEach((ln, i) => {
    const vis = ln.slice(0, Math.max(0, left));
    left -= ln.length + 1;
    text(fb, vis, Math.floor((W - (ln.length * 6 - 1)) / 2), ys[i]);
  });
}

const sparkPos = (t) => [OX + 10 + Math.round(2 * Math.sin(t / 1900)), OY - 5 + Math.round(0.6 * Math.sin(t / 1100))];
const sparkOn = (t) => t % 2600 > 130 && (t + 900) % 3700 > 110;
const shift = (t) => [[0, 0], [1, 0], [1, 1], [0, 1]][Math.floor(t / 8000) % 4];
const dist = (x, y) => Math.hypot(x - 10, y + 5);
const ty = (t, t0) => Math.floor((t - t0) / 40);

// Each state draws into fb and returns { b: brightness 0..1, cap, n, next }.
export const STATES = {
  off() { return { b: 0 }; },
  boot(t, fb) {
    if (t > 200 && (t > 700 || Math.floor(t / 120) % 2)) px(fb, OX + 10, OY - 5);
    const f = Math.min(1, Math.max(0, (t - 800) / 900));
    if (f > 0) body(fb, BODY, OX, OY, (x, y) => dist(x, y) <= 5 + f * 13);
    if (f === 1) eyes(fb, t > 1900 ? 'open' : 'closed', OX, OY);
    let cap = null, n = 0;
    if (t > 2100) { cap = t > 3300 ? LINES.boot : [LINES.boot[0]]; n = t > 3300 ? 9 + ty(t, 3300) : ty(t, 2100); }
    return { b: 1, cap, n, next: t > 5600 ? 'idle' : null };
  },
  idle(t, fb, o) {
    const [sx, sy] = shift(t), blink = t % 4300 < 140 || (t + 2100) % 5900 < 140, ph = t % 9000;
    const dx = ph > 3000 && ph < 4200 ? -2 : ph > 6000 && ph < 7200 ? 2 : 0;
    body(fb, BODY, OX + sx, OY + sy); eyes(fb, blink ? 'closed' : 'open', OX + sx, OY + sy, dx);
    const [a, b] = sparkPos(t); if (sparkOn(t)) px(fb, a + sx, b + sy);
    if (o && o.quiet) return { b: 1 };
    const L = LINES.idle, P = (o && o.period) || 7000, lt = (t + P - 2000) % P, i = (Math.floor((t + P - 2000) / P) + ((o && o.base) || 0)) % L.length;
    return { b: 1, cap: lt < 4200 ? wrap(L[i]) : null, n: ty(lt, 0) };
  },
  sleep(t, fb) {
    body(fb, BODY, OX, OY); eyes(fb, 'closed', OX, OY);
    if (t % 3000 < 2200) px(fb, OX + 10, OY - 4);
    const zt = t % 2400;
    if (zt < 1800) {
      const zx = OX + 20 + Math.floor(zt / 600), zy = OY - 1 - Math.floor(zt / 300);
      [[0, 0], [1, 0], [2, 0], [1, 1], [0, 2], [1, 2], [2, 2]].forEach(([x, y]) => px(fb, zx + x, zy + y));
    }
    return { b: 0.3, cap: t < 3800 ? wrap(LINES.sleep[0]) : null, n: ty(t, 300) };
  },
  wake(t, fb, o) {
    const hop = [0, -1, -3, -4, -3, -1, 0][Math.min(6, Math.floor(t / 70))];
    body(fb, BODY, OX, OY + hop); eyes(fb, t < 550 ? 'wide' : 'open', OX, OY + hop);
    px(fb, OX + 10, OY - 5 + hop - (t < 300 ? 1 : 0));
    const line = LINES.wake[((o && o.line) || 0) % LINES.wake.length];
    return { b: Math.min(1, 0.3 + t / 200), cap: wrap(line), n: ty(t, 150), next: t > 3200 ? 'idle' : null };
  },
  charging(t, fb) {
    body(fb, BODY, OX, OY); eyes(fb, 'closed', OX, OY); px(fb, OX + 10, OY - 5);
    const L = LINES.charging, lt = t % 5000, i = Math.floor(t / 5000) % L.length;
    return { b: 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t / 380)), cap: lt < 3600 ? wrap(L[i]) : null, n: ty(lt, 0) };
  },
  full(t, fb) {
    body(fb, BODY, OX, OY); eyes(fb, 'happy', OX, OY);
    const sx = OX + 10, sy = OY - 5; px(fb, sx, sy);
    if (Math.floor(t / 220) % 2) [[-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(([a, b]) => px(fb, sx + a, sy + b));
    return { b: 1, cap: wrap(LINES.full[0]), n: ty(t, 200), next: t > 4500 ? 'idle' : null };
  },
  lowbatt(t, fb) {
    const j = ((Math.floor(t / 90) * 7) % 3) - 1, ox = 58 + j, oy = 24;
    body(fb, SMALL, ox, oy); smallEyes(fb, t % 3500 < 160 ? 'closed' : 'half', ox, oy);
    if (t % 1800 < 500 || (t % 1800 > 700 && t % 1800 < 800)) px(fb, ox + 6, oy - 4);
    const L = LINES.lowbatt, lt = t % 5000, i = Math.floor(t / 5000) % L.length;
    return { b: 0.45, cap: lt < 3800 ? wrap(L[i]) : null, n: ty(lt, 0) };
  },
  covered(t, fb) {
    if (t < 450) { body(fb, BODY, OX, OY); eyes(fb, t < 250 ? 'wide' : 'closed', OX, OY); px(fb, OX + 10, OY - 5); }
    else if (t < 850) { body(fb, SMALL, 58, 25); smallEyes(fb, 'closed', 58, 25); px(fb, OX + 10, OY - 3); }
    else if (t % 1600 < 1250) px(fb, OX + 10, OY + 4);
    const second = t > 4200;
    return { b: t < 850 ? 1 : 0.6, cap: t > 1000 ? wrap(LINES.covered[second ? 1 : 0]) : null, n: ty(t, second ? 4200 : 1000) };
  },
  shake(t, fb) {
    let ox = OX, mode = 'open', lag = 0, cap = null, n = 0, m = false;
    if (t < 1900) { const w = Math.round(2 * Math.sin(t / 45)); ox += w; lag = -w * 2; mode = 'dizzy'; m = true; cap = wrap(LINES.shake[0]); n = ty(t, 0); }
    else if (t < 2800) { mode = 'dizzy'; m = true; cap = wrap(LINES.shake[1]); n = ty(t, 1900); }
    else if (t < 3600) mode = 'happy';
    body(fb, BODY, ox, OY); eyes(fb, mode, ox, OY, 0, t < 1900 ? t : t * 0.4); if (m) mouth(fb, ox, OY);
    px(fb, ox + 10 + lag, OY - 5);
    return { b: 1, cap, n, next: t > 3800 ? 'idle' : null };
  },
  milestone(t, fb) {
    const hop = t < 500 ? [0, -2, -3, -2, 0][Math.floor(t / 100)] : 0;
    body(fb, BODY, OX, OY + hop); eyes(fb, 'happy', OX, OY + hop); mouth(fb, OX, OY + hop);
    const sx = OX + 10, sy = OY - 5 + hop; px(fb, sx, sy);
    if (Math.floor(t / 220) % 2) [[-2, -2], [2, -2], [-2, 2], [2, 2]].forEach(([a, b]) => px(fb, sx + a, sy + b));
    const second = t > 4200;
    return { b: 1, cap: wrap(LINES.milestone[second ? 1 : 0]), n: ty(t, second ? 4200 : 300), next: t > 9500 ? 'idle' : null };
  },
  shutdown(t, fb) {
    const f = Math.min(1, Math.max(0, (t - 300) / 800));
    if (f < 1) { body(fb, BODY, OX, OY, (x, y) => dist(x, y) <= 18 - f * 13); if (t < 300) eyes(fb, 'closed', OX, OY); }
    if (t < 2300) px(fb, OX + 10, OY - 5);
    return { b: 1, next: t > 2600 ? 'off' : null };
  },
};

/** Render one frame of a state into fb (Uint8Array W*H). Returns brightness and next state. */
export function renderFrame(name, t, fb, opts) {
  fb.fill(0);
  const r = STATES[name](t, fb, opts) || {};
  if (r.cap && !(opts && opts.noCaption)) caption(fb, r.cap, r.n ?? 99);
  return r;
}

// Phosphor colour of a lit pixel, and the panel's off colour.
export const LIT = [234, 246, 255];
export const OFF = '#030406';

/**
 * Paint fb onto a 2D context at `scale` px per OLED pixel, with the faint gap
 * between pixels that makes a real panel read as a panel.
 */
export function paint(ctx, fb, brightness, scale, { gap = 1, off = OFF } = {}) {
  const c = ctx.canvas;
  ctx.fillStyle = off;
  ctx.fillRect(0, 0, c.width, c.height);
  if (brightness <= 0) return;
  ctx.fillStyle = `rgba(${LIT[0]},${LIT[1]},${LIT[2]},${brightness})`;
  const s = scale, g = Math.min(gap, s * 0.25);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (fb[y * W + x]) ctx.fillRect(x * s + g / 2, y * s + g / 2, s - g, s - g);
}

/**
 * A screen that runs Tomoshi on its own clock.
 *   const s = new Screen(canvas, { state: 'idle' }); s.start();
 * `mood` (set by the page) temporarily overrides the state for the
 * whole-page sleep/shake signature, then hands back.
 */
export class Screen {
  constructor(canvas, { state = 'idle', scale = 0, opts = {}, onFrame = null, loop = true } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.fb = new Uint8Array(W * H);
    this.base = state;
    this.state = state;
    this.opts = opts;
    this.loop = loop;
    this.t0 = performance.now();
    this.scale = scale || Math.max(1, Math.floor(canvas.width / W));
    this.onFrame = onFrame;
    this.brightness = 1;
    this.visible = true;
  }
  set(state, opts) {
    this.state = state;
    if (opts) this.opts = { ...this.opts, ...opts };
    this.t0 = performance.now();
  }
  frame(now = performance.now()) {
    const t = now - this.t0;
    const r = renderFrame(this.state, t, this.fb, this.opts);
    this.brightness = r.b ?? 1;
    paint(this.ctx, this.fb, this.brightness, this.scale);
    if (this.onFrame) this.onFrame(this);
    // A finished animation returns to this screen's own resting state, which
    // also loops a screen whose resting state is itself an animation.
    if (r.next) this.set(r.next === 'off' && !this.loop ? 'off' : this.base);
  }
}
