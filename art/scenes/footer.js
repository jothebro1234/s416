import * as K from '../kit.js';
const { THREE } = K;
// Closing image: a lone figure walking toward an open containment door.
export default async function ({ w, h }) {
  const renderer = K.makeRenderer(w, h, { exposure: 1.0 });
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x060708);
  scene.fog = new THREE.FogExp2(0x080a0c, 0.006);
  K.room(scene, { w: 200, h: 70, d: 260, z0: -160, tone: 0.34, floorTone: 0.3, floorRough: 0.35, seed: 150 });
  const d = K.blastDoor({ w: 36, h: 40, open: 0.42 }); d.position.set(0, 0, -158); scene.add(d);
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(36, 40), K.glow(0xe8f2f6, 5)); inner.position.set(0, 20, -165); scene.add(inner);
  const p = new THREE.PointLight(0xd5e8f2, 260, 90, 1.6); p.position.set(0, 18, -150); scene.add(p);
  K.spot(scene, { pos: [0, 66, -120], target: [0, 0, -132], color: 0xdbe9f2, power: 22000, angle: 0.32, pen: 0.8 });
  scene.add(K.shaft({ from: [0, 66, -120], to: [0, 0, -132], radius: 20, intensity: 0.06 }));
  // colonnade silhouettes
  const cm = K.concrete(8, 70, { tone: 0.3, seed: 151 });
  for (const s of [-1, 1]) for (let z = -140; z < 100; z += 40) scene.add(K.box(8, 70, 8, cm, { x: s * 56, y: 35, z }));
  K.put(scene, 'security', 'walk', 1.5, -128, Math.PI, 7);
  for (const s of [-1, 1]) K.beacon(scene, { x: s * 28, y: 46, z: -158, power: 120, dist: 40, size: 0.7, lens: 8 });
  scene.add(new THREE.HemisphereLight(0x4a5a66, 0x080909, 0.6));
  scene.add(K.dust({ count: 1500, box: [60, 40, 140], center: [0, 20, -100], size: 0.08, opacity: 0.6 }));
  const camera = K.cam(w, h, 34, [0, 6, 10], [0, 22, -160]);
  K.finish({ renderer, scene, camera, w, h, bloom: [0.5, 0.6, 0.82], grade: { uTint: new THREE.Color(0.96, 1.0, 1.03) } });
}
