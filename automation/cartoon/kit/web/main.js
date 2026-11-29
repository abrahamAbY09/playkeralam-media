// Toon engine: toon materials, ink from normal+depth, painted world, billboard cards, grade.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as P from './paint.js';
import { drawPerson, drawDog, CAST } from './chars.js';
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
  for (const c of clouds.children) c.material.color.set(name === 'dusk' ? 0xb49ab8 : name === 'golden' ? 0xffe0c0 : name === 'sunrise' ? 0xffe4d4 : name === 'mist' ? 0xeef2f2 : 0xffffff);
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

// road strip (one long mesh) + shoulders
const ROAD_W = 9;
{
  const L = 10000, z0 = 150;
  const rg = new THREE.PlaneGeometry(ROAD_W, L); rg.rotateX(-Math.PI / 2); rg.translate(0, 0.02, z0 - L / 2);
  const uv = rg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * L / 12);
  const r = mesh(rg, M.road, { cast: false }); world.add(r);
  for (const s of [-1, 1]) {
    const sg = new THREE.PlaneGeometry(2.4, L); sg.rotateX(-Math.PI / 2); sg.translate(s * (ROAD_W / 2 + 1.2), 0.01, z0 - L / 2);
    const u2 = sg.attributes.uv; for (let i = 0; i < u2.count; i++) u2.setXY(i, u2.getX(i), u2.getY(i) * L / 3);
    world.add(mesh(sg, M.lat, { cast: false }));
  }
}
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

// --- zone: town (hook, wide chase, dashboard) ---
const POSTER = {};
{
  const g = zone('town');
  ground(g, M.grass, -400, -6.9, 150, -520); ground(g, M.grass, 6.9, 400, 150, -520);
  // tea shop on the left at z=-20 facing +x
  const shop = new THREE.Group(); shop.position.set(-11.5, 0, -20); shop.rotation.y = Math.PI / 2; g.add(shop);
  add(shop, tbox(9, 3.4, 0.4, 0.35), M.plasterB, [0, 1.7, -2.6]);
  add(shop, tbox(0.4, 3.4, 5.4, 0.35), M.plasterB, [-4.3, 1.7, 0]);
  add(shop, tbox(0.4, 3.4, 5.4, 0.35), M.plasterB, [4.3, 1.7, 0]);
  add(shop, tbox(9.6, 0.25, 5.8, 0.35), M.tiles, [0, 3.55, 0.1], [0.12, 0, 0]);
  add(shop, tbox(4.6, 1.0, 1.0, 0.5), M.planks, [-1.2, 0.5, 1.4]);
  add(shop, tbox(2.4, 0.45, 0.6, 0.5), M.wood, [2.6, 0.45, 2.2]);
  // shop front wall pieces (poster wall = right pillar front)
  add(shop, tbox(2.0, 3.4, 0.4, 0.35), M.plasterB, [3.3, 1.7, 2.6]);
  const st = P.board([{ text: 'ചായക്കട', font: '800 120px "Baloo Chettan 2"', dy: 6 }], { w: 900, h: 260, bg: '#f2c43a', fg: '#2e1630', edge: '#b8262e' });
  const sgn = mesh(new THREE.PlaneGeometry(4.2, 1.2), toon({ map: st }), { cast: false }); sgn.position.set(-1.2, 3.2, 2.9); shop.add(sgn);
  // wanted poster on the front pillar, facing +x (shop local +z)
  const pc = document.createElement('canvas'); pc.width = 600; pc.height = 800; POSTER.canvas = pc;
  POSTER.tex = new THREE.CanvasTexture(pc); POSTER.tex.colorSpace = THREE.SRGBColorSpace; POSTER.tex.anisotropy = 8;
  const pgeo = new THREE.PlaneGeometry(1.2, 1.6, 6, 8);
  POSTER.mesh = mesh(pgeo, toon({ map: POSTER.tex, side: THREE.DoubleSide }), { cast: false }); POSTER.mesh.position.set(3.3, 1.75, 2.82); shop.add(POSTER.mesh);
  POSTER.base = pgeo.attributes.position.array.slice();
  POSTER.group = shop;
  // more posters / clutter
  // houses
  P.setSeed(41);
  for (let z = 60; z > -480; z -= 26) {
    if (Math.abs(z + 20) > 14) house(g, -17 - P.rnd() * 6, z, Math.PI / 2, { mat: [M.plaster, M.plasterB, M.plasterY][Math.floor(P.rnd() * 3)] });
    house(g, 17 + P.rnd() * 6, z - 10, -Math.PI / 2, { mat: [M.plaster, M.plasterB, M.plasterY][Math.floor(P.rnd() * 3)] });
  }
  scatterPalms(g, 80, -500, [[-30, -9], [9, 30]], 0.08, 5);
  poles(g, 100, -500, -7.6);
  hills(g, -200, 600, M.hill, 3);
  arch(g, -120, 'WELCOME TO KOLLAM', 'കൊല്ലം');
}

