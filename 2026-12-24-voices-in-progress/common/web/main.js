// Toon engine: toon materials, ink from normal+depth, painted world, billboard cards, grade.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as P from './paint.js';
import * as C from './chars.js';
const { drawPerson, drawDog, CAST } = C;
import { buildStory } from './story.js';
import { drawOverlay } from './overlay.js';

const W = 1080, H = 1920;
const glc = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const colorRT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const ndRT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 0, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 3000);
scene.fog = new THREE.Fog(0xcfe9f5, 60, 700);

// ---------- toon materials ----------
const grad = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 255, 255, 255, 255]), 2, 1, THREE.RGBAFormat);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
function toon(o = {}) {
  const m = new THREE.MeshToonMaterial({ color: o.color ?? 0xffffff, map: o.map || null, gradientMap: grad, side: o.side ?? THREE.FrontSide });
  if (o.alphaTest) { m.alphaTest = o.alphaTest; }
  if (o.emissive) { m.emissive = new THREE.Color(o.emissive); m.emissiveIntensity = o.ei ?? 1; }
  if (o.transparent) { m.transparent = true; m.opacity = o.opacity ?? 0.5; m.depthWrite = false; }
  return m;
}
const basic = (o) => new THREE.MeshBasicMaterial(o);

// ---------- ink contract: normal+depth materials ----------
const ndVert = `
#include <common>
varying vec3 vN; varying float vD; varying vec2 vUv;
uniform mat3 uvT;
void main(){
  vUv = (uvT * vec3(uv,1.0)).xy;
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <project_vertex>
  vN = normalize(transformedNormal); vD = -mvPosition.z;
}`;
const ndFrag = `
uniform sampler2D map; uniform float useMap; uniform float isCard; uniform float flatN; uniform float aTest;
varying vec3 vN; varying float vD; varying vec2 vUv;
void main(){
  if(useMap>0.5){ if(texture2D(map,vUv).a < aTest) discard; }
  vec3 n = normalize(vN) * (gl_FrontFacing ? 1.0 : -1.0);
  if(flatN>0.5) n = vec3(0.0,0.0,1.0);
  if(isCard>0.5) n = vec3(0.0);
  gl_FragColor = vec4(n, vD/1000.0);
}`;
const ndCache = new Map();
function ndMat(m, kind) {
  const map = (m.alphaTest > 0 || kind === 'card') ? m.map : null;
  const key = (map ? map.uuid : 'none') + kind + m.side + (m.alphaTest || 0);
  let r = ndCache.get(key);
  if (!r) {
    r = new THREE.ShaderMaterial({
      vertexShader: ndVert, fragmentShader: ndFrag, side: m.side,
      uniforms: { map: { value: map }, useMap: { value: map ? 1 : 0 }, isCard: { value: kind === 'card' ? 1 : 0 }, flatN: { value: kind === 'flat' ? 1 : 0 }, aTest: { value: m.alphaTest || 0.5 }, uvT: { value: new THREE.Matrix3() } },
    });
    ndCache.set(key, r);
  }
  if (map) { map.updateMatrix(); r.uniforms.uvT.value.copy(map.matrix); }
  return r;
}

// ---------- helpers ----------
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
function mesh(geo, mat, o = {}) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true;
  if (o.nd) m.userData.nd = o.nd;
  return m;
}
function add(parent, geo, mat, pos, rot, o) {
  const m = mesh(geo, mat, o);
  if (pos) m.position.set(pos[0], pos[1], pos[2]);
  if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
  parent.add(m); return m;
}
// box with constant texel density: uv scaled by face size
function tbox(w, h, d, density = 0.5) {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv, n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i));
    const su = nx > 0.5 ? d : w, sv = ny > 0.5 ? d : h;
    uv.setXY(i, uv.getX(i) * su * density, uv.getY(i) * sv * density);
  }
  return g;
}
function planeUV(w, h, density) { const g = new THREE.PlaneGeometry(w, h); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * density, uv.getY(i) * h * density); return g; }

