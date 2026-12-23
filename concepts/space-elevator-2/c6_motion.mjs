// The motion of concept 5, unchanged, with the small life of the close-up modules added on top. Still pure functions of time.
import * as M from './c5_motion.mjs';
export * from './c5_motion.mjs';
import { BX, HX, HZ, LINK, LEVELS, HOLD_Y } from './c5_spec.mjs';
const { ramp, lin, timing, ARM_REST } = M, show = (v) => ({ s: v ? [1, 1, 1] : [0, 0, 0] });

// ram of an elbow: where its barrel sits on the arm, where its rod meets the fore link (px from the shoulder and from the elbow), its drawn length
export const RAM = { a: [13, 16], b: [15, -1], len: 53 };
function elbow(o, k) {
  const s = k === 'r' ? 1 : -1, d = (s * (ARM_REST.fore - ARM_REST.up) + (o[`fore_${k}`]?.r[1] || 0)) * (Math.PI / 180), [bx, bz] = [s * RAM.b[0], RAM.b[1]], x = bx * Math.cos(d) + bz * Math.sin(d) - s * RAM.a[0], z = LINK - bx * Math.sin(d) + bz * Math.cos(d) - RAM.a[1];
  o[`mv_ram_${k}`] = { r: [0, (Math.atan2(x, z) * 180) / Math.PI, 0] }; o[`mv_rod_${k}`] = { p: [0, 0, Math.hypot(x, z) - RAM.len] };
}
// what every module adds; `s` holds the few numbers they share
function life(o, s) {
  // legs and pit: load on the front legs, water of the deluge, its pump and valves, the levers of the clamps
  for (const k of ['se', 'sw']) o[`mv_load_${k}`] = { s: [1, Math.max(0.04, s.weight), 1] };
  o.mv_water = { s: [1, Math.max(0.05, s.water), 1] }; o.mv_pump = { r: [0, 0, s.pump] }; o.mv_valve_r = { r: [0, 0, -270 * s.valve] }; o.mv_valve_l = { r: [0, 0, 270 * s.valve] };
  for (let i = 0; i < 4; i++) o[`mv_latch${i}`] = { r: [s.latch * 118, 0, 0] };
  // tower and crane: the lift, the fan, the vane in the wind, the trolley wheels, the locks of the spreader
  o.mv_lift = { p: [0, s.lift * (HOLD_Y + LEVELS[s.level].top - 76), 0] }; o.mv_fan = { r: [(s.clock * 200) % 360, 0, 0] }; o.mv_vane = { r: [0, 24 + 16 * Math.sin(s.clock * 0.7) + 6 * Math.sin(s.clock * 1.9), 0] };
  const roll = ((o.trolley?.p[2] || 0) / 3) * (180 / Math.PI); for (const q of ['ra', 'rb', 'la', 'lb']) o[`mv_troll${q}`] = { r: [roll, 0, 0] };
  o.mv_lock_r = { r: [0, 0, 62 * s.unlock] }; o.mv_lock_l = { r: [0, 0, -62 * s.unlock] };
  elbow(o, 'r'); elbow(o, 'l');
  // umbilicals: taps, latches of the plates, frost on the oxygen arm
  o.mv_tap_ox = { r: [300 * s.tap, 0, 0] }; o.mv_tap_fuel = { r: [-300 * s.tap, 0, 0] }; for (const n of ['ox', 'fuel']) { o[`mv_qd_${n}a`] = { r: [-52 * s.plate, 0, 0] }; o[`mv_qd_${n}b`] = { r: [52 * s.plate, 0, 0] }; } o.mv_rime = show(s.rime);
  // ship: lids of the ports, latches across the doors, equipment of the level; engines: two shells of heat and a little steering
  for (const n of ['ox', 'fuel']) o[`mv_lid_${n}`] = { r: [-104 * (1 - s.lid), 0, 0] }; for (let i = 0; i < 4; i++) o[`mv_dlatch${i}`] = { r: [0, 0, 90 * s.doorLatch], ...show(s.doorLatch < 1) };
  o.mv_l0 = show(s.level === 0); o.mv_l2 = show(s.level > 1); o.mv_l3 = o.mv_l3f = show(s.level > 2);
  for (const n of ['c', 's0', 's1', 's2', 'r', 'l']) { const q = s.bells[n] || { heat: 0 }, i = 'c s0 s1 s2 r l'.split(' ').indexOf(n); o[`mv_hot2_${n}`] = show(q.heat > 0.55); o[`mv_hot1_${n}`] = show(q.heat > 0.12 && q.heat <= 0.55); o[`mv_gim_${n}`] = { r: q.steer ? [4 * Math.sin(s.clock * 2.3 + i), 0, 4 * Math.cos(s.clock * 1.9 + i)] : [0, 0, 0] }; }
  return o;
}
// the locks of the spreader close once the hook is down and open over the shelf
const lock = (load, level) => { if (load <= 0.0005 || load >= 0.9999) return 1; const n = load * LEVELS[level].stands.length, u = n - Math.floor(n + 1e-6); return 1 - ramp(u, 0.29, 0.32) + ramp(u, 0.86, 0.9); };
export function idlePose(fill, time = 0, load = 0, level = 2) {
  const p = M.idlePose(fill, time, load, level), f = Math.max(0, Math.min(1, fill));
  life(p.bones, { weight: 0.25 + 0.55 * f, water: 1, pump: 0, valve: 0, latch: 0, load, level, clock: time, lift: ramp(load, 0.02, 0.42) - ramp(load, 0.62, 0.97), unlock: lock(load, level), tap: 1, plate: 0, rime: f > 0.08, lid: 0, doorLatch: 1 - ramp(load, 0.9995, 1), bells: {} }); return p;
}
// heat of each bell: it builds while the engine burns and is gone about ten seconds after
function heatOf(G, t, flames) {
  const { I, F, S, Ts, C, level } = G, cool = (since) => (t < since ? 1 : Math.exp(-(t - since) / 5)), up = (t0) => lin(t, t0, t0 + 1.4), one = (list) => list.reduce((h, [a, z]) => (t < a ? h : Math.max(h, up(a) * cool(z))), 0), on = new Set(flames.map((f) => f.on)), r = {};
  const s = { heat: one([[I, F + 10], [S - M.SHIP_WARM, S]]), steer: on.has('ship') && t > F + 1.5 && t < S - 1.5 }; for (const n of level ? ['s0', 's1', 's2'] : ['c']) r[n] = s;
  for (const k of ['r', 'l']) if (G.boosters) { const c = C + (k === 'l' ? 0.45 : 0); r[k] = { heat: one([[I + 0.25, Ts], [Ts + 2, Ts + 4], [c - M.WARM, c]]), steer: on.has(k) && t > F + 1.5 && t < c - 1.5 }; }
  return r;
}
export function launchPose(grade, t, next = 0, level = 2) {
  const p = M.launchPose(grade, t, next, level), G = timing(grade, level), { F, I, S, end } = G, big = grade > 0;
  const H = I - (big ? 2.6 : 1.2), back = ramp(t, F + 6, S - 4), gone = ramp(t, I - 2.2, F + 2), seat = ramp(t, G.down[1] - 0.2, G.down[1] + 0.3);
  life(p.bones, { weight: t < F ? 0.8 + 0.2 * lin(t, I, F) : 0.06 + 0.19 * seat + 0.55 * next * ramp(t, ...G.fuel), water: big ? 1 - 0.9 * gone + 0.9 * back : 1 - 0.35 * gone + 0.35 * back, pump: big ? 360 * 6 * (gone + back) : 360 * 2 * (gone + back), valve: ramp(t, I - 2.9, I - 2.1) - ramp(t, F + 2, F + 4),
    latch: ramp(t, I - 0.6, I + 0.2) - ramp(t, G.down[1] + 0.9, G.down[1] + 1.7), level, clock: t, lift: big ? ramp(t, G.fuel[0], G.fuel[0] + 14) - ramp(t, G.fuel[1] - 16, G.fuel[1] - 2) : 0, unlock: 1, tap: 1 - ramp(t, I - 2.4, I - 1.4) + ramp(t, G.fuel[0], G.fuel[0] + 1.5), plate: ramp(t, H - 0.5, H) - ramp(t, G.hoses[1] - 0.1, G.hoses[1] + 0.5), rime: t < H - 0.3 || t > G.fuel[0] + 2,
    lid: ramp(t, H + (big ? 1.2 : 0.7), H + (big ? 1.9 : 1)) - ramp(t, G.hoses[0] - 1, G.hoses[0] - 0.3), doorLatch: ramp(t, end - 2, end - 1.4), bells: heatOf(G, t, p.sig.flames) }); void end; void show; return p;
}
