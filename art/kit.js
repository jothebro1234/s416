// Site-416 environment kit.
// Procedural brutalist architecture, lighting and R6-style personnel used to
// render the original concept environments in /public/images/env.
// Units are Roblox studs (a character is ~5.2 studs tall).

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

RectAreaLightUniformsLib.init();

// ---------------------------------------------------------------- random
export function rng(seed = 416) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const R = rng(416);

function valueNoise(size, cells, rand) {
  const g = new Float32Array((cells + 1) * (cells + 1));
  for (let i = 0; i < g.length; i++) g[i] = rand();
  // make it tile
  for (let i = 0; i <= cells; i++) {
    g[i * (cells + 1) + cells] = g[i * (cells + 1)];
    g[cells * (cells + 1) + i] = g[i];
  }
  const out = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const fy = (y / size) * cells, iy = Math.floor(fy), ty = fy - iy;
    const sy = ty * ty * (3 - 2 * ty);
    for (let x = 0; x < size; x++) {
      const fx = (x / size) * cells, ix = Math.floor(fx), tx = fx - ix;
      const sx = tx * tx * (3 - 2 * tx);
      const a = g[iy * (cells + 1) + ix], b = g[iy * (cells + 1) + ix + 1];
      const c = g[(iy + 1) * (cells + 1) + ix], d = g[(iy + 1) * (cells + 1) + ix + 1];
      out[y * size + x] = (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
    }
  }
  return out;
}
function fbm(size, base, octaves, rand) {
  const out = new Float32Array(size * size);
  let amp = 0.5, total = 0;
  for (let o = 0; o < octaves; o++) {
    const n = valueNoise(size, base << o, rand);
    for (let i = 0; i < out.length; i++) out[i] += n[i] * amp;
    total += amp; amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}

// ---------------------------------------------------------------- textures
const texCache = new Map();

/** Board-formed concrete with formwork seams, tie holes and water staining. */
export function concreteTextures({ tone = 0.5, seams = true, stains = 1, seed = 7 } = {}) {
  const key = `c${tone}${seams}${stains}${seed}`;
  if (texCache.has(key)) return texCache.get(key);
  const size = 1024, rand = rng(seed);
  const n1 = fbm(size, 4, 6, rand), n2 = fbm(size, 16, 4, rand);
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const rough = document.createElement('canvas'); rough.width = rough.height = size;
  const rctx = rough.getContext('2d');
  const rimg = rctx.createImageData(size, size);
  // stain streak map (vertical)
  const streak = new Float32Array(size * size);
  if (stains) {
    for (let k = 0; k < 90 * stains; k++) {
      const x0 = Math.floor(rand() * size), w = 2 + rand() * 14, len = rand() * size * 0.7;
      const y0 = Math.floor(rand() * size), str = 0.05 + rand() * 0.16;
      for (let y = 0; y < len; y++) {
        const yy = (y0 + y) % size, f = (1 - y / len) * str;
        for (let x = -w; x <= w; x++) {
          const xx = (x0 + x + size) % size;
          streak[yy * size + xx] += f * (1 - Math.abs(x) / (w + 1));
        }
      }
    }
  }
  for (let i = 0; i < size * size; i++) {
    const x = i % size, y = (i / size) | 0;
    let v = tone + (n1[i] - 0.5) * 0.32 + (n2[i] - 0.5) * 0.14;
    v += (rand() - 0.5) * 0.05; // grain
    v -= streak[i] * 0.55;
    if (seams) {
      const sy = y % 256, sx = x % 512;
      if (sy < 3) v -= 0.12 * (1 - sy / 3);
      if (sx < 2) v -= 0.06;
      // tie holes
      const hx = (x % 256) - 128, hy = (y % 256) - 128;
      const d = Math.hypot(hx, hy);
      if (d < 9) v -= 0.22 * (1 - d / 9);
      else if (d < 12) v += 0.03;
    }
    v = Math.max(0, Math.min(1, v));
    const c = v * 255;
    img.data[i * 4] = c * 0.985; img.data[i * 4 + 1] = c * 0.99; img.data[i * 4 + 2] = c;
    img.data[i * 4 + 3] = 255;
    const r = 200 + (n2[i] - 0.5) * 80 - streak[i] * 120;
    rimg.data[i * 4] = rimg.data[i * 4 + 1] = rimg.data[i * 4 + 2] = Math.max(60, Math.min(255, r));
    rimg.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0); rctx.putImageData(rimg, 0, 0);
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  const roughnessMap = new THREE.CanvasTexture(rough);
  for (const t of [map, roughnessMap]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  }
  const res = { map, roughnessMap, bumpMap: map };
  texCache.set(key, res);
  return res;
}

/** Painted steel plate with scratches and edge wear. */
export function steelTextures({ tone = 0.32, seed = 3, stripes = false } = {}) {
  const key = `s${tone}${seed}${stripes}`;
  if (texCache.has(key)) return texCache.get(key);
  const size = 512, rand = rng(seed);
  const n = fbm(size, 4, 5, rand);
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    let v = tone + (n[i] - 0.5) * 0.16 + (rand() - 0.5) * 0.03;
    const c = Math.max(0, Math.min(255, v * 255));
    img.data[i * 4] = c * 0.96; img.data[i * 4 + 1] = c; img.data[i * 4 + 2] = c * 1.03; img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  for (let k = 0; k < 140; k++) {
    ctx.lineWidth = rand() * 1.2;
    ctx.beginPath();
    const x = rand() * size, y = rand() * size, l = 10 + rand() * 60, a = rand() * Math.PI;
    ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); ctx.stroke();
  }
  if (stripes) {
    ctx.save();
    ctx.globalAlpha = 0.75;
    for (let k = -size; k < size * 2; k += 64) {
      ctx.fillStyle = '#b8962a';
      ctx.beginPath();
      ctx.moveTo(k, 0); ctx.lineTo(k + 32, 0); ctx.lineTo(k + 32 - size, size); ctx.lineTo(k - size, size);
      ctx.fill();
    }
    ctx.restore();
  }
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping; map.anisotropy = 8;
  const res = { map };
  texCache.set(key, res);
  return res;
}

