// Graphics helpers for the greenhouse scene: quality tier, procedural PBR textures
// (colour + normal maps generated in the browser, so there is nothing to download
// and no third-party licence to track), sky dome, foliage shapes.
import * as THREE from 'three';

export const MOBILE = window.innerWidth < 860 || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
export const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let savedGfx = null; try { savedGfx = localStorage.getItem('gh-gfx'); } catch (e) {}
const FORCE = new URLSearchParams(location.search).get('gfx') || savedGfx;   // ?gfx=high|low, or the reader's choice under Search & tools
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
// metres per texture tile for the materials that are mapped in world space (see seamless() below)
const TRI = { grass: 2, snow: 3.5, soil: 1.2, earth: 1.6, concrete: 2.2, plaster: 2.6, asphalt: 3.5, terracotta: 2.4, brick: 1.25, pavers: 1.2 };
const once = (k, f) => () => {
  if (!cache[k]) { cache[k] = f(); if (TRI[k]) cache[k].map.userData.tri = TRI[k]; }
  return cache[k];
};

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
    const w = .5 + .5 * Math.sin(u * Math.PI * 2 * 48), rust = sstep(.6, .8, fbm(u, v, 5, 4, 4, 81)) * (.6 + .4 * fbm(u, v, 24, 24, 2, 83)), g = fbm(u, v, 60, 60, 2, 82);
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
  // pavement slabs (Gehwegplatten) 30 × 30 cm: 4 × 4 per tile, sanded joints, a slight bevel, each slab a little different
  pavers: once('pavers', () => build((u, v) => {
    const N = 4, iu = Math.floor(u * N), iv = Math.floor(v * N), fu = fract(u * N), fv = fract(v * N);
    const tone = hash(iu, iv, 71), sp = fbm(u, v, 48, 48, 3, 72), n = fbm(u, v, 3, 3, 3, 73);
    const j = Math.min(fu, 1 - fu, fv, 1 - fv);
    if (j < .02) { const m = 128 + sp * 30; return [m, m - 1, m - 4, .05]; }
    const b = j < .055 ? .88 + .12 * (j - .02) / .035 : 1;
    const s = 200 + (tone - .5) * 20 + (sp - .5) * 16 + (n - .5) * 18;
    return [s * b, (s - 1) * b, (s - 5) * b, .45 + .45 * Math.min(1, (j - .02) / .035) + sp * .1];
  }, 3)),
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
  // one storey of a Dhaka building front (3.2 m wide, 3.1 m tall): plaster wall, two aluminium sliding windows behind
  // MS grilles, sills, stains under the sills, slab edge at the bottom
  facade: once('facade', () => build((u, v) => {
    const streak = fbm(u, v, 26, 2, 3, 141), g = fbm(u, v, 70, 70, 2, 142), damp = sstep(.55, .8, fbm(u, v, 3, 2, 3, 144));
    let s = 232 + (g - .5) * 14 - sstep(.5, .85, streak) * 22 - damp * 18, h = .6 + g * .1;
    let col = [s, s - 1, s - 5];
    if (v < .07) { const k = .8 + g * .05; col = [s * k, s * k, s * k * .98]; h = .8; } // slab edge
    for (const [a, b] of [[.12, .44], [.56, .88]]) {
      if (u > a && u < b && v > .26 && v < .78) {
        const fu = (u - a) / (b - a), fv = (v - .26) / .52;
        const frame = fu < .05 || fu > .95 || fv < .05 || fv > .95, meet = Math.abs(fu - .5) < .022;
        const bars = fract(fu * 9) < .1, rails = Math.abs(fv - .33) < .02 || Math.abs(fv - .66) < .02;
        const reveal = sstep(.86, 1, fv); // shadow of the sunshade and the window head inside the opening
        if (frame || meet) { col = [176, 180, 182]; h = .45; }
        else if (bars || rails) { col = [52, 54, 56]; h = .9; }
        else {
          const sky = mix(.3, 1, fv) * (.75 + .25 * vn(fu * 3 + a * 9, fv * 2, 3, 2, 143)), curtain = a < .5 ? .25 : .6;
          const c = fu < curtain && fv < .9 ? [150, 120, 96] : [44 + sky * 64, 58 + sky * 80, 70 + sky * 92];
          col = c.map(x => x * (1 - reveal * .55)); h = .15;
        }
      }
      if (u > a - .03 && u < b + .03 && v > .21 && v <= .26) { col = [s * .88, s * .88, s * .86]; h = .95; } // sill
      if (u > a - .02 && u < b + .02 && v > .1 && v <= .21) { const k = 1 - (1 - (.21 - v) / .11) * .16; col = [col[0] * k, col[1] * k, col[2] * k]; } // stain under sill
    }
    return [col[0], col[1], col[2], h];
  }, 3)),
  // one storey of a German apartment house (3.2 m wide, 3.1 m tall): smooth render, two tall white casement windows
  // with a cross mullion, stone sills and a thin string course at the floor line
  facadeDe: once('facadeDe', () => build((u, v) => {
    const g = fbm(u, v, 70, 70, 2, 151), streak = fbm(u, v, 24, 2, 3, 152);
    let s = 236 + (g - .5) * 10 - sstep(.6, .9, streak) * 12, h = .6 + g * .08;
    let col = [s, s - 2, s - 6];
    if (v < .05) { col = [s * .9, s * .89, s * .86]; h = .85; } // string course
    for (const [a, b] of [[.17, .41], [.59, .83]]) {
      if (u > a && u < b && v > .24 && v < .86) {
        const fu = (u - a) / (b - a), fv = (v - .24) / .62;
        const frame = fu < .07 || fu > .93 || fv < .05 || fv > .95 || Math.abs(fu - .5) < .03 || Math.abs(fv - .72) < .025;
        const reveal = sstep(.0, .12, fu) * sstep(1, .88, fu) * sstep(1, .9, fv);
        if (frame) { col = [238, 238, 234]; h = .5; }
        else { const sky = mix(.35, 1, fv) * (.8 + .2 * vn(fu * 3 + a * 9, fv * 2, 3, 2, 153)); col = [40 + sky * 60, 52 + sky * 74, 62 + sky * 90].map(x => x * (.6 + .4 * reveal)); h = .15; }
      }
      if (u > a - .025 && u < b + .025 && v > .2 && v <= .24) { col = [196, 190, 178]; h = .95; } // sill
      if (u > a - .015 && u < b + .015 && v >= .86 && v < .9) { col = [s * .93, s * .92, s * .9]; h = .7; } // lintel
    }
    return [col[0], col[1], col[2], h];
  }, 3))
};
// ---------- seamless world-space mapping ----------
// Projects the texture from the three world axes (triplanar) instead of using each mesh's own UVs, so a pattern runs
// on across neighbouring meshes and around corners without a seam and always at real size. On the quality tier each
// sample is also mixed with a shifted copy of itself, chosen by low-frequency noise, so large areas show no visible repeat.
const TP_VERT = `#include <worldpos_vertex>
  { vec4 tpw = vec4(transformed, 1.0); vec3 tpn = objectNormal;
  #ifdef USE_INSTANCING
    tpw = instanceMatrix * tpw; tpn = mat3(instanceMatrix) * tpn;
  #endif
    vTpPos = (modelMatrix * tpw).xyz; vTpNrm = mat3(modelMatrix) * tpn; }`;
