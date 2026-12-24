// The motion of concept 5, unchanged, with the small life of the close-up modules added on top. Still pure functions of time.
import * as M from './c5_motion.mjs';
export * from './c5_motion.mjs';
import { groundPose } from './c6_ground_motion.mjs';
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
  // legs and pit: load on the front legs, water of the deluge, its pump
  o.mv_load = { s: [1, Math.max(0.04, s.weight), 1] };
  o.mv_water = { s: [1, Math.max(0.05, s.water), 1] }; o.mv_pump = { r: [0, 0, s.pump] };
  // tower and crane: the lift, the fan, the locks of the spreader
  o.mv_lift = { p: [0, s.lift * (HOLD_Y + LEVELS[s.level].top - 76), 0] }; o.mv_fan = { r: [(s.clock * 200) % 360, 0, 0] };
  o.mv_lock = { s: [1 + 0.1 * s.unlock, 1, 1] };
  elbow(o, 'r'); elbow(o, 'l');
  // umbilicals: latches of the plates, frost on the oxygen arm
  for (const n of ['ox', 'fuel']) o[`mv_qd_${n}`] = { s: [1 + 0.1 * s.plate, 1, 1] }; o.mv_rime = show(s.rime);
  // ship: lids of the ports, latches across the doors, equipment of the level; engines: two shells of heat
  o.mv_lid = { r: [-104 * (1 - s.lid), 0, 0] }; o.mv_dlatch = { s: [Math.max(0.1, 1 - s.doorLatch), 1, 1] };
  for (const l of [0, 1, 2, 3]) o[`mv_l${l}`] = show(s.level === l); o.mv_l3b = o.mv_l3f = o.mv_l3br = o.mv_l3bl = show(s.level > 2);
  // the first rocket is a bare capsule: no ailerons yet
  if (s.level === 0) for (const k of ['l', 'r']) o[`flap_${k}`] = show(false);
  for (const n of ['c', 's', 'r', 'l']) { const h = s.bells[n] || 0; o[`mv_hot2_${n}`] = show(h > 0.55); o[`mv_hot1_${n}`] = show(h > 0.12 && h <= 0.55); }
  return o;
}
// the locks of the spreader close once the hook is down and open over the shelf
const lock = (load, level) => { if (load <= 0.0005 || load >= 0.9999) return 1; const n = load * LEVELS[level].stands.length, u = n - Math.floor(n + 1e-6); return 1 - ramp(u, 0.29, 0.32) + ramp(u, 0.86, 0.9); };
export function idlePose(fill, time = 0, load = 0, level = 2) {
  const p = M.idlePose(fill, time, load, level), f = Math.max(0, Math.min(1, fill));
  life(p.bones, { weight: 0.25 + 0.55 * f, water: 1, pump: 0, load, level, clock: time, lift: ramp(load, 0.02, 0.42) - ramp(load, 0.62, 0.97), unlock: lock(load, level), plate: 0, rime: f > 0.08, lid: 0, doorLatch: 1 - ramp(load, 0.9995, 1), bells: {} }); site(p.bones, { fill: f, level, t: time, pump: f > 0.02 && f < 0.999, tank: 0.12 + 0.88 * f }); return p;
}
// the ground follows the same cycle. What concept 5 already moves (pallets on the hook, goods, lever, frost) keeps its own pose
function site(o, q) { for (const [k, v] of Object.entries(groundPose({ ...q, haul: q.t * 4 + (o.hook?.p?.[1] || 0) + (o.carriage?.p?.[1] || 0) }))) if (!/^(stand|pal|unit|cur|lever|frost_)/.test(k)) o[k] = v; }
// heat of each bell: it builds while the engine burns and is gone about ten seconds after
function heatOf(G, t) {
  const { I, F, S, Ts, C } = G, cool = (since) => (t < since ? 1 : Math.exp(-(t - since) / 5)), up = (t0) => lin(t, t0, t0 + 1.4), one = (list) => list.reduce((h, [a, z]) => (t < a ? h : Math.max(h, up(a) * cool(z))), 0), r = {};
  r.c = r.s = one([[I, F + 10], [S - M.SHIP_WARM, S]]);
  for (const k of ['r', 'l']) if (G.boosters) { const c = C + (k === 'l' ? 0.45 : 0); r[k] = one([[I + 0.25, Ts], M.BOOST.map((v) => Ts + v), [c - M.WARM, c]]); }
  return r;
}
export function launchPose(grade, t, next = 0, level = 2) {
  const p = M.launchPose(grade, t, next, level), G = timing(grade, level), { F, I, S, end } = G, big = grade > 0;
  const H = I - (big ? 2.6 : 1.2), back = ramp(t, F + 6, S - 4), gone = ramp(t, I - 2.2, F + 2), seat = ramp(t, G.down[1] - 0.2, G.down[1] + 0.3);
  life(p.bones, { weight: t < F ? 0.8 + 0.2 * lin(t, I, F) : 0.06 + 0.19 * seat + 0.55 * next * ramp(t, ...G.fuel), water: big ? 1 - 0.9 * gone + 0.9 * back : 1 - 0.35 * gone + 0.35 * back, pump: big ? 360 * 6 * (gone + back) : 360 * 2 * (gone + back), level, clock: t, lift: big ? ramp(t, G.fuel[0], G.fuel[0] + 14) - ramp(t, G.fuel[1] - 16, G.fuel[1] - 2) : 0, unlock: 1, plate: ramp(t, H - 0.5, H) - ramp(t, G.hoses[1] - 0.1, G.hoses[1] + 0.5), rime: t < H - 0.3 || t > G.fuel[0] + 2,
    lid: ramp(t, H + (big ? 1.2 : 0.7), H + (big ? 1.9 : 1)) - ramp(t, G.hoses[0] - 1, G.hoses[0] - 0.3), doorLatch: ramp(t, end - 2, end - 1.4), bells: heatOf(G, t) });
  const fed = ramp(t, ...G.fuel); site(p.bones, { fill: next, level, t, cd: t < F + 12 ? F - t : null, armed: ramp(t, 0, 0.8) - ramp(t, F + 10.8, F + 12), pump: t > G.fuel[0] && t < G.fuel[1], tank: 1 - 0.88 * fed + 0.88 * next * fed, charge: t < I ? 1 : Math.max(next, 1 - lin(t, I, F + 1)) }); void end; void show; return p;
}
