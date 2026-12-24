export function buildStory(A) {
  const { V, SET } = A;
  const G0 = [224.5, 450.4], KC = SET.kc, NEAR = [244.99, 429.8], H = 0.5; // a guess at Kollam is 29 km from Konni's edge: 71 points
  const T = { konni: W[0][3], ask: W[0][4], stab: W[1][4], off: W[2][1], hun: W[4][3], end: W[9][3] - 2 };
  const along = u => u < 0.7 ? [lerp(G0[0], NEAR[0], u / 0.7), lerp(G0[1], NEAR[1], u / 0.7)] : [lerp(NEAR[0], KC[0], (u - 0.7) / 0.3), lerp(NEAR[1], KC[1], (u - 0.7) / 0.3)];
  const rise = (o, k, y = 0) => { o.visible = k > 0.01; o.scale.y = Math.max(0.02, k); o.position.y = y; };
  function pre(f) {
    const [a, b, c, d] = [F[5], F[6], F[7], F[8]];
    SET.blank.visible = f < a + 10 || f >= d; SET.blank.scale.y = f < a ? 1 : f < d ? clamp(1 - (f - a) / 8, 0.1) : 1;
    SET.dist.forEach((o, i) => rise(o.m, f >= a && f < b + 14 ? (0.75 + 0.5 * ((i * 3) % 4) / 4) * backO((f - a - 2 - i * 1.3) / 10) * (1 - ei((f - b) / 10)) : 0));
    SET.seat.forEach((o, i) => rise(o.m, f >= b && f < c + 16 ? (0.7 + 0.12 * ((i * 7) % 5)) * backO((f - b - 3 - i * 0.17) / 9) * (1 - ei((f - c) / 10)) : 0));
    SET.body.forEach((o, i) => rise(o, f >= c && f < d + 8 ? backO((f - c - 14 - i * 1.7) / 10) * (1 - ei((f - d) / 8)) * (1 + 0.22 * Math.sin(f * 0.22 - i * 0.5)) : 0));
    const kv = f >= T.off - 8 && f < a; SET.konni.visible = kv; if (kv) { SET.konni.scale.y = backO((f - T.off + 8) / 10) * (1 + 0.06 * Math.sin(f * 0.3)); }
    const p = f < F[3] ? G0 : along(ss((f - F[3] - 4) / (T.hun - F[3] - 14))), n = clamp((f - T.off) / 12) * 14, gone = Math.hypot(p[0] - NEAR[0], p[1] - NEAR[1]);
    SET.dash.forEach((m, i) => { m.visible = kv && i < n && f < F[4] && gone > 3; const u = (i + 0.5) / 14, q = SET.at(lerp(p[0], NEAR[0], u), lerp(p[1], NEAR[1], u), 0.66); m.position.set(...q); m.rotation.y = -Math.atan2(SET.Z(NEAR[1]) - SET.Z(p[1]), SET.X(NEAR[0]) - SET.X(p[0])); m.scale.x = 0.55 * Math.min(1, gone / 26); });
    SET.pins.forEach((m, i) => { const u = (f - d - 6 - i * 5) / 9; m.visible = f >= d && u > 0 && (f < F[9] || f > T.end + 14); const q = SET.at(...m.userData.at, H); m.position.set(q[0], H + 9 * Math.pow(1 - clamp(u), 2) + 0.08 * Math.abs(Math.sin(f * 0.14 + i)), q[2]); m.scale.setScalar(1.35); });
    SET.boats.forEach((b, i) => { b.position.y = Math.sin(f * 0.07 + i) * 0.08; b.rotation.z = Math.sin(f * 0.06 + i * 2) * 0.1; b.position.x += 0; b.rotation.y = Math.sin(i) * 0.6 + f * 0.0015; });
    SET.puffs.forEach((b, i) => { b.position.y = 5.5 + Math.sin(f * 0.03 + i) * 0.25; b.visible = f >= F[1] && f < F[2] || f >= F[5]; });
  }
  const caption = captioner([
    [0, T.konni - 6, [['MALAYALI?', y$, 164, 0]]], [T.konni - 6, F[1], [["THEN WHERE'S", w$, 112, 0], ['KONNI?', y$, 176, 7]]],
    [F[1], T.stab - 8, [['NO NAMES', y$, 150, 0], ['ON THE MAP.', w$, 118, 7]]], [T.stab - 8, F[2], [['DROP', w$, 122, 0], ['YOUR PIN!', y$, 156, 5]]],
    [F[2], F[3], [['OOPS!', r$, 170, 0], ['A BIT OFF…', w$, 118, W[2][2] - F[2]]]], [F[3], F[4], [['CLOSER =', w$, 122, 0], ['MORE POINTS!', y$, 136, 14]]],
    [F[4], T.hun - 3, [['RIGHT INSIDE?', w$, 124, 0]]], [T.hun - 3, F[5], [['100 / 100!', y$, 172, 0]]],
    [F[5], F[6], [['BEGINNER:', g$, 122, 0], ['14 DISTRICTS', w$, 130, W[5][2] - F[5]]]], [F[6], F[7], [['MEDIUM:', y$, 130, 0], ['140 SEATS', w$, 146, 9]]],
    [F[7], F[8], [['HARD:', r$, 160, 0], ['1,034 PLACES!', w$, 132, W[7][2] - F[7]]]], [F[8], F[9], [['10 PLACES.', w$, 132, 0], ['1,000 POINTS!', y$, 136, W[8][2] - F[8]]]],
    [F[9], T.end, [['HOW MANY', w$, 124, 0], ['WILL YOU GET?', y$, 128, 10]]],
  ]);
  const S = []; const shot = (f0, f1, name, fn) => S.push({ f0, f1, name, fn });
  const pin = (f, x, y, h, o, roll = 0, sc = 1) => place(A, 'pin', SET.at(x, y, h), { blink: blinkAt(f, 1), ...o }, roll, sc);
  shot(0, F[1], 'hook', f => { pin(f, 205, 395, H + Math.abs(Math.sin(f * 0.2)) * 0.22, { expr: f < T.konni ? 'grin' : 'normal', pose: f < T.konni ? 'point' : 'think', gaze: f < T.konni ? [0, 0] : [Math.round(Math.sin(f * 0.12)), 0] }, Math.sin(f * 0.15) * 0.07);
    const q = SET.at(205, 395); return { cam: creep(keys([{ f: 0, p: [q[0] + 1.0, 3.6, q[2] + 6.4], t: [q[0], 2.05, q[2]], fov: 46 }, { f: F[1], p: [q[0] - 0.4, 3.2, q[2] + 5.3], t: [q[0], 1.95, q[2]], fov: 46, lin: 1 }], f), f), focus: V(...q) }; });
  shot(F[1], F[2], 'blank', f => { const u = (f - T.stab + 5) / 5, x = f < T.stab - 6 ? 205 + 26 * Math.sin((f - F[1]) * 0.09) : lerp(205 + 26 * Math.sin((T.stab - 6 - F[1]) * 0.09), G0[0], ss((f - T.stab + 6) / 5)), y = f < T.stab - 6 ? lerp(395, 430, ss((f - F[1]) / 40)) : lerp(430, G0[1], ss((f - T.stab + 6) / 5));
    pin(f, x, y, u < 0 ? 2.6 + Math.sin(f * 0.2) * 0.3 : lerp(3.4, H - 0.1, clamp(u)), { expr: u < 0 ? 'happy' : 'determined', pose: 'up' }, Math.sin(f * 0.2) * 0.12 * (u < 0 ? 1 : 0), 1.25);
    const g = SET.at(...G0); return { cam: shake(creep(keys([{ f: F[1], p: [1.2, 9, 14], t: [1.2, 0, 4], fov: 48 }, { f: T.stab - 22, p: [0.9, 31, 19], t: [0.9, 0, -2.4], fov: 48 }, { f: T.stab + 2, p: [g[0], 9.0, g[2] + 9], t: [g[0], 0.8, g[2] - 0.6], fov: 48 }, { f: F[2], p: [g[0], 8, g[2] + 8.2], t: [g[0], 0.8, g[2] - 0.6], fov: 48, lin: 1 }], f), f), f, T.stab, 0.3, 10), focus: f > T.stab - 20 ? V(...g) : V(0, 0, 0), shadow: 20 }; });
  const mid = SET.at(lerp(G0[0], KC[0], 0.5), lerp(G0[1], KC[1], 0.5));
  shot(F[2], F[3], 'oops', f => { pin(f, ...G0, H - 0.1, { expr: f < T.off ? 'shock' : 'worried', pose: 'shrug' }, Math.sin(f * 0.5) * 0.06, 1.05);
    return { cam: creep(keys([{ f: F[2], p: [mid[0] - 0.5, 7.2, mid[2] + 7.6], t: [mid[0] - 0.6, 1.0, mid[2] - 0.3], fov: 46 }, { f: F[3], p: [mid[0] + 0.2, 7.2, mid[2] + 7.2], t: [mid[0], 1.0, mid[2] - 0.3], fov: 46, lin: 1 }], f), f), focus: V(...mid), overlay: { chips: [{ text: '29 KM OFF', t: f - T.off - 8, y: 690, col: '#c8322a' }] } }; });
  shot(F[3], F[4], 'closer', f => { const u = ss((f - F[3] - 4) / (T.hun - F[3] - 14)), p = along(u), km = u < 0.7 ? 29.1 * (1 - u / 0.7) : 0; pin(f, ...p, H - 0.1 + Math.abs(Math.sin(f * 0.35)) * 0.45, { expr: 'happy', pose: 'hip' }, Math.sin(f * 0.35) * 0.1, 1.05);
    return { cam: creep(keys([{ f: F[3], p: [mid[0] + 0.2, 7.2, mid[2] + 7.2], t: [mid[0], 1.0, mid[2] - 0.3], fov: 46 }, { f: F[4], p: [mid[0] + 0.7, 6.6, mid[2] + 6.6], t: [mid[0] + 0.3, 1.0, mid[2] - 0.5], fov: 46, lin: 1 }], f), f), focus: V(...mid), overlay: { chips: [{ text: `${Math.round(100 - km)} POINTS`, t: f - F[3] - 2, y: 1190, col: '#1f6b46', size: 76 }] } }; });
  shot(F[4], F[5], 'inside', f => { const u = ss((f - F[3] - 4) / (T.hun - F[3] - 14)), p = along(u), k = SET.at(...KC), j = f < T.hun ? lerp(0.3, 2.6, eo((f - T.hun + 13) / 9)) * (f < T.hun - 3 ? 1 : (T.hun - f) / 3) : 0; pin(f, ...p, 0.55 + Math.max(0, j) + (f > T.hun ? bell(f, T.hun + 4, 12) * 0.5 : 0), { expr: 'grin', pose: 'up' }, Math.sin(f * 0.25) * 0.08 * (f > T.hun ? 1 : 0), 1.15);
    return { cam: shake(creep(keys([{ f: F[4], p: [mid[0] + 0.7, 6.6, mid[2] + 6.6], t: [mid[0] + 0.3, 1.0, mid[2] - 0.5], fov: 46 }, { f: T.hun, p: [k[0], 4.6, k[2] + 6.2], t: [k[0], 1.9, k[2]], fov: 46 }, { f: F[5], p: [k[0] + 0.4, 4.4, k[2] + 5.8], t: [k[0], 1.9, k[2]], fov: 46, lin: 1 }], f), f), f, T.hun, 0.28, 11), focus: V(...k), overlay: { confetti: f - T.hun, sparkle: { at: V(k[0], 1.8, k[2]), t: f - T.hun } } }; });
  const wide = (a, b, k) => f => creep(keys([{ f: a, p: k[0], t: k[1], fov: 48 }, { f: b, p: k[2], t: k[3], fov: 48, lin: 1 }], f), f);
  const lev = (i, k, o) => shot(F[i], F[i + 1], 'lvl' + i, f => ({ cam: wide(F[i], F[i + 1], k)(f), shadow: 22, focus: V(0, 0, 0), ...(o ? o(f) : {}) }));
  lev(5, [[2.2, 28, 22], [1.0, 0, -1.8], [0.9, 30, 20], [0.9, 0, -2.4]]); lev(6, [[-1.5, 26, 23], [1.4, 0, -0.8], [0.2, 28, 21], [1.1, 0, -1.8]]);
  shot(F[7], F[8], 'bodies', f => ({ cam: creep(keys([{ f: F[7], p: [2, 8, -2], t: [-1.5, 0.4, -10], fov: 50 }, { f: F[8] - 22, p: [3, 9, 17], t: [1.4, 0, 6], fov: 50 }, { f: F[8], p: [1.0, 29, 21], t: [0.9, 0, -2.0], fov: 48 }], f), f), shadow: 22, focus: V(0, 0, 0) }));
  shot(F[8], F[9], 'round', f => { const n = clamp(Math.floor((f - F[8] - 14) / 5) + 1, 0, 10); return { cam: wide(F[8], F[9], [[1.0, 29, 21], [0.9, 0, -2.0], [0.9, 30, 20], [0.9, 0, -2.4]])(f), shadow: 22, focus: V(0, 0, 0), overlay: { chips: [{ text: `${(n * 100).toLocaleString('en-US')} / 1,000`, t: f - F[8] - 10, y: 690, col: '#1f6b46', size: 70 }] } }; });
  shot(F[9], N, 'end', f => { const e = f - T.end, q = SET.at(205, 395); pin(f, 205, 395, H + Math.abs(Math.sin(f * 0.2)) * 0.25, { expr: 'grin', pose: e < 0 ? 'point' : 'up' }, Math.sin(f * 0.16) * 0.08, e < 0 ? 1 : lerp(1, 1.9, ss(e / 26)));
    const r = { cam: creep(keys([{ f: F[9], p: [q[0] + 0.8, 3.4, q[2] + 6.2], t: [q[0], 2.0, q[2]], fov: 46 }, { f: T.end, p: [q[0], 3.2, q[2] + 5.6], t: [q[0], 2.0, q[2]], fov: 46, lin: 1 }, { f: T.end + 26, p: [0.9, 25, 26], t: [0.9, 0, -3.4], fov: 50 }, { f: N, p: [0.2, 26, 27], t: [0.9, 0, -3.6], fov: 50, lin: 1 }], f), f), focus: e < 10 ? V(...q) : V(0, 0, 0), shadow: e < 10 ? 14 : 24, overlay: { confetti: e } };
    if (e >= 0) { r.overlay.end = e; r.overlay.endText = { en: 'KERALA GUESSER', ml: 'കേരള ഗെസ്സർ', size: 170, tag: 'FIND THE PLACE ON THE MAP', foot: '14 DISTRICTS TO 1,034 PLACES', col: '#2E7F93' }; } return r; });
  return assemble(A, S, caption, pre, { zones: ['set'], light: 'day', shadow: 14 });
}
