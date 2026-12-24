// Original bean-head cartoon cast, drawn on canvases (plum outline, flat fills).
export const PLUM = '#2e1630';
const LW = 8;

export function outline(g, fill, lw = LW) { g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = PLUM; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); }
export function ell(g, x, y, rx, ry, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2); }
export function limb(g, pts, w, col) {
  // thick rounded limb with outline: stroke twice
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
  if (pts.length === 3) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else for (const p of pts.slice(1)) g.lineTo(p[0], p[1]);
  g.strokeStyle = PLUM; g.lineWidth = w + LW * 2; g.stroke();
  g.strokeStyle = col; g.lineWidth = w; g.stroke();
}
export function hand(g, x, y, skin, r = 20) { ell(g, x, y, r, r * 0.92); outline(g, skin); }

function beanPath(g, cx, cy, hw, hh) {
  g.beginPath();
  g.moveTo(cx, cy - hh);
  g.bezierCurveTo(cx + hw * 1.05, cy - hh, cx + hw * 1.08, cy + hh * 0.35, cx + hw * 0.72, cy + hh * 0.78);
  g.bezierCurveTo(cx + hw * 0.45, cy + hh * 1.05, cx - hw * 0.45, cy + hh * 1.05, cx - hw * 0.72, cy + hh * 0.78);
  g.bezierCurveTo(cx - hw * 1.08, cy + hh * 0.35, cx - hw * 1.05, cy - hh, cx, cy - hh);
  g.closePath();
}

export function eyes(g, cx, cy, o) {
  const ex = 34, ey = cy - 4, e = o.expr, blink = o.blink;
  const gaze = o.gaze || [0, 0];
  for (const s of [-1, 1]) {
    const x = cx + s * ex;
    if (blink || e === 'squint') {
      g.beginPath(); g.lineWidth = 7; g.strokeStyle = PLUM; g.lineCap = 'round';
      if (e === 'squint') { g.arc(x, ey + 6, 16, Math.PI * 1.1, Math.PI * 1.9); } else { g.moveTo(x - 16, ey + 2); g.quadraticCurveTo(x, ey + 10, x + 16, ey + 2); }
      g.stroke(); continue;
    }
    if (e === 'sneeze') { g.beginPath(); g.lineWidth = 7; g.strokeStyle = PLUM; g.moveTo(x - s * 16, ey - 12); g.lineTo(x + s * 10, ey); g.lineTo(x - s * 16, ey + 12); g.stroke(); continue; }
    if (e === 'dizzy') {
      g.beginPath(); g.lineWidth = 5; g.strokeStyle = PLUM;
      for (let a = 0; a < 12; a += 0.3) { const r = a * 1.6; const px = x + Math.cos(a + (o.t || 0) * 0.6) * r, py = ey + Math.sin(a + (o.t || 0) * 0.6) * r; a ? g.lineTo(px, py) : g.moveTo(px, py); }
      g.stroke(); continue;
    }
    const big = e === 'shock' ? 1.25 : 1;
    const half = e === 'sneezePre' ? 0.45 : 1;
    ell(g, x, ey, 19 * big, 23 * big * half); outline(g, '#ffffff', 6);
    const pr = e === 'shock' ? 6 : 9.5;
    ell(g, x + gaze[0] * 6 + (e === 'angry' ? -s * 2 : 0), ey + gaze[1] * 6 + (half < 1 ? 4 : 2), pr, pr * half); g.fillStyle = PLUM; g.fill();
    if (half === 1) { ell(g, x + gaze[0] * 6 - 3, ey - 4, 3, 3); g.fillStyle = '#fff'; g.fill(); }
  }
  // brows
  const by = ey - 36;
  g.lineWidth = 9; g.strokeStyle = o.browCol || PLUM; g.lineCap = 'round';
  for (const s of [-1, 1]) {
    const x = cx + s * ex; g.beginPath();
    if (e === 'angry' || e === 'determined') { g.moveTo(x - s * -18, by - 8); g.lineTo(x - s * 16, by + 8 * (e === 'angry' ? 1.2 : 0.6)); }
    else if (e === 'shock' || e === 'sneezePre') { g.moveTo(x - 16, by - 8); g.quadraticCurveTo(x, by - 20, x + 16, by - 8); }
    else if (e === 'worried') { g.moveTo(x + s * 16, by + 2); g.lineTo(x - s * 16, by - 10); }
    else { g.moveTo(x - 16, by); g.quadraticCurveTo(x, by - 10, x + 16, by); }
    g.stroke();
  }
}

