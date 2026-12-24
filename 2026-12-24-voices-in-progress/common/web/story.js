// Thaaranira: ten chairs, ten stars, one missing film. Pure function of the frame.
export function buildStory(A) {
  const { V, SET, clap } = A;
  const N = 1129;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ss = t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
  const eo = t => 1 - Math.pow(1 - clamp(t), 3);
  const backO = t => { t = clamp(t); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const lv = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
  const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const blinkAt = (f, s) => ((f + Math.floor(s * 37)) % 83) < 3;
  // camera keys: [{f, p, t, fov, roll}], smooth per segment
  function keys(k, f) {
    let i = 0; while (i < k.length - 2 && f >= k[i + 1].f) i++;
    const a = k[i], b = k[i + 1], u = (b.lin ? clamp : ss)((f - a.f) / (b.f - a.f));
    return { p: lv(a.p, b.p, u), t: lv(a.t, b.t, u), fov: lerp(a.fov || 50, b.fov || 50, u), roll: lerp(a.roll || 0, b.roll || 0, u) };
  }
  const creep = (c, f, k = 1) => { c.p = [c.p[0] + Math.sin(f * 0.035) * 0.05 * k, c.p[1] + Math.sin(f * 0.027 + 1) * 0.035 * k, c.p[2]]; return c; };
  const shake = (c, f, f0, a = 0.09, n = 9) => { if (f >= f0 && f < f0 + n) { const d = a * (1 - (f - f0) / n); c.p[1] += d * Math.sin((f - f0) * 2.6); c.roll = (c.roll || 0) + d * 0.22 * Math.sin((f - f0) * 2.1); } return c; };
  const chairCam = (i, back = 0) => { const [x, y, z] = SET.pos[i]; return { p: [x * 0.84, y + 1.62, z + (i > 1 ? 2.8 : 3.45) + back], t: [x * 0.97, y + 1.42, z] }; };

  const REV = [292, 426, 497, 526];
  const SNAPS = [322, 468];

  // ---------- set state ----------
  function clapAt(pos, o, roll = 0, scale = 1) {
    clap.mesh.visible = true; clap.mesh.position.set(...pos); clap.mesh.scale.set(scale, scale, scale); clap.roll = roll;
    const k = { ...o, open: Math.round((o.open || 0) * 12) / 12 }; clap.set(JSON.stringify(k), k);
    clap.blob.visible = pos[1] < 0.3 && scale > 0.5; clap.blob.position.set(pos[0], 0.1, pos[2]);
  }
  // arm of the clapper: opens before a snap, shuts on it, small bounce
  const snap = (f, at, open = 1) => f < at - 9 ? 0.12 : f < at - 2 ? lerp(0.12, open, eo((f - at + 9) / 7)) : f < at ? lerp(open, 0, (f - at + 2) / 2) : 0.16 * Math.abs(Math.sin((f - at) * 0.55)) * Math.exp(-(f - at) / 6);
  const talk = f => 0.12 + 0.2 * Math.abs(Math.sin(f * 0.42)) * (0.5 + 0.5 * Math.sin(f * 0.13));

  function chairs(f) {
    SET.chairs.forEach((c, i) => {
      let a = Math.sin(f * 0.05 + i * 1.3) * 0.05;
      if (i < 4 && f >= REV[i] - 26 && f < 716) {
        const r = REV[i];
        if (f < r - 11) a += 0.09 * Math.sin((f - r) * 1.5) * clamp((f - r + 26) / 14);           // it rattles first
        else { const u = f - r; a = Math.PI * 3 * eo((u + 11) / 13) + (u > 0 ? 0.2 * Math.sin(u * 0.75) * Math.exp(-u / 6) : 0) + 0.035 * Math.sin(f * 0.07 + i); }
      }
      if (f >= 878 && f < 942) a += Math.PI * 2 * ss((f - 878 - i * 2) / 26);
      if (f >= 1000) a += Math.PI * 2 * ss((f - 1002 - i * 4) / 30);
      c.rotation.y = a;
      const hop = i < 4 && f >= REV[i] - 7 && f < REV[i] + 9 ? Math.sin(Math.PI * (f - REV[i] + 7) / 16) * 0.22 : 0;
      c.position.y = SET.pos[i][1] + hop;
    });
  }
  function stars(f, lit) { // lit(i) -> 0..1
    SET.chairs.forEach((c, i) => {
      const L = clamp(lit(i)), s = c.userData.star, h = c.userData.halo;
      s.visible = true; s.material.color.setRGB(lerp(0.09, 1.0, L), lerp(0.1, 0.66, L), lerp(0.24, 0.05, L));
      const tw = 1 + 0.06 * Math.sin(f * 0.17 + i * 2); s.scale.setScalar((0.86 + 0.24 * L) * tw); s.rotation.y = Math.sin(f * 0.06 + i) * 0.35; s.rotation.z = Math.sin(f * 0.045 + i * 2) * 0.12;
      h.visible = L > 0.02; h.material.opacity = 0.8 * L * tw;
    });
  }
  function title(state, f, stamp = -1) {
    const c = SET.title, k = state + '|' + (state === 'q' ? Math.floor(f / 5) % 5 : 0) + '|' + (stamp < 0 ? -1 : Math.min(8, Math.floor(stamp)));
    if (c.key === k) return; c.key = k; const g = c.g, W = 1400, H = 720;
    g.fillStyle = state === 'film' ? '#fff3cf' : '#13241f'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#d9a52a'; g.lineWidth = 12; g.strokeRect(30, 30, W - 60, H - 60);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const T = (s, x, y, z, col, st) => { g.font = `${z}px "Luckiest Guy"`; if (st) { g.lineJoin = 'round'; g.lineWidth = z * 0.16; g.strokeStyle = st; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
    if (state === 'film') { T('MAZHAVIL', W / 2, 220, 236, '#c8302c', '#2e1630'); T('KAVADI', W / 2, 432, 236, '#c8302c', '#2e1630'); T('1989', W / 2, 610, 104, '#1f6b46'); }
    else {
      T(state === 'new' ? 'NEW FILM' : "FILM'S NAME", W / 2, 134, 104, '#ffd23f');
      const hot = Math.floor(f / 5) % 5;
      for (let i = 0; i < 5; i++) { g.fillStyle = '#21413a'; g.beginPath(); g.roundRect(110 + i * 244, 240, 204, 330, 22); g.fill(); T('?', 212 + i * 244, 424, state === 'q' && i === hot ? 290 : 240, i === hot ? '#ffd23f' : '#f3e6c4'); }
    }
    if (stamp >= 0) {
      const s = lerp(2.4, 1, eo(Math.min(1, stamp / 4)));
      g.save(); g.translate(W / 2, 400); g.rotate(-0.14); g.scale(s, s);
      g.fillStyle = '#fff3cf'; g.strokeStyle = '#d8261e'; g.lineWidth = 24; g.beginPath(); g.roundRect(-520, -140, 1040, 280, 30); g.fill(); g.stroke();
      T('MISSING!', 0, 14, 226, '#d8261e'); g.restore();
    }
    c.t.needsUpdate = true;
  }
  function moon(hourMin) { // null = plain moon, else minutes before midnight
    const c = SET.moonC, k = hourMin === null ? 'x' : hourMin.toFixed(2); if (c.key === k) return; c.key = k;
    const g = c.g; g.fillStyle = '#ffeeb4'; g.fillRect(0, 0, 640, 640);
    g.fillStyle = '#f0d68c'; for (const [x, y, r] of [[170, 190, 50], [450, 150, 36], [480, 420, 62], [220, 470, 44], [330, 300, 26]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.lineCap = 'round';
    if (hourMin !== null) {
      g.strokeStyle = '#2e1630'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, q = i % 3 ? 256 : 236; g.lineWidth = i % 3 ? 12 : 22; g.beginPath(); g.moveTo(320 + Math.sin(a) * q, 320 - Math.cos(a) * q); g.lineTo(320 + Math.sin(a) * 288, 320 - Math.cos(a) * 288); g.stroke(); }
      const m = -hourMin / 60 * Math.PI * 2, h = -hourMin / 720 * Math.PI * 2;
      for (const [a, l, w, col] of [[h, 140, 34, '#2e1630'], [m, 215, 22, '#c8302c']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(320, 320); g.lineTo(320 + Math.sin(a) * l, 320 - Math.cos(a) * l); g.stroke(); }
      g.fillStyle = '#2e1630'; g.beginPath(); g.arc(320, 320, 26, 0, 7); g.fill();
    }
    c.t.needsUpdate = true;
  }
  function guess(f) {
    const c = SET.guessC, typed = 'kiridam'.slice(0, clamp(Math.floor((f - 721) / 4), 0, 7)), hit = f - 792, k = typed + (Math.floor(f / 8) % 2) + '|' + Math.min(9, Math.max(-1, hit)) + (f >= 752); if (c.key === k) return; c.key = k;
    const g = c.g; g.fillStyle = '#fff3cf'; g.fillRect(0, 0, 1100, 800); g.textBaseline = 'middle';
    g.fillStyle = '#16271F'; g.textAlign = 'center'; g.font = '92px "Luckiest Guy"'; g.fillText('WHICH FILM IS IT?', 550, 112);
    g.fillStyle = '#ffffff'; g.strokeStyle = '#16271F'; g.lineWidth = 12; g.beginPath(); g.roundRect(70, 200, 960, 210, 34); g.fill(); g.stroke();
    g.textAlign = 'left'; g.font = '800 150px "Baloo Chettan 2"'; g.fillStyle = '#16271F'; g.fillText(typed, 120, 318);
    const w = g.measureText(typed).width; if (Math.floor(f / 8) % 2 && hit < 0) { g.fillStyle = '#c8302c'; g.fillRect(128 + w, 240, 10, 130); }
    if (f >= 752) { g.strokeStyle = '#e2402c'; g.lineWidth = 9; g.beginPath(); for (let x = 0; x <= w; x += 6) { const y = 384 + Math.sin(x * 0.12) * 8; x ? g.lineTo(120 + x, y) : g.moveTo(120, y); } g.stroke(); }
    if (hit >= 0) {
      const s = backO(hit / 8); g.save(); g.translate(550, 590); g.scale(s, s); g.fillStyle = '#257A4B'; g.strokeStyle = '#16271F'; g.lineWidth = 12; g.beginPath(); g.roundRect(-480, -120, 960, 240, 34); g.fill(); g.stroke();
      g.fillStyle = '#ffffff'; g.textAlign = 'left'; g.font = '128px "Luckiest Guy"'; g.fillText('KIREEDAM', -430, 12); g.lineWidth = 34; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#ffd23f'; g.beginPath(); g.moveTo(290, 6); g.lineTo(336, 54); g.lineTo(420, -52); g.stroke(); g.restore();
    } else { g.fillStyle = '#e6d6a8'; for (let i = 0; i < 2; i++) { g.beginPath(); g.roundRect(70, 470 + i * 140, 960, 104, 26); g.fill(); } }
    c.t.needsUpdate = true;
  }
  function cone(i, a) { SET.cone.visible = i >= 0 && a > 0.01; if (i >= 0) { const [x, y, z] = SET.pos[i]; SET.cone.position.set(x, y + 7, z); SET.cone.material.opacity = 0.17 * a; } }
  function reset(f) {
    clap.mesh.visible = false; clap.blob.visible = false; clap.roll = 0; A.dust.reset(); SET.rainbow.visible = false; SET.guess.visible = false; cone(-1, 0); SET.board.rotation.x = 0; SET.board.position.y = 10.1;
    chairs(f); moon(null);
    const on = Math.floor(f / 7) % 2; SET.bulbMats[0].color.setHex(on ? 0xffe594 : 0x9a6a2c); SET.bulbMats[1].color.setHex(on ? 0x9a6a2c : 0xffe594);
    SET.wins.forEach((m, i) => m.color.setHex(i % 3 === 0 && f < 824 ? 0xffc65a : 0x2a2f58));
  }

  // ---------- captions ----------
  const w = '#ffffff', y = '#ffd23f', gr = '#6fe06f', rd = '#ff6a55';
  const CAPS = [
    [0, 52, [['THE STARS', y, 150, 0], ['ARE ALL HERE.', w, 112, 0]]],
    [52, 118, [['BUT THE FILM', w, 112, 0], ['IS MISSING!', y, 146, 34]]],
    [118, 174, [['UP TO', w, 104, 0], ['10 NAMES.', y, 156, 22]]],
    [174, 211, [['JUST ONE', w, 112, 0], ['FILM!', y, 160, 8]]],
    [211, 286, [['FIRST,', w, 104, 0], ['JUST ONE NAME', y, 122, 30]]],
    [286, 318, [['JAYARAM!', y, 164, 4]]],
    [318, 370, [['WRONG', rd, 150, 0], ['GUESS?', rd, 150, 3]]],
    [370, 420, [['THE NEXT NAME', w, 112, 0], ['LIGHTS UP', w, 112, 16]]],
    [420, 456, [['SITHARA!', y, 164, 4]]],
    [456, 490, [['WRONG AGAIN?', rd, 132, 4]]],
    [490, 519, [['URVASHI!', y, 164, 5]]],
    [519, 554, [['INNOCENT!', y, 164, 5]]],
    [554, 642, [['GOT IT NOW?', y, 146, 3]]],
    [642, 716, [['MAZHAVIL', y, 150, 2], ['KAVADI!', y, 150, 7]]],
    [716, 758, [['BAD SPELLING?', w, 124, 2]]],
    [758, 824, [['NO PROBLEM.', w, 108, 0], ['YOU STILL GET IT!', gr, 116, 33]]],
    [824, 892, [['EVERY MIDNIGHT:', w, 104, 4], ['A NEW FILM!', y, 146, 40]]],
    [892, 942, [['THE SAME ONE', w, 112, 2], ['FOR EVERYONE!', y, 122, 8]]],
    [942, 998, [['HOW MANY NAMES', w, 104, 2], ['DO YOU NEED?', y, 132, 16]]],
  ];
  const caption = f => { for (const [a, b, lines] of CAPS) if (f >= a && f < b) return { lines, t: f - a, start: a }; return null; };

  const SHOTS = []; const shot = (f0, f1, name, fn) => SHOTS.push({ f0, f1, name, fn });

  shot(0, 118, 'hook', f => {
    title('q', f, f >= 88 ? f - 88 : -1); stars(f, () => 1);
    clapAt([1.3, 0.08, 4.4], { expr: f < 50 ? 'grin' : 'shock', pose: f < 50 ? 'up' : 'shrug', blink: blinkAt(f, 1), open: talk(f) }, Math.sin(f * 0.16) * 0.05);
    const c = keys([{ f: 0, p: [0.5, 3.4, 15.2], t: [0, 5.3, -10], fov: 50 }, { f: 52, p: [0.2, 3.7, 13.8], t: [0, 5.5, -10], fov: 50, lin: 1 }, { f: 78, p: [0, 8.6, 2.6], t: [0, 10.9, -21], fov: 46 }, { f: 118, p: [0, 8.8, 1.2], t: [0, 10.9, -21], fov: 46, lin: 1 }], f);
    const sp = f > 52 && f < 78 ? 0.6 * Math.sin(Math.PI * (f - 52) / 26) : 0;
    return { cam: shake(creep(c, f), f, 90, 0.3, 12), light: 'night', overlay: { speed: sp } };
  });
  shot(118, 211, 'ten', f => {
    title('q', f); const at = i => 136 + i * 3.8; stars(f, i => (f - at(i)) / 3);
    const n = clamp(Math.floor((f - 136) / 3.8) + 1, 0, 10);
    const c = keys([{ f: 118, p: [-0.4, 2.2, 6.4], t: [-0.2, 2.2, -2], fov: 50 }, { f: 178, p: [0.2, 9.6, 11.5], t: [0, 5.4, -9], fov: 50 }, { f: 211, p: [0, 9.8, 7.0], t: [0, 7.6, -16], fov: 48 }], f);
    return { cam: creep(c, f), light: 'night', overlay: { count: f < 180 ? { n, t: f - 126 } : null } };
  });
  shot(211, 318, 'first', f => {
    title('q', f); stars(f, i => i === 0 ? (f - 286) / 5 : 0); cone(0, ss((f - 222) / 14));
    const a = chairCam(0, 1.2), b = chairCam(0, 0);
    const c = keys([{ f: 211, p: [a.p[0] + 1.6, a.p[1] + 0.9, a.p[2] + 2.6], t: a.t, fov: 48 }, { f: 262, ...a, fov: 48 }, { f: 296, ...b, fov: 48 }, { f: 318, p: [b.p[0] + 0.12, b.p[1], b.p[2] - 0.12], t: b.t, fov: 48, lin: 1 }], f);
    return { cam: shake(creep(c, f, 0.6), f, 293, 0.05), light: 'night', lamp: 7 * ss((f - 222) / 14), lampPos: V(-0.6, 3.6, 2.2), overlay: f >= 290 ? { sparkle: { at: V(SET.pos[0][0], SET.pos[0][1] + 1.6, 0), t: f - 290 } } : {} };
  });
  const clapShot = (f, at, cam) => ({ cam });
  shot(318, 456, 'second', f => {
    title('q', f); stars(f, i => i === 0 ? 1 : i === 1 ? (f - 420) / 5 : 0);
    const laughing = f >= 342 && f < 372;
    if (f < 392) clapAt([1.5, 0.08 + (laughing ? Math.abs(Math.sin(f * 0.55)) * 0.07 : 0), 3.0], { expr: f < 322 ? 'happy' : laughing ? 'squint' : 'worried', pose: laughing ? 'laugh' : f < 322 ? 'hip' : 'shrug', open: laughing ? 0.3 + 0.25 * Math.sin(f * 1.1) : snap(f, 322) }, laughing ? Math.sin(f * 0.55) * 0.07 : 0);
    if (f >= 390) cone(1, ss((f - 392) / 12));
    const b = chairCam(1);
    const c = keys([{ f: 318, p: [1.25, 1.7, 8.0], t: [1.45, 1.55, 3], fov: 44 }, { f: 366, p: [1.35, 1.65, 7.5], t: [1.45, 1.6, 3], fov: 44, lin: 1 }, { f: 396, p: [b.p[0], b.p[1] + 0.35, b.p[2] + 0.9], t: b.t, fov: 48 }, { f: 430, ...b, fov: 48 }, { f: 456, p: [b.p[0] - 0.1, b.p[1], b.p[2] - 0.12], t: b.t, fov: 48, lin: 1 }], f);
    shake(c, f, 322, 0.12); shake(c, f, 427, 0.05);
    const o = {}; if (f >= 322 && f < 350) o.cross = { t: f - 322, x: 800, y: 800 }; if (f >= 424) o.sparkle = { at: V(SET.pos[1][0], SET.pos[1][1] + 1.6, SET.pos[1][2]), t: f - 424 };
    return { cam: creep(c, f, 0.6), light: 'night', lamp: 7, lampPos: f > 390 ? V(1.0, 4.2, 0.4) : V(1.2, 3, 6), grade: f >= 322 && f < 330 ? { tint: 0xff2a20, tintAmt: 0.3 * (1 - (f - 322) / 8) } : {}, overlay: o };
  });
  shot(456, 554, 'more', f => {
    title('q', f); stars(f, i => i < 2 ? 1 : i === 2 ? (f - 492) / 4 : i === 3 ? (f - 521) / 4 : 0);
    if (f >= 480) for (const i of f < 513 ? [0, 1] : [0, 1, 2]) { const u = SET.chairs[i].userData; u.star.visible = false; u.halo.visible = false; } // the camera flies through here
    if (f < 484) clapAt([-1.5, 0.08, 3.0], { expr: f < 468 ? 'grin' : 'shock', pose: f < 468 ? 'hip' : 'up', open: snap(f, 468) }, 0.05 * Math.sin(f * 0.4));
    const a = chairCam(2), b = chairCam(3); cone(f < 513 ? 2 : 3, f < 484 ? 0 : 1);
    const c = f < 478 ? { p: [-1.2, 1.35, 7.5 - (f - 456) * 0.02], t: [-1.45, 1.55, 3], fov: 44, roll: -0.05 }
      : keys([{ f: 478, p: [-1.2, 1.35, 7.1], t: [-1.45, 1.55, 3], fov: 44, roll: -0.05 }, { f: 494, ...a, fov: 57 }, { f: 511, p: [a.p[0], a.p[1], a.p[2] - 0.1], t: a.t, fov: 57, lin: 1 }, { f: 524, ...b, fov: 57 }, { f: 554, p: [b.p[0], b.p[1], b.p[2] - 0.15], t: b.t, fov: 57, lin: 1 }], f);
    shake(c, f, 468, 0.12); shake(c, f, 498, 0.05); shake(c, f, 527, 0.05);
    const o = { speed: (f > 478 && f < 494) || (f > 511 && f < 523) ? 0.45 : 0 }; if (f >= 468 && f < 484) o.cross = { t: f - 468, x: 290, y: 760 };
    if (f >= 495 && f < 515) o.sparkle = { at: V(SET.pos[2][0], SET.pos[2][1] + 1.6, SET.pos[2][2]), t: f - 495 }; if (f >= 524) o.sparkle = { at: V(SET.pos[3][0], SET.pos[3][1] + 1.6, SET.pos[3][2]), t: f - 524 };
    const q = SET.pos[f < 513 ? 2 : 3];
    return { cam: creep(c, f, 0.5), light: 'night', lamp: 6, lampPos: V(q[0] * 0.8, q[1] + 3.2, q[2] + 2.2), grade: f >= 468 && f < 476 ? { tint: 0xff2a20, tintAmt: 0.3 * (1 - (f - 468) / 8) } : {}, overlay: o };
  });
  shot(554, 642, 'think', f => {
    title('q', f); stars(f, i => i < 4 ? 0.75 + 0.25 * Math.sin(f * 0.25 - i) : 0);
    clapAt([0.15, 0.08, 4.6], { expr: 'determined', pose: 'think', gaze: [Math.round(Math.sin(f * 0.09)), -1], blink: blinkAt(f, 2), open: 0.1 }, Math.sin(f * 0.1) * 0.06);
    const c = keys([{ f: 554, p: [1.6, 4.2, 6.6], t: [0.2, 2.6, -4], fov: 50 }, { f: 582, p: [0.4, 3.6, 11.6], t: [0, 3.0, -4], fov: 50 }, { f: 642, p: [0.1, 3.2, 9.6], t: [0, 3.2, -4], fov: 48, lin: 1 }], f);
    return { cam: creep(c, f), light: 'night', overlay: { clues: { t: f - 560, left: 1 - clamp((f - 578) / 62) } }, grade: { vig: 0.42 } };
  });
  shot(642, 716, 'answer', f => {
    const fl = clamp((f - 640) / 12); title(fl < 0.5 ? 'q' : 'film', f); SET.board.rotation.x = fl < 0.5 ? -Math.PI * fl : Math.PI * (1 - fl);
    SET.board.position.y = 10.1 + 0.25 * Math.sin(clamp((f - 652) / 14) * Math.PI) ;
    stars(f, i => (f - 648 - i * 1.5) / 4); SET.rainbow.visible = f >= 646; const n = Math.floor(72 * eo((f - 646) / 26)); for (const m of SET.rainbow.children) m.geometry.setDrawRange((72 - n) * 6, n * 6);
    const c = keys([{ f: 642, p: [0, 6.8, 2.6], t: [0, 10.4, -21], fov: 50 }, { f: 668, p: [0, 7.6, 7.6], t: [0, 10.2, -21], fov: 50 }, { f: 716, p: [0.5, 7.2, 9.0], t: [0, 9.8, -21], fov: 50, lin: 1 }], f);
    return { cam: shake(creep(c, f), f, 651, 0.2, 10), light: 'night', grade: { flash: f >= 650 && f < 656 ? 0.35 * (1 - (f - 650) / 6) : 0 }, overlay: { confetti: f - 650 } };
  });
  shot(716, 824, 'spell', f => {
    title('q', f); stars(f, i => 0.5 + 0.5 * Math.sin(f * 0.12 - i * 0.7)); SET.guess.visible = true; guess(f);
    const ok = f >= 792;
    clapAt([0, 1.5 + (ok ? Math.abs(Math.sin((f - 792) * 0.3)) * 0.12 : 0), 4.62], { expr: f < 752 ? 'normal' : ok ? 'grin' : 'worried', pose: ok ? 'up' : 'hip', gaze: ok ? [0, 0] : [0, 1], blink: blinkAt(f, 3), open: ok ? talk(f) : 0.1 }, Math.sin(f * 0.13) * 0.04);
    const c = keys([{ f: 716, p: [0.7, 2.3, 11.8], t: [0, 2.15, 5], fov: 46 }, { f: 748, p: [0, 2.25, 10.9], t: [0, 2.2, 5], fov: 46 }, { f: 824, p: [-0.3, 2.25, 10.4], t: [0, 2.25, 5], fov: 46, lin: 1 }], f);
    return { cam: shake(creep(c, f), f, 793, 0.06), light: 'night', lamp: 6, lampPos: V(0.5, 4, 8), overlay: ok ? { sparkle: { at: V(0, 1.25, 5.1), t: f - 793 } } : {} };
  });
  shot(824, 942, 'midnight', f => {
    title(f < 885 ? 'q' : 'new', f); const fl = clamp((f - 876) / 18); SET.board.rotation.x = fl < 0.5 ? -Math.PI * fl : Math.PI * (1 - fl);
    moon(Math.max(0, 24 * (1 - eo((f - 824) / 30)))); stars(f, i => f < 878 ? 0 : (f - 880 - i * 2.5) / 5);
    SET.wins.forEach((m, i) => m.color.setHex(f >= 896 + i * 3 ? 0xffd75e : 0x2a2f58));
    clapAt([0.9, 0.08, 5.4], { expr: 'grin', pose: 'up', blink: blinkAt(f, 4), open: talk(f) }, Math.sin(f * 0.18) * 0.06);
    const c = keys([{ f: 824, p: [0, 14.2, -9], t: [0, 24.4, -52], fov: 46 }, { f: 860, p: [0, 14.2, -11], t: [0, 24.4, -52], fov: 42, lin: 1 }, { f: 902, p: [0, 13.0, 27], t: [0, 7.6, -14], fov: 50 }, { f: 942, p: [0.6, 13.8, 30], t: [0, 7.4, -14], fov: 50, lin: 1 }], f);
    return { cam: shake(creep(c, f), f, 854, 0.15), light: 'night', grade: { flash: f < 828 ? 0.5 * (1 - (f - 824) / 4) : 0 }, overlay: { ring: f >= 854 && f < 878 ? f - 854 : null } };
  });
  shot(942, 1129, 'end', f => {
    title('q', f); const e = f - 1000; stars(f, i => e < 0 ? 0.55 + 0.45 * Math.sin(f * 0.2 - i * 0.8) : 0.6 + 0.4 * Math.sin(f * 0.16 - i * 0.62));
    clapAt([e < 0 ? 0 : lerp(0, 0.2, ss(e / 30)), 0.08 + (e > 0 ? Math.abs(Math.sin(f * 0.16)) * 0.08 : 0), 5.0], { expr: f < 960 ? 'determined' : 'grin', pose: e < 4 ? 'point' : 'up', blink: blinkAt(f, 5), open: talk(f) }, Math.sin(f * 0.14) * 0.06);
    const c = keys([{ f: 942, p: [0.5, 1.9, 11.0], t: [0, 1.9, 5], fov: 48 }, { f: 990, p: [0.1, 1.8, 9.9], t: [0, 1.85, 5], fov: 48, lin: 1 }, { f: 1026, p: [0, 5.2, 16.2], t: [0, 5.9, -8], fov: 50 }, { f: 1129, p: [-0.7, 5.8, 17.4], t: [0, 5.8, -8], fov: 50, lin: 1 }], f);
    const ov = { confetti: e >= 0 ? e : null }; if (e >= 0) ov.end = e;
    return { cam: creep(c, f), light: 'night', overlay: ov };
  });

  function frame(f) {
    reset(f);
    const s = SHOTS.find(s => f >= s.f0 && f < s.f1) || SHOTS[SHOTS.length - 1];
    const st = s.fn(f); st.zones = ['set']; st.shadow = 24; st.focus = V(0, 2, st.cam.p[2] < 0 ? -14 : -5);
    st.cam.pos = V(...st.cam.p); st.cam.target = V(...st.cam.t);
    st.overlay = st.overlay || {}; st.overlay.caption = caption(f); st.shot = s.name;
    return st;
  }
  return { N, frame, SHOTS };
}
