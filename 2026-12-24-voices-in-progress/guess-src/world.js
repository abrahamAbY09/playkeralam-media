const SET = {};
{
  const MD = (await import('./mapdata.js')).default, S = 0.05, g = zone('set'); P.setSeed(5);
  const X = x => (x - 180) * S, Z = y => (y - 278) * S; SET.X = X; SET.Z = Z; SET.at = (x, y, h = 0) => [X(x), h, Z(y)];
  const shape = r => { const s = new THREE.Shape(); for (let i = 0; i < r.length; i += 2) i ? s.lineTo(X(r[i]), -Z(r[i + 1])) : s.moveTo(X(r[0]), -Z(r[1])); s.closePath(); return s; };
  const slab = (r, h) => { const e = new THREE.ExtrudeGeometry(shape(r), { depth: h, bevelEnabled: false }); e.rotateX(-Math.PI / 2); const uv = e.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.35, uv.getY(i) * 0.35); return e; };
  ground(g, toon({ map: P.water('#2a86b8', '#7fc8e8', '#1f6c9c') }), -90, 90, 80, -80, 0, 0.12);
  for (const l of MD.land) { if (l.length < 40) continue; const m = mesh(slab(l, 0.12), toon({ map: P.plaster('#d9c08a', '#c4a468') }), { cast: false }); m.position.y = 0.01; g.add(m); }
  const grs = P.hill('#5fae4a', '#4e9a3c', '#74c25c');
  SET.blank = mesh(slab(MD.kerala, 0.5), toon({ map: grs })); g.add(SET.blank);
  const pal = [0xe8604a, 0xf2a83a, 0xf6d24a, 0x7cc25a, 0x3aa88a, 0x4a9ad8, 0x6a78d0, 0xb06ac0];
  const lvl = (list, colf, hf) => list.map((d, i) => { const m = mesh(slab(d.r, 0.5), toon({ color: colf(i, d) })); m.visible = false; g.add(m); return { m, c: d.c, n: d.n }; });
  SET.dist = lvl(MD.d, i => pal[(i * 3) % 8]); SET.seat = lvl(MD.s, i => pal[(i * 5 + (i >> 3)) % 8]);
  // 1,034 local bodies: merged into rows north to south so they can rise in a wave
  const rows = Array.from({ length: 26 }, () => pal.map(() => [])); MD.b.forEach((r, i) => { let cy = 0, n = 0; for (let k = 1; k < r.length; k += 2) { cy += r[k]; n++; } const e = slab(r, 0.44 + ((i * 7) % 5) * 0.035); e.clearGroups(); rows[Math.min(25, Math.max(0, Math.floor((cy / n - 17) / 20.5)))][(i * 5 + (i >> 2)) % 8].push(e); });
  SET.body = rows.map(cs => { const G2 = new THREE.Group(); cs.forEach((l, k) => { if (l.length) G2.add(mesh(mergeGeometries(l), toon({ color: pal[k] }))); }); G2.visible = false; g.add(G2); return G2; });
  const kn = MD.s.find(s => s.n === 'Konni'); SET.konni = mesh(slab(kn.r, 0.62), toon({ color: 0xe2402c })); SET.konni.visible = false; g.add(SET.konni); SET.kc = kn.c;
  // the dashed line that measures the miss
  SET.dash = Array.from({ length: 14 }, () => add(g, tbox(0.1, 0.07, 0.07), toon({ color: 0xffffff }), [0, 0.7, 0], null, { cast: false }));
  // ten small pins for the round
  const pinG = mergeGeometries([new THREE.SphereGeometry(0.34, 16, 12).translate(0, 1.25, 0), new THREE.ConeGeometry(0.3, 1.1, 16).rotateX(Math.PI).translate(0, 0.62, 0)]);
  const spots = ['Kasaragod', 'Thalassery', 'Kalpetta', 'Beypore', 'Nilambur', 'Palakkad', 'Guruvayur', 'Devikulam', 'Alappuzha', 'Varkala'];
  SET.pins = spots.map((n, i) => { const c = MD.s.find(s => s.n === n).c; const m = mesh(pinG, toon({ color: [0xe2402c, 0xffd23f][i % 2] })); m.userData.at = c; m.visible = false; g.add(m); return m; });
  // boats and clouds over the sea
  SET.boats = [[-6.4, 3], [-5.2, 9.5], [-9.2, -2.5], [-7.4, -9]].map(([x, z], i) => { const b = new THREE.Group(); const hull = new THREE.SphereGeometry(0.55, 14, 8, 0, 6.3, Math.PI / 2, Math.PI / 2); hull.scale(1.7, 0.7, 0.7); add(b, hull, toon({ color: 0x6a3a22, side: THREE.DoubleSide }), [0, 0.42, 0]); add(b, tbox(0.05, 1.3, 0.05), M.wood, [0, 0.95, 0]); const s = new THREE.Shape(); s.moveTo(0.06, 0.5); s.lineTo(0.9, 0.6); s.lineTo(0.06, 1.6); s.closePath(); add(b, new THREE.ShapeGeometry(s), toon({ color: [0xfff1cf, 0xf2a83a][i % 2], side: THREE.DoubleSide })); b.position.set(x, 0, z); g.add(b); return b; });
  // Kasavu-bordered table edge far out
  SET.puffs = [[-7, 5.6, -12, 1.2], [7.5, 5.2, -9, 1.4], [8, 5.8, 10, 1.3], [-8.5, 5.4, 13, 1.2]].map(([x, y, z, s]) => { const c = new THREE.Group(); for (const [a, b2, r] of [[0, 0, 0.9], [0.9, -0.1, 0.65], [-0.9, -0.12, 0.7], [0.3, 0.4, 0.6]]) add(c, new THREE.SphereGeometry(r, 14, 10), toon({ color: 0xffffff }), [a, b2, 0]); c.position.set(x, y, z); c.scale.setScalar(s); g.add(c); return c; });
}
