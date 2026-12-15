import * as K from '../kit.js';
const { THREE } = K;
// Class-D containment block: two tiers of cells under sodium light.
export default async function ({ w, h }) {
  const renderer = K.makeRenderer(w, h, { exposure: 1.0 });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x080706);
  scene.fog = new THREE.FogExp2(0x0d0b09, 0.006);
  const W = 70, H = 44, D = 200, Z0 = -160;
  K.room(scene, { w: W, h: H, d: D, z0: Z0, tone: 0.4, floorTone: 0.32, floorRough: 0.35, seed: 70 });
  const door = K.steel({ tone: 0.3, color: 0xd9cbb5 });
  const frame = K.concrete(10, 20, { tone: 0.3, seed: 71 });
  for (const s of [-1, 1]) {
    for (let tier = 0; tier < 2; tier++) {
      const y = tier * 18;
      for (let z = Z0 + 10; z < Z0 + D - 20; z += 12) {
        scene.add(K.box(1, 10, 7, door, { x: s * (W / 2 - 0.6), y: y + 5, z }));
        scene.add(K.box(1.4, 1, 9, frame, { x: s * (W / 2 - 0.6), y: y + 10.5, z }));
        // cell number plate glow (no text)
        scene.add(K.box(0.2, 0.6, 2, K.glow(0xffa64a, 1.2), { x: s * (W / 2 - 1.2), y: y + 12, z, cast: false }));
      }
      if (tier === 1) {
        scene.add(K.box(10, 1.2, D - 20, K.concrete(10, D, { tone: 0.3, seams: false, seed: 72 }), { x: s * (W / 2 - 5), y: 17.4, z: Z0 + D / 2 - 10 }));
        scene.add(K.railing(D - 20, { x: s * (W / 2 - 10), y: 18, z: Z0 + D / 2 - 10, ry: Math.PI / 2 }));
      }
    }
  }
  let i = 0;
  for (let z = Z0 + 10; z < Z0 + D; z += 22, i++) {
    K.strip(scene, { x: 0, y: H - 2, z, len: 16, color: 0xffb066, power: 3.5, light: i % 2 === 0 });
  }
  K.spot(scene, { pos: [0, H - 3, Z0 + 90], target: [0, 0, Z0 + 80], color: 0xffa95a, power: 9000, angle: 0.45, pen: 0.8 });
  scene.add(K.shaft({ from: [0, H - 3, Z0 + 90], to: [0, 0, Z0 + 80], radius: 16, color: 0xffa95a, intensity: 0.06 }));
  K.beacon(scene, { x: 0, y: H - 3, z: Z0 + 2, power: 300, dist: 60, size: 0.8, lens: 10 });
  // Class-D lined up, guards
  for (let k = 0; k < 6; k++) K.put(scene, 'classd', 'stand', -8 + (k % 3) * 3.6, Z0 + 70 + Math.floor(k / 3) * 5, Math.PI * 0.1, 20 + k);
  K.put(scene, 'security', 'guard', 6, Z0 + 78, -0.8, 30);
  K.put(scene, 'security', 'guard', -14, Z0 + 86, 0.6, 31);
  K.put(scene, 'security', 'guard', -W / 2 + 6, Z0 + 120, 1.2, 32, 18);
  scene.add(new THREE.HemisphereLight(0x5d5146, 0x0a0806, 0.9));
  for (const s of [-1, 1]) K.spot(scene, { pos: [-s * 10, H - 4, Z0 + D - 30], target: [s * (W / 2), 10, Z0 + 60], color: 0xffb877, power: 12000, angle: 0.5, pen: 0.9, shadow: false });
  scene.add(K.dust({ count: 900, box: [W, H, 120], center: [0, H / 2, Z0 + 100], size: 0.05, opacity: 0.22, color: 0xffd7a0 }));
  const camera = K.cam(w, h, 44, [12, 26, Z0 + D - 8], [-2, 6, Z0 + 50]);
  K.finish({ renderer, scene, camera, w, h, bloom: [0.55, 0.5, 0.8], grade: { uTint: new THREE.Color(1.03, 0.98, 0.92), uLift: 0x0a0705 } });
}
