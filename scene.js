// 3D scroll scene for the greenhouse guide. Scroll position drives the camera
// and the build state of a low-poly bamboo greenhouse.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const canvas = document.getElementById('scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  document.body.classList.add('no-webgl');
  document.getElementById('loader').classList.add('done');
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const SKY_WARM = new THREE.Color('#e9b98a'), SKY_NOON = new THREE.Color('#a9c9d8');
scene.background = SKY_WARM.clone();
scene.fog = new THREE.Fog(SKY_WARM.clone(), 30, 85);

const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
const controls = new OrbitControls(camera, canvas);
controls.enabled = false;
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minDistance = 5; controls.maxDistance = 40;
controls.target.set(0, 1.5, 0);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#fff4e0', '#3a4a2a', 0.9);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffd7a0', 2.4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 70 });
sun.shadow.bias = -0.0004;
scene.add(sun);
const sunBall = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff1c9', fog: false }));
scene.add(sunBall);

// ---------- helpers ----------
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, flatShading: true, ...o });
const bambooMat = M('#c9a15f', { roughness: 0.6 });
const up = new THREE.Vector3(0, 1, 0);
function rod(a, b, r, mat) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(r, r, len, 7);
  geo.translate(0, len / 2, 0); // pivot at base so scale.y "grows" the rod
  const m = new THREE.Mesh(geo, mat);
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
const clamp01 = x => Math.max(0, Math.min(1, x));
const ease = t => t * t * (3 - 2 * t);
function stagger(v, i, n) { return ease(clamp01(v * (n + 2) - i)); }

// ---------- ground & surroundings ----------
const ground = new THREE.Mesh(new THREE.CircleGeometry(90, 64), M('#56703a'));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
scene.add(ground);
const pad = new THREE.Mesh(new THREE.BoxGeometry(8, 0.25, 12.5), M('#8a6544'));
pad.position.y = 0.05; pad.receiveShadow = true;
scene.add(pad);
// path
const path = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 10), M('#b59a74'));
path.position.set(0, 0.04, 11); path.receiveShadow = true; scene.add(path);

const rand = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
const treeLeaf = [M('#3f6b2f'), M('#4d7d35'), M('#2f5a2a')];
const trees = new THREE.Group(); scene.add(trees);
for (let i = 0; i < 70; i++) {
  const a = rand() * Math.PI * 2, r = 16 + rand() * 40;
  const x = Math.cos(a) * r, z = Math.sin(a) * r;
  if (z > 6 && Math.abs(x) < 6) continue;
  const g = new THREE.Group();
  const isBamboo = rand() < 0.45; g.userData.bamboo = isBamboo;
  if (isBamboo) { // bamboo clump
    for (let k = 0; k < 6; k++) {
      const h = 5 + rand() * 5;
      const c = rod(V((rand() - .5) * 1.2, 0, (rand() - .5) * 1.2), V((rand() - .5) * 1.5, h, (rand() - .5) * 1.5), 0.07, M('#7fa04a'));
      g.add(c);
      const tuft = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + rand() * .5, 0), treeLeaf[k % 3]);
      tuft.position.copy(c.position).add(V(0, h, 0)); tuft.scale.y = 1.6; tuft.castShadow = true; g.add(tuft);
    }
  } else { // round tree
    const h = 1.5 + rand() * 2;
    g.add(rod(V(0, 0, 0), V(0, h, 0), 0.18, M('#5b3f2a')));
    const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.6 + rand() * 1.4, 0), treeLeaf[i % 3]);
    crown.position.y = h + 1.2; crown.castShadow = true; g.add(crown);
  }
  g.position.set(x, 0, z);
  trees.add(g);
}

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

const filmMat = new THREE.MeshPhysicalMaterial({ color: '#e8f4ff', transparent: true, opacity: 0, roughness: 0.15, transmission: 0, side: THREE.DoubleSide, depthWrite: false });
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

