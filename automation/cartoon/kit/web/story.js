// CID Moosa reel: shots, cameras, actors, effects, captions. Pure function of the frame.
export function buildStory(A) {
  const { THREE, V, car, jeeps, bikes, cast, CAST, MARBLES, POSTER } = A;
  const N = 1350, SP = 20 / 30;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ss = t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
  const eo = t => 1 - Math.pow(1 - clamp(t), 3);
  const ei = t => Math.pow(clamp(t), 3);
  const eio = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  const backO = t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const lv = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const blinkAt = (f, s) => ((f + Math.floor(s * 37)) % 83) < 3;
  // Catmull-Rom through keyframes, eased over the whole range
  function path(keys, f, ease = eio) {
    const f0 = keys[0].f, f1 = keys[keys.length - 1].f;
    const tt = f0 + ease((f - f0) / (f1 - f0)) * (f1 - f0);
    let i = 0; while (i < keys.length - 2 && tt > keys[i + 1].f) i++;
    const a = keys[Math.max(0, i - 1)], b = keys[i], c = keys[i + 1], d = keys[Math.min(keys.length - 1, i + 2)];
    const t = clamp((tt - b.f) / (c.f - b.f));
    const cr = (p0, p1, p2, p3) => { const t2 = t * t, t3 = t2 * t; return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); };
    const out = {};
    for (const k of ['p', 't']) out[k] = [0, 1, 2].map(j => cr(a[k][j], b[k][j], c[k][j], d[k][j]));
    out.fov = lerp(b.fov ?? 50, c.fov ?? 50, t); out.roll = lerp(b.roll || 0, c.roll || 0, t);
    return out;
  }
  const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

  // ---------- per-frame actor helpers ----------
  let reqs = [];
  function card(c, pos, forward, opts, extra = {}) { reqs.push({ c, pos, forward, opts, extra }); }
  function vehicle(v, x, z, o = {}) {
    v.visible = true;
    const yaw = o.yaw || 0;
    v.position.set(x, o.y || 0, z); v.rotation.set(o.pitch || 0, yaw, o.roll || 0, 'YXZ');
    const dist = o.dist ?? -z;
    for (const w of v.userData.wheels) w.rotation.x = -dist / w.children[0].geometry.parameters.radiusTop;
    const b = v.userData.body; b.position.y = o.bob || 0; b.rotation.set(o.bodyPitch || 0, 0, o.bodyRoll || 0);
    const bl = v.userData.blob; bl.visible = !o.noBlob; bl.position.set(x, (o.y || 0) + 0.04, z); bl.rotation.order = 'YXZ'; bl.rotation.set(-Math.PI / 2, yaw, 0);
    v.updateMatrixWorld(true);
  }
  function world(v, local) { return v.localToWorld(local.clone()); }
  function fwd(v, back = false) { const d = V(0, 0, -1).applyQuaternion(v.quaternion); d.y = 0; d.normalize(); return back ? d.negate() : d; }
  const cz = (f, f0, z0) => z0 - (f - f0) * SP;
  function beacons(v, f, ph = 0) {
    const on = Math.floor((f + ph) / 4) % 2 === 0;
    const [r, b] = v.userData.beacons; r.material.color.setHex(on ? 0xff2a2a : 0x5a1010); b.material.color.setHex(on ? 0x14204a : 0x3a7aff);
  }
  function placeCar(f, x, z, o = {}) {
    const bump = Math.sin(f * 1.1) * 0.012 + Math.sin(f * 2.7 + 1) * 0.006;
    vehicle(car, x, z, { ...o, bob: bump, bodyPitch: (o.bodyPitch || 0) + Math.sin(f * 0.9) * 0.004 });
    for (let i = 0; i < 4; i++) { const m = car.userData.buttons[i].material[1]; m.emissiveIntensity = 0; car.userData.buttons[i].scale.setScalar(1); }
  }
  function crew(f, o = {}) {
    // driver + dog + thorappan (seated unless o.stand)
    const s = car.userData.seats, F = fwd(car);
    const bob = Math.sin(f * 1.1) * 0.012;
    if (!o.noMoosa) card(cast.moosa, world(car, s.driver).add(V(0, bob + Math.sin(f * 0.35) * 0.01, 0)), F, { ...CAST.moosa, expr: o.mExpr || 'grin', pose: 'wheel', wheel: true, blink: blinkAt(f, 1) });
    if (!o.noDog) card(cast.dog, world(car, s.dog).add(V(0, bob + Math.abs(Math.sin(f * 0.25)) * 0.03, 0)), F, { expr: o.dExpr || 'happy', blink: blinkAt(f, 2), t: Math.floor(f / 2) });
    if (o.stand) {
      const sc = o.standScale ?? 1;
      card(cast.thor, world(car, s.stand).add(V(0, bob, 0)), fwd(car, true), { ...CAST.thorappan, full: true, expr: o.tExpr || 'grin', pose: o.tPose || 'ready', prop: o.prop, blink: blinkAt(f, 3) }, { scale: sc });
    } else if (!o.noThor) {
      card(cast.thorSeat, world(car, s.rear).add(V(0, bob + Math.sin(f * 0.4 + 2) * 0.012, 0)), F, { ...CAST.thorappan, expr: o.tExpr || 'grin', pose: o.tPose || 'rest', blink: blinkAt(f, 3) });
    }
  }
  function jeep(i, f, x, z, o = {}) {
    const j = jeeps[i];
    vehicle(j, x, z, { ...o, bob: Math.sin(f * 1.3 + i) * 0.015, bodyRoll: o.bodyRoll || Math.sin(f * 0.7 + i) * 0.01 });
    beacons(j, f, i * 2);
    j.userData.splat.visible = !!o.splat; if (o.splat) j.userData.splat.scale.setScalar(o.splat);
    if (!o.noDriver) card(j.userData.card, world(j, j.userData.seats.driver).add(V(0, Math.sin(f * 1.3 + i) * 0.015, 0)), fwd(j), { ...CAST.cop, expr: o.expr || 'angry', pose: o.pose || 'wheel', wheel: true, blink: blinkAt(f, 5 + i) }, { lean: o.lean });
  }
  function bike(i, f, x, z, o = {}) {
    const b = bikes[i];
    vehicle(b, x, z, { ...o, bob: Math.sin(f * 1.6 + i) * 0.012 });
    if (o.rider !== false) {
      const rp = o.riderPos || world(b, b.userData.seats.rider);
      card(b.userData.card, rp, o.riderFwd || fwd(b), { ...CAST.rider, full: true, legs: o.legs || 'ride', expr: o.expr || 'angry', pose: o.pose || 'wheel', blink: blinkAt(f, 9 + i) }, { roll: o.riderRoll || 0 });
    }
  }
  // pursuer pack relative to car: list of [type, idx, dx, dz]
  function pack(f, carX, carZ, list, o = {}) {
    for (const [type, i, dx, dz, extra] of list) {
      const wob = Math.sin(f * 0.07 + i * 1.7) * 0.5;
      if (type === 'j') jeep(i, f, carX + dx + wob, carZ + dz, extra || {});
      else bike(i, f, carX + dx + wob * 0.7, carZ + dz, extra || {});
    }
  }
  function resetAll() {
    reqs = [];
    car.visible = false; car.userData.blob.visible = false;
    for (const v of [...jeeps, ...bikes]) { v.visible = false; v.userData.blob.visible = false; }
    for (const c of [...A.cans, ...A.barricades, ...A.cones]) c.visible = false;
    for (const k in cast) cast[k].mesh.visible = false;
    for (const v of [...jeeps, ...bikes]) v.userData.card.mesh.visible = false;
    A.oil.visible = false; A.egg.visible = false; A.plate.visible = false;
    MARBLES.count = 0;
    A.smoke.reset(); A.chilli.reset(); A.dust.reset();
  }
  function resolveCards(camPos) {
    for (const r of reqs) {
      const toCam = camPos.clone().sub(r.pos); toCam.y = 0; const d = toCam.length() || 1;
      const view = toCam.dot(r.forward) / d > -0.15 ? 'front' : 'back';
      const o = { ...r.opts, view };
      const key = JSON.stringify(o);
      r.c.set(key, o);
      const m = r.c.mesh; m.visible = true; m.position.copy(r.pos);
      if (r.extra.lean) m.position.addScaledVector(r.forward, r.extra.lean);
      r.c.roll = r.extra.roll || 0; const s = r.extra.scale ?? 1; m.scale.set(s, s, s);
    }
  }
  function poster(f) {
    const pc = POSTER.canvas, g = pc.getContext('2d');
    if (!POSTER.drawn) {
      POSTER.drawn = true;
      g.fillStyle = '#efe0b8'; g.fillRect(0, 0, 600, 800);
      g.fillStyle = 'rgba(150,110,60,0.25)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(Math.random() * 600, Math.random() * 800, 10 + Math.random() * 40, 0, 7); g.fill(); }
      g.strokeStyle = '#2e1630'; g.lineWidth = 10; g.strokeRect(18, 18, 564, 764);
      g.fillStyle = '#b8262e'; g.font = '150px "Luckiest Guy"'; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText('WANTED', 300, 175);
      g.fillStyle = '#fff6dc'; g.fillRect(90, 205, 420, 380); g.strokeStyle = '#2e1630'; g.lineWidth = 8; g.strokeRect(90, 205, 420, 380);
      g.save(); g.beginPath(); g.rect(94, 209, 412, 372); g.clip(); g.translate(300 - 200 * 1.12, 205 + 30); g.scale(1.12, 1.12); A.drawPerson(g, { ...CAST.moosa, expr: 'smile', pose: 'rest', view: 'front' }); g.restore();
      g.fillStyle = '#2e1630'; g.font = '62px "Luckiest Guy"'; g.fillText('THE DETECTIVE', 300, 662);
      g.font = '800 46px "Baloo Chettan 2"'; g.fillText('REWARD ₹10,00,000', 300, 735);
      POSTER.tex.needsUpdate = true;
    }
    // flap after the car passes
    const p = POSTER.mesh.geometry.attributes.position, b = POSTER.base;
    const t = Math.max(0, (f - 63) / 30), amp = t > 0 ? 0.22 * Math.exp(-t * 1.6) : 0;
    for (let i = 0; i < p.count; i++) {
      const x = b[i * 3], y = b[i * 3 + 1];
      const w = (y + 0.8) / 1.6 * ((x + 0.6) / 1.2); // bottom-right corner loose
      const k = (1 - (y + 0.8) / 1.6) * (0.4 + (x + 0.6) / 1.2);
      p.setZ(i, amp * k * Math.sin(t * 22 - x * 3 - y * 2) + amp * 0.4 * k);
    }
    p.needsUpdate = true; POSTER.mesh.geometry.computeVertexNormals();
  }

  // ---------- captions ----------
  const w = '#ffffff', y = '#ffd23f';
  const CAPS = [
    [0, 96, [["KERALA'S MOST", w, 100, 0], ['WANTED MAN…', y, 124, 0], ['…IS A DETECTIVE.', w, 92, 44]]],
    [96, 150, [['TRIVANDRUM', y, 120, 0], ['TO KASARAGOD.', w, 104, 6]]],
    [150, 222, [['EVERY POLICE JEEP', w, 92, 0], ['IN KERALA', w, 92, 4], ['BEHIND HIM.', y, 122, 9]]],
    [222, 288, [['LUCKILY, HIS CAR', w, 92, 0], ['CAME LOADED.', y, 124, 6]]],
    [288, 372, [['GOLI', y, 180, 0], ['100 MARBLES', w, 100, 6], ['ON THE ROAD', w, 84, 10]]],
    [372, 444, [['OIL SLICK', y, 156, 0], ['SPIN OUT!', w, 116, 20]]],
    [444, 516, [['SMOKE SCREEN', y, 134, 0], ['DRIVING BLIND', w, 100, 44]]],
    [516, 594, [['CHILLI POWDER', y, 128, 0], ['MAKES THEM SNEEZE', w, 80, 32]]],
    [594, 660, [['POLICE ON', w, 108, 0], ['YOUR BUMPER?', y, 126, 4]]],
    [660, 726, [['THORAPPAN', y, 150, 0], ['MODE', y, 150, 3], ['STAND UP. AIM. THROW.', w, 74, 30]]],
    [726, 786, [['EGGS', y, 170, 0], ['BLIND THE DRIVER', w, 92, 20]]],
    [786, 846, [['STEEL PLATES', y, 136, 0], ['KNOCK BIKES DOWN', w, 88, 22]]],
    [846, 948, [['THE FURTHER YOU GO,', w, 84, 0], ['THE HOTTER', y, 122, 8], ['IT GETS.', y, 122, 12]]],
    [948, 1068, [['61 REAL PLACES', y, 130, 0], ['ALL 14 DISTRICTS', w, 90, 10]]],
    [1068, 1140, [['DAY. NIGHT.', w, 116, 0], ['MONSOON.', y, 138, 16]]],
    [1140, 1180, [['GRAB FUEL', y, 140, 0]]],
    [1180, 1230, [['EARN CASE POINTS.', w, 86, 0], ['UPGRADE.', y, 140, 6]]],
    [1230, 1290, [['CAN YOU REACH', w, 104, 0], ['KASARAGOD?', y, 140, 6]]],
  ];
  function caption(f) {
    for (const [a, b, lines] of CAPS) if (f >= a && f < b) return { lines, t: f - a, start: a };
    return null;
  }

  // ---------- shots ----------
  const SHOTS = [];
  const shot = (f0, f1, name, fn) => SHOTS.push({ f0, f1, name, fn });

  // S1+S2: hook poster -> whip -> crane over the pack -> front wide under the KOLLAM arch
  const zS1 = (f) => -23.3 - (f - 62) * SP;
  const carX12 = (f) => -2.0 + Math.sin(f * 0.035) * 0.5 + (f > 120 ? 1.2 * ss((f - 120) / 60) : 0);
  const PACK12 = (f) => { const sp = ss((f - 105) / 45); return [['j', 0, 0.2, 9], ['j', 1, lerp(-0.2, 3.0, sp), 15], ['j', 2, lerp(0.4, 0.9, sp), 22], ['b', 0, lerp(1.0, 2.6, sp), 5.5], ['b', 1, -1.0, 12]]; };
  const z100 = -23.3 - (100 - 62) * SP;
  shot(0, 222, 'hook', (f) => {
    const z = zS1(f), x = carX12(f);
    placeCar(f, x, z); crew(f, { mExpr: 'grin' });
    pack(f, x, z, PACK12(f).map(p => [...p.slice(0, 4), { expr: 'angry' }]));
    poster(f);
    let cam;
    const P0 = [1.0, 0.85, -23.3], T0 = [-8.68, 1.75, -23.3];
    if (f < 64) {
      const t = f / 64; cam = { p: lv(P0, [0.6, 0.9, -23.3], t), t: [T0[0], 2.05, T0[2]], fov: 19.5 - t * 1.5 };
    } else if (f < 100) {
      const t = eio((f - 64) / 36);
      const look = lv([T0[0], 2.05, T0[2]], [x - 1, 1.4, z + 2], t);
      cam = { p: lv([0.6, 0.9, -23.3], [1.0, 1.9, -22.5], t), t: look, fov: lerp(18, 46, t) };
    } else {
      const k = path([
        { f: 100, p: [1.0, 1.9, -22.5 - z100], t: [-1, 1.4, 2], fov: 46 },
        { f: 150, p: [1.2, 9.5, 3.0], t: [0, 0.6, 9], fov: 48 },
        { f: 190, p: [0.8, 8.4, -14], t: [0.3, 1.0, 8], fov: 47 },
        { f: 222, p: [0.8, 3.4, -16], t: [0.6, 5.6, 7], fov: 46 },
      ], f, t => t);
      cam = { p: add3(k.p, [0, 0, z]), t: add3(k.t, [x, 0, z]), fov: k.fov };
    }
    // siren wash on the poster
    const ph = Math.floor(f / 6) % 2;
    const grade = f < 60 ? { tint: ph ? 0xff2030 : 0x2050ff, tintAmt: 0.13 + 0.05 * Math.sin(f * 0.5) } : {};
    let speed = 0; if (f >= 60 && f < 100) speed = 0.6 * Math.sin(Math.PI * (f - 60) / 40); else if (f >= 100) speed = 0.45;
    return { cam, zones: ['town'], light: 'day', grade, overlay: { speed }, shadow: f < 64 ? 8 : 28, focus: f < 64 ? V(-8, 0, -23) : null };
  });

  // S3: dashboard insert
  shot(222, 288, 'dash', (f) => {
    const z = cz(f, 222, -130.0), x = -0.8 + Math.sin(f * 0.05) * 0.3;
    placeCar(f, x, z); crew(f, { mExpr: 'determined' });
    const labels = [];
    const names = ['GOLI', 'OIL', 'SMOKE', 'CHILLI'];
    for (let i = 0; i < 4; i++) {
      const t0 = 234 + i * 11, lt = f - t0;
      const b = car.userData.buttons[i];
      if (lt >= 0) { b.material[1].emissiveIntensity = 0.85 + 0.15 * Math.sin(f * 0.8 + i); b.scale.setScalar(1 + 0.35 * Math.max(0, 1 - lt / 6) * Math.sin(lt * 1.2)); }
    }
    car.updateMatrixWorld(true);
    for (let i = 0; i < 4; i++) { const lt = f - (234 + i * 11); if (lt >= 0) labels.push({ at: car.localToWorld(car.userData.buttons[i].position.clone().add(V(0, 0.15, 0.06))), text: names[i], t: lt, i }); }
    const L = (p) => car.localToWorld(V(...p)).toArray();
    const k = path([{ f: 222, p: [0.04, 2.0, 0.5], t: [0, 1.0, -0.42], fov: 58 }, { f: 288, p: [-0.03, 1.9, 0.4], t: [0, 1.02, -0.42], fov: 56 }], f, t => t);
    return { cam: { p: L(k.p), t: L(k.t), fov: k.fov }, zones: ['town'], light: 'day', overlay: { speed: 0.3, buttons: labels } };
  });

  // S4: goli marbles (camera above-front of car looking back)
  shot(288, 372, 'goli', (f) => {
    const z = cz(f, 288, -1500), x = -1.0;
    placeCar(f, x, z); crew(f, { tExpr: 'cheer', tPose: 'cheer' });
    // marbles
    const n = 120; let k = 0; const m4 = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const tr = 298 + i * 0.22; if (f < tr) continue;
      const t = (f - tr) / 30;
      const z0 = cz(tr, 288, -1500) + 2.35, x0 = x + (hash(i) - 0.5) * 0.9;
      const vz0 = -20 + 5 + hash(i + 5) * 5, vx = (hash(i + 9) - 0.5) * 8.5;
      const kk = 2.6;
      const px = x0 + vx * (1 - Math.exp(-2 * t)) / 2, pz = z0 + vz0 * (1 - Math.exp(-kk * t)) / kk;
      const py = 0.075 + 0.85 * Math.exp(-4 * t) * Math.abs(Math.cos(t * 11 + hash(i + 3) * 2));
      m4.makeTranslation(px, py, pz); MARBLES.setMatrixAt(k++, m4);
    }
    MARBLES.count = k; MARBLES.instanceMatrix.needsUpdate = true;
    // pursuers hit the marbles
    const crashB = (i, dx, dz, fc, side) => {
      if (f < fc) { bike(i, f, x + dx, z + dz, {}); return; }
      const t = (f - fc) / 30; const zc0 = cz(fc, 288, -1500) + dz;
      const bz = zc0 - 20 * (1 - Math.exp(-3 * t)) / 3, bx = x + dx + side * 2.5 * eo(t / 0.8);
      const roll = side * 1.45 * eo(t / 0.35);
      const rp = V(bx + side * 1.2 * eo(t / 0.6), 1.0 + 2.2 * Math.sin(Math.PI * clamp(t / 0.9)), bz + 2.5 * t);
      bike(i, f, bx, bz, { roll, dist: -bz, riderPos: rp, riderRoll: side * t * 9, pose: 'flail', legs: 'flail', expr: 'dizzy' });
      if (t < 0.5) for (let q = 0; q < 3; q++) A.dust.put(V(bx + (hash(q + f) - 0.5), 0.4, bz + q * 0.6), 0.9 + t * 2, q);
    };
    crashB(0, 1.4, 9, 326, 1); crashB(1, -1.6, 11.5, 331, -1);
    // jeep slides
    const fcj = 338; const dzj = 16;
    if (f < fcj) jeep(0, f, x + 0.3, z + dzj, {});
    else { const t = (f - fcj) / 30; const zj = cz(fcj, 288, -1500) + dzj - 20 * (1 - Math.exp(-2 * t)) / 2; jeep(0, f, x + 0.3 + 3.5 * eo(t), zj, { yaw: 0.9 * Math.sin(t * 5) * Math.exp(-t), expr: 'shock', dist: -zj }); }
    jeep(1, f, x + 3.2, z + 24, {});
    const L = (p) => [p[0] + x, p[1], p[2] + z];
    const k2 = path([{ f: 288, p: [0.9, 3.3, -3.6], t: [0.2, 0.7, 9], fov: 52 }, { f: 372, p: [0.5, 3.0, -2.8], t: [0, 0.7, 10], fov: 50 }], f, t => t);
    return { cam: { p: L(k2.p), t: L(k2.t), fov: k2.fov }, zones: ['paddy'], light: 'day', overlay: { speed: 0.4 } };
  });

  // S5: oil slick spin-out (roadside camera)
  shot(372, 444, 'oil', (f) => {
    const z = cz(f, 372, -1700), x = -1.0;
    placeCar(f, x, z); crew(f);
    const zo = cz(380, 372, -1700) + 2.0, xo = x;
    if (f >= 380) { A.oil.visible = true; A.oil.position.set(xo, 0.035, zo); const s = 3.4 * eo((f - 380) / 10); A.oil.scale.set(s, s * 1.4, 1); }
    const fc = 392;
    if (f < fc) jeep(0, f, -1.2, z + 10, {});
    else {
      const t = (f - fc) / 30; const zj = zo - 20 * (1 - Math.exp(-2.2 * t)) / 2.2, xj = -1.2 + 8.0 * eo(t / 1.2);
      jeep(0, f, xj, zj, { yaw: -Math.PI * 3 * eo(t / 1.15), expr: 'dizzy', bodyRoll: 0.08 * Math.sin(t * 20) * Math.exp(-t), dist: -zj, y: xj > 6.9 ? -0.05 : 0 });
      if (xj > 5.5 && t < 1.6) for (let q = 0; q < 4; q++) A.dust.put(V(xj + (hash(q) - 0.5) * 2, 0.5 + q * 0.2, zj + (hash(q + 3) - 0.5) * 2), 1.2 + t * 1.5, q + t);
    }
    bike(0, f, -2.6, z + 15, {});
    const camP = [-8.6, 3.3, zo - 11];
    const jp = jeeps[0].position;
    const tg = f < 392 ? lv([0.2, 0.9, zo + 2], [-0.6, 0.9, zo], ss((f - 372) / 20)) : lv([-0.6, 0.9, zo], [jp.x * 0.8, 0.9, jp.z], ss((f - 392) / 10));
    const shake = f >= 392 && f < 400 ? 0.05 * Math.sin(f * 3) : 0;
    return { cam: { p: [camP[0], camP[1] + shake, camP[2] - (f - 372) * 0.06], t: tg, fov: 46 }, zones: ['paddy'], light: 'day', overlay: { speed: 0.2 } };
  });

  // S6: smoke screen (camera on rear deck looking back)
  shot(444, 516, 'smoke', (f) => {
    const z = cz(f, 444, -1850), x = -0.6 + Math.sin(f * 0.04) * 0.3;
    placeCar(f, x, z); crew(f, { noThor: true });
    for (let e = 0; e < 30; e++) {
      const te = 448 + e * 1.0; if (f < te) continue;
      const age = (f - te) / 30; if (age > 2.6) continue;
      const pz = cz(te, 444, -1850) + 2.6 - 3 * (1 - Math.exp(-age)) , px = x + (hash(e) - 0.5) * 1.6 + (hash(e + 1) - 0.5) * age * 2;
      A.smoke.put(V(px, 0.7 + age * 0.9 + hash(e + 2) * 0.5, pz), 1.0 + 3.6 * eo(age / 1.4), e);
    }
    const emerge = 492;
    if (f < emerge) jeep(0, f, x + 0.2, z + 13, { expr: 'worried' });
    else { const t = (f - emerge) / 30; const xj = x + 0.2 + 2.4 * Math.sin(t * 9) * (1 - ss(t / 0.5) * 0) - 6.5 * ei(clamp((t - 0.35) / 0.45)); const yaw = -0.5 * Math.cos(t * 9) - 0.6 * ei(clamp((t - 0.35) / 0.45)); jeep(0, f, xj, z + 13 + t * t * 18, { yaw, expr: 'shock', pose: 'shield', bodyRoll: 0.06 * Math.sin(t * 18) }); }
    jeep(1, f, x - 2.2, z + 26, {});
    const L = (p) => [p[0] + x, p[1], p[2] + z];
    return { cam: { p: L([1.0, 2.15, 2.0]), t: L([-0.2, 1.1, 14]), fov: 50 }, zones: ['paddy'], light: 'day', overlay: { speed: 0.35 } };
  });

  // S7: chilli powder, cop sneezes
  shot(516, 594, 'chilli', (f) => {
    const z = cz(f, 516, -2000), x = -0.8;
    placeCar(f, x, z); crew(f, { noThor: true });
    for (let e = 0; e < 18; e++) {
      const te = 519 + e * 1.0; if (f < te) continue; const age = (f - te) / 30; if (age > 2.2) continue;
      const pz = cz(te, 516, -2000) + 2.6 - 2 * (1 - Math.exp(-age)), px = x + (hash(e + 40) - 0.5) * 1.8;
      A.chilli.put(V(px, 0.9 + age * 0.6 + hash(e + 41) * 0.6, pz), 0.9 + 2.4 * eo(age / 1.2), e);
    }
    // powder lingering around the jeep cabin
    const jz = z + 7.5, jx = x + 0.35 + (f > 560 ? 0.6 * Math.sin((f - 560) * 0.25) : 0);
    if (f > 545) for (let q = 0; q < 5; q++) { const a = f * 0.05 + q * 1.3; A.chilli.put(V(jx + Math.cos(a) * 0.9, 1.7 + Math.sin(a * 1.3) * 0.25, jz - 0.6 + Math.sin(a) * 0.5), 0.35, a); }
    let expr = 'angry', lean = 0;
    if (f >= 548 && f < 560) expr = 'sneezePre';
    else if (f >= 560 && f < 572) { expr = 'sneeze'; lean = -0.12 * Math.exp(-(f - 560) / 4); }
    else if (f >= 572 && f < 580) expr = 'sneezePre';
    else if (f >= 580 && f < 590) { expr = 'sneeze'; lean = -0.12 * Math.exp(-(f - 580) / 4); }
    else if (f >= 590) expr = 'worried';
    const yaw = f > 560 ? 0.22 * Math.sin((f - 560) * 0.25) : 0;
    jeep(0, f, jx, jz, { expr, yaw, lean });
    const head = world(jeeps[0], jeeps[0].userData.seats.driver).add(V(0, 0.78, 0));
    const L = (p) => [p[0] + x, p[1], p[2] + z];
    const camP = L([0.55, 1.95, 3.6]);
    const tg = lv(L([0.35, 1.6, 7.0]), head.toArray(), 0.5);
    let burst = null;
    if ((f >= 560 && f < 576) || (f >= 580 && f < 594)) {
      const lt = f >= 580 ? f - 580 : f - 560;
      burst = { text: 'ACHOO!', t: lt, at: head.clone().add(V(-0.9, 0.5, -0.2)) };
    }
    const shake = (f >= 560 && f < 566) || (f >= 580 && f < 586) ? 0.03 : 0;
    return { cam: { p: [camP[0] + shake * Math.sin(f * 4), camP[1], camP[2]], t: tg, fov: 36 }, zones: ['paddy'], light: 'day', overlay: { speed: 0.25, burst } };
  });

  // S8: police on the bumper
  shot(594, 660, 'bumper', (f) => {
    const z = cz(f, 594, -2150), x = -0.8 + Math.sin(f * 0.06) * 0.2;
    placeCar(f, x, z); crew(f, { mExpr: 'worried' });
    const dz = lerp(9.0, 5.8, eo((f - 594) / 50));
    jeep(1, f, x + 0.25 + Math.sin(f * 0.11) * 0.25, z + dz, { expr: 'angry' });
    jeep(2, f, x - 2.6, z + dz + 6, {});
    bike(0, f, x + 2.4, z + dz + 3.5, {});
    const L = (p) => [p[0] + x, p[1], p[2] + z];
    const sh = 0.02 * Math.sin(f * 2.3);
    const ph = Math.floor(f / 5) % 2;
    return { cam: { p: L([1.35, 1.25 + sh, 2.5]), t: L([0.1, 1.25, dz + 0.5]), fov: 50, roll: 0.04 * Math.sin(f * 0.1) }, zones: ['paddy'], light: 'day', grade: { tint: ph ? 0xff2030 : 0x2050ff, tintAmt: 0.08 }, overlay: { speed: 0.4 } };
  });

  // S9-S11: Thorappan mode (orbit to rear-facing view, egg, plate)
  shot(660, 846, 'thorappan', (f) => {
    const z = cz(f, 660, -2300), x = -0.6 + Math.sin(f * 0.03) * 0.2;
    placeCar(f, x, z);
    // stand-up
    const stand = f >= 690;
    let tPose = 'ready', prop = 'egg';
    if (f >= 732 && f < 742) { tPose = 'throw'; prop = null; }
    else if (f >= 742 && f < 786) { tPose = 'cheer'; prop = null; }
    else if (f >= 786 && f < 796) { tPose = 'ready'; prop = 'plate'; }
    else if (f >= 796 && f < 806) { tPose = 'throw'; prop = null; }
    else if (f >= 806) { tPose = 'cheer'; prop = null; }
    const standScale = stand ? backO((f - 690) / 8) : 1;
    crew(f, { stand, tPose, prop, standScale, tExpr: f < 690 ? 'grin' : 'grin' });
    // jeep (egg target)
    let jdz = 9.5, jx = x + 0.4, jo = { expr: 'angry' };
    if (f >= 748) { const t = (f - 748) / 30; jdz = 9.5 + 14 * ei(t / 1.2); jx = x + 0.4 + 1.6 * Math.sin(t * 8) * Math.exp(-t * 0.5); jo = { expr: 'shock', pose: 'shield', splat: Math.min(1, (f - 748) / 3 + 0.4), yaw: 0.35 * Math.cos(t * 8) }; }
    jeep(0, f, jx, z + jdz, jo);
    // bike (plate target)
    const bdx = -1.5, bdz0 = 8.0;
    if (f < 810) bike(0, f, x + bdx, z + bdz0, { expr: 'angry' });
    else {
      const t = (f - 810) / 30; const bz = cz(810, 660, -2300) + bdz0 - 20 * (1 - Math.exp(-3 * t)) / 3;
      const rp = V(x + bdx - 0.8 * t, 1.0 + 2.6 * Math.sin(Math.PI * clamp(t / 1.0)), cz(810, 660, -2300) + bdz0 - 8 * t);
      bike(0, f, x + bdx - 1.5 * eo(t), bz, { roll: -1.4 * eo(t / 0.4), dist: -bz, riderPos: rp, riderRoll: -t * 10, pose: 'flail', legs: 'flail', expr: 'dizzy' });
    }
    bike(1, f, x + 2.2, z + 13, {});
    // egg flight
    const thorHand = world(car, car.userData.seats.stand).add(V(0.35, 1.75, 0));
    const jt = jeeps[0];
    if (f >= 734 && f < 748) {
      const u = (f - 734) / 14; const tgt = world(jt, V(0.15, 1.55, -0.95));
      const p = thorHand.clone().lerp(tgt, u); p.y += Math.sin(Math.PI * u) * 1.1;
      A.egg.visible = true; A.egg.position.copy(p); A.egg.rotation.set(f * 0.7, f * 0.4, 0);
    }
    if (f >= 798 && f < 810) {
      const u = (f - 798) / 12; const tgt = world(bikes[0], V(0, 1.4, 0.2));
      const p = thorHand.clone().lerp(tgt, u); p.y += Math.sin(Math.PI * u) * 0.8;
      A.plate.visible = true; A.plate.position.copy(p); A.plate.rotation.set(0.3, f * 1.3, 0.2);
    }
    // camera orbit
    const L = (p) => [p[0] + x, p[1], p[2] + z];
    let cam;
    if (f < 668) cam = { p: L([0.2, 3.0, 6.0]), t: L([0, 1.1, -6]), fov: 48 };
    else if (f < 704) {
      const u = eio((f - 668) / 36), th = u * Math.PI;
      const r = lerp(6.0, 3.0, u);
      cam = { p: L([Math.sin(th) * r * 0.9 + 0.2, lerp(3.0, 2.75, u) + Math.sin(th) * 0.5, Math.cos(th) * r]), t: L(lv([0, 1.1, -6], [0, 1.5, 9.5], ss((f - 672) / 30))), fov: 48, roll: Math.sin(th) * 0.06 };
    } else if (f < 786) {
      const u = ss((f - 704) / 80);
      cam = { p: L([lerp(0.2, 0.5, u), 2.75, lerp(-3.0, -2.7, u)]), t: L([lerp(0, 0.3, u), 1.5, 9.5]), fov: lerp(48, 44, u) };
    } else {
      const u = ss((f - 786) / 14);
      cam = { p: L([lerp(0.5, -0.4, u), 2.75, -2.7]), t: L([lerp(0.3, -1.2, u), 1.4, lerp(9.5, 8.5, u)]), fov: 44 };
    }
    const shk = (f >= 748 && f < 754) || (f >= 810 && f < 816) ? 0.05 * Math.sin(f * 5) : 0; cam.p[1] += shk;
    // overlay: reticle, bursts
    const ov = { speed: 0.35 };
    if (f >= 706 && f < 748) ov.reticle = { at: world(jt, V(0.1, 1.5, -0.9)), t: f - 706 };
    if (f >= 786 && f < 810) ov.reticle = { at: world(bikes[0], V(0, 1.3, 0.2)), t: f - 786 };
    if (f >= 748 && f < 766) ov.burst = { text: 'SPLAT!', t: f - 748, at: world(jt, V(-0.6, 2.4, -1)), col: '#fffbe8' };
    if (f >= 810 && f < 830) ov.burst = { text: 'DHISHOOM!', t: f - 810, at: world(bikes[0], V(0.8, 2.2, 0)) };
    return { cam, zones: ['paddy'], light: 'day', overlay: ov, grade: f >= 676 && f < 704 ? { sat: 1.05 } : {} };
  });

  // S12: heat rises, armoured jeeps, roadblock (golden)
  const RB = -3153;
  shot(846, 948, 'heat', (f) => {
    const z = cz(f, 846, -3100);
    const x = lerp(-2.0, 0.0, ss((f - 880) / 35)) + (f > 930 ? -1.4 * ss((f - 930) / 18) : 0);
    placeCar(f, x, z, { yaw: f > 880 && f < 915 ? -0.08 * Math.sin(Math.PI * (f - 880) / 35) : 0 }); crew(f, { mExpr: 'determined', dExpr: 'bark' });
    // roadblock
    const bars = [[-2.45, 0], [2.45, 0], [-5.1, 0.6], [5.1, -0.6]];
    bars.forEach(([bx, ry], i) => { const b = A.barricades[i]; b.visible = true; b.position.set(bx, 0, RB); b.rotation.set(0, ry, 0); });
    // jeep 0 smashes the left barricade at f936
    if (f >= 936) { const t = (f - 936) / 30; const b = A.barricades[0]; b.position.set(-2.45 - 3 * t, 2.5 * Math.sin(Math.PI * clamp(t / 0.8)) , RB - 9 * t); b.rotation.set(t * 7, t * 3, t * 2); }
    A.cones.forEach((c, i) => { c.visible = true; c.position.set(-6 + i * 1.7, 0, RB + 4 + (i % 2) * 1.5); });
    // parked jeep at roadside
    jeep(3, f, 6.4, RB - 2, { yaw: 0.5, expr: 'angry', dist: 0 });
    // pursuers; armoured join as heat rises
    const ar1 = lerp(46, 11, eo((f - 878) / 28)), ar2 = lerp(52, 17, eo((f - 902) / 28));
    const list = [['j', 0, -0.8 - x * 0.6, 7.5], ['b', 0, 0.3 - x, 5], ['b', 1, -2.2, 9.5], ['j', 4, 2.0, ar1, { expr: 'angry' }], ['j', 5, -1.8, ar2, { expr: 'angry' }]];
    pack(f, x, z, list);
    const k = path([{ f: 846, p: [6.0, 10.5, RB - 26], t: [0.5, 0, RB + 18], fov: 46 }, { f: 948, p: [4.0, 6.8, RB - 16], t: [0, 0.8, RB + 4], fov: 46 }], f);
    const fl = f < 852 ? 1 - (f - 846) / 6 : 0;
    const lvl = f < 862 ? 1 : Math.min(5, 1 + Math.floor((f - 862) / 15));
    return { cam: k, zones: ['heat'], light: 'golden', grade: { flash: fl }, overlay: { speed: 0.25, heat: { level: lvl, t: f - 862 - (lvl - 1) * 15, total: f - 846 } }, focus: V(0, 0, RB + 6) };
  });

  // S13: Kuttanad backwaters
  shot(948, 1014, 'kuttanad', (f) => {
    const z = cz(f, 948, -4518), x = -1.6;
    placeCar(f, x, z); crew(f);
    pack(f, x, z, [['j', 0, 0.4, 8], ['b', 0, 2.2, 12], ['j', 1, 2.5, 17]]);
    A.HOUSEBOAT.position.set(-15.5, -0.72, -4566 + (f - 948) * 0.06); A.HOUSEBOAT.rotation.y = 0.05;
    const cam = { p: [-25, 4.4, -4578 + (f - 948) * 0.04], t: lv([-1, 1.6, -4530], [-2, 1.6, -4558], ss((f - 948) / 66)), fov: 40 };
    const fl = f < 954 ? 1 - (f - 948) / 6 : 0;
    return { cam, zones: ['kuttanad'], light: 'day', grade: { flash: fl * 0.8 }, overlay: { speed: 0.15 }, focus: V(-6, 0, -4560) };
  });
  // S14: Munnar tea hills
  shot(1014, 1068, 'munnar', (f) => {
    const z = cz(f, 1014, -6018), x = -1.4;
    placeCar(f, x, z); crew(f);
    pack(f, x, z, [['j', 0, 0.5, 8], ['j', 1, 2.6, 15], ['b', 0, -1.6, 11]]);
    const k = path([{ f: 1014, p: [15, 5.2, -6022], t: [-32, 7.5, -6050], fov: 50 }, { f: 1068, p: [14, 4.8, -6030], t: [-32, 7.0, -6060], fov: 50 }], f, t => t);
    return { cam: k, zones: ['munnar'], light: 'mist', overlay: { speed: 0.1, rain: 0.25 }, focus: V(0, 0, -6045) };
  });
  // S15: Bekal fort at dusk in the rain
  shot(1068, 1140, 'bekal', (f) => {
    const z = cz(f, 1068, -7578), x = -1.6;
    placeCar(f, x, z); crew(f);
    pack(f, x, z, [['j', 0, 0.5, 8], ['j', 1, 2.4, 14], ['b', 0, -1.6, 11], ['j', 4, 0.8, 20]]);
    const cam = { p: [6.8, 3.3, -7590 - (f - 1068) * 0.03], t: [-44, 4.5, -7672], fov: 54 };
    const lightning = (f >= 1080 && f < 1083) ? 0.55 : (f >= 1085 && f < 1087 ? 0.3 : 0);
    const fl = f < 1074 ? 1 - (f - 1068) / 6 : 0;
    return { cam, zones: ['bekal'], light: 'dusk', grade: { flash: Math.max(fl, lightning) }, overlay: { speed: 0.1, rain: 1.0 }, focus: V(-20, 0, -7630) };
  });
  // S16a: grab fuel
  shot(1140, 1180, 'fuel', (f) => {
    const z = cz(f, 1140, -2500), x = -1.5;
    placeCar(f, x, z); crew(f, { dExpr: 'bark' });
    const can = A.cans[0]; const got = f >= 1170;
    if (!got) { can.visible = true; can.position.set(-1.5, 0, -2521.5); can.rotation.set(0, 0.4 + Math.sin(f * 0.2) * 0.05, 0); }
    pack(f, x, z, [['j', 0, 0.8, 9], ['b', 0, 2.4, 13]]);
    const ov = { speed: 0.3 };
    if (got) ov.pop = { text: '+2 L FUEL', t: f - 1170, at: V(-1.5, 1.6, -2521.5) };
    ov.fuel = { v: got ? lerp(0.22, 0.42, eo((f - 1170) / 8)) : 0.22, blink: !got && Math.floor(f / 4) % 2 === 0 };
    return { cam: { p: [-4.3, 0.95, -2530.5], t: [-1.2, 0.75, -2514], fov: 46 }, zones: ['paddy'], light: 'day', overlay: ov, focus: V(-1.5, 0, -2522) };
  });
  // S16b: garage upgrades
  shot(1180, 1230, 'garage', (f) => {
    const gx = -300, gz = -1000;
    const yaw = 0.55 + (f - 1180) * 0.018;
    vehicle(car, gx, gz, { yaw, dist: 0, y: 0.32 }); for (const b of car.userData.buttons) b.material[1].emissiveIntensity = 0;
    crew(f, { mExpr: 'grin', dExpr: 'happy', tExpr: 'cheer', tPose: 'cheer' });
    const fl = f < 1184 ? 1 - (f - 1180) / 4 : 0;
    return { cam: { p: [gx + 6.4, 3.1, gz + 7.8], t: [gx, 2.1, gz], fov: 48 }, zones: ['garage'], light: 'garage', lamp: 60, lampPos: V(gx + 2, 6, gz + 2), grade: { flash: fl * 0.6 }, overlay: { upgrades: f - 1180 }, focus: V(gx, 0, gz) };
  });
  // S17+S18: Kasaragod arch at sunrise, end card
  shot(1230, 1350, 'kasaragod', (f) => {
    const z = cz(f, 1230, -9108), x = lerp(-1.2, -0.3, ss((f - 1230) / 60));
    placeCar(f, x, z); crew(f, { mExpr: 'determined', dExpr: 'bark' });
    pack(f, x, z, [['j', 0, 0.6, 8.5], ['j', 4, 2.6, 15], ['b', 0, -1.8, 11], ['b', 1, 2.0, 5.5], ['j', 5, -1.0, 21]]);
    const k = path([{ f: 1230, p: [0.9, 2.3, -9184], t: [0, 2.2, -9120], fov: 46 }, { f: 1290, p: [0.6, 2.6, -9186], t: [0, 2.8, -9130], fov: 46 }, { f: 1350, p: [0.0, 8.5, -9196], t: [0, 4.0, -9160], fov: 50 }], f);
    const fl = f < 1236 ? 1 - (f - 1230) / 6 : 0;
    const ov = { speed: f < 1290 ? 0.4 : 0.2 };
    if (f >= 1290) ov.end = f - 1290;
    return { cam: k, zones: ['kasaragod'], light: 'sunrise', grade: { flash: fl }, overlay: ov, focus: V(0, 0, -9150) };
  });

  function frame(f) {
    resetAll();
    const s = SHOTS.find(s => f >= s.f0 && f < s.f1) || SHOTS[SHOTS.length - 1];
    const st = s.fn(f);
    st.cam.pos = V(...st.cam.p); st.cam.target = V(...st.cam.t);
    resolveCards(st.cam.pos);
    st.overlay = st.overlay || {};
    st.overlay.caption = caption(f);
    st.shot = s.name;
    // projections must happen after the camera is set: main calls st.after
    return st;
  }
  return { N, frame, SHOTS };
}
