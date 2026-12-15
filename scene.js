// 3D scroll scene for the greenhouse guide. Scroll position drives the camera
// and the build state of a low-poly bamboo greenhouse.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MOBILE, HQ, FORCED, T, rep, seamless, blob, makeSky, LEAF, leafMat, foliage, strip, cropGeo, rosetteGeo, uWind } from './gfx.js?v=27';

const __t0 = performance.now();
const canvas = document.getElementById('scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  document.body.classList.add('no-webgl');
  document.getElementById('loader').classList.add('done');
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, HQ ? 1.5 : 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const scene = new THREE.Scene();
const SKY_WARM = new THREE.Color('#e6d6c0'), SKY_NOON = new THREE.Color('#bfccd3');   // soft linen haze to misty blue-grey
scene.background = SKY_WARM.clone();
scene.fog = new THREE.Fog(SKY_WARM.clone(), 30, 85);

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 400);
let composer = null, useComposer = false;
const sky = makeSky(); scene.add(sky.mesh);
const SKY_TOP_WARM = new THREE.Color('#7f97ad'), SKY_TOP_NOON = new THREE.Color('#6a8aa8'), SKY_TOP_CITY = new THREE.Color('#7b93a8'), SKY_TOP_WIN_A = new THREE.Color('#7f9fc8'), SKY_TOP_WIN_B = new THREE.Color('#8fb0d8');
let topA = SKY_TOP_WARM, topB = SKY_TOP_NOON;
const controls = new OrbitControls(camera, canvas);
controls.enabled = false;
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minDistance = 5; controls.maxDistance = 40;
controls.target.set(0, 1.5, 0);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#fff4e0', '#3a4a2a', 0.45);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffd7a0', 2.4);
sun.castShadow = true;
sun.shadow.mapSize.set(HQ ? 4096 : 2048, HQ ? 4096 : 2048);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 110 });
sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.05;
scene.add(sun);
const sunBall = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff1c9', fog: false }));
sunBall.visible = false;

// ---------- helpers ----------
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, envMapIntensity: 0.6, ...o });
// textured material; isotropic textures (grass, concrete, plaster…) are mapped seamlessly in world space,
// o.tri = metres per tile forces that for others (e.g. board walls), o.tri = false keeps the mesh UVs
const MT = (color, t, o = {}) => {
  const { tri, ...rest } = o, m = M(color, { map: t.map, normalMap: t.normalMap, ...rest });
  const metres = tri === undefined ? t.map.userData.tri : tri;
  return metres ? seamless(m, metres) : m;
};
// ---------- night view: shared uniform, window glow on textured house fronts ----------
const uNight = { value: 0 };
let nwSeed = 0;
function nightWin(m) {
  const seed = (nwSeed++ * 7.31) % 97;
  m.onBeforeCompile = sh => {
    sh.uniforms.uNight = uNight; sh.uniforms.uSeed = { value: seed };
    sh.fragmentShader = 'uniform float uNight, uSeed;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      #ifdef USE_MAP
      { vec2 cell = floor(vMapUv * vec2(2.0, 1.0)) + uSeed;
        float on = step(0.5, fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453));
        float gl = step(sampledDiffuseColor.r * 1.6, sampledDiffuseColor.b) * step(0.004, sampledDiffuseColor.b);
        float cool = step(0.82, fract(sin(dot(cell, vec2(39.3, 11.1))) * 9631.7));
        totalEmissiveRadiance += uNight * on * gl * mix(vec3(1.0, 0.66, 0.32), vec3(0.75, 0.84, 1.0), cool) * 1.15; }
      #endif`);
  };
  m.customProgramCacheKey = () => 'nw';
  return m;
}
const LM = (color) => M(color, { vertexColors: true, roughness: 0.8 }); // leaves
// leaf-card materials (alpha-cut textures): tree crowns, bamboo, crops, palms, bananas
const crownMats = ['#ffffff', '#e6f0d2', '#d4e4c0'].map(c => leafMat(LEAF.cluster(), { color: c }));
const bambooLeafMat = leafMat(LEAF.bamboo(), { color: '#f2f7df' });
const cropMat = leafMat(LEAF.tomato(), { color: '#ffffff', sway: .015 });
const palmMat = leafMat(LEAF.palm(), { color: '#ffffff', sway: .05 }), bananaMat = leafMat(LEAF.banana(), { color: '#ffffff', sway: .04 });
const coreMats = [LM('#2f5a26'), LM('#365f2b'), LM('#2a4f22')];
function leafCrown(r, _m, rnd, k = 0) { return foliage(r, crownMats[k % 3], rnd, { n: 75, card: .85, core: coreMats[k % 3] }); }
const rand2 = (() => { let s = 99; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const bambooTex = rep(T.bamboo(), 1, 1);
const bambooMat = MT('#c9a15f', bambooTex, { roughness: 0.55 });
const up = new THREE.Vector3(0, 1, 0);
function rod(a, b, r, mat) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(r, r, len, MOBILE ? 8 : 12);
  const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * len * 1.6);
  geo.translate(0, len / 2, 0); // pivot at base so scale.y "grows" the rod
  const m = new THREE.Mesh(geo, mat);
  m.userData.len = len; m.userData.r = r; m.userData.cyl = geo;
  m.position.copy(a);
  m.quaternion.setFromUnitVectors(up, dir.normalize());
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function quad(pts, mat) {
  const g = new THREE.BufferGeometry();
  const p = pts.flatMap(v => [v.x, v.y, v.z]);
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(pts.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2]);
  g.computeVertexNormals();
  const uv = pts.length === 4 ? [0, 0, 1, 0, 1, 1, 0, 1] : [0, 0, 1, 0, .5, 1];
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return new THREE.Mesh(g, mat);
}
const V = (x, y, z) => new THREE.Vector3(x, y, z);
// quad with UVs in metres (u along the first edge, v across it), for textures that must keep their real size
function quadM(pts, mat) {
  const m = quad(pts, mat), p0 = pts[0], e1 = pts[1].clone().sub(p0).normalize(), t = pts[pts.length - 1].clone().sub(p0);
  const e2 = t.sub(e1.clone().multiplyScalar(t.dot(e1))).normalize(), uv = m.geometry.attributes.uv;
  pts.forEach((p, i) => { const d = p.clone().sub(p0); uv.setXY(i, d.dot(e1), d.dot(e2)); });
  return m;
}
// box from a to b (its length runs along a→b; tx is its size across, tz its depth); the minimal rotation from +y
// keeps the box square to the world when a→b lies in a vertical plane
function beam(a, b, tx, tz, mat) {
  const dir = b.clone().sub(a), len = dir.length();
  const m = new THREE.Mesh(new THREE.BoxGeometry(tx, len, tz), mat);
  m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(up, dir.normalize());
  m.castShadow = m.receiveShadow = true; return m;
}
// collects many small boxes per material and merges them into one mesh each (windows, frames, boards…),
// which keeps the number of draw calls low
function batcher() {
  const by = new Map(), o = new THREE.Object3D();
  const add = (mat, geo) => { if (!by.has(mat)) by.set(mat, []); by.get(mat).push(geo); };
  return {
    box(mat, sx, sy, sz, x, y, z, ry = 0, rx = 0, rz = 0) {
      const g = new THREE.BoxGeometry(sx, sy, sz); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(1, 1, 1); o.updateMatrix(); g.applyMatrix4(o.matrix); add(mat, g);
    },
    mesh(mat, geo) { add(mat, geo); },
    flush(group, shadow = true) {
      by.forEach((list, mat) => { const m = new THREE.Mesh(mergeGeometries(list.map(g => g.index ? g.toNonIndexed() : g)), mat); m.castShadow = shadow; m.receiveShadow = true; group.add(m); });
      by.clear();
    }
  };
}
const clamp01 = x => Math.max(0, Math.min(1, x));
const ease = t => t * t * (3 - 2 * t);
function stagger(v, i, n) { return ease(clamp01(v * (n + 2) - i)); }

// ---------- planned streets: asphalt, kerbs, pavements, zebra crossings, street lamps (v25) ----------
// xs: streets along x { z, a: half width, pn / pp: pavement width on the -z / +z side (0 = grass verge), x0, x1, mark, mat }
// zs: streets along z { x, a, pn / pp (on the -x / +x side), z0, z1, zebra, mat }
// Streets along z stop at the edge of every street along x they meet, and pavements stop where a street crosses them,
// so no two surfaces ever overlap in one plane. Tops: asphalt 6 cm, markings 6.6 cm, kerbs and pavements 12 cm.
const roadM = MT('#d8d8dc', T.asphalt(), { roughness: .9 }), markM = M('#ecebe4', { roughness: .7 });
const paveM = MT('#dcd8cf', T.pavers()), kerbM = MT('#d2cec5', T.concrete(), { tri: 1 });
const gravelM = MT('#cbc2b1', T.earth(), { tri: 1.1 }), driveM = MT('#c4bdb2', T.pavers(), { tri: .9 });
const poleM = M('#3b3f44', { metalness: .3, roughness: .5 }), lampHeadM = M('#f3e9c6', { emissive: '#3b3420' });
const lampPts = [];
const poolM = new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,214,150,1)'); g.addColorStop(.35, 'rgba(255,200,130,.42)'); g.addColorStop(1, 'rgba(255,190,120,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
// pools of light on the ground under a group's street lamps (night view)
function lampPools(grp, pts) {
  if (!pts.length) return;
  const geo = new THREE.PlaneGeometry(11, 11); geo.rotateX(-Math.PI / 2);
  const im = new THREE.InstancedMesh(geo, poolM, pts.length), o = new THREE.Object3D();
  pts.forEach(([x, y, z], i) => { o.position.set(x, y + .2, z); o.updateMatrix(); im.setMatrixAt(i, o.matrix); });
  im.userData.noAO = true; im.renderOrder = 3; im.frustumCulled = false; grp.add(im);
}
function lampAt(B, x, z, y0 = 0, ax = 0, az = 0) {   // (ax, az): direction of the arm, towards the road
  lampPts.push([x + ax * .85, y0, z + az * .85]);
  B.box(poleM, .12, 4.6, .12, x, y0 + 2.3, z);
  B.box(poleM, ax ? .9 : .08, .08, az ? .9 : .08, x + ax * .45, y0 + 4.6, z + az * .45);
  B.box(lampHeadM, ax ? .55 : .26, .12, az ? .55 : .26, x + ax * .85, y0 + 4.52, z + az * .85);
}
function pave(B, mat, x0, z0, x1, z1, top, y0 = 0) { B.box(mat, Math.abs(x1 - x0), top, Math.abs(z1 - z0), (x0 + x1) / 2, y0 + top / 2, (z0 + z1) / 2); }
function streetNet(grp, xs, zs, o = {}) {
  const B = o.B || batcher(), y0 = o.y0 || 0, H = .06, P = .12, KB = .16, pave = o.pave || paveM, kerb = o.kerb || kerbM;
  const meets = (Z, S) => S.x0 <= Z.x && Z.x <= S.x1 && Z.z0 <= S.z && S.z <= Z.z1;
  const cut = (a0, a1, holes) => { let sg = [[a0, a1]]; holes.forEach(([h0, h1]) => { sg = sg.flatMap(([s0, s1]) => (h1 <= s0 || h0 >= s1) ? [[s0, s1]] : [[s0, Math.min(s1, h0)], [Math.max(s0, h1), s1]].filter(([p, q]) => q - p > .05)); }); return sg; };
  xs.forEach(S => {
    B.box(S.mat || o.road || roadM, S.x1 - S.x0, H, 2 * S.a, (S.x0 + S.x1) / 2, y0 + H / 2, S.z);
    if (S.mark) for (let x = S.x0 + 3; x < S.x1 - 3; x += 6) if (!zs.some(Z => meets(Z, S) && Math.abs(x - Z.x) < Z.a + 4)) B.box(markM, 3, .02, .12, x, y0 + H + .008, S.z);
    [-1, 1].forEach(sd => {
      const p = sd < 0 ? S.pn : S.pp; if (!p) return;
      const holes = zs.filter(Z => meets(Z, S) && (sd > 0 ? Z.z1 > S.z + S.a : Z.z0 < S.z - S.a)).map(Z => [Z.x - Z.a, Z.x + Z.a]);
      cut(S.x0, S.x1, holes).forEach(([a0, a1]) => {
        B.box(kerb, a1 - a0, P, KB, (a0 + a1) / 2, y0 + P / 2, S.z + sd * (S.a + KB / 2));
        B.box(pave, a1 - a0, P, p - KB, (a0 + a1) / 2, y0 + P / 2, S.z + sd * (S.a + KB + (p - KB) / 2));
      });
    });
  });
  zs.forEach(Z => {
    const xing = xs.filter(S => meets(Z, S));
    cut(Z.z0, Z.z1, xing.map(S => [S.z - S.a, S.z + S.a])).forEach(([a0, a1]) => B.box(Z.mat || o.road || roadM, 2 * Z.a, H, a1 - a0, Z.x, y0 + H / 2, (a0 + a1) / 2));
    [-1, 1].forEach(sd => {
      const p = sd < 0 ? Z.pn : Z.pp; if (!p) return;
      const xb = Z.x + sd * (Z.a + p / 2);
      const holes = xs.filter(S => S.x0 <= xb && xb <= S.x1 && Z.z0 <= S.z && S.z <= Z.z1).map(S => [S.z - S.a - (S.pn || 0), S.z + S.a + (S.pp || 0)]);
      cut(Z.z0, Z.z1, holes).forEach(([a0, a1]) => {
        B.box(kerb, KB, P, a1 - a0, Z.x + sd * (Z.a + KB / 2), y0 + P / 2, (a0 + a1) / 2);
        B.box(pave, p - KB, P, a1 - a0, Z.x + sd * (Z.a + KB + (p - KB) / 2), y0 + P / 2, (a0 + a1) / 2);
      });
    });
    // zebra crossing where a pavement along x crosses this street: bars along the traffic, half a metre apart
    if (Z.zebra) xing.forEach(S => [-1, 1].forEach(sd => {
      const p = sd < 0 ? S.pn : S.pp; if (!p || (sd > 0 ? Z.z1 < S.z + S.a + p : Z.z0 > S.z - S.a - p)) return;
      const zc = S.z + sd * (S.a + p / 2);
      for (let x = Z.x - Z.a + .4; x + .5 < Z.x + Z.a - .2; x += 1) B.box(markM, .5, .02, p - .3, x + .25, y0 + H + .008, zc);
    }));
  });
  { const i0 = lampPts.length; (o.lamps || []).forEach(([x, z, ax, az]) => lampAt(B, x, z, y0, ax, az)); lampPools(grp, lampPts.slice(i0)); }
  if (!o.B) B.flush(grp, false);
  return B;
}

// ---------- ground & surroundings ----------
const grassG = rep(T.grass(), 90, 90), snowG = rep(T.snow(), 48, 48);
const groundGeo = new THREE.PlaneGeometry(320, 320, 64, 64);
{ const p = groundGeo.attributes.position, c = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const n = .93 + .05 * Math.sin(x * .13 + Math.sin(y * .09) * 2.3) * Math.cos(y * .11 + Math.sin(x * .07) * 1.9) + .02 * Math.sin(x * .41) * Math.sin(y * .37); c.push(n, n, n * .96); }
  groundGeo.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); }
const ground = new THREE.Mesh(groundGeo, MT('#ffffff', grassG, { vertexColors: true, roughness: 0.95 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
scene.add(ground);
const earthPad = rep(T.earth(), 3, 4), concPad = rep(T.concrete(), 3, 4);
const pad = new THREE.Mesh(new THREE.BoxGeometry(8, 0.25, 12.5), MT('#ffffff', earthPad));
pad.position.y = 0.05; pad.receiveShadow = true;
scene.add(pad);
// path
const path = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 10), MT('#f2e2c8', rep(T.earth(), 1, 6)));
path.position.set(0, 0.04, 11); path.receiveShadow = true; scene.add(path);

const rand = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const treeLeaf = [LM('#4f8239'), LM('#5f9440'), LM('#3d6e34')];
const trees = new THREE.Group(); scene.add(trees);
for (let i = 0; i < 70; i++) {
  const a = rand() * Math.PI * 2, r = 16 + rand() * 40;
  const x = Math.cos(a) * r, z = Math.sin(a) * r;
  if (Math.hypot(x + 12, z + 9.5) < 8.5 || Math.hypot((x - 14) / 1.4, z + 12) < 5.5) continue;   // keep clear of the homestead and the pond
  if (z > 6 && Math.abs(x) < 6) continue;
  if (Math.abs(z - 19) < 4.5) continue;   // brick road (v25)
  const g = new THREE.Group();
  const isBamboo = rand() < 0.45; g.userData.bamboo = isBamboo;
  if (isBamboo) { // bamboo clump
    for (let k = 0; k < 6; k++) {
      const h = 5 + rand() * 5;
      const c = rod(V((rand() - .5) * 1.2, 0, (rand() - .5) * 1.2), V((rand() - .5) * 1.5, h, (rand() - .5) * 1.5), 0.07, M('#7fa04a'));
      g.add(c);
      const top = c.position.clone().add(V((rand() - .5) * 1.5, h, (rand() - .5) * 1.5));
      const tuft = foliage(1 + rand() * .5, bambooLeafMat, rand2, { n: 34, card: 1.1, squash: 1.7 });
      tuft.position.copy(top).add(V(0, -.6, 0)); g.add(tuft);
    }
  } else { // round tree
    const h = 1.5 + rand() * 2;
    g.add(rod(V(0, 0, 0), V(0, h, 0), 0.18, M('#5b3f2a')));
    const cr0 = leafCrown(1.5 + rand() * 1.2, null, rand2, i);
    cr0.position.y = h + 1.2; g.add(cr0);
  }
  g.position.set(x, 0, z);
  trees.add(g);
}

// keep the view clear (v26): a plant standing on the line from the camera to the greenhouse shrinks away,
// so no camera (phones pull further back) ever ends up inside a crown
const sightPlants = trees.children.map(g => ({ g, r: 4, top: 11.5, k: 1 }));
function clearSight(cam, tgt, snap) {
  const dx = tgt.x - cam.x, dy = tgt.y - cam.y, dz = tgt.z - cam.z, L2 = dx * dx + dz * dz || 1;
  for (const p of sightPlants) {
    const px = p.g.position.x - cam.x, pz = p.g.position.z - cam.z;
    const u = Math.max(0, Math.min(.9, (px * dx + pz * dz) / L2));
    const goal = (Math.hypot(px - dx * u, pz - dz * u) < p.r && cam.y + dy * u < p.top) ? .001 : 1;
    p.k += (goal - p.k) * (snap ? 1 : .12);
    p.g.scale.setScalar(p.k);
  }
}

// ---------- grass tufts around the plot (one instanced mesh, sways in the wind) ----------
const uTime = { value: 0 };
const tuftGeo = new THREE.BufferGeometry();
{ const P = [], C = [], N = [], U = [], I = [];
  for (let b = 0; b < 3; b++) {
    const a = b * 2.1, ca = Math.cos(a), sa = Math.sin(a), lean = .12, o = P.length / 3, hh = .75 + b * .12;
    [[-.028, 0], [.028, 0], [-.018, .5], [.018, .5], [0, 1]].forEach(([x, y]) => { P.push(x * ca + lean * y * y * sa + b * .03, y * hh, x * sa - lean * y * y * ca); const l = .45 + .55 * y; C.push(l, l, l); N.push(0, 1, 0); U.push(x * 10 + .5, y); });
    I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2, o + 2, o + 3, o + 4, o + 2, o + 1, o, o + 2, o + 3, o + 1, o + 4, o + 3, o + 2);
  }
  tuftGeo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); tuftGeo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  tuftGeo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); tuftGeo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); tuftGeo.setIndex(I); }