await document.fonts.ready;
for (const f of ['48px "Luckiest Guy"', '800 48px "Baloo Chettan 2"', '48px Bangers']) { try { await document.fonts.load(f, 'AB മൂസ'); } catch (e) {} }

// ---------- textures ----------
P.setSeed(7);
const T = {
  road: P.road(), lat: P.laterite(), grass: P.grass(), paddy: P.paddy(), plaster: P.plaster(), plasterB: P.plaster('#e9f1f0', '#a9bcbc'), plasterY: P.plaster('#f6dc8a', '#c9a858'),
  tiles: P.tiles(), planks: P.planks(), weave: P.weave(), trunk: P.trunk(), frond: P.frond(), water: P.water(), back: P.water('#2f8a7a', '#7fd8c0', '#1f6a5e'), sea: P.water('#2a6fae', '#8fc8f0', '#1d4f86'),
  tea: P.tea(), stone: P.stone(), corr: P.corrugated(), conc: P.concrete(), hill: P.hill(), hillB: P.hill('#3f7f5a', '#356e4c', '#4f9268'), hillMist: P.hill('#6f9f86', '#62907a', '#80ad95'),
  cloud: P.cloud(), puff: P.puff(), chilli: P.puff('#e8432c', '#b52a1c'), dust: P.puff('#e8c9a0', '#c4a078'), blob: P.blob(), stripe: P.stripes(), splat: P.splat(), oil: P.oil(),
};

