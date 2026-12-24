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

export function drawFace(g, o) { // just a face, for a dish (400 x 293)
  g.save(); g.translate(200, 120); g.scale(1.75, 1.75); eyes(g, 0, 0, { ...o, browCol: 'rgba(0,0,0,0)' }); g.restore(); smile(g, 200, 214, o.expr, 1.35); for (const s of [-1, 1]) { ell(g, 200 + s * 132, 178, 22, 15); g.fillStyle = 'rgba(232,90,80,0.55)'; g.fill(); }
}
export function drawPappadam(g, o) { // the star of the sadya (400 x 520)
  for (const s of [-1, 1]) { limb(g, [[200 + s * 40, 400], [200 + s * 48, 486]], 17, '#c88a3a'); ell(g, 200 + s * 58, 497, 31, 14); outline(g, '#b8322a'); }
  const A = { up: [[[66, 250], [18, 210], [30, 130]], [[334, 250], [382, 210], [370, 130]]], hip: [[[62, 262], [16, 304], [70, 344]], [[338, 262], [384, 304], [330, 344]]], cool: [[[62, 262], [16, 304], [70, 344]], [[334, 250], [386, 220], [300, 196]]] }[o.pose || 'hip'], front = o.pose === 'cool'; const arms = () => { for (const a of A) { limb(g, a, 16, '#c88a3a'); hand(g, a[2][0], a[2][1], '#fff6dc', 20); } }; if (!front) arms();
  g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, r = 158 + 5 * Math.sin(i * 2.3) + 4 * Math.cos(i * 3.7), x = 200 + Math.cos(a) * r, y = 250 + Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); outline(g, '#f2c06a', 11);
  for (let i = 0; i < 30; i++) { const a = i * 2.4, d = 26 * Math.sqrt(i) * 1.0, x = 200 + Math.cos(a) * d, y = 250 + Math.sin(a) * d, r = 8 + (i * 7) % 11; ell(g, x, y, r, r * 0.9); g.fillStyle = i % 2 ? '#fbdc9a' : '#e2a548'; g.fill(); }
  if (o.pose === 'cool' || o.shades) { for (const s of [-1, 1]) { g.save(); g.translate(200 + s * 52, 226); g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 26 : 54; i ? g.lineTo(Math.cos(a) * q, Math.sin(a) * q) : g.moveTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); outline(g, '#2a2140', 9); g.beginPath(); g.moveTo(-18, -8); g.lineTo(4, -20); g.lineWidth = 8; g.strokeStyle = '#fff'; g.stroke(); g.restore(); } g.beginPath(); g.moveTo(176, 220); g.lineTo(224, 220); g.lineWidth = 11; g.strokeStyle = PLUM; g.stroke(); }
  else { g.save(); g.translate(200, 228); g.scale(1.3, 1.3); eyes(g, 0, 0, o); g.restore(); }
  smile(g, 200, 308, o.expr, 1.05); if (front) arms();
}
