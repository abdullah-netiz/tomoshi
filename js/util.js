export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); };
export const range = (x, a, b) => clamp01((x - a) / (b - a));
export const easeInOut = (x) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isNarrow = () => window.matchMedia('(max-width: 760px)').matches;

/** Progress through a pinned act, 0 when it pins and 1 when it releases. */
export function pinProgress(el) {
  const r = el.getBoundingClientRect();
  const travel = r.height - window.innerHeight;
  return travel > 0 ? clamp01(-r.top / travel) : 0;
}

/** Calls fn(isVisible) whenever el enters or leaves the viewport. */
export function whenVisible(el, fn, margin = '200px') {
  if (!('IntersectionObserver' in window)) { fn(true); return; }
  new IntersectionObserver((es) => es.forEach((e) => fn(e.isIntersecting)), { rootMargin: margin }).observe(el);
}

/** A rAF loop that only runs while `active()` is true; call wake() to restart it. */
export function loop(step) {
  let on = false, id = 0;
  const frame = (now) => { if (!on) return; step(now); id = requestAnimationFrame(frame); };
  return {
    start() { if (!on) { on = true; id = requestAnimationFrame(frame); } },
    stop() { on = false; cancelAnimationFrame(id); },
  };
}

export function webglOK() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch { return false; }
}