// ---------- sky ----------
const skyMat = new THREE.ShaderMaterial({
  uniforms: { top: { value: new THREE.Color(0x4aa3e8) }, hor: { value: new THREE.Color(0xcfe9f5) }, sunDir: { value: V(0, 1, 0) }, sunCol: { value: new THREE.Color(1, 1, 1) } },
  vertexShader: `varying vec3 vW; void main(){ vW = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
  fragmentShader: `uniform vec3 top, hor, sunCol, sunDir; varying vec3 vW; void main(){ float h = clamp(vW.y,0.0,1.0); vec3 c = mix(hor, top, pow(h,0.55)); float s = max(dot(normalize(vW), normalize(sunDir)),0.0); c += sunCol*pow(s,60.0)*0.6; gl_FragColor = linearToOutputTexel(vec4(c,1.0)); }`,
  side: THREE.BackSide, depthWrite: false, fog: false,
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(2500, 32, 16), skyMat); sky.renderOrder = -10; sky.userData.nd = 'hide'; scene.add(sky);
const clouds = new THREE.Group(); scene.add(clouds);
for (let i = 0; i < 14; i++) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: T.cloud, transparent: true, alphaTest: 0.3, fog: false, depthWrite: false }));
  const a = i / 14 * Math.PI * 2 + P.rnd() * 0.3, d = 1500 + P.rnd() * 400, s = 260 + P.rnd() * 240;
  m.position.set(Math.cos(a) * d, 140 + P.rnd() * 260, Math.sin(a) * d); m.scale.set(s, s, 1); m.userData.nd = 'hide'; m.renderOrder = -9;
  clouds.add(m);
}

// ---------- lights ----------
const hemi = new THREE.HemisphereLight(0xbfe3ff, 0x6a8a4a, 1.1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03;
const sc = sun.shadow.camera; sc.left = -28; sc.right = 28; sc.top = 28; sc.bottom = -28; sc.near = 1; sc.far = 260;
scene.add(sun); scene.add(sun.target);
const lamp = new THREE.PointLight(0xffc880, 0, 30, 1.5); scene.add(lamp);

const LIGHTS = {
  day: { az: 145, el: 52, sun: 0xfff1dc, si: 2.3, hs: 0xc4e6ff, hg: 0x7a9a5a, hi: 1.15, top: 0x3f97e6, hor: 0xd4ecf6, fog: 0xd4ecf6, fn: 70, ff: 750, card: 0xffffff, sat: 1.12, gain: 1.0 },
  golden: { az: 235, el: 13, sun: 0xffa860, si: 2.6, hs: 0xffcf9a, hg: 0x6a4a3a, hi: 0.95, top: 0xe2784a, hor: 0xffd39a, fog: 0xffcf96, fn: 60, ff: 620, card: 0xffe3c6, sat: 1.15, gain: 1.0 },
  mist: { az: 150, el: 40, sun: 0xeaf4f4, si: 1.3, hs: 0xdbe9ea, hg: 0x5a7a62, hi: 1.25, top: 0x9fbcc8, hor: 0xe2ecee, fog: 0xdde8ea, fn: 25, ff: 260, card: 0xf2f6f6, sat: 1.0, gain: 1.0 },
  dusk: { az: 255, el: 7, sun: 0xff8c70, si: 1.25, hs: 0x7a86c8, hg: 0x2c2838, hi: 0.95, top: 0x232a58, hor: 0xd07a78, fog: 0x8a6c86, fn: 40, ff: 420, card: 0xcfc6e0, sat: 1.05, gain: 1.0 },
  garage: { az: 200, el: 60, sun: 0xffe2b0, si: 0.9, hs: 0xffe6c0, hg: 0x5a4636, hi: 1.25, top: 0x2a2a38, hor: 0x5a5060, fog: 0x3a3440, fn: 60, ff: 400, card: 0xfff2dc, sat: 1.1, gain: 1.0 },
  night: { az: 28, el: 48, sun: 0xffe6c4, si: 1.75, hs: 0x8c9cf0, hg: 0x4a3a5a, hi: 1.15, top: 0x101a4c, hor: 0x5a4a98, fog: 0x453f86, fn: 45, ff: 420, card: 0xffffff, sat: 1.15, gain: 1.0 },
  sunrise: { az: 160, el: 11, sun: 0xffbe86, si: 2.5, hs: 0xffd6c0, hg: 0x6a6a4a, hi: 1.0, top: 0x5e8fd8, hor: 0xffc49c, fog: 0xffcda8, fn: 70, ff: 700, card: 0xfff0e2, sat: 1.15, gain: 1.0 },
};
let curLight = LIGHTS.day;
const cardTint = new THREE.Color(1, 1, 1);
function applyLight(name, focus) {
  const L = LIGHTS[name]; curLight = L;
  const az = L.az * Math.PI / 180, el = L.el * Math.PI / 180;
  const dir = V(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
  sun.color.set(L.sun); sun.intensity = L.si;
  sun.position.copy(focus).addScaledVector(dir, 120); sun.target.position.copy(focus); sun.target.updateMatrixWorld();
  hemi.color.set(L.hs); hemi.groundColor.set(L.hg); hemi.intensity = L.hi;
  skyMat.uniforms.top.value.set(L.top); skyMat.uniforms.hor.value.set(L.hor); skyMat.uniforms.sunDir.value.copy(dir); skyMat.uniforms.sunCol.value.set(L.sun);
  scene.fog.color.set(L.fog); scene.fog.near = L.fn; scene.fog.far = L.ff;
  cardTint.set(L.card);
  for (const c of clouds.children) c.material.color.set(name === 'night' ? 0x5a5fa8 : name === 'dusk' ? 0xb49ab8 : name === 'golden' ? 0xffe0c0 : name === 'sunrise' ? 0xffe4d4 : name === 'mist' ? 0xeef2f2 : 0xffffff);
}

// ---------- world ----------
const world = new THREE.Group(); scene.add(world);
const ZONES = {};
function zone(name) { const g = new THREE.Group(); g.name = name; world.add(g); ZONES[name] = g; return g; }
const M = {
  road: toon({ map: T.road }), lat: toon({ map: T.lat }), grass: toon({ map: T.grass }), paddy: toon({ map: T.paddy }),
  plaster: toon({ map: T.plaster }), plasterB: toon({ map: T.plasterB }), plasterY: toon({ map: T.plasterY }), tiles: toon({ map: T.tiles }), planks: toon({ map: T.planks }),
  weave: toon({ map: T.weave }), trunk: toon({ map: T.trunk }), frond: toon({ map: T.frond, alphaTest: 0.5, side: THREE.DoubleSide }),
  water: toon({ map: T.water }), back: toon({ map: T.back }), sea: toon({ map: T.sea }), tea: toon({ map: T.tea }), stone: toon({ map: T.stone }), corr: toon({ map: T.corr }), conc: toon({ map: T.conc }),
  hill: toon({ map: T.hill }), hillB: toon({ map: T.hillB }), hillMist: toon({ map: T.hillMist }),
  dark: toon({ color: 0x3a2a2a }), wood: toon({ color: 0x7a4a2a }), bund: toon({ color: 0x9a6a3a }), white: toon({ color: 0xf4f1ea }), blue: toon({ color: 0x3a6fc4 }), green: toon({ color: 0x2f8a46 }), red: toon({ color: 0xd8262e }),
};

function ground(g, mat, x0, x1, z0, z1, y = 0, dens = 0.25) {
  const w = x1 - x0, d = z0 - z1; const pg = new THREE.PlaneGeometry(w, d); pg.rotateX(-Math.PI / 2);
  const uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w * dens, uv.getY(i) * d * dens);
  pg.translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  const m = mesh(pg, mat, { cast: false }); g.add(m); return m;
}

// palm geometry variants (trunk group 0, fronds group 1)
function frondGeo(L, Wd, th0, k, yaw) {
  const pos = [], uv = [], idx = [], N = 8;
  for (let i = 0; i <= N; i++) {
    const s = L * i / N; const th = th0 + k * s / 2; const taper = Math.sin(Math.PI * Math.min(1, 0.15 + i / N * 0.95)) * 0.9 + 0.1;
    for (let j = 0; j < 2; j++) {
      const w = (j - 0.5) * Wd * taper;
      const x = Math.sin(th) * s, y = Math.cos(th) * s, z = w;
      const c = Math.cos(yaw), sn = Math.sin(yaw);
      pos.push(x * c + z * sn, y, -x * sn + z * c); uv.push(j, 1 - i / N);
    }
  }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function palmGeo(h, bend, seedv) {
  P.setSeed(seedv);
  const tg = new THREE.CylinderGeometry(0.15, 0.26, h, 8, 12); tg.translate(0, h / 2, 0);
  const p = tg.attributes.position, uv = tg.attributes.uv;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i); const t = y / h; p.setX(i, p.getX(i) + bend * t * t); uv.setY(i, uv.getY(i) * h / 1.2); }
  tg.computeVertexNormals();
  const top = V(bend, h, 0);
  const fr = [];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const yaw = i / n * Math.PI * 2 + P.rnd() * 0.4; const L = 3.6 + P.rnd() * 1.2;
    const f = frondGeo(L, 1.25, 0.5 + P.rnd() * 0.5, 0.55 + P.rnd() * 0.2, yaw); f.translate(top.x, top.y - 0.1, top.z); fr.push(f);
  }
  // nuts
  const nuts = new THREE.SphereGeometry(0.42, 8, 6); nuts.translate(top.x, top.y - 0.45, top.z);
  tg.clearGroups(); const trunk = mergeGeometries([tg, nuts]);
  const fronds = mergeGeometries(fr);
  return mergeGeometries([trunk, fronds], true);
}
const PALMS = [palmGeo(8.5, 1.4, 11), palmGeo(10.5, 2.4, 12), palmGeo(7, 0.6, 13)];
const palmMats = [M.trunk, M.frond];
function palms(g, list) {
  // list: [x,z,s,yaw,lean]
  for (let v = 0; v < 3; v++) {
    const items = list.filter((_, i) => i % 3 === v); if (!items.length) continue;
    const im = new THREE.InstancedMesh(PALMS[v], palmMats, items.length); im.castShadow = true; im.receiveShadow = true;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    items.forEach((it, i) => { e.set(0, it[3], it[4] || 0, 'YXZ'); q.setFromEuler(e); m4.compose(V(it[0], it[5] || 0, it[1]), q, V(it[2], it[2], it[2])); im.setMatrixAt(i, m4); });
    g.add(im);
  }
}
function scatterPalms(g, z0, z1, xs, density = 0.12, sd = 1) {
  P.setSeed(sd); const list = [];
  for (let z = z0; z > z1; z -= 1 / density) {
    for (const [xa, xb] of xs) { if (P.rnd() < 0.75) list.push([xa + P.rnd() * (xb - xa), z - P.rnd() * 6, 0.8 + P.rnd() * 0.45, P.rnd() * 6.28, (P.rnd() - 0.5) * 0.25]); }
  }
  palms(g, list); return list;
}
function house(g, x, z, rotY, o = {}) {
  const w = o.w || 7, d = o.d || 6, h = o.h || 3.2;
  const grp = new THREE.Group(); grp.position.set(x, o.y || 0, z); grp.rotation.y = rotY; g.add(grp);
  add(grp, tbox(w, h, d, 0.35), o.mat || M.plaster, [0, h / 2, 0]);
  const roof = new THREE.ConeGeometry(1, 1, 4, 1, false, Math.PI / 4); roof.scale((w + 1.6) / 1.41, o.rh || 2.4, (d + 1.6) / 1.41);
  const uv = roof.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4, uv.getY(i) * 2);
  add(grp, roof, M.tiles, [0, h + (o.rh || 2.4) / 2, 0]);
  add(grp, tbox(1.1, 2.1, 0.12), M.wood, [o.doorX || 0, 1.05, d / 2 + 0.03]);
  for (const s of [-1, 1]) { add(grp, tbox(1.1, 1.0, 0.1), M.blue, [s * w * 0.3, 1.8, d / 2 + 0.03]); add(grp, tbox(0.9, 0.8, 0.12), M.dark, [s * w * 0.3, 1.8, d / 2 + 0.04]); }
  return grp;
}
function poles(g, z0, z1, x, step = 40) {
  const n = Math.floor((z0 - z1) / step); const geo = mergeGeometries([tbox(0.22, 8, 0.22, 0.5).translate(0, 4, 0), tbox(1.8, 0.14, 0.14, 0.5).translate(0, 7.4, 0)]);
  const im = new THREE.InstancedMesh(geo, M.conc, n); const m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { m4.makeTranslation(x, 0, z0 - i * step); im.setMatrixAt(i, m4); }
  im.castShadow = true; g.add(im);
}
function hills(g, zc, spread, mat, sd, ring = [140, 420], count = 14, side = 0) {
  P.setSeed(sd);
  for (let i = 0; i < count; i++) {
    let x = (ring[0] + P.rnd() * (ring[1] - ring[0])) * (P.rnd() < 0.5 ? -1 : 1); if (side) x = Math.abs(x) * side;
    const z = zc - P.rnd() * spread + spread * 0.2, r = 50 + P.rnd() * 90;
    const s = new THREE.SphereGeometry(r, 24, 12); const uv = s.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * 8, uv.getY(j) * 4);
    const m = mesh(s, mat, { cast: false }); m.position.set(x, -r * 0.62, z); m.scale.y = 0.7 + P.rnd() * 0.4; g.add(m);
  }
}
function signTex(en, ml, o = {}) { return P.board([{ text: en, font: '72px "Luckiest Guy"', dy: 8 }, ...(ml ? [{ text: ml, font: '800 92px "Baloo Chettan 2"', dy: 6 }] : [])], o); }
function signboard(g, x, z, en, ml, o = {}) {
  const grp = new THREE.Group(); grp.position.set(x, 0, z); grp.rotation.y = o.rotY || 0; g.add(grp);
  const w = o.w || 4.2, h = o.h || 1.6, y = o.y || 3.0;
  for (const s of [-1, 1]) add(grp, tbox(0.14, y + h / 2, 0.14), M.conc, [s * w * 0.38, (y + h / 2) / 2, -0.05]);
  const t = signTex(en, ml, o);
  const front = mesh(new THREE.PlaneGeometry(w, h), toon({ map: t }), { cast: true }); front.position.set(0, y, 0.04); grp.add(front);
  const back = mesh(new THREE.PlaneGeometry(w, h), toon({ map: t }), { cast: false }); back.position.set(0, y, -0.04); back.rotation.y = Math.PI; grp.add(back);
  add(grp, tbox(w + 0.12, h + 0.12, 0.06), M.dark, [0, y, 0]);
  return grp;
}
function arch(g, z, en, ml, col = '#b8262e') {
  const grp = new THREE.Group(); grp.position.set(0, 0, z); g.add(grp);
  for (const s of [-1, 1]) {
    add(grp, tbox(1.3, 7.2, 1.3, 0.5), M.plasterY, [s * 6.4, 3.6, 0]);
    add(grp, tbox(1.7, 0.5, 1.7, 0.5), M.red, [s * 6.4, 7.45, 0]);
    add(grp, new THREE.ConeGeometry(0.9, 1.6, 4, 1, false, Math.PI / 4), M.red, [s * 6.4, 8.5, 0]);
  }
  const t = P.board([{ text: en, font: '70px "Luckiest Guy"', dy: 10 }, ...(ml ? [{ text: ml, font: '800 96px "Baloo Chettan 2"', dy: 4 }] : [])], { w: 1400, h: 330, bg: col, edge: '#ffd23f' });
  add(grp, tbox(13.4, 2.2, 0.7, 0.5), M.plasterY, [0, 6.6, 0]);
  const f = mesh(new THREE.PlaneGeometry(12.6, 1.95), toon({ map: t }), { cast: false }); f.position.set(0, 6.6, 0.37); grp.add(f);
  const b = mesh(new THREE.PlaneGeometry(12.6, 1.95), toon({ map: t }), { cast: false }); b.position.set(0, 6.6, -0.37); b.rotation.y = Math.PI; grp.add(b);
  return grp;
}

/*WORLD*/
// ---------- cards ----------
const cards = [];
class Card {
  constructor(w, h, pw, ph, draw) {
    this.w = w; this.h = h; this.draw = draw; this.key = '';
    this.canvas = document.createElement('canvas'); this.canvas.width = pw; this.canvas.height = ph; this.ctx = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2, 0);
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, alphaTest: 0.5, side: THREE.DoubleSide, color: 0xffffff });
    this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.userData.nd = 'card'; this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5 });
    this.mesh.rotation.order = 'YXZ';
    scene.add(this.mesh); cards.push(this);
    this.roll = 0; this.fixedYaw = null; this.forward = null; this.visible = false;
  }
  set(key, opts) {
    if (key !== this.key) { this.key = key; const g = this.ctx; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.canvas.width, this.canvas.height); g.scale(this.canvas.width / 400, this.canvas.height / (this.canvas.height * 400 / this.canvas.width)); this.draw(g, opts); this.tex.needsUpdate = true; }
  }
}
function personCard(kind, full) {
  const h = full ? 1.8 : 1.04, w = full ? 0.9 : 0.8;
  return new Card(w, h, 800, full ? 1600 : 1040, (g, o) => drawPerson(g, o));
}
function dogCard() { return new Card(0.74, 0.74, 800, 800, (g, o) => drawDog(g, o)); }
function q(v, s = 1) { return Math.round(v * s) / s; }

// puffs (smoke / chilli / dust) as billboard cards
class Puffs {
  constructor(texture, n) {
    this.items = [];
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: texture, alphaTest: 0.5, color: 0xffffff, side: THREE.DoubleSide }));
      m.userData.nd = 'card'; m.visible = false; scene.add(m); this.items.push(m);
    }
  }
  reset() { for (const m of this.items) m.visible = false; this.i = 0; }
  put(pos, size, rot = 0) { const m = this.items[this.i++]; if (!m) return; m.visible = true; m.position.copy(pos); m.scale.set(size, size, 1); m.userData.roll = rot; }
}

const blobs = [];
function blobShadow(sx, sz) { const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), new THREE.MeshBasicMaterial({ map: T.blob, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.userData.nd = 'hide'; m.renderOrder = 1; scene.add(m); blobs.push(m); return m; }

// ---------- actors ----------
const dust2 = null;
const actors = {};
/*ACTORS*/
const smoke = new Puffs(T.puff, 20), chilli = new Puffs(T.chilli, 1), dust = new Puffs(T.dust, 20);

// ---------- post ----------
const quadScene = new THREE.Scene(); const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const post = new THREE.ShaderMaterial({
  uniforms: { tColor: { value: colorRT.texture }, tND: { value: ndRT.texture }, res: { value: new THREE.Vector2(W, H) }, inkR: { value: 2.4 }, inkCol: { value: new THREE.Color(0x1a0e1c) },
    sat: { value: 1.1 }, gain: { value: 1 }, lift: { value: 0 }, vig: { value: 0.25 }, flash: { value: 0 }, tint: { value: new THREE.Color(1, 0, 0) }, tintAmt: { value: 0 }, dark: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.0,1.0); }`,
  fragmentShader: `
    uniform sampler2D tColor, tND; uniform vec2 res; uniform float inkR, sat, gain, lift, vig, flash, tintAmt, dark; uniform vec3 inkCol, tint;
    varying vec2 vUv;
    void main(){
      vec3 c = texture2D(tColor, vUv).rgb;
      vec4 nd0 = texture2D(tND, vUv);
      float ink = 0.0;
      bool card0 = dot(nd0.xyz, nd0.xyz) < 0.01;
      float d0 = nd0.w;
      if(!card0 && d0 < 0.9){
        for(int i=0;i<8;i++){
          float a = float(i)*0.7853982;
          vec2 o = vec2(cos(a), sin(a))*inkR/res;
          vec4 nd1 = texture2D(tND, vUv + o);
          bool card1 = dot(nd1.xyz, nd1.xyz) < 0.01;
          float d1 = nd1.w;
          if(d1 - d0 > max(0.00012, d0*0.035)) ink += 1.0;
          else if(!card1 && abs(d1-d0) < d0*0.06 && dot(nd1.xyz, nd0.xyz) < 0.6) ink += 1.0;
        }
        ink = clamp(ink/2.5, 0.0, 1.0) * (1.0 - smoothstep(0.14, 0.52, d0));
      }
      c = mix(c, inkCol, ink);
      float l = dot(c, vec3(0.2126,0.7152,0.0722));
      c = mix(vec3(l), c, sat);
      c = c*gain + lift;
      c = c*(1.0 - tintAmt*0.35) + tint*tintAmt*(0.35 + 0.65*smoothstep(0.0, 1.0, vUv.x));
      vec2 p = (vUv-0.5)*vec2(1.0,1.25);
      c *= 1.0 - vig*smoothstep(0.35, 0.85, length(p));
      c *= 1.0 - dark;
      c = mix(c, vec3(1.0), flash);
      gl_FragColor = linearToOutputTexel(vec4(c,1.0));
    }`,
  depthTest: false, depthWrite: false,
});
quadScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));

