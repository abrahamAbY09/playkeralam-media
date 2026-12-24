// Pinny, the map pin (400 x 520, tip at 512)
export function drawPin(g, o) {
  const A = { up: [[[88, 250], [30, 220], [40, 140]], [[312, 250], [370, 220], [360, 140]]], hip: [[[84, 250], [30, 280], [82, 320]], [[316, 250], [370, 280], [318, 320]]], point: [[[84, 250], [30, 280], [82, 320]], [[312, 240], [372, 210], [386, 130]]], shrug: [[[86, 250], [34, 292], [18, 236]], [[314, 250], [366, 292], [382, 236]]], think: [[[84, 250], [30, 290], [96, 330]], [[316, 250], [372, 320], [262, 300]]] }[o.pose || 'hip'];
  const arms = () => { for (const a of A) { limb(g, a, 17, '#b8322a'); hand(g, a[2][0], a[2][1], '#fff6dc', 21); } }; if (o.pose !== 'think') arms();
  g.beginPath(); g.moveTo(200, 512); g.bezierCurveTo(170, 410, 64, 330, 64, 200); g.bezierCurveTo(64, 110, 126, 62, 200, 62); g.bezierCurveTo(274, 62, 336, 110, 336, 200); g.bezierCurveTo(336, 330, 230, 410, 200, 512); g.closePath(); outline(g, '#e2402c', 11);
  ell(g, 200, 200, 102, 100); outline(g, '#fff1cf', 8); g.beginPath(); g.ellipse(112, 118, 14, 32, 0.7, 0, 7); g.fillStyle = 'rgba(255,255,255,0.45)'; g.fill();
  g.save(); g.translate(200, 190); g.scale(1.1, 1.1); eyes(g, 0, 0, o); g.restore(); smile(g, 200, 246, o.expr, 0.85); for (const s of [-1, 1]) { ell(g, 200 + s * 78, 228, 13, 9); g.fillStyle = 'rgba(240,120,110,0.65)'; g.fill(); }
  if (o.pose === 'think') arms();
}