/** Stencilled signage painted onto a wall (used for facility numbers only). */
export function signTexture(text, { color = '#d8d6cf', w = 1024, h = 512, font = '900 380px "Big Shoulders Display", Impact, sans-serif', wear = 0.35, seed = 2 } = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + h * 0.04);
  // stencil bridges
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillRect(0, h * 0.5 - 4, w, 8);
  // weathering
  const rand = rng(seed);
  for (let k = 0; k < 2600 * wear; k++) {
    ctx.globalAlpha = rand() * 0.6;
    const r = rand() * 6;
    ctx.beginPath(); ctx.arc(rand() * w, rand() * h, r, 0, Math.PI * 2); ctx.fill();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// ---------------------------------------------------------------- materials
export function concrete(w, h, { tone = 0.5, seams = true, stains = 1, seed = 7, color = 0xffffff, bump = 0.6 } = {}) {
  const t = concreteTextures({ tone, seams, stains, seed });
  const rep = (tex) => { const c = tex.clone(); c.needsUpdate = true; c.repeat.set(Math.max(1, w / 48), Math.max(1, h / 24)); return c; };
  return new THREE.MeshStandardMaterial({
    color, map: rep(t.map), roughnessMap: rep(t.roughnessMap), bumpMap: rep(t.map), bumpScale: bump,
    roughness: 0.92, metalness: 0.0,
  });
}
export function steel({ tone = 0.32, color = 0xffffff, rough = 0.55, metal = 0.6, rep = [1, 1], stripes = false } = {}) {
  const t = steelTextures({ tone, stripes });
  const m = t.map.clone(); m.needsUpdate = true; m.repeat.set(rep[0], rep[1]);
  return new THREE.MeshStandardMaterial({ color, map: m, roughness: rough, metalness: metal });
}
export const flat = (color, rough = 0.85, metal = 0) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
export const glow = (color, intensity = 6) => new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: intensity });