const shadeMat = new THREE.MeshStandardMaterial({ color: '#244a26', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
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

// beds, drip, plants
const beds = [], drips = [], plants = [], fruits = [];
const bedMat = M('#5a3b26'), dripMat = M('#1c1c1c', { roughness: 0.4 });
const leafMats = [M('#4f9a3a'), M('#3f8a35'), M('#64ad45')];
const fruitMat = M('#d8442f', { roughness: 0.45 });
[-1.9, 0, 1.9].forEach((x, bi) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.35, 8.6), bedMat);
  b.geometry.translate(0, 0.175, 0);
  b.position.set(x, 0.15, 0); b.castShadow = b.receiveShadow = true;
  gh.add(b); beds.push(b);
  const d = rod(V(x, 0.53, -4.2), V(x, 0.53, 4.2), 0.025, dripMat); gh.add(d); drips.push(d);
  for (let k = 0; k < 7; k++) {
    const z = -3.6 + k * 1.2;
    const p = new THREE.Group();
    p.add(rod(V(0, 0, 0), V(0, 1.1, 0), 0.03, leafMats[1]));
    for (let j = 0; j < 4; j++) {
      const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22 + rand() * .08, 0), leafMats[(j + k) % 3]);
      lf.position.set((rand() - .5) * .35, 0.35 + j * 0.24, (rand() - .5) * .35); lf.castShadow = true; p.add(lf);
    }
    const fr = new THREE.Group();
    for (let j = 0; j < 3; j++) {
      const f = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), fruitMat);
      f.position.set((rand() - .5) * .4, 0.4 + rand() * 0.5, (rand() - .5) * .4); fr.add(f);
    }
    p.add(fr); fruits.push(fr);
    p.position.set(x, 0.5, z);
    gh.add(p); plants.push(p);
    // trellis string
    gh.add(Object.assign(rod(V(x, 0.5, z), V(x, SIDE, z), 0.006, M('#e8e2d0')), { userData: { string: true } }));
  }
});
const strings = gh.children.filter(c => c.userData.string);

// water tank on stand
const tank = new THREE.Group();
const tankBody = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1, 18), M('#2a6fb0', { roughness: 0.5, flatShading: false }));
tankBody.position.y = 2.1; tankBody.castShadow = true; tank.add(tankBody);
[[-.4, -.4], [.4, -.4], [-.4, .4], [.4, .4]].forEach(([a, b]) => tank.add(rod(V(a, 0, b), V(a, 1.6, b), 0.05, bambooMat)));
tank.add(rod(V(0, 1.6, 0), V(2.6, 0.55, -.4), 0.03, dripMat));
tank.position.set(-4.6, 0, 5.4);
scene.add(tank);

// ---------- Bangladesh village homestead (rural track) ----------
const village = new THREE.Group(); scene.add(village);
function palm(x, z, h) {
  const g = new THREE.Group();
  const lean = (rand() - .5) * 1.2;
  g.add(rod(V(0, 0, 0), V(lean, h, lean * .5), 0.16, M('#7a6248')));
  const fronds = M('#4f8a34', { side: THREE.DoubleSide });
  for (let k = 0; k < 8; k++) {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.35, 3.2, 3), fronds);
    f.geometry.translate(0, 1.6, 0);
    f.position.set(lean, h, lean * .5);
    f.rotation.set(Math.PI / 2.4, k * Math.PI / 4, 0, 'YXZ');
    f.scale.z = 0.25; f.castShadow = true; g.add(f);
  }
  for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), M('#6b8a2e')); c.position.set(lean + Math.cos(k * 1.6) * .3, h - .25, lean * .5 + Math.sin(k * 1.6) * .3); g.add(c); }
  g.position.set(x, 0, z); return g;
}
function banana(x, z) {
  const g = new THREE.Group();
  g.add(rod(V(0, 0, 0), V(0, 1.6, 0), 0.14, M('#7f9a45')));
  const lm = M('#5fa83c', { side: THREE.DoubleSide });
  for (let k = 0; k < 6; k++) {
    const l = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 2.2), lm);
    l.geometry.translate(0, 1.1, 0);
    l.position.y = 1.5; l.rotation.set(0.9 + rand() * .4, k * 1.05, 0, 'YXZ'); l.castShadow = true; g.add(l);
  }
  g.position.set(x, 0, z); return g;
}
// tin-roof homestead house
const house = new THREE.Group();
const wallMat = M('#b88d5e');
const hw = new THREE.Mesh(new THREE.BoxGeometry(6, 2.4, 4), wallMat); hw.position.y = 1.2; hw.castShadow = hw.receiveShadow = true; house.add(hw);
const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.5, 4.6), M('#9b8a76')); plinth.position.y = 0.25; house.add(plinth);
const tinMat = M('#8e9aa4', { metalness: 0.5, roughness: 0.45, side: THREE.DoubleSide });
house.add(quad([V(-3.4, 2.3, -2.5), V(3.4, 2.3, -2.5), V(3.4, 3.6, 0), V(-3.4, 3.6, 0)], tinMat));
house.add(quad([V(3.4, 2.3, 2.5), V(-3.4, 2.3, 2.5), V(-3.4, 3.6, 0), V(3.4, 3.6, 0)], tinMat));
house.add(quad([V(-3, 2.4, 2), V(3, 2.4, 2), V(0, 3.6, 2.01)], wallMat), quad([V(3, 2.4, -2), V(-3, 2.4, -2), V(0, 3.6, -2.01)], wallMat));
const door2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.8, 0.05), M('#5b3b22')); door2.position.set(0, 0.9 + .25, 2.02); house.add(door2);
house.position.set(-14, 0, -9); house.rotation.y = 0.5; village.add(house);
// pond with a ghat
const pond = new THREE.Mesh(new THREE.CircleGeometry(4.5, 32), new THREE.MeshStandardMaterial({ color: '#3f6f73', roughness: 0.15, metalness: 0.1 }));
pond.rotation.x = -Math.PI / 2; pond.position.set(14, 0.03, -12); pond.scale.set(1.4, 1, 1); village.add(pond);
// haystack and bamboo fence
const hay = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.6, 10), M('#d9b45a')); hay.position.set(-9, 1.3, -14); hay.castShadow = true; village.add(hay);
for (let i = 0; i < 26; i++) village.add(rod(V(-9 + i * .7, 0, 15), V(-9 + i * .7, 1.1, 15), 0.04, M('#b8955a')));
village.add(rod(V(-9, .8, 15), V(9, .8, 15), 0.03, M('#b8955a')), rod(V(-9, .4, 15), V(9, .4, 15), 0.03, M('#b8955a')));
[[-11, 4], [-12, -2], [-17, -4], [11, 3], [16, -4], [9, -18], [-6, -17], [19, 8], [-19, 9], [4, -20]].forEach(([x, z]) => village.add(palm(x, z, 6 + rand() * 3)));
[[-10, -5], [-8.5, -6.5], [-16.5, -12.5], [-11, -13], [8, 6], [9.5, 7.5]].forEach(([x, z]) => village.add(banana(x, z)));

