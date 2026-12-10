// Graphics helpers for the greenhouse scene: quality tier, procedural PBR textures
// (colour + normal maps generated in the browser, so there is nothing to download
// and no third-party licence to track), sky dome, foliage shapes.
import * as THREE from 'three';

export const MOBILE = window.innerWidth < 860 || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
export const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FORCE = new URLSearchParams(location.search).get('gfx');
export const HQ = FORCE === 'high' || (FORCE !== 'low' && !MOBILE && (navigator.hardwareConcurrency || 4) >= 4);
export const FORCED = !!FORCE;
const SIZE = MOBILE ? 256 : 512;

// ---------- tileable value noise ----------
function hash(ix, iy, seed) {
  let h = (Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function vn(x, y, px, py, seed) {
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
  const wx = i => ((i % px) + px) % px, wy = i => ((i % py) + py) % py;
  const a = hash(wx(x0), wy(y0), seed), b = hash(wx(x0 + 1), wy(y0), seed), c = hash(wx(x0), wy(y0 + 1), seed), d = hash(wx(x0 + 1), wy(y0 + 1), seed);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
// fbm with separate base frequencies per axis (integers keep it tileable)
function fbm(u, v, fx, fy, oct, seed) {
  let s = 0, a = .5, n = 0;
  for (let i = 0; i < oct; i++) { s += a * vn(u * fx, v * fy, fx, fy, seed + i * 17); n += a; a *= .5; fx *= 2; fy *= 2; }
  return s / n;
}
const fract = x => x - Math.floor(x);
const mix = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// fn(u, v) -> [r, g, b, height]; returns { map, normalMap }
function build(fn, strength = 2, size = SIZE) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const ctx = c.getContext('2d'), img = ctx.createImageData(size, size), d = img.data;
  const H = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const o = fn((x + .5) / size, 1 - (y + .5) / size), i = (y * size + x) * 4;
    d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; d[i + 3] = 255; H[y * size + x] = o[3];
  }
  ctx.putImageData(img, 0, 0);
  const n = document.createElement('canvas'); n.width = n.height = size;
  const nctx = n.getContext('2d'), nimg = nctx.createImageData(size, size), nd = nimg.data;
  const at = (x, y) => H[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
    const l = Math.hypot(dx, dy, 1), i = (y * size + x) * 4;
    nd[i] = (-dx / l * .5 + .5) * 255; nd[i + 1] = (dy / l * .5 + .5) * 255; nd[i + 2] = (1 / l * .5 + .5) * 255; nd[i + 3] = 255;
  }
  nctx.putImageData(nimg, 0, 0);
  const map = new THREE.CanvasTexture(c), normalMap = new THREE.CanvasTexture(n);
  map.colorSpace = THREE.SRGBColorSpace;
  [map, normalMap].forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; });
  return { map, normalMap };
}

const cache = {};
const once = (k, f) => () => cache[k] || (cache[k] = f());