const TP_FUNCS = `#include <clipping_planes_pars_fragment>
float tpH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float tpVN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(tpH(i), tpH(i + vec2(1.0, 0.0)), f.x), mix(tpH(i + vec2(0.0, 1.0)), tpH(i + vec2(1.0)), f.x), f.y); }
void tpSamp(vec2 uv, out vec4 c, out vec3 n) {
  vec2 dx = dFdx(uv), dy = dFdy(uv);
#ifdef TP_NOTILE
  float l = tpVN(uv * 0.45 + 7.3) * 8.0, ia = floor(l), f = fract(l);
  vec2 oa = sin(vec2(3.0, 7.0) * ia), ob = sin(vec2(3.0, 7.0) * (ia + 1.0));
  vec4 ca = textureGrad(map, uv + oa, dx, dy), cb = textureGrad(map, uv + ob, dx, dy);
  float b = smoothstep(0.2, 0.8, f - 0.1 * dot(ca.rgb - cb.rgb, vec3(1.0)));
  c = mix(ca, cb, b);
  n = mix(textureGrad(normalMap, uv + oa, dx, dy).xyz, textureGrad(normalMap, uv + ob, dx, dy).xyz, b) * 2.0 - 1.0;
#else
  c = textureGrad(map, uv, dx, dy); n = textureGrad(normalMap, uv, dx, dy).xyz * 2.0 - 1.0;
#endif
}`;
const TP_MAP = `vec3 tpWN;
  { vec3 nN = normalize(vTpNrm);
  #ifdef DOUBLE_SIDED
    nN *= gl_FrontFacing ? 1.0 : -1.0;
  #endif
    vec3 bw = pow(abs(nN), vec3(4.0)); bw /= bw.x + bw.y + bw.z;
    vec3 p = vTpPos * tpScale;
    vec4 cx, cy, cz; vec3 nx, ny, nz;
    tpSamp(p.zy, cx, nx); tpSamp(p.xz + 0.37, cy, ny); tpSamp(p.xy + 0.71, cz, nz);
    diffuseColor *= cx * bw.x + cy * bw.y + cz * bw.z;
    nx.xy *= normalScale; ny.xy *= normalScale; nz.xy *= normalScale;
    nx = vec3(nx.xy + nN.zy, abs(nx.z) * nN.x); ny = vec3(ny.xy + nN.xz, abs(ny.z) * nN.y); nz = vec3(nz.xy + nN.xy, abs(nz.z) * nN.z);
    tpWN = normalize(nx.zyx * bw.x + ny.xzy * bw.y + nz.xyz * bw.z); }`;
