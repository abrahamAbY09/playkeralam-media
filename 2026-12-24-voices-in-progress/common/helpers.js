import { F, W, E, N } from './timing.js';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = t => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const eo = t => 1 - Math.pow(1 - clamp(t), 3), ei = t => Math.pow(clamp(t), 3);
const backO = t => { t = clamp(t); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const lerp = (a, b, t) => a + (b - a) * t, lv = (a, b, t) => a.map((x, i) => lerp(x, b[i], t));
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const blinkAt = (f, s) => ((f + Math.floor(s * 37)) % 83) < 3;
function keys(k, f) {
  let i = 0; while (i < k.length - 2 && f >= k[i + 1].f) i++;
  const a = k[i], b = k[i + 1], u = (b.lin ? clamp : ss)((f - a.f) / Math.max(1, b.f - a.f));
  return { p: lv(a.p, b.p, u), t: lv(a.t, b.t, u), fov: lerp(a.fov || 50, b.fov || 50, u), roll: lerp(a.roll || 0, b.roll || 0, u) };
}
const creep = (c, f, k = 1) => { c.p = [c.p[0] + Math.sin(f * 0.035) * 0.05 * k, c.p[1] + Math.sin(f * 0.027 + 1) * 0.035 * k, c.p[2]]; return c; };
const shake = (c, f, f0, a = 0.09, n = 9) => { if (f >= f0 && f < f0 + n) { const d = a * (1 - (f - f0) / n); c.p[1] += d * Math.sin((f - f0) * 2.6); c.roll = (c.roll || 0) + d * 0.22 * Math.sin((f - f0) * 2.1); } return c; };
const bell = (f, a, n) => f >= a && f < a + n ? Math.sin(Math.PI * (f - a) / n) : 0;
const spin = (f, at, n = 9) => (f - at) / n;
const w$ = '#ffffff', y$ = '#ffd23f', g$ = '#6fe06f', r$ = '#ff6a55';
function captioner(CAPS) { return f => { for (const [a, b, lines] of CAPS) if (f >= a && f < b) return { lines: lines.map(([s, c, z, at]) => [s, c, z, at === undefined || at === null ? 0 : Math.max(0, at)]), t: f - a, start: a }; return null; }; }
function place(A, name, pos, o, roll = 0, scale = 1, shadow = true) { const c = A.actors[name]; c.mesh.visible = true; c.mesh.position.set(...pos); c.mesh.scale.set(scale, scale, scale); c.roll = roll; c.set(JSON.stringify(o), o); if (c.blob) { c.blob.visible = shadow; c.blob.position.set(pos[0], (o._g ?? pos[1]) + 0.02, pos[2]); } }
function assemble(A, SHOTS, caption, pre, defaults) {
  return { N, SHOTS, frame(f) {
    for (const k in A.actors) { A.actors[k].mesh.visible = false; if (A.actors[k].blob) A.actors[k].blob.visible = false; } A.dust.reset(); A.smoke.reset(); pre(f);
    const s = SHOTS.find(s => f >= s.f0 && f < s.f1) || SHOTS[SHOTS.length - 1], st = { ...defaults, ...s.fn(f) };
    st.cam.pos = A.V(...st.cam.p); st.cam.target = A.V(...st.cam.t); st.overlay = st.overlay || {}; if (st.overlay.end === undefined) st.overlay.caption = caption(f); st.shot = s.name; return st; } };
}

