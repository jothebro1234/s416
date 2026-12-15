import * as K from '../kit.js';
const { THREE } = K;
// Mobile Task Force staging bay: a squad under deep navy light before a breach response.
export default async function ({ w, h }) {
  const renderer = K.makeRenderer(w, h, { exposure: 1.05 });
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05070c);
  scene.fog = new THREE.FogExp2(0x070b16, 0.009);
  K.room(scene, { w: 140, h: 60, d: 160, z0: -110, tone: 0.32, floorTone: 0.28, floorRough: 0.7, seed: 90 });
  // hangar door half raised with light beyond
  const dm = K.steel({ tone: 0.25, rep: [4, 2] });
  scene.add(K.box(80, 22, 3, dm, { y: 34, z: -108 }));
  for (let i = 0; i < 8; i++) scene.add(K.box(80, 0.6, 0.6, K.steel({ tone: 0.15 }), { y: 24 + i * 2.6, z: -106.4 }));
  const beyond = new THREE.Mesh(new THREE.PlaneGeometry(80, 24), K.glow(0x6f9ee0, 0.8)); beyond.position.set(0, 12, -112); scene.add(beyond);
  const bl = new THREE.PointLight(0x5a8fe0, 120, 160, 1.4); bl.position.set(0, 30, -100); scene.add(bl);
  K.spot(scene, { pos: [0, 20, -118], target: [0, 0, -60], color: 0x6c9be8, power: 5000, angle: 0.6, pen: 0.6 });
  scene.add(K.shaft({ from: [0, 22, -116], to: [0, 0, -50], radius: 26, color: 0x6c9be8, intensity: 0.025, topRadius: 20 }));
  // squad in wedge facing the door
  const pos = [[0, -52], [-5, -46], [5, -46], [-10, -40], [10, -40], [-2, -34], [6, -33]];
  pos.forEach(([x, z], i) => K.put(scene, 'mtf', i % 3 === 0 ? 'aim' : 'guard', x, -86 - z, 0, 40 + i));
  K.spot(scene, { pos: [-26, 26, -6], target: [0, 3, -40], color: 0x9db8ff, power: 5500, angle: 0.35, pen: 0.8 });
  K.spot(scene, { pos: [30, 14, -20], target: [2, 4, -42], color: 0x3c64c8, power: 4000, angle: 0.4, pen: 0.9, shadow: false });
  // vehicles/crates silhouettes
  scene.add(K.at(K.crate(6, 0x1b2230), -40, 2.4, -60));
  scene.add(K.at(K.crate(5, 0x1b2230), -34, 2, -66));
  scene.add(K.at(K.crate(6, 0x1b2230), 42, 2.4, -50));
  for (const s of [-1, 1]) K.beacon(scene, { x: s * 46, y: 40, z: -106, color: 0xff2a2a, power: 260, dist: 60, size: 0.9 });
  scene.add(new THREE.HemisphereLight(0x22355a, 0x05060a, 1.2));
  scene.add(K.dust({ count: 1400, box: [100, 40, 100], center: [0, 15, -60], size: 0.08, opacity: 0.35, color: 0xa9c4ff }));
  const camera = K.cam(w, h, 36, [10, 4.5, 8], [-1, 9, -60]);
  K.finish({ renderer, scene, camera, w, h, bloom: [0.35, 0.5, 0.85], grade: { uTint: new THREE.Color(0.9, 0.97, 1.1), uLift: 0x03060c } });
}