// metres: size of one texture tile in the world. The material needs both map and normalMap.
export function seamless(mat, metres) {
  mat.defines = Object.assign(mat.defines || {}, HQ ? { TP_NOTILE: '' } : {});
  mat.onBeforeCompile = sh => {
    sh.uniforms.tpScale = { value: 1 / metres };
    sh.vertexShader = 'varying vec3 vTpPos;\nvarying vec3 vTpNrm;\n' + sh.vertexShader.replace('#include <worldpos_vertex>', TP_VERT);
    sh.fragmentShader = 'uniform float tpScale;\nvarying vec3 vTpPos;\nvarying vec3 vTpNrm;\n' + sh.fragmentShader
      .replace('#include <clipping_planes_pars_fragment>', TP_FUNCS)
      .replace('#include <map_fragment>', TP_MAP)
      .replace('#include <normal_fragment_maps>', 'normal = normalize((viewMatrix * vec4(tpWN, 0.0)).xyz);');
  };
  mat.customProgramCacheKey = () => 'tp' + (HQ ? 1 : 0);
  return mat;
}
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
    cloud: { value: .5 }, time: { value: 0 }, sunSize: { value: 1 }, night: { value: 0 }
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      uniform vec3 top, horizon, sunCol, sunDir; uniform float cloud, time, sunSize, night; varying vec3 vDir;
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
        if (night > 0.01) { vec2 sp = d.xz / (d.y + 0.4) * 150.0; float stv = h21(floor(sp));
          col += vec3(0.85, 0.92, 1.0) * step(0.9972, stv) * (0.5 + 0.5 * fract(stv * 91.7)) * smoothstep(0.03, 0.35, d.y) * night * (1.0 - c * fade) * 1.4; }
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

