// Act 1, idle: the keychain, already on, hanging in a dark entryway.
// Four planes move at different rates: the far plate barely, the device with
// the pointer, the near bokeh fastest, and the glow breathing with the screen.
import { createKeychain, createStage, THREE } from './keychain3d.js';
import { addScreen, setVisible } from './screens.js';
import { onMood } from './mood.js';
import { clamp01, lerp, reducedMotion, isNarrow, whenVisible, loop } from './util.js';

export function initHero() {
  const section = document.querySelector('.hero');
  const canvas = section.querySelector('.hero__device');
  const far = section.querySelector('[data-plane="far"]');
  const near = section.querySelector('[data-plane="near"]');
  const glow = section.querySelector('[data-plane="glow"]');
  const copy = section.querySelector('.hero__copy');

  // The screen texture: a full-resolution panel drawn off-page.
  const panel = document.createElement('canvas');
  panel.width = 1024; panel.height = 512;
  let kc = null;
  const screen = addScreen(panel, {
    state: 'idle', opts: { period: 7000 }, watch: section,
    onFrame: () => { if (kc) kc.texture.needsUpdate = true; },
  });

  const stage = createStage(canvas, { fov: 30, exposure: 0.8 });
  kc = createKeychain({ screenCanvas: panel });

  // Hang the device from the top of its ring: the pivot is the hanging point.
  const RING_TOP = kc.size.h / 2 + 1.9;
  const pivot = new THREE.Group();
  kc.group.position.set(1.2, -RING_TOP, 0);   // ring sits at x = -1.2 on the device
  pivot.add(kc.group);
  stage.scene.add(pivot);

  // Frame the device: where it sits on screen and how big, per layout.
  function frame() {
    const narrow = isNarrow();
    const cam = stage.camera, aspect = cam.aspect, t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const devH = kc.size.h + 1.9 * 2;  // device plus ring
    const wantH = narrow ? 0.4 : 0.56;  // share of viewport height
    const wantW = narrow ? 0.62 : 0.34; // share of viewport width
    const dH = devH / wantH / (2 * t);
    const dW = kc.size.w * 1.6 / wantW / (2 * t * aspect);
    const d = Math.max(dH, dW);
    cam.position.set(0, 0, d);
    cam.lookAt(0, 0, 0);
    const halfH = d * t, halfW = halfH * aspect;
    const cx = narrow ? 0 : 0.28, cy = narrow ? 0.3 : 0.06;   // NDC centre of the device body
    pivot.position.set(cx * halfW, cy * halfH + RING_TOP - devH / 2 + 0.6, 0);
  }
  frame();
  new ResizeObserver(() => { stage.resize(); frame(); }).observe(canvas);

  // Pointer: the device swings like something hanging from a ring.
  const rm = reducedMotion();
  let px = 0, py = 0, ang = 0, vel = 0, yaw = 0, hop = 0, hopV = 0;
  if (!rm && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('pointermove', (e) => {
      px = e.clientX / window.innerWidth - 0.5;
      py = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });
  }
  onMood((m) => {
    if (m === 'wake' && !rm) hopV = 0.14;
    if (m === 'shake' && !rm) vel += 0.06;
  });

  let lastT = performance.now();
  const run = loop((now) => {
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    const vh = window.innerHeight;
    const p = clamp01(window.scrollY / (section.offsetHeight - vh * 0.4));

    if (!rm) {
      // a damped pendulum pulled toward the pointer, with a breath of idle sway
      const target = -px * 0.32 + Math.sin(now / 2600) * 0.025;
      vel += ((target - ang) * 14 - vel * 2.6) * dt;
      ang += vel * dt * 2.2;
      yaw = lerp(yaw, px * 0.7 - 0.28, 0.04);
      hopV -= hop * 0.9; hopV *= 0.82; hop += hopV;
      pivot.rotation.set(py * 0.12, 0, ang);
      kc.group.rotation.y = yaw + Math.sin(now / 4100) * 0.06;
      kc.group.position.y = -RING_TOP + hop * 3;

      // planes: far drifts least, near most; the device rises a little with scroll
      far.style.transform = `translate3d(${-px * 10}px, ${-p * vh * 0.05 - py * 6}px, 0) scale(1.02)`;
      near.style.transform = `translate3d(${-px * 46}px, ${-p * vh * 0.34 - py * 26}px, 0)`;
      glow.style.transform = `translate3d(${-px * 18}px, ${-p * vh * 0.12}px, 0)`;
    } else {
      kc.group.rotation.y = -0.28;
    }
    stage.camera.position.y = -p * 1.4;
    glow.style.opacity = String((0.75 + 0.25 * screen.brightness) * (1 - p * 0.6));
    copy.style.opacity = String(1 - clamp01((p - 0.55) / 0.4));
    stage.render();
  });

  whenVisible(section, (on) => { setVisible(screen, on); if (on) { lastT = performance.now(); run.start(); } else run.stop(); });
  return { stage, keychain: kc, screen };
}

