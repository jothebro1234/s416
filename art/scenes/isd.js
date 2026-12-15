import * as K from '../kit.js';
const { THREE } = K;
// Internal Security: archive stacks under controlled crimson light.
export default async function ({ w, h }) {
  const renderer = K.makeRenderer(w, h, { exposure: 1.0 });
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x070405);
  scene.fog = new THREE.FogExp2(0x0b0405, 0.011);
  K.room(scene, { w: 80, h: 34, d: 140, z0: -110, tone: 0.28, floorTone: 0.22, floorRough: 0.3, seed: 130 });
  const shelf = K.steel({ tone: 0.18, color: 0xb0a0a0 });
  const boxM = [0x6b5f55, 0x5a5048, 0x7a6d60].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 }));
  const rand = K.rng(5);
  for (const x of [-30, -18, 18, 30]) {
    for (let z = -100; z < 10; z += 14) {
      scene.add(K.box(4, 26, 12, shelf, { x, y: 13, z }));
      for (let lv = 0; lv < 6; lv++) for (let b = 0; b < 4; b++) {
        if (rand() < 0.15) continue;
        scene.add(K.box(3.4, 2.4, 2.4, boxM[(lv + b) % 3], { x: x + (x < 0 ? 0.6 : -0.6), y: 2 + lv * 4.2, z: z - 4.5 + b * 3 }));
      }
    }
  }
  // aisle lights crimson
  for (let z = -100; z < 10; z += 22) {
    const p = new THREE.PointLight(0xc0242e, 420, 50, 1.5); p.position.set(0, 30, z); scene.add(p);
    scene.add(K.box(1, 0.4, 6, K.glow(0xff4450, 3), { y: 33, z, cast: false }));
  }
  K.spot(scene, { pos: [0, 33, -40], target: [0, 0, -50], color: 0xff5260, power: 9000, angle: 0.35, pen: 0.8 });
  scene.add(K.shaft({ from: [0, 33, -40], to: [0, 0, -50], radius: 10, color: 0xff4450, intensity: 0.08 }));
  K.put(scene, 'isd', 'walk', 0, -50, 0.1, 6);
  K.put(scene, 'isd', 'guard', 6, -84, -0.2, 7);
  scene.add(new THREE.HemisphereLight(0x5a2a2c, 0x080304, 1.3));
  scene.add(K.dust({ count: 1000, box: [20, 34, 120], center: [0, 17, -50], size: 0.06, opacity: 0.35, color: 0xff9aa0 }));
  const camera = K.cam(w, h, 40, [-4, 9, 24], [1, 10, -100]);
  K.finish({ renderer, scene, camera, w, h, bloom: [0.55, 0.6, 0.8], grade: { uTint: new THREE.Color(1.05, 0.93, 0.93), uLift: 0x080304 } });
}