// ---------- leaves: alpha-cut leaf textures painted on a canvas ----------
// Cards with these textures replace the smooth "blob" foliage: crowns, crops, palms, bananas.
export const uWind = { value: 0 };
const LS = MOBILE ? 256 : 512;
function prng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// one leaf, base at (0,0), tip at (0,-len); serr gives a toothed edge
function leafShape(x, len, w, serr, rnd, round = .8) {
  const n = 16, pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, tooth = serr ? (i % 2 ? serr : -serr * .4) * (0.6 + rnd() * .8) : 0;
    pts.push([w * Math.sin(Math.PI * Math.pow(t, round)) * (1 + tooth), -len * t]);
  }
  x.beginPath(); x.moveTo(0, 0);
  pts.forEach(([a, b]) => x.lineTo(a, b));
  for (let i = pts.length - 1; i >= 0; i--) x.lineTo(-pts[i][0], pts[i][1]);
  x.closePath();
}
function paintLeaf(x, len, w, serr, [h, s, l], rnd, veins = 5, round) {
  leafShape(x, len, w, serr, rnd, round);
  const g = x.createLinearGradient(-w, 0, w, -len * .3);
  g.addColorStop(0, `hsl(${h},${s}%,${l - 7}%)`); g.addColorStop(.5, `hsl(${h + 5},${s + 8}%,${l + 5}%)`); g.addColorStop(1, `hsl(${h - 3},${s}%,${l - 11}%)`);
  x.fillStyle = g; x.fill();
  x.strokeStyle = `hsla(${h + 12},${s - 12}%,${l + 22}%,.6)`; x.lineWidth = Math.max(1, w * .07);
  x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -len * .96); x.stroke();
  x.lineWidth = Math.max(.6, w * .028);
  for (let i = 1; i <= veins; i++) { const y = -len * i / (veins + 1.4); x.beginPath(); x.moveTo(0, y); x.quadraticCurveTo(w * .4, y - len * .04, w * .8, y - len * .1); x.moveTo(0, y); x.quadraticCurveTo(-w * .4, y - len * .04, -w * .8, y - len * .1); x.stroke(); }
}
export const LEAF = {
  // a cluster of broad leaves for tree crowns (mango / jackfruit / lime-like)
  cluster: once('lf-cluster', () => canvasTex(LS, LS, (x, S) => {
    const r = prng(11), k = S / 256;
    x.strokeStyle = '#5a4630'; x.lineWidth = 2 * k;
    for (let i = 0; i < 5; i++) { const a = r() * 6.28; x.beginPath(); x.moveTo(128 * k, 128 * k); x.lineTo((128 + Math.cos(a) * 80) * k, (128 + Math.sin(a) * 80) * k); x.stroke(); }
    for (let i = 0; i < 30; i++) {
      const a = r() * 6.28, d = 20 + r() * 78; x.save();
      x.translate((128 + Math.cos(a) * d * .9) * k, (128 + Math.sin(a) * d * .9) * k); x.rotate(a + Math.PI / 2 + (r() - .5) * .9);
      const lgt = 24 + i * .55 + r() * 6;
      paintLeaf(x, (34 + r() * 22) * k, (10 + r() * 5) * k, 0, [98 + r() * 18, 42 + r() * 14, lgt], r, 4, .75); x.restore();
    }
  })),
  // long narrow bamboo leaves
  bamboo: once('lf-bamboo', () => canvasTex(LS, LS, (x, S) => {
    const r = prng(21), k = S / 256;
    for (let i = 0; i < 34; i++) {
      x.save(); x.translate((60 + r() * 136) * k, (60 + r() * 150) * k); x.rotate((r() - .5) * 2.4 + Math.PI);
      paintLeaf(x, (60 + r() * 40) * k, (5 + r() * 3) * k, 0, [82 + r() * 14, 40 + r() * 15, 30 + r() * 14], r, 0, .55); x.restore();
    }
  })),
  // compound tomato leaf: rachis with toothed leaflets
  tomato: once('lf-tomato', () => canvasTex(LS, LS, (x, S) => {
    const r = prng(31), k = S / 256;
    x.strokeStyle = '#4f7a2f'; x.lineWidth = 3 * k;
    x.beginPath(); x.moveTo(128 * k, 254 * k); x.quadraticCurveTo(122 * k, 130 * k, 128 * k, 14 * k); x.stroke();
    const col = () => [100 + r() * 10, 45 + r() * 10, 27 + r() * 9];
    [[200, 1, 64], [150, .9, 70], [100, .8, 62], [58, .7, 52]].forEach(([y, s, ang]) => [-1, 1].forEach(sd => {
      x.save(); x.translate(127 * k, y * k); x.rotate(sd * ang * Math.PI / 180); paintLeaf(x, 62 * s * k, 20 * s * k, .22, col(), r, 4, .9); x.restore();
      x.save(); x.translate(127 * k, (y + 18) * k); x.rotate(sd * (ang + 30) * Math.PI / 180); paintLeaf(x, 22 * s * k, 8 * s * k, .2, col(), r, 2); x.restore();
    }));
    x.save(); x.translate(128 * k, 34 * k); paintLeaf(x, 30 * k, 15 * k, .22, col(), r, 3, .9); x.restore();
  })),
  // one broad, slightly ruffled leaf (lettuce, spinach, lamb's lettuce, amaranth), base at the bottom, pale so the material colour tints it
  broad: once('lf-broad', () => canvasTex(LS / 2, LS, (x, W, H) => {
    const r = prng(61); x.save(); x.translate(W / 2, H - 2); paintLeaf(x, H * .96, W * .44, .06, [92, 30, 74], r, 5, .95); x.restore();
  })),
  // pinnate palm frond, base at the bottom
  palm: once('lf-palm', () => canvasTex(LS / 4, LS, (x, W, H) => {
    const r = prng(41), k = H / 512;
    for (let i = 0; i < 44; i++) {
      const t = i / 44, y = H - (10 + t * 490) * k, len = (56 - t * 30) * k;
      [-1, 1].forEach(sd => { x.save(); x.translate(W / 2, y); x.rotate(sd * (1.05 - t * .3)); paintLeaf(x, len, 3.6 * k, 0, [78 + t * 10 + r() * 6, 45 + r() * 10, 30 + r() * 8 - t * 3], r, 0, .5); x.restore(); });
    }
    x.strokeStyle = '#7d8a3c'; x.lineWidth = 3 * k; x.beginPath(); x.moveTo(W / 2, H); x.lineTo(W / 2, 6 * k); x.stroke();
  })),
  // banana leaf with midrib, parallel veins and wind tears
  banana: once('lf-banana', () => canvasTex(LS / 4, LS, (x, W, H) => {
    const r = prng(51), k = H / 512;
    x.save(); x.translate(W / 2, H); paintLeaf(x, 500 * k, 60 * k, 0, [96, 52, 36], r, 0, .7); x.restore();
    x.strokeStyle = 'rgba(210,235,160,.35)'; x.lineWidth = 1;
    for (let y = 20; y < 500; y += 6) { x.beginPath(); x.moveTo(W / 2, H - y * k); x.lineTo(W * .05, H - (y + 22) * k); x.moveTo(W / 2, H - y * k); x.lineTo(W * .95, H - (y + 22) * k); x.stroke(); }
    x.strokeStyle = '#cbd98a'; x.lineWidth = 4 * k; x.beginPath(); x.moveTo(W / 2, H); x.lineTo(W / 2, 8 * k); x.stroke();
    x.globalCompositeOperation = 'destination-out'; x.lineWidth = 2.2 * k;
    for (let i = 0; i < 9; i++) { const y = (60 + r() * 400) * k, sd = r() < .5 ? -1 : 1; x.beginPath(); x.moveTo(W / 2 + sd * W * .5, y + 22 * k); x.lineTo(W / 2 + sd * W * (.06 + r() * .15), y); x.stroke(); }
  })),
};
// leaf material: alpha-cut, double-sided, sways a little in the wind
export function leafMat(tex, o = {}) {
  const { sway, ...rest } = o;
  const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: .45, alphaToCoverage: true, side: THREE.DoubleSide, roughness: .72, metalness: 0, envMapIntensity: .55, ...rest }); // soft leaf edges with MSAA
  const amp = sway === undefined ? .035 : sway;
  if (amp > 0 && !REDUCED) m.onBeforeCompile = sh => {
    sh.uniforms.uWind = uWind;
    sh.vertexShader = 'uniform float uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      `#include <begin_vertex>\n  vec4 wpL = modelMatrix * vec4(transformed, 1.0);\n  float swL = sin(uWind * 1.9 + wpL.x * 1.7 + wpL.z * 1.3 + wpL.y * 2.1) * ${amp.toFixed(3)};\n  transformed.x += swL; transformed.z += swL * .6; transformed.y += swL * .3;`);
  };
  return m;
}
// tree crown: many leaf-cluster cards on an ellipsoid, normals pointing outward for soft volume shading
export function foliage(r, mat, rnd, o = {}) {
  const g = new THREE.Group();
  const n = Math.round((o.n || 70) * (MOBILE ? .6 : 1)), card = (o.card || .8) * r, sq = o.squash || .85;
  const P = [], N = [], U = [], I = [];
  const c = new THREE.Vector3(), d = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), t = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const u1 = rnd() * 2 - 1, ph = rnd() * Math.PI * 2, s1 = Math.sqrt(1 - u1 * u1);
    d.set(s1 * Math.cos(ph), u1 * .85 + .15, s1 * Math.sin(ph)).normalize();
    const rr = r * (.5 + .5 * Math.sqrt(rnd()));
    c.set(d.x * rr, d.y * rr * sq, d.z * rr);
    t.set(rnd() - .5, rnd() - .5, rnd() - .5); a.crossVectors(t, d).normalize();
    const tilt = (rnd() - .5) * 1.3; b.crossVectors(d, a).normalize();
    const n2 = d.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(b, Math.sin(tilt)).normalize();
    b.crossVectors(n2, a).normalize();
    const sz = card * (.65 + rnd() * .6) / 2, o0 = P.length / 3;
    for (const [du, dv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const px = c.x + (a.x * du + b.x * dv) * sz, py = c.y + (a.y * du + b.y * dv) * sz, pz = c.z + (a.z * du + b.z * dv) * sz;
      P.push(px, py, pz);
      const l = Math.hypot(px, py / sq, pz) || 1; N.push(px / l, py / sq / l, pz / l);
      U.push((du + 1) / 2, (dv + 1) / 2);
    }
    I.push(o0, o0 + 1, o0 + 2, o0, o0 + 2, o0 + 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I);
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.userData.noAO = true; g.add(m);
  if (o.core) { const k = new THREE.Mesh(blob(r * .68), o.core); k.scale.y = sq; k.receiveShadow = true; g.add(k); }
  return g;
}
// bent strip (palm frond, banana leaf): base at the origin, runs along +z and droops; texture base at v = 0
export function strip(len, wid, droop, segs = 8, fold = .12) {
  const P = [], N = [], U = [], I = [];
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, z = len * t, y = -droop * t * t;
    const ny = 1, nz = 2 * droop * t / len; const l = Math.hypot(ny, nz);
    [[-1, 0], [0, 1], [1, 2]].forEach(([s]) => { P.push(s * wid / 2, y - Math.abs(s) * wid * fold, z); N.push(-s * .25, ny / l, nz / l); U.push((s + 1) / 2, t); });
    if (i < segs) { const o = i * 3; I.push(o, o + 4, o + 1, o, o + 3, o + 4, o + 1, o + 5, o + 2, o + 1, o + 4, o + 5); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
// rosette crop (salad, spinach, amaranth): n leaves fanning out from the soil, each a bent strip that rises and droops;
// local origin at the soil, texture base at v = 0
export function rosetteGeo(n, len, wid, rise, rnd, segs = 3) {
  const P = [], N = [], U = [], I = [];
  for (let i = 0; i < n; i++) {
    const ang = i * 2.4 + rnd() * .4, L = len * (.7 + rnd() * .45), Wd = wid * (.8 + rnd() * .35), rs = rise * (.75 + rnd() * .5) * (i < n / 3 ? 1.35 : 1);
    const dx = Math.cos(ang), dz = Math.sin(ang), wx = -dz * Wd / 2, wz = dx * Wd / 2, o0 = P.length / 3;
    for (let k = 0; k <= segs; k++) {
      const t = k / segs, h = L * (rs * t - t * t * .55), rr = L * t * (1 - rs * .35);
      const px = dx * rr, pz = dz * rr, w = Math.sin(Math.min(1, t * 1.6 + .15) * Math.PI * .5);
      P.push(px - wx * w, h, pz - wz * w, px + wx * w, h, pz + wz * w);
      N.push(dx * .3, 1, dz * .3, dx * .3, 1, dz * .3); U.push(0, t, 1, t);
    }
    for (let k = 0; k < segs; k++) { const o = o0 + k * 2; I.push(o, o + 1, o + 3, o, o + 3, o + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
// tomato-type crop: leaf cards in a spiral up a stem of height h (local origin at the soil)
export function cropGeo(h, rnd, nLeaves = 16, size = .5) {
  const P = [], N = [], U = [], I = [];
  const up = new THREE.Vector3(0, 1, 0), dir = new THREE.Vector3(), wv = new THREE.Vector3(), p = new THREE.Vector3(), nr = new THREE.Vector3();
  for (let i = 0; i < nLeaves; i++) {
    const t = i / (nLeaves - 1), y = .12 + t * (h - .15), ang = i * 2.4 + rnd() * .5;
    const L = size * (1.05 - t * .45) * (.85 + rnd() * .3), W = L * .75, rise = .55 - t * .25 + (rnd() - .5) * .3;
    dir.set(Math.cos(ang), 0, Math.sin(ang)); wv.crossVectors(dir, up).normalize().multiplyScalar(W / 2);
    const o0 = P.length / 3;
    for (let k = 0; k <= 2; k++) {
      const s = k / 2; p.set(dir.x * L * s, y + L * (rise * s - (s * s) * .45), dir.z * L * s);
      nr.copy(up).addScaledVector(dir, .35).normalize();
      P.push(p.x - wv.x, p.y - wv.y, p.z - wv.z, p.x + wv.x, p.y + wv.y, p.z + wv.z);
      N.push(nr.x, nr.y, nr.z, nr.x, nr.y, nr.z); U.push(0, s, 1, s);
    }
    for (let k = 0; k < 2; k++) { const o = o0 + k * 2; I.push(o, o + 1, o + 3, o, o + 3, o + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
