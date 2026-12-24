/*
 * Play Keralam: the sadya on the front page. This paints the banana leaf (vazha ila) and every dish on it, from the
 * owner's own vazha ila design; index.html puts the games on it as links, and shared/home.js asks for the painting.
 *
 *   Sadya.paintLeaf(canvas, upright, tears)  the leaf, filling its canvas: lying down with its tip at the left (PC),
 *                                            or standing up with the tip at the bottom (phones); torn between sections
 *   Sadya.paintDish(canvas, name)            one dish (choru, upperi, pappadam, ...), drawn around the canvas's middle
 *
 * Light falls from the top left, where the lamp would stand. Everything is drawn with seeded randomness, so the same
 * dish looks the same on every visit. Nothing here reads or writes the page beyond the canvas it is given.
 */
(function () {
  'use strict';

  // Older browsers' canvases have no roundRect: a plain rounded path does the same for these small shapes.
  if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      const k = Math.max(0, Math.min(Number(r) || 0, Math.abs(w) / 2, Math.abs(h) / 2));
      this.moveTo(x + k, y);
      this.arcTo(x + w, y, x + w, y + h, k);
      this.arcTo(x + w, y + h, x, y + h, k);
      this.arcTo(x, y + h, x, y, k);
      this.arcTo(x, y, x + w, y, k);
      this.closePath();
    };
  }

  const TAU = Math.PI * 2;
  const rng = (n) => () => ((n = (n * 16807) % 2147483647) / 2147483647);
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  // k from -1 (black) to 1 (white)
  const shade = (h, k) => { const to = k > 0 ? 255 : 0, a = Math.abs(k); return `rgb(${hex(h).map((v) => Math.round(v + (to - v) * a)).join()})`; };
  
  function blob(rx, ry, r, wob = 0.07, n = 15) {
    const p = Array.from({ length: n }, (_, i) => { const a = i / n * TAU, k = 1 + (r() - 0.5) * 2 * wob; return [Math.cos(a) * rx * k, Math.sin(a) * ry * k]; });
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], path = new Path2D(), s = m(p[n - 1], p[0]);
    path.moveTo(...s);
    p.forEach((q, i) => path.quadraticCurveTo(...q, ...m(q, p[(i + 1) % n])));
    path.closePath();
    return path;
  }
  function mound(c, path, colour, rx, ry, lift = 1) {
    c.save();
    c.shadowColor = 'rgba(6,28,4,.6)'; c.shadowBlur = 13 * lift; c.shadowOffsetX = 5 * lift; c.shadowOffsetY = 7 * lift;
    const g = c.createRadialGradient(-rx * 0.35, -ry * 0.45, 2, 0, 0, rx * 1.15);
    g.addColorStop(0, shade(colour, 0.24)); g.addColorStop(0.55, colour); g.addColorStop(1, shade(colour, -0.42));
    c.fillStyle = g; c.fill(path);
    c.restore();
  }
  // points inside an oval, far ones first; l is how much light a point gets
  const spread = (n, rx, ry, r, k = 0.92) => Array.from({ length: n }, () => { const a = r() * TAU, d = Math.sqrt(r()) * k, x = Math.cos(a) * d * rx, y = Math.sin(a) * d * ry; return { x, y, d, a: r() * TAU, q: r(), l: -(x / rx * 0.45 + y / ry * 0.55) }; }).sort((a, b) => a.y - b.y);
  const oval = (c, x, y, w, h, a, f) => { c.beginPath(); c.ellipse(x, y, w, h, a, 0, TAU); c.fillStyle = f; c.fill(); };
  function shine(c, x, y, w, h, a, k) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(w, h);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(255,252,235,${k})`); g.addColorStop(1, 'rgba(255,252,235,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore();
  }
  function bar(c, p, len, wid, colour) { // a cut stick of vegetable
    c.save(); c.translate(p.x, p.y); c.rotate(p.a);
    c.fillStyle = 'rgba(20,10,0,.3)'; c.beginPath(); c.roundRect(-len / 2 + 1.5, -wid / 2 + 3, len, wid, wid * 0.4); c.fill();
    const g = c.createLinearGradient(0, -wid / 2, 0, wid / 2); g.addColorStop(0, shade(colour, 0.32)); g.addColorStop(0.5, colour); g.addColorStop(1, shade(colour, -0.3));
    c.fillStyle = g; c.beginPath(); c.roundRect(-len / 2, -wid / 2, len, wid, wid * 0.4); c.fill();
    c.restore();
  }
  function kariveppila(c, x, y, len, a) { // a curry leaf
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.moveTo(-len / 2 + 2, 3); c.quadraticCurveTo(0, -len * 0.3 + 3, len / 2 + 2, 3); c.quadraticCurveTo(0, len * 0.3 + 3, -len / 2 + 2, 3); c.fill();
    c.fillStyle = '#2C5A1C'; c.beginPath(); c.moveTo(-len / 2, 0); c.quadraticCurveTo(0, -len * 0.3, len / 2, 0); c.quadraticCurveTo(0, len * 0.3, -len / 2, 0); c.fill();
    c.fillStyle = '#4A8230'; c.beginPath(); c.moveTo(-len / 2, 0); c.quadraticCurveTo(0, -len * 0.3, len / 2, 0); c.fill();
    c.strokeStyle = '#9DBF6B'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-len / 2, 0); c.lineTo(len / 2, 0); c.stroke();
    c.restore();
  }
  const kaduku = (c, n, rx, ry, r) => spread(n, rx, ry, r, 0.8).forEach((p) => { oval(c, p.x, p.y, 2, 2, 0, '#1D0F0A'); oval(c, p.x - 0.6, p.y - 0.6, 0.6, 0.6, 0, '#9a8a80'); });
  function mulaku(c, x, y, len, a) { // a dried red chilli
    c.save(); c.translate(x, y); c.rotate(a); c.lineCap = 'round';
    for (const [w, col, dy] of [[8, 'rgba(0,0,0,.3)', 3], [7, '#7E130C', 0], [3, '#C4321E', -1.4]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-len / 2, dy); c.quadraticCurveTo(0, -len * 0.22 + dy, len / 2, dy + 2); c.stroke(); }
    c.restore();
  }
  function bowl(c, R, metal) { // a round vessel from above
    c.save(); c.shadowColor = 'rgba(4,20,2,.65)'; c.shadowBlur = 16; c.shadowOffsetX = 7; c.shadowOffsetY = 10;
    const g = c.createLinearGradient(-R, -R, R, R); metal.forEach((m, i) => g.addColorStop(i / (metal.length - 1), m));
    oval(c, 0, 0, R, R, 0, g); c.restore();
    const h = c.createLinearGradient(-R, -R, R, R); [...metal].reverse().forEach((m, i) => h.addColorStop(i / (metal.length - 1), m));
    oval(c, 0, 0, R * 0.9, R * 0.9, 0, h);
  }
  const BRASS = ['#FFF0B0', '#E3AE3C', '#8A5A12', '#F1C75C', '#7A4A0C'], STEEL = ['#FFFFFF', '#B9BEC6', '#6E7480', '#DDE1E8', '#5A606C'];
  
  /* every dish is drawn around 0,0 in a box of the size given */
  const DISH = {
    choru: [330, 236, (c) => { // rice, with parippu and ghee in the hollow
      const r = rng(5), p = blob(146, 98, r, 0.05, 18);
      mound(c, p, '#D8C9A8', 146, 98, 1.5);
      spread(1500, 146, 98, r, 0.985).forEach((g) => {
        const k = g.l * 0.55 - g.d * 0.12;
        c.save(); c.translate(g.x, g.y); c.rotate(g.a);
        oval(c, 0.9, 1.5, 6.6, 2.7, 0, 'rgba(120,88,44,.2)');
        oval(c, 0, 0, 6.6, 2.7, 0, shade(g.q < 0.16 ? '#F0D9C2' : '#F5ECD8', Math.max(-0.2, Math.min(0.85, k + 0.22))));
        oval(c, -0.8, -0.8, 4.2, 1, 0, 'rgba(255,255,255,.5)');
        if (g.q < 0.16) { c.strokeStyle = 'rgba(178,96,64,.42)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-3.6, 0); c.lineTo(3.4, 0); c.stroke(); }
        c.restore();
      });
      const d = blob(66, 40, r, 0.12, 13);
      c.save(); c.translate(4, -6);
      c.fillStyle = 'rgba(120,70,10,.35)'; c.save(); c.translate(-2, -3); c.scale(1.06, 1.08); c.fill(d); c.restore();
      const g = c.createLinearGradient(-50, -40, 40, 40); g.addColorStop(0, '#D99A17'); g.addColorStop(0.5, '#F2BE34'); g.addColorStop(1, '#F8D362');
      c.fillStyle = g; c.fill(d); c.clip(d);
      spread(90, 64, 38, r).forEach((q) => oval(c, q.x, q.y, 3.4, 2.6, q.a, q.q < 0.5 ? 'rgba(255,235,150,.75)' : 'rgba(190,120,10,.4)'));
      shine(c, -18, -14, 30, 11, -0.2, 0.8); shine(c, 24, 12, 16, 6, -0.3, 0.55);
      c.restore();
      kariveppila(c, 22, -10, 28, 0.5);
    }],
    avial: [200, 160, (c) => {
      const r = rng(21), rx = 82, ry = 58; mound(c, blob(rx, ry, r), '#C9BE7C', rx, ry);
      const V = ['#6E9A34', '#6E9A34', '#E9762B', '#E3C79A', '#D8E2A4', '#8DB04C', '#C6A46C', '#F0923C'];
      spread(88, rx, ry, r, 0.9).forEach((p) => bar(c, p, 24 + p.q * 16, 6.5 + p.q * 3.5, V[Math.floor(r() * V.length)]));
      spread(260, rx, ry, r, 0.92).forEach((p) => oval(c, p.x, p.y, 2.6, 1.4, p.a, `rgba(255,253,232,${0.45 + p.q * 0.4})`));
      kariveppila(c, 14, -14, 30, -0.5); kariveppila(c, -26, 12, 26, 0.7);
    }],
    pachadi: [180, 150, (c) => {
      const r = rng(8), rx = 70, ry = 52, p = blob(rx, ry, r, 0.06); mound(c, p, '#D5457E', rx, ry);
      c.save(); c.clip(p); c.lineCap = 'round';
      for (let i = 0; i < 9; i++) { c.strokeStyle = i % 2 ? 'rgba(255,196,218,.62)' : 'rgba(160,24,86,.5)'; c.lineWidth = 7 - i * 0.4; c.beginPath(); c.ellipse(3, 0, 60 - i * 6.4, 42 - i * 4.6, 0.2, i * 0.8, i * 0.8 + 4.2); c.stroke(); }
      spread(120, rx, ry, r).forEach((q) => { c.strokeStyle = q.q < 0.5 ? 'rgba(142,18,72,.7)' : 'rgba(255,170,200,.6)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x + Math.cos(q.a) * 8, q.y + Math.sin(q.a) * 5); c.stroke(); });
      shine(c, -24, -20, 30, 12, -0.4, 0.6); c.restore();
      kaduku(c, 16, rx, ry, r); kariveppila(c, 12, 4, 30, 0.3); mulaku(c, -14, 12, 28, -0.5);
    }],
    kaalan: [180, 150, (c) => {
      const r = rng(31), rx = 70, ry = 51, p = blob(rx, ry, r, 0.06); mound(c, p, '#DDA41F', rx, ry);
      c.save(); c.clip(p);
      spread(24, rx, ry, r, 0.8).forEach((q) => { oval(c, q.x + 1, q.y + 3, 12, 8, q.a, 'rgba(110,64,0,.35)'); oval(c, q.x, q.y, 11.5, 7.6, q.a, shade('#EDBE4A', q.l * 0.4)); shine(c, q.x - 3, q.y - 3, 6, 3, q.a, 0.6); });
      spread(90, rx, ry, r).forEach((q) => oval(c, q.x, q.y, 1, 1, 0, q.q < 0.5 ? '#5B3305' : 'rgba(255,240,180,.8)'));
      shine(c, -24, -19, 30, 11, -0.3, 0.55); c.restore();
      kaduku(c, 14, rx, ry, r); kariveppila(c, -16, 10, 28, 0.2); kariveppila(c, 20, -8, 28, -0.8); mulaku(c, 14, 18, 30, 0.2);
    }],
    inji: [150, 120, (c) => {
      const r = rng(12), rx = 52, ry = 38, p = blob(rx, ry, r, 0.08); mound(c, p, '#4E1C0A', rx, ry);
      c.save(); c.clip(p);
      spread(110, rx, ry, r).forEach((q) => { oval(c, q.x + 0.6, q.y + 1.4, 4.2, 2.4, q.a, 'rgba(0,0,0,.45)'); oval(c, q.x, q.y, 4, 2.3, q.a, shade(q.q < 0.5 ? '#8A3A14' : '#6A260C', q.l * 0.5)); });
      shine(c, -17, -14, 22, 9, -0.4, 0.75); shine(c, 14, 8, 12, 4, -0.2, 0.45); c.restore();
      kaduku(c, 7, rx, ry, r); kariveppila(c, 8, -4, 22, 0.7);
    }],
    achar: [150, 120, (c) => {
      const r = rng(44), rx = 52, ry = 38, p = blob(rx, ry, r, 0.1); mound(c, p, '#A62A0C', rx, ry);
      spread(24, rx, ry, r, 0.82).forEach((q) => {
        c.save(); c.translate(q.x, q.y); c.rotate(q.a); const col = q.q < 0.3 ? '#C9A02A' : q.q < 0.65 ? '#D2501A' : '#B7300F';
        c.fillStyle = 'rgba(40,4,0,.45)'; c.beginPath(); c.roundRect(-8, -4, 19, 13, 5); c.fill();
        c.fillStyle = shade(col, q.l * 0.4); c.beginPath(); c.roundRect(-9, -7, 19, 13, 5); c.fill(); c.restore();
        shine(c, q.x - 3, q.y - 3, 7, 3, q.a, 0.8);
      });
      spread(60, rx, ry, r).forEach((q) => oval(c, q.x, q.y, 1.1, 1.1, 0, q.q < 0.5 ? '#FFB067' : '#5A0D02'));
      shine(c, 18, 16, 16, 5, -0.3, 0.55);
    }],
    olan: [180, 150, (c) => {
      const r = rng(17), rx = 70, ry = 51, p = blob(rx, ry, r, 0.06); mound(c, p, '#E9E4CB', rx, ry);
      c.save(); c.clip(p);
      spread(22, rx, ry, r, 0.86).forEach((q) => { c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.fillStyle = 'rgba(90,100,40,.28)'; c.beginPath(); c.roundRect(-10, -5, 22, 15, 4); c.fill(); c.fillStyle = shade('#D3E0AE', q.l * 0.4); c.beginPath(); c.roundRect(-11, -7, 22, 14, 4); c.fill(); c.strokeStyle = 'rgba(255,255,240,.8)'; c.lineWidth = 1.2; c.stroke(); c.restore(); });
      spread(24, rx, ry, r, 0.8).forEach((q) => { oval(c, q.x + 1, q.y + 2.2, 6.6, 4.2, q.a, 'rgba(60,30,10,.4)'); oval(c, q.x, q.y, 6.4, 4, q.a, '#7C1F18'); oval(c, q.x - 1, q.y - 1.2, 3, 1.3, q.a, 'rgba(255,190,170,.7)'); });
      spread(26, rx, ry, r).forEach((q) => { c.strokeStyle = 'rgba(214,176,60,.65)'; c.lineWidth = 1; c.beginPath(); c.arc(q.x, q.y, 2 + q.q * 3, 0, TAU); c.stroke(); });
      c.restore(); kariveppila(c, 10, -8, 30, 0.2); kariveppila(c, -22, 14, 24, -0.6);
    }],
    thoran: [180, 150, (c) => {
      const r = rng(27), rx = 70, ry = 52; mound(c, blob(rx, ry, r, 0.09), '#5E8A2A', rx, ry);
      const V = ['#7DB03A', '#5F9A2B', '#A6CB5B', '#F6F2DC', '#F6F2DC', '#8FBF48', '#E9772C'];
      spread(700, rx, ry, r, 0.97).forEach((q) => { c.save(); c.translate(q.x, q.y); c.rotate(q.a); const w = 4 + q.q * 4; c.fillStyle = 'rgba(16,36,4,.4)'; c.fillRect(-w / 2 + 0.6, -0.4, w, 3.8); c.fillStyle = shade(V[Math.floor(r() * V.length)], q.l * 0.4); c.fillRect(-w / 2, -1.8, w, 3.6); c.restore(); });
      kaduku(c, 18, rx, ry, r); mulaku(c, 16, -10, 28, 0.5); kariveppila(c, -18, 6, 26, -0.4);
    }],
    koottukari: [190, 156, (c) => {
      const r = rng(39), rx = 76, ry = 55; mound(c, blob(rx, ry, r, 0.08), '#80471A', rx, ry);
      spread(38, rx, ry, r, 0.88).forEach((q) => bar(c, q, 17, 14, q.q < 0.5 ? '#C98B3C' : '#B26F28'));
      spread(46, rx, ry, r, 0.88).forEach((q) => { oval(c, q.x + 1.2, q.y + 2.4, 6.4, 5.6, 0, 'rgba(20,6,0,.5)'); const g = c.createRadialGradient(q.x - 2, q.y - 2.4, 0.5, q.x, q.y, 7); g.addColorStop(0, '#A2653A'); g.addColorStop(0.5, '#4B2410'); g.addColorStop(1, '#2A1006'); oval(c, q.x, q.y, 6.2, 5.4, q.a, g); });
      spread(170, rx, ry, r).forEach((q) => { c.strokeStyle = q.q < 0.5 ? '#D9A05A' : '#8E5220'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x + Math.cos(q.a) * 6, q.y + Math.sin(q.a) * 4); c.stroke(); });
      kariveppila(c, 22, 6, 28, 0.6); mulaku(c, -20, -12, 32, 0.3);
    }],
    upperi: [180, 144, (c) => {
      const r = rng(52); c.save(); c.shadowColor = 'rgba(6,28,4,.6)'; c.shadowBlur = 12; c.shadowOffsetX = 5; c.shadowOffsetY = 7; c.fillStyle = '#A96D08'; c.fill(blob(60, 42, r, 0.1)); c.restore();
      spread(46, 66, 47, r, 0.95).forEach((q) => {
        c.save(); c.translate(q.x, q.y); c.rotate(q.a); const w = 16.5, h = 11 + q.q * 5;
        oval(c, 1.6, 3, w, h, 0, 'rgba(90,46,0,.42)');
        const g = c.createLinearGradient(-w, -h, w, h); g.addColorStop(0, '#FFE27A'); g.addColorStop(0.55, '#F4B827'); g.addColorStop(1, '#D58E10');
        oval(c, 0, 0, w, h, 0, g); c.strokeStyle = '#C27C0A'; c.lineWidth = 1.4; c.stroke();
        c.strokeStyle = 'rgba(190,116,6,.5)'; c.lineWidth = 1; for (const k of [-0.4, 0, 0.4]) { c.beginPath(); c.moveTo(-w * 0.3, h * k * 0.8); c.lineTo(w * 0.32, h * k); c.stroke(); }
        c.restore();
      });
    }],
    sharkara: [170, 136, (c) => {
      const r = rng(61); c.save(); c.shadowColor = 'rgba(6,28,4,.6)'; c.shadowBlur = 12; c.shadowOffsetX = 5; c.shadowOffsetY = 7; c.fillStyle = '#4F260C'; c.fill(blob(54, 38, r, 0.1)); c.restore();
      spread(36, 60, 42, r, 0.92).forEach((q) => {
        c.save(); c.translate(q.x, q.y); c.rotate(q.a);
        c.fillStyle = 'rgba(30,10,0,.5)'; c.beginPath(); c.roundRect(-10, -5, 24, 17, 7); c.fill();
        const g = c.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, '#D19A5C'); g.addColorStop(0.45, '#9A5722'); g.addColorStop(1, '#6A3411');
        c.fillStyle = g; c.beginPath(); c.roundRect(-12, -8.5, 24, 17, 7); c.fill(); c.restore();
        for (let i = 0; i < 9; i++) oval(c, q.x + (r() - 0.5) * 18, q.y + (r() - 0.5) * 12, 0.9, 0.9, 0, 'rgba(255,226,180,.75)');
      });
    }],
    pappadam: [210, 190, (c) => {
      const r = rng(73), R = 84, p = blob(R, R * 0.93, r, 0.035, 22);
      mound(c, p, '#EBB862', R, R, 1.5);
      c.save(); c.clip(p);
      for (let i = 0; i < 130; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R * 0.95, x = Math.cos(a) * d, y = Math.sin(a) * d * 0.93, s = 3.5 + r() * r() * 15; oval(c, x + s * 0.16, y + s * 0.22, s, s * 0.9, 0, 'rgba(150,86,14,.42)'); const g = c.createRadialGradient(x - s * 0.35, y - s * 0.4, 0.2, x, y, s); g.addColorStop(0, '#FFF1C4'); g.addColorStop(0.6, '#F2C878'); g.addColorStop(1, '#D9A04A'); oval(c, x, y, s * 0.94, s * 0.84, 0, g); }
      spread(70, R, R, r).forEach((q) => oval(c, q.x, q.y, 1.1, 1.1, 0, 'rgba(110,56,6,.6)'));
      c.restore(); c.strokeStyle = 'rgba(150,88,16,.65)'; c.lineWidth = 2; c.stroke(p);
    }],
    rasam: [170, 170, (c) => {
      const r = rng(84); bowl(c, 70, STEEL);
      const g = c.createRadialGradient(-18, -18, 4, 0, 0, 62); g.addColorStop(0, '#D9632A'); g.addColorStop(0.7, '#A93A12'); g.addColorStop(1, '#6E1E06'); oval(c, 0, 0, 59, 59, 0, g);
      spread(16, 54, 54, r, 0.85).forEach((q) => { oval(c, q.x, q.y, 9, 6, q.a, 'rgba(200,44,20,.9)'); shine(c, q.x - 2, q.y - 2, 5, 2.4, q.a, 0.6); });
      spread(26, 54, 54, r).forEach((q) => { c.strokeStyle = 'rgba(255,190,90,.75)'; c.lineWidth = 1.1; c.beginPath(); c.arc(q.x, q.y, 2 + q.q * 4, 0, TAU); c.stroke(); });
      spread(12, 50, 50, r, 0.8).forEach((q) => { for (let i = 0; i < 3; i++) oval(c, q.x + Math.cos(q.a + i * 2.1) * 4, q.y + Math.sin(q.a + i * 2.1) * 4, 4.2, 3, q.a + i, '#4E8B2A'); });
      kaduku(c, 14, 50, 50, r); shine(c, -20, -26, 26, 9, -0.6, 0.6);
    }],
    payasam: [230, 220, (c) => {
      const r = rng(95); // an uruli with its two handles
      for (const s of [-1, 1]) { c.lineWidth = 12; c.strokeStyle = '#8A5A12'; c.beginPath(); c.arc(s * 92, 3, 14, 0, TAU); c.stroke(); c.lineWidth = 6; c.strokeStyle = '#F1C75C'; c.beginPath(); c.arc(s * 92, 1, 14, 0, TAU); c.stroke(); }
      bowl(c, 94, BRASS);
      const g = c.createRadialGradient(-24, -26, 6, 0, 0, 82); g.addColorStop(0, '#C98545'); g.addColorStop(0.7, '#9A5522'); g.addColorStop(1, '#5E2C0C'); oval(c, 0, 0, 78, 78, 0, g);
      c.save(); c.beginPath(); c.arc(0, 0, 77, 0, TAU); c.clip();
      spread(80, 74, 74, r).forEach((q) => { c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.fillStyle = 'rgba(60,24,4,.35)'; c.fillRect(-6, -2, 14, 9); c.fillStyle = shade('#D9A873', q.l * 0.4); c.fillRect(-7, -4, 14, 9); c.restore(); });
      c.lineCap = 'round';
      spread(13, 66, 66, r, 0.85).forEach((q) => { for (const [w, col, d] of [[9, 'rgba(50,18,0,.45)', 2.6], [8.4, '#E9C68A', 0], [3.4, '#FFF0CC', -1.4]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(q.x, q.y + d, 8, q.a, q.a + 2.5); c.stroke(); } });
      spread(11, 66, 66, r, 0.85).forEach((q) => { oval(c, q.x + 1, q.y + 2, 7.4, 6, q.a, 'rgba(30,6,0,.5)'); oval(c, q.x, q.y, 7, 5.6, q.a, '#4A1410'); shine(c, q.x - 2, q.y - 2, 4, 2.2, 0, 0.7); });
      shine(c, -28, -34, 34, 11, -0.6, 0.5); c.restore();
    }],
    vilakku: [230, 230, (c) => { // the lamp from above, five wicks lit
      const glow = c.createRadialGradient(0, 0, 10, 0, 0, 114); glow.addColorStop(0, 'rgba(255,190,80,.7)'); glow.addColorStop(1, 'rgba(255,140,30,0)'); oval(c, 0, 0, 114, 114, 0, glow);
      bowl(c, 62, BRASS); const o = c.createRadialGradient(-10, -10, 2, 0, 0, 52); o.addColorStop(0, '#E8B63C'); o.addColorStop(1, '#6E3F06'); oval(c, 0, 0, 47, 47, 0, o); shine(c, -14, -18, 20, 8, -0.6, 0.7);
      for (let i = 0; i < 5; i++) { c.save(); c.rotate(i / 5 * TAU - Math.PI / 2);
        c.strokeStyle = '#FFF3DA'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(24, 0); c.lineTo(56, 0); c.stroke();
        const f = c.createRadialGradient(64, 0, 2, 66, 0, 26); f.addColorStop(0, 'rgba(255,236,160,.95)'); f.addColorStop(1, 'rgba(255,150,30,0)'); oval(c, 66, 0, 26, 26, 0, f);
        c.fillStyle = '#FF9A1F'; c.beginPath(); c.moveTo(54, 0); c.quadraticCurveTo(62, -11, 90, 0); c.quadraticCurveTo(62, 11, 54, 0); c.fill();
        c.fillStyle = '#FFF3B8'; c.beginPath(); c.moveTo(56, 0); c.quadraticCurveTo(62, -5.5, 76, 0); c.quadraticCurveTo(62, 5.5, 56, 0); c.fill(); c.restore(); }
      bowl(c, 15, BRASS); oval(c, 0, 0, 6, 6, 0, '#FFF0B0');
    }],
    vellam: [150, 150, (c) => { // a steel tumbler of pink pathimugham water
      bowl(c, 58, STEEL); const g = c.createRadialGradient(-14, -16, 3, 0, 0, 50); g.addColorStop(0, '#F3A08C'); g.addColorStop(1, '#B2473C'); oval(c, 0, 0, 49, 49, 0, g);
      c.strokeStyle = 'rgba(255,240,230,.5)'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 42, 3.4, 5.2); c.stroke(); shine(c, -14, -20, 20, 7, -0.6, 0.8);
    }],
    pazham: [210, 120, (c) => { // the banana beside the pappadam
      c.save(); c.shadowColor = 'rgba(6,28,4,.6)'; c.shadowBlur = 12; c.shadowOffsetX = 5; c.shadowOffsetY = 8;
      const g = c.createLinearGradient(0, -30, 0, 34); g.addColorStop(0, '#FFE98A'); g.addColorStop(0.5, '#F5C630'); g.addColorStop(1, '#C68A10');
      c.fillStyle = g; c.beginPath(); c.moveTo(-88, -22); c.bezierCurveTo(-50, 14, 40, 22, 84, -20); c.bezierCurveTo(92, -26, 98, -16, 92, -8); c.bezierCurveTo(56, 48, -58, 46, -92, -10); c.bezierCurveTo(-96, -18, -94, -26, -88, -22); c.fill(); c.restore();
      c.strokeStyle = 'rgba(160,104,6,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-84, -12); c.bezierCurveTo(-46, 26, 42, 32, 86, -10); c.stroke();
      oval(c, -90, -17, 6, 5, 0.6, '#4A3208'); oval(c, 91, -17, 5, 5, 0, '#5E430C'); [[-30, 14], [12, 20], [40, 8], [-52, 4]].forEach(([x, y]) => oval(c, x, y, 3.2, 1.8, 0.4, 'rgba(94,56,6,.55)'));
    }],
  };
  function paintDish(cv, name) {
    const [w, h, draw] = DISH[name], k = Math.min(2, devicePixelRatio || 1) * 1.25;
    cv.width = w * k; cv.height = h * k; cv.style.aspectRatio = `${w} / ${h}`;
    const c = cv.getContext('2d'); c.scale(k, k); c.translate(w / 2, h / 2); draw(c);
  }
  
  /* the leaf: 1200 long and 540 across, its tip at the left; on a phone it stands up, tip at the bottom.
     cuts: [where along the leaf from 0 to 1, which half: -1 upper, 1 lower, 0 both]. The leaf is torn there, along its veins, as real ones tear. */
  function paintLeaf(cv, upright, cuts) {
    const L = 1200, B = 540, w = cv.clientWidth, h = cv.clientHeight, k = Math.min(2, devicePixelRatio || 1);
    cv.width = w * k; cv.height = h * k;
    const c = cv.getContext('2d'), m = 18, lean = upright ? 24 : 58;
    c.scale(k, k);
    if (upright) c.transform(0, -(h - m * 2) / L, (w - m * 2) / B, 0, m, h - m); else c.transform((w - m * 2) / L, 0, 0, (h - m * 2) / B, m, m);
    const rib = (x) => (upright ? 270 : 274) + Math.sin(x / L * 2.6) * (upright ? 3 : 7);
    const p = new Path2D(upright
      ? 'M0 270C12 196 44 108 128 52C180 20 262 9 380 7C640 1 900 5 1040 9C1100 11 1150 15 1190 22C1198 110 1190 170 1198 240C1201 270 1194 320 1199 370C1194 430 1197 476 1188 520C1090 532 820 537 560 536C420 536 250 534 180 518C70 488 14 360 0 270Z'
      : 'M0 272C36 214 92 128 196 78C300 30 430 12 572 7C740 2 900 6 1020 14C1090 20 1150 26 1186 34C1196 110 1192 160 1198 230C1200 262 1194 300 1199 340C1192 410 1196 460 1184 508C1080 524 960 532 836 534C660 538 480 534 366 518C210 486 70 392 0 272Z');
    c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 26 * k; c.shadowOffsetX = 6 * k; c.shadowOffsetY = 12 * k; c.fillStyle = '#2F7A25'; c.fill(p); c.restore();
    c.save(); c.clip(p);
    const g = c.createLinearGradient(0, 0, 0, B); [[0, '#1F6420'], [0.2, '#2F7E27'], [0.47, '#4F9C34'], [0.53, '#4A9632'], [0.8, '#2C7825'], [1, '#195819']].forEach(([a, b]) => g.addColorStop(a, b));
    c.fillStyle = g; c.fillRect(0, 0, L, B);
    const r = rng(3);
    // the way a vein runs: out from the midrib, leaning to the tip
    const at = (x, up, t) => { const y = rib(x), u = 1 - t, f = (a, b, d, e) => u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * d + t * t * t * e; return [f(x, x - lean * 0.12, x - lean * 0.5, x - lean), y + up * f(0, 60, 170, 300)]; };
    const vein = (x, up) => { const y = rib(x); c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x - lean * 0.12, y + up * 60, x - lean * 0.5, y + up * 170, x - lean, y + up * 300); };
    for (let x = 0; x < L + 90; x += 34 + r() * 30) for (const up of [-1, 1]) { vein(x, up); c.strokeStyle = r() < 0.5 ? 'rgba(190,226,110,.13)' : 'rgba(6,50,10,.17)'; c.lineWidth = 12 + r() * 16; c.stroke(); }
    for (let x = 4; x < L + 90; x += 7.5) for (const up of [-1, 1]) { vein(x + r() * 2, up); c.strokeStyle = r() < 0.55 ? 'rgba(204,234,140,.2)' : 'rgba(5,46,8,.26)'; c.lineWidth = 0.7 + r() * 0.8; c.stroke(); }
    // the sheen of a washed leaf
    for (const [x, y, rx, ry, a] of [[330, 120, 320, 70, 0.2], [760, 90, 330, 56, 0.13], [560, 420, 420, 70, 0.1]]) { c.save(); c.translate(x, y); c.scale(rx, ry); const s = c.createRadialGradient(0, 0, 0, 0, 0, 1); s.addColorStop(0, `rgba(240,255,200,${a})`); s.addColorStop(1, 'rgba(240,255,200,0)'); c.fillStyle = s; c.fillRect(-1, -1, 2, 2); c.restore(); }
    c.restore();
    c.strokeStyle = 'rgba(206,214,110,.75)'; c.lineWidth = 2.4; c.stroke(p);
    // the tears between the sections: a pale lip, then right through to the floor
    const wide = upright ? 13 : 17;
    for (const [pos, side] of cuts) for (const up of side ? [side] : [-1, 1]) {
      const t = new Path2D(), n = 34, a = [], b = [];
      for (let i = 0; i <= n; i++) { const q = i / n, [x, y] = at(pos * L, up, q), half = wide * (0.16 + 0.84 * Math.pow(q, 0.8)) / 2; a.push([x - half + (r() - 0.5) * 2.4, y]); b.push([x + half + (r() - 0.5) * 2.4, y]); }
      [...a, ...b.reverse()].forEach(([x, y], i) => (i ? t.lineTo(x, y) : t.moveTo(x, y))); t.closePath();
      c.save(); c.clip(p);
      c.lineJoin = 'round'; c.strokeStyle = 'rgba(8,48,8,.4)'; c.lineWidth = 11; c.stroke(t);
      c.strokeStyle = '#D5DE86'; c.lineWidth = 4.6; c.stroke(t);
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(t);
      c.globalCompositeOperation = 'destination-over'; c.fillStyle = 'rgba(24,4,2,.62)'; c.fill(t);
      c.restore();
    }
    // the midrib, thick at the cut end, holds it all together
    const ribPath = (t, dy) => { c.beginPath(); c.moveTo(4, rib(0) + dy); for (let x = 0; x <= L - 3; x += 40) c.lineTo(x, rib(x) - t * x / L + dy); c.lineTo(L - 3, rib(L) - t + dy); c.lineTo(L - 3, rib(L) + t + dy); for (let x = L - 40; x >= 0; x -= 40) c.lineTo(x, rib(x) + t * x / L + dy); c.closePath(); };
    ribPath(12, 5); c.fillStyle = 'rgba(8,44,6,.4)'; c.fill();
    ribPath(9.5, 0); const q = c.createLinearGradient(0, 262, 0, 290); q.addColorStop(0, '#EAF2B4'); q.addColorStop(0.5, '#B9D077'); q.addColorStop(1, '#7FA648'); c.fillStyle = q; c.fill();
    // a sprinkle of water
    spread(60, 560, 230, r, 0.95).forEach((d) => { const x = 610 + d.x, y = 270 + d.y, s = 1.6 + d.q * d.q * 4; const t = new DOMPoint(x, y).matrixTransform(c.getTransform()); if (!c.isPointInPath(p, t.x, t.y)) return; oval(c, x + 1, y + 1.6, s, s, 0, 'rgba(4,40,4,.4)'); oval(c, x, y, s, s, 0, 'rgba(214,244,190,.42)'); oval(c, x - s * 0.3, y - s * 0.35, s * 0.32, s * 0.28, 0, '#fff'); });
  }

  window.Sadya = { paintDish, paintLeaf, dishes: Object.keys(DISH) };
})();
