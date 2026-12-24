// C1 Lightning fork: two giant copper-lined prongs, charged by four capacitor stacks on the ground, fire a dart between them.
import { X, base, platform, bar, bolt, clip, drum, hsh, range, ramp, lin, pulse, strikes, on, sample, freight, HID, DECK } from '../lib.mjs';
const Y0 = 268, TOP = 1110, LEAN = 0.62, tan = Math.tan((LEAN * Math.PI) / 180), IN = 30, inner = (y) => IN + (y - Y0) * tan;
export const meta = { title: 'Lightning fork', footprint: [21, 21], height: 73, launch: 'electromagnetic shot between two rails',
  shots: { yaw: 28, ty: 35, dist: 152, idle: 2.2, stage: [1.4, 5.8, 7.9, 8.6, 8.75, 9.6], peak: [2.8, 5.1, 8.65], sty: 41, sdist: 176 } };
// section: from, to, width (x), depth (z)
const SEC = [[Y0, 440, 58, 92], [440, 620, 49, 76], [620, 790, 40, 62], [790, 940, 32, 50], [940, 1050, 25, 40]];
const LAD = ['a', 'b', 'c', 'd'];
const CAPS = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
function prong(b, T, s) {
  const id = s > 0 ? 'e' : 'w', rot = { origin: [s * IN, Y0, 0], rotation: [0, 0, -s * LEAN] }, box = (n, x0, y0, z0, x1, y1, z1, m) => b.box(`prong_${id}_${n}`, [s * x0, y0, z0], [s * x1, y1, z1], m, rot);
  b.group(`prong_${id}`, [s * 34, Y0, 0], () => {
    box('rail', IN, Y0, -7, IN + 5, TOP - 10, 7, X.copper);
    for (const y of range(17)) for (const q of [-1, 1]) box(`clamp${y}${q}`, IN + 0.6, Y0 + 22 + y * 48, q > 0 ? 7 : -11, IN + 6, Y0 + 30 + y * 48, q > 0 ? 11 : -7, T.trim);
    SEC.forEach(([a, c, w, d], k) => {
      const x0 = IN + 5, x1 = x0 + w - 5, z = d / 2;
      box(`core${k}`, x0, a, -z, x1, c, z, T.plate);
      box(`collar${k}`, x0 - 1, c - 9, -z - 3, x1 + 3, c + 3, z + 3, T.orange); box(`collarcap${k}`, x0, c + 3, -z - 1, x1 + 1, c + 6, z + 1, T.trim);
      box(`shoulder${k}`, x0, a + 6, -z - 2, x1 + 2, a + 16, z + 2, T.hub);
      const h = (c - a - 32) / 2;
      for (const j of [0, 1]) { const y = a + 19 + j * (h + 4), coilRow = k < 4 && j === 0;
        if (coilRow) { box(`coil${k}`, x0 + 1, y + 4, -z - 4, x1 + 5, y + h - 6, z + 4, X.coil); for (const e of [y, y + h - 6]) box(`flange${k}${e}`, x0, e, -z - 5.5, x1 + 6.5, e + 5, z + 5.5, T.white); }
        else { box(`face${k}${j}`, x1, y, -z + 5, x1 + 1.6, y + h, z - 5, T.panel); for (const q of [-1, 1]) box(`cheek${k}${j}${q}`, x0 + 5, y, q > 0 ? z : -z - 1.4, x1 - 4, y + h, q > 0 ? z + 1.4 : -z, T.panel); } }
      // the feed bar of the windings, on the rear outer corner
      box(`bus${k}`, x1 + 1, a + 2, -z + 1, x1 + 5, c - 9, -z + 5, X.copper);
    });
    // the head: a white claw, a swept horn on the outside and a stack of copper electrodes the arcs jump from
    box('head', IN + 3, 1056, -17, IN + 27, 1086, 17, T.white); box('headband', IN + 1, 1066, -19, IN + 29, 1073, 19, T.orange); box('neck', IN + 6, 1086, -9, IN + 20, 1096, 9, X.dark);
    for (const [k, y, q] of [[0, 1096, 12], [1, 1102, 16], [2, 1112, 16], [3, 1122, 12]]) box(`ball${k}`, IN + 13 - q, y, -q, IN + 13 + q, y + (k === 2 ? 10 : 6) + (k === 1 ? 4 : 0), q, X.copper);
    box('spike', IN + 10.5, 1128, -2.5, IN + 15.5, 1160, 2.5, X.steel);
    for (const q of [-1, 1]) { const p0 = [s * (IN + 28), 900, q * 13], p1 = [s * (IN + 62), 1060, q * 17]; bar(b, `prong_${id}_horn${q}`, p0, p1, 13, 9, T.white); bar(b, `prong_${id}_horntip${q}`, p1, [s * (IN + 70), 1098, q * 18], 9, 7, T.orange); }
    b.box(`prong_${id}_hornbar`, [s * (IN + 40), 1004, -14], [s * (IN + 52), 1014, 14], T.orange);
  });
}
export function build(b) {
  const T = base(b);
  platform(b, T, 94, 54);
  for (const s of [-1, 1]) prong(b, T, s);
  // rear yokes hold the prongs apart; the front stays open so the dart is always in view
  SEC.slice(0, 4).forEach(([, c, w, d], k) => {
    const y = c - 22, x = inner(y) + w, z = -d / 2;
    b.box(`yoke${k}`, [-x + 4, y, z - 20], [x - 4, y + 18, z - 8], T.orange); b.box(`yoke_rib${k}`, [-x + 9, y + 4, z - 22], [x - 9, y + 14, z - 20], T.plate); b.box(`yoke_key${k}`, [-8, y - 3, z - 23], [8, y + 21, z - 7], T.white);
    for (const s of [-1, 1]) { b.box(`yoke_arm${k}${s}`, [s * (x - 14), y + 1, z - 10], [s * (x - 2), y + 17, z + 6], T.white); bar(b, `yoke_stay${k}${s}`, [s * 4, y - 2, z - 14], [s * (x - 10), y - 44 + k * 4, z - 5], 5, 5, T.girt); }
  });
  // breech: the cradle the dart waits in, fed from the shaft below
  for (const q of [-1, 1]) { b.box(`cradle${q}`, [-24, Y0, q * 24 - 5], [24, Y0 + 14, q * 24 + 5], T.white); b.box(`cradle_lip${q}`, [-22, Y0 + 14, q * 24 - 3], [22, Y0 + 18, q * 24 + 3], X.hazard); }
  // capacitor stacks: glass jar, copper plates, a weighted electrode on top that lifts as the charge builds
  CAPS.forEach(([sx, sz], i) => {
    const x = sx * 127, z = sz * 56, n = `cap${i}`;
    b.box(`${n}_foot`, [x - 23, 0, z - 23], [x + 23, 10, z + 23], T.plate); b.box(`${n}_trim`, [x - 20, 10, z - 20], [x + 20, 17.2, z + 20], T.orange);
    for (const k of range(5)) { drum(b, `${n}_can${k}`, [x, 23 + k * 16, z], 16, 12, 'y', k % 2 ? T.white : X.coil); drum(b, `${n}_fin${k}`, [x, 31 + k * 16, z], 19, 4, 'y', T.plate); }
    for (const [ax, az] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) b.box(`${n}_rod${ax}${az}`, [x + ax * 18 - 1.5, 14, z + az * 18 - 1.5], [x + ax * 18 + 1.5, 128, z + az * 18 + 1.5], X.steel);
    b.box(`${n}_cap`, [x - 21, 128, z - 21], [x + 21, 133, z + 21], T.hub); drum(b, `${n}_gland`, [x, 137, z], 9, 8, 'y', X.copper);
    b.group(`${n}_plate`, [x, 110, z], () => { drum(b, `${n}_ram`, [x, 100, z], 5, 14, 'y', X.steel); drum(b, `${n}_weight`, [x, 107, z], 15, 8, 'y', T.orange); });
    bar(b, `${n}_feed`, [x - sx * 4, 138, z], [sx * 57, 236, sz * 34], 6, 6, X.copper); for (const u of [0.15, 0.5, 0.85]) { const p = [x - sx * 4 + (sx * 57 - x + sx * 4) * u, 138 + 98 * u, z + (sz * 34 - z) * u]; b.box(`${n}_ins${u}`, p.map((v) => v - 5), p.map((v) => v + 5), T.white); }
    b.box(`${n}_socket`, [sx * 52, 228, sz * 27], [sx * 62, 244, sz * 41], T.white);
    bolt(b, `cap_arc${i}`, [x, 142, z], [x + sx * 16, 128, z + sz * 16], { steps: 4, jag: 6, w: 1.6, seed: i + 3 });
  });
  b.group('dart', [0, 330, 0], () => {
    b.box('dart_tail', [-14, 270, -14], [14, 280, 14], X.tile); b.box('dart_body', [-19, 280, -19], [19, 352, 19], T.white); b.box('dart_core', [-16, 284, -22], [16, 348, 22], T.panel); b.box('dart_belt', [-20.5, 298, -23.5], [20.5, 308, 23.5], T.orange); b.box('dart_belt2', [-20.5, 340, -23.5], [20.5, 346, 23.5], T.orange);
    b.box('dart_glass', [-11, 314, 22], [11, 334, 23], X.glass); b.box('dart_n1', [-16, 352, -17], [16, 372, 17], T.white); b.box('dart_n2', [-12, 372, -13], [12, 390, 13], T.orange); b.box('dart_n3', [-7, 390, -8], [7, 406, 8], T.white); b.box('dart_n4', [-3, 406, -3], [3, 420, 3], X.copper);
    for (const s of [-1, 1]) { b.box(`dart_shoe${s}`, [s * 19, 286, -8], [s * 29, 342, 8], X.copper); b.box(`dart_shoecap${s}`, [s * 19, 310, -10], [s * 27, 318, 10], T.white); b.box(`dart_fin${s}`, [-2.5, 272, s * 22], [2.5, 312, s * 31], T.orange); }
  });
  for (const [i, v] of LAD.entries()) b.group(`ladder_${v}`, [0, 0, 0], () => bolt(b, `ladder_${v}_in`, [-IN, 0, 0], [IN, 6, 0], { steps: 7, jag: 10, w: 9, seed: 5 + i * 7 }));
  const xt = inner(1110) - 2; range(3).forEach((i) => bolt(b, `tip${i}`, [-xt, 1114, 0], [xt, 1114, 0], { steps: 7, jag: 14, w: 7, seed: 21 + i }));
  range(4).forEach((i) => { const y = 420 + i * 170; bolt(b, `cross${i}`, [-inner(y), y, 6], [inner(y + 70), y + 70, 6], { steps: 7, jag: 15, w: 9, seed: 31 + i }); });
  range(3).forEach((i) => bolt(b, `sky${i}`, [0, 1120, 0], [(i - 1) * 60, 2300, (i - 1) * 40], { steps: 24, jag: 26, w: 9, seed: 41 + i }));
  b.group('trace', [0, 300, 0], () => { b.box('lit_trace', [-7, 300, -7], [7, 1900, 7], X.arc); b.box('lit_trace_b', [-12, 300, -3], [12, 1900, 3], X.arcBlue); });

  meta.fx = [];
  const fly = (F) => (t) => 40 * Math.max(0, t - F) + 21000 * Math.max(0, t - F) ** 2;
  const launch = (name, F, end, g) => {
    const y = fly(F), arcs = [[1.6, 0], [2.6, 0.5], [3.4, 1]][g], q0 = F - arcs[0], splay = (t) => (t < F ? 0.25 * lin(t, q0, F) : 1.5 * Math.exp(-3 * (t - F)) * Math.cos(16 * (t - F)));
    const climbs = [2, 3, 5][g], rung = (t, o) => { const u = lin(t, q0, F) * climbs + (o >> 1) * 0.5; const f = (u % 1) ** 1.4, yy = 430 + f * 660; const vis = t > q0 && t < F && (Math.floor(t * 20 + 1e-6) + o) % 2 === 0; return { yy, vis }; };
    const bones = { ...freight(0.1, 0.1 + (F - 1) * 0.28, 0.1 + (F - 1) * 0.55, 262, end),
      dart: { position: (t) => [0, t < F ? 0 : t > end - 1 ? -190 * (1 - ramp(t, end - 1, end - 0.1)) : Math.min(6000, y(t)), 0], scale: (t) => (t > F && y(t) > 5900 && t < end - 1 ? HID : [1, 1, 1]) },
      prong_e: { rotation: (t) => [0, 0, -splay(t)] }, prong_w: { rotation: (t) => [0, 0, splay(t)] },
      trace: { scale: (t) => (t < F || t > F + 0.3 + g * 0.15 ? HID : [1 - lin(t, F + 0.1, F + 0.35 + g * 0.15) * 0.8, Math.min(1, y(t) / 1600 + 0.05), 1 - lin(t, F + 0.1, F + 0.35 + g * 0.15) * 0.8]) } };
    LAD.forEach((v, o) => { bones[`ladder_${v}`] = { position: (t) => [0, rung(t, o).yy, 0], scale: (t) => { const r = rung(t, o); return r.vis ? [inner(r.yy) / IN, 1.6, 1.6] : HID; } }; });
    CAPS.forEach((_, i) => { const drop = F - 0.35 + i * 0.09; bones[`cap${i}_plate`] = { position: (t) => [0, 14 * (ramp(t, 0.3 + i * 0.15, drop - 0.2) - lin(t, drop, drop + 0.07)), 0] }; bones[`cap_arc${i}`] = { scale: (t) => strikes(t, q0 + i * 0.1, F + 0.15, i, 4) }; });
    range(3).forEach((i) => { bones[`tip${i}`] = { scale: (t) => strikes(t, F - 0.5 - g * 0.4, F + 0.5 + g * 0.6, i, 3) }; bones[`sky${i}`] = { scale: (t) => (g === 2 ? strikes(t, F + 0.12, F + 0.95, i, 3) : HID) }; });
    range(4).forEach((i) => { bones[`cross${i}`] = { scale: (t) => (g ? strikes(t, F - 0.3 - g * 0.5, F + 0.2, i, g === 2 ? 3 : 5) : HID) }; });
    clip(b, name, end, bones);
    const A = [name], pw = [600, 1100, 2100][g];
    meta.fx.push({ kind: 'light', anims: A, color: '#a9d2ff', track: [[0, 0, 330, 40], [F, 0, 500, 40], [F + 0.15, 0, 1150, 30]], keys: [[q0, 0], [q0 + 0.2, pw * 0.15], [F - 0.05, pw * 0.4], [F, pw], [F + 0.25, pw * 0.8], [F + 0.9, 0]] },
      { kind: 'light', anims: A, color: '#cfe4ff', at: [0, 200, 190], keys: [[F - 0.05, 0], [F, pw * 0.25], [F + 0.5, 0]] },
      // hot air thrown out of the slot between the rails, and the pressure ring at the muzzle
      ...[-1, 1].map((s) => ({ anims: A, t: [F, F + 0.25], at: [0, 640, s * 16], spread: [14, 340, 8], dir: [0, 20, s * 130], drag: 3, life: 1.3 + g * 0.5, count: 70 + g * 60, size: [6, 20 + g * 6], colors: ['#ffffff', '#e6edf4', '#b9c3cf'] })),
      { anims: A, t: [F + 0.02, F + 0.1], at: [0, 1130, 0], radial: 260 + g * 130, drag: 2.4, cone: 45, dir: [0, 40, 0], life: 1.1 + g * 0.5, count: 60 + g * 50, size: [12, 22 + g * 8], colors: ['#ffffff', '#dfe9f5', '#aab6c6'] },
      ...CAPS.map(([sx, sz], i) => ({ anims: A, t: [F - 0.3 + i * 0.09, F + 0.1 + i * 0.09], at: [sx * 127, 136, sz * 56], radial: 45, drag: 2, dir: [0, 50, 0], life: 1, count: 14 + g * 8, size: [5, 12], colors: ['#ffffff', '#cfd8e2'] })),
      { anims: A, lit: true, t: [q0, F + 0.3], at: [0, 1150, 0], spread: [26, 8, 6], cone: 70, gravity: 260, life: 0.8, count: 30 + g * 50, size: [4, 1.5], colors: ['#ffffff', '#a8d4ff', '#5b9af0'] });
  };
  const L = 8, off = Object.fromEntries([...LAD.map((v) => `ladder_${v}`), 'trace', 'freight', ...range(4).map((i) => `cross${i}`), ...range(3).map((i) => `sky${i}`)].map((k) => [k, { scale: () => HID }]));
  clip(b, 'idle', L, { ...off, dart: { position: (t) => [0, 1.5 * Math.sin((2 * Math.PI * t) / 4), 0] },
    ...Object.fromEntries(CAPS.map((_, i) => [`cap${i}_plate`, { position: (t) => [0, 5 + 5 * Math.sin((2 * Math.PI * t) / 8 + i * 1.57), 0] }])), ...Object.fromEntries(CAPS.map((_, i) => [`cap_arc${i}`, { scale: (t) => on(t, [[1 + i * 2, 1.05 + i * 2], [1.15 + i * 2, 1.2 + i * 2]]) }])),
    ...Object.fromEntries(range(3).map((i) => [`tip${i}`, { scale: (t) => on(t, [[2.1 + i * 0.1, 2.2 + i * 0.1], [6 + i * 0.1, 6.1 + i * 0.1]]) }])) }, true);
  launch('launch', 2.8, 5, 0); launch('launch_goal', 5, 8, 1); launch('launch_stage', 8.5, 13, 2);
}