const tuftMat = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: .85, envMapIntensity: .4 });
tuftMat.onBeforeCompile = sh => {
  sh.uniforms.uTime = uTime;
  sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  float sw = sin(uTime * 1.7 + instanceMatrix[3].x * 1.3 + instanceMatrix[3].z * 1.7) * 0.1 * uv.y * uv.y; transformed.x += sw; transformed.z += sw * 0.5;');
};
const TUFTS = HQ ? 9000 : 2200;
const tufts = new THREE.InstancedMesh(tuftGeo, tuftMat, TUFTS);
{ const dm = new THREE.Object3D(), col = new THREE.Color(); let n = 0, guard = 0;
  while (n < TUFTS && guard++ < TUFTS * 6) {
    const x = (rand2() - .5) * 27, z = -8 + rand2() * 16.2;
    if (Math.abs(x) < 4.35 && Math.abs(z) < 6.7) continue;
    if (Math.abs(x) < .95 && z > 6) continue;
    dm.position.set(x, 0, z); dm.rotation.y = rand2() * 6.28; const sc = .22 + rand2() * .26; dm.scale.set(sc * 1.4, sc, sc * 1.4); dm.updateMatrix();
    tufts.setMatrixAt(n, dm.matrix);
    tufts.setColorAt(n, col.setHSL(.26 + rand2() * .06, .5 + rand2() * .2, .2 + rand2() * .1)); n++;
  }
  tufts.count = n; }
tufts.receiveShadow = true; tufts.userData.noAO = true; tufts.frustumCulled = false; scene.add(tufts);

// ---------- greenhouse ----------
const W = 3, L = 5, SIDE = 2.6, RIDGE = 3.8;
const gh = new THREE.Group(); scene.add(gh);
const zs = [-5, -2.5, 0, 2.5, 5];

const posts = [];
zs.forEach(z => [-W, W].forEach(x => posts.push(rod(V(x, 0, z), V(x, SIDE, z), 0.09, bambooMat))));
[-5, 0, 5].forEach(z => posts.push(rod(V(0, 0, z), V(0, RIDGE, z), 0.1, bambooMat)));
posts.forEach(p => gh.add(p));

const rafters = [];
zs.forEach(z => { rafters.push(rod(V(-W, SIDE, z), V(0, RIDGE, z), 0.07, bambooMat)); rafters.push(rod(V(W, SIDE, z), V(0, RIDGE, z), 0.07, bambooMat)); });
rafters.push(rod(V(0, RIDGE, -L), V(0, RIDGE, L), 0.07, bambooMat));
rafters.push(rod(V(-W, SIDE, -L), V(-W, SIDE, L), 0.07, bambooMat));
rafters.push(rod(V(W, SIDE, -L), V(W, SIDE, L), 0.07, bambooMat));
// purlins
[0.33, 0.66].forEach(t => [-1, 1].forEach(s => rafters.push(rod(V(s * W * (1 - t), SIDE + (RIDGE - SIDE) * t, -L), V(s * W * (1 - t), SIDE + (RIDGE - SIDE) * t, L), 0.045, bambooMat))));
rafters.forEach(r => gh.add(r));

const filmMat = new THREE.MeshPhysicalMaterial({ color: '#eaf5ff', transparent: true, opacity: 0, roughness: 0.18, metalness: 0, envMapIntensity: 0.45, side: THREE.DoubleSide, depthWrite: false });
const roof = new THREE.Group();
roof.add(quad([V(-W - .15, SIDE - .08, -L - .15), V(-W - .15, SIDE - .08, L + .15), V(0, RIDGE + .02, L + .15), V(0, RIDGE + .02, -L - .15)], filmMat));
roof.add(quad([V(W + .15, SIDE - .08, L + .15), V(W + .15, SIDE - .08, -L - .15), V(0, RIDGE + .02, -L - .15), V(0, RIDGE + .02, L + .15)], filmMat));
roof.add(quad([V(-W, SIDE, -L), V(W, SIDE, -L), V(0, RIDGE, -L)], filmMat));
roof.add(quad([V(W, SIDE, L), V(-W, SIDE, L), V(0, RIDGE, L)], filmMat));
gh.add(roof);

const vent = new THREE.Group();
vent.add(quad([V(-0.8, 0, -L - .2), V(-0.8, 0, L + .2), V(0, 0.35, L + .2), V(0, 0.35, -L - .2)], filmMat));
vent.add(quad([V(0.8, 0, L + .2), V(0.8, 0, -L - .2), V(0, 0.35, -L - .2), V(0, 0.35, L + .2)], filmMat));
vent.position.y = RIDGE - 0.02; gh.add(vent);

const shadeTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d');
  x.fillStyle = 'rgba(28,66,32,.55)'; x.fillRect(0, 0, 32, 32); x.fillStyle = 'rgba(18,48,22,1)';
  for (let i = 0; i < 32; i += 8) { x.fillRect(i, 0, 3, 32); x.fillRect(0, i, 32, 3); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(26, 12); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
const shadeMat = new THREE.MeshStandardMaterial({ color: '#ffffff', map: shadeTex, transparent: true, opacity: 0, roughness: 1, envMapIntensity: 0.2, side: THREE.DoubleSide, depthWrite: false });
const shade = new THREE.Group();
shade.add(quad([V(-W - .4, SIDE + .1, -L - .3), V(-W - .4, SIDE + .1, L + .3), V(0, RIDGE + .7, L + .3), V(0, RIDGE + .7, -L - .3)], shadeMat));
shade.add(quad([V(W + .4, SIDE + .1, L + .3), V(W + .4, SIDE + .1, -L - .3), V(0, RIDGE + .7, -L - .3), V(0, RIDGE + .7, L + .3)], shadeMat));
gh.add(shade);

// insect net walls (procedural mesh texture)
const nc = document.createElement('canvas'); nc.width = nc.height = 64;
const nx = nc.getContext('2d'); nx.strokeStyle = 'rgba(230,255,220,0.9)'; nx.lineWidth = 1;
for (let i = 0; i <= 64; i += 8) { nx.beginPath(); nx.moveTo(i, 0); nx.lineTo(i, 64); nx.stroke(); nx.beginPath(); nx.moveTo(0, i); nx.lineTo(64, i); nx.stroke(); }
const netTex = new THREE.CanvasTexture(nc); netTex.wrapS = netTex.wrapT = THREE.RepeatWrapping;
const netMat = new THREE.MeshBasicMaterial({ map: netTex, color: '#cfe9c0', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
const net = new THREE.Group();
const sideNet = (pts, rx) => { const m = quad(pts, netMat.clone()); m.material.map = netTex.clone(); m.material.map.repeat.set(rx, 3); m.material.map.needsUpdate = true; return m; };
net.add(sideNet([V(-W, 0, -L), V(-W, 0, L), V(-W, SIDE, L), V(-W, SIDE, -L)], 12));
net.add(sideNet([V(W, 0, L), V(W, 0, -L), V(W, SIDE, -L), V(W, SIDE, L)], 12));
net.add(sideNet([V(W, 0, -L), V(-W, 0, -L), V(-W, SIDE, -L), V(W, SIDE, -L)], 7));
net.add(sideNet([V(-W, 0, L), V(-1, 0, L), V(-1, SIDE, L), V(-W, SIDE, L)], 3));
net.add(sideNet([V(1, 0, L), V(W, 0, L), V(W, SIDE, L), V(1, SIDE, L)], 3));
net.children.forEach(m => { m.userData.map = m.material.map; });
gh.add(net);
// door frame
const door = new THREE.Group();
door.add(rod(V(-1, 0, L), V(-1, 2.1, L), 0.06, bambooMat), rod(V(1, 0, L), V(1, 2.1, L), 0.06, bambooMat), rod(V(-1, 2.1, L), V(1, 2.1, L), 0.06, bambooMat));
gh.add(door);
// German version: the frame is made of rectangular aluminium profiles, so the round rods swap to box sections
const frameRods = [...posts, ...rafters, ...door.children];
function frameProfiles(box) {
  frameRods.forEach(m => {
    const u = m.userData;
    if (box && !u.box) { u.box = new THREE.BoxGeometry(u.r * 1.5, u.len, u.r * 1.5 * (u.r < .08 ? 1.3 : 1)); u.box.translate(0, u.len / 2, 0); }
    m.geometry = box ? u.box : u.cyl;
  });
}
// German version: glazing bars every 0.6 m that hold the twin-wall polycarbonate sheets (roof and walls)
const glazeMat = M('#c9ced2', { metalness: .6, roughness: .32, transparent: true, opacity: 0 }), GB = batcher(), glazing = new THREE.Group();
{
  const ra = Math.atan2(RIDGE - SIDE, W), rl = Math.hypot(W, RIDGE - SIDE);
  for (const z of [-5, -2.5, 0, 2.5].flatMap(zb => [zb + .625, zb + 1.25, zb + 1.875])) {   // three bars in each 2.5 m bay
    [-1, 1].forEach(k => {
      GB.box(glazeMat, .035, rl, .028, k * W / 2, (SIDE + RIDGE) / 2 + .045, z, 0, 0, k * (Math.PI / 2 - ra));
      GB.box(glazeMat, .028, SIDE - .1, .035, k * (W + .045), SIDE / 2, z);
    });
  }
  [-1, 1].forEach(k => GB.box(glazeMat, .04, .06, 2 * L, k * (W + .05), .9, 0));   // a mid-height rail on each long wall
  GB.flush(glazing);
}
glazing.visible = false; gh.add(glazing);

// post footings, as drawn in the construction details chapter
const footings = new THREE.Group(); gh.add(footings);
const footRural = new THREE.Group(), footCity = new THREE.Group(), footDe = new THREE.Group(); footings.add(footRural, footCity, footDe);
{ const concM = MT('#d8d3c8', rep(T.concrete(), .5, .5)), steelM = M('#5d686e', { metalness: .6, roughness: .45 }), aluM = M('#c3c9ce', { metalness: .55, roughness: .3, envMapIntensity: 1.1 });
  const postXZ = []; zs.forEach(z => [-W, W].forEach(x => postXZ.push([x, z]))); [-5, 0, 5].forEach(z => postXZ.push([0, z]));
  const collar = new THREE.CylinderGeometry(.17, .25, .16, 16), bolt = new THREE.CylinderGeometry(.016, .016, .34, 6);
  postXZ.forEach(([x, z]) => {
    const c = new THREE.Mesh(collar, concM); c.position.set(x, .255, z); c.castShadow = c.receiveShadow = true; footRural.add(c);
    const b = new THREE.Mesh(bolt, steelM); b.rotation.z = Math.PI / 2; b.position.set(x, .62, z); footRural.add(b);
    const pl = new THREE.Mesh(new THREE.BoxGeometry(.36, .02, .36), steelM); pl.position.set(x, .06, z); pl.receiveShadow = true; footCity.add(pl);
    const so = new THREE.Mesh(new THREE.CylinderGeometry(.065, .065, .3, 10), steelM); so.position.set(x, .22, z); footCity.add(so);
    [-1, 1].forEach(k => { const bl = new THREE.Mesh(new THREE.BoxGeometry(.3, .2, .2), concM); bl.position.set(x + (x === 0 ? .26 * k : 0), .17, z + (x === 0 ? 0 : .26 * k)); bl.castShadow = bl.receiveShadow = true; footCity.add(bl); });
  });
  // German version: concrete strip footing edge and the aluminium base profile all round
  [[0, L, 2 * W + .3, .3], [0, -L, 2 * W + .3, .3], [W, 0, .3, 2 * L - .3], [-W, 0, .3, 2 * L - .3]].forEach(([x, z, sx, sz]) => {
    const f = new THREE.Mesh(new THREE.BoxGeometry(sx, .12, sz), concM); f.position.set(x, .2, z); f.receiveShadow = true; footDe.add(f);
    const a = new THREE.Mesh(new THREE.BoxGeometry(sx === .3 ? .1 : sx - .2, .1, sz === .3 ? .1 : sz), aluM); a.position.set(x, .31, z); a.castShadow = true; footDe.add(a);
  });
}
// beds, drip, plants
const cityBags = [], bagMatsSmall = [M('#e9e6dc', { roughness: .9 }), M('#2b2b2b', { roughness: .8 })];
const beds = [], drips = [], plants = [], fruits = [];
const bedMat = MT('#ffffff', rep(T.soil(), 1, 6)), dripMat = M('#1c1c1c', { roughness: 0.4 });
const leafMats = [LM('#5fb046'), LM('#4c9c3f'), LM('#74c052')];
const fruitMats = ['#d8442f', '#c93a26', '#e8742c', '#5f8a2e'].map(c => M(c, { roughness: 0.22, envMapIntensity: 1.2 }));
const calyxMat = M('#3f6b2a');
const fruitGeo = new THREE.SphereGeometry(0.056, 14, 10); fruitGeo.scale(1, .86, 1);
const cropGeos = [0, 1, 2].map(k => cropGeo(1.45 + k * .1, rand2, MOBILE ? 14 : 22, .68));
[-1.9, 0, 1.9].forEach((x, bi) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.35, 8.6), bedMat);
  b.geometry.translate(0, 0.175, 0);
  b.position.set(x, 0.15, 0); b.castShadow = b.receiveShadow = true;
  gh.add(b); beds.push(b);
  const d = rod(V(x, 0.53, -4.2), V(x, 0.53, 4.2), 0.025, dripMat); gh.add(d); drips.push(d);
  for (let k = 0; k < 7; k++) {
    const z = -3.6 + k * 1.2;
    const p = new THREE.Group();
    p.add(rod(V(0, 0, 0), V(0, 1.5, 0), 0.018, M('#55803a')));
    const lv = new THREE.Mesh(cropGeos[(k + bi) % 3], cropMat); lv.rotation.y = rand() * 6.28; lv.castShadow = true; lv.receiveShadow = true; lv.userData.noAO = true; p.add(lv);
    // fruit trusses: ripe, turning and green tomatoes hanging off the stem
    const fr = new THREE.Group();
    for (let j = 0; j < 3; j++) {
      const a = rand() * 6.28, y0 = 0.35 + j * 0.3, n = 2 + Math.floor(rand() * 3), cx0 = Math.cos(a) * .14, cz0 = Math.sin(a) * .14;
      for (let q = 0; q < n; q++) {
        const f = new THREE.Mesh(fruitGeo, fruitMats[j === 2 ? 3 : (q + j) % 3]);
        const qa = q * 2.1 + rand(); f.position.set(cx0 + Math.cos(qa) * .055, y0 - rand() * .07, cz0 + Math.sin(qa) * .055); f.castShadow = true; fr.add(f);
        const cx = new THREE.Mesh(new THREE.ConeGeometry(.03, .02, 5), calyxMat); cx.position.copy(f.position).add(V(0, .055, 0)); fr.add(cx);
      }
    }
    p.add(fr); fruits.push(fr);
    p.position.set(x, 0.5, z);
    gh.add(p); plants.push(p);
    // trellis string
    gh.add(Object.assign(rod(V(x, 0.5, z), V(x, SIDE, z), 0.006, M('#e8e2d0')), { userData: { string: true } }));
  }
});
const strings = gh.children.filter(c => c.userData.string);
// more crops: rows along both edges of each bed in summer and in Bangladesh, whole beds of winter salads in Germany,
// and small grow bags between the big ones on the Dhaka roof. Each set is one instanced mesh that grows up from the soil.
const cropSets = [];
{
  const broad = LEAF.broad(), dm = new THREE.Object3D();
  const R = (n, len, wid, rise) => rosetteGeo(n, len, wid, rise, rand2, MOBILE ? 2 : 3);
  const G = {
    lettuce: R(MOBILE ? 10 : 14, .2, .17, .85), spinach: R(10, .2, .1, 1.1), lamb: R(9, .11, .07, .75),
    amaranth: R(10, .22, .1, 1.45), basil: R(12, .12, .075, 1.7),
    bush: cropGeo(.42, rand2, MOBILE ? 8 : 12, .26)
  };
  const fruitG = new THREE.SphereGeometry(.03, 8, 6); fruitG.scale(1, 2, 1);
  const pepperG = new THREE.SphereGeometry(.045, 10, 8); pepperG.scale(1, 1.25, 1);
  const set = (geo, mat, pts, y, when) => {
    const im = new THREE.InstancedMesh(geo, mat, pts.length);
    pts.forEach(([x, z, sc, ry, yy = 0], i) => { dm.position.set(x, yy, z); dm.rotation.set(0, ry, 0); dm.scale.setScalar(sc); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); });
    im.position.y = y; im.castShadow = im.receiveShadow = true; im.userData.noAO = true; gh.add(im); cropSets.push({ m: im, when }); return im;
  };
  const leaf = c => leafMat(broad, { color: c, sway: .008 });
  // plant positions: two rows along the bed edges, or a full grid across the bed
  const edges = (x, step, z0 = -4.05, z1 = 4.05) => { const o = []; for (let z = z0; z <= z1 + 1e-6; z += step) [-1, 1].forEach(k => o.push([x + k * .37, z + k * step / 4, .85 + rand2() * .35, rand2() * 6.28])); return o; };
  const grid = (x, cols, step) => { const o = []; for (let z = -4.1; z <= 4.1; z += step) for (let c = 0; c < cols; c++) o.push([x - .42 + (c + .5) * .84 / cols + (rand2() - .5) * .05, z + (c % 2) * step / 2, .8 + rand2() * .4, rand2() * 6.28]); return o; };
  const alt = (pts, k) => pts.filter((_, i) => i % 2 === k);
  // fruit hanging on small plants (chillies, sweet peppers)
  const fruitsOn = (pts, n, h) => pts.flatMap(([x, z, sc]) => Array.from({ length: n }, () => { const a = rand2() * 6.28, r = .06 + rand2() * .08; return [x + Math.cos(a) * r * sc, z + Math.sin(a) * r * sc, sc * (.8 + rand2() * .4), 0, (h * (.35 + rand2() * .45)) * sc]; }));
  const BD = () => mode === 'rural', DE_S = () => isDe && !winter, DE_W = () => isDe && winter, CITY = () => mode === 'city';

  // Bangladesh village: red amaranth (lal shak), chillies and spinach (palong shak) beside the tomatoes
  set(G.amaranth, leaf('#b04a66'), edges(-1.9, .34), .5, BD);
  const chil = edges(0, .5); set(G.bush, cropMat, chil, .5, BD);
  set(fruitG, M('#c4271c', { roughness: .3 }), alt(fruitsOn(chil, 3, .42), 0), .5, BD); set(fruitG, M('#3d7a22', { roughness: .4 }), alt(fruitsOn(chil, 3, .42), 1), .5, BD);
  set(G.spinach, leaf('#4f9a3c'), edges(1.9, .3), .5, BD);
  // Germany in summer: green and red lettuce, basil, sweet peppers
  const let1 = edges(-1.9, .34); set(G.lettuce, leaf('#a8d873'), alt(let1, 0), .5, DE_S); set(G.lettuce, leaf('#b8616a'), alt(let1, 1), .5, DE_S);
  set(G.basil, leaf('#5fae48'), edges(0, .3), .5, DE_S);
  const pep = edges(1.9, .5); set(G.bush, cropMat, pep, .5, DE_S);
  set(pepperG, M('#c8261a', { roughness: .18, envMapIntensity: 1.2 }), alt(fruitsOn(pep, 2, .42), 0), .5, DE_S); set(pepperG, M('#e9b41c', { roughness: .18, envMapIntensity: 1.2 }), alt(fruitsOn(pep, 2, .42), 1), .5, DE_S);
  // Germany in winter: the tomatoes are gone and the beds are full of lamb's lettuce, winter spinach and winter lettuce
  set(G.lamb, leaf('#4f8f3a'), grid(-1.9, 5, .17), .5, DE_W);
  set(G.spinach, leaf('#3a7a30'), grid(0, 3, .24).map(p => (p[2] *= 1.25, p)), .5, DE_W);
  const let2 = grid(1.9, 3, .3).map(p => (p[2] *= 1.2, p)); set(G.lettuce, leaf('#9ccc6a'), alt(let2, 0), .5, DE_W); set(G.lettuce, leaf('#a85a62'), alt(let2, 1), .5, DE_W);
  // Dhaka roof: small grow bags between the big tomato bags, with chillies, red amaranth and spinach
  const sbag = new THREE.CylinderGeometry(.2, .18, .34, 14); sbag.translate(0, .17, 0);
  const smallBags = [];
  [-1.9, 0, 1.9].forEach((x, bi) => { for (let k = 0; k < 6; k++) { const b = new THREE.Mesh(sbag, bagMatsSmall[(bi + k) % 2]); b.position.set(x, 0, -3 + k * 1.2); b.castShadow = true; smallBags.push(b); } });
  cityBags.push(...smallBags);
  const bagPts = x => [0, 1, 2, 3, 4, 5].map(k => [x, -3 + k * 1.2, 1.35, rand2() * 6.28]);
  const cb = bagPts(-1.9); set(G.bush, cropMat, cb, .34, CITY);
  set(fruitG, M('#c4271c', { roughness: .3 }), fruitsOn(cb, 4, .42), .34, CITY);
  set(G.amaranth, leaf('#b04a66'), bagPts(0), .34, CITY);
  set(G.spinach, leaf('#4f9a3c'), bagPts(1.9), .34, CITY);
}

