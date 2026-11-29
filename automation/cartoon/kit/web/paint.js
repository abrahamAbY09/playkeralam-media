// Painted canvas textures: flat colour with dark seams, cartoon style.
import * as THREE from 'three';

export const PLUM = '#2e1630';
let seed = 1234;
export function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
export function setSeed(s) { seed = s; }

function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function tex(c, rx = 1, ry = 1, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
function speckle(g, w, h, n, cols, rmin = 1, rmax = 3) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = cols[Math.floor(rnd() * cols.length)];
    const r = rmin + rnd() * (rmax - rmin);
    g.beginPath(); g.ellipse(rnd() * w, rnd() * h, r, r * (0.5 + rnd() * 0.6), rnd() * 3, 0, 7); g.fill();
  }
}

export function road() {
  const c = cv(512, 512), g = c.getContext('2d');
  g.fillStyle = '#4a4a55'; g.fillRect(0, 0, 512, 512);
  speckle(g, 512, 512, 900, ['#3e3e48', '#565662', '#44444e'], 1, 4);
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(30,30,40,0.25)'; g.beginPath(); g.ellipse(rnd() * 512, rnd() * 512, 30 + rnd() * 50, 10 + rnd() * 20, rnd() * 3, 0, 7); g.fill(); }
  // edge lines
  g.fillStyle = '#f1efe6'; g.fillRect(18, 0, 14, 512); g.fillRect(480, 0, 14, 512);
  // centre dashes
  g.fillStyle = '#f4d23c'; g.fillRect(249, 0, 14, 300);
  return tex(c, 1, 1);
}
export function laterite() {
  const c = cv(256, 256), g = c.getContext('2d');
  g.fillStyle = '#b8603a'; g.fillRect(0, 0, 256, 256);
  speckle(g, 256, 256, 500, ['#a3522f', '#c8724a', '#9a4a2a', '#d08458'], 1, 4);
  return tex(c);
}
export function grass() {
  const c = cv(256, 256), g = c.getContext('2d');
  g.fillStyle = '#5fae3c'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 500; i++) {
    const x = rnd() * 256, y = rnd() * 256;
    g.strokeStyle = rnd() < 0.5 ? '#4e9a30' : '#72c04a'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 6, y - 6 - rnd() * 6); g.stroke();
  }
  return tex(c);
}
export function paddy(wet = false) {
  const c = cv(256, 256), g = c.getContext('2d');
  g.fillStyle = wet ? '#7cc24a' : '#8fd14e'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) {
    g.fillStyle = '#6cb63c'; g.fillRect(0, y, 256, 5);
    for (let x = 0; x < 256; x += 8) { g.fillStyle = rnd() < 0.5 ? '#a6e060' : '#79c445'; g.fillRect(x + rnd() * 3, y + 6, 3, 7); }
  }
  return tex(c);
}
export function plaster(base = '#f3ead8', seam = '#c9b89a') {
  const c = cv(256, 256), g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  speckle(g, 256, 256, 120, [seam + '55'], 3, 12);
  g.fillStyle = seam; g.fillRect(0, 230, 256, 26);
  g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, 0, 256, 6);
  return tex(c);
}
export function tiles() {
  const c = cv(256, 256), g = c.getContext('2d');
  g.fillStyle = '#c4532e'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    g.fillStyle = '#8f3618'; g.fillRect(0, y + 26, 256, 6);
    const off = (y / 32) % 2 ? 16 : 0;
    for (let x = -32; x < 256; x += 32) {
      g.fillStyle = rnd() < 0.3 ? '#d2653a' : '#b9492a';
      g.beginPath(); g.ellipse(x + off + 16, y + 14, 14, 13, 0, Math.PI, 0); g.fill();
      g.fillStyle = '#9c3c1e'; g.fillRect(x + off + 30, y, 3, 28);
    }
  }
  return tex(c);
}
export function planks(base = '#8a5a34', dark = '#5e3a20') {
  const c = cv(256, 256), g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    g.fillStyle = dark; g.fillRect(0, y, 256, 4);
    for (let i = 0; i < 4; i++) { g.strokeStyle = dark + '88'; g.lineWidth = 1.5; g.beginPath(); const yy = y + 8 + rnd() * 18; g.moveTo(0, yy); g.bezierCurveTo(80, yy + 4, 160, yy - 4, 256, yy + 2); g.stroke(); }
  }
  return tex(c);
}
export function weave() {
  const c = cv(256, 256), g = c.getContext('2d');
  g.fillStyle = '#d9b46a'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 16) for (let x = 0; x < 256; x += 16) {
    g.fillStyle = ((x + y) / 16) % 2 ? '#c49a50' : '#e6c47c';
    g.fillRect(x + 1, y + 1, 14, 14);
  }
  g.strokeStyle = '#8d6a30'; g.lineWidth = 2;
  for (let y = 0; y <= 256; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
  return tex(c);
}
export function trunk() {
  const c = cv(128, 256), g = c.getContext('2d');
  g.fillStyle = '#9a7a58'; g.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 18) { g.fillStyle = '#6e5238'; g.fillRect(0, y, 128, 5); g.fillStyle = '#b0906a'; g.fillRect(0, y + 6, 128, 3); }
  return tex(c);
}
export function frond() {
  // alpha-tested coconut frond, spine along v
  const c = cv(128, 512), g = c.getContext('2d');
  g.clearRect(0, 0, 128, 512);
  for (let i = 0; i < 34; i++) {
    const y = 20 + i * 14; const len = 56 * Math.sin(Math.PI * Math.min(1, (y + 40) / 520));
    for (const s of [-1, 1]) {
      g.fillStyle = (i % 3) ? '#3f9a32' : '#4fb03a';
      g.beginPath(); g.moveTo(64, y); g.quadraticCurveTo(64 + s * len * 0.6, y + 4, 64 + s * len, y + 22); g.lineTo(64 + s * len * 0.9, y + 26); g.quadraticCurveTo(64 + s * len * 0.5, y + 12, 64, y + 8); g.fill();
    }
  }
  g.strokeStyle = '#7a8a32'; g.lineWidth = 5; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 512); g.stroke();
  const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
