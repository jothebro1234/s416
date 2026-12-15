import * as K from '../kit.js';
const { THREE } = K;
// Intelligence Agency: a surveillance room lit by its own monitor wall.
export default async function ({ w, h }) {
  const renderer = K.makeRenderer(w, h, { exposure: 1.0 });
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x080606);
  scene.fog = new THREE.FogExp2(0x0d0908, 0.01);
  K.room(scene, { w: 60, h: 24, d: 70, z0: -40, tone: 0.28, floorTone: 0.22, floorRough: 0.3, seed: 120 });
  // monitor wall
  let k = 0;
  for (let r = 0; r < 4; r++) for (let c = -5; c <= 5; c++, k++) {
    const m = K.monitor({ color: k % 7 === 0 ? 0xff8d7a : 0xe98b7c, intensity: 1.3 + (k % 3) * 0.3, w: 4.4, h: 2.7, seed: k + 3 });
    m.position.set(c * 4.8, 3 + r * 3.1 - 0.6, -38.5); scene.add(m);
  }
  const wl = new THREE.RectAreaLight(0xf08a7a, 14, 54, 13); wl.position.set(0, 9, -37.5); scene.add(wl);
  // desks and agents
  for (const x of [-14, 0, 14]) { const d = K.desk(0x151313); d.position.set(x, 0, -24); scene.add(d); }
  K.put(scene, 'agent', 'stand', -14, -20.5, Math.PI, 3);
  K.put(scene, 'agent', 'point', 2, -21, Math.PI + 0.2, 4);
  K.put(scene, 'agent', 'stand', 18, -14, Math.PI + 0.5, 5);
  K.strip(scene, { x: 0, y: 23.4, z: 10, len: 10, color: 0xffc2b5, power: 0.5 });
  scene.add(new THREE.HemisphereLight(0x3a2522, 0x050303, 0.5));
  scene.add(K.dust({ count: 700, box: [50, 20, 40], center: [0, 10, -20], size: 0.06, opacity: 0.3, color: 0xffb0a0 }));
  const camera = K.cam(w, h, 42, [-10, 8, 20], [2, 6, -38]);
  K.finish({ renderer, scene, camera, w, h, bloom: [0.55, 0.6, 0.8], grade: { uTint: new THREE.Color(1.05, 0.95, 0.93), uLift: 0x0a0504 } });
}