// --- zone: paddy (gadget shots) ---
{
  const g = zone('paddy');
  ground(g, M.paddy, -400, -6.9, -1250, -2800, -0.05, 0.12); ground(g, M.paddy, 6.9, 400, -1250, -2800, -0.05, 0.12);
  for (let z = -1250; z > -2800; z -= 30) for (const s of [-1, 1]) add(g, tbox(80, 0.25, 0.8, 0.5), M.bund, [s * 47, 0.05, z], null, { cast: false });
  for (const s of [-1, 1]) for (const x of [20, 45, 75]) add(g, tbox(0.8, 0.25, 1550, 0.5), M.bund, [s * x, 0.05, -2025], null, { cast: false });
  scatterPalms(g, -1250, -2800, [[-60, -14], [14, 60]], 0.05, 9);
  scatterPalms(g, -1250, -2800, [[-12, -9], [9, 12]], 0.03, 19);
  poles(g, -1250, -2800, 7.6);
  P.setSeed(77);
  for (let z = -1300; z > -2800; z -= 140) house(g, (P.rnd() < 0.5 ? -1 : 1) * (40 + P.rnd() * 50), z, P.rnd() * 6, {});
  hills(g, -1500, 1400, M.hill, 5);
}
// --- zone: heat (golden, roadblock) ---
{
  const g = zone('heat');
  ground(g, M.grass, -400, -6.9, -2950, -3750); ground(g, M.grass, 6.9, 400, -2950, -3750);
  // laterite cutting walls on the right
  for (let z = -2960; z > -3740; z -= 20) { add(g, tbox(4, 5 + Math.sin(z) * 1.5, 20, 0.25), M.lat, [11.5, 2.4, z]); add(g, tbox(3, 0.6, 20, 0.25), M.grass, [11.2, 5.1 + Math.sin(z) * 1.5, z], null, { cast: false }); }
  scatterPalms(g, -2950, -3750, [[-50, -10], [14, 40]], 0.08, 31);
  poles(g, -2950, -3750, -7.6);
  hills(g, -3000, 800, M.hill, 8);
}
// --- zone: kuttanad (backwaters) ---
const HOUSEBOAT = new THREE.Group();
{
  const g = zone('kuttanad');
  // bund under road
  add(g, tbox(14, 1.2, 700, 0.3), M.lat, [0, -0.6, -4600], null, { cast: false });
  ground(g, M.back, -500, -7, -4250, -4950, -0.7, 0.08);
  ground(g, M.paddy, 7, 500, -4250, -4950, -0.9, 0.12);
  for (let z = -4260; z > -4950; z -= 25) add(g, tbox(60, 0.3, 0.8, 0.5), M.bund, [36, -0.75, z], null, { cast: false });
  scatterPalms(g, -4250, -4950, [[-8.5, -7.2], [7.2, 9]], 0.12, 41).forEach(() => {});
  // far bank palms across the water
  scatterPalms(g, -4250, -4950, [[-90, -70]], 0.18, 43);
  // houseboat
  const hull = new THREE.Shape(); hull.moveTo(-9, 1.6); hull.quadraticCurveTo(-7, 0, 0, 0); hull.quadraticCurveTo(7, 0, 9, 1.6); hull.lineTo(7, 1.0); hull.lineTo(-7, 1.0); hull.closePath();
  const hg = new THREE.ExtrudeGeometry(hull, { depth: 3.4, bevelEnabled: false }); hg.translate(0, 0, -1.7); hg.rotateY(Math.PI / 2);
  const huv = hg.attributes.uv; for (let i = 0; i < huv.count; i++) huv.setXY(i, huv.getX(i) * 0.3, huv.getY(i) * 0.3);
  add(HOUSEBOAT, hg, M.planks, [0, -0.2, 0]);
  const rg = new THREE.CylinderGeometry(1.9, 1.9, 11, 16, 1, true, Math.PI / 2, Math.PI); rg.rotateX(Math.PI / 2);
  const ruv = rg.attributes.uv; for (let i = 0; i < ruv.count; i++) ruv.setXY(i, ruv.getX(i) * 3, ruv.getY(i) * 5);
  add(HOUSEBOAT, rg, toon({ map: T.weave, side: THREE.DoubleSide }), [0, 1.0, 0]);
  add(HOUSEBOAT, tbox(2.6, 1.2, 10.6, 0.4), M.wood, [0, 1.2, 0]);
  HOUSEBOAT.position.set(-26, -0.7, -4620); g.add(HOUSEBOAT);
  signboard(g, 8.2, -4552, 'KUTTANAD', 'കുട്ടനാട്', { rotY: -Math.PI / 2 });
  hills(g, -4600, 700, M.hillB, 12, [260, 500], 8);
}
// --- zone: munnar (tea hills) ---
{
  const g = zone('munnar');
  ground(g, M.grass, -60, -6.9, -5750, -6550); ground(g, M.grass, 6.9, 60, -5750, -6550);
  P.setSeed(51);
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1, x = side * (22 + P.rnd() * 90), z = -5780 - P.rnd() * 760, r = 18 + P.rnd() * 30;
    const s = new THREE.SphereGeometry(r, 28, 14); const uv = s.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * r * 0.5, uv.getY(j) * r * 0.25);
    const m = mesh(s, M.tea, { cast: false }); m.position.set(x, -r * 0.45, z); m.scale.y = 0.6; g.add(m);
  }
  for (const [x, z, r] of [[-34, -6045, 26], [-52, -6075, 34], [-30, -6105, 24], [-80, -6040, 40], [-62, -6010, 28], [-26, -6000, 20]]) {
    const s = new THREE.SphereGeometry(r, 32, 16); const uv = s.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * r * 0.5, uv.getY(j) * r * 0.25);
    const mm = mesh(s, M.tea, { cast: false }); mm.position.set(x, -r * 0.4, z); mm.scale.y = 0.62; g.add(mm);
  }
  // silver oaks
  const oak = mergeGeometries([new THREE.CylinderGeometry(0.12, 0.2, 12, 6).translate(0, 6, 0)]);
  const crown = mergeGeometries([new THREE.SphereGeometry(1.4, 8, 6).translate(0, 10, 0), new THREE.SphereGeometry(1.1, 8, 6).translate(0.6, 12, 0.2), new THREE.SphereGeometry(0.9, 8, 6).translate(-0.4, 13.4, 0)]);
  const n = 60; const im1 = new THREE.InstancedMesh(oak, M.trunk, n), im2 = new THREE.InstancedMesh(crown, toon({ color: 0x4a8a3a }), n); const m4 = new THREE.Matrix4();
  for (let i = 0; i < n; i++) { const side = i % 2 ? 1 : -1; m4.makeTranslation(side * (12 + P.rnd() * 40), 0, -5760 - P.rnd() * 780); im1.setMatrixAt(i, m4); im2.setMatrixAt(i, m4); }
  im1.castShadow = im2.castShadow = true; g.add(im1); g.add(im2);
  signboard(g, -8.2, -6050, 'MUNNAR', 'മൂന്നാർ', { rotY: Math.PI / 2 });
  hills(g, -6000, 800, M.hillMist, 21, [150, 400], 12);
  poles(g, -5750, -6550, 7.6, 45);
}
// --- zone: bekal (fort by the sea, dusk) ---
{
  const g = zone('bekal');
  ground(g, M.grass, -40, -6.9, -7250, -7950); ground(g, M.grass, 6.9, 300, -7250, -7950);
  ground(g, M.sea, -1500, -38, -6800, -8400, -1.2, 0.05);
  add(g, tbox(4, 1.6, 700, 0.25), M.lat, [-39, -0.6, -7600], null, { cast: false });
  // fort bastions
  const fort = new THREE.Group(); fort.position.set(-62, -1, -7660); g.add(fort);
  const rock = new THREE.SphereGeometry(30, 20, 10); const ruv = rock.attributes.uv; for (let i = 0; i < ruv.count; i++) ruv.setXY(i, ruv.getX(i) * 6, ruv.getY(i) * 3);
  const rk = mesh(rock, M.lat, { cast: false }); rk.scale.y = 0.25; fort.add(rk);
  const bast = (x, z, r, h) => {
    const cg = new THREE.CylinderGeometry(r, r * 1.08, h, 28); const uv = cg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * r * 0.9, uv.getY(i) * h * 0.25);
    add(fort, cg, M.stone, [x, h / 2 + 2, z]);
    for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; add(fort, tbox(1.1, 1.0, 0.9, 0.5), M.stone, [x + Math.cos(a) * r * 0.97, h + 2.5, z + Math.sin(a) * r * 0.97], [0, -a, 0]); }
  };
  bast(0, 0, 9, 9); bast(16, 18, 6, 7); bast(-6, -20, 6, 8);
  add(fort, tbox(4, 7, 26, 0.25), M.stone, [10, 5.5, 8], [0, -0.6, 0]);
  add(fort, tbox(4, 7, 22, 0.25), M.stone, [-4, 5.5, -10], [0, 0.3, 0]);
  add(fort, new THREE.CylinderGeometry(2.2, 2.2, 4, 12), M.stone, [0, 13, 0]);
  add(fort, new THREE.ConeGeometry(2.8, 2.4, 12), M.tiles, [0, 16.2, 0]);
  scatterPalms(g, -7250, -7950, [[-34, -9], [9, 40]], 0.07, 61);
  signboard(g, -8.5, -7625, 'BEKAL FORT', 'ബേക്കൽ', { rotY: 0.41 });
  hills(g, -7600, 700, M.hillB, 23, [200, 400], 8, 1);
}
// --- zone: kasaragod (sunrise finale) ---
{
  const g = zone('kasaragod');
  ground(g, M.grass, -400, -6.9, -8750, -9450); ground(g, M.grass, 6.9, 400, -8750, -9450);
  scatterPalms(g, -8750, -9450, [[-40, -9], [9, 40]], 0.09, 71);
  poles(g, -8750, -9450, -7.6);
  hills(g, -9100, 800, M.hill, 25, [180, 420], 14);
  arch(g, -9150, 'WELCOME TO KASARAGOD', 'കാസർഗോഡ്', '#1f6fb8');
}
// --- garage set (off the road) ---
{
  const g = zone('garage'); g.position.set(-300, 0, -1000);
  ground(g, M.conc, -12, 12, 12, -12, 0.0, 0.3);
  add(g, tbox(24, 8, 0.4, 0.25), M.corr, [0, 4, -10]);
  add(g, tbox(0.4, 8, 20, 0.25), M.corr, [-12, 4, 0]); add(g, tbox(0.4, 8, 20, 0.25), M.corr, [12, 4, 0]);
  add(g, tbox(24.5, 0.4, 20.5, 0.25), M.dark, [0, 8.2, 0]);
  add(g, new THREE.CylinderGeometry(3.4, 3.6, 0.3, 40), M.conc, [0, 0.15, 0]);
  add(g, new THREE.CylinderGeometry(3.0, 3.0, 0.32, 40), toon({ color: 0xf2c43a }), [0, 0.16, 0]);
  // tool wall
  for (let i = 0; i < 6; i++) add(g, tbox(1.2, 0.2, 0.3), M.red, [-6 + i * 2.4, 3 + (i % 2) * 0.8, -9.7]);
  add(g, tbox(3, 1.6, 1.2, 0.5), M.red, [8, 0.8, -8.6]);
  add(g, tbox(2.2, 1.0, 1.0, 0.5), M.blue, [-8, 0.5, -8.6]);
  // tyre stack
  for (let i = 0; i < 4; i++) add(g, new THREE.TorusGeometry(0.42, 0.18, 8, 16), M.dark, [9.6, 0.2 + i * 0.36, -5], [Math.PI / 2, 0, 0]);
  const banner = P.board([{ text: 'GARAGE', font: '120px "Luckiest Guy"', dy: 10 }], { w: 1000, h: 260, bg: '#b8262e', edge: '#ffd23f' });
  const bm = mesh(new THREE.PlaneGeometry(7, 1.8), toon({ map: banner }), { cast: false }); bm.position.set(0, 6.4, -9.75); g.add(bm);
  g.traverse(o => { o.castShadow = false; });
}

