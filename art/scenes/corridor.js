import * as K from '../kit.js';
const { THREE } = K;
// Service corridor receding toward a sealed door.
export default async function ({ w, h, variant }) {
  const renderer = K.makeRenderer(w, h, { exposure: 1.0 });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x06080a);
  scene.fog = new THREE.FogExp2(0x090c0f, 0.0065);
  const W = 34, H = 26, D = 340, Z0 = -300;
  K.room(scene, { w: W, h: H, d: D, z0: Z0, tone: 0.38, floorTone: 0.3, floorRough: 0.28 });
  // ribs / portal frames every 24
  const rib = K.concrete(4, H, { tone: 0.3, seed: 50 });
  for (let z = Z0 + 20; z < Z0 + D; z += 24) {
    for (const s of [-1, 1]) scene.add(K.box(3, H, 3, rib, { x: s * (W / 2 - 1.5), y: H / 2, z }));
    scene.add(K.box(W, 3, 3, rib, { y: H - 1.5, z }));
  }
  // ceiling light run, with a dead section
  let i = 0;
  for (let z = Z0 + 30; z < Z0 + D - 10; z += 24, i++) {
    if (i === 4 || i === 5) continue;
    K.strip(scene, { x: 0, y: H - 3.5, z: z + 2, len: 9, ry: Math.PI / 2, power: 5, light: true });
  }
  // pipes on both upper walls
  K.pipeRun(scene, { from: [-W / 2 + 2, H - 6, Z0], len: D, r: 0.9, count: 2, gap: 2.2 });
  K.pipeRun(scene, { from: [W / 2 - 4.2, H - 6, Z0], len: D, r: 0.6, count: 3, gap: 1.4 });
  // side doors with lamps
  const dm = K.steel({ tone: 0.26 });
  for (let z = Z0 + 44; z < Z0 + D - 30; z += 48) {
    for (const s of [-1, 1]) {
      scene.add(K.box(0.6, 11, 7, dm, { x: s * (W / 2 - 0.3), y: 5.5, z }));
      if ((z / 48 + s) % 2 === 0) K.beacon(scene, { x: s * (W / 2 - 1.2), y: 13, z: z - 5, power: 60, dist: 22, size: 0.4, lens: 9 });
    }
  }
  // end door, lit
  const door = K.blastDoor({ w: 22, h: 20, open: 0 });
  door.position.set(0, 0, Z0 + 2); door.scale.setScalar(0.92); scene.add(door);
  const pl = new THREE.PointLight(0xcde4f2, 200, 60, 1.6); pl.position.set(0, 18, Z0 + 18); scene.add(pl);
  K.beacon(scene, { x: 0, y: 24, z: Z0 + 4, power: 160, dist: 40, size: 0.6, lens: 10 });
  // people walking away
  K.put(scene, 'security', 'walk', -4, Z0 + 150, Math.PI, 2);
  K.put(scene, 'scientist', 'walk2', 3, Z0 + 158, Math.PI, 3);
  K.put(scene, 'classd', 'walk', -0.5, Z0 + 146, Math.PI, 4);
  K.put(scene, 'security', 'walk2', 9, Z0 + 92, Math.PI, 5);
  scene.add(new THREE.HemisphereLight(0x4f606c, 0x0a0b0c, 1.3));
  K.spot(scene, { pos: [0, H - 4, Z0 + 170], target: [0, 0, Z0 + 150], power: 6000, angle: 0.6, pen: 0.8 });
  scene.add(K.shaft({ from: [0, H - 4, Z0 + 170], to: [0, 0, Z0 + 150], radius: 12, intensity: 0.05 }));
  scene.add(K.dust({ count: 900, box: [W, H, 200], center: [0, H / 2, Z0 + 200], size: 0.05, opacity: 0.2 }));
  scene.add(K.haze({ w: W, h: H, y: H / 2, z: Z0 + 60, opacity: 0.08 }));
  const camera = K.cam(w, h, variant === 'tall' ? 60 : 40, [-5, 6.5, Z0 + D - 12], [0.5, 9, Z0]);
  K.finish({ renderer, scene, camera, w, h, bloom: [0.55, 0.5, 0.8], grade: { uTint: new THREE.Color(0.96, 1.0, 1.03) } });
}
