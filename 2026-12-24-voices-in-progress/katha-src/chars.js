// the ink bottle host (400 x 520, soles 512)
export function drawInk(g, o) {
  const cx = 200;
  for (const s of [-1, 1]) { limb(g, [[cx + s * 42, 410], [cx + s * 46, 488]], 18, '#24407a'); ell(g, cx + s * 56, 497, 32, 15); outline(g, '#d9a52a'); }
  const A = { hip: [[[92, 320], [44, 344], [88, 380]], [[308, 320], [356, 344], [312, 380]]], up: [[[96, 300], [42, 270], [48, 200]], [[304, 300], [358, 270], [352, 200]]], hush: [[[92, 330], [44, 360], [88, 392]], [[306, 330], [356, 392], [206, 352]]], think: [[[92, 330], [50, 372], [126, 390]], [[308, 330], [368, 380], [286, 380]]], point: [[[96, 310], [40, 280], [30, 214]], [[308, 320], [356, 344], [312, 380]]] }[o.pose || 'hip'];
  const front = ['hush', 'think'].includes(o.pose), arms = () => { for (const a of A) { limb(g, a, 17, '#24407a'); hand(g, a[2][0], a[2][1], '#fff6dc', 20); } };
  if (!front) arms();
  const body = () => { g.beginPath(); g.moveTo(150, 176); g.lineTo(250, 176); g.lineTo(252, 200); g.bezierCurveTo(330, 214, 334, 260, 328, 340); g.bezierCurveTo(326, 410, 300, 424, 200, 424); g.bezierCurveTo(100, 424, 74, 410, 72, 340); g.bezierCurveTo(66, 260, 70, 214, 148, 200); g.closePath(); };
  body(); outline(g, '#bfe0f2', 10); g.save(); body(); g.clip(); g.fillStyle = '#1d2f6a'; g.beginPath(); g.moveTo(0, 236); for (let x = 0; x <= 400; x += 20) g.lineTo(x, 236 + Math.sin(x * 0.03 + (o.sl || 0)) * 8); g.lineTo(400, 520); g.lineTo(0, 520); g.fill(); g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(108, 300, 12, 54, 0.1, 0, 7); g.fill(); g.restore(); body(); g.lineWidth = 10; g.strokeStyle = PLUM; g.stroke();
  g.beginPath(); g.roundRect(142, 160, 116, 26, 8); outline(g, '#e8f2f8', 8); g.beginPath(); g.roundRect(154, 108, 92, 56, 12); outline(g, '#b8763e', 9);
  g.save(); g.translate(cx, 300); g.scale(1.15, 1.15); eyes(g, 0, 0, { browCol: '#fff6dc', ...o }); g.restore();
  smile(g, cx, 362, o.expr, 0.95, '#fff6dc'); for (const s of [-1, 1]) { ell(g, cx + s * 92, 344, 13, 9); g.fillStyle = 'rgba(240,120,130,0.7)'; g.fill(); }
  if (front) arms();
}
// the spirit: a ribbon of red smoke with anklet bells
export function drawSpirit(g, o) {
  const t = o.t || 0; g.beginPath(); g.moveTo(200, 70); g.bezierCurveTo(310, 60, 330, 210, 292, 280);
  for (let i = 0; i <= 10; i++) { const y = 290 + i * 21, x = 200 + 78 * (1 - i / 11) + Math.sin(i * 0.9 + t) * 26; g.lineTo(x, y); }
  g.lineTo(186 + Math.sin(9 + t) * 30, 512);
  for (let i = 10; i >= 0; i--) { const y = 290 + i * 21, x = 200 - 78 * (1 - i / 11) + Math.sin(i * 0.9 + t + 0.6) * 26; g.lineTo(x, y); }
  g.bezierCurveTo(70, 210, 90, 60, 200, 70); g.closePath(); outline(g, '#c8202e', 11);
  g.strokeStyle = 'rgba(255,190,120,0.75)'; g.lineWidth = 9; g.lineCap = 'round'; for (const s of [-30, 24]) { g.beginPath(); g.moveTo(200 + s, 250); g.bezierCurveTo(230 + s, 310, 160 + s, 350, 200 + s + Math.sin(t) * 16, 420); g.stroke(); }
  for (const s of [-1, 1]) { g.save(); g.translate(200 + s * 42, 170); g.rotate(s * 0.3); ell(g, 0, 0, 27, 19); outline(g, '#fff3b0', 7); ell(g, 0, 2, 9, 12); g.fillStyle = PLUM; g.fill(); g.restore(); g.beginPath(); g.moveTo(200 + s * 16, 138); g.lineTo(200 + s * 72, 116); g.lineWidth = 11; g.strokeStyle = PLUM; g.stroke(); }
  ell(g, 200, 226, 20, 14); outline(g, '#4a0a1e', 6);
  for (let i = 0; i < 9; i++) { const a = -0.25 + i * 0.44 - 0.9, x = 200 + Math.sin(a) * 106, y = 268 + Math.cos(a) * 44; ell(g, x, y + Math.sin(t * 2 + i) * 4, 15, 15); outline(g, '#ffc83a', 6); }
}
