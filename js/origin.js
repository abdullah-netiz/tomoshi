// Act 2, boot: the peak.
//   0.00-0.18  blackout, one line of copy (authored silence)
//   0.18-0.66  one pixel holds, then grows into Tomoshi at viewport scale.
//              The boot animation is driven by scroll, not by the clock.
//   0.66-0.94  pull back: the giant panel becomes the screen of the 3D
//              keychain, matched to the pixel, and the camera dollies out.
import { renderFrame, paint, W, H } from './oled.js';
import { pinProgress, range, lerp, easeInOut, reducedMotion, isNarrow, whenVisible, loop, webglOK } from './util.js';

const fb = new Uint8Array(W * H);

export function initOrigin() {
  const section = document.querySelector('.origin');
  const panel = section.querySelector('.origin__panel');
  const deviceCanvas = section.querySelector('.origin__device');
  const ctx = panel.getContext('2d');
  const rm = reducedMotion();
  const has3D = webglOK();

  // Without 3D the boot still plays in full; the panel simply stays the panel.
  let stage = null, kc = null, THREE = null;
  if (has3D) {
    import('./keychain3d.js').then((m) => {
      THREE = m.THREE;
      stage = m.createStage(deviceCanvas, { fov: 30, exposure: 1.0 });
      kc = m.createKeychain({ screenCanvas: panel });
      stage.scene.add(kc.group);
    }).catch((err) => console.warn('[tomoshi] origin pull-back unavailable:', err));
  }

  const t0 = performance.now();

  const run = loop((now) => {
    const p = pinProgress(section);

    // ---- the panel --------------------------------------------------------
    const BOOT_END = 0.66;
    if (p < BOOT_END) {
      // the pixel blinks awake, then holds steady through "One pixel didn't."
      const t = p < 0.3 ? lerp(200, 760, range(p, 0.18, 0.3)) : lerp(760, 4300, range(p, 0.3, BOOT_END));
      const r = p < 0.18 ? { b: 0 } : renderFrame('boot', t, fb, {});
      if (p < 0.18) fb.fill(0);
      paint(ctx, fb, r.b ?? 1, 8, { gap: 1.2 });
    } else {
      // after the boot it is simply alive, on its own clock
      renderFrame('idle', now - t0, fb, { quiet: true });
      paint(ctx, fb, 1, 8, { gap: 1.2 });
    }
    panel.style.opacity = p < 0.17 ? '0' : '1';

    // ---- the pull-back ----------------------------------------------------
    if (stage) {
      const k = range(p, 0.64, 0.94);
      const fade = rm ? range(p, 0.64, 0.72) : range(p, 0.64, 0.69);
      deviceCanvas.style.opacity = String(fade);
      panel.style.visibility = fade >= 1 ? 'hidden' : 'visible';
      if (fade > 0) {
        kc.texture.needsUpdate = true;
        frameCamera(rm ? 1 : easeInOut(k), now);
        stage.render();
      }
    }
  });

  // Start the camera exactly where the flat panel is, so the swap is invisible:
  // the 3D screen's projected width equals the panel's CSS width.
  function frameCamera(e, now) {
    const cam = stage.camera, t = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const vw = window.innerWidth, vh = window.innerHeight, aspect = vw / vh;
    const panelW = panel.getBoundingClientRect().width || vw;
    const r = panelW / vw;
    const screenZ = kc.size.frontZ + 0.071;
    const dStart = kc.size.screenW / (r * 2 * t * aspect);
    const narrow = isNarrow();
    const devH = kc.size.h + 1.9 * 2;
    const dEnd = Math.max(devH / (narrow ? 0.44 : 0.62) / (2 * t), (kc.size.w * 1.5) / ((narrow ? 0.7 : 0.36) * 2 * t * aspect));
    const d = lerp(dStart, dEnd, e);

    // at the end the device sits right of centre (left on mobile, above the copy)
    const tx = lerp(0, narrow ? 0 : -dEnd * t * aspect * 0.32, e);
    const ty = lerp(kc.size.screenY, narrow ? -dEnd * t * 0.18 : 0.4, e);
    const yaw = lerp(0, -0.42, e) + (e > 0.99 ? Math.sin(now / 3000) * 0.05 : 0);
    const pitch = lerp(0, 0.1, e);

    const target = new THREE.Vector3(tx, ty, lerp(screenZ, 0, e));
    cam.position.set(
      target.x + Math.sin(yaw) * d * Math.cos(pitch),
      target.y + Math.sin(pitch) * d,
      target.z + Math.cos(yaw) * d * Math.cos(pitch),
    );
    cam.lookAt(target);
  }

  whenVisible(section, (on) => (on ? run.start() : run.stop()), '0px');
}
