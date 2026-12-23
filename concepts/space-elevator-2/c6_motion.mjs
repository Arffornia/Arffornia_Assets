// The motion of concept 5, unchanged, with the small life of the close-up modules added on top. Still pure functions of time.
import * as M from './c5_motion.mjs';
export * from './c5_motion.mjs';
const { ramp, lin, timing } = M, show = (v) => ({ s: v ? [1, 1, 1] : [0, 0, 0] });

// what every module adds; `s` holds the few numbers they share
function life(o, s) {
  // legs and pit: load on the front legs, water of the deluge, its pump and valves, the levers of the clamps
  for (const k of ['se', 'sw']) o[`mv_load_${k}`] = { s: [1, Math.max(0.04, s.weight), 1] };
  o.mv_water = { s: [1, Math.max(0.05, s.water), 1] }; o.mv_pump = { r: [0, 0, s.pump] }; o.mv_valve_r = { r: [0, 0, -270 * s.valve] }; o.mv_valve_l = { r: [0, 0, 270 * s.valve] };
  for (let i = 0; i < 4; i++) o[`mv_latch${i}`] = { r: [s.latch * 118, 0, 0] };
  return o;
}
export function idlePose(fill, time = 0, load = 0, level = 2) {
  const p = M.idlePose(fill, time, load, level), f = Math.max(0, Math.min(1, fill));
  life(p.bones, { weight: 0.25 + 0.55 * f, water: 1, pump: 0, valve: 0, latch: 0, load, level, time }); return p;
}
export function launchPose(grade, t, next = 0, level = 2) {
  const p = M.launchPose(grade, t, next, level), G = timing(grade, level), { F, I, S, end } = G, big = grade > 0;
  const back = ramp(t, F + 6, S - 4), gone = ramp(t, I - 2.2, F + 2), seat = ramp(t, G.down[1] - 0.2, G.down[1] + 0.3);
  life(p.bones, { weight: t < F ? 0.8 + 0.2 * lin(t, I, F) : 0.06 + 0.19 * seat + 0.55 * next * ramp(t, ...G.fuel), water: big ? 1 - 0.9 * gone + 0.9 * back : 1 - 0.35 * gone + 0.35 * back, pump: big ? 360 * 6 * (gone + back) : 360 * 2 * (gone + back), valve: ramp(t, I - 2.9, I - 2.1) - ramp(t, F + 2, F + 4),
    latch: ramp(t, I - 0.6, I + 0.2) - ramp(t, G.down[1] + 0.9, G.down[1] + 1.7), level, t, grade, G }); void end; void show; return p;
}