// water tank on stand
const tank = new THREE.Group();
const tankBody = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1, 18), M('#2a6fb0', { roughness: 0.35, envMapIntensity: 1 }));
tankBody.position.y = 2.1; tankBody.castShadow = true; tank.add(tankBody);
[[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]].forEach(([a, b]) => tank.add(rod(V(a, 0, b), V(a, 1.6, b), 0.05, bambooMat)));
tank.add(rod(V(0, 1.6, 0), V(2.6, 0.55, -.4), 0.03, dripMat));
tank.position.set(-4.6, 0, 5.4);
scene.add(tank);

// ---------- Bangladesh village homestead (rural track) ----------
const village = new THREE.Group(); scene.add(village);
const palmFrond = [0, 1, 2].map(k => strip(3.2 + k * .3, 1.15, 1.1 + k * .5, MOBILE ? 6 : 10, .18));
const bananaLeaf = [0, 1].map(k => strip(2.1 + k * .3, .75, .55 + k * .3, MOBILE ? 5 : 8, .1));
function palm(x, z, h) {
  const g = new THREE.Group();
  const lean = (rand() - .5) * 1.2;
  g.add(rod(V(0, 0, 0), V(lean, h, lean * .5), 0.16, M('#7a6248')));
  for (let k = 0; k < 11; k++) {
    const f = new THREE.Mesh(palmFrond[k % 3], palmMat);
    f.position.set(lean, h, lean * .5);
    f.rotation.set(-(0.25 + (k % 3) * .28 + rand() * .15), k * 2.4 + rand() * .3, 0, 'YXZ');
    f.castShadow = true; f.userData.noAO = true; g.add(f);
  }
  for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), M('#6b8a2e')); c.position.set(lean + Math.cos(k * 1.6) * .3, h - .25, lean * .5 + Math.sin(k * 1.6) * .3); g.add(c); }
  g.position.set(x, 0, z); return g;
}
function banana(x, z) {
  const g = new THREE.Group();
  g.add(rod(V(0, 0, 0), V(0, 1.6, 0), 0.14, M('#7f9a45')));
  for (let k = 0; k < 7; k++) {
    const l = new THREE.Mesh(bananaLeaf[k % 2], bananaMat);
    l.position.y = 1.55; l.rotation.set(-(0.55 + rand() * .5), k * .9 + rand() * .3, 0, 'YXZ'); l.castShadow = true; l.userData.noAO = true; g.add(l);
  }
  g.position.set(x, 0, z); return g;
}
// tin-roof homestead house: a raised mud plinth (bhiti), mud-plastered walls, a two-slope CI-sheet roof with a ridge cap,
// a lean-to verandah on bamboo posts, a wooden door, barred windows with shutters, and a separate kitchen hut
const house = new THREE.Group(), HB = batcher();
const wallMat = MT('#c79a68', T.plaster(), { tri: 1.6 }), mudM = MT('#9c7a58', T.earth(), { tri: 1.1 });
const PL = .6, WH = 2.4, EV = PL + WH - .1;                       // plinth height, wall height, eaves height
const plinth = new THREE.Mesh(new THREE.BoxGeometry(7.4, PL, 6.6), mudM); plinth.position.set(0, PL / 2, .9); plinth.castShadow = plinth.receiveShadow = true; house.add(plinth);
const hw = new THREE.Mesh(new THREE.BoxGeometry(6, WH, 4), wallMat); hw.position.y = PL - .02 + WH / 2; hw.castShadow = hw.receiveShadow = true; house.add(hw);
// CI sheets: 76 mm corrugation pitch, ridges running down the slope (texture tile = 48 corrugations = 3.66 m, so rust never repeats on one roof)
const tinMat = MT('#ffffff', rep(T.tin(), 1 / 3.66, 1 / 3.66), { metalness: 0.55, roughness: 0.42, side: THREE.DoubleSide, envMapIntensity: 1 });
const RT = PL + 3.55;                                              // ridge height
house.add(quadM([V(-3.45, EV, -2.55), V(3.45, EV, -2.55), V(3.45, RT, 0), V(-3.45, RT, 0)], tinMat));
house.add(quadM([V(3.45, EV, 2.55), V(-3.45, EV, 2.55), V(-3.45, RT, 0), V(3.45, RT, 0)], tinMat));
const ridgeM = M('#8d8f8e', { metalness: .6, roughness: .45 }), timbM = M('#6b4a2e', { roughness: .8 }), bambM = MT('#c8a464', T.bamboo());
// ridge cap: two narrow flashing strips bent over the ridge
const RA = Math.atan2(RT - EV, 2.55);
[1, -1].forEach(k => HB.box(ridgeM, 7.04, .025, .24, 0, RT - Math.sin(RA) * .12 + .03, k * Math.cos(RA) * .12, 0, k * RA, 0));
// barge boards along both gables and a fascia under each eave
[-3.47, 3.47].forEach(x => [1, -1].forEach(sd => house.add(beam(V(x, EV - .04, sd * 2.57), V(x, RT + .02, 0), .05, .16, timbM))));
// gable ends: mud-plastered triangles closing the roof space on top of the two end walls
[3, -3].forEach(x => house.add(quad(x > 0 ? [V(x, PL + WH - .02, 2), V(x, PL + WH - .02, -2), V(x, RT - .08, 0)] : [V(x, PL + WH - .02, -2), V(x, PL + WH - .02, 2), V(x, RT - .08, 0)], wallMat)));
// lean-to verandah roof on bamboo posts in front of the door
const VZ0 = 2.5, VZ1 = 4.25, VY0 = EV - .14, VY1 = PL + 2.05;
house.add(quadM([V(3.3, VY1, VZ1), V(-3.3, VY1, VZ1), V(-3.3, VY0, VZ0), V(3.3, VY0, VZ0)], tinMat));
[-3.1, -1.1, 1.1, 3.1].forEach(x => house.add(rod(V(x, PL, VZ1 - .2), V(x, VY1 + .04, VZ1 - .2), .065, bambM)));
house.add(beam(V(-3.3, VY1 - .04, VZ1 - .2), V(3.3, VY1 - .04, VZ1 - .2), .1, .12, bambM));
// wooden door in a heavy frame, and a mud step
HB.box(timbM, 1.2, 2, .12, 0, PL + 1, 2.03); HB.box(M('#5b3b22'), .95, 1.84, .06, 0, PL + .94, 2.1);
HB.box(M('#4a2f1b'), .03, 1.84, .02, 0, PL + .94, 2.135);
HB.box(mudM, 1.4, .3, .6, 0, .15, 4.5);
// windows: an iron-barred opening with two wooden shutters swung open
const barM = M('#2b2d2f', { metalness: .7, roughness: .5 }), voidM = M('#1d1712', { roughness: 1 }), shutM = M('#6a4a2c', { roughness: .8 });
function ruralWin(x, z, nx, nz) {
  const ry = nx ? Math.PI / 2 : 0, P = (o, a, y, sx, sy, sz, m) => HB.box(m, sx, sy, sz, x + nx * o + (nx ? 0 : a), y, z + nz * o + (nx ? a : 0), ry);
  const y = PL + 1.35;
  P(.005, 0, y, .9, .9, .02, voidM);
  P(.045, 0, y + .5, 1.1, .1, .08, timbM); P(.045, 0, y - .5, 1.1, .1, .08, timbM);
  [-1, 1].forEach(k => P(.045, k * .5, y, .1, .9, .08, timbM));
  for (let b = -.32; b <= .33; b += .16) P(.03, b, y, .022, .9, .022, barM);
  [-1, 1].forEach(k => P(.09, k * .72, y, .44, .86, .03, shutM));
}
[-1.9, 1.9].forEach(x => { ruralWin(x, 2, 0, 1); ruralWin(x, -2, 0, -1); });
[3, -3].forEach(x => ruralWin(x, 0, Math.sign(x), 0));
HB.flush(house);
// kitchen hut (rannaghor) beside the house: bamboo-mat walls under a thatched lean-to
const hut = new THREE.Group();
const matM = MT('#cfae78', T.wood(), { tri: .8 }), thatchM = MT('#b89a5a', T.wood(), { tri: .7, roughness: 1 });
const hb = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.9, 2.2), matM); hb.position.set(0, PL * .5 + .95, 0); hb.castShadow = true; hut.add(hb);
const hp = new THREE.Mesh(new THREE.BoxGeometry(3, PL * .5, 2.6), mudM); hp.position.y = PL * .25 - .01; hut.add(hp);
hut.add(quadM([V(-1.65, PL * .5 + 2.65, -1.5), V(1.65, PL * .5 + 2.65, -1.5), V(1.65, PL * .5 + 2, 1.55), V(-1.65, PL * .5 + 2, 1.55)].reverse(), thatchM));
hut.add(beam(V(-1.65, PL * .5 + 2.58, -1.5), V(1.65, PL * .5 + 2.58, -1.5), .12, .12, timbM));
hut.position.set(5.8, 0, 1.2); hut.rotation.y = -.25; house.add(hut);
house.position.set(-14, 0, -9); house.rotation.y = 0.5; village.add(house);
const waterN = rep(T.water(), 5, 5);
const waterMat = new THREE.MeshPhysicalMaterial({ color: '#21504f', roughness: 0.08, metalness: 0.1, normalMap: waterN.normalMap, normalScale: new THREE.Vector2(.3, .3), envMapIntensity: 0.9 });
// pond with a ghat
const pond = new THREE.Mesh(new THREE.CircleGeometry(4.5, 32), waterMat);
pond.rotation.x = -Math.PI / 2; pond.position.set(14, 0.03, -12); pond.scale.set(1.4, 1, 1); village.add(pond);
// haystack and bamboo fence
const hay = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.6, 20), MT('#f0cf70', rep(T.wood(), 6, 1))); hay.position.set(-9, 1.3, -14); hay.castShadow = true; village.add(hay);
for (let i = 0; i < 26; i++) { const x = -9 + i * .7; if (Math.abs(x) > .9) village.add(rod(V(x, 0, 15), V(x, 1.1, 15), 0.04, M('#b8955a'))); }
[[-9, -.95], [.95, 9]].forEach(([a, b]) => village.add(rod(V(a, .8, 15), V(b, .8, 15), 0.03, M('#b8955a')), rod(V(a, .4, 15), V(b, .4, 15), 0.03, M('#b8955a'))));
[-.95, .95].forEach(x => village.add(rod(V(x, 0, 15), V(x, 1.35, 15), 0.07, M('#a88450'))));   // gate posts
// village roads and paths (v25): a raised herringbone-brick road (HBB) along the plot with earth shoulders, and beaten-earth
// footpaths from the gate to the homestead's verandah and to the pond ghat; each piece at its own height so none share a plane
{ const RB = batcher(), brickRd = MT('#f0e0d4', T.brick(), { tri: 2.2 }), shoulder = MT('#bfa57f', T.earth()), footM = MT('#e2cba6', T.earth());
  pave(RB, brickRd, -90, 17.2, 90, 20.8, .3); pave(RB, shoulder, -90, 16.4, 90, 17.2, .18); pave(RB, shoulder, -90, 20.8, 90, 21.6, .18);
  const seg = (x0, z0, x1, z1, top, w = 1) => { const len = Math.hypot(x1 - x0, z1 - z0); RB.box(footM, w, top, len, (x0 + x1) / 2, top / 2, (z0 + z1) / 2, Math.atan2(x1 - x0, z1 - z0)); };
  seg(-11.8, -5.1, -8, 7.8, .05); seg(-8.4, 7.8, -.6, 7.8, .065);           // gate path → homestead verandah
  seg(.6, 10, 9, 10, .065); seg(9, 10.4, 9.5, -2, .05); seg(9.5, -2, 11.6, -7, .065);   // → pond
  RB.box(brickRd, 1.8, .14, 1.4, 12, .07, -7.9, Math.atan2(2.1, -5));       // brick landing at the ghat
  RB.flush(village, false); }
[[-11, 4], [-12, -2], [-17, -4], [11, 3], [16, -4], [9, -18], [-6, -17], [19, 8], [-19, 9], [4, -20]].forEach(([x, z]) => { const p = palm(x, z, 6 + rand() * 3); village.add(p); sightPlants.push({ g: p, r: 3.6, top: 12, k: 1 }); });
[[-18.5, -3], [-7.5, -4.5], [-17.5, -14.5], [-6.5, -15.5], [10.5, 7.5], [12, 9]].forEach(([x, z]) => { const p = banana(x, z); village.add(p); sightPlants.push({ g: p, r: 2.6, top: 4.2, k: 1 }); });

