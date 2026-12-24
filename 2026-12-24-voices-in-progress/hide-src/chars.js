// the gold bangle (400 x 520, soles 512)
export function drawBangle(g, o) {
  for (const s of [-1, 1]) { limb(g, [[200 + s * 44, 380], [200 + s * 52, 484]], 17, '#c88a18'); ell(g, 200 + s * 62, 496, 31, 15); outline(g, '#b8322a'); }
  const A = { hip: [[[74, 270], [26, 310], [80, 350]], [[326, 270], [374, 310], [320, 350]]], up: [[[80, 240], [24, 200], [40, 126]], [[320, 240], [376, 200], [360, 126]]], hush: [[[74, 270], [26, 310], [80, 350]], [[326, 280], [366, 350], [210, 330]]], run: [[[78, 270], [20, 270], [30, 210]], [[322, 270], [380, 290], [370, 350]]] }[o.pose || 'hip'], front = o.pose === 'hush';
  const arms = () => { for (const a of A) { limb(g, a, 16, '#c88a18'); hand(g, a[2][0], a[2][1], '#fff6dc', 20); } }; if (!front) arms();
  for (const [w, c] of [[74, PLUM], [54, '#f2b62a']]) { g.beginPath(); g.ellipse(200, 252, 134, 134, 0, 0, 7); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } g.beginPath(); g.ellipse(200, 252, 146, 146, 0, 3.5, 5.0); g.lineWidth = 13; g.lineCap = 'round'; g.strokeStyle = '#fff0b0'; g.stroke();
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.3; ell(g, 200 + Math.cos(a) * 134, 252 + Math.sin(a) * 134, 10, 10); outline(g, i % 2 ? '#d8302c' : '#2f9a58', 5); }
  g.beginPath(); g.arc(200, 252, 104, 0, 7); g.fillStyle = '#fff1cf'; g.fill();
  g.save(); g.translate(200, 238); g.scale(1.12, 1.12); eyes(g, 0, 0, o); g.restore(); smile(g, 200, 298, o.expr, 0.85); if (front) arms();
}
export function drawBot(g, o) {
  for (const s of [-1, 1]) { limb(g, [[200 + s * 46, 410], [200 + s * 46, 484]], 24, '#8fa0b4'); g.beginPath(); g.roundRect(200 + s * 48 - 34, 482, 68, 28, 10); outline(g, '#4a5a70'); }
  const A = { hip: [[[96, 330], [44, 360], [92, 396]], [[304, 330], [356, 360], [308, 396]]], up: [[[96, 320], [40, 280], [50, 200]], [[304, 320], [360, 280], [350, 200]]], down: [[[96, 330], [60, 390], [70, 440]], [[304, 330], [340, 390], [330, 440]]] }[o.pose || 'hip']; for (const a of A) { limb(g, a, 20, '#8fa0b4'); hand(g, a[2][0], a[2][1], '#ffd23f', 22); }
  g.beginPath(); g.roundRect(96, 290, 208, 130, 24); outline(g, '#3aa0b8', 10); g.beginPath(); g.roundRect(150, 326, 100, 54, 12); outline(g, '#16323c', 7); g.fillStyle = '#7fffb0'; g.font = '40px "Luckiest Guy"'; g.textAlign = 'center'; g.fillText('BOT', 200, 368);
  g.beginPath(); g.moveTo(200, 104); g.lineTo(200, 60); g.lineWidth = 12; g.strokeStyle = PLUM; g.stroke(); ell(g, 200, 48, 19, 19); outline(g, o.t % 2 ? '#ff5a45' : '#ffd23f'); for (const s of [-1, 1]) { g.beginPath(); g.roundRect(200 + s * 124 - 18, 164, 36, 64, 10); outline(g, '#e0a42a'); }
  g.beginPath(); g.roundRect(80, 104, 240, 190, 44); outline(g, '#c8d4e0', 11); g.beginPath(); g.roundRect(104, 132, 192, 134, 28); outline(g, '#fff6dc', 8); g.save(); g.translate(200, 186); g.scale(1.05, 1.05); eyes(g, 0, 0, o); g.restore(); smile(g, 200, 236, o.expr, 0.75);
}