// ---------- vehicles ----------
function extrudeProfile(pts, width, mat, arches = []) {
  const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    if (p[2] === 'arch') { s.absarc(p[3], p[4], p[5], 0, Math.PI, false); s.lineTo(p[0], p[1]); }
    else s.lineTo(p[0], p[1]);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: width, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -width / 2); g.rotateY(Math.PI / 2);
  return mesh(g, mat);
}
function wheel(r, w) {
  const grp = new THREE.Group();
  const tyre = new THREE.CylinderGeometry(r, r, w, 22); tyre.rotateZ(Math.PI / 2);
  grp.add(mesh(tyre, M.dark));
  const hc = document.createElement('canvas'); hc.width = hc.height = 128; const hg = hc.getContext('2d');
  hg.fillStyle = '#d9dde3'; hg.fillRect(0, 0, 128, 128); hg.strokeStyle = '#6a7280'; hg.lineWidth = 10; for (let i = 0; i < 4; i++) { hg.beginPath(); hg.moveTo(64, 64); hg.lineTo(64 + Math.cos(i * 1.57) * 64, 64 + Math.sin(i * 1.57) * 64); hg.stroke(); }
  hg.fillStyle = '#b8262e'; hg.beginPath(); hg.arc(64, 64, 16, 0, 7); hg.fill();
  const ht = new THREE.CanvasTexture(hc); ht.colorSpace = THREE.SRGBColorSpace;
  const hub = new THREE.CylinderGeometry(r * 0.58, r * 0.58, w + 0.02, 16); hub.rotateZ(Math.PI / 2);
  grp.add(mesh(hub, toon({ map: ht })));
  return grp;
}
function makeCar() {
  const car = new THREE.Group(); const body = new THREE.Group(); car.add(body);
  const red = toon({ color: 0xd8262e }), chrome = toon({ color: 0xdfe4ea }), tan = toon({ color: 0xe8c48a }), cream = toon({ color: 0xf6efd8 });
  const prof = [[-2.22, 0.36], [-2.34, 0.58], [-2.3, 0.92], [-2.12, 1.04], [-1.95, 0.97], [-1.35, 0.95], [-1.2, 0.86], [0.55, 0.86], [0.66, 0.92], [1.9, 0.87], [2.3, 0.7], [2.36, 0.5], [2.24, 0.36],
    [1.9, 0.36], [1.9, 0.38], [1.0, 0.38, 'arch', 1.45, 0.38, 0.45], [-1.0, 0.36], [-1.0, 0.38], [-1.9, 0.38, 'arch', -1.45, 0.38, 0.45], [-2.22, 0.36]];
  const b = extrudeProfile(prof, 1.66, red); body.add(b);
  // cream side stripe
  for (const s of [-1, 1]) add(body, tbox(0.02, 0.08, 3.6), cream, [s * 0.9, 0.72, 0.1], null, { cast: false });
  // cabin interior + seats
  add(body, tbox(1.5, 0.06, 1.72), toon({ color: 0x6a3a22 }), [0, 0.865, 0.33], null, { cast: false });
  for (const s of [-1, 1]) add(body, tbox(0.62, 0.5, 0.14, 0.5), tan, [s * 0.4, 1.08, 0.2], [0.12, 0, 0]);
  add(body, tbox(1.4, 0.46, 0.14, 0.5), tan, [0, 1.07, 1.2], [0.12, 0, 0]);
  // windscreen frame + glass
  add(body, tbox(1.56, 0.06, 0.06), chrome, [0, 1.36, -0.7], [0.42, 0, 0]);
  for (const s of [-1, 1]) add(body, tbox(0.06, 0.5, 0.06), chrome, [s * 0.78, 1.14, -0.62], [0.42, 0, 0]);
  const glass = mesh(new THREE.PlaneGeometry(1.5, 0.48), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }), { cast: false, nd: 'hide' });
  glass.position.set(0, 1.14, -0.62); glass.rotation.x = 0.42; body.add(glass);
  // dashboard with gadget buttons (faces +z towards driver)
  add(body, tbox(1.5, 0.14, 0.34), toon({ color: 0x4a2a1a }), [0, 0.93, -0.42]);
  car.userData.buttons = [];
  const icons = ['goli', 'oil', 'smoke', 'chilli'];
  icons.forEach((ic, i) => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = ['#2f6fd1', '#3a3040', '#8a8fa0', '#e2402c'][i]; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill();
    g.fillStyle = '#fff';
    if (ic === 'goli') { for (const [x, y, col] of [[44, 54, '#ffd23f'], [82, 50, '#7fe0ff'], [64, 86, '#ff7aa0']]) { g.fillStyle = col; g.beginPath(); g.arc(x, y, 17, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 5, y - 6, 5, 0, 7); g.fill(); } }
    if (ic === 'oil') { g.fillStyle = '#111'; g.beginPath(); g.moveTo(64, 22); g.quadraticCurveTo(100, 76, 64, 100); g.quadraticCurveTo(28, 76, 64, 22); g.fill(); g.fillStyle = '#8f7aff'; g.beginPath(); g.arc(56, 74, 8, 0, 7); g.fill(); }
    if (ic === 'smoke') { for (const [x, y, r] of [[46, 70, 22], [76, 62, 26], [62, 44, 20]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
    if (ic === 'chilli') { g.fillStyle = '#ffdc5a'; g.beginPath(); g.moveTo(30, 40); g.quadraticCurveTo(60, 110, 100, 96); g.quadraticCurveTo(70, 80, 46, 34); g.fill(); g.fillStyle = '#3aa04a'; g.fillRect(26, 28, 16, 14); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const cap = new THREE.CylinderGeometry(0.085, 0.085, 0.05, 20); cap.rotateX(Math.PI / 2);
    const mat = new THREE.MeshToonMaterial({ gradientMap: grad, color: 0xffffff, map: t, emissive: new THREE.Color(0xffffff), emissiveMap: t, emissiveIntensity: 0 });
    const m = mesh(cap, [toon({ color: 0x2a1a1a }), mat, mat], { cast: false });
    // cylinder groups: 0 side, 1 top, 2 bottom; after rotateX top faces +z
    m.position.set(-0.285 + i * 0.19, 1.07, -0.38); m.rotation.x = -0.7; body.add(m); car.userData.buttons.push(m);
  });
  // nose details
  add(body, tbox(1.9, 0.12, 0.16), chrome, [0, 0.44, -2.36]);
  add(body, tbox(1.9, 0.12, 0.16), chrome, [0, 0.44, 2.32]);
  add(body, tbox(0.9, 0.22, 0.06), toon({ color: 0x2a2a30 }), [0, 0.6, -2.37]);
  for (const s of [-1, 1]) {
    const hl = new THREE.CylinderGeometry(0.15, 0.15, 0.1, 16); hl.rotateX(Math.PI / 2);
    add(body, hl, toon({ color: 0xfff6c0, emissive: 0xfff2a0, ei: 0.4 }), [s * 0.62, 0.68, -2.32]);
    add(body, tbox(0.22, 0.12, 0.06), toon({ color: 0xff3a2a, emissive: 0xff2a1a, ei: 0.5 }), [s * 0.62, 0.8, 2.33]);
  }
  // rear hatch seam + spare wheel
  add(body, tbox(1.0, 0.02, 0.6), toon({ color: 0x9a1a22 }), [0, 0.955, 1.75], null, { cast: false });
  const spare = wheel(0.34, 0.2); spare.rotation.y = Math.PI / 2; spare.position.set(0, 0.76, 2.5); body.add(spare);
  car.userData.wheels = [];
  for (const [x, z] of [[-0.82, -1.45], [0.82, -1.45], [-0.82, 1.45], [0.82, 1.45]]) { const w = wheel(0.38, 0.26); w.position.set(x, 0.38, z); car.add(w); car.userData.wheels.push(w); }
  car.userData.body = body;
  car.userData.seats = { driver: V(0.4, 0.58, 0.05), dog: V(-0.4, 0.8, 0.0), rear: V(0, 0.6, 1.0), stand: V(0, 0.62, 1.05) };
  return car;
}
function decal(text, color = '#1f4fb0', w = 512, h = 128, font = '96px "Luckiest Guy"') {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(text, w / 2, h / 2 + 6);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const POLICE_TXT = decal('POLICE');
const POLICE_TXT_W = decal('POLICE', '#ffffff');
function makeJeep(armoured = false) {
  const jeep = new THREE.Group(); const body = new THREE.Group(); jeep.add(body);
  const col = armoured ? toon({ color: 0x4a5260 }) : toon({ color: 0xf2f0ea });
  const prof = [[-2.0, 0.5], [-2.06, 1.14], [0.78, 1.14], [0.86, 1.2], [1.95, 1.12], [2.06, 0.92], [2.06, 0.5], [1.85, 0.5], [1.85, 0.46], [0.85, 0.46, 'arch', 1.35, 0.46, 0.5], [-0.85, 0.5], [-0.85, 0.46], [-1.85, 0.46, 'arch', -1.35, 0.46, 0.5], [-2.0, 0.5]];
  body.add(extrudeProfile(prof, 1.72, col));
  const band = toon({ color: armoured ? 0x2a2e36 : 0x2f5fb8 });
  for (const s of [-1, 1]) {
    add(body, tbox(0.02, 0.14, 4.0), band, [s * 0.93, 0.78, 0], null, { cast: false });
    const d = mesh(new THREE.PlaneGeometry(1.5, 0.38), new THREE.MeshToonMaterial({ gradientMap: grad, map: armoured ? POLICE_TXT_W : POLICE_TXT, transparent: true, alphaTest: 0.4 }), { cast: false, nd: 'hide' });
    d.position.set(s * 0.945, 0.98, 0.3); d.rotation.y = s * Math.PI / 2; body.add(d);
  }
  // roof on pillars
  const roofMat = armoured ? toon({ color: 0x3a3f48 }) : toon({ color: 0x2f3a4a });
  add(body, tbox(1.8, 0.1, 2.9), roofMat, [0, 2.0, 0.5]);
  for (const [x, z] of [[-0.84, -0.9], [0.84, -0.9], [-0.84, 1.9], [0.84, 1.9]]) add(body, tbox(0.08, 0.86, 0.08), roofMat, [x, 1.57, z]);
  add(body, tbox(1.7, 0.06, 0.06), roofMat, [0, 1.95, -0.92]);
  const glass = mesh(new THREE.PlaneGeometry(1.62, 0.78), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }), { cast: false, nd: 'hide' });
  glass.position.set(0, 1.55, -0.9); body.add(glass);
  // splat decal on windscreen (hidden by default)
  const sp = mesh(new THREE.PlaneGeometry(1.2, 0.72), toon({ map: T.splat, alphaTest: 0.5 }), { cast: false, nd: 'card' }); sp.position.set(0.15, 1.55, -0.93); sp.rotation.y = Math.PI; sp.visible = false; body.add(sp);
  jeep.userData.splat = sp;
  // beacon bar
  const bar = new THREE.Group(); bar.position.set(0, 2.12, -0.4); body.add(bar);
  add(bar, tbox(1.3, 0.1, 0.3), toon({ color: 0x2a2a30 }), [0, -0.04, 0]);
  const red = new THREE.MeshBasicMaterial({ color: 0xff2a2a }), blu = new THREE.MeshBasicMaterial({ color: 0x2a6aff });
  const bl = add(bar, tbox(0.56, 0.18, 0.28), red, [-0.33, 0.1, 0], null, { cast: false, nd: 'card' });
  const br = add(bar, tbox(0.56, 0.18, 0.28), blu, [0.33, 0.1, 0], null, { cast: false, nd: 'card' });
  jeep.userData.beacons = [bl, br];
  // front bars
  add(body, tbox(1.9, 0.14, 0.14), toon({ color: 0x1e1e22 }), [0, 0.62, -2.15]);
  if (armoured) {
    for (const s of [-1, 1]) add(body, tbox(0.12, 0.8, 0.12), toon({ color: 0x1e1e22 }), [s * 0.7, 0.9, -2.2]);
    add(body, tbox(1.6, 0.12, 0.12), toon({ color: 0x1e1e22 }), [0, 1.22, -2.2]);
    for (let i = 0; i < 4; i++) add(body, tbox(1.75, 0.06, 0.06), toon({ color: 0x1e1e22 }), [0, 2.3, -1.5 + i * 0.9]);
    for (const s of [-1, 1]) add(body, tbox(0.06, 0.3, 2.8), toon({ color: 0x1e1e22 }), [s * 0.86, 2.18, 0]);
  }
  for (const s of [-1, 1]) { const hl = new THREE.CylinderGeometry(0.14, 0.14, 0.08, 14); hl.rotateX(Math.PI / 2); add(body, hl, toon({ color: 0xfff6c0, emissive: 0xfff2a0, ei: 0.4 }), [s * 0.6, 0.92, -2.08]); }
  const spare = wheel(0.4, 0.24); spare.rotation.y = Math.PI / 2; spare.position.set(0, 1.0, 2.2); body.add(spare);
  jeep.userData.wheels = [];
  for (const [x, z] of [[-0.86, -1.35], [0.86, -1.35], [-0.86, 1.35], [0.86, 1.35]]) { const w = wheel(0.44, 0.3); w.position.set(x, 0.44, z); jeep.add(w); jeep.userData.wheels.push(w); }
  jeep.userData.body = body;
  jeep.userData.seats = { driver: V(0.42, 0.85, -0.3) };
  return jeep;
}
function makeBike() {
  const bike = new THREE.Group(); const body = new THREE.Group(); bike.add(body);
  const blk = toon({ color: 0x24242a }), wht = toon({ color: 0xf2f0ea }), chrome = toon({ color: 0xdfe4ea });
  add(body, tbox(0.34, 0.3, 0.8, 0.5), wht, [0, 0.95, -0.2]);
  add(body, tbox(0.32, 0.12, 0.7, 0.5), blk, [0, 0.98, 0.42]);
  add(body, tbox(0.3, 0.3, 0.6, 0.5), blk, [0, 0.62, 0.05]);
  add(body, tbox(0.06, 0.7, 0.06), chrome, [0.12, 0.78, -0.72], [-0.35, 0, 0]); add(body, tbox(0.06, 0.7, 0.06), chrome, [-0.12, 0.78, -0.72], [-0.35, 0, 0]);
  add(body, tbox(0.8, 0.05, 0.05), chrome, [0, 1.16, -0.62]);
  const hl = new THREE.CylinderGeometry(0.11, 0.11, 0.08, 14); hl.rotateX(Math.PI / 2); add(body, hl, toon({ color: 0xfff6c0, emissive: 0xfff2a0, ei: 0.4 }), [0, 1.02, -0.86]);
  add(body, tbox(0.2, 0.1, 0.1), new THREE.MeshBasicMaterial({ color: 0xff2a2a }), [0, 1.08, 0.82], null, { nd: 'card' });
  bike.userData.wheels = [];
  for (const z of [-0.95, 0.75]) { const w = wheel(0.34, 0.12); w.position.set(0, 0.34, z); bike.add(w); bike.userData.wheels.push(w); }
  bike.userData.body = body; bike.userData.seats = { rider: V(0, 0.3, 0.2) };
  return bike;
}
function makeCan() {
  const g = new THREE.Group();
  add(g, tbox(0.42, 0.56, 0.2, 2), toon({ color: 0xd8262e }), [0, 0.3, 0]);
  add(g, new THREE.TorusGeometry(0.1, 0.035, 6, 12, Math.PI), toon({ color: 0xd8262e }), [0.05, 0.6, 0]);
  add(g, new THREE.CylinderGeometry(0.05, 0.05, 0.14, 8), toon({ color: 0xf2c43a }), [-0.13, 0.62, 0]);
  return g;
}
function makeBarricade() {
  const g = new THREE.Group();
  const board = mesh(tbox(2.6, 0.42, 0.08), toon({ map: T.stripe }), {}); board.position.set(0, 0.95, 0); g.add(board);
  const b2 = mesh(tbox(2.6, 0.42, 0.08), toon({ map: T.stripe }), {}); b2.position.set(0, 0.42, 0); g.add(b2);
  for (const s of [-1, 1]) add(g, tbox(0.1, 1.3, 0.5), toon({ color: 0x3a3a40 }), [s * 1.15, 0.65, 0]);
  return g;
}
function makeCone() { const g = new THREE.Group(); add(g, new THREE.ConeGeometry(0.22, 0.7, 12), toon({ color: 0xff7a1a }), [0, 0.35, 0]); add(g, new THREE.CylinderGeometry(0.15, 0.17, 0.12, 12), M.white, [0, 0.36, 0]); return g; }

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

// instanced marbles
const MARBLES = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 10, 8), toon({ color: 0xffffff }), 140);
{ const cols = [0x5ad1ff, 0xffd23f, 0xff6a9a, 0x7aff8a, 0xb08aff, 0xffffff]; for (let i = 0; i < 140; i++) MARBLES.setColorAt(i, new THREE.Color(cols[i % cols.length])); }
MARBLES.castShadow = true; MARBLES.frustumCulled = false; scene.add(MARBLES);