// ---------------------------------------------------------------- primitives
export function box(w, h, d, mat, { x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = cast; m.receiveShadow = receive;
  return m;
}
export function cyl(r, h, mat, { x = 0, y = 0, z = 0, rx = 0, rz = 0, seg = 32, r2 } = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r2 ?? r, h, seg), mat);
  m.position.set(x, y, z); m.rotation.set(rx, 0, rz);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

/** Volumetric light shaft: an additive cone that fades with distance from its source. */
export function shaft({ from, to, radius = 8, color = 0xcfe3ff, intensity = 0.22, topRadius = 0.4 }) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
  const len = a.distanceTo(b);
  const geo = new THREE.CylinderGeometry(topRadius, radius, len, 48, 1, true);
  geo.translate(0, -len / 2, 0);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { uColor: { value: new THREE.Color(color) }, uIntensity: { value: intensity }, uLen: { value: len } },
    vertexShader: /* glsl */`
      varying float vH; varying vec3 vN; varying vec3 vV;
      uniform float uLen;
      void main(){
        vH = -position.y / uLen;
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      varying float vH; varying vec3 vN; varying vec3 vV;
      uniform vec3 uColor; uniform float uIntensity;
      void main(){
        float edge = pow(abs(dot(normalize(vN), normalize(vV))), 2.2);
        float fall = pow(1.0 - vH, 1.6) * smoothstep(0.0, 0.06, vH);
        gl_FragColor = vec4(uColor * edge * fall * uIntensity, 1.0);
      }`,
  });
  const m = new THREE.Mesh(geo, mat);
  m.position.copy(a);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), b.clone().sub(a).normalize());
  m.renderOrder = 10;
  return m;
}

/** Flat haze card: soft additive gradient used to layer atmospheric depth. */
export function haze({ w, h, x = 0, y = 0, z = 0, ry = 0, color = 0x8fa3ad, opacity = 0.12, falloff = 1.2 }) {
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity }, uFall: { value: falloff } },
    vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader: `varying vec2 vUv; uniform vec3 uColor; uniform float uOpacity; uniform float uFall;
      void main(){ float g = pow(1.0 - vUv.y, uFall) * smoothstep(0.0,0.25,vUv.x)*smoothstep(1.0,0.75,vUv.x);
      gl_FragColor = vec4(uColor * g * uOpacity, 1.0);} `,
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z); m.rotation.y = ry; m.renderOrder = 11;
  return m;
}

/** Airborne dust motes. */
export function dust({ count = 1500, box: b = [80, 40, 80], center = [0, 20, 0], color = 0xdfe6ea, size = 0.18, opacity = 0.55, seed = 9 }) {
  const rand = rng(seed);
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = center[0] + (rand() - 0.5) * b[0];
    pos[i * 3 + 1] = center[1] + (rand() - 0.5) * b[1];
    pos[i * 3 + 2] = center[2] + (rand() - 0.5) * b[2];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color, size: size * 0.8, transparent: true, opacity: opacity * 0.5, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  return new THREE.Points(g, m);
}

/** Linear fluorescent fixture with a real area light. */
export function strip(scene, { x, y, z, len = 12, ry = 0, color = 0xe8f1ff, power = 6, light = true, w = 0.5 }) {
  const housing = box(len + 0.4, 0.35, w + 0.3, flat(0x1a1c1e, 0.6, 0.4), { x, y: y + 0.2, z, ry, cast: false });
  const tube = box(len, 0.12, w, glow(color, 4.5), { x, y, z, ry, cast: false, receive: false });
  scene.add(housing, tube);
  if (light) {
    const l = new THREE.RectAreaLight(color, power * 6, len, w * 3);
    l.position.set(x, y - 0.1, z);
    l.rotation.set(-Math.PI / 2, 0, 0);
    l.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), ry);
    scene.add(l);
  }
}

