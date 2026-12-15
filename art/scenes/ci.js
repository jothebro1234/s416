import * as K from '../kit.js';
const { THREE } = K;
// Chaos Insurgency: a breached perimeter wall, insurgents moving through smoke.
export default async function ({ w, h }) {
  const renderer = K.makeRenderer(w, h, { exposure: 1.0 });
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0505);
  scene.fog = new THREE.FogExp2(0x1a0807, 0.012);
  K.room(scene, { w: 80, h: 30, d: 90, z0: -60, tone: 0.34, floorTone: 0.28, floorRough: 0.85, back: false, seed: 140 });
  // broken back wall made of chunks, leaving a ragged hole
  const wm = K.concrete(10, 10, { tone: 0.34, seed: 141, stains: 2 });
  const rand = K.rng(14);
  for (let x = -40; x < 40; x += 4) for (let y = 0; y < 30; y += 4) {
    const dx = x + 2, dy = y + 2;
    const hole = Math.hypot(dx / 1.2, (dy - 9) * 1.1) < 15 + rand() * 4;
    if (hole) continue;
    scene.add(K.box(4, 4, 3 + rand() * 1.5, wm, { x: dx, y: dy, z: -61 + rand() * 0.8, rz: (rand() - 0.5) * 0.08 }));
  }
  // rubble
  for (let i = 0; i < 70; i++) {
    const s = 0.6 + rand() * 2.6;
    scene.add(K.box(s, s * 0.7, s, wm, { x: (rand() - 0.5) * 34, y: s * 0.3, z: -58 + rand() * 26, ry: rand() * 3, rx: rand() * 0.6 }));
  }
  // red exterior light through the breach
  const back = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), K.glow(0x9c1c18, 0.7)); back.position.set(0, 20, -95); scene.add(back);
  K.spot(scene, { pos: [0, 14, -90], target: [0, 0, -50], color: 0xff3a2a, power: 2200, angle: 0.5, pen: 0.6 });
  scene.add(K.shaft({ from: [0, 12, -88], to: [0, 0, -50], radius: 16, color: 0xff3020, intensity: 0.03, topRadius: 14 }));
  scene.add(K.haze({ w: 90, h: 30, y: 12, z: -40, color: 0xb02a20, opacity: 0.12, falloff: 0.8 }));
  scene.add(K.haze({ w: 90, h: 30, y: 10, z: -20, color: 0x80201a, opacity: 0.08, falloff: 0.6 }));
  K.spot(scene, { pos: [18, 18, 10], target: [2, 4, -44], color: 0xd9b0a0, power: 7000, angle: 0.3, pen: 0.8 });
  // insurgents
  K.put(scene, 'ci', 'aim', -3, -40, 0.1, 3);
  K.put(scene, 'ci', 'walk', 6, -48, -0.15, 4);
  K.put(scene, 'ci', 'guard', -10, -50, 0.3, 5);
  K.put(scene, 'ci', 'aim', 12, -36, -0.4, 6);
  // flickering-free broken fixture
  scene.add(K.box(14, 0.4, 1, K.glow(0xffd0c0, 0.4), { x: -18, y: 27, z: -20, rz: 0.4, cast: false }));
  scene.add(new THREE.HemisphereLight(0x5a2018, 0x050202, 1.1));
  scene.add(K.dust({ count: 2400, box: [60, 30, 60], center: [0, 12, -40], size: 0.1, opacity: 0.45, color: 0xffa090 }));
  const camera = K.cam(w, h, 42, [4, 5, 22], [-1, 10, -70]);
  K.finish({ renderer, scene, camera, w, h, bloom: [0.4, 0.55, 0.85], grade: { uTint: new THREE.Color(1.08, 0.88, 0.85), uSat: 0.7, uGrain: 0.08, uCA: 0.004, uLift: 0x0c0303 } });
}