// ---------- Dhaka rooftop (city track) ----------
const city = new THREE.Group(); scene.add(city);
const ROOF_DROP = 28;
const topMat = MT('#b9b2a6', rep(T.concrete(), 3, 3));
// Dhaka facade extras collected as instances: concrete sunshades (chhajja) over every window, AC units under some,
// slab bands at every floor, corner columns that run up into the parapet, and balconies on some bays
const chhajja = [], acUnits = [], bands = [], pillars = [], balc = [];
function building(w, h, d, x, topY, z, base, _wn, bd) {
  const fx = Math.max(1, Math.round(w / 3.2)), fz = Math.max(1, Math.round(d / 3.2)), fy = Math.max(1, Math.round(h / 3.1));
  const a = rep(T.facade(), fx, fy), b = rep(T.facade(), fz, fy);
  const mw = nightWin(MT(base, a)), md = nightWin(MT(base, b));
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [md, md, topMat, topMat, mw, mw]);
  m.position.set(x, topY - h / 2, z); m.castShadow = m.receiveShadow = true;
  if (bd) {
    // windows sit at 12–44 % and 56–88 % of each facade tile, 26–78 % of each storey (see the facade texture)
    const fh = h / fy, y0 = topY - h, floors = MOBILE ? 6 : 14, col = new THREE.Color(base).multiplyScalar(.92), f0 = Math.max(0, fy - floors);
    const bandCol = new THREE.Color(base).multiplyScalar(.86), parTop = bd === 'own' ? 1.85 : 1.38;
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([sx, sz]) => pillars.push([x + sx * w / 2, (y0 + f0 * fh + topY + parTop) / 2, z + sz * d / 2, topY + parTop - y0 - f0 * fh, col]));
    [[0, 1, w, fx], [0, -1, w, fx], [1, 0, d, fz], [-1, 0, d, fz]].forEach(([nx, nz, len, reps]) => {
      const tw = len / reps, half = nx ? w / 2 : d / 2;
      // one bay on some sides has a balcony on every floor (its windows get no sunshade or AC unit)
      const bb = bd !== 'own' && rand3() < .5 ? Math.floor(rand3() * reps) : -1;
      for (let f = f0; f < fy; f++) {
        // slab band; the side bands are a little thinner so no two top faces meet in one plane
        const yb = y0 + f * fh + .02;
        if (f > f0) bands.push(nx ? [x + nx * (half + .04), yb, z, .1, .14, d, bandCol] : [x, yb, z + nz * (half + .04), w + .12, .16, .1, bandCol]);
        for (let t = 0; t < reps; t++) {
          if (t === bb) {
            const along = -len / 2 + (t + .5) * tw, px = x + (nx ? nx * (half + .6) : along), pz = z + (nz ? nz * (half + .6) : along);
            balc.push([px, y0 + f * fh + .06, pz, nx ? 1.2 : tw * .8, nx ? tw * .8 : 1.2, nx, nz, col]);
            continue;
          }
          for (const c of [.28, .72]) {
            const along = -len / 2 + (t + c) * tw, ww = .32 * tw;
            const px = x + (nx ? nx * half : along), pz = z + (nz ? nz * half : along);
            chhajja.push([px + nx * .21, y0 + (f + .81) * fh, pz + nz * .21, nx ? .42 : ww + .3, nx ? ww + .3 : .42, col]);
            if (rand3() < .13) acUnits.push([px + nx * .2, y0 + (f + .14) * fh, pz + nz * .2, nx !== 0]);
          }
        }
      }
    });
  }
  return m;
}
const rand3 = (() => { let s = 4242; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
// our building: roof slab top at y = 0
city.add(building(18, ROOF_DROP, 22, 0, -0.05, 0, '#cfc6b6', '#41505a', 'own'));
// roof surface: terracotta heat tiles with grout lines and weather stains (common on Dhaka roofs)
const tileTex = rep(T.terracotta(), 4.5, 5.5), tileN = rep(T.terracotta(), 3, 3), concN = rep(T.concrete(), 2, 2);
// slab sits inside the parapet ring (sides must not share a plane with the facade or the parapet, or they flicker)
const slab = new THREE.Mesh(new THREE.BoxGeometry(17.38, 0.3, 21.38), MT('#ffffff', tileTex, { roughness: 0.8 })); slab.position.y = -0.1; slab.receiveShadow = true; city.add(slab);
const tileRoofMat = MT('#ffffff', tileN, { roughness: 0.85 }), concRoofMat = MT('#c9c4ba', concN, { roughness: 0.92 });
// parapet wall (about 1 m) with a coping on top and small pillars
const paraMat = MT('#e6dccb', rep(T.plaster(), 5, 1)), copeMat = MT('#cfc6b6', rep(T.concrete(), 5, 1));
// the side walls and copings fit between the front and back ones, so no two faces overlap in the same plane (that flickers)
function parapet(grp, cx, cz, W2, D2, y0, h, t) {
  [[cx, cz + D2 / 2 - t / 2, W2, t, 0], [cx, cz - D2 / 2 + t / 2, W2, t, 0], [cx + W2 / 2 - t / 2, cz, t, D2 - 2 * t, 1], [cx - W2 / 2 + t / 2, cz, t, D2 - 2 * t, 1]].forEach(([x, z, w, d, side]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paraMat); p.position.set(x, y0 + h / 2, z); p.castShadow = p.receiveShadow = true; grp.add(p);
    const c = new THREE.Mesh(new THREE.BoxGeometry(w + .12, .12, side ? d - .12 : d + .12), copeMat); c.position.set(x, y0 + h + .06, z); grp.add(c);
  });
}
parapet(city, 0, 0, 18, 22, -0.05, 1.7, 0.3);
for (let x = -9; x <= 9; x += 4.5) [-11, 11].forEach(z => { const pl = new THREE.Mesh(new THREE.BoxGeometry(.5, 1.9, .5), paraMat); pl.position.set(Math.max(-8.85, Math.min(8.85, x)), .95, z > 0 ? 10.85 : -10.85); pl.castShadow = true; city.add(pl); });
for (let z = -5.5; z <= 5.5; z += 5.5) [-9, 9].forEach(x => { const pl = new THREE.Mesh(new THREE.BoxGeometry(.5, 1.9, .5), paraMat); pl.position.set(x > 0 ? 8.85 : -8.85, .95, Math.max(-10.85, Math.min(10.85, z))); pl.castShadow = true; city.add(pl); });
// small sample greenhouse (net house) for neighbouring roofs
const miniFrame = M('#9da6ab', { metalness: .5, roughness: .4 });
const miniFilm = new THREE.MeshStandardMaterial({ color: '#f4fbf6', transparent: true, opacity: .6, roughness: .1, envMapIntensity: 2, side: THREE.DoubleSide, depthWrite: false });
const miniNet = new THREE.MeshStandardMaterial({ color: '#b9dca8', transparent: true, opacity: .55, side: THREE.DoubleSide, depthWrite: false });
function miniGH(w, d) {
  const g = new THREE.Group(), h = 2.6, r = 3.7;
  [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].forEach(([x, z]) => g.add(rod(V(x, 0, z), V(x, h, z), .09, miniFrame)));
  g.add(rod(V(0, r, -d / 2), V(0, r, d / 2), .09, miniFrame));
  [-d / 2, 0, d / 2].forEach(z => g.add(rod(V(-w / 2, h, z), V(0, r, z), .07, miniFrame), rod(V(w / 2, h, z), V(0, r, z), .07, miniFrame)));
  g.add(quad([V(-w / 2, h, -d / 2), V(-w / 2, h, d / 2), V(0, r, d / 2), V(0, r, -d / 2)], miniFilm), quad([V(w / 2, h, d / 2), V(w / 2, h, -d / 2), V(0, r, -d / 2), V(0, r, d / 2)], miniFilm));
  g.add(quad([V(-w / 2, 0, -d / 2), V(-w / 2, 0, d / 2), V(-w / 2, h, d / 2), V(-w / 2, h, -d / 2)], miniNet), quad([V(w / 2, 0, d / 2), V(w / 2, 0, -d / 2), V(w / 2, h, -d / 2), V(w / 2, h, d / 2)], miniNet));
  g.add(quad([V(w / 2, 0, -d / 2), V(-w / 2, 0, -d / 2), V(-w / 2, h, -d / 2), V(w / 2, h, -d / 2)], miniNet), quad([V(-w / 2, 0, d / 2), V(w / 2, 0, d / 2), V(w / 2, h, d / 2), V(-w / 2, h, d / 2)], miniNet));
  for (let k = 0; k < 2; k++) { const bed = new THREE.Mesh(new THREE.BoxGeometry(w * .3, .5, d * .85), leafMats[k]); bed.position.set((k ? 1 : -1) * w * .22, .3, 0); g.add(bed); }
  return g;
}
const stairMat = MT('#d9cfbe', rep(T.plaster(), 1, 1));
// stair room (chilekotha) with the black overhead tank on top
const stair = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.8, 3.6), MT('#d9cfbe', rep(T.plaster(), 1, 1))); stair.position.set(-6.5, 1.4, -8); stair.castShadow = true; city.add(stair);
const sdoor = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2, 0.05), MT('#8f6a48', rep(T.wood(), .5, 1))); sdoor.position.set(-6.5, 1, -6.18); city.add(sdoor);
const roofTank = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.6, 20), M('#1d1f21', { roughness: 0.35, envMapIntensity: 1 })); roofTank.position.set(-6.5, 3.6, -8); roofTank.castShadow = true; city.add(roofTank);
city.add(rod(V(-6.5, 2.8, -6.4), V(-4.2, 0.6, 3.5), 0.03, M('#e6e6e6')));
// clothes line and a few potted plants by the parapet
city.add(rod(V(5, 1.6, -10.5), V(5, 1.6, -4), 0.01, M('#dddddd')));
for (let i = 0; i < 7; i++) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(.28, .22, .45, 18), M('#a8532f')); pot.position.set(8.05, .22, -9 + i * 1.6); city.add(pot); const lf = foliage(.42, crownMats[i % 3], rand2, { n: 22, card: .9, core: coreMats[i % 3] }); lf.position.set(8.05, .78, -9 + i * 1.6); city.add(lf); }
// neighbouring Dhaka buildings
const palette = [['#d9cbb2', '#3b4650'], ['#e3d9c8', '#2f3a44'], ['#c7b9a6', '#35424c'], ['#e6c9a8', '#3a3f45'], ['#b9c4c9', '#2c3640'], ['#e8e0d0', '#45515a']];
// planned plots (v25): rows of buildings along a street grid, like a planned Dhaka residential sector. Roads along x
// every 58 m (8 m wide, 1.5 m footpaths), cross roads every 66 m; three plots per block, two rows back to back.
// Our row neighbours stay below our roof and the near rows low, so no camera view ever ends up inside a building.
const DH = [];
for (let j = -1; j <= 1; j++) for (const ox of [-19, 0, 19]) for (let k = -1; k <= 1; k++) for (const oz of [0, -24]) {
  const x = 66 * j + ox, z = 58 * k + oz;
  if ((x || z) && Math.hypot(x, z) < 80) DH.push([x, z]);
}
for (let i = 0; i < DH.length; i++) {
  const [x, z] = DH[i], r = Math.hypot(x, z);
  const w = (x % 66 === 0 ? 13 : 12) + rand() * 3.5, d = 14 + rand() * 6;
  const top = z === 0 && Math.abs(x) < 30 ? -8 + rand() * 6 : r < 36 ? -10 + rand() * 12 : -14 + rand() * 22;
  const [b, wn] = palette[i % palette.length];
  const bl = building(w, top + ROOF_DROP + 2, d, x, top, z, b, wn, true); city.add(bl);
  if (rand() < .45) { const sr = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.6, 3.2), stairMat); sr.position.set(x + Math.min(w * .28, w / 2 - 2), top + 1.3, z - Math.min(d * .28, d / 2 - 2)); sr.castShadow = true; city.add(sr); }
  const rf = new THREE.Mesh(new THREE.BoxGeometry(w - .1, .06, d - .1), rand() < .4 ? tileRoofMat : concRoofMat); rf.position.set(x, top + .03, z); city.add(rf);
  parapet(city, x, z, w, d, top, 1.2, .25);
  if (i % 2 === 0 && r < 50) { const mg = miniGH(Math.min(5, w * .5), Math.min(7, d * .6)); mg.position.set(x - w * .12, top + .06, z + d * .08); mg.rotation.y = (i % 2) * Math.PI / 2; city.add(mg); }
  if (rand() < 0.6) { const tk = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 1.3, 18), M(rand() < .5 ? '#1d1f21' : '#2f6aa8', { roughness: .4 })); tk.position.set(x - w / 2 + 1.3, top + .65, z - d / 2 + 1.3); city.add(tk); }   // corner opposite the stair room, clear of the net house
}
// the street grid at ground level (28 m below our roof): asphalt, kerbs, concrete-tile footpaths, zebra crossings, lamps
streetNet(city, [-41, 17, 75].map(z => ({ z, a: 4, pn: 1.5, pp: 1.5, x0: -110, x1: 110, mark: z === 17 })),
  [-33, 33].map(x => ({ x, a: 4, pn: 1.5, pp: 1.5, z0: -110, z1: 110, zebra: true })),
  { y0: -ROOF_DROP, road: MT('#cfc9be', T.asphalt(), { roughness: .92 }), pave: MT('#d6cdbd', T.pavers(), { tri: 1.8 }), kerb: MT('#cdc6b8', T.concrete(), { tri: 1 }),
    lamps: [[-20, 17 - 4.4, 0, 1], [20, 17 + 4.4, 0, -1], [-20, -41 + 4.4, 0, -1], [20, -41 - 4.4, 0, 1], [-33 + 4.4, -10, -1, 0], [33 - 4.4, 40, 1, 0]] });
{ // sunshades and AC units as two instanced meshes
  const dm = new THREE.Object3D();
  const sun = new THREE.InstancedMesh(new THREE.BoxGeometry(1, .07, 1), MT('#ffffff', rep(T.concrete(), 1, .2), { roughness: .9 }), chhajja.length);
  chhajja.forEach(([x, y, z, sx, sz, c], i) => { dm.position.set(x, y, z); dm.scale.set(sx, 1, sz); dm.updateMatrix(); sun.setMatrixAt(i, dm.matrix); sun.setColorAt(i, c); });
  sun.castShadow = true; sun.receiveShadow = true; city.add(sun);
  const acTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d');
    g.fillStyle = '#e4e6e3'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#8a8f8f'; g.lineWidth = 2; g.beginPath(); g.arc(24, 32, 19, 0, 6.3); g.stroke();
    for (let r = 4; r < 19; r += 4) { g.beginPath(); g.arc(24, 32, r, 0, 6.3); g.stroke(); } g.fillStyle = '#b9bdbd'; g.fillRect(48, 10, 10, 44);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const ac = new THREE.InstancedMesh(new THREE.BoxGeometry(.8, .55, .3), M('#ffffff', { map: acTex, roughness: .5 }), acUnits.length);
  acUnits.forEach(([x, y, z, side], i) => { dm.position.set(x, y, z); dm.scale.set(1, 1, 1); dm.rotation.y = side ? Math.PI / 2 : 0; dm.updateMatrix(); ac.setMatrixAt(i, dm.matrix); });
  ac.castShadow = true; city.add(ac);
  const plaster = MT('#ffffff', T.plaster());
  const inst = (geo, mat, list, set) => { const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((r, i) => { set(r); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); if (r.col) im.setColorAt(i, r.col); }); im.castShadow = im.receiveShadow = true; city.add(im); return im; };
  dm.rotation.set(0, 0, 0);
  const bandM = inst(new THREE.BoxGeometry(1, 1, 1), plaster, bands, ([x, y, z, sx, sy, sz]) => { dm.position.set(x, y, z); dm.scale.set(sx, sy, sz); });
  bands.forEach((r, i) => bandM.setColorAt(i, r[6]));
  const pilM = inst(new THREE.BoxGeometry(.38, 1, .38), plaster, pillars, ([x, y, z, hh]) => { dm.position.set(x, y, z); dm.scale.set(1, hh, 1); });
  pillars.forEach((r, i) => pilM.setColorAt(i, r[4]));
  // balcony: floor slab, front and side parapets with a coping, as three instanced meshes
  const slabs = [], walls = [];
  balc.forEach(([x, y, z, sx, sz, nx, nz, c]) => {
    slabs.push([x, y, z, sx + .1, .14, sz + .1, c]);
    const fx = x + nx * (sx / 2 - .05), fz = z + nz * (sz / 2 - .05);
    walls.push([nx ? fx : x, y + .56, nz ? fz : z, nx ? .1 : sx - .02, .96, nz ? .1 : sz - .02, c]);
    [-1, 1].forEach(k => walls.push(nx ? [x - nx * .05, y + .56, z + k * (sz / 2 - .05), sx - .12, .94, .1, c] : [x + k * (sx / 2 - .05), y + .56, z - nz * .05, .1, .94, sz - .12, c]));
  });
  const sl = inst(new THREE.BoxGeometry(1, 1, 1), plaster, slabs, ([x, y, z, a, b, c]) => { dm.position.set(x, y, z); dm.scale.set(a, b, c); });
  slabs.forEach((r, i) => sl.setColorAt(i, r[6]));
  const wl = inst(new THREE.BoxGeometry(1, 1, 1), plaster, walls, ([x, y, z, a, b, c]) => { dm.position.set(x, y, z); dm.scale.set(a, b, c); });
  walls.forEach((r, i) => wl.setColorAt(i, r[6]));
}
// grow bags instead of beds on the roof
const bags = new THREE.Group(); gh.add(bags);
cityBags.forEach(b => bags.add(b));
const bagMats = [M('#1e1e1e', { roughness: .7 }), M('#f0efe9', { roughness: .8 })];
[-1.9, 0, 1.9].forEach((x, bi) => { for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.27, 0.5, 18), bagMats[(bi + k) % 2]); b.geometry.translate(0, 0.25, 0); b.position.set(x, 0, -3.6 + k * 1.2); b.castShadow = true; bags.add(b); } });

