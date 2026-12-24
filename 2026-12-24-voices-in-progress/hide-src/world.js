const SET = {};
{
  const g = zone('set'); P.setSeed(53);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, g: c.getContext('2d'), t, key: '' }; };
  const teak = toon({ color: 0x8a5228 }), dteak = toon({ color: 0x5e3418 }), steel = toon({ color: 0xa8bcc4 }), steelD = toon({ color: 0x7d95a0 }), brass = toon({ color: 0xe0ac34 }), red = toon({ color: 0xb8322a }), cream = toon({ color: 0xfff1cf });
  // red-oxide floor with darker tile lines
  const fl = mk(512, 512); { const q = fl.g; q.fillStyle = '#a83a2a'; q.fillRect(0, 0, 512, 512); q.strokeStyle = '#8a2c20'; q.lineWidth = 6; q.strokeRect(0, 0, 512, 512); q.fillStyle = 'rgba(255,190,150,0.16)'; for (let i = 0; i < 7; i++) { q.beginPath(); q.ellipse(P.rnd() * 512, P.rnd() * 512, 60, 16, 0.5, 0, 7); q.fill(); } fl.t.wrapS = fl.t.wrapT = THREE.RepeatWrapping; fl.t.needsUpdate = true; }
  ground(g, toon({ map: fl.t }), -30, 30, 22, -5, 0, 0.35);
  const wm = toon({ map: P.plaster('#f0e6c8', '#c9b48a') }); const wall = mesh(planeUV(60, 9, 0.2), wm, { cast: false }); wall.position.set(0, 4.5, -5); g.add(wall); add(g, tbox(60, 0.5, 0.12), dteak, [0, 0.25, -4.94], null, { cast: false });
  // wooden ceiling on rafters
  const ce = mesh(planeUV(60, 28, 0.2), toon({ map: P.planks('#8a5a34', '#5e3a20') }), { cast: false }); ce.rotation.x = Math.PI / 2; ce.position.set(0, 8.2, 8); g.add(ce); for (let x = -27; x < 28; x += 3) add(g, tbox(0.35, 0.4, 28), dteak, [x, 7.95, 8], null, { cast: false });
  // barred windows with the yard outside
  const day = mk(256, 320); { const q = day.g; q.fillStyle = '#9adcf6'; q.fillRect(0, 0, 256, 320); q.fillStyle = '#fff'; q.beginPath(); q.ellipse(80, 80, 50, 22, 0, 0, 7); q.fill(); q.fillStyle = '#4e9a3c'; q.beginPath(); q.ellipse(120, 340, 220, 110, 0, 0, 7); q.fill(); day.t.needsUpdate = true; }
  const nite = mk(256, 320); { const q = nite.g; q.fillStyle = '#17205a'; q.fillRect(0, 0, 256, 320); q.fillStyle = '#ffeeb4'; q.beginPath(); q.arc(170, 90, 36, 0, 7); q.fill(); q.fillStyle = '#dfe6ff'; for (let i = 0; i < 24; i++) q.fillRect(P.rnd() * 256, P.rnd() * 200, 4, 4); q.fillStyle = '#0c1438'; q.beginPath(); q.ellipse(120, 340, 220, 110, 0, 0, 7); q.fill(); nite.t.needsUpdate = true; }
  SET.panes = []; for (const x of [-13.5, -7.6, -2.6, 2.6, 7.6, 13.5]) { const p = mesh(new THREE.PlaneGeometry(1.9, 2.5), basic({ map: day.t }), { cast: false }); p.position.set(x, 4.5, -4.93); g.add(p); SET.panes.push(p.material); for (let i = -3; i <= 3; i++) add(g, tbox(0.06, 2.5, 0.06), dteak, [x + i * 0.27, 4.5, -4.86], null, { cast: false }); for (const y of [3.2, 5.8]) add(g, tbox(2.3, 0.22, 0.25), teak, [x, y, -4.85]); for (const s of [-1, 1]) { add(g, tbox(0.2, 2.8, 0.25), teak, [x + s * 1.05, 4.5, -4.85]); add(g, tbox(0.9, 2.5, 0.08), teak, [x + s * 1.55, 4.5, -4.6], [0, s * -0.6, 0]); } }
  SET.dayT = day.t; SET.niteT = nite.t;
  // tube lights
  SET.tubes = [-10.5, -5.1, 0, 5.1, 10.5].map(x => { const m = basic({ color: 0xf4f7ff }); add(g, tbox(2.0, 0.12, 0.14), m, [x, 6.8, -4.85], null, { cast: false, nd: 'card' }); return m; });
  // steel almirah: x 0
  const AL = SET.alm = new THREE.Group(); AL.position.set(0, 0, -3.9); g.add(AL); for (const s of [-1, 1]) add(AL, tbox(0.1, 4.2, 1.5), steel, [s * 1.35, 2.2, 0]); add(AL, tbox(2.8, 4.2, 0.1), steelD, [0, 2.2, -0.7]); for (const y of [0.15, 4.3]) add(AL, tbox(2.8, 0.12, 1.5), steel, [0, y, 0]); for (const y of [1.6, 2.9]) add(AL, tbox(2.6, 0.08, 1.3), steelD, [0, y, -0.05]);
  P.setSeed(9); for (const y of [1.64, 2.94]) for (let i = 0; i < 4; i++) add(AL, tbox(0.5, 0.18 + P.rnd() * 0.5, 0.8), toon({ color: [0xd8703a, 0x3b56a8, 0xe0ac34, 0x7a3a78][i] }), [-0.95 + i * 0.62, y + 0.28, 0]);
  SET.ald = [-1, 1].map(s => { const d = new THREE.Group(); d.position.set(s * 1.38, 0.2, 0.76); AL.add(d); add(d, tbox(1.36, 4.05, 0.08), steel, [-s * 0.69, 2.03, 0]); add(d, tbox(1.0, 1.4, 0.03), steelD, [-s * 0.69, 2.95, 0.05], null, { cast: false }); add(d, tbox(1.0, 1.4, 0.03), steelD, [-s * 0.69, 1.1, 0.05], null, { cast: false }); add(d, tbox(0.08, 0.5, 0.12), brass, [-s * 1.22, 2.0, 0.08]); return d; });
  // cot: x -5.2
  const CT = new THREE.Group(); CT.position.set(-5.2, 0, -2.6); g.add(CT); for (const x of [-1.5, 1.5]) for (const z of [-1.4, 1.4]) add(CT, tbox(0.2, 1.5, 0.2), teak, [x, 0.75, z]); add(CT, tbox(3.3, 0.22, 3.1), teak, [0, 1.35, 0]); add(CT, tbox(3.1, 0.4, 2.9), cream, [0, 1.66, 0]); add(CT, tbox(3.14, 0.08, 1.7), toon({ color: 0x3b7ab8 }), [0, 1.9, 0.5]); for (const x of [-0.75, 0.75]) add(CT, new THREE.SphereGeometry(0.6, 16, 10).scale(1.1, 0.4, 0.6), toon({ color: 0xf2a83a }), [x, 2.05, -0.95]); add(CT, tbox(3.3, 1.5, 0.16), teak, [0, 2.2, -1.5]);
  // paddy sacks: x 5.2
  const jute = toon({ map: P.weave() }); const sack = (x, y, z, r) => { const s = add(g, new THREE.SphereGeometry(0.85, 18, 12).scale(1.0, 0.72, 0.7), jute, [x, y, z], [0, r, 0]); add(g, tbox(1.0, 0.14, 0.12), toon({ color: 0x2f8a46 }), [x, y + 0.02, z + 0.59], [0, r * 0.4, 0], { cast: false }); return s; };
  sack(4.3, 0.6, -3.3, 0.2); sack(5.9, 0.6, -3.4, -0.2); SET.sack = sack(5.1, 0.6, -2.4, 0.05); sack(5.2, 1.6, -3.4, 0.1); sack(6.6, 0.6, -2.5, 0.3);
  // living corner: x 10.4, sofa, teapoy, TV, brass pot
  const SF = SET.sofa = new THREE.Group(); SF.position.set(10.4, 0, -2.6); g.add(SF); const velvet = toon({ color: 0x2f7a6a }); add(SF, tbox(3.4, 0.5, 1.4), teak, [0, 0.45, 0]); add(SF, tbox(3.1, 0.36, 1.25), velvet, [0, 0.86, 0.05]); add(SF, tbox(3.4, 1.4, 0.25), teak, [0, 1.35, -0.65]); add(SF, tbox(3.0, 1.0, 0.2), velvet, [0, 1.5, -0.46]); for (const s of [-1, 1]) add(SF, tbox(0.25, 0.9, 1.4), teak, [s * 1.65, 0.95, 0]);
  SET.cush = [-0.9, 0.9].map((x, i) => add(g, new THREE.SphereGeometry(0.5, 16, 10).scale(1, 0.9, 0.42), toon({ color: [0xe8603a, 0xffc83a][i] }), [10.4 + x, 1.5, -2.5], [-0.25, 0, 0]));
  const pot = SET.pot = new THREE.Group(); pot.position.set(12.9, 0, -2.4); g.add(pot); add(pot, new THREE.SphereGeometry(0.62, 20, 14).scale(1, 0.85, 1), brass, [0, 0.55, 0]); add(pot, new THREE.CylinderGeometry(0.36, 0.44, 0.3, 20), brass, [0, 1.1, 0]); add(pot, new THREE.TorusGeometry(0.4, 0.07, 8, 20), brass, [0, 1.25, 0], [Math.PI / 2, 0, 0]);
  // the oonjal (swing): x -10.6
  const SW = SET.swing = new THREE.Group(); SW.position.set(-10.6, 7.8, -1.6); g.add(SW); for (const x of [-1.5, 1.5]) for (const z of [-0.4, 0.4]) add(SW, tbox(0.07, 6.4, 0.07), brass, [x, -3.2, z]); add(SW, tbox(3.6, 0.2, 1.3), teak, [0, -6.4, 0]);
  for (const x of [-13.2, -8.0]) { add(g, new THREE.CylinderGeometry(0.28, 0.34, 7.4, 16), dteak, [x, 4.1, -1.6]); add(g, new THREE.CylinderGeometry(0.55, 0.62, 0.5, 16), M.conc, [x, 0.25, -1.6]); }
  // the other side's treasure: the TV remote
  const RM = SET.remote = new THREE.Group(); g.add(RM); add(RM, tbox(0.34, 0.95, 0.16), toon({ color: 0x2a2a38 }), [0, 0, 0]); for (let i = 0; i < 9; i++) add(RM, tbox(0.07, 0.07, 0.05), toon({ color: i ? 0xf4f1ea : 0xff3b2e }), [-0.09 + (i % 3) * 0.09, 0.28 - Math.floor(i / 3) * 0.15, 0.09], null, { cast: false });
}
LIGHTS.hall = { az: 24, el: 50, sun: 0xffecc8, si: 1.9, hs: 0xfff0d8, hg: 0xa86a4a, hi: 1.15, top: 0x7fb8e8, hor: 0xffe8c0, fog: 0xf0e0c0, fn: 60, ff: 300, card: 0xffffff, sat: 1.1, gain: 1.0 };
LIGHTS.hallN = { az: -30, el: 40, sun: 0x8c9cff, si: 0.55, hs: 0x5a68c0, hg: 0x2a2040, hi: 0.62, top: 0x101a4c, hor: 0x2a2a5a, fog: 0x1c2050, fn: 40, ff: 200, card: 0x9aa4e0, sat: 1.1, gain: 1.0 };