export const T = {
  grass: once('grass', () => build((u, v) => {
    const n = fbm(u, v, 4, 4, 5, 1), f = fbm(u, v, 48, 48, 3, 2), b = vn(u * 160, v * 160, 160, 160, 3), dry = sstep(.55, .75, fbm(u, v, 3, 3, 3, 9));
    const t = n * .55 + f * .3 + b * .15;
    let r = mix(52, 118, t), g = mix(92, 158, t), bl = mix(34, 62, t);
    r = mix(r, 150, dry * .35); g = mix(g, 150, dry * .2); bl = mix(bl, 70, dry * .2);
    return [r, g, bl, f * .5 + b * .5];
  }, 2.5)),
  snow: once('snow', () => build((u, v) => {
    const n = fbm(u, v, 5, 5, 5, 21), f = vn(u * 200, v * 200, 200, 200, 22);
    const s = 232 + n * 20 + (f > .96 ? 6 : 0);
    return [s - 6 + n * 4, s - 2, Math.min(255, s + 4), n];
  }, 3)),
  soil: once('soil', () => build((u, v) => {
    const n = fbm(u, v, 10, 10, 5, 31), f = vn(u * 120, v * 120, 120, 120, 32);
    const st = f > .93 ? 40 : 0;
    return [mix(58, 112, n) + st, mix(38, 78, n) + st, mix(24, 50, n) + st, n * .7 + f * .3];
  }, 4)),
  earth: once('earth', () => build((u, v) => {
    const n = fbm(u, v, 8, 8, 5, 35), f = vn(u * 140, v * 140, 140, 140, 36);
    const st = f > .95 ? 30 : 0;
    return [mix(128, 176, n) + st, mix(96, 136, n) + st, mix(66, 98, n) + st, n * .6 + f * .4];
  }, 3)),
  concrete: once('concrete', () => build((u, v) => {
    const n = fbm(u, v, 3, 3, 5, 41), g = vn(u * 220, v * 220, 220, 220, 42), streak = fbm(u, v, 24, 2, 3, 43);
    const pore = g > .955 ? -34 : 0;
    const s = 214 + (n - .5) * 46 + (g - .5) * 12 + pore - sstep(.55, .8, streak) * 22;
    return [s, s - 2, s - 6, g * .5 + n * .3 + (pore ? -.5 : 0)];
  }, 2)),
  plaster: once('plaster', () => build((u, v) => {
    const n = fbm(u, v, 6, 6, 4, 51), g = fbm(u, v, 90, 90, 2, 52), streak = fbm(u, v, 30, 2, 3, 53);
    const s = 236 + (n - .5) * 16 + (g - .5) * 10 - sstep(.6, .85, streak) * 16;
    return [s, s - 1, s - 4, g];
  }, 1.6)),
  brick: once('brick', () => build((u, v) => {
    const rows = 16, cols = 8, row = Math.floor(v * rows), bu = fract(u * cols + (row % 2) * .5), bv = fract(v * rows);
    const id = Math.floor(u * cols + (row % 2) * .5) % cols, tone = hash(id, row, 61), sp = fbm(u, v, 64, 64, 3, 62);
    const mortar = bu < .05 || bv < .11;
    if (mortar) { const m = 178 + sp * 24; return [m, m - 6, m - 16, .25 + sp * .1]; }
    const edge = Math.min(bu - .05, 1 - bu, bv - .11, 1 - bv) < .04 ? .85 : 1;
    return [(132 + tone * 52 + sp * 20) * edge, (62 + tone * 26 + sp * 12) * edge, (44 + tone * 16 + sp * 10) * edge, .75 + sp * .25];
  }, 3)),
  // light neutral clay pantiles: the material colour gives the hue
  rooftile: once('rooftile', () => build((u, v) => {
    const n = 8, bu = fract(u * n), bv = fract(v * n), tone = hash(Math.floor(u * n), Math.floor(v * n), 71);
    const sp = fbm(u, v, 40, 40, 3, 72), soot = sstep(.5, .8, fbm(u, v, 5, 5, 3, 73));
    const curve = Math.sin(bu * Math.PI), h = curve * .55 + (1 - bv) * .45;
    const lip = bv > .9 ? .62 : 1;
    const s = (188 + tone * 44 + sp * 18) * (.72 + curve * .28) * lip * (1 - soot * .22);
    return [s, s * .97, s * .94, h];
  }, 5)),
  tin: once('tin', () => build((u, v) => {
    const w = .5 + .5 * Math.sin(u * Math.PI * 2 * 16), rust = sstep(.56, .78, fbm(u, v, 8, 2, 4, 81)), g = fbm(u, v, 60, 60, 2, 82);
    const s = 150 + w * 40 + g * 14;
    return [mix(s - 6, 150, rust), mix(s, 86, rust), mix(s + 6, 52, rust), w];
  }, 5)),
  // light neutral planks: the material colour gives the hue
  wood: once('wood', () => build((u, v) => {
    const p = 6, pu = fract(u * p), tone = hash(Math.floor(u * p), 3, 91);
    const grain = fbm(u + tone, v, 96, 3, 4, 92), knot = sstep(.8, .9, fbm(u, v, 12, 6, 2, 93));
    const gap = pu < .035 || pu > .965;
    if (gap) return [70, 60, 50, 0];
    const s = 196 + tone * 34 + (grain - .5) * 46 - knot * 50;
    return [s, s * .94, s * .84, .6 + grain * .4];
  }, 2.5)),
  asphalt: once('asphalt', () => build((u, v) => {
    const n = fbm(u, v, 4, 4, 4, 101), g = vn(u * 240, v * 240, 240, 240, 102);
    const s = 58 + n * 22 + (g > .9 ? 44 : g * 10);
    return [s, s, s + 3, g];
  }, 3)),
  terracotta: once('terracotta', () => build((u, v) => {
    const n = 8, bu = fract(u * n), bv = fract(v * n), tone = hash(Math.floor(u * n), Math.floor(v * n), 111);
    const sp = fbm(u, v, 48, 48, 3, 112), stain = sstep(.5, .8, fbm(u, v, 3, 3, 4, 113));
    const grout = bu < .05 || bv < .05 || bu > .95 || bv > .95;
    if (grout) { const m = 128 + sp * 26; return [m, m - 8, m - 16, .15]; }
    const k = 1 - stain * .3;
    return [(158 + tone * 40 + sp * 18) * k, (82 + tone * 22 + sp * 10) * k, (58 + tone * 16 + sp * 8) * k, .8 + sp * .2];
  }, 3)),
  // light neutral culm with node rings: the material colour gives the hue
  bamboo: once('bamboo', () => build((u, v) => {
    const bv = fract(v), ring = bv < .035 ? 1 : 0, near = sstep(.12, 0, bv) + sstep(.9, 1, bv);
    const st = fbm(u, v, 40, 2, 3, 121);
    const s = 232 + (st - .5) * 30 - ring * 110 - near * 20;
    return [s, s, s * .94, ring ? .1 : .6 + near * .4];
  }, 4, 256)),
  water: once('water', () => build((u, v) => { const n = fbm(u, v, 6, 6, 4, 131); return [128, 128, 128, n]; }, 6, 256)),
  // one storey of a building front: wall, two windows with frames, grilles and sills, slab edge
  facade: once('facade', () => build((u, v) => {
    const streak = fbm(u, v, 26, 2, 3, 141), g = fbm(u, v, 70, 70, 2, 142);
    let s = 232 + (g - .5) * 14 - sstep(.5, .85, streak) * 22, h = .6 + g * .1;
    let col = [s, s - 1, s - 4];
    if (v < .07) { const k = .78 + g * .06; col = [s * k, s * k, s * k]; h = .8; } // slab edge
    for (const [a, b] of [[.12, .44], [.56, .88]]) {
      if (u > a && u < b && v > .26 && v < .78) {
        const fu = (u - a) / (b - a), fv = (v - .26) / .52;
        const frame = fu < .07 || fu > .93 || fv < .06 || fv > .94 || Math.abs(fu - .5) < .03;
        if (frame) { col = [88, 74, 60]; h = .5; }
        else {
          const grille = fract(fv * 6) < .08;
          const sky = mix(.35, 1, fv) * (0.8 + 0.2 * vn(fu * 3 + a * 9, fv * 2, 3, 2, 143));
          col = grille ? [170, 172, 170] : [40 + sky * 60, 54 + sky * 78, 68 + sky * 92]; h = grille ? .35 : .2;
        }
      }
      if (u > a - .03 && u < b + .03 && v > .21 && v <= .26) { col = [s * .9, s * .9, s * .88]; h = .95; } // sill
      if (u > a - .02 && u < b + .02 && v > .1 && v <= .21) { const k = 1 - (1 - (.21 - v) / .11) * .14; col = [col[0] * k, col[1] * k, col[2] * k]; } // stain under sill
    }
    return [col[0], col[1], col[2], h];
  }, 3))
};
// a copy of a texture pair with its own repeat (shares the image)
export function rep(t, rx, ry) {
  const o = {};
  for (const k of ['map', 'normalMap']) { o[k] = t[k].clone(); o[k].repeat.set(rx, ry); o[k].needsUpdate = true; }
  return o;
}