// ---------- Germany: City / Suburb / Village, back yard or front yard, winter or summer ----------
const germany = new THREE.Group(); scene.add(germany);
const deCity = new THREE.Group(), deSub = new THREE.Group(), deVil = new THREE.Group();
const deFront = new THREE.Group(), deBack = new THREE.Group();
germany.add(deCity, deSub, deVil, deFront, deBack);
const snowMats = [], roofMats = [];
const SNOW = new THREE.Color('#f2f5f7');
// roof UVs are in metres: one rooftile texture tile holds 8 × 8 clay tiles of about 30 × 33 cm
const tileDe = rep(T.rooftile(), 1 / 2.4, 1 / 2.64), snowRf = rep(T.snow(), 1 / 3.5, 1 / 3.5);
// German roof colours: anthracite concrete tiles, dark engobed clay, slate; muted, no orange cast
const ROOF = { anth: '#5b5e63', clay: '#8d4c3c', brown: '#6e4639', slate: '#4c5257' };
function roofMat(c) { const m = MT(c, tileDe, { side: THREE.DoubleSide, roughness: 0.82 }); m.userData.base = m.color.clone(); roofMats.push(m); return m; }
// shared materials for the German houses: zinc gutters and downpipes, window sills
const zincM = M('#9aa1a4', { metalness: .6, roughness: .38, envMapIntensity: 1 }), sillM = M('#e9e5dc');
const glassDe = M('#2c3a44', { roughness: .04, metalness: .75, envMapIntensity: 1.4 }), glassLit = M('#2c3a44', { roughness: .04, metalness: .75, envMapIntensity: 1.4, emissive: '#ffc880', emissiveIntensity: 0 }), frameDe = M('#f4f2ec', { roughness: .5 });
const sockelM = MT('#9e9b95', T.concrete()), boardM = M('#f1eee6', { roughness: .7 }), shutterM = M('#3d4146', { roughness: .6 }), capM = M('#4e5156', { roughness: .6 });
// a casement window seen from outside: glass just proud of the wall, a white frame with a mullion and transom, a sill;
// (x, y) is its centre on a wall whose outward normal is (nx, nz); along = position along that wall
function deWindow(B, wx, wz, nx, nz, y, ww = 1.2, wh = 1.4, shutters = false) {
  const ry = nx ? Math.PI / 2 : 0, at = (o, a = 0) => [wx + nx * o + (nx ? 0 : a), wz + nz * o + (nx ? -a * nx : 0)];
  const P = (o, a, yy, sx, sy, sz, mat) => { const [px, pz] = at(o, a); B.box(mat, sx, sy, sz, px, yy, pz, ry); };
  P(.02, 0, y, ww - .1, wh - .1, .03, (Math.abs(Math.sin(wx * 12.9898 + wz * 78.233 + y * 37.719) * 43758.5453) % 1) > .45 ? glassLit : glassDe);   // some windows are lit in the night view
  [[0, wh / 2 - .04, ww, .08], [0, -wh / 2 + .04, ww, .08]].forEach(([a, dy, sx, sy]) => P(.045, a, y + dy, sx, sy, .07, frameDe));
  [-1, 1].forEach(k => P(.045, k * (ww / 2 - .04), y, .08, wh - .16, .07, frameDe));
  P(.05, 0, y, .06, wh - .16, .06, frameDe); P(.055, 0, y + wh * .22, ww - .16, .05, .06, frameDe);
  P(.09, 0, y - wh / 2 - .04, ww + .16, .06, .18, sillM);
  if (shutters) [-1, 1].forEach(k => P(.03, k * (ww / 2 + .3), y, .54, wh, .04, shutterM));
}
// pitched roof on a box of w × d with eaves at height h, ridge along x; oL/oR: overhang at the left and right gable
// (0 where terraced houses meet, so their roofs never overlap in one plane); o: overhang at the eaves
function pitchedRoof(g, B, w, d, h, rh, roofC, wm, oL, oR, o = .5) {
  const rm = roofMat(roofC), x0 = -w / 2 - oL, x1 = w / 2 + oR;
  g.add(quadM([V(x0, h - .2, d / 2 + o), V(x1, h - .2, d / 2 + o), V(x1, h + rh, 0), V(x0, h + rh, 0)], rm));
  g.add(quadM([V(x1, h - .2, -d / 2 - o), V(x0, h - .2, -d / 2 - o), V(x0, h + rh, 0), V(x1, h + rh, 0)], rm));
  // gable walls, ridge tiles, fascia boards under the eaves and verge boards along the gables
  g.add(quad([V(-w / 2, h, -d / 2), V(-w / 2, h, d / 2), V(-w / 2, h + rh, 0)], wm), quad([V(w / 2, h, d / 2), V(w / 2, h, -d / 2), V(w / 2, h + rh, 0)], wm));   // wound so both face outwards
  const ridge = rod(V(x0 - .02, h + rh + .02, 0), V(x1 + .02, h + rh + .02, 0), .11, rm); ridge.quaternion.setFromUnitVectors(up, V(1, 0, 0)); ridge.position.set(x0 - .02, h + rh + .02, 0); g.add(ridge);
  [1, -1].forEach(sd => B.box(boardM, x1 - x0, .2, .04, (x0 + x1) / 2, h - .28, sd * (d / 2 + o + .015)));
  [[x0, oL], [x1, oR]].forEach(([xe, ov]) => { if (ov > 0) [1, -1].forEach(sd => g.add(beam(V(xe + Math.sign(xe) * .03, h - .26, sd * (d / 2 + o + .02)), V(xe + Math.sign(xe) * .03, h + rh + .06, 0), .06, .26, boardM))); });
  // soffit: the underside of the overhang, so the roof reads as a thick plane and not a sheet
  [1, -1].forEach(sd => g.add(quad(sd > 0 ? [V(x1, h - .3, d / 2 + o), V(x0, h - .3, d / 2 + o), V(x0, h - .3, d / 2 + .01), V(x1, h - .3, d / 2 + .01)] : [V(x0, h - .3, -d / 2 - o), V(x1, h - .3, -d / 2 - o), V(x1, h - .3, -d / 2 - .01), V(x0, h - .3, -d / 2 - .01)], boardM)));
  return rm;
}
// house with a pitched roof: w along x, d along z, eaves height h, ridge along x, front (door) facing +z
function deHouse(w, d, h, wall, roofC, opts = {}) {
  const g = new THREE.Group(), B = batcher();
  const wm = opts.wood ? MT(wall, T.wood(), { tri: 1.2 }) : MT(wall, T.plaster());
  if (opts.wood) wm.color.lerp(new THREE.Color('#ffffff'), 0.3);
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wm); body.position.y = h / 2; body.castShadow = body.receiveShadow = true; g.add(body);
  const rh = opts.roofH || d * 0.45, oL = opts.oL ?? .5, oR = opts.oR ?? .5, small = h < 3 || opts.barn;
  pitchedRoof(g, B, w, d, h, rh, roofC, wm, oL, oR);
  // plinth (Sockel) in darker render, a little proud of the wall
  if (!opts.wood) { const so = new THREE.Mesh(new THREE.BoxGeometry(w + .08, .4, d + .08), sockelM); so.position.y = .2; so.receiveShadow = true; g.add(so); }
  // windows on every wall that is not shared with a neighbour; none on the front where the door is
  const floors = opts.floors ?? Math.max(1, Math.floor((h - .3) / 2.6)), sh = false, dx = opts.doorX || 0;
  if (!small) for (let f = 0; f < floors; f++) {
    const y = 1.55 + f * 2.65;
    for (let x = -w / 2 + 1.4; x <= w / 2 - 1.2; x += 2.4) {
      if (!(f === 0 && Math.abs(x - dx) < 1.3)) deWindow(B, x, d / 2, 0, 1, y, 1.2, 1.4, sh);
      deWindow(B, x, -d / 2, 0, -1, y, 1.2, 1.4, sh);
    }
    [[-1, oL], [1, oR]].forEach(([sx, ov]) => { if (ov > 0) for (let z = -d / 2 + 2; z <= d / 2 - 1.8; z += 3) deWindow(B, sx * w / 2, z, sx, 0, y, 1.1, 1.3, sh); });
  }
  // small window in each free gable
  if (!small && rh > 2.6) [[-1, oL], [1, oR]].forEach(([sx, ov]) => { if (ov > 0) deWindow(B, sx * w / 2, 0, sx, 0, h + rh * .38, .8, .9, false); });
  // zinc gutters along both eaves and a downpipe on each side
  [1, -1].forEach(sd => {
    const ze = sd * (d / 2 + .5 + .1), yg = h - .3;
    g.add(rod(V(-w / 2 - oL + .02, yg, ze), V(w / 2 + oR - .02, yg, ze), .075, zincM));
    const xp = sd * (w / 2 - .3);
    g.add(rod(V(xp, yg, ze), V(xp, h - .75, sd * (d / 2 + .1)), .05, zincM), rod(V(xp, h - .75, sd * (d / 2 + .1)), V(xp, 0, sd * (d / 2 + .1)), .05, zincM));
  });
  // front door with frame, a step and a small canopy
  const doorY = small ? 0 : .3, doorH = small ? 1.9 : 2.15;
  if (!opts.barn) B.box(M(opts.doorC || '#3f4246'), small ? .9 : 1.05, doorH, .08, dx, doorY + doorH / 2, d / 2 + .04);
  if (!small) {
    B.box(frameDe, 1.25, .09, .1, dx, doorY + doorH + .045, d / 2 + .05);
    [-1, 1].forEach(k => B.box(frameDe, .09, doorH, .1, dx + k * .58, doorY + doorH / 2, d / 2 + .05));
    B.box(sockelM, 1.7, .3, .7, dx, .15, d / 2 + .39);
    B.box(capM, 1.8, .07, 1, dx, doorY + doorH + .45, d / 2 + .5, 0, .08);
  }
  // half-timbered frame (Fachwerk): posts, rails and braces, just proud of the wall
  // posts flank every window and the door, rails run under the sills and over the lintels, braces sit in the corner bays
  if (opts.timber) {
    const tm = M('#3a2b22', { roughness: .85 }), zf = d / 2 + .03, xs = [];
    for (let x = -w / 2 + 1.4; x <= w / 2 - 1.2; x += 2.4) xs.push(x);
    // the opening of the door (frame and step included) stays clear of timber below the first-floor rail
    const dL = dx - .75, dR = dx + .75, dTop = 2.75, ys = [];
    for (let f = 0; f < floors; f++) ys.push(1.55 + f * 2.65);
    const cols = [-w / 2 + .09, w / 2 - .09, dL - .08, dR + .08];
    xs.forEach(x => { if (Math.abs(x - dx) >= 1.3) cols.push(x - .72, x + .72); });
    const posts = [...new Set(cols.map(x => +x.toFixed(2)))].sort((p, q) => p - q).filter((x, i, A) => i === 0 || x - A[i - 1] > .2);
    posts.forEach(x => { const y0 = x > dL - .2 && x < dR + .2 ? dTop : .45; B.box(tm, .16, h - .12 - y0, .05, x, (y0 + h - .12) / 2, zf); });
    const rail = (y, xa = -w / 2, xb = w / 2) => B.box(tm, xb - xa, .15, .05, (xa + xb) / 2, y, zf);
    const railCut = y => { if (y > dTop) return rail(y); rail(y, -w / 2, dL - .16); rail(y, dR + .16, w / 2); };
    railCut(.5); rail(h - .12); ys.forEach(y => { railCut(y - .86); if (y + .84 < h - .3) rail(y + .84); });
    // a brace in each wall panel between two windows, leaning alternately
    if (ys.length > 1) xs.slice(1).forEach((x, i) => {
      const xa = xs[i] + .72 + .08, xb = x - .72 - .08, y0 = ys[1] - .86 + .075, y1 = Math.min(ys[1] + .84, h - .12) - .075;
      if (xb - xa < .4 || (dx > xa - 1 && dx < xb + 1 && ys[1] - .86 < dTop)) return;
      const k = i % 2 ? 1 : -1; B.box(tm, Math.hypot(xb - xa, y1 - y0), .11, .04, (xa + xb) / 2, (y0 + y1) / 2, zf + .002, 0, 0, k * Math.atan2(y1 - y0, xb - xa));
    });
  }
  // barn: a big double door of vertical boards under a lintel beam
  if (opts.barn) {
    const bm = M('#5a4a3c', { roughness: .88 }), jm = M('#46392e'), lm = M('#342a22'), dw = 3.4, dh = 3.6;
    B.box(bm, dw, dh, .08, 0, dh / 2, d / 2 + .04);
    for (let x = -dw / 2 + .15; x < dw / 2; x += .3) B.box(jm, .03, dh - .1, .02, x, dh / 2, d / 2 + .095);
    B.box(lm, dw + .5, .22, .14, 0, dh + .11, d / 2 + .07);
    [-1, 1].forEach(k => B.box(lm, dw / 2 - .1, .12, .03, k * dw / 4, dh * .5, d / 2 + .095, 0, 0, k * .9));
  }
  if (opts.chimney) {
    const cx = w * .25, cz = -d * .15, top = h + rh * (1 - Math.abs(cz) / (d / 2)) + .9;
    B.box(M('#6f6058'), .7, top - h, .7, cx, (top + h) / 2, cz); B.box(capM, .86, .08, .86, cx, top + .04, cz);
  }
  B.flush(g);
  return g;
}
// German apartment house (Mehrfamilienhaus): rendered storeys, ground floor plinth, cornice and a pitched roof
function deBlock(w, h, d, x, z, wall, roofC) {
  const g = new THREE.Group(), B = batcher(), fy = Math.max(1, Math.round(h / 3.1));
  const mw = nightWin(MT(wall, rep(T.facadeDe(), Math.max(1, Math.round(w / 3.2)), fy))), md = nightWin(MT(wall, rep(T.facadeDe(), Math.max(1, Math.round(d / 3.2)), fy)));
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [md, md, topMat, topMat, mw, mw]); body.position.y = h / 2; body.castShadow = body.receiveShadow = true; g.add(body);
  B.box(sockelM, w + .1, .9, d + .1, 0, .45, 0);
  B.box(boardM, w + .3, .3, d + .3, 0, h - .1, 0);
  const wm = MT(wall, T.plaster());
  pitchedRoof(g, B, w, d, h + .05, d * .38, roofC, wm, .35, .35, .45);
  B.flush(g);
  g.position.set(x, 0, z); return g;
}
const leafDe = [LM('#5f9440'), LM('#70a548'), LM('#4d8238')], coniferM = MT('#4d7a55', rep(T.grass(), 3, 2)), trunkM = MT('#a08468', rep(T.wood(), 1, .3));
const crowns = [], bareBranches = [];
function decid(x, z, s = 1) {
  const g = new THREE.Group();
  g.add(rod(V(0, 0, 0), V(0, 2.4 * s, 0), 0.16 * s, trunkM));
  const br = new THREE.Group();
  for (let k = 0; k < 5; k++) { const a = k * 1.25; br.add(rod(V(0, 2 * s, 0), V(Math.cos(a) * 1.4 * s, 3.8 * s, Math.sin(a) * 1.4 * s), 0.06 * s, trunkM)); }
  g.add(br); bareBranches.push(br);
  const cr = leafCrown(1.8 * s, null, rand2, crowns.length); cr.position.y = 3.7 * s; g.add(cr); crowns.push(cr);
  g.position.set(x, 0, z); return g;
}
function conifer(x, z, s = 1) {
  const g = new THREE.Group();
  g.add(rod(V(0, 0, 0), V(0, 1, 0), 0.15 * s, trunkM));
  [0, 1, 2].forEach(k => { const c = new THREE.Mesh(new THREE.ConeGeometry((1.6 - k * .4) * s, 2.2 * s, 16), coniferM); c.position.y = (1.6 + k * 1.2) * s; c.castShadow = true; g.add(c);
    const sn = new THREE.Mesh(new THREE.ConeGeometry((1.2 - k * .3) * s, .7 * s, 16), M('#f4f7f9')); sn.position.y = (2.35 + k * 1.2) * s; g.add(sn); snowMats.push(sn); });
  g.position.set(x, 0, z); return g;
}
function hedge(x1, z1, x2, z2, h = 1.6) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  const m = new THREE.Mesh(new THREE.BoxGeometry(len, h, .9), MT('#66895a', rep(T.grass(), Math.max(1, Math.round(len / 2)), 1))); m.position.set((x1 + x2) / 2, h / 2, (z1 + z2) / 2); m.rotation.y = -Math.atan2(z2 - z1, x2 - x1); m.castShadow = true; return m;
}
function fence(x1, z1, x2, z2, h = 1.0, c = '#b28a5a', step = .5) { // slatted wooden fence
  const g = new THREE.Group(), fm = MT(c, rep(T.wood(), 1 / 6, .5)), len = Math.hypot(x2 - x1, z2 - z1), n = Math.floor(len / step);
  fm.color.lerp(new THREE.Color('#ffffff'), 0.25);
  for (let i = 0; i <= n; i++) { const t = i / n; const s = new THREE.Mesh(new THREE.BoxGeometry(.12, h, .05), fm); s.position.set(x1 + (x2 - x1) * t, h / 2, z1 + (z2 - z1) * t); s.rotation.y = -Math.atan2(z2 - z1, x2 - x1); g.add(s); }
  g.add(rod(V(x1, h * .7, z1), V(x2, h * .7, z2), .04, fm), rod(V(x1, h * .3, z1), V(x2, h * .3, z2), .04, fm));
  return g;
}
// --- City: row of terraced houses (Reihenhäuser) + apartment blocks behind, narrow plots with fences
for (let i = -3; i <= 3; i++) {
  const c = ['#e8e4dc', '#d4d1c9', '#e6dfd0', '#ccd0c6', '#ece8e0', '#d6d2c9', '#e1dbce'][i + 3];
  const h = deHouse(6, 9, 6.5, c, i % 2 ? ROOF.anth : ROOF.clay, { doorX: 1.6, chimney: i % 3 === 0, oL: i === -3 ? 0.5 : 0, oR: i === 3 ? 0.5 : 0 });
  h.position.set(i * 6, 0, -16); deCity.add(h);
}
// plot fences between the terraced houses; the two around the greenhouse plot jog outwards so they clear the greenhouse and its base
for (let i = -3; i <= 4; i++) {
  const x = i * 6 - 3;
  if (Math.abs(x) !== 3) { deCity.add(fence(x, -11.5, x, 8.3, 1.6, '#6d7380', .35)); continue; }
  const xo = Math.sign(x) * 5.4;
  deCity.add(fence(x, -11.5, x, -9.3, 1.6, '#6d7380', .35), fence(x, -9.3, xo, -9.3, 1.6, '#6d7380', .35), fence(xo, -9.3, xo, 8.3, 1.6, '#6d7380', .35));
}
// apartment blocks on the far side of the back street (B, z -27), beyond the cross streets (x ±27) and across the front street (A, z 14)
[[-12, -40, 15.5], [12, -40, 18.6], [-42, -40, 15.5], [42, -40, 12.4], [-44, -12, 12.4], [44, -12, 15.5], [-12, 36, 15.5], [12, 36, 12.4], [-42, 36, 18.6], [42, 36, 15.5]].forEach(([x, z, h], k) => { deCity.add(deBlock(14, h, 10, x, z, ['#e4e0d8', '#cfccc4', '#e9e3d6'][k % 3], [ROOF.clay, ROOF.anth, ROOF.slate][k % 3])); });
[[-12, 3], [12, 5], [-18, -4], [18, -6]].forEach(([x, z]) => deCity.add(decid(x, z, .8)));
// --- Suburb: detached family house, garage, hedges, neighbours
const fam = deHouse(11, 9, 5.6, '#ece8e0', ROOF.anth, { doorX: -2, chimney: true, roofH: 4.2 }); fam.position.set(0, 0, -16); deSub.add(fam);
const garage = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 7), MT('#d5d2cb', rep(T.plaster(), 2, 1))); garage.position.set(9, 1.5, -15); garage.castShadow = true; deSub.add(garage);
// garage: sectional door with panel joints, a sheet-metal roof edge (Attika) and a downpipe
{ const GBt = batcher(), gz = -15 + 3.5, doorM = M('#e9e6df', { roughness: .45, metalness: .2 }), jointM = M('#b9b6ae');
  GBt.box(doorM, 2.5, 2.1, .06, 9, 1.05, gz + .03);
  for (let y = .52; y < 2.1; y += .52) GBt.box(jointM, 2.5, .025, .02, 9, y, gz + .07);
  GBt.box(frameDe, 2.7, .1, .08, 9, 2.15, gz + .04); [-1, 1].forEach(k => GBt.box(frameDe, .1, 2.15, .08, 9 + k * 1.3, 1.075, gz + .04));
  GBt.box(capM, 4.16, .14, 7.16, 9, 3.06, -15);
  GBt.flush(deSub);
  deSub.add(rod(V(10.9, 2.95, gz + .08), V(10.9, 0, gz + .08), .045, zincM)); }
