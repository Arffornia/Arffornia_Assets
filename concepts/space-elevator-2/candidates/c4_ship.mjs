// C4 Return ship: the deck is a launch pad. A ship with two side boosters leaves on fire and smoke, and lands again for the next load.
import { X, base, platform, bar, clip, drum, hoop, lattice, hsh, range, ramp, lin, sample, freight, HID, DECK } from '../lib.mjs';
const PAD = 326, BX = 90, GZ = -132, GM = 32;
export const meta = { title: 'Return ship', footprint: [21, 21], height: 70, launch: 'a reusable ship on engines, back on its pad after the trip',
  shots: { yaw: 32, ty: 33, dist: 148, idle: 2, stage: [1.4, 6.9, 8.4, 9.4, 10.3, 11.3], peak: [4.1, 7.3, 10.6], sty: 40, sdist: 178, eye: [13, 1.62, 27], look: [0, 27, 0] } };
const pol = (r, a) => [Math.sin((a * Math.PI) / 180) * r, Math.cos((a * Math.PI) / 180) * r];
const body = (b, n, x, z, y0, y1, r, m, s = 12) => drum(b, n, [x, (y0 + y1) / 2, z], r, y1 - y0, 'y', m, s);
function flame(b, id, x, z, y, r, len) { b.group(id, [x, y, z], () => { for (const [i, k, l, w] of [[0, 1, 0.42, 1], [1, 0.72, 0.72, 0.8], [2, 0.42, 1, 0.6]]) { void w; b.box(`lit_${id}_${i}`, [x - r * k, y - len * l, z - r * k], [x + r * k, y + 2, z + r * k], i === 0 ? X.flame : X.flame); } b.box(`lit_${id}_core`, [x - r * 0.35, y - len * 0.5, z - r * 1.02], [x + r * 0.35, y + 2, z + r * 1.02], X.lampWarm); }); }
export function build(b) {
  const T = base(b); platform(b, T, 124, 74);
  // launch table: a ring on six posts over a steel flame wedge, so the fire has somewhere to go
  for (const s of [-1, 1]) { b.box(`table_side${s}`, [s * 30, PAD - 26, -56], [s * 116, PAD - 12, -44], T.plate); b.box(`table_sidef${s}`, [s * 30, PAD - 26, 44], [s * 116, PAD - 12, 56], T.plate); b.box(`table_end${s}`, [s * 110, PAD - 26, -44], [s * 122, PAD - 12, 44], T.plate); b.box(`table_trim${s}`, [s * 28, PAD - 12, -58], [s * 124, PAD - 6, -42], T.orange); b.box(`table_trimf${s}`, [s * 28, PAD - 12, 42], [s * 124, PAD - 6, 58], T.orange); for (const z of [-50, 50]) for (const x of [36, 114]) { b.box(`table_post${s}${z}${x}`, [s * x - 8, DECK + 12, z - 8], [s * x + 8, PAD - 26, z + 8], T.white); b.box(`table_foot${s}${z}${x}`, [s * x - 11, DECK + 12, z - 11], [s * x + 11, DECK + 18, z + 11], T.orange); } b.box(`table_in${s}`, [s * 54, PAD - 26, -44], [s * 64, PAD - 12, 44], T.plate); }
  for (const z of [-56, 44]) b.box(`table_mid${z}`, [-30, PAD - 26.1, z], [30, PAD - 11.9, z + 12], T.plate);
  range(4).forEach((i) => { const w = 48 - i * 12; b.box(`wedge${i}`, [-w, DECK + 12 + i * 7, -40 + i * 6], [w, DECK + 19 + i * 7, 40 - i * 6], i % 2 ? X.steel : X.dark); });
  // hold-down clamps on the table: they let go at lift-off
  for (const [i, sx, sz] of [[0, 1, 1], [1, 1, -1], [2, -1, -1], [3, -1, 1]]) b.group(`hold${i}`, [sx * 40, PAD - 8, sz * 50], () => { bar(b, `hold_arm${i}`, [sx * 40, PAD - 10, sz * 50], [sx * 34, PAD + 32, sz * 41], 12, 12, T.orange); b.box(`hold_pad${i}`, [sx * 34 - 8, PAD + 28, sz * 40 - 8], [sx * 34 + 8, PAD + 38, sz * 40 + 8], T.plate); });
  // the ship
  b.group('ship', [0, PAD, 0], () => {
    for (const [i, x, z] of [[0, 0, 0], [1, 25, 0], [2, -25, 0], [3, 0, 25], [4, 0, -25]]) { drum(b, `bell_top${i}`, [x, PAD + 14, z], 8, 8, 'y', X.bell); drum(b, `bell${i}`, [x, PAD + 3, z], 11, 15, 'y', X.bell); }
    body(b, 'skirt', 0, 0, PAD + 14, PAD + 44, 48, X.tile); body(b, 'skirt_band', 0, 0, PAD + 44, PAD + 50, 50, T.orange); body(b, 'tank', 0, 0, PAD + 50, PAD + 196, 46, X.frost); for (const y of [92, 142]) body(b, `tank_hoop${y}`, 0, 0, PAD + y, PAD + y + 5, 47.4, T.trim);
    body(b, 'inter', 0, 0, PAD + 196, PAD + 226, 47, T.plate); body(b, 'inter_band', 0, 0, PAD + 226, PAD + 234, 50, T.orange); body(b, 'hold_bay', 0, 0, PAD + 234, PAD + 336, 48, T.white); body(b, 'bay_band', 0, 0, PAD + 336, PAD + 342, 50, T.orange);
    for (const [i, h, r, m] of [[0, 28, 46, X.glass], [1, 20, 41, T.white], [2, 18, 34, T.white], [3, 16, 26, T.white], [4, 14, 17, T.orange], [5, 12, 9, T.orange]]) { const y = PAD + 342 + [0, 28, 48, 66, 82, 96][i]; body(b, `nose${i}`, 0, 0, y, y + h, r, m); }
    b.box('nose_rod', [-2, PAD + 108 + 342, -2], [2, PAD + 342 + 134, 2], X.copper);
    for (const i of range(6)) { const [x, z] = pol(47, i * 60 + 30); b.box(`nose_rib${i}`, [x - 3, PAD + 340, z - 3], [x + 3, PAD + 372, z + 3], T.white, { origin: [x, PAD, z], rotation: [0, i * 60 + 30, 0] }); }
    // cargo door in front, where the freight goes in; service raceway on the back
    b.box('door', [-20, PAD + 246, 47], [20, PAD + 322, 51], T.panel); b.box('door_head', [-24, PAD + 322, 46], [24, PAD + 329, 52], T.orange); b.box('door_sill', [-24, PAD + 239, 46], [24, PAD + 246, 53], X.hazard); b.box('door_glass', [-9, PAD + 292, 51], [9, PAD + 310, 52], X.glass); b.box('raceway', [-7, PAD + 50, -52], [7, PAD + 336, -46], T.plate);
    // grid fins and landing legs, front and back, clear of the boosters
    for (const [i, a] of [30, 150, 210, 330].entries()) { const o = { origin: [0, PAD, 0], rotation: [0, a, 0] }; b.box(`fin${i}`, [-15, PAD + 203, 47], [15, PAD + 209, 80], T.girt, o); b.box(`fin_root${i}`, [-7, PAD + 199, 45], [7, PAD + 213, 54], T.orange, o); for (const x of [-15, 0, 12]) b.box(`fin_bar${i}${x}`, [x, PAD + 201, 52], [x + 3, PAD + 211, 82], T.white, o);
      b.box(`leg_shell${i}`, [-9, PAD + 52, 46], [9, PAD + 136, 53], T.plate, o); b.box(`leg_shell_t${i}`, [-6, PAD + 60, 53], [6, PAD + 126, 55], T.orange, o); }
    for (const i of range(3)) flame(b, `fire${i}`, [0, 25, -25][i], 0, PAD - 4, 12, 150 - (i ? 30 : 0));
  });
  for (const s of [-1, 1]) b.group(`booster${s}`, [s * BX, PAD, 0], () => {
    const x = s * BX; drum(b, `bo_bell${s}`, [x, PAD + 3, 0], 16, 18, 'y', X.bell); body(b, `bo_skirt${s}`, x, 0, PAD + 10, PAD + 36, 28, X.tile); body(b, `bo_band${s}`, x, 0, PAD + 36, PAD + 42, 30, T.orange); body(b, `bo_tank${s}`, x, 0, PAD + 42, PAD + 170, 26, T.white); body(b, `bo_mid${s}`, x, 0, PAD + 104, PAD + 114, 28, T.plate); body(b, `bo_band2${s}`, x, 0, PAD + 170, PAD + 178, 28, T.orange);
    for (const [i, h, r] of [[0, 18, 24], [1, 16, 18], [2, 14, 11]]) body(b, `bo_nose${s}${i}`, x, 0, PAD + 178 + [0, 18, 34][i], PAD + 178 + [18, 34, 48][i], r, i === 2 ? T.orange : T.white);
    for (const y of [60, 160]) b.box(`bo_link${s}${y}`, [s * 44, PAD + y, -7], [s * 68, PAD + y + 9, 7], T.plate); bar(b, `bo_fin${s}`, [x + s * 27, PAD + 14, 0], [x + s * 27, PAD + 60, 0], 14, 5, T.orange); void hsh;
    flame(b, `bfire${s}`, x, 0, PAD - 5, 17, 190);
  });
  // gantry: a full tower behind the pad, its own footing, two swing arms, a crane and a lightning mast on top
  b.box('gantry_footing', [-46, -2, GZ - 44], [46, 8, GZ + 44], X.conc); b.box('gantry_shoe', [-38, 8, GZ - 38], [38, 20, GZ + 38], T.orange); lattice(b, 'gantry', [0, GZ], 20, 940, GM, 9, 58, T);
  b.box('gantry_core', [-9, 20, GZ - 9], [9, 940, GZ + 9], T.plate); for (const y of [262, 430, 610, 780]) { b.box(`gantry_floor${y}`, [-GM - 6, y, GZ - GM - 6], [GM + 6, y + 7, GZ + GM + 6], T.orange); for (const s of [-1, 1]) b.box(`gantry_panel${y}${s}`, [s * (GM - 1), y + 16, GZ - 16], [s * (GM + 2), y + 80, GZ + 16], T.panel); b.box(`gantry_back${y}`, [-18, y + 16, GZ - GM - 2], [18, y + 80, GZ - GM + 1], T.panel); }
  for (const s of [-1, 1]) b.box(`gantry_tie${s}`, [s * 26 - 6, DECK + 1, GZ + GM], [s * 26 + 6, DECK + 11, -72], T.white);
  b.box('gantry_cap', [-GM - 8, 940, GZ - GM - 8], [GM + 8, 952, GZ + GM + 8], T.orange); b.box('gantry_cab', [-20, 952, GZ - 20], [20, 978, GZ + 20], T.white); b.box('gantry_cabglass', [-16, 960, GZ + 20], [16, 973, GZ + 21.5], X.glass); b.box('crane', [-7, 978, GZ - 46], [7, 990, GZ + 66], T.orange); b.box('crane_weight', [-13, 968, GZ - 62], [13, 994, GZ - 40], X.tile); b.box('crane_rope', [-1.5, 912, GZ + 54], [1.5, 978, GZ + 57], X.steel); b.box('crane_hook', [-6, 900, GZ + 49], [6, 912, GZ + 62], X.steel);
  b.box('mast_base', [-7, 978, GZ - 26], [7, 1020, GZ - 12], T.white); b.box('mast_rod', [-2.5, 1020, GZ - 21.5], [2.5, 1110, GZ - 16.5], X.copper);
  for (const [i, y, s] of [[0, PAD + 118, 1], [1, PAD + 300, -1]]) b.group(`swing${i}`, [s * 24, y, GZ + GM], () => { const x = s * 24; b.box(`swing_beam${i}`, [x - 9, y - 8, GZ + GM - 4], [x + 9, y + 8, -56], T.orange); b.box(`swing_deck${i}`, [x - 12, y + 8, GZ + GM], [x + 12, y + 11, -52], X.tread); b.box(`swing_hinge${i}`, [x - 11, y - 14, GZ + GM - 8], [x + 11, y + 16, GZ + GM + 6], T.white); b.box(`swing_head${i}`, [x - 14, y - 11, -60], [x + 14, y + 13, -46], T.plate); b.box(`swing_pipe${i}`, [x - 4, y - 14, GZ + GM], [x + 4, y - 8, -48], X.copper); });
  // fuel: two frosted tanks at the gantry's foot; copper lines climb the tower to the swing arms
  for (const s of [-1, 1]) { const x = s * 72; b.box(`fuel_foot${s}`, [x - 26, -2, GZ - 26], [x + 26, 8, GZ + 26], X.conc); body(b, `fuel_base${s}`, x, GZ, 8, 20, 22, T.plate); body(b, `fuel${s}`, x, GZ, 20, 150, 24, X.frost); for (const y of [30, 84, 138]) body(b, `fuel_hoop${s}${y}`, x, GZ, y, y + 6, 25.4, T.orange); body(b, `fuel_top${s}`, x, GZ, 150, 160, 18, T.white); b.box(`fuel_out${s}`, [Math.min(x, s * 36) + 0, 164, GZ - 3], [Math.max(x, s * 36), 170, GZ + 3], X.copper); b.box(`fuel_neck${s}`, [x - 4, 158, GZ - 4], [x + 4, 172, GZ + 4], X.copper); b.box(`fuel_line${s}`, [s * 38 - 3, 164, GZ + 10], [s * 38 + 3, (s > 0 ? PAD + 118 : PAD + 300) - 8, GZ + 16], X.copper); b.box(`fuel_bend${s}`, [s * 38 - 4, 162, GZ - 4], [s * 38 + 4, 172, GZ + 17], X.copper); }

  meta.fx = [];
  const fires = [...range(3).map((i) => `fire${i}`), 'bfire1', 'bfire-1'], none = Object.fromEntries([...fires, 'freight'].map((k) => [k, { scale: () => HID }]));
  const burn = (t, k, i) => [0.9 + 0.12 * Math.sin(t * 47 + i), k * (1 + 0.16 * Math.sin(t * 61 + i * 2)), 0.9 + 0.12 * Math.cos(t * 53 + i)];
  const launch = (name, F, end, g) => {
    // ignition a moment before release: the clamps hold until the thrust is there. Ordinary loads leave without the boosters.
    const I = F - [0.5, 0.9, 1.5][g], acc = [620, 520, 430][g], H = 5200, LAND = end + [2.6, 3, 3.4][g], y = (t) => (t < F ? 0 : t < end - 0.6 ? Math.min(H, 0.5 * acc * (t - F) ** 2 + 90 * Math.max(0, t - F - 1) ** 3) : H * (1 - lin(t, end - 0.6, LAND)) ** 2.4), up = (t) => t >= I && (y(t) < H || t > end - 0.6) && t < LAND - 0.05, B = g > 0;
    const sw = (t) => 62 * (ramp(t, I - 1.1, I - 0.2) - ramp(t, LAND + 0.1, LAND + 0.7)), shake = (t) => (t > I && t < F ? (Math.floor(t * 20) % 2 ? 0.5 : -0.5) * (1 + g * 0.5) : 0), all = LAND + 1;
    clip(b, name, all, { ...none, ...freight(0.1, 0.1 + I * 0.25, 0.1 + I * 0.55, 262, all), ship: { position: (t) => [shake(t), y(t), 0] }, ...Object.fromEntries([-1, 1].map((s) => [`booster${s}`, { position: (t) => (B ? [shake(t), y(t), 0] : [0, 0, 0]) }])),
      swing0: { rotation: (t) => [0, sw(t), 0] }, swing1: { rotation: (t) => [0, -sw(t), 0] }, ...Object.fromEntries([[0, 1, 1], [1, 1, -1], [2, -1, -1], [3, -1, 1]].map(([i, sx, sz]) => [`hold${i}`, { rotation: (t) => { const o = 38 * (lin(t, F - 0.05, F + 0.2) - ramp(t, LAND + 0.1, LAND + 0.5)); return [sz * o, 0, -sx * o * 0.8]; } }])),
      ...Object.fromEntries(range(3).map((i) => [`fire${i}`, { scale: (t) => (up(t) ? burn(t, Math.min(1, lin(t, I, F) * 0.6 + 0.25 + lin(t, F, F + 1) * 0.5) * (0.8 + g * 0.15), i) : HID) }])), ...Object.fromEntries([-1, 1].map((s) => [`bfire${s}`, { scale: (t) => (B && up(t) ? burn(t, Math.min(1, lin(t, I, F) * 0.6 + 0.25 + lin(t, F, F + 1) * 0.5), s) : HID) }])) });
    const A = [name], out = Math.min(end - 0.6, F + 4), clear = F + Math.sqrt((2 * 420) / acc), tr = sample(out - F, (u) => [0, PAD - 40 + y(F + u), 0]).map(([t, ...q]) => [t + F, ...q]), S = [1, 1.35, 1.7][g], smoke = ['#fff1d0', '#e9e4dc', '#c2bfba', '#9b9995'];
    meta.fx.push(
      // fire hits the wedge and is thrown out under the table, then smoke rolls off the platform and over the ground
      ...[[0, 1], [0, -1], [1, 0], [-1, 0]].map(([x, z]) => ({ anims: A, lit: true, t: [I, clear], at: [x * 60, DECK + 34, z * 46], spread: [z ? 60 : 6, 10, z ? 6 : 30], dir: [x * 330, -10, z * 330], drag: 2.2, life: 0.55, count: Math.round(70 * S * (clear - I)), size: [20, 6], colors: ['#fffbe0', '#ffc248', '#ee6a14', '#7a3a20'] })),
      ...[[0, 1], [0, -1], [1, 0], [-1, 0]].map(([x, z]) => ({ anims: A, t: [I + 0.1, clear + 0.5], at: [x * 118, DECK + 24, z * 88], spread: [z ? 80 : 8, 12, z ? 8 : 50], dir: [x * 210 * S, 6, z * 210 * S], cone: 46, gravity: 120, drag: 0.85, life: 2.6 + g * 1.2, count: Math.round(210 * S * S), size: [12, 34 * S], colors: smoke })),
      { anims: A, t: [F + 0.15, out], track: tr.map(([t, x, yy, z]) => [t, x, yy - 70, z]), spread: [B ? 60 : 16, 14, 14], radial: 16, dir: [0, -60, 0], drag: 1, life: 2.4 + g * 0.8, count: Math.round(300 * S * S), size: [16, 32 * S], colors: ['#ffe3a8', '#efe9df', '#cbc8c3', '#a9a7a3'] },
      { anims: A, lit: true, t: [I, out], track: [[I, 0, PAD - 40, 0], ...tr], spread: [B ? 80 : 26, 10, 12], cone: 60, dir: [0, -240, 0], life: 0.4, count: Math.round(90 * S * (out - I)), size: [14, 4], colors: ['#fffbe0', '#ffc248', '#e2560f'] },
      // steam from the umbilicals as the arms let go
      ...[[24, 118], [-24, 300]].map(([x, h]) => ({ anims: A, t: [I - 1.1, I - 0.1], at: [x, PAD + h, -52], dir: [x, -20, 30], cone: 26, drag: 1.2, life: 1.2, count: 30, size: [5, 20], colors: ['#ffffff', '#e6eef2', '#c6d2da'] })),
      { anims: A, t: [LAND - 0.7, LAND + 0.1], at: [0, DECK + 26, 0], radial: 260, drag: 1.6, dir: [0, 10, 0], cone: 20, life: 1.4, count: 90, size: [14, 34], colors: smoke },
      { kind: 'light', anims: A, color: '#ffc080', track: [[I, 0, DECK + 60, 110], ...tr.map(([t, , yy]) => [t, 0, Math.min(yy, 2200), 110])], keys: [[I, 0], [I + 0.25, 360 * S], [F, 520 * S], [F + 2, 800 * S], [out, 600]] },
      { kind: 'light', anims: A, color: '#ffb070', at: [0, 150, 230], keys: [[I, 0], [I + 0.3, 110 * S], [clear, 150 * S], [clear + 1.6, 0]] });
  };
  const L = 8; clip(b, 'idle', L, { ...none, swing0: { rotation: () => [0, 0, 0] }, ship: { position: () => [0, 0, 0] } }, true);
  // cold tanks breathe: vents on the ship and on the fuel tanks
  meta.fx.push(...[[44, PAD + 190, 20, 40], [-40, PAD + 60, 30, -30]].map(([x, yy, z, dx], i) => ({ anims: ['idle'], t: [i * 3, i * 3 + 5], at: [x, yy, z], dir: [dx, -14, 12], cone: 8, drag: 0.7, life: 1.8, count: 34, size: [4, 15], colors: ['#ffffff', '#e8f0f4', '#ccd8df'] })), ...[-1, 1].map((s) => ({ anims: ['idle'], t: [2 + s, 5 + s], at: [s * 72, 162, GZ], dir: [s * 10, 26, 0], cone: 6, life: 1.6, count: 16, size: [4, 12], colors: ['#ffffff', '#dfe8ed'] })));
  launch('launch', 3, 5, 0); launch('launch_goal', 5.6, 8.4, 1); launch('launch_stage', 8.6, 12.6, 2);
}