function mouth(g, cx, cy, o) {
  const e = o.expr, my = cy + 58;
  g.lineWidth = 7; g.strokeStyle = PLUM;
  if (e === 'grin' || e === 'squint' || e === 'cheer') {
    g.beginPath(); g.moveTo(cx - 36, my - 8); g.quadraticCurveTo(cx, my + 44, cx + 36, my - 8); g.closePath(); outline(g, '#7a1f2e', 6);
    g.beginPath(); g.moveTo(cx - 30, my - 6); g.lineTo(cx + 30, my - 6); g.lineTo(cx + 24, my + 4); g.lineTo(cx - 24, my + 4); g.closePath(); g.fillStyle = '#fff'; g.fill();
    ell(g, cx, my + 20, 14, 7); g.fillStyle = '#e8687a'; g.fill();
  } else if (e === 'shock' || e === 'sneezePre') {
    ell(g, cx, my + 6, e === 'shock' ? 16 : 11, e === 'shock' ? 22 : 13); outline(g, '#7a1f2e', 6);
  } else if (e === 'sneeze') {
    ell(g, cx, my + 8, 30, 26); outline(g, '#7a1f2e', 6);
    ell(g, cx, my + 20, 16, 8); g.fillStyle = '#e8687a'; g.fill();
  } else if (e === 'angry') {
    g.beginPath(); g.moveTo(cx - 30, my + 8); g.quadraticCurveTo(cx, my - 6, cx + 30, my + 8); g.lineTo(cx + 26, my + 16); g.quadraticCurveTo(cx, my + 6, cx - 26, my + 16); g.closePath(); outline(g, '#fff', 6);
  } else if (e === 'worried' || e === 'dizzy') {
    g.beginPath(); g.moveTo(cx - 24, my + 10);
    for (let i = 1; i <= 6; i++) g.lineTo(cx - 24 + i * 8, my + 10 + (i % 2 ? -6 : 0));
    g.stroke();
  } else { // smile / determined
    g.beginPath(); g.moveTo(cx - 26, my); g.quadraticCurveTo(cx, my + (e === 'determined' ? 10 : 22), cx + 28, my - 4); g.stroke();
  }
}