deSub.add(hedge(-10, -12, -10, 8), hedge(12.5, -21, 12.5, 8));
// neighbours: two beside us, a row across the back street and a row across the front street, each plot with a hedge and a path
[[-29.5, -21, -29.5, 8], [29.5, -21, 29.5, 8], [-29.5, 8, -20.6, 8], [-19.4, 8, -10.5, 8], [12.5, 8, 19.4, 8], [20.6, 8, 29.5, 8]].forEach(([a, b, c, d]) => deSub.add(hedge(a, b, c, d, 1.2)));
[[-20, -16, '#e6e2da', ROOF.slate], [20, -16, '#e9e2d3', ROOF.clay], [-20, -40, '#dcd8cf', ROOF.brown], [0, -40, '#efebe3', ROOF.anth], [20, -40, '#e4e0d6', ROOF.clay], [-20, 32, '#e9e5dc', ROOF.anth], [0, 32, '#dedad1', ROOF.slate], [20, 32, '#ece6da', ROOF.brown]].forEach(([x, z, w, r]) => { const h = deHouse(10, 9, 5.4, w, r, { roofH: 4 }); h.position.set(x, 0, z); h.rotation.y = z > 20 ? Math.PI : 0; deSub.add(h); });
[[-8.2, 5], [6, -6], [-16, 2], [16, 4], [-24, -4], [24, -6]].forEach(([x, z], k) => deSub.add(k % 3 === 2 ? conifer(x, z) : decid(x, z)));
// --- Village: half-timbered farmhouse, barn, orchard, fields, church tower
const farm = deHouse(12, 9, 5.4, '#f1ede4', ROOF.clay, { doorX: 2, timber: true, roofH: 5, floors: 2 }); farm.position.set(-2, 0, -17); deVil.add(farm);
const barn = deHouse(10, 12, 6, '#6e5c4b', ROOF.brown, { roofH: 5.5, doorC: '#3f3329', wood: true, barn: true }); barn.rotation.y = Math.PI / 2; barn.position.set(-18, 0, -8); deVil.add(barn);
const fieldCols = ['#857a5f', '#aea06c', '#6b8150', '#978a6c'];
const fieldN = rep(T.tin(), 5 / 3, 1);
for (let i = 0; i < 8; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(14, 40), M(fieldCols[i % 4], { normalMap: fieldN.normalMap, normalScale: new THREE.Vector2(.4, .4) })); f.rotation.x = -Math.PI / 2; f.position.set(34 + (i % 4) * 14.2, 0.02, -30 + Math.floor(i / 4) * 70); f.userData.field = true; f.userData.base = fieldCols[i % 4]; deVil.add(f); snowMats.push(f); }
const church = new THREE.Group();
const ct = new THREE.Mesh(new THREE.BoxGeometry(3, 12, 3), MT('#efe9dc', rep(T.plaster(), 1, 4))); ct.position.y = 6; church.add(ct);
const cs = new THREE.Mesh(new THREE.ConeGeometry(2.3, 6, 4), roofMat('#4a5752')); cs.position.y = 15; cs.rotation.y = Math.PI / 4; church.add(cs);
const nave = deHouse(6, 12, 6, '#ebe6da', ROOF.slate, { roofH: 4, floors: 1 }); nave.rotation.y = Math.PI / 2; nave.position.set(0, 0, 8); church.add(nave);
church.position.set(-48, 0, -48); deVil.add(church);
for (let i = 0; i < 8; i++) deVil.add(decid(9 + (i % 4) * 4, -6 + Math.floor(i / 4) * 5, .7));
[[-12, 6], [-20, 5], [19, 21], [-38, -20], [2, -33]].forEach(([x, z], k) => deVil.add(k % 2 ? conifer(x, z, 1.2) : decid(x, z, 1.1)));
// two village houses across the village street
[[-14, -38, '#ece6d8', ROOF.clay, true], [10, -38, '#e6e0d2', ROOF.brown, false]].forEach(([x, z, w, r, tb]) => { const h = deHouse(10, 9, 5.2, w, r, { roofH: 4.4, timber: tb, floors: 2 }); h.position.set(x, 0, z); deVil.add(h); });
deVil.add(fence(-10, -11, -10, 8.3, .9, '#767b85', .7), fence(10, -11, 10, -8, .9, '#767b85', .7));
// --- Front yard (Vorgarten): street, pavement, low fence with gate, letterbox, parked car
const mb = new THREE.Mesh(new THREE.BoxGeometry(.45, .55, .35), M('#3d4045', { metalness: .4, roughness: .4 })); mb.position.set(1.7, 1.1, 8.4); deFront.add(mb, rod(V(1.7, 0, 8.4), V(1.7, .85, 8.4), .04, M('#555')));
const car = new THREE.Group();
const cb = new THREE.Mesh(new THREE.BoxGeometry(4.2, .9, 1.8), new THREE.MeshPhysicalMaterial({ color: '#5d636b', roughness: .3, metalness: .6, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.4 })); cb.position.y = .75; car.add(cb);
const cc = new THREE.Mesh(new THREE.BoxGeometry(2.2, .7, 1.6), M('#3a4a58', { roughness: .05, metalness: .9, envMapIntensity: 1.8 })); cc.position.set(-.2, 1.5, 0); car.add(cc);
[[-1.3, .9], [1.3, .9], [-1.3, -.9], [1.3, -.9]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .25, 12), M('#1b1b1b')); w.rotation.x = Math.PI / 2; w.position.set(x, .35, z); car.add(w); });
car.position.set(-10, 0, 12.4); car.castShadow = true; deFront.add(car);
const lamp = new THREE.Group(); lamp.add(rod(V(0, 0, 0), V(0, 4.5, 0), .07, M('#3b3f44'))); const lh = new THREE.Mesh(new THREE.BoxGeometry(.5, .25, .5), M('#f3e9c6', { emissive: '#3b3420' })); lh.position.y = 4.6; lamp.add(lh); 
// --- Back yard (Hinterhof / Garten): terrace, rotary washing line, shed, compost, rear fence
const terr = new THREE.Mesh(new THREE.BoxGeometry(8, .14, 3.2), MT('#bcb9b2', rep(T.concrete(), 4, 2))); terr.position.set(0, .07, -9.82); terr.receiveShadow = true; deBack.add(terr); snowMats.push(terr);
const shed = deHouse(3, 2.2, 2.2, '#6a5b4c', ROOF.anth, { roofH: .9, wood: true }); shed.rotation.y = -Math.PI / 2; shed.position.set(-7.2, 0, -3);   // fits between the plot fences in the city deBack.add(shed);
const spin = new THREE.Group(); spin.add(rod(V(0, 0, 0), V(0, 1.9, 0), .04, M('#cfd3d6')));
for (let k = 0; k < 4; k++) spin.add(rod(V(0, 1.8, 0), V(Math.cos(k * Math.PI / 2) * 1.3, 1.95, Math.sin(k * Math.PI / 2) * 1.3), .02, M('#cfd3d6')));
spin.position.set(-7.3, 0, 1.9); deBack.add(spin);
const comp = new THREE.Mesh(new THREE.BoxGeometry(1.2, .9, 1.2), M('#5d5042', { roughness: .9 })); comp.position.set(-7.5, .45, -6); deBack.add(comp);
// ---------- planned streets for each German area and yard (v25) ----------
// every plot reaches a street: the front yard faces street A (z 14); with the back garden, the house faces street B
// (z -27) and a footpath (Wohnweg) runs behind the gardens; cross streets join A and B into a block
const deNet = {};
const GATE = (x0, x1, h, c) => [fence(x0, 8.4, -1.2, 8.4, h, c, .3), fence(1.2, 8.4, x1, 8.4, h, c, .3)];
[['city', 21, 27, 3, 2.2], ['sub', 12.5, 36, 3, 2.2], ['vil', 10, 0, 2.6, 2]].forEach(([area, fx, cx, a, pw]) => ['front', 'back'].forEach(yard => {
  const g = new THREE.Group(), B = batcher(), front = yard === 'front', vil = area === 'vil';
  const xs = [], zs = [], lamps = [];
  const fxL = area === 'city' ? -21 : -10;
  if (front) xs.push({ z: 14, a, pn: pw, pp: vil ? 0 : 2.2, x0: -80, x1: vil ? 25.5 : 80, mark: area === 'city' });
  xs.push({ z: -27, a, pn: vil ? 0 : 2, pp: vil ? 1.8 : 2, x0: -80, x1: vil ? 25.5 : 80, mark: area === 'city' });
  if (vil) {
    zs.push({ x: -32, a: 2.6, pn: 0, pp: 0, z0: -80, z1: 60 }, { x: 24, a: 1.5, pn: 0, pp: 0, z0: -60, z1: 60, mat: gravelM });
  } else [-cx, cx].forEach(x => zs.push({ x, a: 3, pn: 2, pp: 2, z0: -80, z1: 60, zebra: true }));
  // street lamps on the pavements, arms over the road, kept out of the main views of the garden
  if (front) lamps.push([-8, 14 - a - .45, 0, 1], [-46, 14 - a - .45, 0, 1]);
  lamps.push([-15, -27 + a + .45, 0, -1], [15, -27 + a + .45, 0, -1]);
  if (!vil) [-cx, cx].forEach(x => lamps.push([x - Math.sign(x) * 3.45, -10, Math.sign(x), 0], [x - Math.sign(x) * 3.45, 34, Math.sign(x), 0]));
  streetNet(g, xs, zs, { B, lamps });
  if (front) g.add(...GATE(fxL, area === 'sub' ? 6.9 : fx, .9, '#55585d'));
  else {
    g.add(...GATE(fxL, fx, 1.7, '#6d7380'));
    // footpath behind the gardens (Wohnweg), or a gravel field path in the village, from cross street to cross street
    if (vil) pave(B, gravelM, -29.4, 9.4, 22.5, 11.6, .1);
    else pave(B, paveM, -cx + 5, 8.7, cx - 5, 10.9, .12);
  }
  if (area === 'sub') {
    if (front) pave(B, driveM, 7.2, -11.4, 10.8, 8.8, .1);                                // driveway from the garage to the street
    else { pave(B, driveM, 5.6, -22, 6.9, -9.4, .1); pave(B, driveM, 4.02, -10.6, 5.6, -9.4, .1); }   // side path from the street to the terrace
    if (front) g.add(fence(11.1, 8.4, 12.5, 8.4, .9, '#55585d', .3));
    // neighbours' garden paths to the pavement or the footpath, and to the street behind / in front
    [-20, 20].forEach(x => pave(B, driveM, x - .6, -11.5, x + .6, 8.8, .1));
    [-20, 0, 20].forEach(x => pave(B, driveM, x - .6, -35.5, x + .6, -32, .1));
    if (front) [-20, 0, 20].forEach(x => pave(B, driveM, x - .6, 19.2, x + .6, 27.5, .1));
  }
  if (vil) {
    // cobbled farmyard between the farmhouse and the barn, open to the village street; a path to the church; paths to the houses
    pave(B, driveM, -24, -22.6, -10.3, -13.3, .1); pave(B, driveM, -11.9, -13.3, -10.3, -3.3, .1);
    pave(B, gravelM, -48.7, -36.9, -47.3, -29.6, .1);
    [-14, 10].forEach(x => pave(B, gravelM, x - .6, -33.5, x + .6, -29.6, .1));
  }
  B.flush(g, false);
  g.visible = false; germany.add(g); deNet[area + '-' + yard] = g;
}));
// flower bed (summer) and snowman (winter)
const flowers = new THREE.Group();
const flowerCols = ['#d65a72', '#e6c35c', '#9a74c8', '#f4f1ea', '#df8a55'];
{ const FB = batcher(), stemM = M('#4f7a34', { roughness: .8 });
  for (let i = 0; i < 40; i++) {
    const x = -8 + (i % 20) * .8, z = i < 20 ? 7.6 : -7.3; if (Math.abs(x) < 1 || x > 6.6) continue;   // leave the garden path and the suburb driveway free
    const f = new THREE.Mesh(new THREE.SphereGeometry(.13, 10, 8), M(flowerCols[i % 5])); f.position.set(x, .35, z); flowers.add(f);
    FB.box(stemM, .025, .28, .025, x, .12, z);
  }
  FB.flush(flowers); }
germany.add(flowers);
const snowman = new THREE.Group();
[[.6, .6], [.42, 1.45], [.3, 2.05]].forEach(([r, y]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), MT('#ffffff', rep(T.snow(), 2, 1))); s.position.y = y; snowman.add(s); });
const nose = new THREE.Mesh(new THREE.ConeGeometry(.06, .35, 8), M('#e8782a')); nose.rotation.x = Math.PI / 2; nose.position.set(0, 2.05, .4); snowman.add(nose);
snowman.position.set(-6.4, 0, 6.2); germany.add(snowman);
// snow on the greenhouse roof (winter)
const snowRoofMat = new THREE.MeshStandardMaterial({ color: '#f6f9fb', roughness: .9, transparent: true, opacity: .85, side: THREE.DoubleSide });
const snowRoof = new THREE.Group();
snowRoof.add(quad([V(-W - .1, SIDE + .02, -L - .1), V(-W - .1, SIDE + .02, L + .1), V(-1.2, RIDGE - .3, L + .1), V(-1.2, RIDGE - .3, -L - .1)], snowRoofMat));
snowRoof.add(quad([V(W + .1, SIDE + .02, L + .1), V(W + .1, SIDE + .02, -L - .1), V(1.2, RIDGE - .3, -L - .1), V(1.2, RIDGE - .3, L + .1)], snowRoofMat));
gh.add(snowRoof);
// falling snow
const SNOW_N = 900, snowGeo = new THREE.BufferGeometry(), snowPos = new Float32Array(SNOW_N * 3);
for (let i = 0; i < SNOW_N; i++) { snowPos[i * 3] = (rand() - .5) * 60; snowPos[i * 3 + 1] = rand() * 25; snowPos[i * 3 + 2] = (rand() - .5) * 60; }
snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const snowFall = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: '#ffffff', size: .12, transparent: true, opacity: .9 }));
scene.add(snowFall);
let deArea = 'sub', deYard = 'back', deSeason = 'summer';

// north arrow on the ground
const arrowMat = new THREE.MeshBasicMaterial({ color: '#f2c36b', transparent: true, opacity: 0 });
const arrowShape = new THREE.Shape(); arrowShape.moveTo(0, 1.4); arrowShape.lineTo(0.6, -0.4); arrowShape.lineTo(0, 0); arrowShape.lineTo(-0.6, -0.4); arrowShape.closePath();
const arrow = new THREE.Mesh(new THREE.ShapeGeometry(arrowShape), arrowMat);
arrow.rotation.x = -Math.PI / 2; arrow.position.set(0, 0.06, -8.2); scene.add(arrow);
const nsLine = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 22), arrowMat);
nsLine.rotation.x = -Math.PI / 2; nsLine.position.set(0, 0.05, 0); scene.add(nsLine);

// heat particles
const HEAT_N = 160;
const heatGeo = new THREE.BufferGeometry();
const heatPos = new Float32Array(HEAT_N * 3), heatSpd = new Float32Array(HEAT_N);
for (let i = 0; i < HEAT_N; i++) { heatPos[i * 3] = (rand() - .5) * 5.5; heatPos[i * 3 + 1] = rand() * 4.5; heatPos[i * 3 + 2] = (rand() - .5) * 9.5; heatSpd[i] = 0.4 + rand() * 0.8; }
heatGeo.setAttribute('position', new THREE.BufferAttribute(heatPos, 3));
const heatMat = new THREE.PointsMaterial({ color: '#ffb35a', size: 0.12, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
const heat = new THREE.Points(heatGeo, heatMat); scene.add(heat);

// bugs
const bugs = [];
const bugMat = M('#1a1a1a', { roughness: 0.3 });
const wingMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, side: THREE.DoubleSide });
for (let i = 0; i < 16; i++) {
  const b = new THREE.Group();
  b.add(new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), bugMat));
  const w1 = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.08), wingMat); w1.position.x = 0.08; b.add(w1);
  const w2 = w1.clone(); w2.position.x = -0.08; b.add(w2);
  b.userData = { a: rand() * Math.PI * 2, h: 0.6 + rand() * 2.4, s: 0.4 + rand() * 0.6, ph: rand() * 6, w1, w2 };
  scene.add(b); bugs.push(b);
}

// sticky traps
const traps = [];
[[-1, -2], [1, 1.5], [-1, 3]].forEach(([x, z]) => {
  const t = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.02), M('#f4d81c', { roughness: 0.3 }));
  t.position.set(x, 1.5, z); gh.add(t); traps.push(t);
});

// ---------- street life: a few vehicles keep moving along the streets, birds circle overhead ----------
const headM = M('#fff6d8', { emissive: '#ffe9b0', emissiveIntensity: .2 }), tailM = M('#7a1612', { emissive: '#ff2a1a', emissiveIntensity: .15 });
const tyreM = M('#1b1b1b'), cabM = M('#27333d', { roughness: .08, metalness: .85, envMapIntensity: 1.6 }), rackM = M('#2b2f33');
const wheelGeo = new THREE.CylinderGeometry(1, 1, .24, 12);
const traffic = [];
// a simple car, bus or three-wheeler, built heading +x
function vehicle(kind, color) {
  const g = new THREE.Group(), B = batcher(), body = M(color, { roughness: .35, metalness: .45, envMapIntensity: 1.2 });
  const [L, Wd, Hb, Hc] = kind === 'bus' ? [9, 2.3, 2.3, 0] : kind === 'van' ? [2.6, 1.3, .95, 0] : [4.1, 1.75, .8, .62];
  if (kind === 'bus') { B.box(body, L, Hb, Wd, 0, .45 + Hb / 2, 0); B.box(cabM, L - .7, .8, Wd + .03, 0, 1.95, 0); }
  else if (kind === 'van') {
    B.box(body, L, Hb, Wd, 0, .35 + Hb / 2, 0); B.box(rackM, L - .2, .07, Wd + .1, 0, 1.98, 0);
    [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([a, b]) => B.box(rackM, .05, .66, .05, a * (L / 2 - .12), 1.62, b * (Wd / 2 - .06)));
  } else { B.box(body, L, Hb, Wd, 0, .3 + Hb / 2, 0); B.box(cabM, L * .52, Hc, Wd - .16, -.15, .3 + Hb + Hc / 2, 0); }
  const ly = kind === 'bus' ? 1 : .64;
  [-1, 1].forEach(k => { B.box(headM, .06, .16, .3, L / 2 + .012, ly, k * (Wd / 2 - .3)); B.box(tailM, .06, .14, .3, -L / 2 - .012, ly, k * (Wd / 2 - .3)); });
  B.flush(g, true);
  const wr = kind === 'bus' ? .48 : .32, wx = L / 2 - (kind === 'bus' ? 1.6 : .7);
  [[-wx, 1], [wx, 1], [-wx, -1], [wx, -1]].forEach(([x, k]) => { const w = new THREE.Mesh(wheelGeo, tyreM); w.rotation.x = Math.PI / 2; w.scale.set(wr, 1, wr); w.position.set(x, wr, k * (Wd / 2 - .06)); g.add(w); });
  return g;
}
// axis 'x' or 'z'; lane = the fixed coordinate; runs from a0 to a1 and starts again; speed < 0 drives the other way
function drive(grp, kind, color, axis, lane, a0, a1, y, speed, phase = 0) {
  const g = vehicle(kind, color); grp.add(g); traffic.push({ g, axis, lane, a0, a1, y, speed, phase });
}
// Germany drives on the right: heading +x keeps to the +z side, heading +z to the -x side
for (const k in deNet) {
  const [area, yard] = k.split('-'), g = deNet[k], cx = area === 'city' ? 27 : 36;
  if (area === 'vil') { drive(g, 'car', '#7b3a30', 'z', -32 - 1.15, -80, 60, .06, 4.2, 20); continue; }
  if (yard === 'front') { drive(g, 'car', '#c9cdd2', 'x', 15.4, -80, 80, .06, 6, 30); drive(g, 'car', '#34495c', 'x', 15.4, -80, 80, .06, 6, 112); }
  drive(g, 'car', '#8c2f2a', 'x', -28.4, -80, 80, .06, -5.5, 50);
  drive(g, 'car', '#d9d6cf', 'z', cx - 1.4, -80, 60, .06, 5, 15);
  drive(g, 'bus', '#c9a227', 'z', -cx + 1.4, -80, 60, .06, -4.5, 70);
}
// Bangladesh drives on the left: heading +x keeps to the -z side, heading +z to the +x side
{ const y = -ROOF_DROP + .06;
  [-41, 17, 75].forEach((z, i) => {
    drive(city, 'bus', i % 2 ? '#2e6a4a' : '#b23a2e', 'x', z - 1.8, -110, 110, y, 6, i * 61);
    drive(city, 'car', ['#d8d4cc', '#5d636b', '#3a5a7a'][i], 'x', z + 1.8, -110, 110, y, -7, 40 + i * 83);
    drive(city, 'van', '#2f7d4f', 'x', z - 1.8, -110, 110, y, 6, 110 + i * 47);
    drive(city, 'van', '#2f7d4f', 'x', z + 1.8, -110, 110, y, -7, 150 + i * 29);
  });
  [-33, 33].forEach((x, i) => {
    drive(city, 'car', i ? '#c9c2b4' : '#3f4a55', 'z', x + 1.8, -110, 110, y, 6.5, 25 + i * 90);
    drive(city, 'van', '#2f7d4f', 'z', x - 1.8, -110, 110, y, -6, 70 + i * 55);
  });
  drive(village, 'van', '#2f7d4f', 'x', 18.2, -90, 90, .3, 3.2, 60);
  drive(village, 'van', '#1f5f8a', 'x', 19.9, -90, 90, .3, -3, 10);
}
const shown = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
function moveTraffic(tt) {
  traffic.forEach(v => {
    if (!shown(v.g.parent)) return;
    const len = v.a1 - v.a0, u = ((tt * Math.abs(v.speed) + v.phase) % len + len) % len, a = v.speed > 0 ? v.a0 + u : v.a1 - u;
    if (v.axis === 'x') { v.g.position.set(a, v.y, v.lane); v.g.rotation.y = v.speed > 0 ? 0 : Math.PI; }
    else { v.g.position.set(v.lane, v.y, a); v.g.rotation.y = v.speed > 0 ? -Math.PI / 2 : Math.PI / 2; }
  });
}
// birds: a small flock circling high above; each is two wing triangles that flap by flipping their height
const birdGeo = new THREE.BufferGeometry();
birdGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.13, 0, 0, .13, -.55, .17, .04, 0, 0, .13, 0, 0, -.13, .55, .17, .04], 3));
const BIRD_N = 9, birds = new THREE.InstancedMesh(birdGeo, new THREE.MeshBasicMaterial({ color: '#23262b', side: THREE.DoubleSide }), BIRD_N);
birds.frustumCulled = false; birds.userData.noAO = true; scene.add(birds);
const birdO = new THREE.Object3D();
function moveBirds(t) {
  for (let i = 0; i < BIRD_N; i++) {
    const a = t * .11 + (i % 3) * .07 + Math.floor(i / 3) * .1, r = 27 + (i % 3) * 2.2 - Math.floor(i / 3) * 1.6;
    birdO.position.set(Math.cos(a) * r - 5, 15.5 + Math.floor(i / 3) * .9 + Math.sin(t * .6 + i) * .5, Math.sin(a) * r - 9);
    birdO.rotation.y = -a; birdO.scale.set(1.25, Math.sin(t * 8.5 + i * 1.7), 1.25); birdO.updateMatrix(); birds.setMatrixAt(i, birdO.matrix);
  }
  birds.instanceMatrix.needsUpdate = true;
}
// night view: a warm light inside the greenhouse, moonlight, lit lamps and windows (the reader switches it on)
const ghLight = new THREE.PointLight('#ffdcae', 0, 18, 2); ghLight.position.set(0, 2.3, 0); scene.add(ghLight);
const MOON = new THREE.Color('#9db4de'), NIGHT_H = new THREE.Color('#151d2e'), NIGHT_T = new THREE.Color('#05080f'), LAMP_DAY = new THREE.Color('#3b3420'), LAMP_ON = new THREE.Color('#ffd39a'), HEMI_DAY = new THREE.Color('#fff4e0'), HEMI_NIGHT = new THREE.Color('#5d7bb5');
let nightK = 0, hemiBase = .3, bloomPass = null;