// output canvas with overlay
const out = document.getElementById('out'); out.width = W; out.height = H; const octx = out.getContext('2d');

function swapForNd() {
  const saved = [];
  scene.traverse(o => {
    if (!o.isMesh) return;
    const nd = o.userData.nd;
    if (nd === 'hide' || o.material.transparent && nd !== 'card') { saved.push([o, o.material, o.visible]); o.visible = false; return; }
    saved.push([o, o.material, o.visible]);
    if (Array.isArray(o.material)) o.material = o.material.map(m => ndMat(m, nd || 'world'));
    else o.material = ndMat(o.material, nd || 'world');
  });
  return saved;
}

// ---------- story ----------
const api = { THREE, V, scene, camera, actors, blobShadow, dust, smoke, SET, ZONES, T, W, H,
  project(v) { const p = v.clone().project(camera); return [(p.x * 0.5 + 0.5) * W, (-p.y * 0.5 + 0.5) * H, p.z]; } };
const story = buildStory(api);

function faceCards() {
  for (const c of cards) {
    const m = c.mesh; if (!m.visible) continue;
    const dx = camera.position.x - m.position.x, dz = camera.position.z - m.position.z;
    m.rotation.set(0, Math.atan2(dx, dz), c.roll || 0);
    m.material.color.copy(cardTint).multiplyScalar(c.bright || 1);
  }
  for (const P2 of [smoke, chilli, dust]) for (const m of P2.items) if (m.visible) {
    m.quaternion.copy(camera.quaternion); m.rotateZ(m.userData.roll || 0); m.material.color.copy(cardTint);
  }
}

