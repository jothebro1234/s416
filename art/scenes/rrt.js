import * as K from '../kit.js';
const { THREE } = K;
// Rapid Response Team: a dormant armory. Lockers sealed, one lamp left on.
export default async function ({ w, h }) {
  const renderer = K.makeRenderer(w, h, { exposure: 1.0 });
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x070405);
  scene.fog = new THREE.FogExp2(0x120709, 0.008);
  K.room(scene, { w: 60, h: 24, d: 100, z0: -80, tone: 0.3, floorTone: 0.26, floorRough: 0.35, seed: 100 });
  const lm = K.steel({ tone: 0.22, color: 0xb59aa0 });
  for (const s of [-1, 1]) for (let z = -76; z < 10; z += 3.4) {
    scene.add(K.box(3, 12, 3.2, lm, { x: s * 28, y: 6, z }));
    scene.add(K.box(0.15, 1.6, 0.4, K.steel({ tone: 0.4 }), { x: s * 26.4, y: 7, z: z + 1 }));
  }
  // weapon racks covered
  for (const z of [-56, -40, -24]) for (const x of [-12, 12]) {
    scene.add(K.box(4, 4, 10, K.concrete(4, 10, { tone: 0.3, seed: 101, seams: false }), { x, y: 2, z }));
    scene.add(K.box(4.6, 0.5, 10.6, new THREE.MeshStandardMaterial({ color: 0x4a1a22, roughness: 0.95 }), { x, y: 4.2, z }));
  }
  // a single helmet left on a bench
  const helm = K.person({ outfit: 'rrt', pose: 'stand', seed: 3 }); helm.position.set(-6, 0, -68); helm.rotation.y = 0.3; scene.add(helm);
  K.spot(scene, { pos: [-6, 23, -64], target: [-6, 0, -68], color: 0xc23a4a, power: 7000, angle: 0.3, pen: 0.8 });
  scene.add(K.shaft({ from: [-6, 23, -64], to: [-6, 0, -68], radius: 6, color: 0xc23a4a, intensity: 0.09 }));
  K.strip(scene, { x: 0, y: 23.4, z: -20, len: 14, ry: Math.PI / 2, color: 0xffb8b8, power: 2.5 });
  scene.add(new THREE.HemisphereLight(0x5a2a34, 0x080304, 1.6));
  scene.add(K.dust({ count: 1200, box: [40, 24, 80], center: [0, 12, -40], size: 0.07, opacity: 0.4, color: 0xffb0b0 }));
  for (const s of [-1, 1]) K.spot(scene, { pos: [-s * 12, 22, 0], target: [s * 27, 6, -50], color: 0xb04050, power: 5000, angle: 0.55, pen: 0.9, shadow: false });
  const camera = K.cam(w, h, 42, [6, 9, 16], [-3, 5, -70]);
  K.finish({ renderer, scene, camera, w, h, bloom: [0.5, 0.6, 0.8], grade: { uTint: new THREE.Color(1.06, 0.9, 0.93), uSat: 0.75, uLift: 0x0a0305 } });
}