/** Red emergency beacon: housing, lens and a short-range light. */
export function beacon(scene, { x, y, z, color = 0xff2a2a, power = 30, dist = 40, size = 0.6, lens = 8 }) {
  scene.add(box(size * 1.6, size * 0.5, size * 1.6, flat(0x111111, 0.7), { x, y: y + size * 0.6, z, cast: false }));
  const l = new THREE.Mesh(new THREE.SphereGeometry(size, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), glow(color, lens));
  l.position.set(x, y, z); l.rotation.x = Math.PI; scene.add(l);
  const p = new THREE.PointLight(color, power, dist, 1.6);
  p.position.set(x, y - size, z); scene.add(p);
  return p;
}

/** Spot light with soft shadows. */
export function spot(scene, { pos, target, color = 0xdde8ff, power = 900, angle = 0.5, pen = 0.7, dist = 0, shadow = true, decay = 1.6 }) {
  const s = new THREE.SpotLight(color, power, dist, angle, pen, decay);
  s.position.set(...pos); s.target.position.set(...target);
  if (shadow) {
    s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -0.0004; s.shadow.normalBias = 0.04; s.shadow.radius = 4;
    s.shadow.camera.near = 1; s.shadow.camera.far = 600;
  }
  scene.add(s, s.target);
  return s;
}

// ---------------------------------------------------------------- personnel
const SKIN = [0xc79a76, 0x8d5f43, 0xe0b994, 0x6b4630, 0xd9a983, 0xa8795a];
export const OUTFITS = {
  security: { torso: 0x2b2f33, arms: 0x2b2f33, legs: 0x16181a, helmet: 0x1e2124, vest: 0x3b4146 },
  mtf: { torso: 0x141b2b, arms: 0x141b2b, legs: 0x0e1320, helmet: 0x0f1522, vest: 0x1d273c, gun: true },
  scientist: { torso: 0xdcdcd6, arms: 0xdcdcd6, legs: 0x3a3d40, coat: true },
  medic: { torso: 0xcfe2e0, arms: 0xcfe2e0, legs: 0x9fc0bd },
  classd: { torso: 0xc8641e, arms: 0xc8641e, legs: 0xc8641e },
  agent: { torso: 0x1a1a1c, arms: 0x1a1a1c, legs: 0x1a1a1c, tie: 0x6e1d22 },
  isd: { torso: 0x2a1416, arms: 0x2a1416, legs: 0x151010, helmet: 0x1c0f10, vest: 0x3a1a1d },
  ci: { torso: 0x3a3a2e, arms: 0x3a3a2e, legs: 0x26261e, helmet: 0x22221b, vest: 0x2e2e24, gun: true, mask: true },
  rrt: { torso: 0x2a0f16, arms: 0x2a0f16, legs: 0x170a0d, helmet: 0x1f0b10, vest: 0x3a1520, gun: true },
};

