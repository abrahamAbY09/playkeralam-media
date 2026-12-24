// 2D overlay: captions, speed lines, rain, world-anchored callouts, HUD bits, end card.
const PLUM = '#2e1630';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const eo = t => 1 - Math.pow(1 - clamp(t), 3);
const backO = t => { t = clamp(t); const c = 2.2; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function text(g, s, x, y, size, col, o = {}) {
  const font = o.font || 'Luckiest Guy', weight = o.weight || '';
  g.font = `${weight} ${size}px "${font}"`;
  let sz = size; const maxW = o.maxW || 980;
  while (g.measureText(s).width > maxW && sz > 24) { sz -= 4; g.font = `${weight} ${sz}px "${font}"`; }
  g.textAlign = o.align || 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.miterLimit = 2;
  const sw = o.stroke ?? sz * 0.2;
  g.fillStyle = '#12060f'; g.strokeStyle = '#12060f'; g.lineWidth = sw + 4; g.strokeText(s, x, y + sz * 0.085); g.fillText(s, x, y + sz * 0.085);
  g.strokeStyle = o.strokeCol || PLUM; g.lineWidth = sw; g.strokeText(s, x, y);
  g.fillStyle = col; g.fillText(s, x, y);
  return sz;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

function caption(g, f, cap) {
  if (!cap) return;
  let yy = 330;
  cap.lines.forEach(([s, col, size, at], i) => {
    const lt = cap.t - at;
    const h = size * 1.02;
    if (lt >= 0) {
      const sc = (lt < 8 && !(cap.start === 0 && at === 0)) ? 0.25 + 0.75 * backO(lt / 8) : 1;
      const rot = (i % 2 ? -1 : 1) * 0.022 + 0.008 * Math.sin(f * 0.13 + i);
      g.save(); g.translate(540, yy + h / 2); g.rotate(rot); g.scale(sc, sc);
      text(g, s, 0, 0, size, col);
      g.restore();
    }
    yy += h;
  });
}
function speedLines(g, f, amt) {
  if (!amt) return;
  g.save();
  const cx = 540, cy = 1000;
  for (let i = 0; i < 46; i++) {
    const s = Math.floor(f) * 131 + i * 17;
    const a = hash(s) * Math.PI * 2, r0 = 560 + hash(s + 1) * 260, len = 220 + hash(s + 2) * 420, wd = 3 + hash(s + 3) * 7;
    const ca = Math.cos(a), sa = Math.sin(a);
    g.fillStyle = `rgba(255,255,255,${(0.28 + 0.3 * hash(s + 4)) * amt})`;
    g.beginPath(); g.moveTo(cx + ca * r0, cy + sa * r0); g.lineTo(cx + ca * (r0 + len) - sa * wd, cy + sa * (r0 + len) + ca * wd); g.lineTo(cx + ca * (r0 + len) + sa * wd, cy + sa * (r0 + len) - ca * wd); g.closePath(); g.fill();
  }
  g.restore();
}
function rain(g, f, amt) {
  if (!amt) return;
  g.save(); g.lineCap = 'round';
  const n = Math.floor(170 * amt);
  for (let i = 0; i < n; i++) {
    const s = f * 977 + i * 31;
    const x = hash(s) * 1240 - 80, y = hash(s + 1) * 2000 - 40, l = 70 + hash(s + 2) * 90;
    g.strokeStyle = `rgba(205,220,255,${0.35 + 0.25 * hash(s + 3)})`; g.lineWidth = 2.5 + hash(s + 4) * 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - l * 0.22, y + l); g.stroke();
  }
  g.restore();
}
function burst(g, f, b, api) {
  const [x0, y0, z] = api.project(b.at); if (z > 1) return;
  const x = clamp(x0, 270, 810), y = clamp(y0, 780, 1400);
  const sc = backO(b.t / 6) * (1 + 0.03 * Math.sin(f * 0.9));
  g.save(); g.translate(x, y); g.rotate(-0.12 + 0.03 * Math.sin(f * 0.4)); g.scale(sc, sc);
  g.beginPath();
  for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, r = i % 2 ? 128 : 190; const px = Math.cos(a) * r * 1.25, py = Math.sin(a) * r * 0.78; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.closePath(); g.fillStyle = b.col || '#ffd23f'; g.fill(); g.lineWidth = 12; g.strokeStyle = PLUM; g.lineJoin = 'round'; g.stroke();
  text(g, b.text, 0, 6, b.text.length > 7 ? 66 : 84, '#e2402c', { maxW: 360 });
  g.restore();
}
function cross(g, f, c) {
  const s = 0.3 + 0.7 * backO(c.t / 6), a = 1 - clamp((c.t - 18) / 8);
  g.save(); g.globalAlpha = a; g.translate(c.x, c.y); g.rotate(0.05 * Math.sin(c.t)); g.scale(s * 0.62, s * 0.62); g.lineCap = 'round';
  for (const [lw, col] of [[112, PLUM], [80, '#ff3b2e']]) { g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); g.moveTo(-150, -150); g.lineTo(150, 150); g.moveTo(150, -150); g.lineTo(-150, 150); g.stroke(); }
  g.restore();
}
function sparkle(g, f, p, api) {
  if (p.t > 18 || p.t < 0) return; const [x, y] = api.project(p.at);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.2, r = 240 + eo(p.t / 14) * 260, s = 62 * (1 - p.t / 18); g.save(); g.translate(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.75); g.rotate(a + p.t * 0.1); star(g, s); g.fillStyle = i % 2 ? '#ffd23f' : '#ffffff'; g.fill(); g.lineWidth = 5; g.strokeStyle = PLUM; g.stroke(); g.restore(); }
}
function star(g, r) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; i ? g.lineTo(Math.cos(a) * q, Math.sin(a) * q) : g.moveTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); }
function timer(g, f, t) {
  const a = backO(t.t / 8); if (t.t < 0) return; const y = t.y || 700;
  g.save(); g.translate(540, y); g.scale(a, a); rr(g, -400, -26, 800, 52, 26); g.fillStyle = 'rgba(22,16,44,0.88)'; g.fill(); g.lineWidth = 7; g.strokeStyle = PLUM; g.stroke();
  if (t.left > 0.03) { rr(g, -391, -17, 782 * t.left, 34, 17 * Math.min(1, t.left * 20)); g.fillStyle = t.left < 0.33 ? '#ff5a45' : '#ffd23f'; g.fill(); } g.restore();
}
function chip(g, f, c) { // pill with text: {text, t, x, y, col, size}
  if (c.t < 0) return; const s = backO(c.t / 8), z = c.size || 62; g.save(); g.translate(c.x || 540, (c.y || 700) + 3 * Math.sin(f * 0.12)); g.scale(s, s); g.font = `${z}px "Luckiest Guy"`; const w = Math.min(900, g.measureText(c.text).width + 80);
  rr(g, -w / 2, -z * 0.86, w, z * 1.72, z * 0.6); g.fillStyle = c.col || 'rgba(22,16,44,0.88)'; g.fill(); g.lineWidth = 8; g.strokeStyle = c.edge || '#ffd23f'; g.stroke(); text(g, c.text, 0, 3, z, c.fg || '#ffffff', { stroke: z * 0.17, maxW: w - 50 }); g.restore();
}
function confetti(g, f, t) {
  if (t == null || t < 0) return; const cols = ['#ffd23f', '#e8402f', '#4fbf4a', '#34a0e8', '#ffffff', '#c06ae0'];
  for (let i = 0; i < 90; i++) { const x0 = hash(i) * 1080, sp = 9 + hash(i + 3) * 9, d = hash(i + 7) * 40, u = t - d; if (u < 0) continue; const y = -40 + u * sp; if (y > 1960) continue;
    g.save(); g.translate(x0 + Math.sin(u * 0.09 + i) * 40, y); g.rotate(u * 0.12 + i); g.scale(1, Math.cos(u * 0.22 + i)); g.fillStyle = cols[i % 6]; g.fillRect(-13, -9, 26, 18); g.restore(); }
}
function bellRing(g, f, t) {
  if (t == null) return; const a = 1 - t / 24; for (let i = 0; i < 3; i++) { const r = 330 + eo((t - i * 4) / 20) * 330; if (t < i * 4) continue; g.lineWidth = 16 * a; g.strokeStyle = `rgba(255,226,130,${0.8 * a})`; g.beginPath(); g.arc(540, 975, r, 0, 7); g.stroke(); }
}
function endCard(g, f, t, c) {
  const a = clamp(t / 10), gr = g.createLinearGradient(0, 0, 0, 1250);
  gr.addColorStop(0, `rgba(30,10,32,${0.9 * a})`); gr.addColorStop(0.75, `rgba(30,10,32,${0.74 * a})`); gr.addColorStop(1, 'rgba(30,10,32,0)'); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1250);
  const item = (at, fn) => { const lt = t - at; if (lt < 0) return; const s = backO(lt / 8); g.save(); fn(s); g.restore(); };
  item(0, s => { g.translate(540, 440); g.rotate(-0.03); g.scale(s, s); text(g, c.en, 0, 0, c.size || 190, '#ffd23f', { maxW: 980 }); });
  item(4, s => { g.translate(540, 610); g.scale(s, s); text(g, c.ml, 0, 0, 118, '#ffffff', { font: 'Baloo Chettan 2', weight: 800, stroke: 22 }); });
  item(8, s => { g.translate(540, 730); g.scale(s, s); text(g, c.tag, 0, 0, 58, '#ffffff', { stroke: 11 }); });
  item(14, s => { g.translate(540, 900); g.scale(s, s); rr(g, -420, -86, 840, 172, 86); g.fillStyle = c.col; g.fill(); g.lineWidth = 10; g.strokeStyle = PLUM; g.stroke();
    text(g, c.pill || 'PLAY FREE', 0, -34, 54, '#ffd23f', { stroke: 10 }); text(g, 'playkeralam.com', 0, 30, 84, '#ffffff', { font: 'Baloo Chettan 2', weight: 800, stroke: 14, maxW: 760 }); });
  item(22, s => { g.translate(540, 1060); g.scale(s, s); text(g, c.foot, 0, 0, 50, '#ffffff', { stroke: 9 }); });
}
export function drawOverlay(g, f, ov, api) {
  speedLines(g, f, ov.speed || 0);
  if (ov.sparkle) sparkle(g, f, ov.sparkle, api);
  confetti(g, f, ov.confetti);
  if (ov.cross) cross(g, f, ov.cross);
  if (ov.burst) burst(g, f, ov.burst, api);
  if (ov.timer) timer(g, f, ov.timer);
  for (const c of ov.chips || []) chip(g, f, c);
  caption(g, f, ov.caption);
  if (ov.end !== undefined) endCard(g, f, ov.end, ov.endText);
}