const blobs = [];
function blobShadow(sx, sz) { const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), new THREE.MeshBasicMaterial({ map: T.blob, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.userData.nd = 'hide'; m.renderOrder = 1; scene.add(m); blobs.push(m); return m; }

// ---------- actors ----------
const car = makeCar(); scene.add(car); car.userData.blob = blobShadow(2.4, 5.4);
const jeeps = [], bikes = [];
for (let i = 0; i < 6; i++) { const j = makeJeep(i >= 4); scene.add(j); j.userData.blob = blobShadow(2.5, 4.8); j.userData.card = personCard('cop'); jeeps.push(j); }
for (let i = 0; i < 4; i++) { const b = makeBike(); scene.add(b); b.userData.blob = blobShadow(0.9, 2.2); b.userData.card = personCard('rider', true); bikes.push(b); }
const cans = [makeCan(), makeCan()]; cans.forEach(c => scene.add(c));
const barricades = []; for (let i = 0; i < 4; i++) { const b = makeBarricade(); scene.add(b); barricades.push(b); }
const cones = []; for (let i = 0; i < 8; i++) { const c = makeCone(); scene.add(c); cones.push(c); }
const oil = mesh(new THREE.PlaneGeometry(1, 1), toon({ map: T.oil, alphaTest: 0.5 }), { cast: false, nd: 'flat' }); oil.rotation.x = -Math.PI / 2; scene.add(oil);
const egg = mesh(new THREE.SphereGeometry(0.11, 12, 8), toon({ color: 0xfffbe8 }), {}); egg.scale.set(1, 1.3, 1); scene.add(egg);
const plate = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 24), toon({ color: 0xc9d2dc }), {}); scene.add(plate);
const cast = { moosa: personCard('moosa'), dog: dogCard(), thor: personCard('thor', true), thorSeat: personCard('thor') };
const smoke = new Puffs(T.puff, 40), chilli = new Puffs(T.chilli, 30), dust = new Puffs(T.dust, 24);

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
const api = { THREE, V, scene, camera, car, jeeps, bikes, cans, barricades, cones, oil, egg, plate, cast, smoke, chilli, dust, MARBLES, ZONES, HOUSEBOAT, POSTER, T, q, drawPerson, CAST, W, H,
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
  applyLight(st.light, st.focus || car.position);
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