/** Classic R6 Roblox body. Returns a Group with its feet at y=0, facing +z. */
export function person({ outfit = 'security', pose = 'stand', skin, seed = 1, scale = 1 } = {}) {
  const o = typeof outfit === 'string' ? OUTFITS[outfit] : outfit;
  const rand = rng(seed);
  const skinC = skin ?? SKIN[Math.floor(rand() * SKIN.length)];
  const g = new THREE.Group();
  const M = (c, r = 0.8) => flat(c, r);
  const part = (w, h, d, c, px, py, pz, pivotY) => {
    const pivot = new THREE.Group(); pivot.position.set(px, pivotY, pz);
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.06), M(c));
    m.position.y = py - pivotY; m.castShadow = true; m.receiveShadow = true;
    pivot.add(m); g.add(pivot); return pivot;
  };
  const legL = part(1, 2, 1, o.legs, -0.5, 1, 0, 2);
  const legR = part(1, 2, 1, o.legs, 0.5, 1, 0, 2);
  const torso = part(2, 2, 1, o.torso, 0, 3, 0, 3);
  const armL = part(1, 2, 1, o.arms, -1.5, 3, 0, 4);
  const armR = part(1, 2, 1, o.arms, 1.5, 3, 0, 4);
  // hands
  if (!o.gloves) {
    for (const a of [armL, armR]) {
      const h = new THREE.Mesh(new RoundedBoxGeometry(1.01, 0.35, 1.01, 2, 0.06), M(skinC));
      h.position.y = -1.83; a.add(h);
    }
  }
  const head = new THREE.Mesh(new RoundedBoxGeometry(1.2, 1.2, 1.2, 4, 0.32), M(skinC, 0.7));
  head.position.y = 4.62; head.castShadow = true; g.add(head);
  if (o.vest) {
    const v = new THREE.Mesh(new RoundedBoxGeometry(2.12, 1.5, 1.14, 2, 0.08), M(o.vest));
    v.position.set(0, 3.2, 0); v.castShadow = true; g.add(v);
  }
  if (o.coat) {
    const c = new THREE.Mesh(new RoundedBoxGeometry(2.08, 1.0, 1.08, 2, 0.05), M(o.torso));
    c.position.set(0, 1.55, 0); c.castShadow = true; g.add(c);
  }
  if (o.tie) {
    const t = box(0.3, 1.3, 0.05, M(o.tie), { x: 0, y: 3.2, z: 0.53 }); g.add(t);
  }
  if (o.helmet) {
    const h = new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.8, 1.42, 3, 0.3), M(o.helmet, 0.5));
    h.position.y = 5.08; h.castShadow = true; g.add(h);
    const visor = box(1.24, 0.34, 0.1, flat(0x0a0c0e, 0.2, 0.6), { x: 0, y: 4.72, z: 0.62 }); g.add(visor);
  }
  if (o.mask) {
    const mk = box(1.24, 0.6, 0.1, M(0x161612), { x: 0, y: 4.35, z: 0.62 }); g.add(mk);
  }
  // poses
  const P = pose;
  if (P === 'walk' || P === 'walk2') {
    const s = P === 'walk' ? 1 : -1;
    legL.rotation.x = 0.42 * s; legR.rotation.x = -0.42 * s;
    armL.rotation.x = -0.36 * s; armR.rotation.x = 0.36 * s;
  } else if (P === 'aim') {
    armR.rotation.x = -1.45; armL.rotation.x = -1.35; armL.rotation.y = 0.5; armL.position.x += 0.3;
    legL.rotation.x = 0.18; legR.rotation.x = -0.12;
  } else if (P === 'guard') {
    armR.rotation.x = -0.9; armL.rotation.x = -0.75; armL.rotation.z = -0.35;
  } else if (P === 'clipboard') {
    armR.rotation.x = -0.95; armL.rotation.x = -0.6;
  } else if (P === 'sit') {
    legL.rotation.x = -1.5; legR.rotation.x = -1.5;
    g.children.forEach(() => {}); g.userData.sit = true;
  } else if (P === 'point') {
    armR.rotation.x = -1.6; armR.rotation.y = 0.2;
  }
  if (o.gun) {
    const gun = new THREE.Group();
    gun.add(box(0.32, 0.5, 3.2, flat(0x0c0c0d, 0.45, 0.6), { z: 1.1 }));
    gun.add(box(0.26, 0.9, 0.4, flat(0x0c0c0d, 0.45, 0.6), { y: -0.5, z: 0.4 }));
    if (P === 'aim' || P === 'guard') { gun.position.set(0, -1.6, 0.3); armR.add(gun); gun.rotation.x = P === 'aim' ? 1.45 : 0.9; }
    else { gun.position.set(0.3, 3.2, 0.7); gun.rotation.set(0.9, 0, 0.8); g.add(gun); }
  }
  if (P === 'clipboard') {
    const cb = box(1.1, 0.06, 1.4, flat(0xc9c2b0), { y: -1.9, z: 0.6, rx: 0.5 }); armR.add(cb);
  }
  g.scale.setScalar(scale);
  return g;
}