function head(g, cx, cy, o) {
  const hw = 78, hh = 92;
  // ears
  if (!o.helmet) for (const s of [-1, 1]) { ell(g, cx + s * hw * 0.98, cy + 8, 15, 22); outline(g, o.skin); }
  beanPath(g, cx, cy, hw, hh); outline(g, o.skin);
  if (o.view === 'back') {
    // hair covers back
    g.save(); beanPath(g, cx, cy, hw, hh); g.clip();
    g.fillStyle = o.hairCol || '#2a1a1a'; g.fillRect(cx - hw * 1.2, cy - hh * 1.2, hw * 2.4, hh * (o.bald ? 0.6 : 1.55));
    g.restore(); beanPath(g, cx, cy, hw, hh); g.lineWidth = LW; g.strokeStyle = PLUM; g.stroke();
  } else {
    // hair fringe
    if (o.hair === 'curly') {
      for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + i * 0.11); ell(g, cx + Math.cos(a) * hw * 0.88, cy - 30 + Math.sin(a) * hh * 0.82, 24, 22); outline(g, o.hairCol || '#1e1414', 6); }
    } else if (o.hair === 'side') {
      g.save(); beanPath(g, cx, cy, hw, hh); g.clip();
      g.beginPath(); g.moveTo(cx - hw * 1.2, cy - 20); g.quadraticCurveTo(cx - 20, cy - 70, cx + hw * 1.2, cy - 40); g.lineTo(cx + hw * 1.2, cy - hh * 1.3); g.lineTo(cx - hw * 1.2, cy - hh * 1.3); g.closePath(); g.fillStyle = o.hairCol || '#1e1414'; g.fill();
      g.restore();
    }
    // cheeks
    for (const s of [-1, 1]) { ell(g, cx + s * 52, cy + 34, 14, 9); g.fillStyle = 'rgba(232,90,100,0.35)'; g.fill(); }
    eyes(g, cx, cy, o);
    // nose
    ell(g, cx + 2, cy + 26, 14, 11); outline(g, o.skinD || '#b0704a', 5);
    if (o.expr === 'sneezePre' || o.expr === 'sneeze') { for (const s of [-1, 1]) { ell(g, cx + 2 + s * 6, cy + 30, 3.5, 3.5); g.fillStyle = PLUM; g.fill(); } }
    mouth(g, cx, cy, o);
    if (o.moustache) {
      g.beginPath(); const my = cy + 44;
      g.moveTo(cx, my - 6); g.bezierCurveTo(cx + 20, my - 16, cx + 46, my - 10, cx + 54, my + 4); g.bezierCurveTo(cx + 36, my + 2, cx + 18, my + 4, cx, my + 2);
      g.bezierCurveTo(cx - 18, my + 4, cx - 36, my + 2, cx - 54, my + 4); g.bezierCurveTo(cx - 46, my - 10, cx - 20, my - 16, cx, my - 6); g.closePath();
      outline(g, o.hairCol || '#1e1414', 5);
    }
  }
  // headgear
  if (o.hat === 'trilby') {
    ell(g, cx, cy - hh * 0.62, hw * 1.32, 22, 0); outline(g, '#6b4426');
    g.beginPath(); g.moveTo(cx - hw * 0.8, cy - hh * 0.62); g.bezierCurveTo(cx - hw * 0.86, cy - hh * 1.45, cx + hw * 0.86, cy - hh * 1.45, cx + hw * 0.8, cy - hh * 0.62); g.closePath(); outline(g, '#8a5a32');
    g.beginPath(); g.moveTo(cx - hw * 0.79, cy - hh * 0.7); g.lineTo(cx + hw * 0.79, cy - hh * 0.7); g.lineTo(cx + hw * 0.82, cy - hh * 0.86); g.lineTo(cx - hw * 0.82, cy - hh * 0.86); g.closePath(); outline(g, '#3a2418', 4);
    g.beginPath(); g.moveTo(cx - 20, cy - hh * 1.22); g.quadraticCurveTo(cx, cy - hh * 1.1, cx + 20, cy - hh * 1.22); g.lineWidth = 5; g.strokeStyle = PLUM; g.stroke();
  } else if (o.hat === 'cop') {
    g.beginPath(); g.moveTo(cx - hw * 0.95, cy - hh * 0.55); g.bezierCurveTo(cx - hw * 1.1, cy - hh * 1.35, cx + hw * 1.1, cy - hh * 1.35, cx + hw * 0.95, cy - hh * 0.55); g.closePath(); outline(g, '#b69a5c');
    g.beginPath(); g.moveTo(cx - hw * 0.96, cy - hh * 0.55); g.lineTo(cx + hw * 0.96, cy - hh * 0.55); g.lineTo(cx + hw * 0.9, cy - hh * 0.7); g.lineTo(cx - hw * 0.9, cy - hh * 0.7); g.closePath(); outline(g, '#b8262e', 4);
    if (o.view !== 'back') { g.beginPath(); g.moveTo(cx - hw * 0.9, cy - hh * 0.55); g.quadraticCurveTo(cx, cy - hh * 0.2, cx + hw * 0.9, cy - hh * 0.55); g.closePath(); outline(g, '#2a2020', 5); ell(g, cx, cy - hh * 0.92, 12, 13); outline(g, '#f2c94c', 4); }
  } else if (o.helmet) {
    g.beginPath(); g.moveTo(cx - hw * 1.08, cy + 10); g.bezierCurveTo(cx - hw * 1.2, cy - hh * 1.5, cx + hw * 1.2, cy - hh * 1.5, cx + hw * 1.08, cy + 10); g.lineTo(cx + hw * 0.8, cy + 10); g.lineTo(cx + hw * 0.8, cy - 40); g.lineTo(cx - hw * 0.8, cy - 40); g.lineTo(cx - hw * 0.8, cy + 10); g.closePath(); outline(g, '#f4f1ea');
    g.beginPath(); g.moveTo(cx - hw * 0.4, cy - hh * 1.02); g.lineTo(cx + hw * 0.4, cy - hh * 1.02); g.lineWidth = 12; g.strokeStyle = '#2b5fb3'; g.stroke();
  } else if (o.headband) {
    g.beginPath(); g.moveTo(cx - hw * 0.98, cy - 44); g.quadraticCurveTo(cx, cy - 62, cx + hw * 0.98, cy - 44); g.lineTo(cx + hw * 0.96, cy - 26); g.quadraticCurveTo(cx, cy - 44, cx - hw * 0.96, cy - 26); g.closePath(); outline(g, o.headband, 5);
  }
}

