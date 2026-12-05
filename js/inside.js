// Act 5, inside: the keychain comes apart under the hand, one layer per label.
import { createKeychain, createStage } from './keychain3d.js';
import { addScreen, setVisible } from './screens.js';
import { pinProgress, range, lerp, reducedMotion, isNarrow, whenVisible, loop } from './util.js';

export function initInside() {
  const section = document.querySelector('.inside');
  const canvas = section.querySelector('.inside__device');
  const items = [...section.querySelectorAll('.parts li')];
  const rm = reducedMotion();

  const panel = document.createElement('canvas');
  panel.width = 512; panel.height = 256;
  let kc = null;
  const screen = addScreen(panel, {
    state: 'idle', opts: { quiet: true }, watch: section,
    onFrame: () => { if (kc) kc.texture.needsUpdate = true; },
  });

  const stage = createStage(canvas, { fov: 28, exposure: 1.1 });
  kc = createKeychain({ screenCanvas: panel });
  stage.scene.add(kc.group);
  stage.lights.glow.position.set(0, 0.3, 4.5);

  // The thresholds match the labels' cues in the markup.
  const AT = [0.12, 0.24, 0.36, 0.48, 0.6];

  const run = loop((now) => {
    const p = pinProgress(section);
    const e = range(p, 0.06, 0.66);
    kc.setExplode(e);

    const narrow = isNarrow();
    const cam = stage.camera;
    const yaw = lerp(0.55, 1.05, e) + (rm ? 0 : Math.sin(now / 5000) * 0.03);
    const d = lerp(narrow ? 26 : 21, narrow ? 31 : 24, e);
    cam.position.set(Math.sin(yaw) * d, lerp(2.2, 4.2, e), Math.cos(yaw) * d);
    cam.lookAt(0, 0.2, lerp(0, 0.5, e));
    stage.render();

    let on = -1;
    AT.forEach((a, i) => { if (p >= a) on = i; });
    items.forEach((li, i) => li.classList.toggle('is-on', i === on));
  });

  whenVisible(section, (v) => { setVisible(screen, v); v ? run.start() : run.stop(); }, '0px');
}
