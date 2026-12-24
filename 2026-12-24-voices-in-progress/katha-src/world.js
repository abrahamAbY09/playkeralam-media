const SET = {};
{
  const g = zone('set'); P.setSeed(23);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, g: c.getContext('2d'), t, key: '' }; };
  SET.mk = mk; const cream = toon({ color: 0xfff1cf }), cover = toon({ color: 0x1f5a48 }), gold = toon({ color: 0xe0ac34 });
  const desk = ground(g, toon({ map: P.planks('#7a4526', '#4a2814') }), -40, 40, 16, -9, 0, 0.16);
  // room: wall, window with the moon, shelves
  const wall = mesh(planeUV(80, 40, 0.1), toon({ map: P.plaster('#3f4a7c', '#343e6b') }), { cast: false }); wall.position.set(0, 14, -9); g.add(wall);
  const sk = mk(512, 640); { const q = sk.g; q.fillStyle = '#141c4a'; q.fillRect(0, 0, 512, 640); q.fillStyle = '#ffeeb4'; q.beginPath(); q.arc(330, 190, 82, 0, 7); q.fill(); q.fillStyle = '#dfe6ff'; for (let i = 0; i < 50; i++) { q.beginPath(); q.arc(P.rnd() * 512, P.rnd() * 640, 1 + P.rnd() * 3, 0, 7); q.fill(); } q.fillStyle = '#0c1230'; q.beginPath(); q.ellipse(140, 700, 260, 170, 0, 0, 7); q.fill(); sk.t.needsUpdate = true; }
  const wn = mesh(new THREE.PlaneGeometry(6, 7.5), basic({ map: sk.t }), { cast: false }); wn.position.set(-4.6, 9.5, -8.9); g.add(wn); const wf = toon({ color: 0x8a5228 });
  for (const x of [-7.7, -4.6, -1.5]) add(g, tbox(0.3, 8, 0.3), wf, [x, 9.5, -8.8]); for (const y of [5.7, 9.5, 13.3]) add(g, tbox(6.4, 0.3, 0.3), wf, [-4.6, y, -8.8]);
  const cols = [0xb8322a, 0x2f7a5a, 0xd9a52a, 0x3b56a8, 0x7a3a78, 0xd8703a];
  for (let r = 0; r < 4; r++) { add(g, tbox(8, 0.3, 1.6, 0.5), wf, [5.4, 3.6 + r * 3, -8.2]); let x = 1.7; while (x < 9) { const w = 0.35 + P.rnd() * 0.4, h = 1.6 + P.rnd() * 0.9; add(g, tbox(w, h, 1.1), toon({ color: cols[Math.floor(P.rnd() * 6)] }), [x, 3.75 + r * 3 + h / 2, -8.1], [0, 0, P.rnd() < 0.12 ? 0.12 : 0], { cast: false }); x += w + 0.05; } }
  // the book, spine across the desk: the back half stands up like a stage
  const B = SET.book = new THREE.Group(); g.add(B);
  add(B, tbox(5.3, 0.14, 5.1), cover, [0, 0.07, 2.5]); for (let i = 0; i < 4; i++) add(B, tbox(5.0 - i * 0.04, 0.07, 4.8 - i * 0.04), cream, [0, 0.18 + i * 0.075, 2.45]);
  const H = SET.back = new THREE.Group(); H.position.set(0, 0.44, 0.05); B.add(H);
  add(H, tbox(5.3, 6.9, 0.14), cover, [0, 3.35, -0.36]); for (let i = 0; i < 3; i++) add(H, tbox(5.0, 6.6, 0.07), cream, [0, 3.3, -0.25 + i * 0.08]);
  SET.page = mk(1000, 1320); const pg = mesh(new THREE.PlaneGeometry(4.9, 6.5), toon({ map: SET.page.t }), { cast: false }); pg.position.set(0, 3.3, -0.04); H.add(pg);
  const cv2 = mk(1000, 1300); { const q = cv2.g; q.fillStyle = '#1f5a48'; q.fillRect(0, 0, 1000, 1300); q.strokeStyle = '#ffcf4a'; q.lineWidth = 16; q.strokeRect(50, 50, 900, 1200); q.fillStyle = '#ffcf4a'; q.textAlign = 'center'; q.font = '250px "Luckiest Guy"'; q.fillText('KATHA', 500, 560); q.font = '800 210px "Baloo Chettan 2"'; q.fillText('കഥ', 500, 850); cv2.t.needsUpdate = true; }
  const cf = mesh(new THREE.PlaneGeometry(5.2, 6.8), toon({ map: cv2.t }), { cast: false }); cf.position.set(0, 3.35, -0.45); cf.rotation.set(Math.PI, 0, 0); H.add(cf);
  // pop-ups: painted cut-outs hinged at the page
  SET.pops = {};
  const pop = (name, w, h, cw, x, y, z, draw) => { const c = mk(cw, Math.round(cw * h / w)); draw(c.g, cw, c.c.height); c.t.needsUpdate = true; const p = new THREE.Group(); p.position.set(x, y, z); const ge = new THREE.PlaneGeometry(w, h); ge.translate(0, h / 2, 0); p.add(mesh(ge, toon({ map: c.t, alphaTest: 0.5, side: THREE.DoubleSide }))); B.add(p); SET.pops[name] = p; return p; };
  const O = (q, col, lw = 10) => { q.fillStyle = col; q.fill(); q.lineWidth = lw; q.strokeStyle = '#2e1630'; q.lineJoin = 'round'; q.stroke(); };
  const R = (q, x, y, w, h, col, r = 4) => { q.beginPath(); q.roundRect(x, y, w, h, r); O(q, col); };
  pop('hills', 4.8, 3.4, 1000, 0, 0.44, 0.7, (q, w, h) => { q.beginPath(); q.moveTo(0, h); q.lineTo(0, 330); q.bezierCurveTo(140, 180, 260, 260, 340, 340); q.bezierCurveTo(480, 120, 700, 120, 800, 320); q.bezierCurveTo(880, 240, 960, 260, 1000, 300); q.lineTo(1000, h); q.closePath(); O(q, '#4a5a9a'); });
  pop('house', 4.3, 3.2, 1200, 0, 0.44, 1.5, (q, w, h) => {
    R(q, 170, 470, 860, 420, '#f0dcae'); R(q, 280, 250, 640, 220, '#e8cf98');
    q.beginPath(); q.moveTo(90, 490); q.lineTo(230, 380); q.lineTo(970, 380); q.lineTo(1110, 490); q.closePath(); O(q, '#b8472a'); q.beginPath(); q.moveTo(200, 260); q.lineTo(400, 60); q.lineTo(800, 60); q.lineTo(1000, 260); q.closePath(); O(q, '#c4532e');
    q.strokeStyle = 'rgba(80,20,20,0.35)'; q.lineWidth = 6; for (let i = 0; i < 9; i++) { q.beginPath(); q.moveTo(420 + i * 45, 66); q.lineTo(250 + i * 88, 254); q.stroke(); q.beginPath(); q.moveTo(240 + i * 90, 386); q.lineTo(130 + i * 118, 484); q.stroke(); }
    q.beginPath(); q.moveTo(520, 120); q.lineTo(600, 40); q.lineTo(680, 120); q.closePath(); O(q, '#8c5a2c'); for (const x of [330, 760]) { R(q, x, 300, 110, 130, '#ffd46a'); R(q, x + 48, 300, 12, 130, '#7a4526'); } R(q, 545, 290, 110, 150, '#7a1f2e'); for (const x of [230, 380, 760, 910]) { R(q, x, 570, 90, 140, '#ffd46a'); R(q, x + 38, 570, 12, 140, '#7a4526'); } R(q, 530, 560, 140, 330, '#7a4526'); for (const x of [180, 490, 680, 990]) R(q, x, 480, 32, 410, '#8c5a2c'); });
  for (const [n, x, z, s] of [['palmL', -1.95, 2.3, 1], ['palmR', 1.95, 2.0, -1]]) pop(n, 1.5, 3.4, 420, x, 0.44, z, (q, w, h) => { q.beginPath(); q.moveTo(190, h); q.quadraticCurveTo(210 + s * 30, h * 0.6, 206, 250); q.lineTo(236, 250); q.quadraticCurveTo(250 + s * 30, h * 0.6, 244, h); q.closePath(); O(q, '#8a6238'); for (const a of [-2.7, -2.2, -1.6, -0.9, -0.4, 0.15, 3.0]) { q.save(); q.translate(220, 240); q.rotate(a); q.beginPath(); q.moveTo(0, 0); q.quadraticCurveTo(90, -66, 196, 14); q.quadraticCurveTo(90, 0, 0, 22); q.closePath(); O(q, '#2f8a4a', 8); q.restore(); } });
  // clue cards
  const clue = (name, x, y, z, k, v, col) => pop(name, 2.25, 1.55, 900, x, y, z, (q, w, h) => { q.beginPath(); q.roundRect(14, 14, w - 28, h - 28, 40); O(q, '#fff8e2', 18); q.beginPath(); q.roundRect(14, 14, w - 28, 170, [40, 40, 0, 0]); O(q, col, 18); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#fff'; q.font = '118px "Luckiest Guy"'; q.fillText(k, w / 2, 108); q.fillStyle = '#2e1630'; v.forEach((s, i) => { let z2 = v.length > 1 ? 150 : 250; q.font = `${z2}px "Luckiest Guy"`; while (q.measureText(s).width > w - 110) { z2 -= 6; q.font = `${z2}px "Luckiest Guy"`; } q.fillText(s, w / 2, v.length > 1 ? 290 + i * 160 : 400); }); });
  clue('c1', -1.2, 2.3, 2.0, 'YEAR', ['1993'], '#257A4B'); clue('c2', 1.2, 2.3, 2.0, 'GENRE', ['COMEDY,', 'HORROR'], '#8a3a78'); clue('c3', -1.2, 0.5, 2.7, 'DIRECTOR', ['FAZIL'], '#b8322a'); clue('c4', 1.2, 0.5, 2.7, 'TOP STAR', ['MOHANLAL'], '#2f5fa8');
  // the forbidden door
  const D = SET.door = new THREE.Group(); D.position.set(0, 0.44, 3.1); B.add(D); const dw = toon({ map: P.planks('#8a3a22', '#4a180e') }), fr = toon({ color: 0x5a2a16 }), iron = toon({ color: 0x4a4658 });
  for (const s of [-1, 1]) add(D, tbox(0.26, 2.9, 0.3), fr, [s * 0.98, 1.45, 0]); add(D, tbox(2.4, 0.3, 0.34), fr, [0, 2.95, 0]); add(D, tbox(2.3, 0.1, 0.4), fr, [0, 0.05, 0]);
  const glow = mk(256, 384); { const q = glow.g, r = q.createRadialGradient(128, 210, 10, 128, 200, 240); r.addColorStop(0, '#ffe9a0'); r.addColorStop(0.4, '#ff6a2a'); r.addColorStop(1, '#6a0a1a'); q.fillStyle = r; q.fillRect(0, 0, 256, 384); glow.t.needsUpdate = true; }
  const gl = mesh(new THREE.PlaneGeometry(1.8, 2.8), basic({ map: glow.t }), { cast: false }); gl.position.set(0, 1.45, -0.1); D.add(gl);
  SET.leaf = [-1, 1].map(s => { const L = new THREE.Group(); L.position.set(s * 0.86, 0.1, 0.06); D.add(L); add(L, tbox(0.85, 2.7, 0.12, 0.8), dw, [-s * 0.43, 1.35, 0]); for (const y of [0.45, 1.35, 2.25]) add(L, tbox(0.7, 0.12, 0.17), gold, [-s * 0.43, y, 0]); return L; });
  const K = SET.lock = new THREE.Group(); K.position.set(0, 1.35, 0.32); D.add(K); add(K, tbox(0.52, 0.46, 0.2), gold, [0, 0, 0]); add(K, new THREE.TorusGeometry(0.17, 0.05, 8, 18, Math.PI), iron, [0, 0.23, 0]); add(K, tbox(0.08, 0.17, 0.05), iron, [0, -0.03, 0.11]);
  SET.chain = [-1, 1].map(s => { const c = new THREE.Group(); for (let i = 0; i < 6; i++) add(c, new THREE.TorusGeometry(0.1, 0.034, 6, 12), iron, [i * 0.17, 0, 0], [i % 2 ? Math.PI / 2 : 0, 0, 0]); c.position.set(0, 1.35, 0.26); c.rotation.z = s > 0 ? 0.62 : Math.PI - 0.62; D.add(c); return c; });
  // the tower of ten stories
  const TW = SET.tower = new THREE.Group(); TW.position.set(16, 0, 2.2); g.add(TW); SET.vols = [];
  for (let i = 0; i < 10; i++) { const V2 = new THREE.Group(); const col = i < 3 ? 0x2f9a58 : i < 7 ? 0xe0a42a : 0xc8322a; const m = toon({ color: col }); add(V2, tbox(2.9, 0.62, 2.1), m, [0, 0.31, 0]); add(V2, tbox(2.92, 0.44, 1.95), cream, [0.05, 0.31, -0.1], null, { cast: false }); add(V2, tbox(2.94, 0.62, 0.12), m, [0, 0.31, 1.02]);
    const c = mk(900, 190); const q = c.g; q.fillStyle = '#' + col.toString(16).padStart(6, '0'); q.fillRect(0, 0, 900, 190); q.fillStyle = '#fff8e2'; q.font = '150px "Luckiest Guy"'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(String(i + 1), 110, 104); for (const [x, w] of [[230, 330], [590, 230]]) { q.beginPath(); q.roundRect(x, 72, w, 46, 12); q.fill(); } c.t.needsUpdate = true;
    const sp = mesh(new THREE.PlaneGeometry(2.8, 0.58), toon({ map: c.t }), { cast: false }); sp.position.set(0, 0.31, 1.09); V2.add(sp); TW.add(V2); SET.vols.push(V2); }
  // desk lamp and pencil
  const L = new THREE.Group(); L.position.set(-6.3, 0, -0.6); g.add(L); add(L, new THREE.CylinderGeometry(0.8, 0.9, 0.2, 24), gold, [0, 0.1, 0]); add(L, tbox(0.14, 4.4, 0.14), gold, [0.3, 2.2, 0], [0, 0, -0.14]); add(L, tbox(0.14, 2.6, 0.14), gold, [1.4, 5.0, 0], [0, 0, -1.0]); add(L, new THREE.ConeGeometry(1.0, 1.2, 28, 1, true), toon({ color: 0x2f7a5a, side: THREE.DoubleSide }), [2.4, 5.3, 0], [0, 0, 0.3]); add(L, new THREE.SphereGeometry(0.34, 14, 10), basic({ color: 0xfff0b0 }), [2.5, 4.9, 0], null, { cast: false, nd: 'card' });
  add(g, new THREE.CylinderGeometry(0.13, 0.13, 3.6, 6), toon({ color: 0xe8a02a }), [3.6, 0.14, 4.4], [Math.PI / 2, 0, 0.5]);
}
LIGHTS.desk = { az: -28, el: 52, sun: 0xffe2b0, si: 1.95, hs: 0xa8b0f0, hg: 0x7a4a30, hi: 1.1, top: 0x202a5a, hor: 0x3a3a6a, fog: 0x343a68, fn: 40, ff: 200, card: 0xffffff, sat: 1.12, gain: 1.0 };
