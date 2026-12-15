import * as K from '../kit.js';
const { THREE } = K;
// Medical bay: pale cyan clinical light, beds and privacy screens.
export default async function ({ w, h }) {
  const renderer = K.makeRenderer(w, h, { exposure: 1.05 });
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0a0f10);
  scene.fog = new THREE.FogExp2(0x0e1617, 0.008);
  K.room(scene, { w: 70, h: 22, d: 100, z0: -80, tone: 0.62, floorTone: 0.55, ceilTone: 0.5, floorRough: 0.25, seed: 110 });
  const white = new THREE.MeshStandardMaterial({ color: 0xd6e2e1, roughness: 0.5 });
  const sheet = new THREE.MeshStandardMaterial({ color: 0xbcd6d4, roughness: 0.9 });
  const curtain = new THREE.MeshStandardMaterial({ color: 0x8fb8b4, roughness: 0.95, transparent: true, opacity: 0.95, side: THREE.DoubleSide });
  for (const s of [-1, 1]) for (let z = -70; z < 0; z += 14) {
    scene.add(K.box(6, 1.2, 12, white, { x: s * 26, y: 3, z }));
    scene.add(K.box(6.2, 0.5, 11, sheet, { x: s * 26, y: 3.8, z }));
    scene.add(K.box(4, 0.8, 2.6, sheet, { x: s * 26, y: 4.3, z: z - 4.4 }));
    for (const lx of [-2.6, 2.6]) scene.add(K.box(0.3, 2.4, 0.3, K.steel({ tone: 0.5 }), { x: s * 26 + lx, y: 1.2, z: z + 5 }));
    const c = new THREE.Mesh(new THREE.PlaneGeometry(12, 14), curtain); c.position.set(s * 21.5, 8, z + 7); c.rotation.y = Math.PI / 2; scene.add(c);
    K.strip(scene, { x: s * 22, y: 21.4, z, len: 10, ry: Math.PI / 2, color: 0xdff6f4, power: 2.4 });
  }
  K.put(scene, 'medic', 'clipboard', -14, -30, 0.7, 5);
  K.put(scene, 'medic', 'walk', 6, -48, 0.2, 6);
  K.put(scene, 'classd', 'stand', -22, -28, 1.4, 7);
  K.spot(scene, { pos: [0, 21, -10], target: [-8, 0, -34], color: 0xd8f3f0, power: 3500, angle: 0.55, pen: 0.8 });
  scene.add(new THREE.HemisphereLight(0x9ccfcb, 0x1a2324, 0.75));
  const camera = K.cam(w, h, 40, [6, 8, 18], [-4, 5, -60]);
  K.finish({ renderer, scene, camera, w, h, bloom: [0.3, 0.5, 0.9], grade: { uTint: new THREE.Color(0.93, 1.02, 1.03), uSat: 0.8, uLift: 0x050a0a } });
}
