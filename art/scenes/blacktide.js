import * as K from '../kit.js';
const { THREE } = K;
// BLACKTIDE: a flooded containment hall. Teal industrial light, red warnings, black water.
export default async function ({ w, h, variant }) {
  const tall = variant === 'tall';
  const renderer = K.makeRenderer(w, h, { exposure: 2.4 });
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x030607);
  scene.fog = new THREE.FogExp2(0x06100f, 0.0075);
  const W = 110, H = 60, D = 260, Z0 = -200, WL = 3.2;
  K.room(scene, { w: W, h: H, d: D, z0: Z0, tone: 0.28, floorTone: 0.15, ceilTone: 0.14, seed: 160 });
  // submerged cell doors and pilasters
  const dm = K.steel({ tone: 0.22, color: 0x9fb3b0 });
  const pm = K.concrete(6, H, { tone: 0.25, seed: 161, stains: 2 });
  for (const s of [-1, 1]) for (let z = Z0 + 14; z < Z0 + D - 10; z += 22) {
    scene.add(K.box(5, H, 5, pm, { x: s * (W / 2 - 2.5), y: H / 2, z }));
    scene.add(K.box(1, 14, 10, dm, { x: s * (W / 2 - 0.5), y: 7, z: z + 11 }));
    scene.add(K.box(0.4, 0.4, 7, K.glow(0x3fd6c6, 2.4), { x: s * (W / 2 - 1), y: 16, z: z + 11, cast: false }));
  }
  // catwalk crossing the hall
  const cw = K.steel({ tone: 0.18 });
  scene.add(K.box(W, 1.2, 6, cw, { y: 28, z: Z0 + 90 }));
  scene.add(K.railing(W, { y: 28.6, z: Z0 + 87.2 }));
  scene.add(K.railing(W, { y: 28.6, z: Z0 + 92.8 }));
  // big end door, half sunk
  const d = K.blastDoor({ w: 40, h: 36, open: 0.0 }); d.position.set(0, 0, Z0 + 1); scene.add(d);
  K.pipeRun(scene, { from: [-W / 2 + 4, 46, Z0], len: D, r: 1.4, count: 2, gap: 3.4, tone: 0.16 });
  K.pipeRun(scene, { from: [W / 2 - 8, 50, Z0], len: D, r: 1.0, count: 3, gap: 2.4, tone: 0.16 });
  // lighting: teal overheads, red warnings
  for (let z = Z0 + 30; z < Z0 + D; z += 40) K.strip(scene, { x: 0, y: H - 1.5, z, len: 20, color: 0x7fe6da, power: 4 });
  K.spot(scene, { pos: [0, H - 2, Z0 + 60], target: [0, 0, Z0 + 40], color: 0x5fe0d0, power: 26000, angle: 0.4, pen: 0.8 });
  scene.add(K.shaft({ from: [0, H - 2, Z0 + 60], to: [0, WL, Z0 + 40], radius: 18, color: 0x5fe0d0, intensity: 0.07 }));
  K.spot(scene, { pos: [24, H - 2, Z0 + 140], target: [18, 0, Z0 + 130], color: 0x5fe0d0, power: 9000, angle: 0.3, pen: 0.8, shadow: false });
  scene.add(K.shaft({ from: [24, H - 2, Z0 + 140], to: [18, WL, Z0 + 130], radius: 12, color: 0x5fe0d0, intensity: 0.05 }));
  for (const [x, y, z] of [[-26, 40, Z0 + 2], [26, 40, Z0 + 2], [-W / 2 + 3, 22, Z0 + 120], [W / 2 - 3, 22, Z0 + 76]]) K.beacon(scene, { x, y, z, power: 160, dist: 60, size: 1, lens: 6 });
  // water
  if (!location.search.includes("nowater")) scene.add(K.water({ w: W, d: D, y: WL, tint: 0x041012, distort: 0.006 }));
  // MTF wading in, half submerged
  K.put(scene, 'mtf', 'aim', -4, Z0 + 70, Math.PI * 0.02, 3, 1.4);
  K.put(scene, 'mtf', 'guard', 5, Z0 + 76, -0.15, 4, 1.4);
  K.put(scene, 'mtf', 'guard', -10, Z0 + 82, 0.2, 5, 1.4);
  scene.add(new THREE.HemisphereLight(0x2a5a58, 0x020404, 0.7));
  scene.add(K.haze({ w: W, h: 24, y: 12, z: Z0 + 60, color: 0x4fbfb4, opacity: 0.08, falloff: 1.6 }));
  scene.add(K.dust({ count: 1600, box: [W, 40, 160], center: [0, 25, Z0 + 100], size: 0.08, opacity: 0.6, color: 0xbff5ee }));
  const camera = tall ? K.cam(w, h, 56, [0, 9, Z0 + 175], [0, 18, Z0]) : K.cam(w, h, 40, [-18, 8, Z0 + 180], [4, 16, Z0]);
  K.finish({ renderer, scene, camera, w, h, bloom: [0.55, 0.6, 0.8], grade: { uTint: new THREE.Color(0.9, 1.03, 1.02), uLift: 0x020707, uSat: 0.9 } });
}