// ---------------------------------------------------------------- props
export function blastDoor({ w = 40, h = 46, open = 0, frameTone = 0.34, stripes = true } = {}) {
  const g = new THREE.Group();
  const frame = concrete(w + 16, h + 12, { tone: frameTone, seed: 11 });
  g.add(box(8, h + 10, 8, frame, { x: -w / 2 - 4, y: (h + 10) / 2 }));
  g.add(box(8, h + 10, 8, frame, { x: w / 2 + 4, y: (h + 10) / 2 }));
  g.add(box(w + 16, 10, 8, frame, { y: h + 5 }));
  const leaf = steel({ tone: 0.28, rep: [2, 2] });
  const half = w / 2;
  const L = new THREE.Group(), Rr = new THREE.Group();
  L.add(box(half, h, 3, leaf, { x: -half / 2 }));
  Rr.add(box(half, h, 3, leaf, { x: half / 2 }));
  // ribs
  for (let i = 1; i < 6; i++) {
    const yy = (h / 6) * i;
    L.add(box(half - 1, 0.7, 0.8, steel({ tone: 0.22 }), { x: -half / 2, y: yy - h / 2, z: 1.8 }));
    Rr.add(box(half - 1, 0.7, 0.8, steel({ tone: 0.22 }), { x: half / 2, y: yy - h / 2, z: 1.8 }));
  }
  if (stripes) {
    const st = steel({ tone: 0.12, stripes: true, rep: [3, 0.25] });
    L.add(box(half, 2.2, 0.4, st, { x: -half / 2, y: -h / 2 + 1.6, z: 1.7 }));
    Rr.add(box(half, 2.2, 0.4, st, { x: half / 2, y: -h / 2 + 1.6, z: 1.7 }));
  }
  L.position.set(-open * half, h / 2, 0); Rr.position.set(open * half, h / 2, 0);
  L.children.forEach((c) => c.position.x += 0); g.add(L, Rr);
  // seam light
  return g;
}

export function desk(c = 0x2a2c2e) {
  const g = new THREE.Group();
  g.add(box(6, 0.3, 3, flat(c, 0.6, 0.2), { y: 2.6 }));
  g.add(box(0.3, 2.6, 2.8, flat(0x141516), { x: -2.8, y: 1.3 }));
  g.add(box(0.3, 2.6, 2.8, flat(0x141516), { x: 2.8, y: 1.3 }));
  return g;
}
export function monitor({ color = 0x7fb6c4, intensity = 1.4, w = 2.2, h = 1.4, seed = 1 } = {}) {
  const g = new THREE.Group();
  g.add(box(w + 0.2, h + 0.2, 0.2, flat(0x0b0c0d, 0.4), { y: h / 2 + 0.6 }));
  const scr = screenTexture({ seed, color });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: scr, emissiveIntensity: intensity }));
  s.position.set(0, h / 2 + 0.6, 0.11); g.add(s);
  g.add(box(0.2, 0.6, 0.2, flat(0x0b0c0d), { y: 0.3 }));
  return g;
}
/** Abstract, text-free surveillance-style screen content. */
export function screenTexture({ seed = 1, color = 0x7fb6c4 } = {}) {
  const rand = rng(seed);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 160;
  const ctx = cv.getContext('2d');
  const c = new THREE.Color(color);
  const css = (a) => `rgba(${(c.r * 255) | 0},${(c.g * 255) | 0},${(c.b * 255) | 0},${a})`;
  ctx.fillStyle = '#05080a'; ctx.fillRect(0, 0, 256, 160);
  const kind = Math.floor(rand() * 3);
  if (kind === 0) { // camera feed: corridor perspective
    const grd = ctx.createLinearGradient(0, 0, 0, 160); grd.addColorStop(0, css(0.25)); grd.addColorStop(1, css(0.05));
    ctx.fillStyle = grd; ctx.fillRect(0, 0, 256, 160);
    ctx.strokeStyle = css(0.6); ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, 160); ctx.lineTo(108, 70); ctx.lineTo(148, 70); ctx.lineTo(256, 160); ctx.stroke();
    ctx.strokeRect(108, 40, 40, 30);
    ctx.fillStyle = css(0.8); ctx.fillRect(122, 58, 6, 12);
  } else if (kind === 1) { // floor plan
    ctx.strokeStyle = css(0.7); ctx.lineWidth = 1.5;
    for (let i = 0; i < 9; i++) ctx.strokeRect(10 + rand() * 180, 10 + rand() * 100, 20 + rand() * 60, 14 + rand() * 40);
    ctx.fillStyle = 'rgba(255,60,60,0.9)'; ctx.fillRect(60 + rand() * 120, 40 + rand() * 60, 6, 6);
  } else { // waveforms
    ctx.strokeStyle = css(0.8); ctx.lineWidth = 1.5;
    for (let r = 0; r < 4; r++) {
      ctx.beginPath();
      for (let x = 0; x < 256; x += 4) ctx.lineTo(x, 25 + r * 36 + Math.sin(x * 0.07 + r * 2 + rand()) * 8 * rand());
      ctx.stroke();
    }
  }
  // scanlines
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  for (let y = 0; y < 160; y += 3) ctx.fillRect(0, y, 256, 1);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function crate(s = 3, c = 0x3a3c38) {
  return box(s, s * 0.8, s, steel({ tone: 0.25, color: c, rough: 0.8, metal: 0.2 }));
}
export function railing(len, { y = 0, z = 0, x = 0, ry = 0, h = 3.6 } = {}) {
  const g = new THREE.Group();
  const m = steel({ tone: 0.2, rough: 0.5 });
  g.add(box(len, 0.25, 0.25, m, { y: h }));
  g.add(box(len, 0.2, 0.2, m, { y: h * 0.5 }));
  for (let i = 0; i <= len; i += 4) g.add(box(0.25, h, 0.25, m, { x: -len / 2 + i, y: h / 2 }));
  g.position.set(x, y, z); g.rotation.y = ry;
  return g;
}
export function pipeRun(scene, { from, len, axis = 'z', r = 0.8, count = 3, gap = 2.2, tone = 0.2 }) {
  const m = steel({ tone, rough: 0.45, metal: 0.7 });
  for (let i = 0; i < count; i++) {
    const p = cyl(r, len, m, { seg: 20 });
    if (axis === 'z') { p.rotation.x = Math.PI / 2; p.position.set(from[0] + i * gap, from[1], from[2] + len / 2); }
    else { p.rotation.z = Math.PI / 2; p.position.set(from[0] + len / 2, from[1] - i * gap, from[2]); }
    scene.add(p);
  }
}

