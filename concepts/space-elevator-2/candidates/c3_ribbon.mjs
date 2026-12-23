// C3 Ribbon: a real space elevator. A round cabin grips a ribbon with six driven rollers and climbs to a station far above.
import { X, base, platform, bar, bolt, clip, drum, hoop, lattice, hsh, range, ramp, lin, sample, on, strikes, freight, HID, DECK } from '../lib.mjs';
const BASE = 660, STATION = 3900, WR = 17, TOP = 3500;
export const meta = { title: 'Ribbon', footprint: [21, 21], height: 60, launch: 'a cabin climbs a ribbon that goes on to a station in the sky',
  shots: { yaw: 26, ty: 31, dist: 138, idle: 1.5, stage: [1.4, 7.1, 7.8, 8.6, 8.95, 9.7], peak: [3.4, 5.5, 8.95], sty: 40, sdist: 176, eye: [9, 1.62, 27], look: [0, 40, 0], gfov: 88 } };
const ring8 = (r, a) => [Math.sin((a * Math.PI) / 180) * r, Math.cos((a * Math.PI) / 180) * r];
export function build(b) {
  const T = base(b); platform(b, T, 92, 92);
  // trunk: an open lattice shaft where the freight pod is seen rising, inside four buttresses that carry the crown
  lattice(b, 'trunk', [0, 0], DECK + 12, 560, 34, 9, 58, T);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const id = `${sx}${sz}`, p = [sx * 74, DECK + 10, sz * 74], q = [sx * 42, 572, sz * 42]; bar(b, `butt${id}`, p, q, 30, 30, T.plate);
    for (const [k, dx, dz] of [[0, sx * 16, 0], [1, 0, sz * 16]]) for (const u of [0.1, 0.42, 0.74]) { const f = (v) => [p[0] + (q[0] - p[0]) * v + dx, p[1] + (q[1] - p[1]) * v, p[2] + (q[2] - p[2]) * v + dz]; bar(b, `butt_panel${id}${k}${u}`, f(u), f(u + 0.23), k ? 20 : 3, k ? 3 : 20, T.panel); }
    for (const u of [0.05, 0.37, 0.69, 0.99]) { const c = p.map((v, i) => v + (q[i] - v) * u); b.box(`butt_collar${id}${u}`, [c[0] - 19, c[1] - 5, c[2] - 19], [c[0] + 19, c[1] + 5, c[2] + 19], T.orange); }
    b.box(`butt_shoe${id}`, [p[0] - 21, DECK + 12, p[2] - 21], [p[0] + 21, DECK + 26, p[2] + 21], T.white);
    // copper main up the buttress, from the leg's cable tray to the crown
    bar(b, `main${id}`, [sx * 92, DECK + 6, sz * 52], [sx * 60, 590, sz * 30], 6, 6, X.copper); for (const u of [0.2, 0.5, 0.8]) { const c = [sx * (92 - 32 * u), DECK + 6 + (590 - DECK - 6) * u, sz * (52 - 22 * u)]; b.box(`main_clip${id}${u}`, c.map((v) => v - 5), c.map((v) => v + 5), T.white); }
  }
  // crown: a stepped bowl, the ribbon's anchor drum in its open middle, a glazed control gallery round it
  for (const [i, y, h, r, m] of [[0, 560, 14, 58, T.plate], [1, 574, 8, 66, T.orange], [2, 582, 12, 74, T.plate]]) drum(b, `bowl${i}`, [0, y + h / 2, 0], r, h, 'y', m, 8, { spin: 0 });
  hoop(b, 'gallery_floor', [0, 0], 592, 600, 76, 22, T.white, 8); hoop(b, 'gallery_glass', [0, 0], 600, 622, 88, 6, X.glass, 8); hoop(b, 'gallery_wall', [0, 0], 600, 622, 78, 4, T.plate, 8); hoop(b, 'gallery_roof', [0, 0], 622, 629, 76, 23, T.orange, 8);
  for (const i of range(8)) { const [x, z] = ring8(100, i * 45 + 22.5); b.box(`gallery_post${i}`, [x - 4, 592, z - 4], [x + 4, 630, z + 4], T.white, { origin: [x, 592, z], rotation: [0, i * 45 + 22.5, 0] }); }
  hoop(b, 'well', [0, 0], 594, 640, 60, 8, T.plate, 8); drum(b, 'pad', [0, 634, 0], 60, 10, 'y', T.hub, 8); hoop(b, 'pad_edge', [0, 0], 629, 643, 62, 6, X.hazard, 8);
  // eight clamp arms: they hold the cabin like a flower and open for the climb
  for (const i of range(8)) { const [sx, sz] = [0, 1]; void sx; b.group(`arm_root${i}`, [0, 0, 0], () => b.group(`petal${i}`, [0, 632, 86 * sz], () => {
    b.box(`petal_knuckle${i}`, [-13, 626, 78], [13, 644, 94], T.white); bar(b, `petal_low${i}`, [0, 636, 88], [0, 712, 122], 20, 14, T.orange); bar(b, `petal_mid${i}`, [0, 706, 121], [0, 782, 98], 17, 12, T.white); bar(b, `petal_top${i}`, [0, 776, 99], [0, 812, 66], 14, 10, T.orange); b.box(`petal_pad${i}`, [-9, 804, 58], [9, 818, 68], X.rubber);
    bar(b, `petal_ram${i}`, [0, 640, 80], [0, 716, 112], 6, 6, X.steel); b.box(`petal_joint${i}`, [-11, 702, 113], [11, 718, 130], T.plate);
  }), [0, i * 45, 0]); }
  // the ribbon and its two power lines, up to the station
  b.box('ribbon', [-13, 640, -1.5], [13, 2200, 1.5], X.ribbon); b.box('ribbon_up', [-13, 2200, -1.5], [13, STATION - 60, 1.5], X.ribbon);
  for (const s of [-1, 1]) { b.box(`line${s}`, [s * 30 - 1.5, 640, -1.5], [s * 30 + 1.5, 2200, 1.5], X.copper); b.box(`line_up${s}`, [s * 30 - 1.5, 2200, -1.5], [s * 30 + 1.5, STATION - 60, 1.5], X.copper); }
  // cabin: skirt, lower deck, glass deck, roof, then the drive bogie
  b.group('cabin', [0, BASE, 0], () => {
    drum(b, 'cab_heat', [0, 644, 0], 40, 8, 'y', X.tile, 12); drum(b, 'cab_skirt', [0, 654, 0], 50, 12, 'y', T.plate, 12); drum(b, 'cab_low', [0, 677, 0], 56, 34, 'y', T.white, 12); drum(b, 'cab_belt', [0, 698, 0], 59, 8, 'y', T.orange, 12);
    drum(b, 'cab_glass', [0, 716, 0], 55, 28, 'y', X.glass, 12); for (const i of range(12)) { const [x, z] = ring8(57, i * 30 + 15); b.box(`cab_rib${i}`, [x - 2.5, 700, z - 2.5], [x + 2.5, 732, z + 2.5], T.white, { origin: [x, 700, z], rotation: [0, i * 30 + 15, 0] }); }
    drum(b, 'cab_belt2', [0, 734, 0], 58, 8, 'y', T.orange, 12); drum(b, 'cab_roof', [0, 744, 0], 50, 12, 'y', T.white, 12); drum(b, 'cab_roof2', [0, 754, 0], 40, 8, 'y', T.plate, 12);
    for (const i of range(4)) { const [x, z] = ring8(56, i * 90); b.box(`cab_door${i}`, [x - 13, 662, z - 2.5], [x + 13, 692, z + 2.5], T.panel, { origin: [x, 662, z], rotation: [0, i * 90, 0] }); }
    // three pairs of rubber rollers squeeze the ribbon; a copper motor sits on the end of each axle
    for (const s of [-1, 1]) { b.box(`bogie${s}`, [s * 38 - 4, 756, -30], [s * 38 + 4, 888, 30], T.orange); b.box(`bogie_in${s}`, [s * 32 - 2, 760, -26], [s * 32 + 2, 884, 26], T.plate); }
    b.box('bogie_top', [-44, 886, -32], [-18, 896, 32], T.white); b.box('bogie_top2', [18, 886, -32], [44, 896, 32], T.white); for (const q of [-1, 1]) b.box(`bogie_bridge${q}`, [-18, 886, q * 26 - 6], [18, 896, q * 26 + 6], T.white);
    for (const k of range(3)) for (const q of [-1, 1]) { const y = 780 + k * 41, z = q * (WR + 1.6); b.group(`roller${k}${q}`, [0, y, z], () => { drum(b, `tyre${k}${q}`, [0, y, z], WR, 44, 'x', X.rubber, 12); drum(b, `hubcap${k}${q}`, [0, y, z], 9, 70, 'x', X.steel); b.box(`hubmark${k}${q}`, [-24, y - 14, z - 2.5], [24, y + 14, z + 2.5], T.orange); }); for (const s of [-1, 1]) drum(b, `motor${k}${q}${s}`, [s * 50, y, z], 13, 16, 'x', X.coil, 8); for (const s of [-1, 1]) drum(b, `motor_cap${k}${q}${s}`, [s * 60, y, z], 11, 4, 'x', T.white, 8); }
    for (const s of [-1, 1]) { bar(b, `shoe_arm${s}`, [s * 40, 892, 0], [s * 31, 916, 0], 5, 5, T.white); b.box(`shoe${s}`, [s * 30 - 4, 912, -5], [s * 30 + 4, 924, 5], X.copper); }
    for (const [i, a] of [45, 135, 225, 315].entries()) { const [x, z] = ring8(44, a); b.box(`cab_lamp_box${i}`, [x - 5, 748, z - 5], [x + 5, 758, z + 5], T.plate); b.box(`lit_cab_lamp${i}`, [x - 3, 758, z - 3], [x + 3, 761, z + 3], X.lampWarm); }
    range(4).forEach((i) => { const s = i % 2 ? 1 : -1; bolt(b, `shoe_arc${i}`, [s * 30, 918, 0], [s * (62 + (i >> 1) * 22), 956 + i * 12, 22 - i * 14], { steps: 5, jag: 12, w: 7, seed: 60 + i }); });
  });
  // current pulses that run up the lines ahead of the cabin
  for (const i of range(4)) b.group(`pulse${i}`, [0, 700, 0], () => { for (const s of [-1, 1]) { b.box(`lit_pulse${i}${s}`, [s * 30 - 4, 660, -4], [s * 30 + 4, 740, 4], X.arc); b.box(`lit_pulse_b${i}${s}`, [s * 30 - 6.5, 640, -2.5], [s * 30 + 6.5, 700, 2.5], X.arcBlue); } });
  // station, about 240 blocks up: hub, wheel, panels and a dock mouth facing down
  b.group('station', [0, STATION, 0], () => {
    drum(b, 'st_dock', [0, STATION - 50, 0], 60, 40, 'y', X.tile, 12); drum(b, 'st_hub', [0, STATION, 0], 84, 70, 'y', T.white, 12); drum(b, 'st_belt', [0, STATION, 0], 90, 20, 'y', T.orange, 12); drum(b, 'st_top', [0, STATION + 60, 0], 50, 60, 'y', T.plate, 12);
    hoop(b, 'st_wheel', [0, 0], STATION - 26, STATION + 26, 270, 48, T.white, 16); hoop(b, 'st_wheel_in', [0, 0], STATION - 12, STATION + 12, 262, 10, X.glass, 16); hoop(b, 'st_wheel_rim', [0, 0], STATION - 8, STATION + 8, 318, 7, T.orange, 16);
    for (const i of range(4)) { const a = i * 90, o = { origin: [0, STATION, 0], rotation: [0, a, 0] }; b.box(`st_spoke${i}`, [-14, STATION - 14, 80], [14, STATION + 14, 272], T.plate, o); }
    for (const s of [-1, 1]) { b.box(`st_boom${s}`, [s * 320, STATION - 6, -6], [s * 620, STATION + 6, 6], T.white); for (const q of [-1, 1]) b.box(`st_panel${s}${q}`, [s * 380, STATION - 2, q > 0 ? 14 : -134], [s * 610, STATION + 2, q > 0 ? 134 : -14], X.glass); }
  });

  meta.fx = [];
  const still = Object.fromEntries([...range(4).flatMap((i) => [`pulse${i}`, `shoe_arc${i}`]), 'freight'].map((k) => [k, { scale: () => HID }]));
  const launch = (name, F, end, g) => {
    // the climb: slow for a moment so the grip is seen, then harder and harder; the same cabin comes down at the end
    const acc = [900, 1100, 1300][g], y = (t) => (t < F ? 0 : t < end - 1.4 ? Math.min(TOP, 60 * (t - F) + acc * (t - F) ** 2) : TOP * (1 - lin(t, end - 1.4, end - 0.05)) ** 2.2), arr = F + (Math.sqrt(3600 + 4 * acc * TOP) - 60) / (2 * acc);
    const open = (t) => 34 * (ramp(t, F - 1.1, F - 0.3) - ramp(t, end - 0.35, end));
    const bones = { ...still, ...freight(0.1, 0.1 + F * 0.22, 0.1 + F * 0.5, 610, end), cabin: { position: (t) => [0, y(t), 0] } };
    for (const i of range(8)) bones[`petal${i}`] = { rotation: (t) => [open(t), 0, 0] };
    // the rollers really roll: turn = distance / radius, shown at most 50 degrees a tick; they spin up on the brake first
    for (const q of [-1, 1]) { let a = 0; const tab = range(Math.round(end * 20) + 2).map((i) => { const t = i / 20, d = ((y(t) - y(Math.max(0, t - 0.05))) / WR) * (180 / Math.PI); a += Math.max(-50, Math.min(50, d)); return a; }); for (const k of range(3)) bones[`roller${k}${q}`] = { rotation: (t) => [q * tab[Math.round(t * 20)], 0, 0] }; }
    range(4).forEach((i) => { const N = [1, 2, 4][g], a = F - 0.9 + i * 0.22; bones[`pulse${i}`] = { position: (t) => [0, 3200 * lin(t, a, a + 0.75), 0], scale: (t) => (i < N + 0 && t >= a && t < a + 0.75 ? [1 + g * 0.3, 1 + g, 1 + g * 0.3] : HID) }; bones[`shoe_arc${i}`] = { scale: (t) => strikes(t, F - 0.5, Math.min(arr, end - 1.5), i, [6, 4, 3][g]) }; });
    clip(b, name, end, bones);
    const A = [name], tr = sample(Math.min(arr, end - 1.5) - F, (u) => [0, 916 + y(F + u), 0]).map(([t, ...q]) => [t + F, ...q]), low = tr.map(([t, x, yy, z]) => [t, x, yy - 280, z]), e1 = tr.at(-1)[0];
    meta.fx.push(
      ...[-1, 1].map((s) => ({ anims: A, lit: true, t: [F - 0.4, e1], track: tr.map(([t, , yy]) => [t, s * 30, yy, 0]), dir: [s * 40, 30, 0], cone: 90, gravity: 420, life: 0.9, count: 70 + g * 110, size: [6, 2], colors: ['#ffffff', '#a8d4ff', '#4f8fe8'] })),
      // steam of the clamp rams, then the air the cabin drags out of the crown
      ...range(4).map((i) => { const [x, z] = ring8(104, i * 90 + 45); return { anims: A, t: [F - 1.1, F - 0.5], at: [x, 640, z], dir: [x * 0.7, 20, z * 0.7], cone: 20, drag: 1.4, life: 1.1, count: 14 + g * 10, size: [7, 20], colors: ['#ffffff', '#dfe5ea', '#b7c0c8'] }; }),
      { anims: A, t: [F + 0.05, F + 0.35], at: [0, 650, 0], radial: 190 + g * 90, cone: 30, dir: [0, 30, 0], drag: 1.8, life: 1.4 + g * 0.6, count: 60 + g * 110, size: [12, 30 + g * 6], colors: ['#ffffff', '#dfe5ea', '#aeb7c0'] },
      { anims: A, t: [F + 0.35, e1], track: low, spread: [40, 10, 40], life: 1 + g * 0.5, count: 60 + g * 90, size: [12, 4], colors: ['#ffffff', '#dbe6f2'] },
      { kind: 'light', anims: A, color: '#a9d2ff', track: tr.map(([t, , yy]) => [t, 0, Math.min(yy, 2000), 60]), keys: [[F - 0.6, 0], [F - 0.4, 250], [F, [450, 800, 1400][g]], [F + 0.8, [350, 700, 1300][g]], [F + 1.5, 0]] },
      { kind: 'light', anims: A, color: '#ffd9a0', at: [0, 690, 150], keys: [[F - 1.2, 0], [F - 0.9, 260 + g * 160], [F + 0.4, 260 + g * 160], [F + 1.6, 0]] });
  };
  const L = 8; clip(b, 'idle', L, { ...still, cabin: { position: (t) => [0, 0.8 * Math.sin((2 * Math.PI * t) / 4), 0] }, ...Object.fromEntries(range(8).map((i) => [`petal${i}`, { rotation: (t) => [1.6 * (1 + Math.sin((2 * Math.PI * t) / 8 + (i * Math.PI) / 4)), 0, 0] }])), shoe_arc0: { scale: (t) => on(t, [[3, 3.05], [3.15, 3.2]]) }, shoe_arc3: { scale: (t) => on(t, [[6.5, 6.55]]) } }, true);
  launch('launch', 2.8, 6, 0); launch('launch_goal', 5, 9, 1); launch('launch_stage', 8.4, 13.5, 2); void hsh;
}
