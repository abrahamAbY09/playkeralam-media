// the ticket host and his rival (400 x 520, soles 512). o: {rival, pose, expr}
export function drawTicket(g, o) {
  const col = o.rival ? '#8a5ac0' : '#ffd23f', ink = o.rival ? '#fff6dc' : PLUM;
  for (const s of [-1, 1]) { limb(g, [[200 + s * 44, 404], [200 + s * 48, 484]], 18, '#24407a'); ell(g, 200 + s * 58, 496, 32, 15); outline(g, '#4a3444'); }
  const A = { hip: [[[84, 310], [36, 342], [84, 378]], [[316, 310], [364, 342], [316, 378]]], up: [[[86, 296], [34, 262], [44, 188]], [[314, 296], [366, 262], [356, 188]]], point: [[[84, 310], [36, 342], [84, 378]], [[314, 300], [372, 270], [384, 200]]], cross: [[[84, 320], [60, 372], [220, 372]], [[316, 320], [340, 384], [178, 352]]], head: [[[86, 300], [26, 250], [104, 180]], [[314, 300], [374, 250], [296, 180]]], think: [[[84, 320], [44, 372], [110, 386]], [[316, 320], [372, 372], [268, 350]]] }[o.pose || 'hip'];
  const front = ['cross', 'head', 'think'].includes(o.pose), arms = () => { for (const a of A) { limb(g, a, 17, '#24407a'); hand(g, a[2][0], a[2][1], '#fff6dc', 20); } }; if (!front) arms();
  g.beginPath(); g.moveTo(84, 150); g.lineTo(316, 150); g.lineTo(316, 250); g.arc(316, 276, 24, -Math.PI / 2, Math.PI / 2, true); g.lineTo(316, 412); for (let i = 0; i < 8; i++) { g.lineTo(316 - i * 29 - 14, 426); g.lineTo(316 - (i + 1) * 29, 412); } g.lineTo(84, 300); g.arc(84, 276, 24, Math.PI / 2, -Math.PI / 2, true); g.closePath(); outline(g, col, 11);
  g.setLineDash([12, 10]); g.beginPath(); g.moveTo(116, 372); g.lineTo(284, 372); g.lineWidth = 5; g.strokeStyle = 'rgba(40,20,50,0.5)'; g.stroke(); g.setLineDash([]); g.fillStyle = ink; g.font = '38px "Luckiest Guy"'; g.textAlign = 'center'; g.fillText(o.rival ? 'RIVAL' : 'A → Z', 200, 408);
  g.save(); g.translate(200, 232); g.scale(1.15, 1.15); eyes(g, 0, 0, { browCol: ink, ...o }); g.restore(); smile(g, 200, 304, o.expr, 0.95, ink); for (const s of [-1, 1]) { ell(g, 200 + s * 84, 288, 13, 9); g.fillStyle = 'rgba(240,100,100,0.6)'; g.fill(); }
  if (o.tears) for (const s of [-1, 1]) { g.beginPath(); g.ellipse(200 + s * 44, 276 + o.tears * 40, 9, 15, 0, 0, 7); outline(g, '#7fd0ff', 5); }
  if (!o.rival) { g.beginPath(); g.moveTo(104, 138); g.bezierCurveTo(104, 66, 296, 66, 296, 138); g.closePath(); outline(g, '#24407a', 10); g.beginPath(); g.roundRect(94, 126, 212, 28, 10); outline(g, '#c8322a', 9); g.beginPath(); g.moveTo(120, 154); g.quadraticCurveTo(200, 186, 280, 154); g.closePath(); outline(g, '#1a1a2a', 8); ell(g, 200, 104, 15, 15); outline(g, '#ffd23f', 6); }
  else { g.beginPath(); g.moveTo(96, 152); g.bezierCurveTo(100, 84, 180, 96, 200, 74); g.bezierCurveTo(250, 92, 300, 84, 306, 152); g.quadraticCurveTo(250, 128, 200, 146); g.quadraticCurveTo(150, 128, 96, 152); g.closePath(); outline(g, '#2a1a30', 9); }
  if (front) arms();
}