// ---------- Dhaka rooftop (city track) ----------
const city = new THREE.Group(); scene.add(city);
const ROOF_DROP = 28;
function windowTex(base, win) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 64, 64);
  x.fillStyle = win; x.fillRect(10, 14, 18, 22); x.fillRect(36, 14, 18, 22);
  x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, 44, 64, 4);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function building(w, h, d, x, topY, z, base, win) {
  const t = windowTex(base, win); t.repeat.set(Math.max(1, Math.round(w / 3)), Math.max(1, Math.round(h / 3)));
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
  m.position.set(x, topY - h / 2, z); m.castShadow = m.receiveShadow = true; return m;
}
// our building: roof slab top at y = 0
city.add(building(18, ROOF_DROP, 22, 0, -0.05, 0, '#cfc6b6', '#41505a'));
const slab = new THREE.Mesh(new THREE.BoxGeometry(18, 0.3, 22), M('#a9a39a')); slab.position.y = -0.1; slab.receiveShadow = true; city.add(slab);
const paraMat = M('#d8d0c2');
[[0, 11, 18, .25], [0, -11, 18, .25], [9, 0, .25, 22], [-9, 0, .25, 22]].forEach(([x, z, w, d]) => { const p = new THREE.Mesh(new THREE.BoxGeometry(w, 1.0, d), paraMat); p.position.set(x, 0.5, z); p.castShadow = p.receiveShadow = true; city.add(p); });
// stair room (chilekotha) with the black overhead tank on top
const stair = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.8, 3.6), M('#d3c9b8')); stair.position.set(-6.5, 1.4, -8); stair.castShadow = true; city.add(stair);
const sdoor = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2, 0.05), M('#6c4a2c')); sdoor.position.set(-6.5, 1, -6.18); city.add(sdoor);
const roofTank = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.6, 20), M('#1d1f21', { roughness: 0.5, flatShading: false })); roofTank.position.set(-6.5, 3.6, -8); roofTank.castShadow = true; city.add(roofTank);
city.add(rod(V(-6.5, 2.8, -6.4), V(-4.2, 0.6, 3.5), 0.03, M('#e6e6e6')));
// clothes line and a few potted plants by the parapet
city.add(rod(V(5, 1.6, -10.5), V(5, 1.6, -4), 0.01, M('#dddddd')));
for (let i = 0; i < 7; i++) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(.28, .22, .45, 10), M('#a8532f')); pot.position.set(8.3, .22, -9 + i * 1.6); city.add(pot); const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(.35, 0), leafMats[i % 3]); lf.position.set(8.3, .7, -9 + i * 1.6); city.add(lf); }
// neighbouring Dhaka buildings
const palette = [['#d9cbb2', '#3b4650'], ['#e3d9c8', '#2f3a44'], ['#c7b9a6', '#35424c'], ['#e6c9a8', '#3a3f45'], ['#b9c4c9', '#2c3640'], ['#e8e0d0', '#45515a']];
for (let i = 0; i < 46; i++) {
  const a = rand() * Math.PI * 2, r = 17 + rand() * 45;
  const x = Math.cos(a) * r, z = Math.sin(a) * r;
  const w = 8 + rand() * 10, d = 8 + rand() * 10, top = -14 + rand() * 22;
  const [b, wn] = palette[i % palette.length];
  const bl = building(w, top + ROOF_DROP + 2, d, x, top, z, b, wn); city.add(bl);
  if (rand() < 0.6) { const tk = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 1.3, 12), M(rand() < .5 ? '#1d1f21' : '#2f6aa8')); tk.position.set(x + (rand() - .5) * w * .5, top + .65, z + (rand() - .5) * d * .5); city.add(tk); }
}
// grow bags instead of beds on the roof
const bags = new THREE.Group(); gh.add(bags);
const bagMats = [M('#1e1e1e', { roughness: .7 }), M('#f0efe9', { roughness: .8 })];
[-1.9, 0, 1.9].forEach((x, bi) => { for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.27, 0.5, 12), bagMats[(bi + k) % 2]); b.geometry.translate(0, 0.25, 0); b.position.set(x, 0, -3.6 + k * 1.2); b.castShadow = true; bags.add(b); } });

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

