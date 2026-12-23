// Pose of the ground modules, a pure function of the cycle. fill: share of the goal delivered. level: 0 to 3. cd: seconds to lift-off, null when nothing is being launched.
import { INSIDE, LAMPS, LEVEL_STANDS, SITES } from './c6_ground_spec.mjs';
const range = (n) => [...Array(n).keys()];
const ease = (u) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); }, show = (v) => ({ s: v ? [1, 1, 1] : [0.01, 0.01, 0.01] });
// d: piles delivered here, 0 to 3. Same slide and curtain as c5
function quayPose(i, d) {
  const o = {}; let w = 0; for (const j of range(3)) { const e = d - j, u = e >= 0.999 ? 1 : ease((e - 0.05) / 0.7); w += u; o[`unit${i}_${j}`] = { p: [0, 0, INSIDE * (1 - u)], ...show(e > 0.02) }; o[`cur${i}_${j}`] = { r: [-84 * (e >= 1 ? 0 : ease(e / 0.1) - ease((e - 0.62) / 0.18)), 0, 0] }; o[`got${i}_${j}`] = show(e >= 0.75); }
  o[`scale${i}`] = { r: [0, 0, 120 - 80 * w] }; return o;
}
// share of the quay's goal delivered, 0 to 1
const lampPose = (n, share) => ({ ...Object.fromEntries(range(3).map((j) => [`${n}_on${j}`, { s: share >= (j + 1) / 3 - 1e-6 ? [1, 1, 1] : [0.01, 0.01, 0.01] }])), [`${n}_arm`]: { r: [0, 0, -62 * (1 - share)] } });
export function groundPose({ fill = 0, level = 3, t = 0, cd = null } = {}) {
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
  return o;
}