export function water(base = '#2f8fa6', hi = '#7fd0dc', lo = '#1f6f86') {
  const c = cv(256, 256), g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * 256, y = rnd() * 256, l = 10 + rnd() * 26;
    g.strokeStyle = rnd() < 0.5 ? hi : lo; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 4, x + l, y); g.stroke();
  }
  return tex(c);
}
export function tea() {
  const c = cv(256, 256), g = c.getContext('2d');
  g.fillStyle = '#2f7a2e'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 21) {
    for (let x = -10; x < 266; x += 14) { g.fillStyle = rnd() < 0.5 ? '#4aa23a' : '#3d9234'; g.beginPath(); g.ellipse(x + rnd() * 3, y + 9, 10, 8, 0, 0, 7); g.fill(); }
    g.fillStyle = '#245f22'; g.fillRect(0, y + 16, 256, 4);
  }
  return tex(c);
}
export function stone(base = '#b35a32', seam = '#7a3418') {
  const c = cv(256, 256), g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    const off = (y / 32) % 2 ? 24 : 0;
    for (let x = -48; x < 256; x += 48) {
      g.fillStyle = rnd() < 0.4 ? '#c46a40' : base; g.fillRect(x + off + 2, y + 2, 44, 28);
    }
    g.fillStyle = seam; g.fillRect(0, y, 256, 3);
    for (let x = -48; x < 256; x += 48) g.fillRect(x + off, y, 3, 32);
  }
  speckle(g, 256, 256, 250, ['#8d3e1c', '#d07a4e'], 1, 3);
  return tex(c);
}
export function corrugated() {
  const c = cv(256, 256), g = c.getContext('2d');
  for (let x = 0; x < 256; x += 16) { g.fillStyle = '#8b9aa6'; g.fillRect(x, 0, 8, 256); g.fillStyle = '#6d7c88'; g.fillRect(x + 8, 0, 8, 256); }
  speckle(g, 256, 256, 60, ['#a0603a88'], 2, 10);
  return tex(c);
}
export function concrete() {
  const c = cv(256, 256), g = c.getContext('2d');
  g.fillStyle = '#b7b2a6'; g.fillRect(0, 0, 256, 256);
  speckle(g, 256, 256, 300, ['#a8a396', '#c6c1b5'], 1, 3);
  g.fillStyle = '#8f8a7e'; g.fillRect(0, 0, 256, 3); g.fillRect(0, 128, 256, 3);
  return tex(c);
}
export function hill(base = '#4f9a3a', d = '#3e8430', l = '#64b24a') {
  const c = cv(256, 256), g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 140; i++) { g.fillStyle = rnd() < 0.5 ? d : l; g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, 8 + rnd() * 10, 6 + rnd() * 8, 0, 0, 7); g.fill(); }
  return tex(c);
}
export function cloud() {
  const c = cv(512, 256), g = c.getContext('2d');
  const blobs = [[140, 170, 90], [240, 140, 110], [350, 165, 90], [200, 185, 80], [300, 190, 80], [420, 190, 60], [90, 200, 55]];
  g.fillStyle = '#ffffff';
  for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = '#e5ecf6';
  g.fillRect(0, 205, 512, 51);
  g.globalCompositeOperation = 'destination-out'; g.fillRect(0, 225, 512, 40); g.globalCompositeOperation = 'source-over';
  const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
export function puff(col = '#d8d8de', shade = '#a9a9b6') {
  const c = cv(256, 256), g = c.getContext('2d');
  const blobs = [[128, 128, 82], [80, 140, 50], [176, 140, 52], [128, 80, 54], [100, 175, 44], [160, 178, 44]];
  g.fillStyle = PLUM; for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x, y, r + 6, 0, 7); g.fill(); }
  g.fillStyle = shade; for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = col; for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x - r * 0.18, y - r * 0.2, r * 0.8, 0, 7); g.fill(); }
  const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
