// Dangling parts: a damped pendulum per declared bone, driven by recorded motions of its anchor.
// The mod runs this same integrator client-side (fixed 60 Hz step, semi-implicit Euler, hard stops with
// restitution), so a dangle that passes here behaves the same in game. Units: px, s, degrees in the bone's
// rotation channel (three.js sense: rotating the hanging vector (0, -L, 0) about +x moves it towards -z).
//
// meta.dangles: [{ bone, axis: 'x'|'z', length (px, pivot to centre of mass), stiffness (1/s², spring back to
//   rest), damping (1/s), min, max (deg, hard stops), restitution (0..1, bounce at a stop) }]

// Anchor motions in px/s² (player space): [duration s, [ax, ay, az]]. Player numbers: sprint 5.6 blocks/s
// reached in about 0.3 s, jump take-off 8.4 blocks/s, landing absorbed in one tick.
const B = 16;
export const TRACES = {
  sprint_start_stop: [[0.3, [0, 0, (-5.6 * B) / 0.3]], [1.0, [0, 0, 0]], [0.2, [0, 0, (5.6 * B) / 0.2]], [2.0, [0, 0, 0]]],
  jump: [[0.05, [0, (8.4 * B) / 0.05, 0]], [0.52, [0, -32 * B, 0]], [0.05, [0, (8.4 * B) / 0.05, 0]], [2.0, [0, 0, 0]]],
  strafe: [[0.2, [(4.3 * B) / 0.2, 0, 0]], [0.6, [0, 0, 0]], [0.2, [(-4.3 * B) / 0.2, 0, 0]], [2.0, [0, 0, 0]]],
  walk_back: [[0.3, [0, 0, (4.3 * B) / 0.3]], [1.0, [0, 0, 0]], [0.2, [0, 0, (-4.3 * B) / 0.2]], [2.0, [0, 0, 0]]],
};

// an impact faster than this (rad/s) is a visible knock; slower ones are the part resting on its stop
const CLACK = 3;

export function simulate(d, trace, o = {}) {
  const hz = o.hz || 60, g = o.gravity ?? 512, dt = 1 / hz, rad = Math.PI / 180;
  const L = Math.max(0.5, d.length), k = d.stiffness ?? 0, c = d.damping ?? 4, e = d.restitution ?? 0.3;
  const lo = (d.min ?? -180) * rad, hi = (d.max ?? 180) * rad, rest = (d.rest ?? 0) * rad;
  let th = Math.min(hi, Math.max(lo, rest)), w = 0, t = 0;
  const out = { minDeg: th / rad, maxDeg: th / rad, hitsLo: 0, hitsHi: 0, finite: true, samples: [] };
  let lastMotionEnd = 0, settledAt = null;
  const seg = trace.flatMap(([dur, a]) => { const n = Math.round(dur * hz); return Array.from({ length: n }, () => a); });
  trace.forEach(([dur, a], i) => { if (a.some((v) => v !== 0)) lastMotionEnd = trace.slice(0, i + 1).reduce((s, x) => s + x[0], 0); });
  for (const a of seg) {
    const ge = [-a[0], -g - a[1], -a[2]];
    // tangent of the bob path at th
    const tan = d.axis === 'z' ? [Math.cos(th), Math.sin(th), 0] : [0, Math.sin(th), -Math.cos(th)];
    const acc = (ge[0] * tan[0] + ge[1] * tan[1] + ge[2] * tan[2]) / L - k * (th - rest) - c * w;
    w += acc * dt; th += w * dt; t += dt;
    if (th < lo) { th = lo; if (w < 0) { if (-w > CLACK) out.hitsLo++; w = -w * e; } }
    if (th > hi) { th = hi; if (w > 0) { if (w > CLACK) out.hitsHi++; w = -w * e; } }
    if (!Number.isFinite(th) || !Number.isFinite(w)) { out.finite = false; break; }
    out.minDeg = Math.min(out.minDeg, th / rad); out.maxDeg = Math.max(out.maxDeg, th / rad);
    out.samples.push(th / rad);
    const still = Math.abs(th - restAngle(d, lo, hi, rest)) < (o.settleDeg ?? 1) * rad && Math.abs(w) < 2 * rad;
    if (t > lastMotionEnd && still) { if (settledAt === null) settledAt = t; } else settledAt = null;
  }
  out.settleS = settledAt === null ? Infinity : Math.max(0, settledAt - lastMotionEnd);
  return out;
}
const restAngle = (d, lo, hi, rest) => Math.min(hi, Math.max(lo, rest));

// findings for one dangle over every trace: { level, msg }
export function checkDangle(d, rules) {
  const o = rules.dangle || {}, f = [];
  for (const [name, trace] of Object.entries(TRACES)) {
    const r = simulate(d, trace, o);
    if (!r.finite) { f.push({ level: 'error', msg: `${d.bone}: the simulation blows up on ${name} (NaN): lower the stiffness or raise the damping.` }); continue; }
    if (r.settleS > (o.settleS ?? 1.5)) f.push({ level: 'error', msg: `${d.bone}: still swinging ${r.settleS === Infinity ? 'at the end' : `${r.settleS.toFixed(2)} s`} after ${name} stops (max ${o.settleS ?? 1.5} s): raise the damping.` });
    if (r.hitsHi > 2 || r.hitsLo > 2) f.push({ level: 'warn', msg: `${d.bone}: hits its stop ${Math.max(r.hitsHi, r.hitsLo)} times on ${name}: it will clack; stiffen the spring or widen the limit.` });
  }
  return f;
}