// ---------- chapter keyframes ----------
// state: posts rafters roof vent net beds drip plants fruit shade heat bugs sun north traps
const S = (o) => Object.assign({ posts: 1, rafters: 1, roof: 1, vent: .3, net: 1, beds: 1, drip: 1, plants: 1, fruit: 1, shade: 0, heat: 0, bugs: 0, sun: 0, north: 0, traps: 1, orbit: 0 }, o);
const EMPTY = { posts: 0, rafters: 0, roof: 0, vent: 0, net: 0, beds: 0, drip: 0, plants: 0, fruit: 0, traps: 0 };
const KEYS = {
  hero:      { cam: [17, 8.5, 19], tgt: [0, 4.2, 0], st: S({}) },
  why:       { cam: [9, 4.2, 10.5], tgt: [0, 1.4, 0], st: S({ vent: .6 }) },
  plan:      { cam: [6, 17, 13], tgt: [0, 0, -1], st: S({ ...EMPTY, north: 1, sun: .2 }) },
  structure: { cam: [11, 5.5, 9], tgt: [0, 2, 0], st: S({ net: .0, beds: 0, drip: 0, plants: 0, fruit: 0, traps: 0, vent: .2, sun: .4 }) },
  climate:   { cam: [-11, 7, -6], tgt: [0, 2.6, 0], st: S({ beds: 0, drip: 0, plants: 0, fruit: 0, traps: 0, vent: 1, shade: 1, heat: 1, sun: 1 }) },
  soil:      { cam: [4.5, 5.5, 9.5], tgt: [-0.5, 0.4, 0], st: S({ plants: 0, fruit: 0, traps: 0, vent: .6, sun: .7 }) },
  crops:     { cam: [2.2, 2.2, 6.2], tgt: [0, 1, -1], st: S({ fruit: 1, traps: 0, vent: .6, sun: .6 }) },
  pests:     { cam: [-12, 4.2, 10], tgt: [0, 1.3, 0], st: S({ bugs: 1, vent: .4, sun: .5 }) },
  budget:    { cam: [0.01, 24, 2], tgt: [0, 0, 0], st: S({ sun: .8 }) },
  timeline:  { cam: [13, 4, -8], tgt: [0, 1.6, 0], st: S({ sun: .4 }) },
  checklist: { cam: [-12, 6, 10], tgt: [0, 1.6, 0], st: S({ sun: .2, orbit: 1 }) },
  faq:       { cam: [14, 9, 14], tgt: [0, 1.6, 0], st: S({ sun: .1, orbit: 1 }) },
  resources: { cam: [19, 11, 19], tgt: [0, 1.6, 0], st: S({ sun: 0, orbit: 1 }) },
};
const chapters = [...document.querySelectorAll('.chapter')].filter(c => KEYS[c.id]);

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
  { p: V(-1.6, 3.3, 3), ch: ['why','structure'], de: 'Stegplatten 4–6 mm', tde: 'Polycarbonat isoliert besser als Glas und ist bruchsicher. UV-Schutzseite nach außen einbauen.', en: 'UV film 150–200 µ', bn: 'ইউভি পলিথিন ১৫০–২০০ মা.', ten: 'UV-stabilised greenhouse film lasts 2–3 years. Plain polythene tears within one summer.', tbn: 'ইউভি-স্ট্যাবিলাইজড ফিল্ম ২–৩ বছর টেকে। সাধারণ পলিথিন এক গরমেই ছিঁড়ে যায়।', when: s => s.roof > .8 },
  { p: V(W, 1.2, 5), ch: ['structure'], de: 'Alu-Profil & Fundament', tde: 'Auf Stahlrahmen oder Punktfundamenten verankern, damit Herbststürme das Haus nicht anheben.', en: 'Bamboo post', bn: 'বাঁশের খুঁটি', ten: '2–3 ft deep, ends treated with coal tar and set on brick. Every 6–8 ft.', tbn: '২–৩ ফুট গভীরে, গোড়ায় আলকাতরা ও নিচে ইট। প্রতি ৬–৮ ফুটে।', when: s => s.posts > .8 },
  { p: V(W, 1.4, -2), ch: ['why','pests'], de: 'Seitenwand', tde: 'Wände ebenfalls aus Stegplatten. An warmen Tagen Tür und Fenster öffnen.', en: 'Insect net 40–50 mesh', bn: 'পোকা-রোধী নেট', ten: 'Keeps out whitefly, fruit fly and aphids. Bury the bottom edge 6 in into the soil.', tbn: 'সাদা মাছি, ফলের মাছি, জাবপোকা ঠেকায়। নিচের কিনারা ৬ ইঞ্চি মাটিতে পুঁতুন।', when: s => s.net > .8 },
  { p: V(-4.6, 2.7, 5.4), pcity: V(-6.5, 4.6, -8), ch: ['soil'], de: 'Regentonne', tde: '200–300 L am Fallrohr: weiches, temperiertes Gießwasser zum Nulltarif.', en: 'Gravity drip tank', bn: 'ড্রিপ ট্যাংক', ten: '200–500 L tank, 4–6 ft high, with a screen filter. Enough pressure for a small house.', tbn: '২০০–৫০০ লিটার ট্যাংক, ৪–৬ ফুট উঁচুতে, ছাঁকনি সহ। ছোট ঘরের জন্য যথেষ্ট চাপ।', when: s => s.drip > .6 },
  { p: V(1.9, 0.55, -3.9), ch: ['soil','crops'], de: 'Beet mit Kompost', tde: '3–5 L Kompost pro m², Fruchtwechsel, alle 3–4 Jahre die obere Erde tauschen.', en: 'Raised bed', bn: 'উঁচু বেড', ten: '3–4 ft wide, 6–9 in high, compost mixed in, solarised for 3–4 weeks.', tbn: '৩–৪ ফুট চওড়া, ৬–৯ ইঞ্চি উঁচু, কম্পোস্ট মেশানো, ৩–৪ সপ্তাহ সোলারাইজ করা।', when: s => s.beds > .8 },
  { p: V(0, 1.6, 0), ch: ['crops'], de: 'Tomaten', tde: 'Ab Mitte April/Mai pflanzen, Ernte Juli–Oktober. Das Dach schützt vor Braunfäule.', en: 'Summer tomato', bn: 'গ্রীষ্মকালীন টমেটো', ten: 'Plant April–July with heat-tolerant varieties. First harvest in about 60–75 days.', tbn: 'এপ্রিল–জুলাইয়ে তাপসহিষ্ণু জাত রোপণ করুন। ৬০–৭৫ দিনে প্রথম ফসল।', when: s => s.plants > .8 },
  { p: V(-1, 1.8, -2), ch: ['pests'], de: 'Gelbtafel', tde: 'Zeigt Weiße Fliege früh an; dann Schlupfwespen als Nützlinge einsetzen.', en: 'Yellow sticky trap', bn: 'হলুদ আঠালো ফাঁদ', ten: 'One per 50–100 ft². Catches whitefly and aphids and warns you early.', tbn: 'প্রতি ৫০–১০০ বর্গফুটে ১টি। সাদা মাছি ও জাবপোকা ধরে, আগেভাগে সতর্ক করে।', when: s => s.traps > .8 && s.bugs > .3 },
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
let isDe = null, mode = null;
const BAMBOO = new THREE.Color('#c9a15f'), ALU = new THREE.Color('#c3c9ce');
const GI = new THREE.Color('#9da6ab');
function applyTheme(m) {
  mode = m; const de = m === 'de', cityM = m === 'city';
  isDe = de;
  bambooMat.color.copy(de ? ALU : cityM ? GI : BAMBOO); bambooMat.metalness = de || cityM ? 0.55 : 0; bambooMat.roughness = de || cityM ? 0.35 : 0.6;
  trees.visible = !cityM; trees.children.forEach(g => { g.visible = !(de && g.userData.bamboo); });
  village.visible = m === 'rural'; city.visible = cityM;
  ground.position.y = cityM ? -ROOF_DROP : 0;
  path.visible = !cityM;
  bedMat.color.set(cityM ? '#a14d31' : '#5a3b26');
  scene.fog.near = cityM ? 25 : 30; scene.fog.far = cityM ? 95 : 85;
  net.children.forEach(m => { m.material.map = de ? null : m.userData.map || m.material.map; if (!m.userData.map && !de) {} m.material.color.set(de ? '#eef6ff' : '#cfe9c0'); m.material.needsUpdate = true; });
  tankBody.material.color.set(de ? '#2f5a35' : '#2a6fb0');
  arrow.rotation.z = de ? -Math.PI / 2 : 0;
  arrow.position.set(de ? 8.2 : 0, 0.06, de ? 0 : -8.2);
  nsLine.rotation.z = de ? Math.PI / 2 : 0;
}
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function apply(s, t) {
  posts.forEach((p, i) => { p.scale.y = Math.max(0.001, stagger(s.posts, i % 13, 13)); p.visible = s.posts > 0.01; });
  rafters.forEach((r, i) => { r.scale.y = Math.max(0.001, stagger(s.rafters, i, rafters.length)); r.visible = s.rafters > 0.01; });
  roof.children.forEach(m => { m.material.opacity = 0.32 * s.roof; }); roof.visible = s.roof > 0.01;
  vent.position.y = RIDGE - 0.02 + 0.5 * s.vent; vent.visible = s.roof > 0.01;
  shadeMat.opacity = 0.55 * s.shade; shade.visible = s.shade > 0.01;
  net.children.forEach(m => { m.material.opacity = (isDe ? 0.22 : 0.38) * s.net; }); net.visible = s.net > 0.01;
  door.visible = s.posts > 0.6;
  beds.forEach((b, i) => { b.scale.y = Math.max(0.001, stagger(s.beds, i, 3)); b.visible = s.beds > 0.01 && mode !== 'city'; });
  bags.visible = s.beds > 0.01 && mode === 'city';
  bags.children.forEach((b, i) => { b.scale.y = Math.max(0.001, stagger(s.beds, i % 7, 7)); });
  pad.scale.y = 0.2 + 0.8 * s.posts; pad.visible = mode !== 'city';
  drips.forEach(d => { d.scale.y = Math.max(0.001, s.drip); d.visible = s.drip > 0.01; });
  tank.scale.setScalar(Math.max(0.001, ease(s.drip))); tank.visible = s.drip > 0.01 && mode !== 'city';
  plants.forEach((p, i) => { const k = stagger(s.plants, i % 7, 7); p.scale.setScalar(Math.max(0.001, k)); p.visible = s.plants > 0.01; p.rotation.y = Math.sin(t * 0.8 + i) * 0.05; });
  fruits.forEach((f, i) => { f.scale.setScalar(Math.max(0.001, stagger(s.fruit, i % 7, 7))); f.visible = s.fruit > 0.01; });
  strings.forEach(sg => { sg.visible = s.plants > 0.5; });
  traps.forEach(tp => { tp.visible = s.traps > 0.5; tp.scale.setScalar(Math.max(.001, s.traps)); });
  arrowMat.opacity = s.north; arrow.visible = nsLine.visible = s.north > 0.01;

  // sun: 0 = warm low golden hour, 1 = high white noon
  const sa = 0.25 + s.sun * 1.0;
  sun.position.set(Math.cos(sa) * 30 + 10, Math.sin(sa) * 32 + 4, -18 + s.sun * 4);
  sunBall.position.copy(sun.position).multiplyScalar(1.9);
  sun.color.set('#ffc98a').lerp(new THREE.Color('#fffaf0'), s.sun);
  sun.intensity = 2.1 + s.sun * 0.9;
  scene.background.copy(SKY_WARM).lerp(SKY_NOON, s.sun);
  scene.fog.color.copy(scene.background);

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

let activeId = 'hero', panelRect = null;
function updateHotspots() {
  const w = window.innerWidth, h = window.innerHeight;
  HS.forEach(hs => {
    const on = hs.when(st) && (exploring || hs.ch.includes(activeId));
    tmp.copy(isDe && hs.pde ? hs.pde : (mode === 'city' && hs.pcity) ? hs.pcity : hs.p).project(camera);
    const sx = (tmp.x * .5 + .5) * w, sy = (-tmp.y * .5 + .5) * h;
    const under = !exploring && panelRect && sx > panelRect.left - 150 && sx < panelRect.right + 10 && sy > panelRect.top - 20 && sy < panelRect.bottom + 20;
    const vis = on && !under && tmp.z < 1 && Math.abs(tmp.x) < 0.95 && Math.abs(tmp.y) < 0.92;
    hs.el.classList.toggle('show', vis);
    hs.el.style.pointerEvents = vis ? 'auto' : 'none';
    if (vis) hs.el.style.transform = `translate(${sx - 9}px, ${sy - 9}px)`;
  });
}

function frame() {
  const t = clock.getElapsedTime();
  const bc = document.body.classList;
  const m = bc.contains('lang-de') ? 'de' : bc.contains('track-city') ? 'city' : 'rural';
  if (m !== mode) applyTheme(m);
  const [i, j, k] = currentBlend();
  const A = KEYS[chapters[i].id], B = KEYS[chapters[j].id];
  lerpState(A.st, B.st, k);
  const near = k < 0.5 ? chapters[i] : chapters[j];
  if (near.id !== activeId) { activeId = near.id; }
  const pnl = near.querySelector('.panel');
  panelRect = (near.classList.contains('in') && activeId !== 'hero') ? pnl.getBoundingClientRect() : null;
  const sideOf = c => (window.innerWidth < 860 || exploring) ? 0 : c.classList.contains('side-right') ? 1 : c.classList.contains('side-left') ? -1 : 0;
  const goalShift = sideOf(chapters[i]) + (sideOf(chapters[j]) - sideOf(chapters[i])) * k;
  shift += (goalShift - shift) * (reduced ? 1 : 0.08);
  camera.setViewOffset(window.innerWidth, window.innerHeight, shift * window.innerWidth * 0.2, 0, window.innerWidth, window.innerHeight);
  apply(st, t);

  if (!exploring) {
    goalCam.set(...A.cam).lerp(tmp.set(...B.cam), k);
    goalTgt.set(...A.tgt).lerp(tmp.set(...B.tgt), k);
    if (st.orbit > 0 && !reduced) {
      const ang = t * 0.06 * st.orbit;
      const x = goalCam.x, z = goalCam.z;
      goalCam.x = x * Math.cos(ang) - z * Math.sin(ang);
      goalCam.z = x * Math.sin(ang) + z * Math.cos(ang);
    }
    mouse.sx += (mouse.x - mouse.sx) * 0.05; mouse.sy += (mouse.y - mouse.sy) * 0.05;
    if (!reduced) { goalCam.x += mouse.sx * 1.6; goalCam.y -= mouse.sy * 1.0; }
    const damp = reduced ? 1 : 0.08;
    curCam.lerp(goalCam, damp); curTgt.lerp(goalTgt, damp);
    camera.position.copy(curCam); camera.lookAt(curTgt);
  } else {
    controls.update();
    curCam.copy(camera.position); curTgt.copy(controls.target);
  }
  renderer.render(scene, camera);
  updateHotspots();
  requestAnimationFrame(frame);
}

window.__sceneReady = true;
camera.position.copy(curCam); camera.lookAt(curTgt);
frame();
setTimeout(() => document.getElementById('loader').classList.add('done'), 400);
