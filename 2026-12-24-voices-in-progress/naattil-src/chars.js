// Vilakku, the little brass lamp (400 x 520, soles 512)
export function drawVilakku(g, o) {
  const B = '#e8b23a', BD = '#c08418';
  for (const s of [-1, 1]) { limb(g, [[200 + s * 44, 420], [200 + s * 50, 488]], 18, BD); ell(g, 200 + s * 60, 498, 32, 14); outline(g, '#8a2c20'); }
  const A = { hip: [[[84, 340], [34, 372], [92, 408]], [[316, 340], [366, 372], [308, 408]]], up: [[[88, 320], [30, 280], [40, 196]], [[312, 320], [370, 280], [360, 196]]], point: [[[84, 340], [34, 372], [92, 408]], [[312, 320], [372, 290], [384, 206]]], shrug: [[[86, 336], [36, 364], [14, 312]], [[314, 336], [364, 364], [386, 312]]], hug: [[[84, 340], [40, 410], [150, 418]], [[316, 340], [360, 410], [250, 418]]] }[o.pose || 'hip'], front = o.pose === 'hug';
  const arms = () => { for (const a of A) { limb(g, a, 17, BD); hand(g, a[2][0], a[2][1], '#fff6dc', 21); } }; if (!front) arms();
  if (o.lit) { const w = Math.sin(o.t * 1.9) * 9, h = Math.sin(o.t * 2.7) * 8; const fl = (k, c, lw) => { g.beginPath(); g.moveTo(200, 236); g.bezierCurveTo(200 - 66 * k, 220, 200 - 52 * k + w, 150, 200 + w, 236 - (190 + h) * k); g.bezierCurveTo(200 + 52 * k + w, 150, 200 + 66 * k, 220, 200, 236); g.closePath(); if (lw) outline(g, c, lw); else { g.fillStyle = c; g.fill(); } }; fl(1, '#ff8a1f', 9); fl(0.68, '#ffc93a'); fl(0.38, '#fff3b0'); }
  else { g.lineCap = 'round'; g.beginPath(); g.moveTo(200, 236); g.quadraticCurveTo(206, 214, 214, 200); g.lineWidth = 22; g.strokeStyle = PLUM; g.stroke(); g.lineWidth = 10; g.strokeStyle = '#fff6dc'; g.stroke(); }
  g.beginPath(); g.moveTo(74, 262); g.bezierCurveTo(60, 380, 120, 446, 200, 446); g.bezierCurveTo(280, 446, 340, 380, 326, 262); g.closePath(); outline(g, B, 11);
  g.beginPath(); g.moveTo(98, 300); g.quadraticCurveTo(100, 372, 140, 408); g.lineWidth = 14; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,244,190,0.7)'; g.stroke();
  ell(g, 200, 258, 142, 30); outline(g, '#f6cf62', 10); ell(g, 200, 256, 108, 17); g.fillStyle = '#7a4a10'; g.fill();
  if (o.lit) { ell(g, 200, 254, 60, 10); g.fillStyle = '#ffb63a'; g.fill(); }
  g.save(); g.translate(200, 334); g.scale(1.02, 1.02); eyes(g, 0, 0, { ...o, browCol: 'rgba(0,0,0,0)' }); g.restore(); smile(g, 200, 392, o.expr, 0.8); for (const s of [-1, 1]) { ell(g, 200 + s * 82, 374, 15, 10); g.fillStyle = 'rgba(226,90,60,0.5)'; g.fill(); }
  if (front) arms();
}
export function drawTap(g) { // a hand, finger down (tip at 200, 512)
  g.beginPath(); g.roundRect(110, 30, 180, 120, 26); outline(g, '#2f6fb0', 10); g.beginPath(); g.roundRect(100, 130, 200, 46, 20); outline(g, '#ffffff', 9);
  g.beginPath(); g.moveTo(108, 176); g.lineTo(292, 176); g.quadraticCurveTo(318, 250, 300, 318); g.quadraticCurveTo(282, 350, 246, 336); g.lineTo(240, 486); g.quadraticCurveTo(236, 512, 200, 512); g.quadraticCurveTo(166, 512, 162, 486); g.lineTo(158, 330); g.quadraticCurveTo(96, 330, 96, 262); g.closePath(); outline(g, '#c98a5e', 11);
  g.lineWidth = 8; g.strokeStyle = PLUM; g.lineCap = 'round'; for (const x of [246, 276]) { g.beginPath(); g.moveTo(x, 336); g.quadraticCurveTo(x + 4, 300, x - 4, 274); g.stroke(); } g.beginPath(); g.roundRect(178, 474, 44, 30, 14); g.fillStyle = '#ffe2c8'; g.fill();
}
// a Malayali: shirt and kasavu mundu, or a kurta with trousers
export function drawMalayali(g, o) {
  drawPerson(g, o); if (!o.mundu) return;
  const cx = 200 + (o.lean || 0) * 20; g.beginPath(); g.moveTo(cx - 104, 520); g.lineTo(cx + 104, 520); g.lineTo(cx + 116, 752); g.quadraticCurveTo(cx, 768, cx - 116, 752); g.closePath(); outline(g, '#fff6e2', 9);
  g.save(); g.clip(); g.fillStyle = '#d8a02c'; g.fillRect(cx - 130, 722, 260, 16); g.fillRect(cx - 130, 744, 260, 6); g.beginPath(); g.moveTo(cx + 18, 520); g.lineTo(cx + 44, 520); g.lineTo(cx + 62, 760); g.lineTo(cx + 36, 760); g.closePath(); g.fill(); g.restore(); g.beginPath(); g.moveTo(cx - 30, 540); g.quadraticCurveTo(cx - 40, 640, cx - 34, 710); g.lineWidth = 5; g.strokeStyle = 'rgba(46,22,48,0.35)'; g.stroke();
}