function torso(g, cx, top, bot, w0, w1, o) {
  g.beginPath(); g.moveTo(cx - w0 / 2, top + 30); g.quadraticCurveTo(cx - w0 / 2, top, cx - w0 / 2 + 40, top);
  g.lineTo(cx + w0 / 2 - 40, top); g.quadraticCurveTo(cx + w0 / 2, top, cx + w0 / 2, top + 30);
  g.lineTo(cx + w1 / 2, bot); g.lineTo(cx - w1 / 2, bot); g.closePath();
  outline(g, o.shirt);
  if (o.stripes) { g.save(); g.clip(); g.fillStyle = o.stripes; for (let y = top + 22; y < bot; y += 34) g.fillRect(cx - 200, y, 400, 13); g.restore(); g.lineWidth = LW; g.strokeStyle = PLUM; g.stroke(); }
  if (o.jacket) {
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 26, top); g.lineTo(cx + s * w0 / 2, top + 22); g.lineTo(cx + s * w1 / 2, bot); g.lineTo(cx + s * 44, bot); g.lineTo(cx + s * 34, top + 70); g.closePath(); outline(g, o.jacket); }
  }
  if (o.view !== 'back') {
    if (o.tie) { g.beginPath(); g.moveTo(cx - 12, top + 4); g.lineTo(cx + 12, top + 4); g.lineTo(cx + 16, top + 70); g.lineTo(cx, top + 86); g.lineTo(cx - 16, top + 70); g.closePath(); outline(g, o.tie, 5); }
    if (o.badge) { ell(g, cx + 50, top + 60, 12, 14); outline(g, '#f2c94c', 4); g.fillStyle = '#2a2a4a'; g.fillRect(cx - 80, top + 50, 40, 12); }
    if (o.belt) { g.fillStyle = '#4a2f20'; g.fillRect(cx - w1 / 2 + 4, bot - 34, w1 - 8, 18); }
  }
}

