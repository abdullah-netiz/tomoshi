// The Tomoshi Dot keychain as a real 3D object (three.js).
// The screen is a live texture fed by the firmware renderer, so the character
// on the model is the same frame the device would show.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Real proportions, in centimetres: a 0.96" panel is about 2.6 x 1.3 cm of
// active area, so the shell lands around 4.4 x 3.6 x 1.3 cm.
const SHELL_W = 4.4, SHELL_H = 3.6, SHELL_D = 1.3;
const SCREEN_W = 2.56, SCREEN_H = 1.28;

const COLORS = {
  shell: 0xd8d0c4,     // warm bone, soft-touch
  bezel: 0x050608,
  board: 0x14231b,
  chip: 0x2b2f36,
  battery: 0xb9bec6,
  ring: 0xc9ccd1,
};

function roundedRectShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// A mochi half with a pillowy bevel on both faces. Assembled, the two halves
// overlap inside the shell and read as one soft 1.3 cm body.
function shellHalf(material) {
  const depth = SHELL_D / 2 - 0.32;
  const geo = new THREE.ExtrudeGeometry(roundedRectShape(SHELL_W - 0.64, SHELL_H - 0.64, 1.05), {
    depth, bevelEnabled: true, bevelThickness: 0.32, bevelSize: 0.32, bevelSegments: 10, curveSegments: 32,
  });
  const m = new THREE.Mesh(geo, material);
  m.castShadow = true;
  return m;
}

