// Pose of the ground modules, a pure function of the cycle. fill: share of the goal delivered. level: 0 to 3. cd: seconds to lift-off, null when nothing is being launched.
import { GEAR, INSIDE, LAMPS, LEVEL_STANDS, TANKS } from './c6_ground_spec.mjs';
const range = (n) => [...Array(n).keys()];
const ease = (u) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); }, show = (v) => ({ s: v ? [1, 1, 1] : [0.01, 0.01, 0.01] });
// d: piles delivered here, 0 to 3. Same slide and curtain as c5
function quayPose(i, d) {
  const o = {}; let w = 0; for (const j of range(3)) { const e = d - j, u = e >= 0.999 ? 1 : ease((e - 0.05) / 0.7); w += u; o[`unit${i}_${j}`] = { p: [0, 0, INSIDE * (1 - u)], ...show(e > 0.02) }; o[`cur${i}_${j}`] = { r: [-84 * (e >= 1 ? 0 : ease(e / 0.1) - ease((e - 0.62) / 0.18)), 0, 0] }; o[`got${i}_${j}`] = show(e >= 0.75); }
  o[`scale${i}`] = { r: [0, 0, 120 - 80 * w] }; return o;
}
// share of the quay's goal delivered, 0 to 1
const lampPose = (n, share) => ({ ...Object.fromEntries(range(3).map((j) => [`${n}_on${j}`, { s: share >= (j + 1) / 3 - 1e-6 ? [1, 1, 1] : [0.01, 0.01, 0.01] }])), [`${n}_arm`]: { r: [0, 0, -62 * (1 - share)] } });
export function groundPose({ fill = 0, level = 3, t = 0, cd = null, haul = 0, pump = false, tank = 0.12 + 0.88 * fill, farm = 1, charge = fill } = {}) {
  const o = {}, list = LEVEL_STANDS[level], n = Math.max(0, Math.min(1, fill)) * list.length * 3, got = [0, 0, 0, 0];
  for (let i = 0; i < 4; i++) { const q = list.indexOf(i); o[`stand${i}`] = o[`pal${i}`] = show(q >= 0); if (q < 0) continue; for (let j = 0; j < 3; j++) got[i] += Math.max(0, Math.min(1, n - (j * list.length + q))); Object.assign(o, quayPose(i, got[i])); }
  for (const l of LAMPS) { o[`lp_${l.n}`] = show(level >= l.from); if (l.quay !== undefined) Object.assign(o, lampPose(`lp_${l.n}`, Math.floor(got[l.quay] + 0.25) / 3)); }
  const full = n >= list.length * 3 - 1e-3, live = cd !== null, blink = live && t % 1 < 0.55;
  for (const k of range(4)) { o[`ground_${k}`] = show(level >= k); for (const e of range(4)) o[`kerb_${k}_${e}`] = show(level >= k && level <= e); }
  for (let i = 0; i < 4; i++) { const need = got[i] < 2.99 && !live; o[`studs${i}`] = show(list.includes(i)); for (const q of ['a', 'b']) o[`stud${i}_${q}`] = show(need); o[`ready${[1, 0, 3, 2].indexOf(i)}`] = show(list.includes(i) && got[i] > 2.99); }
  for (const k of range(3)) o[`go${k}`] = show(full && !live && Math.floor(t * 2.5) % 4 >= k);
  o.lever = { r: [live ? 34 : -28, 0, 0] }; o.lv_guard = { r: [full || live ? -100 : 0, 0, 0] };
  const down = live ? ease((14 - cd) / 3) : 0; for (const b of ['bar_l', 'bar_r']) { o[`${b}_arm`] = { r: [0, 0, 82 * (1 - down)] }; o[`${b}_on`] = show(blink); }
  ['winch', 'fuel', 'power'].forEach((k, i) => { o[`plot_${k}`] = show(level === i); o[`in_${k}`] = show(level > i); }); o.in_reserve = show(level > 2);
  o.pipes_winch = show(level > 0); o.pipes_fuel = show(level > 1); o.pipes_reserve = o.pipes_power = show(level > 2);
  // winch: everything follows the rope
  const D = 180 / Math.PI, a = (haul / GEAR.drum) * D, step = ((haul % 4) + 4) % 4, tooth = (((a / 10) % 1) + 1) % 1; o.wheel = { r: [0, 0, a] }; o.pinion = { r: [0, 0, (-a * GEAR.nw) / GEAR.np] }; o.portk_gear = { r: [0, 0, (a * GEAR.nw) / GEAR.np] };
  o.rope_w = { p: [0, -step, 0] }; o.rope_g = { p: [step, 0, 0] }; o.rope_t = { p: [0, step, 0] }; o.sheave_w = { r: [(haul / 5) * D, 0, 0] }; o.sheave_t = { r: [0, 0, (haul / 8) * D] }; for (const x of [-208, -160, -112, -64]) o[`rp_r${x}`] = { r: [0, 0, (-haul / 2) * D] }; o.pawl = { r: [0, 0, -5 * tooth] }; o.brake = { r: [0, 0, haul ? -22 : 0] };
  // tanks: pointer, tap, pump, valves
  for (const [k, q] of Object.entries(TANKS)) { const f = k[0] === 'f' ? farm : tank, y = (q.y1 - q.y0 - 40) * Math.max(0, Math.min(1, f)); o[`lvl_${k}`] = { p: [0, y, 0] }; o[`${k}_vent`] = { r: [f > 0.98 ? -24 - 10 * Math.sin(t * 5) : 0, 0, 0] }; }
  for (const k of ['l', 'r']) o[`frost_t${k}`] = { s: [1, Math.max(0.01, farm), 1] };
  const drop = (t * 0.7) % 1; o.drip = { p: [0, drop < 0.5 ? 0 : -(((drop - 0.5) * 2) ** 2) * 2, 0] }; o.pump = { r: [0, 0, pump ? -t * 260 : 0] }; for (const k of ['fu_v-1', 'fu_v1', 'valve0', 'valve1']) o[k] = { r: k[0] === 'f' ? [0, 0, pump ? 135 : 0] : [0, pump ? 135 : 0, 0] }; o.psi = { r: [0, 0, pump ? -40 + 6 * Math.sin(t * 9) : 50] };
  // power: nine rings, the needle, the switch closed for the launch
  for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) o[`cap${i}_${k}`] = show(charge * 9 >= k * 3 + i + 0.99); o.amps = { r: [0, 0, 55 - 110 * charge] }; o.knife = { r: [0, 0, live ? 0 : -52] };
  return o;
}
