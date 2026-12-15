import * as K from '../kit.js';
const { THREE } = K;
// Observation laboratory overlooking an amber-lit test chamber.
export default async function ({ w, h, variant }) {
  const renderer = K.makeRenderer(w, h, { exposure: 1.05 });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x070605);
  scene.fog = new THREE.FogExp2(0x0d0a07, 0.006);
  // observation room (dark), z 0..40
  K.room(scene, { w: 80, h: 22, d: 46, z0: 0, tone: 0.3, floorTone: 0.26, back: false, seed: 60 });
  // window wall at z=0 with big aperture
  const wm = K.concrete(80, 22, { tone: 0.3, seed: 61 });
  scene.add(K.box(80, 3, 3, wm, { y: 1.5, z: -1.5 }));
  scene.add(K.box(80, 3, 3, wm, { y: 20.5, z: -1.5 }));
  const mull = K.steel({ tone: 0.15 });
  for (let x = -40; x <= 40; x += 16) scene.add(K.box(1.2, 16, 2, mull, { x, y: 11, z: -1.5 }));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(80, 16), new THREE.MeshPhysicalMaterial({ color: 0x9fb2b0, transparent: true, opacity: 0.08, roughness: 0.05, metalness: 0, clearcoat: 1 }));
  glass.position.set(0, 11, -1.2); scene.add(glass);
  // console desks
  for (const x of [-22, -6, 10, 26]) {
    const d = K.desk(0x1c1d1e); d.position.set(x, 0, 6); scene.add(d);
    for (const m of [-1.4, 1.4]) { const mo = K.monitor({ color: 0xe0a24a, intensity: 1.2, seed: x * 3 + m * 7 }); mo.position.set(x + m, 2.75, 5.6); mo.rotation.y = Math.PI; scene.add(mo); }
  }
  // test chamber beyond, z -70..-3, lower floor
  const CH = 40;
  K.spot(scene, { pos: [0, 30, -10], target: [0, 14, -84], color: 0xffc98a, power: 9000, angle: 0.7, pen: 0.9, shadow: false });
  const cm = K.concrete(90, 70, { tone: 0.55, seed: 62, seams: true });
  scene.add(K.box(100, 2, 80, K.concrete(100, 80, { tone: 0.5, seams: false, seed: 63 }), { y: -3, z: -44 }));
  scene.add(K.box(100, CH, 2, cm, { y: CH / 2 - 2, z: -84 }));
  for (const s of [-1, 1]) scene.add(K.box(2, CH, 80, cm, { x: s * 50, y: CH / 2 - 2, z: -44 }));
  scene.add(K.box(100, 2, 80, K.concrete(100, 80, { tone: 0.3, seams: false, seed: 64 }), { y: CH - 1, z: -44 }));
  // anomalous object: a dark monolith on a plinth
  scene.add(K.box(10, 1.5, 10, K.concrete(10, 10, { tone: 0.6, seed: 65 }), { x: 16, y: -1.25, z: -46 }));
  const mono = K.box(4.5, 16, 4.5, new THREE.MeshStandardMaterial({ color: 0x050505, roughness: 0.15, metalness: 0.9 }), { x: 16, y: 7.5, z: -46, ry: 0.5 });
  scene.add(mono);
  K.put(scene, 'classd', 'stand', 8, -40, 0.9, 7, -2);
  K.put(scene, 'scientist', 'clipboard', -2, -34, 0.6, 8, -2);
  // amber chamber lighting
  K.spot(scene, { pos: [0, CH - 9, -30], target: [16, -2, -46], color: 0xffb35c, power: 11000, angle: 0.5, pen: 0.7 });
  K.spot(scene, { pos: [-30, CH - 9, -70], target: [-6, -2, -40], color: 0xffc27a, power: 12000, angle: 0.4, pen: 0.8 });
  scene.add(K.shaft({ from: [0, CH - 9, -30], to: [16, -2, -46], radius: 18, color: 0xffb35c, intensity: 0.07 }));
  for (const x of [-30, 0, 30]) K.strip(scene, { x, y: CH - 1.6, z: -60, len: 14, color: 0xffd9a8, power: 4 });
  // observers silhouetted against glass
  K.put(scene, 'scientist', 'stand', -12, 2.5, Math.PI, 11);
  K.put(scene, 'scientist', 'clipboard', -3, 3, Math.PI + 0.2, 12);
  K.put(scene, 'security', 'guard', 18, 4, Math.PI - 0.3, 13);
  // dim room light
  K.strip(scene, { x: 0, y: 21, z: 28, len: 16, ry: Math.PI / 2, color: 0xffe1b8, power: 1.2 });
  scene.add(new THREE.HemisphereLight(0x6a5a46, 0x0a0806, 0.45));
  scene.add(K.dust({ count: 900, box: [80, 40, 60], center: [0, 10, -40], size: 0.08, opacity: 0.4, color: 0xffd9a0 }));
  const card = variant === 'card';
  const camera = card ? K.cam(w, h, 42, [16, 7, 34], [-2, 6, -30]) : K.cam(w, h, 40, [-24, 10, 40], [2, 6, -30]);
  K.finish({ renderer, scene, camera, w, h, bloom: [0.4, 0.5, 0.85], grade: { uTint: new THREE.Color(1.04, 0.98, 0.9), uLift: 0x0a0704 } });
}