export function drawPerson(g, o) {
  // design space: seat card 400x520 (hips at bottom) or full 400x800 (feet at 790)
  const full = !!o.full;
  const cx = 200 + (o.lean || 0) * 20;
  const hy = 150 + (o.bob || 0);
  const shoulderY = 262 + (o.bob || 0) * 0.5;
  const bot = full ? 540 : 520;
  const sk = o.skin;
  const pose = o.pose || 'rest';
  const sleeve = o.sleeve || o.shirt;
  const back = [], front = [];
  // arm specs: [shoulder, elbow, hand]
  const L = [cx - 98, shoulderY + 22], R = [cx + 98, shoulderY + 22];
  const P = {
    rest: [[L, [cx - 118, 380], [cx - 100, 460]], [R, [cx + 118, 380], [cx + 100, 460]]],
    wheel: [[L, [cx - 120, 370], [cx - 66, 430]], [R, [cx + 120, 370], [cx + 66, 430]]],
    cheer: [[L, [cx - 150, 220], [cx - 150, 110]], [R, [cx + 150, 220], [cx + 150, 110]]],
    point: [[L, [cx - 118, 380], [cx - 70, 440]], [R, [cx + 170, 250], [cx + 190, 140]]],
    ready: [[L, [cx - 140, 340], [cx - 90, 300]], [R, [cx + 160, 210], [cx + 120, 100]]],
    throw: [[L, [cx - 140, 360], [cx - 110, 430]], [R, [cx + 60, 300], [cx - 120, 300]]],
    shield: [[L, [cx - 130, 330], [cx - 30, hy - 10]], [R, [cx + 130, 330], [cx + 30, hy - 10]]],
    flail: [[L, [cx - 170, 250], [cx - 130, 140]], [R, [cx + 170, 300], [cx + 190, 200]]],
    hold: [[L, [cx - 130, 380], [cx - 40, 360]], [R, [cx + 130, 380], [cx + 40, 360]]],
  }[pose] || null;
  if (full) {
    // legs
    const hipY = 520, footY = 785;
    for (const s of [-1, 1]) {
      if (o.legs === 'ride') {
        limb(g, [[cx + s * 40, hipY], [cx + s * 112, 610], [cx + s * 92, footY - 30]], 52, o.pants || '#3a4a6a');
        ell(g, cx + s * 96, footY - 16, 38, 18); outline(g, o.shoe || '#2a1a14');
      } else if (o.legs === 'flail') {
        limb(g, [[cx + s * 40, hipY], [cx + s * 120, 600 - s * 40], [cx + s * 150, 650 - s * 90]], 50, o.pants || '#3a4a6a');
        ell(g, cx + s * 156, 640 - s * 96, 36, 18); outline(g, o.shoe || '#2a1a14');
      } else {
        const kx = cx + s * 46 + (o.stride || 0) * s * 10;
        limb(g, [[cx + s * 40, hipY], [kx, 650], [cx + s * 46, footY - 20]], 52, o.pants || '#3a4a6a');
        ell(g, cx + s * 52, footY - 6, 40, 18); outline(g, o.shoe || '#3a2418');
      }
    }
  }
  const armW = 40;
  const drawArm = (a) => { limb(g, a, armW, sleeve); hand(g, a[2][0], a[2][1], sk); };
  if (o.view === 'back') {
    torso(g, cx, shoulderY, bot, 236, 206, o);
    if (P) { drawArm(P[0]); drawArm(P[1]); }
    head(g, cx, hy, o);
    return;
  }
  // arms behind torso when hands low; draw arms after torso for raised poses
  const raised = ['cheer', 'point', 'ready', 'flail', 'shield', 'throw', 'hold', 'wheel'].includes(pose);
  if (!raised && P) { drawArm(P[0]); drawArm(P[1]); }
  torso(g, cx, shoulderY, bot, 236, 206, o);
  if (o.wheel) {
    g.lineWidth = 16; g.strokeStyle = PLUM; ell(g, cx, 452, 92, 30); g.stroke();
    g.lineWidth = 9; g.strokeStyle = '#3a3036'; ell(g, cx, 452, 92, 30); g.stroke();
  }
  head(g, cx, hy, o);
  if (raised && P) { drawArm(P[0]); drawArm(P[1]); }
  // props in right hand
  if (P && o.prop) {
    const [hx, hy2] = P[1][2];
    if (o.prop === 'egg') { ell(g, hx, hy2 - 26, 22, 28); outline(g, '#fffdf0', 6); }
    if (o.prop === 'plate') { ell(g, hx, hy2 - 30, 52, 18, -0.3); outline(g, '#c9d2dc', 6); ell(g, hx, hy2 - 32, 30, 9, -0.3); g.lineWidth = 4; g.strokeStyle = '#8f9aa8'; g.stroke(); }
  }
}

