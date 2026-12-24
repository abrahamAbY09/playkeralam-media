const SET = {};
{
  const g = zone('set'); P.setSeed(31);
  // a red laterite road through the paddy, along z
  ground(g, M.paddy, -160, -3.4, 80, -360, 0, 0.12); ground(g, M.paddy, 3.4, 160, 80, -360, 0, 0.12); ground(g, toon({ map: T.lat }), -3.4, 3.4, 80, -360, 0.03, 0.2);
  for (const s of [-1, 1]) { const b = tbox(0.5, 0.4, 440, 0.3); add(g, b, M.bund, [s * 3.5, 0.1, -140], null, { cast: false }); for (const x of [16, 34, 60]) add(g, tbox(0.8, 0.25, 440, 0.3), M.bund, [s * x, 0.05, -140], null, { cast: false }); }
  for (let z = 70; z > -350; z -= 24) for (const s of [-1, 1]) add(g, tbox(70, 0.25, 0.8, 0.4), M.bund, [s * 40, 0.05, z], null, { cast: false });
  const tr = []; for (let z = 70; z > -350; z -= 11) for (const s of [-1, 1]) tr.push([s * (5.6 + P.rnd() * 4), z + P.rnd() * 6, 0.75 + P.rnd() * 0.4, P.rnd() * 6.3, s * -0.04]); for (let i = 0; i < 60; i++) tr.push([(P.rnd() < 0.5 ? -1 : 1) * (16 + P.rnd() * 50), 60 - P.rnd() * 400, 0.8 + P.rnd() * 0.5, P.rnd() * 6, 0]); palms(g, tr);
  hills(g, -120, 420, M.hill, 9, [90, 230], 22); hills(g, -430, 60, M.hillB, 12, [0, 140], 9);
  for (let i = 0; i < 9; i++) house(g, (i % 2 ? 1 : -1) * (13 + P.rnd() * 6), 40 - i * 42, (i % 2 ? -1 : 1) * 1.2, { mat: [M.plaster, M.plasterB, M.plasterY][i % 3], w: 6, d: 5 });
  // blank film boards line the road
  const bt = P.board([{ text: '?', font: '300px "Luckiest Guy"', dy: 20 }], { w: 600, h: 420, bg: '#e8c98a', fg: '#7a4526', edge: '#7a4526' });
  SET.boards = []; for (let i = 0; i < 44; i++) { const b = new THREE.Group(), s = i % 2 ? 1 : -1; b.position.set(s * (4.3 + (i % 3) * 0.5), 0, 62 - i * 9.4); b.rotation.y = -s * 0.35; add(b, tbox(0.14, 1.5, 0.14), M.wood, [0, 0.75, 0]); add(b, tbox(1.5, 1.1, 0.1), M.wood, [0, 1.75, 0]); const p = mesh(new THREE.PlaneGeometry(1.4, 1.0), toon({ map: bt }), { cast: false }); p.position.set(0, 1.75, 0.06); b.add(p); g.add(b); SET.boards.push(b); }
  // question gates: a banner and two lanes with shutters
  const lane = (txt, col) => toon({ map: P.board([{ text: txt, font: '230px "Luckiest Guy"', dy: 18 }], { w: 620, h: 300, bg: col, edge: '#fff6dc' }) });
  const mkGate = (z, q, labels) => { const G = new THREE.Group(); G.position.set(0, 0, z); g.add(G); const pm = toon({ color: 0xf6dc8a }), rm = toon({ color: 0x1f6f82 });
    for (const x of [-2.5, 0, 2.5]) { add(G, tbox(0.34, 3.6, 0.5, 0.5), pm, [x, 1.8, 0]); add(G, tbox(0.5, 0.2, 0.66), rm, [x, 3.55, 0]); }
    add(G, tbox(5.6, 1.35, 0.4, 0.4), rm, [0, 4.35, 0]); const bn = mesh(new THREE.PlaneGeometry(5.4, 1.2), toon({ map: P.board([{ text: q, font: '210px "Luckiest Guy"', dy: 16 }], { w: 1500, h: 334, bg: '#1b2f4a', edge: '#ffd23f' }) }), { cast: false }); bn.position.set(0, 4.35, 0.22); G.add(bn);
    const sh = [-1.25, 1.25].map((x, i) => { const s = new THREE.Group(); s.position.set(x, 0, 0); G.add(s); add(s, tbox(2.16, 3.3, 0.14, 0.6), i ? M.green : M.red, [0, 1.65, 0]); const p = mesh(new THREE.PlaneGeometry(1.9, 0.95), lane(labels[i], i ? '#2f9a58' : '#c8322a'), { cast: false }); p.position.set(0, 2.1, 0.09); s.add(p); return s; });
    return { G, sh }; };
  SET.g1 = mkGate(-60, 'BEFORE 1997?', ['NO', 'YES']); SET.g2 = mkGate(-110, 'MOHANLAL IN IT?', ['NO', 'YES']); SET.g3 = mkGate(-160, 'IS IT A COMEDY?', ['NO', 'YES']);
  const ns = SET.notsure = new THREE.Group(); ns.position.set(0, 0, -159.3); g.add(ns); add(ns, tbox(3.7, 1.3, 0.16), M.wood, [0, 0, 0]); const np = mesh(new THREE.PlaneGeometry(3.5, 1.15), lane('NOT SURE', '#e0a42a'), { cast: false }); np.material = toon({ map: P.board([{ text: 'NOT SURE', font: '200px "Luckiest Guy"', dy: 16 }], { w: 1100, h: 360, bg: '#e0a42a', edge: '#fff6dc' }) }); np.position.z = 0.09; ns.add(np);
  // banana skin
  const ban = SET.banana = new THREE.Group(); ban.position.set(0.1, 0.12, -206); g.add(ban); for (let i = 0; i < 4; i++) add(ban, new THREE.SphereGeometry(0.3, 10, 6).scale(1.2, 0.18, 0.4), toon({ color: 0xffd23f }), [Math.cos(i * 1.57) * 0.26, 0, Math.sin(i * 1.57) * 0.26], [0, -i * 1.57, 0]);
  // dead end wall and the finish line
  add(g, tbox(9, 4.2, 0.6, 0.3), M.stone, [0, 2.1, -262]); add(g, tbox(9.4, 0.3, 0.9, 0.3), M.white, [0, 4.3, -262]);
  const fin = new THREE.Group(); fin.position.set(0, 0, 30); g.add(fin); for (const s of [-1, 1]) add(fin, tbox(0.3, 5, 0.3), M.white, [s * 2.7, 2.5, 0]); const fb = mesh(new THREE.PlaneGeometry(5.4, 1.4), toon({ map: P.board([{ text: 'YOU WIN!', font: '260px "Luckiest Guy"', dy: 20 }], { w: 1500, h: 390, bg: '#c8322a', edge: '#ffd23f' }) }), { cast: false }); fb.position.set(0, 4.4, 0.18); fin.add(fb); add(fin, tbox(5.6, 1.5, 0.2), M.wood, [0, 4.4, 0]);
  for (let i = 0; i < 20; i++) add(g, tbox(0.34, 0.02, 0.5), i % 2 ? M.white : M.dark, [-3.2 + (i % 10) * 0.7 + (i > 9 ? 0.35 : 0), 0.05, 30.3 + (i > 9 ? 0.5 : 0)], null, { cast: false });
}
LIGHTS.gold = { az: 40, el: 34, sun: 0xffd9a0, si: 2.3, hs: 0xffe6c0, hg: 0x8a8a4a, hi: 1.1, top: 0x4a9ad8, hor: 0xffe0b0, fog: 0xffdcae, fn: 45, ff: 330, card: 0xffffff, sat: 1.14, gain: 1.0 };