// ---------- foliage: bumpy leaf masses with baked shading ----------
const blobBase = [];
for (let k = 0; k < 4; k++) {
  const g = new THREE.SphereGeometry(1, MOBILE ? 10 : 14, MOBILE ? 8 : 10), p = g.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const n = fbm(x * .5 + .5, z * .5 + .5 + y * .37, 3, 3, 3, 200 + k) + .35 * vn((x + y) * 3 + 9, (z - y) * 3 + 9, 64, 64, 210 + k);
    const s = .72 + n * .45;
    p.setXYZ(i, x * s, y * s * .92, z * s);
    const l = .55 + .45 * (y * .5 + .5) + (n - .6) * .35;
    col.push(l, l, l);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  blobBase.push(g);
}
let blobI = 0;
export function blob(r) { const g = blobBase[blobI++ % 4].clone(); g.scale(r, r, r); return g; }
export function crown(r, mat, rnd) {
  const g = new THREE.Group();
  const add = (rr, x, y, z) => { const m = new THREE.Mesh(blob(rr), mat); m.position.set(x, y, z); m.rotation.y = rnd() * 6; m.castShadow = true; m.receiveShadow = true; g.add(m); };
  add(r, 0, 0, 0);
  for (let k = 0; k < 4; k++) { const a = k * 1.6 + rnd() * .8; add(r * (.5 + rnd() * .2), Math.cos(a) * r * .62, (rnd() - .35) * r * .6, Math.sin(a) * r * .62); }
  return g;
}

