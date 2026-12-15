import * as K from '../kit.js';
const { THREE } = K;
// Security checkpoint: turnstile lanes, a guard booth, cold institutional light.
export default async function ({ w, h }) {
  const renderer = K.makeRenderer(w, h, { exposure: 1.0 });
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x08090a);
  scene.fog = new THREE.FogExp2(0x0b0d0f, 0.008);
  K.room(scene, { w: 90, h: 30, d: 120, z0: -80, tone: 0.42, floorTone: 0.34, floorRough: 0.3, seed: 80 });
  const st = K.steel({ tone: 0.3 });
  // lanes of gates
  for (let x = -24; x <= 24; x += 8) {
    scene.add(K.box(1.2, 4.5, 12, st, { x, y: 2.25, z: -10 }));
    scene.add(K.box(1.4, 0.3, 12.2, K.glow(0xdfe9f0, 0.8), { x, y: 4.6, z: -10, cast: false }));
    if (x < 24) scene.add(K.box(6.4, 0.25, 0.25, K.steel({ tone: 0.5 }), { x: x + 4, y: 3.2, z: -10, ry: 0 }));
  }
  // booth
  const bm = K.concrete(16, 12, { tone: 0.36, seed: 81 });
  scene.add(K.box(14, 4, 10, bm, { x: 38, y: 2, z: -12 }));
  scene.add(K.box(14, 0.8, 10, bm, { x: 38, y: 11.6, z: -12 }));
  for (const dx of [-6.6, 6.6]) scene.add(K.box(0.8, 8, 0.8, st, { x: 38 + dx, y: 8, z: -7.4 }));
  K.strip(scene, { x: 38, y: 11, z: -12, len: 8, power: 3 });
  K.put(scene, 'security', 'stand', 38, -14, Math.PI * 1.9, 3);
  // back wall: large blast door
  const d = K.blastDoor({ w: 34, h: 22 }); d.position.set(0, 0, -78); scene.add(d);
  K.beacon(scene, { x: -24, y: 26, z: -77, power: 120, dist: 40, size: 0.6 });
  K.beacon(scene, { x: 24, y: 26, z: -77, power: 120, dist: 40, size: 0.6 });
  for (let z = -60; z < 40; z += 16) for (const x of [-24, 0, 24]) K.strip(scene, { x, y: 29.4, z, len: 12, power: 2.5, light: x === 0 });
  K.spot(scene, { pos: [0, 29, 10], target: [0, 0, -10], power: 7000, angle: 0.55, pen: 0.7 });
  scene.add(K.shaft({ from: [0, 29, 10], to: [0, 0, -10], radius: 20, intensity: 0.05 }));
  // guards
  K.put(scene, 'security', 'guard', -4, -2, 0.1, 4);
  K.put(scene, 'security', 'guard', 12, -1, -0.2, 5);
  K.put(scene, 'security', 'walk', -16, -30, 0.4, 6);
  K.put(scene, 'scientist', 'walk2', 4, -26, 0.1, 7);
  scene.add(new THREE.HemisphereLight(0x5f6d76, 0x0a0b0c, 1.0));
  const camera = K.cam(w, h, 40, [-30, 9, 34], [6, 6, -30]);
  K.finish({ renderer, scene, camera, w, h, bloom: [0.45, 0.5, 0.85], grade: { uSat: 0.6 } });
}