// ---------------------------------------------------------------- water
export function water({ w = 400, d = 400, y = 0, tint = 0x0a1416, res = 1024, distort = 0.012 }) {
  const geo = new THREE.PlaneGeometry(w, d);
  const shader = {
    name: 'S416Water',
    uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTint: { value: new THREE.Color(tint) }, uDistort: { value: distort } },
    vertexShader: /* glsl */`
      uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vWorld;
      #include <common>
      #include <logdepthbuf_pars_vertex>
      void main(){ vUv = textureMatrix * vec4(position,1.0); vWorld = (modelMatrix*vec4(position,1.0)).xyz;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 color; uniform sampler2D tDiffuse; uniform vec3 uTint; uniform float uDistort;
      varying vec4 vUv; varying vec3 vWorld;
      #include <logdepthbuf_pars_fragment>
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
      void main(){
        #include <logdepthbuf_fragment>
        vec2 p = vWorld.xz * 0.35;
        float a = n(p) + 0.5*n(p*2.3+7.0) + 0.25*n(p*5.1+3.0);
        float b = n(p+vec2(19.0,4.0)) + 0.5*n(p*2.1+1.0);
        vec4 uv = vUv; uv.xy += vec2(a-0.875, b-0.75) * uDistort * uv.w * 6.0;
        vec4 base = texture2DProj(tDiffuse, uv);
        vec3 col = mix(uTint, base.rgb, 0.78);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  };
  const r = new Reflector(geo, { textureWidth: res, textureHeight: res, color: 0xffffff, shader, clipBias: 0.003, multisample: 0 });
  r.rotation.x = -Math.PI / 2; r.position.y = y;
  return r;
}

// ---------------------------------------------------------------- render
const GradeShader = {
  uniforms: {
    tDiffuse: { value: null }, uVignette: { value: 1.0 }, uGrain: { value: 0.05 }, uLift: { value: new THREE.Color(0x05080a) },
    uTint: { value: new THREE.Color(1, 1, 1) }, uCA: { value: 0.0015 }, uSeed: { value: 0.37 }, uContrast: { value: 1.08 }, uSat: { value: 0.86 },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform float uVignette, uGrain, uCA, uSeed, uContrast, uSat; uniform vec3 uLift, uTint;
    varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uSeed) * 43758.5453); }
    void main(){
      vec2 c = vUv - 0.5; float d = length(c);
      vec2 off = c * uCA * d * 4.0;
      vec3 col;
      col.r = texture2D(tDiffuse, vUv + off).r;
      col.g = texture2D(tDiffuse, vUv).g;
      col.b = texture2D(tDiffuse, vUv - off).b;
      float l = dot(col, vec3(0.2126,0.7152,0.0722));
      col = mix(vec3(l), col, uSat);
      col = (col - 0.5) * uContrast + 0.5;
      col *= uTint;
      col = col + uLift * (1.0 - clamp(l*3.0,0.0,1.0));
      col *= mix(1.0, 1.0 - smoothstep(0.2, 0.95, d), uVignette);
      col += (h(vUv * 1000.0) - 0.5) * uGrain;
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }`,
};

