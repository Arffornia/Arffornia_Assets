// Pose of the ground modules, a pure function of the cycle. fill: share of the goal delivered. level: 0 to 3. cd: seconds to lift-off, null when nothing is being launched.
import { GEAR, INSIDE, LAMPS, LEVEL_STANDS, ROPE, TANKS } from './c6_ground_spec.mjs';
const range = (n) => [...Array(n).keys()];
const ease = (u) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); }, show = (v) => ({ s: v ? [1, 1, 1] : [0.01, 0.01, 0.01] });
// d: piles delivered here, 0 to 3. Same slide and curtain as c5
function quayPose(i, d) {
  const o = {}; let w = 0; for (const j of range(3)) { const e = d - j, u = e >= 0.999 ? 1 : ease((e - 0.05) / 0.7); w += u; o[`unit${i}_${j}`] = { p: [0, 0, INSIDE * (1 - u)], ...show(e > 0.02) }; o[`cur${i}_${j}`] = { r: [-84 * (e >= 1 ? 0 : ease(e / 0.1) - ease((e - 0.62) / 0.18)), 0, 0] }; }
  o[`scale${i}`] = { r: [0, 0, 120 - 80 * w] }; return o;
}
// the pulley turns about its own axle, which looks along the rope: that turn as the z-y-x angles of a bone
const sheaveTurn = (a) => { const y = (ROPE.yaw * Math.PI) / 180, [s, c, S, C] = [Math.sin(y), Math.cos(y), Math.sin(a), Math.cos(a)], d = 180 / Math.PI; return [Math.atan2(s * S, c) * d, Math.asin(s * C) * d, Math.atan2(S, c * C) * d]; };
export function groundPose({ fill = 0, level = 3, t = 0, cd = null, armed = cd === null ? 0 : 1, haul = 0, pump = false, tank = 0.12 + 0.88 * fill, farm = 1, charge = fill } = {}) {
  const o = {}, list = LEVEL_STANDS[level], n = Math.max(0, Math.min(1, fill)) * list.length * 3, got = [0, 0, 0, 0];
  for (let i = 0; i < 4; i++) { const q = list.indexOf(i); o[`stand${i}`] = o[`pal${i}`] = show(q >= 0); if (q < 0) continue; for (let j = 0; j < 3; j++) got[i] += Math.max(0, Math.min(1, n - (j * list.length + q))); Object.assign(o, quayPose(i, got[i])); }
  for (const l of LAMPS) { o[`lp_${l.n}`] = show(level >= l.from); if (l.quay === undefined) continue; const q = Math.floor(got[l.quay] + 0.25); o[`lp_${l.n}_arm`] = { r: [0, 0, -45 * (1 - q / 3)] }; o[`miss${l.quay}`] = { s: list.includes(l.quay) && q > 2 ? [0.01, 0.01, 0.01] : [1, 1 - q / 3, 1] }; }
  const full = n >= list.length * 3 - 1e-3, live = cd !== null;
  for (const k of range(4)) { o[`ground_${k}`] = show(level >= k); for (const e of range(4)) o[`kerb_${k}_${e}`] = show(level >= k && level <= e); }
  o.lever = { r: [-28 + 62 * armed, 0, 0] }; o.lv_guard = { r: [-176 * (full ? 1 : armed), 0, 0] };
  const down = live ? ease((14 - cd) / 3) * armed : 0; for (const b of ['bar_l', 'bar_r']) { o[`${b}_arm`] = { r: [0, 0, 82 * (1 - down)] }; }
  ['winch', 'fuel', 'power'].forEach((k, i) => { o[`plot_${k}`] = show(level === i); o[`in_${k}`] = show(level > i); }); o.in_reserve = show(level > 2);
  o.pipes_winch = show(level > 0); o.pipes_fuel = show(level > 1); o.pipes_reserve = o.pipes_power = show(level > 2); o.plot_reserve = show(level === 2);
  // winch: everything follows the rope
  const D = 180 / Math.PI, a = (haul / GEAR.drum) * D, step = ((haul % 4) + 4) % 4; o.wheel = { r: [0, 0, a] }; o.pinion = { r: [0, 0, (-a * GEAR.nw) / GEAR.np] }; o.portk_gear = { r: [0, 0, (a * GEAR.nw) / GEAR.np] };
  const span = Math.hypot(...ROPE.to.map((v, i) => v - ROPE.from[i])); o.rope_g = { p: ROPE.to.map((v, i) => ((v - ROPE.from[i]) / span) * step) }; o.sheave = { r: sheaveTurn(-haul / ROPE.r) };
  // tanks: pointers, pump
  for (const [k, q] of [['lvl_a', TANKS.a0], ['lvl_rs', TANKS.rs]]) o[k] = { p: [0, (q.y1 - q.y0 - 40) * Math.max(0, Math.min(1, tank)), 0] };
  for (const k of ['l', 'r']) o[`frost_t${k}`] = { s: [1, Math.max(0.01, farm), 1] };
  o.pump = { r: [0, 0, pump ? -t * 260 : 0] };
  o.psi = { r: [pump ? -40 - Math.sin(t * 9) * 5 : 110, 0, 0] };
  // power: three rows of rings, the needle, the switch closed for the launch
  for (const k of range(3)) o[`cap_${k}`] = show(charge * 3 >= k + 0.99); o.amps = { r: [0, 0, 55 - 110 * charge] }; o.knife = { r: [0, 0, 52 * armed - 52] };
  return o;
}
