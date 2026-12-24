export function buildStory(A) {
  const { V, SET } = A;
  const T = { film: W[0][1], say: W[1][4], no: W[2][2], yes: W[3][2], sure: W[4][1], slip: W[5][1], ok: W[5][3], got: W[6][1], win: W[7][3], end: W[8][3] - 2 };
  const step = f => Math.round(f * 0.62 * 5) / 5;
  const horse = (f, x, z, o, e = {}) => place(A, 'horse', e.spin ? [x + 1.35 * Math.sin(e.roll), (e.y || 0) + 1.35 - 1.35 * Math.cos(e.roll) + 0.05, z] : [x, (e.y || 0) + 0.05, z], { blink: blinkAt(f, 1), ...o, _g: 0.05 }, e.roll ?? Math.sin(f * 0.31) * 0.05, e.s || 1);
  const film = (f, x, z, o, e = {}) => place(A, 'film', [x, (e.y || 0) + 0.05, z], { ...o, _g: 0.05 }, e.roll ?? Math.sin(f * 0.4 + 1) * 0.09, e.s || 1);
  const dustAt = (f, x, z) => { for (let i = 0; i < 4; i++) { const a = ((f * 0.09 + i / 4) % 1); A.dust.put(V(x + (hash(i + Math.floor(f * 0.09 + i / 4)) - 0.5) * 1.3, 0.25 + a * 0.6, z - 0.4 - a * 2.4), 0.3 + a * 0.8, i + a); } };
  const lift = (s, k) => { s.position.y = 3.35 * k; s.visible = k < 0.97; };
  function pre(f) {
    for (const G of [SET.g1, SET.g2, SET.g3]) for (const s of G.sh) lift(s, 0);
    lift(SET.g1.sh[0], eo((f - T.no + 4) / 6)); lift(SET.g2.sh[1], eo((f - T.yes + 4) / 6));
    SET.notsure.position.y = lerp(9, 2.0, backO((f - T.sure + 4) / 10)) + 0.35; SET.notsure.rotation.z = Math.sin((f - T.sure) * 0.4) * 0.12 * Math.exp(-Math.max(0, f - T.sure) / 14);
    SET.banana.visible = f < T.slip; SET.boards.forEach((b, i) => { b.rotation.z = Math.sin(f * 0.1 + i) * 0.04; });
  }
  const caption = captioner([
    [0, T.film - 2, [['THIS HORSE', y$, 146, 0]]], [T.film - 2, F[1], [['HUNTS THE FILM', w$, 112, 0], ['IN YOUR MIND!', y$, 126, 10]]],
    [F[1], T.say - 4, [['THINK OF', w$, 122, 0], ['A FILM…', y$, 156, 7]]], [T.say - 4, F[2], [["DON'T", r$, 150, 0], ['SAY IT!', r$, 150, 4]]],
    [F[2], T.no - 2, [['BEFORE 1997?', w$, 134, 0]]], [T.no - 2, F[3], [['NO!', r$, 200, 0]]], [F[3], T.yes - 2, [['IS MOHANLAL', w$, 122, 0], ['IN IT?', w$, 122, 5]]], [T.yes - 2, F[4], [['YES!', g$, 200, 0]]],
    [F[4], T.sure - 2, [['NOT SURE?', y$, 150, 0]]], [T.sure - 2, F[5], [['JUST', w$, 130, 0], ['SAY SO!', y$, 156, 5]]],
    [F[5], T.ok - 2, [['ONE SLIP?', r$, 150, 0]]], [T.ok - 2, F[6], [['STILL', w$, 130, 0], ['ON TRACK!', g$, 146, 5]]],
    [F[6], T.got - 2, [['GOT IT…', w$, 156, 0]]], [T.got - 2, F[7], [['DRISHYAM!', y$, 170, 0]]],
    [F[7], T.win - 3, [['NOT CAUGHT IN', w$, 112, 0], ['30 QUESTIONS?', y$, 130, 8]]], [T.win - 3, F[8], [['YOU WIN!', y$, 180, 0]]],
    [F[8], T.end, [['WHICH FILM', w$, 126, 0], ['WILL YOU PICK?', y$, 124, 10]]],
  ]);
  const S = []; const shot = (f0, f1, name, fn) => S.push({ f0, f1, name, fn });
  const SP = 0.27;
  const chase = (f, z0, f0, gap, lane = 0) => { const z = z0 + (f - f0) * SP; film(f, lane + 0.85 + 0.2 * Math.sin(f * 0.1), z + gap, { run: step(f * 1.2), expr: 'shock' }, { s: 0.85 }); return z; };
  shot(0, F[1], 'hook', f => { const z = chase(f, -50, 0, 2.6 - 0.8 * Math.sin(f * 0.07)); horse(f, -0.7 + 0.15 * Math.sin(f * 0.08), z, { run: step(f), expr: 'grin', pose: Math.sin(f * 0.07) > 0.5 ? 'reach' : undefined }); dustAt(f, -0.3, z);
    const c = keys([{ f: 0, p: [0.9, 1.3, 8.0], t: [0, 1.75, 0], fov: 50 }, { f: F[1], p: [-0.6, 1.7, 8.8], t: [0, 1.9, 0], fov: 50, lin: 1 }], f); c.p[2] += z; c.t[2] += z; return { cam: c, focus: V(0, 0, z), overlay: { speed: 0.42 } }; });
  shot(F[1], F[2], 'think', f => { const z = -20; horse(f, -0.1, z, { expr: f < T.say - 4 ? 'normal' : 'shock', pose: f < T.say - 4 ? 'think' : 'hush', t: Math.floor(f / 3), gaze: f < T.say - 4 ? [1, -1] : [0, 0] }, { roll: Math.sin(f * 0.12) * 0.05 });
    film(f, 1.35, z - 1.2, { run: null, expr: 'worried', gaze: [-1, 0] }, { y: 0.02, s: backO((f - F[1] - 22) / 10) * 0.8 || 0.01 });
    return { cam: creep(keys([{ f: F[1], p: [0.8, 2.0, z + 7.4], t: [0.2, 1.85, z], fov: 46 }, { f: T.say, p: [0.3, 1.9, z + 6.6], t: [0.15, 1.85, z], fov: 46, lin: 1 }, { f: T.say + 10, p: [0, 2.05, z + 5.2], t: [0, 1.95, z], fov: 46 }, { f: F[2], p: [0, 2.05, z + 4.9], t: [0, 1.95, z], fov: 46, lin: 1 }], f), f), focus: V(0, 0, z) }; });
  const gate = (i, zg, x, hit) => f => { const a = f - hit; if (a > 0) { const z = zg - 1.5 + a * 0.24; film(f, lerp(x, 0.85, eo(a / 30)), z + 1.4, { run: step(f * 1.2), expr: 'shock' }); if (a > 6) { horse(f, lerp(x, -0.75, eo((a - 6) / 30)), z - 1.6, { run: step(f), expr: 'grin' }); dustAt(f, x, z - 2); } }
    const c = keys([{ f: F[i], p: [0.8, 2.0, zg + 12], t: [0, 3.0, zg], fov: 50 }, { f: hit, p: [0.2, 1.7, zg + 11], t: [0, 3.0, zg], fov: 50, lin: 1 }, { f: F[i + 1], p: [0, 1.7, zg + 14 + Math.max(0, F[i + 1] - hit - 20) * 0.12], t: [0, 2.6, zg + 2], fov: 50 }], f); return { cam: shake(creep(c, f), f, hit, 0.14), focus: V(0, 0, zg + 2) }; };
  shot(F[2], F[3], 'gate1', gate(2, -60, -1.25, T.no)); shot(F[3], F[4], 'gate2', gate(3, -110, 1.25, T.yes));
  shot(F[4], F[5], 'notsure', f => { const zg = -160, a = f - T.sure - 6, u = clamp(a / 24); if (a < 0) horse(f, 1.25, zg + 3.2, { expr: 'worried', pose: 'shrug', gaze: [f % 40 < 20 ? -1 : 1, -1] }, { s: 0.8 }); else { horse(f, 1.25, zg + 3.2 + u * 0.8, { expr: 'grin', pose: 'up' }, { y: 1.5 * Math.sin(Math.PI * u), roll: Math.PI * 2 * ss(u) * (a < 24 ? 1 : 0), spin: a < 24, s: 0.8 }); }
    return { cam: shake(creep(keys([{ f: F[4], p: [0.6, 2.2, zg + 13], t: [0, 2.7, zg + 1], fov: 50 }, { f: F[5], p: [-0.4, 2.2, zg + 14], t: [0, 2.7, zg + 1], fov: 50, lin: 1 }], f), f), f, T.sure + 4, 0.12), focus: V(0, 0, zg + 2) }; });
  shot(F[5], F[6], 'slip', f => { const z = -214 + (f - F[5]) * 0.24, a = (f - T.slip) / 24, sl = clamp(a); film(f, 1.0 + 0.15 * Math.sin(f * 0.1), z + 2.0, { run: step(f * 1.2), expr: f > T.slip && f < T.ok ? 'grin' : 'shock' }, { s: 0.85 }); const air = a > 0 && a < 1; horse(f, -0.6, z, air ? { expr: 'dizzy', pose: 'up', t: Math.floor(f / 2) } : { run: step(f), expr: f < T.slip ? 'grin' : 'determined' }, { y: air ? 1.3 * Math.sin(Math.PI * sl) : 0, roll: air ? -Math.PI * 2 * sl : undefined, spin: air }); if (!air) dustAt(f, 0, z);
    const c = keys([{ f: F[5], p: [1.0, 1.7, 9.4], t: [0, 1.95, 0.6], fov: 50 }, { f: F[6], p: [-0.7, 1.7, 9.2], t: [0, 1.95, 0.6], fov: 50, lin: 1 }], f); c.p[2] += z; c.t[2] += z; return { cam: shake(c, f, T.slip + 23, 0.16), focus: V(0, 0, z), overlay: { speed: air ? 0 : 0.35 } }; });
  shot(F[6], F[7], 'caught', f => { const zw = -259.5, a = f - T.got, k = clamp((a + 5) / 10); if (a < 0) { film(f, 0.75 + 0.35 * Math.sin(f * 0.3), zw, { run: step(f), expr: 'shock' }); horse(f, -0.95, zw + 0.9, { expr: 'grin', pose: 'reach' }); }
    else { film(f, 0, zw + 1.2, { expr: 'grin', name: 'DRISHYAM', year: '2013' }, { y: 1.15 + 0.12 * Math.sin(f * 0.2), s: lerp(1, 1.55, backO(a / 10)), roll: 0.04 * Math.sin(f * 0.2) }); horse(f, -1.15, zw + 1.0, { expr: 'happy', pose: 'up' }, { y: Math.abs(Math.sin(f * 0.25)) * 0.25, s: 0.66 }); }
    return { cam: shake(creep(keys([{ f: F[6], p: [0.4, 2.0, zw + 10.4], t: [0, 2.0, zw], fov: 48 }, { f: T.got, p: [0, 2.0, zw + 8.6], t: [0, 2.2, zw], fov: 48 }, { f: F[7], p: [0.2, 2.1, zw + 8.0], t: [0, 2.25, zw], fov: 48, lin: 1 }], f), f), f, T.got, 0.2), focus: V(0, 0, zw), grade: { flash: a >= 0 && a < 5 ? 0.35 * (1 - a / 5) : 0 }, overlay: { confetti: a, chips: a > 14 ? [{ text: 'IN 7 QUESTIONS', t: a - 14, y: 1200, col: '#1f6f82' }] : [] } }; });
  shot(F[7], F[8], 'thirty', f => { const n = clamp(Math.floor(30 * (f - F[7]) / (T.win - F[7] - 6)), 1, 30), z = 30.6 - Math.max(0, T.win - 2 - f) * 0.19, after = f >= T.win - 2; film(f, after ? 0 : 0.5 * Math.sin(f * 0.1), after ? 31.4 : z, { run: after ? null : step(f * 1.2), expr: after ? 'grin' : 'shock' }, { y: after ? Math.abs(Math.sin((f - T.win) * 0.25)) * 0.5 : 0, s: 1.15 }); horse(f, after ? -1.5 : -0.3, after ? 30.2 : z - 2.8, after ? { expr: 'dizzy', pose: 'shrug', t: Math.floor(f / 2) } : { run: step(f), expr: 'worried' }); if (!after) dustAt(f, 0, z - 2.8);
    return { cam: creep(keys([{ f: F[7], p: [0.5, 1.8, 42], t: [0, 3.1, 30], fov: 50 }, { f: F[8], p: [0, 1.9, 41], t: [0, 3.1, 30], fov: 50, lin: 1 }], f), f), focus: V(0, 0, 30), overlay: { confetti: after ? f - T.win + 2 : null, chips: [{ text: after ? '30 / 30' : `QUESTION ${n}`, t: f - F[7] - 4, x: 265, y: 960, size: 46, col: after ? '#c8322a' : '#1f6f82' }] } }; });
  shot(F[8], N, 'end', f => { const e = f - T.end, z = e < 0 ? 0 : 0; horse(f, e < 0 ? 0 : -0.7, z, { expr: 'grin', pose: e < 0 ? 'think' : 'up', t: Math.floor(f / 3) }, { y: e > 0 ? Math.abs(Math.sin(f * 0.16)) * 0.12 : 0 }); if (e > 0) film(f, 1.2, z + 0.3, { run: null, expr: 'grin' }, { y: Math.abs(Math.sin(f * 0.16 + 1)) * 0.12 });
    const r = { cam: creep(keys([{ f: F[8], p: [0.6, 2.0, 7.0], t: [0, 1.85, 0], fov: 46 }, { f: T.end, p: [0, 1.9, 6.4], t: [0, 1.85, 0], fov: 46, lin: 1 }, { f: T.end + 26, p: [0, 3.4, 12.5], t: [0.2, 3.3, 0], fov: 50 }, { f: N, p: [-0.7, 3.7, 13.4], t: [0.2, 3.4, 0], fov: 50, lin: 1 }], f), f), focus: V(0, 0, 0), overlay: { confetti: e } };
    if (e >= 0) { r.overlay.end = e; r.overlay.endText = { en: 'ASHWAMEDHAM', ml: 'അശ്വമേധം', size: 176, tag: 'THINK OF A FILM. I NAME IT.', foot: 'KNOWS 6,656 MALAYALAM FILMS', col: '#1F6F82' }; } return r; });
  return assemble(A, S, caption, pre, { zones: ['set'], light: 'gold', shadow: 16 });
}