export function makeRenderer(w, h, { exposure = 1.0 } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1);
  renderer.setSize(w, h);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  document.body.appendChild(renderer.domElement);
  return renderer;
}

export function finish({ renderer, scene, camera, w, h, bloom = [0.55, 0.6, 0.82], grade = {} }) {
  const mode = new URLSearchParams(location.search).get('debug');
  if (mode === 'raw') { renderer.render(scene, camera); return; }
  const composer = new EffectComposer(renderer);
  composer.setSize(w, h);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), bloom[0], bloom[1], bloom[2]));
  composer.addPass(new OutputPass());
  const gp = new ShaderPass(GradeShader);
  for (const [k, v] of Object.entries(grade)) {
    if (gp.uniforms[k]) {
      if (gp.uniforms[k].value instanceof THREE.Color) gp.uniforms[k].value.set(v);
      else gp.uniforms[k].value = v;
    }
  }
  if (mode !== 'nograde') composer.addPass(gp);
  composer.render();
}

export { THREE };

/** Position/rotate an object and return it. */
export function at(obj, x = 0, y = 0, z = 0, ry = 0) { obj.position.set(x, y, z); obj.rotation.y = ry; return obj; }

/** Rectangular concrete room spanning z from z0 (back wall) toward +z by d. */
export function room(scene, { w, h, d, z0 = 0, x = 0, tone = 0.4, floorTone = 0.34, ceilTone = 0.2, floorRough = 0.4, back = true, front = false, seed = 40 }) {
  const fm = concrete(w, d, { tone: floorTone, seams: false, stains: 0.4, seed: seed + 1 });
  fm.roughness = floorRough; fm.metalness = 0.1;
  scene.add(box(w, 2, d, fm, { x, y: -1, z: z0 + d / 2 }));
  scene.add(box(w, 2, d, concrete(w, d, { tone: ceilTone, seams: false, seed: seed + 2 }), { x, y: h + 1, z: z0 + d / 2 }));
  const wm = concrete(d, h, { tone, seed: seed + 3 });
  scene.add(box(2, h, d, wm, { x: x - w / 2 - 1, y: h / 2, z: z0 + d / 2 }));
  scene.add(box(2, h, d, wm, { x: x + w / 2 + 1, y: h / 2, z: z0 + d / 2 }));
  if (back) scene.add(box(w, h, 2, concrete(w, h, { tone, seed: seed + 4 }), { x, y: h / 2, z: z0 - 1 }));
  if (front) scene.add(box(w, h, 2, concrete(w, h, { tone, seed: seed + 5 }), { x, y: h / 2, z: z0 + d + 1 }));
}
/** Place a person. */
export function put(scene, outfit, pose, x, z, ry = 0, seed = 1, y = 0) {
  const p = person({ outfit, pose, seed }); p.position.set(x, y, z); p.rotation.y = ry; scene.add(p); return p;
}
export function cam(w, h, fov, pos, look) {
  const c = new THREE.PerspectiveCamera(fov, w / h, 0.3, 3000);
  c.position.set(...pos); c.lookAt(...look); return c;
}