export function blob() {
  const c = cv(128, 128), g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 10, 64, 64, 62);
  gr.addColorStop(0, 'rgba(20,10,30,0.55)'); gr.addColorStop(0.7, 'rgba(20,10,30,0.35)'); gr.addColorStop(1, 'rgba(20,10,30,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
export function stripes(a = '#e23b2e', b = '#f4f1ea', n = 6) {
  const c = cv(256, 64), g = c.getContext('2d');
  g.fillStyle = b; g.fillRect(0, 0, 256, 64);
  g.fillStyle = a;
  for (let i = -2; i < n * 2; i += 2) { const x = i * 256 / (n * 2); g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 32, 0); g.lineTo(x + 64, 0); g.lineTo(x + 32, 64); g.fill(); }
  g.strokeStyle = PLUM; g.lineWidth = 6; g.strokeRect(0, 0, 256, 64);
  return tex(c);
}
export function splat() {
  const c = cv(256, 256), g = c.getContext('2d');
  g.fillStyle = '#fffbe8';
  g.beginPath();
  for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, r = (i % 2 ? 70 : 110) + Math.sin(i * 3.1) * 14; const x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath(); g.fill();
  g.fillStyle = '#ffc21a'; g.beginPath(); g.arc(120, 124, 38, 0, 7); g.fill();
  g.fillStyle = '#ffe48a'; g.beginPath(); g.arc(110, 112, 12, 0, 7); g.fill();
  for (const [x, y, r] of [[40, 200, 14], [220, 60, 12], [210, 210, 10]]) { g.fillStyle = '#fffbe8'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
export function oil() {
  const c = cv(256, 256), g = c.getContext('2d');
  g.fillStyle = '#121018';
  g.beginPath();
  for (let i = 0; i <= 20; i++) { const a = i / 20 * Math.PI * 2, r = 100 + Math.sin(i * 2.3) * 18; const x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r * 0.9; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath(); g.fill();
  g.strokeStyle = 'rgba(120,90,200,0.7)'; g.lineWidth = 6; g.beginPath(); g.arc(110, 110, 50, 3.6, 5.2); g.stroke();
  g.strokeStyle = 'rgba(80,200,180,0.6)'; g.beginPath(); g.arc(140, 140, 40, 0.2, 1.4); g.stroke();
  const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}

// text boards (diegetic): fonts must be loaded before calling
export function board(lines, opts = {}) {
  const w = opts.w || 1024, h = opts.h || 384;
  const c = cv(w, h), g = c.getContext('2d');
  g.fillStyle = opts.bg || '#1f7a46'; g.fillRect(0, 0, w, h);
  g.strokeStyle = opts.edge || '#f6f3e8'; g.lineWidth = 14; g.strokeRect(20, 20, w - 40, h - 40);
  g.fillStyle = opts.fg || '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const n = lines.length;
  lines.forEach((ln, i) => {
    g.font = ln.font; const y = h * (i + 1) / (n + 1) + (ln.dy || 0);
    let size = parseInt(ln.font.match(/(\d+)px/)[1]);
    while (g.measureText(ln.text).width > w - 100 && size > 20) { size -= 4; g.font = ln.font.replace(/\d+px/, size + 'px'); }
    g.fillText(ln.text, w / 2, y);
  });
  const t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