window.renderFrame = async function (f) {
  const st = story.frame(f);
  // camera
  camera.position.copy(st.cam.pos); camera.up.set(0, 1, 0); camera.lookAt(st.cam.target);
  if (st.cam.roll) camera.rotateZ(st.cam.roll);
  camera.fov = st.cam.fov || 50; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  for (const z in ZONES) ZONES[z].visible = st.zones.includes(z);
  sky.position.copy(camera.position); clouds.position.set(camera.position.x, 0, camera.position.z);
  for (const c of clouds.children) { c.quaternion.copy(camera.quaternion); }
  applyLight(st.light, st.focus || V(0, 1, -4));
  const se = st.shadow || 28; if (sc.right !== se) { sc.left = -se; sc.right = se; sc.top = se; sc.bottom = -se; sc.updateProjectionMatrix(); }
  lamp.intensity = st.lamp || 0; if (st.lampPos) lamp.position.copy(st.lampPos);
  faceCards();
  post.uniforms.sat.value = curLight.sat * (st.grade?.sat ?? 1);
  post.uniforms.gain.value = st.grade?.gain ?? 1;
  post.uniforms.flash.value = st.grade?.flash ?? 0;
  post.uniforms.tintAmt.value = st.grade?.tintAmt ?? 0;
  if (st.grade?.tint) post.uniforms.tint.value.set(st.grade.tint);
  post.uniforms.dark.value = st.grade?.dark ?? 0;
  post.uniforms.vig.value = st.grade?.vig ?? 0.28;
  scene.updateMatrixWorld(true);
  // colour pass
  renderer.shadowMap.autoUpdate = true;
  renderer.setRenderTarget(colorRT); renderer.setClearColor(0x000000, 1); renderer.render(scene, camera);
  // normal+depth pass
  const fog = scene.fog; scene.fog = null; renderer.shadowMap.autoUpdate = false;
  const saved = swapForNd();
  renderer.setRenderTarget(ndRT); renderer.setClearColor(0x000000, 1); renderer.render(scene, camera);
  for (const [o, m, v] of saved) { o.material = m; o.visible = v; }
  scene.fog = fog;
  // post to screen
  renderer.setRenderTarget(null); renderer.render(quadScene, quadCam);
  octx.drawImage(glc, 0, 0);
  drawOverlay(octx, f, st.overlay || {}, api);
  return out.toDataURL('image/jpeg', 0.93);
};
window.TOTAL = story.N;
window.ready = true;