// ---------- sky dome: gradient, sun disc with glow, drifting clouds ----------
export function makeSky() {
  const u = {
    top: { value: new THREE.Color('#5d8fc4') }, horizon: { value: new THREE.Color('#e9b98a') },
    sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color('#fff1c9') },
    cloud: { value: .5 }, time: { value: 0 }, sunSize: { value: 1 }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform vec3 top, horizon, sunCol, sunDir; uniform float cloud, time, sunSize; varying vec3 vDir;
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
        return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float s = 0.0, a = 0.5; for(int i=0;i<5;i++){ s += a*vn(p); p = p*2.03 + 7.1; a *= 0.5; } return s; }
      void main(){
        vec3 d = normalize(vDir);
        float y = max(d.y, 0.0);
        vec3 col = mix(horizon, top, pow(y, 0.42));
        float sd = max(dot(d, normalize(sunDir)), 0.0);
        col += sunCol * (pow(sd, 6.0) * 0.18 + pow(sd, 60.0) * 0.35) * sunSize;
        vec2 cp = d.xz / (d.y + 0.22) * 1.6 + vec2(time * 0.006, time * 0.002);
        float c = fbm(cp) ; c = smoothstep(1.22 - cloud * 0.6, 1.5 - cloud * 0.55, c + 0.42);
        float fade = smoothstep(0.02, 0.28, d.y);
        vec3 cc = mix(horizon, vec3(1.0), 0.6) + sunCol * pow(sd, 3.0) * 0.2;
        col = mix(col, cc, c * fade * 0.9);
        col += sunCol * pow(sd, 1400.0 / sunSize) * 14.0 * (1.0 - c * fade);
        if (d.y < 0.0) col = mix(horizon, horizon * 0.55, min(1.0, -d.y * 3.0));
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(170, 32, 20), mat);
  mesh.frustumCulled = false; mesh.userData.noAO = true; mesh.renderOrder = -10;
  return { mesh, u };
}
