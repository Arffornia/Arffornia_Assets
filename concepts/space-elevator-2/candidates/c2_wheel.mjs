// C2 Great wheel: a geared wheel 29 blocks across whirls the capsule and lets it go straight up a guide tower.
import { X, base, platform, bar, clip, drum, lattice, range, rim, ramp, lin, sample, freight, HID, DECK } from '../lib.mjs';
const CX = 0, CY = 522, RO = 204, RC = 230, MX = 292, GR = 80, GN = 40, PN = 10, PR = 20, PA = (225 * Math.PI) / 180, PX = CX + (GR + PR) * Math.cos(PA), PY = CY + (GR + PR) * Math.sin(PA);
export const meta = { title: 'Great wheel', footprint: [36, 21], height: 72, launch: 'thrown by a wheel, straight up a guide tower',
  shots: { yaw: 22, ty: 34.5, tx: 2, dist: 152, idle: 19.2, stage: [1.2, 5.5, 8.3, 8.75, 8.93, 9.9], peak: [2.72, 5.35, 9.1], sty: 43, sdist: 186, eye: [-4, 1.62, 31], look: [2, 24, 0] } };
const at = (a, r) => [CX + Math.cos((a * Math.PI) / 180) * r, CY + Math.sin((a * Math.PI) / 180) * r];
// spur gear along z; tooth 0 points at `phase` degrees
function spur(b, n, [x, y], z0, z1, r, N, phase, body, tooth) {
  const w = ((Math.PI * r) / N) * 0.9, zm = (z0 + z1) / 2;
  drum(b, `${n}_body`, [x, y, zm], r - 5, z1 - z0 - 2, 'z', body, 16);
  for (const i of range(N)) b.box(`${n}_t#${i + 1}`, [x + r - 8, y - w / 2, z0 + (i % 2) * 0.03], [x + r + 3.6, y + w / 2, z1 - (i % 2) * 0.03], tooth, { origin: [x, y, zm], rotation: [0, 0, phase + (360 * i) / N] });
}
function capsule(b, T, id, x, y) {
  b.box(`${id}_body`, [x - 15, y - 24, -15], [x + 15, y + 20, 15], T.white); b.box(`${id}_belt`, [x - 16.4, y - 12, -16.4], [x + 16.4, y - 4, 16.4], T.orange); b.box(`${id}_glass`, [x - 9, y + 1, 15], [x + 9, y + 14, 16], X.glass); b.box(`${id}_glassb`, [x - 9, y + 1, -16], [x + 9, y + 14, -15], X.glass);
  b.box(`${id}_n1`, [x - 11, y + 20, -11], [x + 11, y + 29, 11], T.orange); b.box(`${id}_n2`, [x - 6, y + 29, -6], [x + 6, y + 37, 6], T.white); b.box(`${id}_heat`, [x - 13, y - 29, -13], [x + 13, y - 24, 13], X.tile); drum(b, `${id}_bell`, [x, y - 33, 0], 8, 9, 'y', X.bell);
}
export function build(b) {
  const T = base(b); platform(b, T, 104, 84);
  // two A frames carry the axle, wide apart so the wheel shows between them
  for (const s of [-1, 1]) {
    const z = s * 50; for (const q of [-1, 1]) { bar(b, `frame${s}${q}`, [q * 90, DECK + 10, s * 66], [q * 13, CY, z], 22, 18, T.white); b.box(`frame_shoe${s}${q}`, [q * 90 - 18, DECK + 12, s * 66 - 15], [q * 90 + 18, DECK + 30, s * 66 + 15], T.orange); for (const u of [0.3, 0.62]) { const y = DECK + 12 + u * 230, x = q * (90 - 77 * u); b.box(`frame_band${s}${q}${u}`, [x - 16, y, s * (66 - 16 * u) - 12], [x + 16, y + 9, s * (66 - 16 * u) + 12], T.plate); } }
    b.box(`frame_tie${s}`, [-62, 364, s * 60 - 6], [62, 376, s * 60 + 6], T.orange); b.box(`frame_tie2${s}`, [-40, 430, s * 55 - 5], [40, 438, s * 55 + 5], T.plate);
    drum(b, `bearing${s}`, [CX, CY, z], 34, 22, 'z', T.plate, 12); drum(b, `bearing_ring${s}`, [CX, CY, z], 28, 27, 'z', T.orange, 12); b.box(`bearing_cap${s}`, [-24, CY + 30, z - 9], [24, CY + 40, z + 9], T.white);
  }
  b.group('wheel', [CX, CY, 0], () => {
    drum(b, 'axle', [CX, CY, 4], 13, 160, 'z', X.steel); drum(b, 'hub', [CX, CY, 0], 36, 44, 'z', T.white, 12); drum(b, 'hub_ring', [CX, CY, 0], 28, 50, 'z', T.orange, 12);
    for (const s of [-1, 1]) { rim(b, `rim${s}`, [CX, CY], s > 0 ? 12 : -24, s > 0 ? 24 : -12, RO - 24, 24, (i) => (i % 3 === 0 ? T.plate : T.panel), 24); rim(b, `rim_edge${s}`, [CX, CY], s > 0 ? 24 : -27, s > 0 ? 27 : -24, RO - 8, 6, T.orange, 24); }
    rim(b, 'rim_web', [CX, CY], -12, 12, RO - 18, 12, T.girt, 24);
    for (const i of range(8)) { if (i === 2 || i === 6) continue; const a = i * 45, [x, y] = at(a, RO - 20), [x0, y0] = at(a, 30); for (const s of [-1, 1]) bar(b, `spoke${i}${s}`, [x0, y0, s * 18], [x, y, s * 18], 9, 7, T.white); for (const r of [82, 134]) { const [p, q] = at(a, r); b.box(`spoke_tie${i}${r}`, [p - 5, q - 5, -21], [p + 5, q + 5, 21], T.plate, { origin: [p, q, 0], rotation: [0, 0, a] }); } }
    // the throwing arm and, on the other side, the slide of its counterweight
    b.box('arm', [-13, CY - RO + 4, -21], [13, CY - 26, 21], T.orange); b.box('arm_face', [-8, CY - RO + 24, -23], [8, CY - 40, 23], T.plate);
    for (const x of [-15, 11]) b.box(`slide${x}`, [x, CY + 28, -10], [x + 4, CY + RO - 14, 10], X.steel);
    b.group('weight', [0, CY + 146, 0], () => { b.box('weight_block', [-30, CY + 118, -28], [30, CY + 174, 28], X.tile); for (const y of [122, 162]) b.box(`weight_band${y}`, [-32, CY + y, -30], [32, CY + y + 8, 30], T.orange); });
    b.box('cradle_seat', [-21, CY - RO - 3, -19], [21, CY - RO + 5, 19], T.plate);
    for (const s of [-1, 1]) b.group(`claw${s}`, [s * 19, CY - RO, 0], () => { b.box(`claw_arm${s}`, [s * 17, CY - RC - 20, -8], [s * 23, CY - RO + 3, 8], T.orange); b.box(`claw_tip${s}`, [s * 13, CY - RC - 26, -8], [s * 23, CY - RC - 20, 8], T.plate); });
    b.group('cap', [0, CY - RC, 0], () => b.group('cap_t', [0, CY - RC, 0], () => capsule(b, T, 'cap', 0, CY - RC), [0, 0, 90]));
    spur(b, 'gear', [CX, CY], 70, 84, GR, GN, 0, T.white, X.steel); drum(b, 'gear_ring', [CX, CY, 77], 58, 15, 'z', T.plate, 16); drum(b, 'gear_hub', [CX, CY, 78], 24, 20, 'z', T.orange, 12);
    for (const i of range(6)) { const [x, y] = at(i * 60 + 30, 42); drum(b, `gear_bolt${i}`, [x, y, 78], 5, 18, 'z', X.steel); }
  });
  // drive: a copper-wound motor on its own column turns the pinion that turns the great gear (4 to 1)
  const [px, py] = [PX, PY]; b.box('motor_col', [px - 26, DECK + 12, 56], [px + 26, py - 30, 98], T.plate); b.box('motor_band', [px - 28, 330, 54], [px + 28, 340, 100], T.orange); b.box('motor_seat', [px - 30, py - 34, 54], [px + 30, py - 26, 112], T.white);
  drum(b, 'motor', [px, py, 108], 25, 32, 'z', X.coil, 12); drum(b, 'motor_end', [px, py, 127], 27, 7, 'z', T.orange, 12); drum(b, 'motor_front', [px, py, 90], 27, 5, 'z', T.white, 12); b.box('motor_box', [px - 38, py - 14, 98], [px - 24, py + 14, 118], T.panel);
  bar(b, 'motor_feed', [px - 32, py - 14, 108], [-92, DECK + 12, 78], 6, 6, X.copper); bar(b, 'motor_feed2', [-92, DECK + 4, 86], [-60, 214, 60], 6, 6, X.copper);
  b.group('pinion', [px, py, 77], () => { spur(b, 'pinion', [px, py], 70, 84, PR, PN, 225 + 180 + 18, T.orange, X.steel); drum(b, 'pinion_hub', [px, py, 78], 7, 22, 'z', X.steel); });
  // brake: two pads on the rim, held by the left A frame
  for (const s of [-1, 1]) { b.box(`brake_pad${s}`, [-208, CY - 16, s * 27.5], [-176, CY + 16, s * 34], X.rubber); b.box(`brake${s}`, [-212, CY - 20, s * 34], [-172, CY + 20, s * 46], T.orange); bar(b, `brake_arm${s}`, [-184, CY, s * 46], [-10, CY - 4, s * 52], 12, 10, T.white); bar(b, `brake_arm2${s}`, [-180, CY - 14, s * 46], [-50, 376, s * 58], 8, 8, T.plate); }
  // guide tower: it stands on its own footing, tied to the axle, and holds the open barrel above the wheel's right side
  b.box('mast_footing', [MX - 44, -2, -44], [MX + 44, 8, 44], X.conc); b.box('mast_shoe', [MX - 32, 8, -32], [MX + 32, 20, 32], T.orange); b.box('mast_beam', [170, -2, -10], [MX - 44, 5, 10], X.conc);
  lattice(b, 'mast', [MX, 0], 20, 600, 26, 8, 52, T); lattice(b, 'mast_top', [MX, 0], 612, 1080, 22, 7, 46, T); b.box('mast_mid', [MX - 32, 600, -32], [MX + 32, 612, 32], T.orange); b.box('mast_gallery', [MX - 38, 594, -38], [MX + 38, 600, 38], T.plate);
  b.box('mast_core', [MX - 7, 20, -7], [MX + 7, 1080, 7], T.plate); b.box('mast_head', [MX - 28, 1080, -28], [MX + 28, 1094, 28], T.orange); b.box('mast_head2', [MX - 18, 1094, -18], [MX + 18, 1110, 18], T.white); b.box('mast_rod', [MX - 3, 1110, -3], [MX + 3, 1140, 3], X.copper);
  for (const s of [-1, 1]) { bar(b, `mast_stay${s}`, [30, CY + 30, s * 50], [MX - 20, 604, s * 34], 10, 10, T.orange); bar(b, `mast_stay_low${s}`, [84, DECK + 14, s * 70], [MX - 24, 420, s * 26], 9, 9, T.white); }
  for (const s of [-1, 1]) for (const q of [-1, 1]) b.box(`barrel_rail${s}${q}`, [RC + s * 21 - 3, 640, q * 21 - 3], [RC + s * 21 + 3, 1070, q * 21 + 3], X.steel);
  range(7).forEach((i) => { const y = 640 + i * 70, m = i % 2 ? T.white : T.orange, g = i === 0 ? 10 : 6; for (const q of [-1, 1]) { b.box(`barrel_a${i}${q}`, [RC - 30, y, q * 27 - 4], [RC + 30, y + g + 4, q * 27 + 4], m); b.box(`barrel_b${i}${q}`, [RC + q * 27 - 4, y + 0.1, -23], [RC + q * 27 + 4, y + g + 3.9, 23], m); } b.box(`barrel_link${i}`, [RC + 30, y + 1, -12], [MX - 14, y + 9, 12], T.plate); });
  // the barrel's back is clad, its front open so the capsule shows; the muzzle opens in four leaves
  range(6).forEach((i) => { const y = 656 + i * 70; b.box(`barrel_back${i}`, [RC - 18, y, -30], [RC + 18, y + 52, -25], T.panel); b.box(`barrel_side${i}`, [RC - 30, y + 6, -18], [RC - 25, y + 46, 18], i % 2 ? X.coil : T.panel); });
  for (const [i, ax, az] of [[0, 1, 0], [1, -1, 0], [2, 0, 1], [3, 0, -1]]) { bar(b, `muzzle${i}`, [RC + ax * 27, 1070, az * 27], [RC + ax * 46, 1124, az * 46], ax ? 8 : 40, ax ? 40 : 8, T.white); bar(b, `muzzle_tip${i}`, [RC + ax * 46, 1124, az * 46], [RC + ax * 51, 1138, az * 51], ax ? 9 : 42, ax ? 42 : 9, T.orange); }
  for (const s of [-1, 1]) for (const q of [-1, 1]) for (const y of [120, 330]) b.box(`mast_plate${s}${q}${y}`, [MX + s * 27 - 1.5, y, q * 12 - 9], [MX + s * 27 + 1.5, y + 90, q * 12 + 9], T.panel);
  for (const q of [-1, 1]) for (const s of [-1, 1]) bar(b, `barrel_mouth${q}${s}`, [RC + s * 24, 642, q * 24], [RC + s * 36, 606, q * 36], 6, 6, T.orange);
  b.group('flyer', [RC, CY, 0], () => { capsule(b, T, 'fly', RC, CY); b.group('burn', [RC, CY - 37, 0], () => { b.box('lit_burn', [RC - 6, CY - 100, -6], [RC + 6, CY - 37, 6], X.flame); b.box('lit_burn2', [RC - 9, CY - 72, -9], [RC + 9, CY - 37, 9], X.flame); }); });

  meta.fx = [];
  const launch = (name, F, end, g) => {
    const n = [2, 5, 11][g], s0 = [0.9, 1.4, 1.8][g], T1 = 90 + 360 * n, p = 2.6, w = (p * T1) / (F - s0), D = end - 1.1 - F, stop = Math.ceil((T1 + (w * D) / 3) / 360) * 360, V = w * (Math.PI / 180) * RC;
    const th = (t) => (t < s0 ? 0 : t < F ? T1 * ((t - s0) / (F - s0)) ** p : T1 + (stop - T1) * (1 - (1 - lin(t, F, end - 1.1)) ** 3)), y = (t) => V * (t - F) + 1500 * (t - F) ** 2, fired = (t) => t >= F - 1e-6 && t < end - 1;
    const load = freight(0.05, 0.05 + s0 * 0.45, s0, 262, end);
    clip(b, name, end, { ...load, wheel: { rotation: (t) => [0, 0, th(t)] }, pinion: { rotation: (t) => [0, 0, -th(t) * (GN / PN)] },
      weight: { position: (t) => [0, -70 * (lin(t, F, F + 0.12) - ramp(t, end - 1, end - 0.1)), 0] }, cap: { scale: (t) => (fired(t) ? HID : [1, 1, 1]), position: (t) => [0, t < F ? 0 : -60 * (1 - ramp(t, end - 1, end - 0.15)), 0] },
      'claw-1': { rotation: (t) => [0, 0, -55 * (lin(t, F - 0.05, F + 0.05) - ramp(t, end - 0.2, end))] }, claw1: { rotation: (t) => [0, 0, 55 * (lin(t, F - 0.05, F + 0.05) - ramp(t, end - 0.2, end))] },
      flyer: { scale: (t) => (fired(t) && y(t) < 7000 ? [1, 1, 1] : HID), position: (t) => [0, t < F ? 0 : Math.min(7000, y(t)), 0] }, burn: { scale: (t) => (t > F + 0.1 ? [1 + g * 0.35, 1 + g * 0.7 + 0.25 * Math.sin(t * 40), 1 + g * 0.35] : HID) } });
    const A = [name], tr = sample(1.2, (u) => [RC, CY - 60 + V * u + 1500 * u * u, 0]).map(([t, ...q]) => [t + F, ...q]), rimAt = (a, r) => sample(F - s0, (u) => { const [x, yy] = at(-90 + a + th(u + s0), r); return [x, yy, 0]; }, 0.02).map(([t, ...q]) => [t + s0, ...q]);
    meta.fx.push(
      // air torn off the arm: it starts when the wheel is really fast
      { anims: A, t: [s0 + (F - s0) * 0.62, F], track: rimAt(-8, RC), spread: 8, life: 0.5 + g * 0.1, count: 150 + g * 130, size: [20 + g * 3, 5], colors: ['#ffffff', '#dfe8f1', '#b9c6d4'] },
      { anims: A, t: [F + 0.02, F + 0.75], track: tr, spread: 7, radial: 24, drag: 2, life: 1.3 + g * 0.7, count: 90 + g * 110, size: [10, 26 + g * 9], colors: ['#ffffff', '#e4e8ee', '#a9b0ba'] },
      { anims: A, lit: true, t: [F + 0.1, F + 0.7], track: tr, spread: 5, cone: 40, life: 0.45, count: 50 + g * 60, size: [12, 3], colors: ['#fffbe0', '#ffc248', '#e2560f'] },
      { anims: A, t: [F + 0.13, F + 0.18], at: [RC, 1140, 0], radial: 210 + g * 130, cone: 26, drag: 2.6, life: 0.9 + g * 0.5, count: 50 + g * 50, size: [11, 20 + g * 8], colors: ['#ffffff', '#dfe6ee', '#b4bfcc'] },
      // the gear mesh throws sparks under the load and the motor's winding arcs over
      { anims: A, lit: true, t: [s0 + (F - s0) * 0.35, F], at: [PX + 14, PY + 14, 80], dir: [-120, 60, 50], cone: 90, gravity: 380, life: 0.7, count: 60 + g * 130, size: [6, 2], colors: ['#fff3c0', '#ffae35', '#d9480f'] },
      { kind: 'light', anims: A, color: '#ffc36a', at: [PX, PY + 20, 170], keys: [[s0, 0], [F, [250, 500, 900][g]], [F + 0.4, 0]] },
      // the brake: sparks and rubber smoke at the pads
      ...[-1, 1].map((s) => ({ anims: A, lit: true, t: [F + 0.25, F + D * 0.7], at: [-192, CY - 18, s * 26], dir: [20, -190, s * 60], cone: 60, gravity: 300, life: 0.6, count: 40 + g * 60, size: [4, 1.5], colors: ['#fff3c0', '#ffae35', '#d9480f'] })),
      { anims: A, t: [F + 0.3, F + D * 0.8], at: [-192, CY + 12, 0], spread: [10, 6, 26], dir: [-20, 60, 0], drag: 0.6, life: 1.6, count: 26 + g * 30, size: [8, 22], colors: ['#5a5a5e', '#7d7d82', '#a5a5aa'] },
      { kind: 'light', anims: A, color: '#ffc36a', track: tr.map(([t, x, yy]) => [t, x, Math.min(yy, 1500), 40]), keys: [[F, 0], [F + 0.12, [500, 1000, 1900][g]], [F + 0.5, [300, 800, 1500][g]], [F + 1.1, 0]] });
  };
  const L = 24; clip(b, 'idle', L, { wheel: { rotation: (t) => [0, 0, (360 * t) / L] }, pinion: { rotation: (t) => [0, 0, (-360 * 4 * t) / L] }, flyer: { scale: () => HID }, burn: { scale: () => HID }, freight: { scale: () => HID } }, true);
  launch('launch', 2.6, 5, 0); launch('launch_goal', 5.2, 8.2, 1); launch('launch_stage', 8.8, 13, 2);
}