export function createKeychain({ screenCanvas } = {}) {
  const group = new THREE.Group();        // the whole device, pivot at its centre
  const parts = {};                        // named parts for the exploded view

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: COLORS.shell, roughness: 0.62, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.6,
    sheen: 0.4, sheenRoughness: 0.8, sheenColor: new THREE.Color(0xfff6ea),
  });

  // front and back halves of the shell
  const front = new THREE.Group();
  const frontShell = shellHalf(shellMat);
  front.add(frontShell);
  const back = new THREE.Group();
  const backShell = shellHalf(shellMat);
  backShell.rotation.y = Math.PI;
  back.add(backShell);

  // screen bezel (glass) sitting proud of the front face
  const frontZ = SHELL_D / 2;
  const bezelGeo = new THREE.ExtrudeGeometry(roundedRectShape(SCREEN_W + 0.42, SCREEN_H + 0.42, 0.22), {
    depth: 0.04, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 12,
  });
  const bezel = new THREE.Mesh(bezelGeo, new THREE.MeshPhysicalMaterial({
    color: COLORS.bezel, roughness: 0.08, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05,
  }));
  bezel.position.set(0, 0.22, frontZ - 0.01);
  front.add(bezel);

  // the live screen
  const tex = new THREE.CanvasTexture(screenCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.anisotropy = 8;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(SCREEN_W, SCREEN_H),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }),
  );
  screen.position.set(0, 0.22, frontZ + 0.071);
  front.add(screen);

  // two soft buttons under the screen
  const btnMat = new THREE.MeshPhysicalMaterial({ color: 0xe3dcd1, roughness: 0.5, clearcoat: 0.3 });
  [-0.55, 0.55].forEach((x) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.12, 32), btnMat);
    b.rotation.x = Math.PI / 2;
    b.position.set(x, -1.12, frontZ + 0.02);
    b.castShadow = true;
    front.add(b);
  });

  // key ring: a lug on the shell and a split ring through it
  const ringMat = new THREE.MeshPhysicalMaterial({ color: COLORS.ring, metalness: 1, roughness: 0.22 });
  const lug = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.1, 16, 40), shellMat);
  // the lug stands in the YZ plane, so its hole runs along x
  lug.position.set(-1.2, SHELL_H / 2 + 0.1, 0);
  lug.rotation.y = Math.PI / 2;
  // the ring's lowest point sits on its own vertical axis, so turning it about
  // y keeps that point threaded through the lug
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.06, 18, 90), ringMat);
  ring.position.set(-1.2, SHELL_H / 2 + 0.95, 0);
  ring.rotation.set(0, 0.6, 0);
  const ringGroup = new THREE.Group();
  ringGroup.add(lug, ring);

  // internals, only seen when the device comes apart
  const oled = new THREE.Group();
  const oledGlass = new THREE.Mesh(new RoundedBoxGeometry(SCREEN_W + 0.5, SCREEN_H + 0.62, 0.09, 3, 0.04),
    new THREE.MeshPhysicalMaterial({ color: 0x0b0d12, roughness: 0.2, clearcoat: 1 }));
  const oledFlex = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xb36a1e, roughness: 0.45, metalness: 0.3 }));
  oledFlex.position.set(0, -(SCREEN_H + 0.62) / 2 - 0.2, -0.02);
  oled.add(oledGlass, oledFlex);

  const board = new THREE.Group();
  const pcb = new THREE.Mesh(new RoundedBoxGeometry(3.1, 2.3, 0.08, 3, 0.05),
    new THREE.MeshStandardMaterial({ color: COLORS.board, roughness: 0.6, metalness: 0.1 }));
  const esp = new THREE.Mesh(new RoundedBoxGeometry(0.7, 0.7, 0.12, 2, 0.02),
    new THREE.MeshStandardMaterial({ color: COLORS.chip, roughness: 0.4, metalness: 0.2 }));
  esp.position.set(-0.6, 0.25, 0.1);
  const imu = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.32, 0.08, 2, 0.02),
    new THREE.MeshStandardMaterial({ color: COLORS.chip, roughness: 0.4 }));
  imu.position.set(0.55, 0.4, 0.08);
  const usb = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.35, 0.3, 3, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xd5d8dd, metalness: 1, roughness: 0.3 }));
  usb.position.set(0, -1.05, 0.12);
  board.add(pcb, esp, imu, usb);

  const battery = new THREE.Mesh(new RoundedBoxGeometry(2.8, 2.0, 0.42, 4, 0.12),
    new THREE.MeshPhysicalMaterial({ color: COLORS.battery, metalness: 0.8, roughness: 0.35, clearcoat: 0.4 }));

  [oled, board, battery].forEach((g) => { g.visible = false; });
  group.add(back, battery, board, oled, front, ringGroup);
  Object.assign(parts, { front, back, oled, board, battery, ringGroup, screen, bezel });

  // Exploded view: 0 = assembled, 1 = fully apart along the depth axis.
  function setExplode(e) {
    const k = Math.max(0, Math.min(1, e));
    const s = k * k * (3 - 2 * k);
    const inside = k > 0.02;
    oled.visible = board.visible = battery.visible = inside;
    front.position.z = s * 3.2;
    oled.position.z = s * 1.9 + 0.2;
    board.position.z = s * 0.7;
    battery.position.z = -s * 0.7 - 0.1;
    back.position.z = -s * 2.1;
    ringGroup.position.y = s * 0.9;
    ringGroup.visible = k < 0.9;
  }
  setExplode(0);

  return { group, parts, texture: tex, setExplode, size: { w: SHELL_W, h: SHELL_H, d: SHELL_D, screenW: SCREEN_W, screenH: SCREEN_H, screenY: 0.22, frontZ } };
}

/**
 * A renderer + scene + camera on a canvas, with a night lighting rig:
 * one cool key from the screen side, a warm rim, and a faint room environment.
 */
export function createStage(canvas, { fov = 30, exposure = 1.0 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.22;

  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200);
  camera.position.set(0, 0, 16);

  const key = new THREE.DirectionalLight(0xdfe9ff, 0.9);
  key.position.set(-4, 5, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  const rim = new THREE.DirectionalLight(0xffb45a, 1.6);
  rim.position.set(6, 2, -6);
  const fill = new THREE.HemisphereLight(0x9fb4d8, 0x0a0c10, 0.35);
  const glow = new THREE.PointLight(0xcfe6ff, 1.1, 6, 1.6);   // the screen lighting its own face
  glow.position.set(0, 0.3, 2.2);
  scene.add(key, rim, fill, glow);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== Math.round(w * renderer.getPixelRatio()) || canvas.height !== Math.round(h * renderer.getPixelRatio())) {
      renderer.setSize(w, h, false);
    }
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  new ResizeObserver(resize).observe(canvas);

  return { THREE, renderer, scene, camera, lights: { key, rim, fill, glow }, resize, render: () => renderer.render(scene, camera) };
}

export { THREE };