// ---------- chapter keyframes ----------
// state: posts rafters roof vent net beds drip plants fruit shade heat bugs sun north traps
const S = (o) => Object.assign({ posts: 1, rafters: 1, roof: 1, vent: .3, net: 1, beds: 1, drip: 1, plants: 1, fruit: 1, shade: 0, heat: 0, bugs: 0, sun: 0, north: 0, traps: 1, orbit: 0 }, o);
const EMPTY = { posts: 0, rafters: 0, roof: 0, vent: 0, net: 0, beds: 0, drip: 0, plants: 0, fruit: 0, traps: 0 };
const KEYS = {
  hero:      { cam: [14, 7, 15.5], tgt: [0, 2.4, 0], st: S({}) },
  why:       { cam: [11.5, 5.2, 13], tgt: [0, 1.5, 0], st: S({ vent: .6 }) },
  plan:      { cam: [9, 24, 20], tgt: [0, 0, -3], st: S({ ...EMPTY, north: 1, sun: .2 }) },
  structure: { cam: [11, 5.5, 9], tgt: [0, 2, 0], st: S({ net: .0, beds: 0, drip: 0, plants: 0, fruit: 0, traps: 0, vent: .2, sun: .4 }) },
  details:   { cam: [9.5, 3.4, 11], tgt: [0.6, 1.2, 0.6], st: S({ net: 0, beds: 0, drip: 0, plants: 0, fruit: 0, traps: 0, vent: .2, sun: .5 }) },
  climate:   { cam: [-16, 10, 10], camR: [-12.5, 8, -7.5], tgt: [0, 1.8, 0], st: S({ beds: 0, drip: 0, plants: 0, fruit: 0, traps: 0, vent: 1, shade: 1, heat: 1, sun: 1 }) },
  soil:      { cam: [7, 7.5, 13.5], tgt: [-0.3, 0.8, 0], st: S({ plants: 0, fruit: 0, traps: 0, vent: .6, sun: .7 }) },
  crops:     { cam: [3.2, 2.7, 7.8], tgt: [0, 1.1, -0.8], st: S({ fruit: 1, traps: 0, vent: .6, sun: .6 }) },
  pests:     { cam: [-12, 4.2, 10], tgt: [0, 1.3, 0], st: S({ bugs: 1, vent: .4, sun: .5 }) },
  budget:    { cam: [0.01, 24, 2], tgt: [0, 0, 0], st: S({ sun: .8 }) },
  timeline:  { cam: [13, 4, -8], tgt: [0, 1.6, 0], st: S({ sun: .4 }) },
  checklist: { cam: [-12, 6, 10], tgt: [0, 1.6, 0], st: S({ sun: .2, orbit: 1 }) },
  planner:   { cam: [4, 6.5, 15], tgt: [0, 1.5, 0], st: S({ vent: .6, sun: .6 }) },
  faq:       { cam: [11, 6.5, 11], tgt: [0, 1.6, 0], st: S({ sun: .1, orbit: 1 }) },
  resources: { cam: [13, 7.5, 13], tgt: [0, 1.6, 0], st: S({ sun: 0, orbit: 1 }) },
};
const chapters = [...document.querySelectorAll('.chapter')].filter(c => KEYS[c.id]);

// camera glide per frame (v27: slower and softer than the 0.08 used up to v26)
const GLIDE = 0.045;

function currentBlend() {
  const mid = window.scrollY + window.innerHeight * 0.5;
  const centers = chapters.map(c => c.offsetTop + c.offsetHeight * 0.5);
  if (mid <= centers[0]) return [0, 0, 0];
  for (let i = 0; i < centers.length - 1; i++) {
    if (mid < centers[i + 1]) return [i, i + 1, ease(clamp01((mid - centers[i]) / (centers[i + 1] - centers[i])))];
  }
  const n = centers.length - 1; return [n, n, 0];
}

// ---------- hotspots ----------
const HS = [
  { p: V(0, RIDGE + .5, -2), ch: ['why','structure','climate'], de: 'Dachfenster', tde: 'Automatische Fensteröffner öffnen bei Wärme von selbst. Lüftung ist im Sommer wichtiger als jede Heizung.', en: 'Ridge vent', bn: 'চূড়ার ভেন্ট', ten: 'Hot air escapes here. The single most important feature in Bangladesh heat.', tbn: 'গরম বাতাস এখান দিয়ে বের হয়। বাংলাদেশের গরমে সবচেয়ে গুরুত্বপূর্ণ অংশ।', when: s => s.roof > .8 },
  { p: V(-1.6, 3.3, 3), ch: ['why','structure'], de: 'Stegplatten 4–6 mm', tde: 'Polycarbonat isoliert besser als einfaches Glas und ist bruchsicher. UV-Schutzseite nach außen einbauen.', en: 'UV film 150–200 µ', bn: 'ইউভি পলিথিন ১৫০–২০০ মা.', ten: 'UV-stabilised greenhouse film lasts 2–3 years. Plain polythene tears within one summer.', tbn: 'ইউভি-স্ট্যাবিলাইজড ফিল্ম ২–৩ বছর টেকে। সাধারণ পলিথিন এক গরমেই ছিঁড়ে যায়।', when: s => s.roof > .8 },
  { p: V(W, 1.2, 5), ch: ['structure'], de: 'Alu-Profil & Fundament', tde: 'Auf Stahlrahmen oder Punktfundamenten verankern, damit Herbststürme das Haus nicht anheben.', en: 'Bamboo post', bn: 'বাঁশের খুঁটি', ten: '2–3 ft deep, ends treated with coal tar and set on brick. Every 6–8 ft.', tbn: '২–৩ ফুট গভীরে, গোড়ায় আলকাতরা ও নিচে ইট। প্রতি ৬–৮ ফুটে।', when: s => s.posts > .8 },
  { p: V(W, 1.4, -2), ch: ['why','pests'], de: 'Seitenwand', tde: 'Wände ebenfalls aus Stegplatten. An warmen Tagen Tür und Fenster öffnen.', en: 'Insect net 40–50 mesh', bn: 'পোকা-রোধী নেট', ten: 'Keeps out whitefly, fruit fly and aphids. Bury the bottom edge 6 in into the soil.', tbn: 'সাদা মাছি, ফলের মাছি, জাবপোকা ঠেকায়। নিচের কিনারা ৬ ইঞ্চি মাটিতে পুঁতুন।', when: s => s.net > .8 },
  { p: V(-4.6, 2.7, 5.4), pcity: V(-6.5, 4.6, -8), ch: ['soil'], de: 'Regentonne', tde: '200–300 L am Fallrohr: weiches, temperiertes Gießwasser zum Nulltarif.', en: 'Gravity drip tank', bn: 'ড্রিপ ট্যাংক', ten: '200–500 L tank, 4–6 ft high, with a screen filter. Enough pressure for a small house.', tbn: '২০০–৫০০ লিটার ট্যাংক, ৪–৬ ফুট উঁচুতে, ছাঁকনি সহ। ছোট ঘরের জন্য যথেষ্ট চাপ।', when: s => s.drip > .6 },
  { p: V(1.9, 0.55, -3.9), ch: ['soil','crops'], de: 'Beet mit Kompost', tde: 'Höchstens 3 L Kompost pro m² und Jahr, Fruchtwechsel, alle 3–4 Jahre die obere Erde tauschen.', en: 'Raised bed', bn: 'উঁচু বেড', ten: '3–4 ft wide, 6–9 in high, compost mixed in, solarised for 3–4 weeks.', tbn: '৩–৪ ফুট চওড়া, ৬–৯ ইঞ্চি উঁচু, কম্পোস্ট মেশানো, ৩–৪ সপ্তাহ সোলারাইজ করা।', when: s => s.beds > .8 },
  { p: V(0, 1.6, 0), ch: ['crops'], de: 'Tomaten', tde: 'Ab Mitte April/Mai pflanzen, Ernte Juli–Oktober. Das Dach schützt vor Braunfäule.', en: 'Summer tomato', bn: 'গ্রীষ্মকালীন টমেটো', ten: 'Plant April–July with heat-tolerant varieties. First harvest in about 60–75 days.', tbn: 'এপ্রিল–জুলাইয়ে তাপসহিষ্ণু জাত রোপণ করুন। ৬০–৭৫ দিনে প্রথম ফসল।', when: s => s.plants > .8 && !winter },
  { p: V(0, 0.9, 1.6), ch: ['crops'], de: 'Feldsalat & Winterspinat', tde: 'Im August/September säen, Ernte von Oktober bis März. Gefrorene Blätter erst nach dem Auftauen ernten.', en: '', bn: '', ten: '', tbn: '', when: s => winter && s.plants > .8 },
  { p: V(-1, 1.8, -2), ch: ['pests'], de: 'Gelbtafel', tde: 'Zeigt Weiße Fliege früh an. Nur wenige Tafeln, sie fangen auch Nützlinge; Schlupfwespen ab etwa 18 °C einsetzen.', en: 'Yellow sticky trap', bn: 'হলুদ আঠালো ফাঁদ', ten: 'One per 50–100 ft². Catches whitefly and aphids and warns you early.', tbn: 'প্রতি ৫০–১০০ বর্গফুটে ১টি। সাদা মাছি ও জাবপোকা ধরে, আগেভাগে সতর্ক করে।', when: s => s.traps > .8 && s.bugs > .3 },
  { p: V(0, 1.2, 8.4), ch: ['plan','why'], de: 'Vorgarten', tde: 'Zur Straße hin gilt oft der Bebauungsplan („nicht überbaubare Fläche“) oder eine Vorgartensatzung. Ein Frühbeet oder Hochbeet mit Haube ist meist unproblematisch; ein Gewächshaus vorher beim Bauamt klären.', en: '', bn: '', ten: '', tbn: '', when: s => isDe && deYard === 'front' },
  { p: V(0, 1.2, -10), ch: ['plan','why'], de: 'Garten hinter dem Haus', tde: 'Hier stehen Gewächshäuser meist ohne Genehmigung, wenn Größe und Grenzabstand passen. Schatten des Hauses im März prüfen.', en: '', bn: '', ten: '', tbn: '', when: s => isDe && deYard === 'back' },
  { p: V(0, 0.3, -9.2), pde: V(9.2, 0.3, 0), ch: ['plan'], de: 'Norden', tde: 'In Deutschland den First Ost–West ausrichten, damit die lange Seite nach Süden zeigt.', en: 'North', bn: 'উত্তর', ten: 'Run the long side north–south so both sides get even light all day.', tbn: 'লম্বা দিক উত্তর–দক্ষিণে রাখুন, যাতে সারাদিন দুই পাশে সমান আলো পড়ে।', when: s => s.north > .5 },
];
const hsLayer = document.getElementById('hotspots');
const pop = document.getElementById('popover');
const popBody = pop.querySelector('.pop-body');
HS.forEach((h, i) => {
  const b = document.createElement('button');
  b.className = 'hs'; b.type = 'button';
  b.innerHTML = `<span class="dot"></span><span class="lbl"><span lang="en">${h.en}</span><span lang="bn">${h.bn}</span><span lang="de">${h.de}</span></span>`;
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    popBody.innerHTML = `<h4><span lang="en">${h.en}</span><span lang="bn">${h.bn}</span><span lang="de">${h.de}</span></h4><p lang="en">${h.ten}</p><p lang="bn">${h.tbn}</p><p lang="de">${h.tde}</p>`;
    const r = b.getBoundingClientRect();
    pop.hidden = false;
    const x = Math.min(window.innerWidth - pop.offsetWidth - 12, Math.max(12, r.left));
    const y = r.top > window.innerHeight * 0.55 ? r.top - pop.offsetHeight - 12 : r.bottom + 12;
    pop.style.left = x + 'px'; pop.style.top = Math.max(60, y) + 'px';
  });
  hsLayer.appendChild(b); h.el = b;
});
pop.querySelector('.close').addEventListener('click', () => { pop.hidden = true; });
document.addEventListener('click', (e) => { if (!pop.contains(e.target)) pop.hidden = true; });
window.addEventListener('scroll', () => { pop.hidden = true; }, { passive: true });

// ---------- explore mode ----------
const exploreBtn = document.getElementById('exploreBtn');
let exploring = false;
exploreBtn.addEventListener('click', () => {
  exploring = !exploring;
  document.body.classList.toggle('exploring', exploring);
  controls.enabled = exploring;
  if (exploring) { controls.target.copy(curTgt); controls.update(); }
  exploreBtn.innerHTML = exploring
    ? '<span lang="en">Back to guide</span><span lang="bn">গাইডে ফিরুন</span><span lang="de">Zurück zum Leitfaden</span>'
    : '<span lang="en">Explore 3D</span><span lang="bn">৩ডি ঘুরে দেখুন</span><span lang="de">3D erkunden</span>';
});

// ---------- mouse parallax ----------
const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
window.addEventListener('pointermove', e => { mouse.x = e.clientX / window.innerWidth - .5; mouse.y = e.clientY / window.innerHeight - .5; });

// ---------- resize ----------
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h); }
  camera.aspect = w / h;
  camera.fov = w < 760 ? 55 : 42;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize); resize();

