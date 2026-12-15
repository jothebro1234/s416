import * as K from '../kit.js';
const { THREE } = K;

// The permanent Site-416 hero: the main containment hall.
export default async function ({ w, h, variant }) {
  const tall = variant === 'tall';
  const renderer = K.makeRenderer(w, h, { exposure: 1.05 });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07090b);
  scene.fog = new THREE.FogExp2(0x0a0e11, 0.0042);

  const HW = 120, D = 420, H = 150, DOORZ = -130, DOORX = tall ? 0 : 22;

  // floor: sealed concrete with a faint sheen
  const floorMat = K.concrete(2 * HW, D, { tone: 0.36, seams: false, stains: 0.4, seed: 21 });
  floorMat.roughness = 0.32; floorMat.metalness = 0.12;
  scene.add(K.box(2 * HW, 2, D, floorMat, { y: -1, z: DOORZ + D / 2 - 10 }));
  // painted lane lines leading to the door
  const paint = new THREE.MeshStandardMaterial({ color: 0x9a9789, roughness: 0.7 });
  for (const s of [-1, 1]) scene.add(K.box(0.8, 0.06, D - 60, paint, { x: DOORX + s * 26, y: 0.03, z: DOORZ + D / 2 - 20, cast: false }));
  for (let z = DOORZ + 30; z < DOORZ + 200; z += 14) scene.add(K.box(10, 0.06, 1.2, paint, { x: DOORX, y: 0.03, z, cast: false }));

  // back wall with door aperture
  const wall = K.concrete(2 * HW, H, { tone: 0.42, seed: 5, stains: 1.4 });
  const ap = 52;
  scene.add(K.box(HW - ap / 2 + DOORX, H, 6, wall, { x: (-HW + DOORX - ap / 2) / 2, y: H / 2, z: DOORZ - 3 }));
  scene.add(K.box(HW - ap / 2 - DOORX, H, 6, wall, { x: (HW + DOORX + ap / 2) / 2, y: H / 2, z: DOORZ - 3 }));
  scene.add(K.box(ap, H - 64, 6, wall, { x: DOORX, y: 64 + (H - 64) / 2, z: DOORZ - 3 }));

  // the 416 marking painted across the concrete above the door
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(52, 26), new THREE.MeshStandardMaterial({ map: K.signTexture('416', { color: '#e6e3da', wear: 0.3 }), transparent: true, roughness: 0.9 }));
  sign.position.set(DOORX, 84, DOORZ + 0.2); sign.receiveShadow = true; scene.add(sign);
  // thin red institutional band
  scene.add(K.box(ap + 30, 1.2, 0.4, new THREE.MeshStandardMaterial({ color: 0x8e1d22, roughness: 0.8 }), { x: DOORX, y: 69.5, z: DOORZ + 0.3, cast: false }));

  // blast door, a sliver open, cold light behind
  const door = K.blastDoor({ w: 44, h: 56, open: 0.035 });
  door.position.set(DOORX, 0, DOORZ + 1); scene.add(door);
  const inner = new THREE.Mesh(new THREE.PlaneGeometry(40, 56), K.glow(0xcfe6f2, 3.2));
  inner.position.set(DOORX, 28, DOORZ - 6); scene.add(inner);
  const seamLight = new THREE.PointLight(0xbfe0ff, 140, 90, 1.7); seamLight.position.set(DOORX, 20, DOORZ + 6); scene.add(seamLight);

  // colonnade
  const colMat = K.concrete(10, H, { tone: 0.4, seed: 8 });
  for (const s of [-1, 1]) {
    for (let z = DOORZ + 36; z < DOORZ + D; z += 46) {
      scene.add(K.box(10, H, 10, colMat, { x: DOORX + s * 72, y: H / 2, z }));
    }
    // side walls
    scene.add(K.box(4, H, D, K.concrete(D, H, { tone: 0.3, seed: 13 }), { x: DOORX + s * (HW + 6), y: H / 2, z: DOORZ + D / 2 }));
    // mezzanine
    const mz = K.concrete(30, D, { tone: 0.33, seed: 17, seams: false });
    scene.add(K.box(34, 3, D - 20, mz, { x: DOORX + s * 98, y: 46, z: DOORZ + D / 2 }));
    scene.add(K.railing(D - 20, { x: DOORX + s * 81.5, y: 47.5, z: DOORZ + D / 2, ry: Math.PI / 2 }));
    for (let z = DOORZ + 50; z < DOORZ + D; z += 60) K.strip(scene, { x: DOORX + s * 98, y: 43.5, z, len: 10, power: 3, light: z < DOORZ + 200 });
  }

  // ceiling: deep coffers with fluorescent runs, some dark
  const ceil = K.concrete(2 * HW, D, { tone: 0.22, seed: 30, seams: false });
  scene.add(K.box(2 * HW + 20, 4, D, ceil, { x: DOORX, y: H + 2, z: DOORZ + D / 2 }));
  for (let z = DOORZ + 14; z < DOORZ + D; z += 23) {
    scene.add(K.box(2 * HW, 9, 3, ceil, { x: DOORX, y: H - 4.5, z }));
  }
  const dead = new Set([2, 5, 6, 9]);
  let i = 0;
  for (let z = DOORZ + 25; z < DOORZ + D - 20; z += 23, i++) {
    if (dead.has(i)) continue;
    for (const x of [-36, 0, 36]) K.strip(scene, { x: DOORX + x, y: H - 9.5, z, len: 22, power: 2.2, light: x === 0 });
  }

  // key light pools on the forecourt
  K.spot(scene, { pos: [DOORX - 6, H - 10, DOORZ + 40], target: [DOORX, 0, DOORZ + 18], power: 70000, angle: 0.36, pen: 0.8, color: 0xdce9f5 });
  K.spot(scene, { pos: [DOORX + 30, H - 10, DOORZ + 120], target: [DOORX + 22, 0, DOORZ + 110], power: 26000, angle: 0.26, pen: 0.9, color: 0xc9d9e6 });
  K.spot(scene, { pos: [DOORX - 40, H - 10, DOORZ + 170], target: [DOORX - 44, 0, DOORZ + 170], power: 18000, angle: 0.22, pen: 0.9, color: 0xc9d9e6, shadow: false });
  scene.add(K.shaft({ from: [DOORX - 6, H - 10, DOORZ + 40], to: [DOORX, 0, DOORZ + 18], radius: 28, intensity: 0.09 }));
  scene.add(K.shaft({ from: [DOORX + 30, H - 10, DOORZ + 120], to: [DOORX + 22, 0, DOORZ + 110], radius: 18, intensity: 0.06 }));
  scene.add(K.shaft({ from: [DOORX - 40, H - 10, DOORZ + 170], to: [DOORX - 44, 0, DOORZ + 170], radius: 16, intensity: 0.05 }));

  // raking wash across the 416 marking
  K.spot(scene, { pos: [DOORX, 140, DOORZ + 18], target: [DOORX, 80, DOORZ], power: 9000, angle: 0.42, pen: 0.9, color: 0xd9e4ec, shadow: false });
  // foreground pool for depth
  K.spot(scene, { pos: [DOORX - 20, H - 10, DOORZ + 150], target: [DOORX - 16, 0, DOORZ + 140], power: 14000, angle: 0.2, pen: 0.95, color: 0xbfd0dc, shadow: false });
  scene.add(K.shaft({ from: [DOORX - 20, H - 10, DOORZ + 150], to: [DOORX - 16, 0, DOORZ + 140], radius: 14, intensity: 0.035 }));
  // emergency beacons
  for (const s of [-1, 1]) K.beacon(scene, { x: DOORX + s * 32, y: 62, z: DOORZ + 3, power: 260, dist: 46, size: 1.0, lens: 9 });
  K.beacon(scene, { x: DOORX - 112, y: 40, z: DOORZ + 60, power: 380, dist: 60, size: 1.0, lens: 10 });
  K.beacon(scene, { x: DOORX + 112, y: 40, z: DOORZ + 140, power: 300, dist: 50, size: 0.9, lens: 10 });

  // ambient
  scene.add(new THREE.HemisphereLight(0x5d6f7c, 0x0b0c0d, 0.85));

  // personnel for scale
  const P = (o, pose, x, z, ry, seed) => { const p = K.person({ outfit: o, pose, seed }); p.position.set(DOORX + x, 0, DOORZ + z); p.rotation.y = ry; scene.add(p); };
  P('security', 'guard', -17, 9, 0.15, 1);
  P('security', 'guard', 17, 9, -0.1, 2);
  P('scientist', 'walk', -5, 34, Math.PI + 0.1, 3);
  P('security', 'walk2', 2, 38, Math.PI - 0.05, 4);
  P('classd', 'walk', 1, 33, Math.PI, 5);
  P('mtf', 'stand', 36, 58, -0.6, 6);
  P('mtf', 'stand', 39, 61, -0.8, 7);
  P('scientist', 'clipboard', -48, 96, 1.2, 8);
  // crates & cart
  scene.add(K.at(K.crate(4), DOORX - 34, 1.6, DOORZ + 22));
  scene.add(K.at(K.crate(3.2), DOORX - 30, 1.3, DOORZ + 25));
  scene.add(K.at(K.crate(4), DOORX + 46, 1.6, DOORZ + 70));

  // pipes along the wall
  K.pipeRun(scene, { from: [DOORX - HW + 2, 120, DOORZ + 2], len: 2 * HW - 4, axis: 'x', r: 1.4, count: 3, gap: 3.6 });

  // atmosphere
  scene.add(K.haze({ w: 260, h: 90, x: DOORX, y: 30, z: DOORZ + 30, color: 0x7f97a6, opacity: 0.09, falloff: 1.1 }));
  scene.add(K.haze({ w: 300, h: 70, x: DOORX, y: 22, z: DOORZ + 110, color: 0x6c808c, opacity: 0.05 }));
  scene.add(K.dust({ count: 1800, box: [120, 90, 200], center: [DOORX, 45, DOORZ + 90], size: 0.09, opacity: 0.35 }));

  const camera = new THREE.PerspectiveCamera(tall ? 52 : 34, w / h, 0.5, 2000);
  if (tall) { camera.position.set(DOORX - 6, 9, DOORZ + 175); camera.lookAt(DOORX + 2, 46, DOORZ); }
  else { camera.position.set(DOORX - 34, 7, DOORZ + 200); camera.lookAt(DOORX - 58, 46, DOORZ); }

  K.finish({ renderer, scene, camera, w, h, bloom: [0.5, 0.5, 0.8], grade: { uLift: 0x06090c, uTint: new THREE.Color(0.96, 1.0, 1.04), uGrain: 0.045, uVignette: 0.9 } });
}
