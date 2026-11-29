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
function reticle(g, f, r, api) {
  const [x, y, z] = api.project(r.at); if (z > 1) return;
  const t = r.t, rad = 260 - 165 * eo(t / 12), lock = t >= 12;
  g.save(); g.translate(x, y); g.rotate(t * 0.08 * (lock ? 0.3 : 1));
  const col = lock ? '#ff3b3b' : '#ffffff';
  for (const [lw, c] of [[16, PLUM], [8, col]]) {
    g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.arc(0, 0, rad, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; g.beginPath(); g.moveTo(Math.cos(a) * (rad - 34), Math.sin(a) * (rad - 34)); g.lineTo(Math.cos(a) * (rad + 34), Math.sin(a) * (rad + 34)); g.stroke(); }
  }
  g.restore();
  if (lock && Math.floor(f / 4) % 2 === 0) text(g, 'LOCKED', x, y + rad + 54, 50, '#ff3b3b');
}
function buttonLabels(g, f, list, api) {
  for (const l of list) {
    const [x, y] = api.project(l.at);
    const sc = backO(l.t / 6);
    g.save(); g.translate(clamp(x, 150, 930), y - 70 - (l.i % 2) * 70); g.scale(sc, sc);
    g.font = '50px "Luckiest Guy"'; const w = g.measureText(l.text).width + 46;
    rr(g, -w / 2, -38, w, 76, 30); g.fillStyle = ['#2f6fd1', '#3a3040', '#7a7f90', '#e2402c'][l.i]; g.fill(); g.lineWidth = 8; g.strokeStyle = PLUM; g.stroke();
    g.beginPath(); g.moveTo(-14, 36); g.lineTo(0, 62 + (l.i % 2) * 70); g.lineTo(14, 36); g.closePath(); g.fillStyle = PLUM; g.fill();
    text(g, l.text, 0, 2, 50, '#ffffff', { stroke: 8 });
    g.restore();
  }
}
function flame(g, x, y, s, on, pop) {
  g.save(); g.translate(x, y); const k = s * (1 + 0.35 * pop); g.scale(k, k);
  g.beginPath(); g.moveTo(0, -46); g.bezierCurveTo(30, -18, 34, 10, 24, 28); g.bezierCurveTo(14, 46, -14, 46, -24, 28); g.bezierCurveTo(-34, 10, -22, -10, -10, -18); g.bezierCurveTo(-8, -4, 0, -2, 4, -10); g.bezierCurveTo(8, -22, 4, -34, 0, -46); g.closePath();
  g.fillStyle = on ? '#ff7a1a' : 'rgba(40,20,40,0.65)'; g.fill(); g.lineWidth = 7; g.strokeStyle = PLUM; g.stroke();
  if (on) { g.beginPath(); g.ellipse(0, 22, 11, 16, 0, 0, 7); g.fillStyle = '#ffd23f'; g.fill(); }
  g.restore();
}
function heat(g, f, h) {
  if (h.total < 12) return;
  const a = backO((h.total - 12) / 8);
  g.save(); g.translate(540, 860); g.scale(a, a);
  rr(g, -330, -78, 660, 156, 40); g.fillStyle = 'rgba(30,12,30,0.78)'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffd23f'; g.stroke();
  text(g, 'HEAT', -215, 4, 62, '#ffd23f', { stroke: 10 });
  for (let i = 0; i < 5; i++) { const on = i < h.level; const pop = (i === h.level - 1 && h.t >= 0 && h.t < 8) ? Math.sin(h.t / 8 * Math.PI) : 0; flame(g, -100 + i * 88, 2, 1.0, on, pop); }
  g.restore();
}
function fuel(g, f, u) {
  g.save(); g.translate(540, 860);
  rr(g, -300, -56, 600, 112, 34); g.fillStyle = 'rgba(30,12,30,0.78)'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffd23f'; g.stroke();
  text(g, 'FUEL', -200, 4, 56, '#ffd23f', { stroke: 9 });
  rr(g, -110, -26, 370, 52, 20); g.fillStyle = '#3a2a3a'; g.fill();
  rr(g, -110, -26, 370 * u.v, 52, 20); g.fillStyle = u.blink ? '#ff3b3b' : (u.v < 0.3 ? '#ff7a1a' : '#6fe06f'); g.fill();
  rr(g, -110, -26, 370, 52, 20); g.lineWidth = 6; g.strokeStyle = PLUM; g.stroke();
  g.restore();
}
function pop(g, f, p, api) {
  const [x, y] = api.project(p.at);
  const sc = backO(p.t / 6);
  g.save(); g.translate(clamp(x, 260, 820), y - 60 - eo(p.t / 20) * 160); g.scale(sc, sc);
  text(g, p.text, 0, 0, 96, '#6fe06f');
  g.restore();
  // sparkle
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = 40 + eo(p.t / 10) * 140; const al = clamp(1 - p.t / 14); if (al <= 0) break; g.fillStyle = `rgba(255,236,120,${al})`; g.beginPath(); g.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 12, 0, 7); g.fill(); }
}
function upgrades(g, f, t) {
  const cp = [1240, 1050, 870, 710];
  const items = [['FUEL TANK', '#6fe06f', 'LV 2'], ['GOLI', '#5ad1ff', 'LV 3'], ["THORAPPAN'S EGGS", '#fffbe8', 'LV 2']];
  const bought = items.filter((_, i) => t >= 10 + i * 11).length;
  // CP counter
  const a0 = backO(t / 6);
  g.save(); g.translate(540, 720); g.scale(a0, a0);
  rr(g, -330, -54, 660, 108, 50); g.fillStyle = '#ffd23f'; g.fill(); g.lineWidth = 8; g.strokeStyle = PLUM; g.stroke();
  text(g, `CASE POINTS  ${cp[bought].toLocaleString('en-IN')}`, 0, 4, 58, '#ffffff', { stroke: 10, maxW: 600 });
  g.restore();
  items.forEach(([name, col, lv], i) => {
    const lt = t - (10 + i * 11); if (lt < 0) return;
    const x = 540 + (1 - eo(lt / 7)) * 700;
    g.save(); g.translate(x, 860 + i * 124);
    rr(g, -340, -50, 680, 100, 30); g.fillStyle = 'rgba(30,12,30,0.85)'; g.fill(); g.lineWidth = 7; g.strokeStyle = col; g.stroke();
    text(g, name, -300, 4, 50, '#ffffff', { align: 'left', stroke: 8, maxW: 420 });
    text(g, lv, 200, 4, 50, col, { stroke: 8 });
    g.fillStyle = '#6fe06f'; g.beginPath(); g.moveTo(270, 24); g.lineTo(300, -26); g.lineTo(330, 24); g.closePath(); g.fill(); g.lineWidth = 6; g.strokeStyle = PLUM; g.stroke();
    g.restore();
  });
}
function endCard(g, f, t) {
  const a = clamp(t / 10);
  const gr = g.createLinearGradient(0, 0, 0, 1250);
  gr.addColorStop(0, `rgba(30,10,32,${0.8 * a})`); gr.addColorStop(0.75, `rgba(30,10,32,${0.55 * a})`); gr.addColorStop(1, 'rgba(30,10,32,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 1080, 1250);
  const item = (at, fn) => { const lt = t - at; if (lt < 0) return; const s = backO(lt / 8); g.save(); fn(s); g.restore(); };
  item(0, s => { g.translate(540, 440); g.rotate(-0.03); g.scale(s, s); text(g, 'CID MOOSA', 0, 0, 200, '#ffd23f', { maxW: 1000 }); });
  item(4, s => { g.translate(540, 610); g.scale(s, s); text(g, 'സി.ഐ.ഡി. മൂസ', 0, 0, 118, '#ffffff', { font: 'Baloo Chettan 2', weight: 800, stroke: 22 }); });
  item(8, s => { g.translate(540, 730); g.scale(s, s); text(g, 'THE GREAT KERALA ESCAPE', 0, 0, 60, '#ffffff', { stroke: 11 }); });
  item(14, s => {
    g.translate(540, 900); g.scale(s, s);
    rr(g, -420, -86, 840, 172, 86); g.fillStyle = '#e2402c'; g.fill(); g.lineWidth = 10; g.strokeStyle = PLUM; g.stroke();
    text(g, 'PLAY FREE', 0, -34, 54, '#ffd23f', { stroke: 10 });
    text(g, 'playkeralam.com', 0, 30, 84, '#ffffff', { font: 'Baloo Chettan 2', weight: 800, stroke: 14, maxW: 760 });
  });
  item(22, s => { g.translate(540, 1060); g.scale(s, s); text(g, 'PLAYS IN YOUR PHONE BROWSER', 0, 0, 50, '#ffffff', { stroke: 9 }); });
}

export function drawOverlay(g, f, ov, api) {
  speedLines(g, f, ov.speed || 0);
  rain(g, f, ov.rain || 0);
  if (ov.buttons) buttonLabels(g, f, ov.buttons, api);
  if (ov.reticle) reticle(g, f, ov.reticle, api);
  if (ov.burst) burst(g, f, ov.burst, api);
  if (ov.pop) pop(g, f, ov.pop, api);
  if (ov.heat) heat(g, f, ov.heat);
  if (ov.fuel) fuel(g, f, ov.fuel);
  if (ov.upgrades !== undefined) upgrades(g, f, ov.upgrades);
  caption(g, f, ov.caption);
  if (ov.end !== undefined) endCard(g, f, ov.end);
}