// ---------- frame loop ----------
const st = S({}); const curCam = new THREE.Vector3(...KEYS.hero.cam), curTgt = new THREE.Vector3(...KEYS.hero.tgt);
const goalCam = new THREE.Vector3(), goalTgt = new THREE.Vector3(), tmp = new THREE.Vector3();
const clock = new THREE.Clock();
let shift = 0;
// Germany theme: aluminium frame, polycarbonate walls, green rain barrel, north arrow turned for an east–west ridge
let isDe = null, mode = null, themeKey = null;
const BAMBOO = new THREE.Color('#c9a15f'), ALU = new THREE.Color('#c3c9ce');
const GI = new THREE.Color('#9da6ab');
const GROUND_BD = new THREE.Color('#c2c6a8'), GROUND_SUM = new THREE.Color('#dfe3cf'), GROUND_WIN = new THREE.Color('#ffffff');
const SKY_W_WARM = new THREE.Color('#d9dfe8'), SKY_W_NOON = new THREE.Color('#dfe8f2');
let skyA = SKY_WARM, skyB = SKY_NOON, winter = false;
function applyTheme(key) {
  const m = key.startsWith('de') ? 'de' : key;
  mode = m; const de = m === 'de', cityM = m === 'city';
  isDe = de;
  winter = de && deSeason === 'winter';
  germany.visible = de;
  deCity.visible = de && deArea === 'city'; deSub.visible = de && deArea === 'sub'; deVil.visible = de && deArea === 'vil';
  deFront.visible = de && deYard === 'front'; deBack.visible = de && deYard === 'back';
  for (const k in deNet) deNet[k].visible = de && k === deArea + '-' + deYard;
  [[paveM, '#dcd8cf'], [driveM, '#c4bdb2'], [gravelM, '#cbc2b1'], [kerbM, '#d2cec5']].forEach(([m, c]) => m.color.set(winter ? '#e3e8eb' : c));
  roadM.color.set(winter ? '#c6c9ce' : '#d8d8dc');
  flowers.visible = de && !winter; snowman.visible = winter; snowRoof.visible = winter; snowFall.visible = winter;
  crowns.forEach(c => { c.visible = !winter; }); bareBranches.forEach(b => { b.visible = winter; });
  snowMats.forEach(o => { if (o.geometry.type === 'ConeGeometry') { o.visible = winter; return; } if (o.userData.field) o.material.normalScale.setScalar(winter ? 0.03 : 0.4); if (!o.userData.base) o.userData.base = '#' + o.material.color.getHexString(); o.material.color.set(winter ? (o.userData.field ? '#eef2f4' : '#e6ebee') : o.userData.base); });
  roofMats.forEach(r => { r.color.copy(winter ? SNOW : r.userData.base); r.map = winter ? snowRf.map : tileDe.map; r.normalMap = winter ? snowRf.normalMap : tileDe.normalMap; });
  ground.material.color.copy(de ? (winter ? GROUND_WIN : GROUND_SUM) : GROUND_BD);
  ground.material.map = winter ? snowG.map : grassG.map; ground.material.normalMap = winter ? snowG.normalMap : grassG.normalMap;
  tufts.visible = !cityM && !winter;
  topA = winter ? SKY_TOP_WIN_A : SKY_TOP_WARM; topB = winter ? SKY_TOP_WIN_B : cityM ? SKY_TOP_CITY : SKY_TOP_NOON;
  sky.u.cloud.value = winter ? 0.8 : de ? 0.55 : cityM ? 0.3 : 0.45; sky.u.sunSize.value = winter ? 0.6 : 1;
  skyA = winter ? SKY_W_WARM : SKY_WARM; skyB = winter ? SKY_W_NOON : SKY_NOON;
  hemiBase = winter ? 0.6 : 0.3;
  pad.material.color.set(de ? '#b5b0a6' : '#ffffff'); pad.material.map = de ? concPad.map : earthPad.map; pad.material.normalMap = de ? concPad.normalMap : earthPad.normalMap;
  bambooMat.color.copy(de ? ALU : cityM ? GI : BAMBOO); bambooMat.metalness = de || cityM ? 0.55 : 0; bambooMat.roughness = de || cityM ? 0.3 : 0.55; bambooMat.envMapIntensity = de || cityM ? 1.1 : 0.6;
  const bt = !(de || cityM); if (!!bambooMat.map !== bt) { bambooMat.map = bt ? bambooTex.map : null; bambooMat.normalMap = bt ? bambooTex.normalMap : null; bambooMat.needsUpdate = true; }
  trees.visible = !cityM && !de; trees.children.forEach(g => { g.visible = !(de && g.userData.bamboo); });
  village.visible = m === 'rural'; city.visible = cityM; frameProfiles(de);
  footRural.visible = m === 'rural'; footCity.visible = cityM; footDe.visible = de;
  ground.position.y = cityM ? -ROOF_DROP : 0;
  path.visible = !cityM;
  // the garden path runs through the gate to the pavement or footpath (Germany) or to the brick road (Bangladesh village)
  path.material.color.set(de ? '#c3c0b9' : '#f2e2c8');
  { const end = de ? (deArea === 'vil' ? 9.45 : 8.75) : 17.25; path.scale.z = (end - 6) / 10; path.position.z = (6 + end) / 2; }
  scene.fog.near = cityM ? 30 : 36; scene.fog.far = cityM ? 125 : 135;
  net.children.forEach(m => { m.material.map = de ? null : m.userData.map || m.material.map; if (!m.userData.map && !de) {} m.material.color.set(de ? '#eef6ff' : '#cfe9c0'); m.material.needsUpdate = true; });
  tankBody.material.color.set(de ? '#3c4a40' : '#2a6fb0');
  arrow.rotation.z = de ? -Math.PI / 2 : 0;
  arrow.position.set(de ? 8.2 : 0, 0.06, de ? 0 : -8.2);
  nsLine.rotation.z = de ? Math.PI / 2 : 0;
}
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- image-based lighting from the sky, and post-processing ----------
const pmrem = new THREE.PMREMGenerator(renderer);
const envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(sky.mesh.geometry, sky.mesh.material));
let envRT = null, envKey = '';
function updateEnv(key) {
  if (key === envKey) return; envKey = key;
  const rt = pmrem.fromScene(envScene, 0, 1, 500);
  scene.environment = rt.texture; if (envRT) envRT.dispose(); envRT = rt;
}
if (HQ) {
  try {
    class AO extends GTAOPass {
      overrideVisibility() { const cache = this._visibilityCache; this.scene.traverse(o => { cache.set(o, o.visible); if (o.isPoints || o.isLine || o.userData.noAO || (o.material && o.material.transparent)) o.visible = false; }); }
    }
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }));
    composer.addPass(new RenderPass(scene, camera));
    const ao = new AO(scene, camera, 4, 4); ao.blendIntensity = 0.85;
    ao.updateGtaoMaterial({ radius: 0.7, distanceExponent: 1.4, thickness: 1.2, scale: 1.15, samples: 12 });
    ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12 });
    composer.addPass(ao);
    bloomPass = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.14, 0.4, 1.6); composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
    composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(window.innerWidth, window.innerHeight);
    useComposer = true;
  } catch (e) { composer = null; useComposer = false; }
}
// if the device cannot keep up, step the effects down
let perfN = 0, perfT = 0, perfLast = 0, perfStage = 0;
function perfTick(now) {
  if (FORCED || document.hidden) { perfLast = now; return; }
  const dt = now - perfLast; perfLast = now; perfN++;
  if (perfN < 50 || dt > 500) return;
  perfT += dt;
  if (perfN === 130) {
    const avg = perfT / 80;
    if (avg > 30 && perfStage === 0 && useComposer) { useComposer = false; perfStage = 1; perfN = 0; perfT = 0; }
    else if (avg > 34 && perfStage <= 1) { renderer.setPixelRatio(1); resize(); sun.shadow.mapSize.set(1024, 1024); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } tufts.count = Math.min(tufts.count, 1500); perfStage = 2; }
  }
}

function apply(s, t) {
  posts.forEach((p, i) => { p.scale.y = Math.max(0.001, stagger(s.posts, i % 13, 13)); p.visible = s.posts > 0.01; });
  rafters.forEach((r, i) => { r.scale.y = Math.max(0.001, stagger(s.rafters, i, rafters.length)); r.visible = s.rafters > 0.01; });
  roof.children.forEach(m => { m.material.opacity = 0.24 * s.roof; }); roof.visible = s.roof > 0.01;
  vent.position.y = RIDGE - 0.02 + 0.5 * s.vent; vent.visible = s.roof > 0.01;
  shadeMat.opacity = 0.9 * s.shade; shade.visible = s.shade > 0.01;
  net.children.forEach(m => { m.material.opacity = (isDe ? 0.22 : 0.38) * s.net; }); net.visible = s.net > 0.01;
  door.visible = s.posts > 0.6;
  glazeMat.opacity = Math.min(1, s.roof * 1.4); glazing.visible = isDe && s.roof > 0.01;
  beds.forEach((b, i) => { b.scale.y = Math.max(0.001, stagger(s.beds, i, 3)); b.visible = s.beds > 0.01 && mode !== 'city'; });
  bags.visible = s.beds > 0.01 && mode === 'city';
  bags.children.forEach((b, i) => { b.scale.y = Math.max(0.001, stagger(s.beds, i % 7, 7)); });
  pad.scale.y = 0.2 + 0.8 * s.posts; pad.visible = mode !== 'city';
  footings.visible = s.posts > 0.6;
  drips.forEach(d => { d.scale.y = Math.max(0.001, s.drip); d.visible = s.drip > 0.01; });
  tank.scale.setScalar(Math.max(0.001, ease(s.drip))); tank.visible = s.drip > 0.01 && mode !== 'city';
  plants.forEach((p, i) => { const k = stagger(s.plants, i % 7, 7); p.scale.setScalar(Math.max(0.001, k)); p.visible = s.plants > 0.01; p.rotation.y = Math.sin(t * 0.8 + i) * 0.05; });
  fruits.forEach((f, i) => { f.scale.setScalar(Math.max(0.001, stagger(s.fruit, i % 7, 7))); f.visible = s.fruit > 0.01 && !winter; });
  if (winter) plants.forEach(p => { p.visible = false; });   // no tomatoes in a German winter: the beds hold winter salads instead
  cropSets.forEach((c, i) => { const on = c.when() && s.plants > 0.01; c.m.visible = on; if (on) c.m.scale.y = Math.max(0.001, stagger(s.plants, i % 5, 5)); });
  if (isDe && !winter && s.shade < 0.6) { shadeMat.opacity = 0.9 * Math.max(s.shade, 0.3 * s.roof); shade.visible = s.roof > 0.5; }
  if (snowFall.visible) { const a = snowGeo.attributes.position.array; for (let i = 0; i < SNOW_N; i++) { a[i * 3 + 1] -= reduced ? 0 : 0.03; a[i * 3] += Math.sin(t + i) * 0.004; if (a[i * 3 + 1] < 0) a[i * 3 + 1] = 25; } snowGeo.attributes.position.needsUpdate = true; }
  strings.forEach(sg => { sg.visible = s.plants > 0.5 && !winter; });
  traps.forEach(tp => { tp.visible = s.traps > 0.5; tp.scale.setScalar(Math.max(.001, s.traps)); });
  arrowMat.opacity = s.north; arrow.visible = nsLine.visible = s.north > 0.01;

  // sun: 0 = warm low golden hour, 1 = high white noon
  const sa = 0.25 + s.sun * 1.0;
  sun.position.set(Math.cos(sa) * 30 + 10, Math.sin(sa) * 32 + 4, -18 + s.sun * 4);
  sunBall.position.copy(sun.position).multiplyScalar(1.9);
  sun.color.set('#ffd8b0').lerp(new THREE.Color('#fff8ee'), s.sun);
  sun.intensity = (2.3 + s.sun * 0.9) * (winter ? 1.05 : 1);
  scene.background.copy(skyA).lerp(skyB, s.sun);
  scene.fog.color.copy(scene.background);
  sky.u.horizon.value.copy(scene.background); sky.u.top.value.copy(topA).lerp(topB, s.sun);
  // night view: moonlight, dark sky with stars, lamps, windows and the greenhouse light come on
  const n = ease(clamp01(nightK));
  if (n > .001) {
    sun.color.lerp(MOON, n); sun.intensity *= 1 - .8 * n;
    scene.background.lerp(NIGHT_H, n); scene.fog.color.copy(scene.background);
    sky.u.horizon.value.copy(scene.background); sky.u.top.value.lerp(NIGHT_T, n);
  }
  hemi.intensity = hemiBase * (1 - .5 * n); hemi.color.copy(HEMI_DAY).lerp(HEMI_NIGHT, n);
  sky.u.night.value = n; uNight.value = n; glassLit.emissiveIntensity = 1.6 * n; poolM.opacity = .5 * n; ghLight.intensity = 26 * n * Math.min(1, s.roof + .2);
  lampHeadM.emissive.copy(LAMP_DAY).lerp(LAMP_ON, n); lampHeadM.emissiveIntensity = 1 + 5 * n;
  headM.emissiveIntensity = .2 + 5 * n; tailM.emissiveIntensity = .15 + 3 * n;
  renderer.toneMappingExposure = 1.1 - .1 * n; if (bloomPass) bloomPass.strength = .14 + .26 * n;
  birds.visible = !reduced && n < .5; if (birds.visible) moveBirds(t);
  moveTraffic(reduced ? 0 : t);
  sky.u.sunDir.value.copy(sun.position).normalize(); sky.u.sunCol.value.copy(sun.color); sky.u.time.value = t;
  updateEnv(themeKey + '|' + Math.round(s.sun * (MOBILE ? 1 : 4)) + '|' + Math.round(n * 3));
  uTime.value = reduced ? 0 : t; uWind.value = reduced ? 0 : t;
  waterN.normalMap.offset.set(t * 0.012, t * 0.007);

  // heat shimmer
  heatMat.opacity = 0.75 * s.heat; heat.visible = s.heat > 0.01;
  if (heat.visible) {
    const a = heatGeo.attributes.position.array;
    for (let i = 0; i < HEAT_N; i++) {
      a[i * 3 + 1] += heatSpd[i] * 0.02 * (1 + s.vent);
      a[i * 3] += Math.sin(t * 2 + i) * 0.004;
      const top = 3.6 + s.vent * 2.5;
      if (a[i * 3 + 1] > top) a[i * 3 + 1] = 0.3;
    }
    heatGeo.attributes.position.needsUpdate = true;
  }
  // bugs circle outside and bounce off the net
  bugs.forEach((b, i) => {
    const u = b.userData; b.visible = s.bugs > 0.01;
    if (!b.visible) return;
    u.a += 0.006 * u.s;
    const rx = 3.6 + Math.abs(Math.sin(t * 1.7 * u.s + u.ph)) * 1.6;
    const rz = 5.6 + Math.abs(Math.sin(t * 1.3 * u.s + u.ph)) * 1.6;
    b.position.set(Math.cos(u.a) * rx, u.h + Math.sin(t * 3 + u.ph) * 0.25, Math.sin(u.a) * rz);
    b.scale.setScalar(s.bugs * 1.4);
    const flap = Math.sin(t * 40 + i) * 0.7; u.w1.rotation.y = flap; u.w2.rotation.y = -flap;
  });
}

function lerpState(a, b, k) { for (const key in st) st[key] = a[key] + (b[key] - a[key]) * k; }

let activeId = 'hero', panelRect = null, zoomOut = 1;
// free space beside a chapter's panel: pixel offset that centres the greenhouse there
function freeSpace(c, W) {
  const p = c.querySelector('.panel');
  const L = p.offsetLeft, R = L + p.offsetWidth;
  return (W - R > L) ? { centre: (R + W) / 2, width: W - R } : { centre: L / 2, width: L };
}
function freeOffset(c, W) {
  if (W < 860 || exploring) return 0;
  const f = freeSpace(c, W);
  return Math.max(-0.32 * W, Math.min(0.32 * W, W / 2 - f.centre));
}
function freeZoom(c, W) {
  if (W < 860 || exploring) return 1;
  return Math.min(1.25, Math.max(1, 0.55 / (freeSpace(c, W).width / W)));
}
function updateHotspots() {
  const w = window.innerWidth, h = window.innerHeight;
  HS.forEach(hs => {
    const on = hs.when(st) && (exploring || hs.ch.includes(activeId));
    tmp.copy(isDe && hs.pde ? hs.pde : (mode === 'city' && hs.pcity) ? hs.pcity : hs.p).project(camera);
    const sx = (tmp.x * .5 + .5) * w, sy = (-tmp.y * .5 + .5) * h;
    const under = !exploring && panelRect && sx > panelRect.left - 230 && sx < panelRect.right + 16 && sy > panelRect.top - 20 && sy < panelRect.bottom + 20;
    const vis = on && !under && tmp.z < 1 && Math.abs(tmp.x) < 0.95 && Math.abs(tmp.y) < 0.92;
    hs.el.classList.toggle('show', vis);
    hs.el.style.pointerEvents = vis ? 'auto' : 'none';
    if (vis) hs.el.style.transform = `translate(${sx - 9}px, ${sy - 9}px)`;
  });
}

function frame() {
  const t = clock.getElapsedTime();
  const bc = document.body.classList;
  let m = bc.contains('lang-de') ? 'de' : bc.contains('track-city') ? 'city' : 'rural';
  if (m === 'de') {
    deArea = bc.contains('de-city') ? 'city' : bc.contains('de-vil') ? 'vil' : 'sub';
    deYard = bc.contains('yard-front') ? 'front' : 'back';
    deSeason = bc.contains('season-winter') ? 'winter' : 'summer';
    m = 'de-' + deArea + '-' + deYard + '-' + deSeason;
  }
  if (m !== themeKey) { themeKey = m; applyTheme(m); }
  nightK += ((bc.contains('night') ? 1 : 0) - nightK) * (reduced ? 1 : .035);
  const [i, j, k] = currentBlend();
  const A = KEYS[chapters[i].id], B = KEYS[chapters[j].id];
  lerpState(A.st, B.st, k);
  const near = k < 0.5 ? chapters[i] : chapters[j];
  if (near.id !== activeId) { activeId = near.id; }
  const pnl = near.querySelector('.panel');
  panelRect = (near.classList.contains('in') && activeId !== 'hero') ? pnl.getBoundingClientRect() : null;
  // keep the greenhouse in the free space beside the text panel (v22)
  const W = window.innerWidth, H = window.innerHeight, phone = W < 860;
  const goalShift = freeOffset(chapters[i], W) + (freeOffset(chapters[j], W) - freeOffset(chapters[i], W)) * k;
  const goalZoom = freeZoom(chapters[i], W) + (freeZoom(chapters[j], W) - freeZoom(chapters[i], W)) * k;
  shift += (goalShift - shift) * (reduced ? 1 : GLIDE);
  zoomOut += (goalZoom - zoomOut) * (reduced ? 1 : GLIDE);
  camera.setViewOffset(W, H, shift, (phone && !exploring) ? H * 0.2 : 0, W, H);
  apply(st, t);

  if (!exploring) {
    const camOf = K => (mode === 'rural' && K.camR) || K.cam; // rural: palms stand front-left
    goalCam.set(...camOf(A)).lerp(tmp.set(...camOf(B)), k);
    goalTgt.set(...A.tgt).lerp(tmp.set(...B.tgt), k);
    if (st.orbit > 0 && !reduced) {
      const ang = t * 0.06 * st.orbit;
      const x = goalCam.x, z = goalCam.z;
      goalCam.x = x * Math.cos(ang) - z * Math.sin(ang);
      goalCam.z = x * Math.sin(ang) + z * Math.cos(ang);
    }
    mouse.sx += (mouse.x - mouse.sx) * 0.05; mouse.sy += (mouse.y - mouse.sy) * 0.05;
    if (!reduced) { goalCam.x += mouse.sx * 1.6; goalCam.y -= mouse.sy * 1.0; }
    if (zoomOut > 1.001) goalCam.sub(goalTgt).multiplyScalar(zoomOut).add(goalTgt);
    const damp = reduced ? 1 : GLIDE;
    curCam.lerp(goalCam, damp); curTgt.lerp(goalTgt, damp);
    camera.position.copy(curCam); camera.lookAt(curTgt);
  } else {
    controls.update();
    curCam.copy(camera.position); curTgt.copy(controls.target);
  }
  if (mode === 'rural') clearSight(camera.position, curTgt, reduced);
  if (useComposer) composer.render(); else renderer.render(scene, camera);
  perfTick(performance.now());
  updateHotspots();
  requestAnimationFrame(frame);
}

if (/[?&]debug\b/.test(location.search)) window.__dbg = { scene, camera, renderer, applyTheme, traffic, birds, groups: { germany, deCity, deSub, deVil, deFront, deBack, village, city, gh, trees }, get composer() { return composer; }, get use() { return useComposer; } };
window.__sceneReady = true; window.__sceneMs = Math.round(performance.now() - __t0);
camera.position.copy(curCam); camera.lookAt(curTgt);
frame();
setTimeout(() => document.getElementById('loader').classList.add('done'), 400);
