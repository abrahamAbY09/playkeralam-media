// the horse host (400 x 520, soles 512). o: {expr, pose, run: phase or null, blink}
export function drawHorse(g, o) {
  const cream = '#f3e2bf', mane = '#dd9a22', teal = '#1f6f82', r = o.run, bob = r == null ? 0 : Math.abs(Math.sin(r)) * -10;
  g.save(); g.translate(0, bob);
  // tail
  g.beginPath(); g.moveTo(286, 372); g.quadraticCurveTo(372, 340 + Math.sin((r || o.t || 0) * 1.3) * 16, 356, 452); g.quadraticCurveTo(318, 430, 280, 402); g.closePath(); outline(g, mane, 9);
  g.restore();
  for (const s of [-1, 1]) { const k = r == null ? 0 : Math.sin(r + (s > 0 ? Math.PI : 0)), fx = 200 + s * 38 + (r == null ? s * 6 : k * 26), fy = r == null ? 488 : 488 - Math.max(0, k) * 46; limb(g, [[200 + s * 34, 402 + bob], [200 + s * 42, 446], [fx, fy]], 30, cream); g.beginPath(); g.roundRect(fx - 27, fy + 2, 54, 22, 8); outline(g, '#4a3444', 8); }
  g.translate(0, bob);
  const A = { hip: [[[124, 316], [66, 350], [118, 390]], [[276, 316], [334, 350], [282, 390]]], up: [[[124, 306], [52, 280], [56, 206]], [[276, 306], [348, 280], [344, 206]]], hush: [[[124, 316], [66, 350], [118, 390]], [[276, 322], [340, 330], [220, 236]]], think: [[[124, 316], [76, 372], [176, 386]], [[276, 322], [346, 350], [262, 262]]], shrug: [[[124, 312], [62, 346], [40, 290]], [[276, 312], [338, 346], [360, 290]]], reach: [[[124, 306], [70, 268], [104, 210]], [[276, 306], [330, 268], [296, 210]]] }[o.pose || 'hip'];
  const run = r != null && !o.pose ? [[[124, 312], [70, 340 + Math.sin(r) * 34], [98, 384 - Math.sin(r) * 60]], [[276, 312], [330, 340 - Math.sin(r) * 34], [302, 384 + Math.sin(r) * 60]]] : A;
  const front = ['hush', 'think'].includes(o.pose), arms = () => { for (const a of run) { limb(g, a, 24, cream); hand(g, a[2][0], a[2][1], '#4a3444', 22); } };
  if (!front) arms();
  g.beginPath(); g.moveTo(134, 290); g.lineTo(266, 290); g.bezierCurveTo(296, 330, 290, 410, 270, 424); g.lineTo(130, 424); g.bezierCurveTo(110, 410, 104, 330, 134, 290); g.closePath(); outline(g, teal, 10);
  g.beginPath(); g.moveTo(170, 290); g.lineTo(230, 290); g.lineTo(200, 356); g.closePath(); outline(g, cream, 7); g.fillStyle = '#ffd23f'; g.font = '62px "Luckiest Guy"'; g.textAlign = 'center'; g.fillText('?', 146, 392); for (const y of [376, 402]) { ell(g, 202, y, 6, 6); g.fill(); }
  // ears, mane, head
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(200 + s * 30, 92); g.lineTo(200 + s * 62, 26); g.lineTo(200 + s * 74, 104); g.closePath(); outline(g, cream, 9); }
  g.beginPath(); g.moveTo(180, 74); g.bezierCurveTo(280, 40, 318, 130, 296, 260); g.bezierCurveTo(290, 290, 262, 280, 262, 250); g.lineTo(250, 110); g.closePath(); outline(g, mane, 9);
  g.beginPath(); g.moveTo(200, 66); g.bezierCurveTo(284, 66, 278, 150, 264, 200); g.bezierCurveTo(290, 236, 270, 296, 200, 296); g.bezierCurveTo(130, 296, 110, 236, 136, 200); g.bezierCurveTo(122, 150, 116, 66, 200, 66); g.closePath(); outline(g, cream, 10);
  g.beginPath(); g.moveTo(166, 72); g.quadraticCurveTo(206, 30, 246, 74); g.quadraticCurveTo(222, 118, 190, 116); g.quadraticCurveTo(200, 92, 166, 72); g.closePath(); outline(g, mane, 8);
  g.save(); g.translate(200, 158); eyes(g, 0, 0, o); g.restore();
  g.beginPath(); g.ellipse(200, 246, 66, 44, 0, 0, 7); outline(g, '#fff3da', 8); for (const s of [-1, 1]) { ell(g, 200 + s * 22, 224, 6, 8); g.fillStyle = PLUM; g.fill(); } smile(g, 200, 252, o.expr, 0.78);
  g.beginPath(); g.moveTo(168, 300); g.lineTo(200, 312); g.lineTo(168, 326); g.closePath(); outline(g, '#e0a42a', 7); g.beginPath(); g.moveTo(232, 300); g.lineTo(200, 312); g.lineTo(232, 326); g.closePath(); outline(g, '#e0a42a', 7);
  if (front) arms();
}
// the film on the run: a framed board with legs. o: {run, expr, name}
export function drawFilm(g, o) {
  const r = o.run;
  for (const s of [-1, 1]) { const k = r == null ? 0 : Math.sin(r + (s > 0 ? Math.PI : 0)), fx = 200 + s * 50 + k * 28, fy = 494 - Math.max(0, k) * 50; limb(g, [[200 + s * 48, 400], [200 + s * 56, 446], [fx, fy]], 18, '#f3e6c4'); ell(g, fx + s * 8, fy + 4, 30, 15); outline(g, '#c8372b'); }
  for (const s of [-1, 1]) { const y = r == null ? 340 : 250 + Math.sin(r * 1.0 + s) * 26; limb(g, [[200 + s * 146, 300], [200 + s * 178, 290], [200 + s * 172, y]], 16, '#f3e6c4'); hand(g, 200 + s * 172, y, '#fff6dc', 18); }
  g.beginPath(); g.roundRect(42, 96, 316, 312, 20); outline(g, '#d9a52a', 11); g.beginPath(); g.roundRect(66, 120, 268, 264, 10); outline(g, o.name ? '#fff3cf' : '#7a2f5a', 8); g.textAlign = 'center'; g.textBaseline = 'middle';
  if (o.name) { let z = 74; g.font = `${z}px "Luckiest Guy"`; while (g.measureText(o.name).width > 246) { z -= 2; g.font = `${z}px "Luckiest Guy"`; } g.fillStyle = '#c8302c'; g.fillText(o.name, 200, 166); g.fillStyle = '#1f6b46'; g.font = '46px "Luckiest Guy"'; g.fillText(o.year, 200, 222); }
  else { g.fillStyle = 'rgba(255,210,63,0.95)'; g.font = '120px "Luckiest Guy"'; g.fillText('?', 200, 178); }
  g.save(); g.translate(200, o.name ? 290 : 280); g.scale(0.92, 0.92); eyes(g, 0, 0, { browCol: o.name ? PLUM : '#fff6dc', ...o }); g.restore(); smile(g, 200, o.name ? 342 : 336, o.expr, 0.8, o.name ? PLUM : '#fff6dc'); g.textBaseline = 'alphabetic';
}
