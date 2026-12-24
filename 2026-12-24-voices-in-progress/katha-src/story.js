export function buildStory(A) {
  const { V, SET } = A, P = SET.pops;
  const T = { room: W[1][3], pop: F[1] + 2, open: W[2][2], spirit: W[2][3] + 4, q: F[3], c1: W[4][3], c2: W[4][4], d1: W[5][2], d2: W[5][3], title: F[6] + 3, easy: W[7][3], hard: W[7][5], end: W[8][3] - 2 };
  const up = (f, a, b = 1e9, n = 14) => f < a ? 0 : f < b ? backO((f - a) / n) : 1 - ei((f - b) / 9);
  const set = (p, k) => { p.visible = k > 0.01; p.rotation.x = Math.PI / 2 * (1 - k); };
  function page(f) {
    const c = SET.page, g = c.g, reveal = f >= F[8] ? 0 : clamp((f - T.title) / 10), txt = f >= F[3] && f < F[4] || f >= F[6] && f < F[8], l1 = f < T.room - 6 ? clamp((f - T.pop) / 14) : txt ? 1 : 0, l2 = txt ? clamp((f - F[3]) / 10) : 0, l3 = txt ? clamp((f - F[3] - 8) / 12) : 0, eye = f < T.title ? Math.floor(f / 6) % 12 : 0;
    const k = [reveal, l1, l2, l3].map(x => x.toFixed(2)).join() + eye + (f >= F[7]); if (k === c.key) return; c.key = k;
    g.fillStyle = '#fff3d2'; g.fillRect(0, 0, 1000, 1320); g.strokeStyle = '#d9b46a'; g.lineWidth = 8; g.strokeRect(36, 36, 928, 1248); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (reveal > 0) { g.save(); g.beginPath(); g.rect(60, 70, 880 * reveal, 330); g.clip(); g.fillStyle = '#c8302c'; g.lineWidth = 22; g.lineJoin = 'round'; g.strokeStyle = '#2e1630'; for (const [s, y] of [['MANICHITRA', 160], ['THAZHU', 312]]) { g.font = '158px "Luckiest Guy"'; g.strokeText(s, 500, y); g.fillText(s, 500, y); } g.restore(); }
    if (reveal < 1) { const x = 80 + 920 * reveal; g.save(); g.beginPath(); g.rect(60, 0, 880, 420); g.clip(); g.fillStyle = '#17101c'; g.beginPath(); g.roundRect(x, 110, 840, 230, 24); g.fill(); const look = eye < 4 ? -14 : eye < 8 ? 14 : 0; if (eye !== 5) for (const s of [-1, 1]) { g.fillStyle = '#fff6dc'; g.beginPath(); g.ellipse(x + 420 + s * 96, 218, 50, 58, 0, 0, 7); g.fill(); g.fillStyle = '#17101c'; g.beginPath(); g.arc(x + 420 + s * 96 + look, 224, 24, 0, 7); g.fill(); } g.restore(); }
    g.fillStyle = '#2e1630'; const L = (s, y, p) => { g.save(); g.beginPath(); g.rect(60, y - 60, 880 * p, 120); g.clip(); g.font = '800 70px "Baloo Chettan 2"'; g.fillText(s, 500, y); g.restore(); }; L('An old bungalow.', 460, l1); L('One forbidden room.', 562, l2); L('Then someone opened it…', 664, l3);
    if (reveal >= 1) { g.font = '96px "Luckiest Guy"'; g.fillStyle = '#257A4B'; }
    c.t.needsUpdate = true;
  }
  function pre(f) {
    page(f);
    SET.back.rotation.x = f < F[1] ? Math.PI / 2 * (1 - eo((f - 16) / 30)) * 0.985 : 0;
    const cl = F[4] - 4, h = Math.max(up(f, T.pop + 4, cl), up(f, T.title + 4, F[7] + 200));
    set(P.hills, Math.max(up(f, T.pop, cl), up(f, T.title, F[7] + 200))); set(P.house, h); set(P.palmL, Math.max(up(f, T.pop + 8, cl), up(f, T.title + 8, F[7] + 200))); set(P.palmR, Math.max(up(f, T.pop + 11, cl), up(f, T.title + 11, F[7] + 200)));
    set(P.c1, up(f, T.c1 - 5, F[6] - 4)); set(P.c2, up(f, T.c2 - 5, F[6] - 2)); set(P.c3, up(f, T.d1 - 5, F[6])); set(P.c4, up(f, T.d2 - 5, F[6] + 2));
    set(SET.door, up(f, T.room - 6, F[3] + 2));
    const o = clamp((f - T.open) / 12), k = o <= 0 ? 0 : backO(o); SET.leaf[0].rotation.y = -1.9 * k; SET.leaf[1].rotation.y = 1.9 * k;
    const br = (f - T.open + 6) / 30; SET.lock.position.set(br > 0 ? br * 1.2 : 0, 1.35 + (br > 0 ? 2.2 * br - 7 * br * br : 0) + (f > T.room && br < 0 ? Math.sin(f * 1.7) * 0.02 : 0), 0.32 + Math.max(0, br) * 2); SET.lock.rotation.z = br > 0 ? -br * 7 : Math.sin(f * 1.3) * 0.08; SET.lock.visible = br < 1; for (const c of SET.chain) c.visible = br < 0;
    SET.vols.forEach((v, i) => { const u = (f - F[7] - 3 - i * 4) / 11; v.visible = u > 0; v.position.set((hash(i) - 0.5) * 0.25, i * 0.62 + (u < 1 ? 7 * (1 - u) * (1 - u) : 0), 0); v.rotation.y = (hash(i + 20) - 0.5) * 0.22; });
  }
  const caption = captioner([
    [0, F[1], [['THIS STORY IS', w$, 108, 2], ['HIDING A FILM…', y$, 128, W[0][2]]]],
    [F[1], T.room - 4, [['AN OLD', w$, 116, 0], ['BUNGALOW.', y$, 156, 6]]], [T.room - 4, F[2], [['A FORBIDDEN', w$, 116, 0], ['ROOM.', r$, 164, 8]]],
    [F[2], T.spirit - 6, [['SOMEONE', w$, 122, 0], ['OPENED IT!', r$, 150, T.open - F[2] - 4]]], [T.spirit - 6, F[3], [["A DANCER'S SPIRIT", w$, 98, 0], ['WANTS REVENGE!', r$, 122, 10]]],
    [F[3], F[4], [['WHICH FILM?', y$, 150, 0]]],
    [F[4], F[5], [['WRONG? A CLUE:', w$, 112, 0], ['YEAR + GENRE!', y$, 130, T.c1 - F[4] - 3]]], [F[5], F[6], [['WRONG AGAIN?', r$, 124, 0], ['DIRECTOR + STAR!', y$, 116, T.d1 - F[5] - 3]]],
    [F[6], F[7], [['IT WAS…', y$, 130, 0]]],
    [F[7], T.easy - 4, [['10 STORIES', y$, 150, 2], ['EVERY DAY', w$, 116, 10]]], [T.easy - 4, F[8], [['EASY FIRST…', g$, 122, 0], ['…THEN TOUGH!', r$, 128, T.hard - T.easy]]],
    [F[8], T.end, [['HOW MANY', w$, 116, 0], ['OUT OF 10?', y$, 146, 12]]],
  ]);
  const S = []; const shot = (f0, f1, name, fn) => S.push({ f0, f1, name, fn });
  const ink = (f, pos, o, roll, sc) => place(A, 'ink', pos, { blink: blinkAt(f, 1), sl: Math.floor(f / 3) % 21 * 0.3, ...o }, roll, sc);
  shot(0, F[1], 'hook', f => { if (f > 24) ink(f, [1.35, 0.44 + bell(f, 25, 14) * 0.7, 3.9], { expr: f < W[0][2] ? 'normal' : 'grin', pose: 'hush', gaze: [-1, -1] }, Math.sin(f * 0.13) * 0.05, 0.85 * backO((f - 24) / 10));
    return { cam: creep(keys([{ f: 0, p: [2.6, 4.6, 11.6], t: [0.2, 2.0, 2], fov: 48 }, { f: 46, p: [0.6, 4.8, 13.2], t: [0, 3.9, 0], fov: 48 }, { f: F[1], p: [0, 4.9, 12.0], t: [0, 4.5, 0], fov: 46, lin: 1 }], f), f), overlay: { sparkle: { at: V(0, 4.5, 0), t: f - 44 } } }; });
  shot(F[1], F[2], 'bungalow', f => { const z = T.room - 6; return { cam: creep(keys([{ f: F[1], p: [1.6, 4.4, 11.4], t: [0, 3.5, 1], fov: 48 }, { f: z, p: [0.3, 3.8, 11.0], t: [0, 3.6, 1], fov: 48, lin: 1 }, { f: z + 20, p: [0, 2.6, 9.0], t: [0, 2.5, 3], fov: 46 }, { f: F[2], p: [0, 2.4, 8.3], t: [0, 2.4, 3], fov: 46, lin: 1 }], f), f) }; });
  shot(F[2], F[3], 'spirit', f => {
    const u = (f - T.open - 3) / 30, k = clamp(u); if (u > 0) place(A, 'spirit', [Math.sin(f * 0.09) * 0.35, lerp(0.7, 1.3, eo(k)), lerp(2.7, 4.3, eo(k))], { t: Math.round(f * 0.22 * 4) / 4 }, Math.sin(f * 0.11) * 0.1, lerp(0.25, 0.82, eo(k)), false);
    if (f > T.open) for (let i = 0; i < 12; i++) { const a = ((f - T.open) * 0.02 + i / 12) % 1; A.dust.put(V((hash(i) - 0.5) * 2.4 * (0.5 + a), 0.6 + a * 2.4, 3.3 + hash(i + 7) * 1.0), 0.25 + a * 0.5, i + f * 0.03); }
    const c = keys([{ f: F[2], p: [0, 2.3, 8.2], t: [0, 2.3, 3], fov: 46 }, { f: T.open, p: [0, 2.2, 7.4], t: [0, 2.2, 3], fov: 46, lin: 1 }, { f: T.open + 26, p: [-0.3, 2.7, 10.2], t: [0, 2.9, 3], fov: 48 }, { f: F[3], p: [0.5, 2.6, 9.4], t: [0, 2.9, 3], fov: 48, lin: 1 }], f);
    return { cam: shake(creep(c, f), f, T.open, 0.25, 14), lamp: f > T.open ? 26 : 4, lampPos: V(0, 2.4, 4.6), grade: f >= T.open ? { tint: 0xff3018, tintAmt: 0.13 + 0.05 * Math.sin(f * 0.5), vig: 0.45, flash: 0.35 * clamp(1 - (f - T.open) / 6) } : { vig: 0.45 } }; });
  shot(F[3], F[4], 'think', f => { ink(f, [-1.3, 0.44, 4.2], { expr: 'determined', pose: 'think', gaze: [1, -1] }, Math.sin(f * 0.1) * 0.06);
    return { cam: creep(keys([{ f: F[3], p: [-0.6, 3.4, 10.8], t: [0, 3.6, 1], fov: 48 }, { f: F[4], p: [0.2, 4.0, 11.6], t: [0, 3.9, 1], fov: 48, lin: 1 }], f), f), overlay: { timer: { t: f - F[3] - 10, left: 1 - clamp((f - F[3] - 22) / (F[4] - F[3] - 24)), y: 1090 } } }; });
  const clues = (a, b, snap) => f => { ink(f, [0.0, 0.44, 4.35], { expr: f < snap + 14 ? 'worried' : 'happy', pose: f < snap + 14 ? 'hip' : 'up' }, Math.sin(f * 0.2) * 0.05, 0.72); return { cam: shake(creep(keys([{ f: a, p: [0.6, 3.9, 13.0], t: [0, 3.1, 2.3], fov: 46 }, { f: b, p: [-0.3, 3.7, 12.2], t: [0, 3.1, 2.3], fov: 46, lin: 1 }], f), f), f, snap, 0.1), overlay: { cross: { t: f - a - 2 < 0 ? 0 : f - a - 2, x: 860, y: 690 } } }; };
  shot(F[4], F[5], 'clue1', f => { const r = clues(F[4], F[5], F[4] + 2)(f); if (f > F[4] + 28) delete r.overlay.cross; return r; }); shot(F[5], F[6], 'clue2', f => { const r = clues(F[5], F[6], F[5] + 2)(f); if (f > F[5] + 28) delete r.overlay.cross; return r; });
  shot(F[6], F[7], 'answer', f => { ink(f, [-1.2, 0.44 + Math.abs(Math.sin(f * 0.25)) * 0.15, 4.2], { expr: 'grin', pose: 'up' }, Math.sin(f * 0.25) * 0.08);
    return { cam: shake(creep(keys([{ f: F[6], p: [0, 4.6, 9.0], t: [0, 5.0, 0], fov: 48 }, { f: F[6] + 26, p: [0, 4.4, 12.2], t: [0, 4.3, 0], fov: 48 }, { f: F[7], p: [-0.5, 4.2, 11.4], t: [0, 4.3, 0], fov: 48, lin: 1 }], f), f), f, T.title + 8, 0.12), grade: { flash: 0.3 * clamp(1 - Math.abs(f - T.title - 8) / 5) }, overlay: { confetti: f - T.title - 8 } }; });
  shot(F[7], F[8], 'ten', f => { const n = F[7] + 3 + 10 * 4 + 8; if (f > n) ink(f, [16 + (hash(9) - 0.5) * 0.25, 6.2 + bell(f, n, 12) * 0.6, 2.3], { expr: f < T.hard ? 'grin' : 'shock', pose: f < T.hard ? 'up' : 'hip', _g: 6.2 }, Math.sin(f * 0.16) * (f < T.hard ? 0.05 : 0.12), 0.8);
    return { cam: shake(creep(keys([{ f: F[7], p: [17.6, 2.4, 9.6], t: [16, 2.2, 2], fov: 50 }, { f: n, p: [16.4, 4.6, 14.2], t: [16, 4.9, 2], fov: 50 }, { f: F[8], p: [15.4, 5.0, 13.4], t: [16, 5.0, 2], fov: 50, lin: 1 }], f), f), f, n - 4, 0.12), focus: V(16, 2, 2) }; });
  shot(F[8], N, 'end', f => { const e = f - T.end; ink(f, [0.2, 0.44 + (e > 0 ? Math.abs(Math.sin(f * 0.16)) * 0.1 : 0), 4.2], { expr: 'grin', pose: e < 0 ? 'point' : 'up' }, Math.sin(f * 0.14) * 0.06);
    const r = { cam: creep(keys([{ f: F[8], p: [0.8, 2.4, 9.8], t: [0.1, 2.2, 3], fov: 48 }, { f: T.end, p: [0.1, 2.3, 9.2], t: [0.1, 2.2, 3], fov: 48, lin: 1 }, { f: T.end + 26, p: [0, 4.9, 14.6], t: [0, 4.4, 1], fov: 50 }, { f: N, p: [-0.7, 5.2, 15.4], t: [0, 4.4, 1], fov: 50, lin: 1 }], f), f), overlay: { confetti: e } };
    if (e >= 0) { r.overlay.end = e; r.overlay.endText = { en: 'KATHA', ml: 'കഥ', size: 230, tag: 'NAME THE FILM FROM ITS STORY', foot: '10 NEW STORIES EVERY DAY', col: '#257A4B' }; } return r; });
  return assemble(A, S, caption, pre, { zones: ['set'], light: 'desk', shadow: 14, focus: V(0, 1, 2), lamp: 5, lampPos: V(-2, 5, 3.5) });
}