export function drawDog(g, o) {
  // design 400x400, paws at bottom
  const cx = 200 + (o.lean || 0) * 20, cy = 170 + (o.bob || 0);
  const fur = '#c98a4a', furD = '#8a5a2c', muzzle = '#f3e2c4';
  // body / chest
  g.beginPath(); g.moveTo(cx - 90, 400); g.quadraticCurveTo(cx - 100, 250, cx, 240); g.quadraticCurveTo(cx + 100, 250, cx + 90, 400); g.closePath(); outline(g, fur);
  // collar
  g.beginPath(); g.moveTo(cx - 74, 282); g.quadraticCurveTo(cx, 312, cx + 74, 282); g.lineTo(cx + 78, 302); g.quadraticCurveTo(cx, 334, cx - 78, 302); g.closePath(); outline(g, '#d8342c', 5);
  ell(g, cx, 326, 13, 13); outline(g, '#f2c94c', 4);
  // paws
  for (const s of [-1, 1]) { ell(g, cx + s * 70, 380, 36, 24); outline(g, fur); }
  // ears (back)
  if (o.view === 'back') {
    ell(g, cx, cy, 88, 84); outline(g, fur);
    for (const s of [-1, 1]) { ell(g, cx + s * 80, cy + 20, 26, 54, s * 0.3); outline(g, furD); }
    return;
  }
  const flap = Math.sin((o.t || 0) * 0.5) * 0.15;
  for (const s of [-1, 1]) { ell(g, cx + s * 82, cy + 26, 26, 58, s * (0.35 + flap)); outline(g, furD); }
  ell(g, cx, cy, 86, 82); outline(g, fur);
  ell(g, cx, cy + 46, 52, 38); outline(g, muzzle, 6);
  // eyes
  for (const s of [-1, 1]) {
    if (o.blink) { g.beginPath(); g.lineWidth = 7; g.strokeStyle = PLUM; g.moveTo(cx + s * 34 - 13, cy - 12); g.quadraticCurveTo(cx + s * 34, cy - 4, cx + s * 34 + 13, cy - 12); g.stroke(); }
    else { ell(g, cx + s * 34, cy - 12, 15, 18); outline(g, '#fff', 5); ell(g, cx + s * 34 + 2, cy - 9, 8, 9); g.fillStyle = PLUM; g.fill(); }
  }
  ell(g, cx, cy + 26, 20, 14); outline(g, '#2a1a20', 5);
  if (o.expr === 'bark') { ell(g, cx, cy + 66, 26, 20); outline(g, '#7a1f2e', 5); }
  else {
    g.beginPath(); g.moveTo(cx - 26, cy + 52); g.quadraticCurveTo(cx - 12, cy + 68, cx, cy + 52); g.quadraticCurveTo(cx + 12, cy + 68, cx + 26, cy + 52); g.lineWidth = 6; g.strokeStyle = PLUM; g.stroke();
    g.beginPath(); g.moveTo(cx + 2, cy + 60); g.quadraticCurveTo(cx + 6, cy + 98 + Math.sin((o.t || 0) * 0.7) * 4, cx + 22, cy + 94); g.quadraticCurveTo(cx + 26, cy + 70, cx + 18, cy + 60); g.closePath(); outline(g, '#ef6f86', 5);
  }
}

export const CAST = {
  moosa: { skin: '#c98a5e', skinD: '#a86a40', hat: 'trilby', moustache: true, hairCol: '#1e1414', shirt: '#f2c43a', jacket: '#9a6a3c', tie: '#c8302c', sleeve: '#9a6a3c' },
  thorappan: { skin: '#b97a4e', skinD: '#965a34', hair: 'curly', hairCol: '#1a1212', headband: '#e2403a', shirt: '#f4f1ea', stripes: '#2f6fd1', pants: '#4a3a5a', moustache: false },
  cop: { skin: '#b9784a', skinD: '#955a30', hat: 'cop', moustache: true, hairCol: '#1e1414', shirt: '#c2a565', sleeve: '#c2a565', badge: true, belt: true, pants: '#a88c50' },
  rider: { skin: '#b9784a', skinD: '#955a30', helmet: true, moustache: true, hairCol: '#1e1414', shirt: '#c2a565', sleeve: '#c2a565', badge: true, pants: '#a88c50' },
};


export function smile(g, x, y, e, s = 1, line = PLUM) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'round';
  if (e === 'shock') { ell(g, 0, 8, 16, 20); outline(g, '#7a1f2e', 6); }
  else if (e === 'worried') { g.beginPath(); g.moveTo(-30, 16); g.quadraticCurveTo(0, -8, 30, 16); g.lineWidth = 9; g.strokeStyle = line; g.stroke(); }
  else if (['grin', 'squint', 'happy'].includes(e)) { g.beginPath(); g.moveTo(-46, -10); g.quadraticCurveTo(0, 2, 46, -10); g.quadraticCurveTo(38, 36, 0, 36); g.quadraticCurveTo(-38, 36, -46, -10); g.closePath(); outline(g, '#7a1f2e', 7); g.beginPath(); g.ellipse(0, 28, 20, 8, 0, 0, 7); g.fillStyle = '#ef6f86'; g.fill(); }
  else { g.beginPath(); g.moveTo(-32, 4); g.quadraticCurveTo(4, 22, 38, -4); g.lineWidth = 9; g.strokeStyle = line; g.stroke(); }
  g.restore();
}
