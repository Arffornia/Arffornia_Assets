// The ship: a milled tank, an open bay of cold bottles, the hold with its two doors, the cabin. Each of the four levels adds its own equipment (mv_l0 to mv_l3).
import { X, mk, mkc, beam, plate, tube, chrome, chequer, grating, steel, hazard, lamp, cyl, cone, onto, range, sideOf, pick, inside } from './c6_kit.mjs';
import { PAD, RS, FROST, HOSE_Y } from './c5_spec.mjs';
import { unit } from './c5_model.mjs';
import { shipEngines } from './c6_engines.mjs';
import { panel, isogrid, tiles, band, arch, plumb, lattice, quilt, foam, frost } from './c6_skins.mjs';

const hull = panel(), UD = ['up', 'down'], EW = ['east', 'west'], T = RS * Math.tan(Math.PI / 12), RAD = Math.PI / 180;
// hold lining: a padded blanket between aluminium rails, a pocket and a strap on some of the pillows
const lining = mk((d) => { d.fill((x, y) => { const u = x % 14, v = y % 12; if (u < 2) return ['alu', u ? 1 : 4]; if (v === 11) return ['foam', 0]; return ['foam', v === 0 ? 4 : v === 10 || u === 13 ? 1 : v < 5 ? 3 : 2]; }); for (let y = 16; y < d.h - 10; y += 36) if (d.w > 18) { d.r(4, y, 8, 6, 'gun', 2); d.hl(4, y, 8, 'gun', 4); d.p(8, y + 3, 'chr', 3); } });
const doorSkin = pick({ north: lining, east: hazard, west: hazard, all: hull }), shelf = pick({ up: chequer('gun'), down: grating, all: plate('gun') });
// cabin windows, one pane a side in a thick frame; the crew's cat has the second one
const CAT = ['b.....b....', 'bb...bb....', 'bbbbbbb....', 'bebbbeb....', 'bbbnbbb....', '.bbbbb.....', '.bbbbbb..b.', 'bbbbbbbb.b.', 'bbbbbbbbbb.'];
const window_ = mkc((d, c) => { const i = sideOf(c, 12); d.r(0, 0, d.w, d.h, 'gun', 2); d.hl(0, 0, d.w, 'gun', 4); d.hl(0, d.h - 1, d.w, 'gun', 0); d.vl(0, 0, d.h, 'gun', 3); d.vl(d.w - 1, 0, d.h, 'gun', 1); const w = d.w - 6, h = d.h - 6; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = (x + y) % 15; d.p(3 + x, 3 + y, y > h - 4 ? 'lampO' : 'gls', y > h - 4 ? (x % 5 < 3 ? 1 : 0) : q < 3 ? 4 : q === 4 ? 3 : y < 5 ? 1 : 2); } d.hl(3, 2, w, 'gun', 0); d.hl(3, d.h - 3, w, 'gun', 4); if (i === 1) d.art(5, d.h - 12, CAT, { b: ['foam', 1], e: ['lampT', 3], n: ['bnd', 3] }); });
const port = (r) => mk((d) => { d.fill(() => [r, 2]); d.hl(0, 0, d.w, r, 4); d.vl(0, 0, d.h, r, 3); d.hl(0, d.h - 1, d.w, r, 0); d.vl(d.w - 1, 0, d.h, r, 1); if (d.w > 12 && d.h > 12) { d.fill((x, y) => { const q = Math.hypot(x - d.w / 2 + 0.5, y - d.h / 2 + 0.5); return q < 6 ? (q > 4.6 ? ['alu', y < d.h / 2 ? 4 : 2] : q > 3 ? ['blk', 1] : ['chr', 2]) : null; }); } });
const wing = pick({ east: mk((d) => { d.fill((x, y) => ['bnd', y % 14 === 0 ? 4 : y % 14 === 13 ? 1 : 2]); }), west: mk((d) => { d.fill((x, y) => ['bnd', y % 14 === 0 ? 4 : y % 14 === 13 ? 1 : 2]); }), all: tiles });
const frame = mk((d) => d.fill((x, y) => { const v = d.h > d.w ? y : x, a = d.h > d.w ? x : y, n = Math.min(d.w, d.h); const p = v % (2 * n), t = p < n ? p : 2 * n - 1 - p; return a < 1 || a > n - 2 ? ['bnd', a < 1 ? 4 : 2] : Math.abs(a - t) < 1.2 ? ['alu', 3] : null; }));

export function ship(b) {
  const o = [0, 0], at = (a, r) => [Math.sin(a * RAD) * r, Math.cos(a * RAD) * r], q8 = { sides: 8 };
  b.group('ship', [0, PAD, 0], () => {
    shipEngines(b);
    cone(b, 'skirt', o, PAD + 4, PAD + 45, 46, 45, arch, { hide: [...UD, ...EW] }); inside(b, /^skirt#/); cyl(b, 'engine_bay', o, PAD + 14, PAD + 44, 32, plumb, { cap: 'down' }); cyl(b, 'lit_bay', o, PAD + 41, PAD + 43, 41, lamp('lampO'), { cap: 'down' }); for (const c of b.elements.slice(-6)) { c._hide.add('north'); c._hide.add('south'); }
    cyl(b, 'skirt_band', o, PAD + 44, PAD + 54, 46.5, band('bnd', 1), { cap: 'both' });
    // the tank is a stack of rings: the first always, the second from the middle of the game, the third at the end
    const back = tiles, ring = (n, y0, y1) => { cyl(b, `tank${n}`, o, PAD + y0, PAD + y1, RS - 4, isogrid, { back, cap: 'none' }); for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((i) => i % 2 === 0 || i === 11 || i === 1)) onto(b, `rib${n}${i}`, o, 15 + i * 30, RS - 5, 6.4, 5, PAD + y0, PAD + y1, beam('hul', { s: 32, solid: 1 }), { hide: ['north', ...UD] }); };
    const race = (n, y0, y1) => { for (const a of [-52, 52]) onto(b, `race${n}${a}`, o, a, RS - 5, 9.4, 8, PAD + y0, PAD + y1, a < 0 ? tube('cop', { s: 21 }) : beam('gun', { s: 32, solid: 1 }), { hide: ['north', ...UD] }); };
    ring('a', 54, 119); race('a', 56, 118); for (const a of [-52, 52]) onto(b, `race_cap${a}`, o, a, RS - 5, 11.5, 11, PAD + 76, PAD + 88, plate('acc'), { hide: ['north'] });
    b.group('sg_extra', [0, PAD + 119, 0], () => { ring('x', 119, 184); race('x', 119, 184); cyl(b, 'hoop_x', o, PAD + 118.5, PAD + 123.5, RS + 1.2, band('acc')); });
    b.group('sg_long', [0, PAD + 119, 0], () => { ring('b', 119, 184); race('b', 119, 183); cyl(b, 'hoop_b', o, PAD + 118, PAD + 123, RS + 1.4, band('hul')); });
    // stage 2 straps two foam covered drop tanks to the small rocket, before there are real boosters
    b.group('sg_pods', [0, PAD, 0], () => { for (const s of [-1, 1]) { const q = [s * 63, 0], k = s > 0 ? 'r' : 'l'; cone(b, `pod_cone${k}`, q, PAD + 4, PAD + 16, 12, 17, plate('gun'), { ...q8, hide: ['up'] }); cyl(b, `pod_tank${k}`, q, PAD + 16, PAD + 106, 16.5, foam, { ...q8, cap: 'none' }); for (const y of [16, 60]) cyl(b, `pod_band${k}${y}`, q, PAD + y, PAD + y + 6, 17.5, band('bnd'), q8); cone(b, `pod_nose${k}`, q, PAD + 106, PAD + 128, 16.5, 5, band('acc', 2), { ...q8, hide: UD }); cyl(b, `pod_tip${k}`, q, PAD + 126, PAD + 130, 5.4, steel('alu'), { ...q8, cap: 'up' }); b.box(`pod_pipe${k}`, [s * 63 - 2.5, PAD + 10, 15.5], [s * 63 + 2.5, PAD + 98, 20.5], tube('alu', { s: 22 }), { hide: ['north', 'down'] }); for (const y of [30, 84]) b.box(`pod_link${k}${y}`, [s * 38, PAD + y, -4], [s * 48, PAD + y + 6, 4], steel('chr'), { hide: EW }); } });
    b.group('sg_cap', [0, PAD + 119, 0], () => cyl(b, 'cap_ring', o, PAD + 119, PAD + 124, RS + 1.4, band('acc')));
    b.group('sg_inter', [0, PAD + 184, 0], () => {
      cyl(b, 'tank_top', o, PAD + 184, PAD + 189, RS + 1.4, band('hul')); cyl(b, 'inter', o, PAD + 189, PAD + 222, RS - 2, lattice, { cap: 'none' }); cyl(b, 'inter_core', o, PAD + 189, PAD + 222, 20, quilt('foil'), { ...q8, cap: 'none' }); cyl(b, 'lit_core', o, PAD + 204, PAD + 206, 20.6, lamp('lampT'), { ...q8, cap: 'none' });
      for (const a of [45, 135, 225, 315]) { const q = at(a, 31), m = a % 180 === 45 ? 'oxy' : 'cop'; b.box(`bottle${a}`, [q[0] - 6, PAD + 194, q[1] - 6], [q[0] + 6, PAD + 213, q[1] + 6], tube(m, { s: 14 }), { hide: ['down'] }); }
      cyl(b, 'inter_band', o, PAD + 222, PAD + 234, RS + 2, band('bnd', 1));
    });
    b.group('sg_top', [0, PAD + 234, 0], () => top(b));
    // four short fins at the foot, which the clamps hold: hot tiles, a coloured leading edge, a steel shoe
    for (const a of [45, 135, 225, 315]) { const q = { origin: [0, PAD, 0], rotation: [0, a, 0] }; b.box(`aft${a}a`, [-3, PAD + 4, 44], [3, PAD + 74, 55], tiles, { ...q, hide: ['north', 'down', 'south'] }); b.box(`aft${a}b`, [-3.6, PAD + 5, 55], [3.6, PAD + 50, 65], band('bnd', 2), { ...q, hide: ['down', 'north'] }); b.box(`aft${a}d`, [-3.6, PAD + 50, 50], [3.6, PAD + 76, 57], band('bnd', 2), { ...q, hide: ['north'] }); b.box(`aft${a}c`, [-6, PAD - 1, 46], [6, PAD + 5, 67], steel('gun'), { ...q, hide: ['up'] }); }
    // the two fuelling ports and the lids that fall shut when the hoses leave
    const lids = []; for (const s of [-1, 1]) { const a = 180 - s * 26, m = s > 0 ? 'oxy' : 'cop'; onto(b, `port${s}`, o, a, RS - 5, 10, 16, HOSE_Y - 9, HOSE_Y + 9, port(m), { hide: ['north'] }); const p = at(a, RS + 6); lids.push([s, a, p, m]); }
    b.group('mv_lid', [0, HOSE_Y + 10, lids[0][2][1]], () => { for (const [s, a, p, m] of lids) b.box(`port_lid${s}`, [p[0] - 8, HOSE_Y - 8, p[1] - 0.9], [p[0] + 8, HOSE_Y + 10, p[1] + 0.9], plate(m, { s: 40 }), { origin: [p[0], HOSE_Y + 10, p[1]], rotation: [0, a, 0] }); });
    b.group('nm_long', [0, PAD + 58, RS], () => onto(b, 'decal_name', o, 0, RS - 5, 7.4, 15, PAD + 58, PAD + 182, X.blank, { hide: ['north'] })); b.group('nm_short', [0, PAD + 58, RS], () => onto(b, 'decal_name2', o, 0, RS - 5, 7.4, 11, PAD + 55, PAD + 119, X.blank, { hide: ['north'] }));
    b.group('soot_ship', [0, PAD, 0], () => cyl(b, 'soot_s', o, PAD + 55, PAD + 98, RS - 3.65, X.sootLow, { cap: 'none' }));
    b.group('frost_ship', [0, FROST.ship[0], 0], () => cyl(b, 'frost_s', o, FROST.ship[0], FROST.ship[0] + FROST.ship[1], RS - 3.3, frost, { cap: 'none' }));
    // last level: swept fins on the four shoulders of the foot
    b.group('mv_l3f', [0, PAD, 0], () => {
      // two more tanks on the front shoulders, above the fins
      for (const s of [-1, 1]) { const q = [s * 41, 41], k = s > 0 ? 'r' : 'l'; cone(b, `l3_foot${k}`, q, PAD + 80, PAD + 92, 7, 12, plate('gun'), { ...q8, hide: ['up'] }); cyl(b, `l3_tank${k}`, q, PAD + 92, PAD + 214, 11.5, foam, { ...q8, cap: 'none' }); for (const y of [94, 150, 206]) cyl(b, `l3_ring${k}${y}`, q, PAD + y, PAD + y + 7, 12.6, band('bnd'), q8); cone(b, `l3_nose${k}`, q, PAD + 213, PAD + 238, 12, 3, band('acc', 2), { ...q8, hide: UD }); } for (const a of [45, 135, 225, 315]) b.box(`l3_fin${a}`, [-2.6, PAD + 22, 65], [2.6, PAD + 66, 76], band('acc', 2), { origin: [0, PAD, 0], rotation: [0, a, 0], hide: ['north'] }); });
  });
}

function top(b) {
  const o = [0, 0], at = (a, r) => [Math.sin(a * RAD) * r, Math.cos(a * RAD) * r];
  // cargo hold: nine hull sides, a padded room behind, and the three front sides are the doors
  for (const i of range(9)) { const a = 60 + i * 30; b.box(`bay_hull#${(i + 2) % 12 + 1}`, [-T, PAD + 234, RS - 3], [T, PAD + 334, RS], a > 91 && a < 269 ? tiles : hull, { origin: [0, PAD, 0], rotation: [0, a, 0], hide: ['north', ...UD] }); }
  b.box('hold_back', [-31, PAD + 236, -14], [31, PAD + 332, -12], lining, { hide: ['north', ...UD, ...EW] }); for (const s of [-1, 1]) { b.box(`hold_side${s}`, [s * 31, PAD + 236, -12], [s * 29, PAD + 332, 32], lining, { hide: ['north', ...UD, s > 0 ? 'east' : 'west'] }); b.box(`hold_jamb${s}`, [s * 31.5, PAD + 235, 30], [s * 27.5, PAD + 333, 33], hazard, { hide: ['north', ...UD, s > 0 ? 'east' : 'west'] }); b.box(`lit_hold_s${s}`, [s * 29, PAD + 240, 25], [s * 28.4, PAD + 328, 27], lamp('lampW2'), { hide: ['north', 'south', ...UD, s > 0 ? 'east' : 'west'] }); }
  for (const i of range(4)) { b.box(`hold_shelf${i}`, [-29, PAD + 236 + i * 24, -12], [29, PAD + 239 + i * 24, 29], shelf, { hide: ['north', ...EW] }); b.box(`hold_lip${i}`, [-29, PAD + 235.6 + i * 24, 29], [29, PAD + 240 + i * 24, 32], beam('bnd', { s: 19 }), { hide: ['north', ...EW] }); }
  b.box('lit_hold', [-24, PAD + 329, 18], [24, PAD + 332, 24], lamp('lampW2'), { hide: ['up'] });
  range(12).forEach((i) => b.group(`load${i}`, [0, PAD + 239 + Math.floor(i / 3) * 24, 14], () => unit(b, `load_box${i}`, Math.floor(i / 3), ((i % 3) - 1) * 19, PAD + 239 + Math.floor(i / 3) * 24, 17.5)));
  for (const s of [-1, 1]) b.group(s > 0 ? 'door_r' : 'door_l', [s * 31.5, PAD + 234, 31.5], () => { const q = { origin: [0, PAD, 0], rotation: [0, s * 30, 0] };
    b.box(`door_side${s}#${s > 0 ? 2 : 12}`, [-T, PAD + 235, RS - 2.5], [T, PAD + 333, RS + 0.4], doorSkin, q); b.box(`door_front${s}`, [0, PAD + 235, RS - 2.5], [s * T, PAD + 333, RS + 0.42], doorSkin);
    // stiffeners, and three hinges that wrap the corner
    for (const y of [252, 312]) b.box(`door_bar${s}${y}`, [s * 1.5, PAD + y, RS + 0.4], [s * T, PAD + y + 6, RS + 2.6], band('bnd'), { hide: ['north'] }); for (const y of [246, 280, 314]) b.box(`door_hinge${s}${y}`, [s * T * 0.35, PAD + y, RS + 0.4], [s * T, PAD + y + 10, RS + 2.4], plate('acc'), { ...q, hide: ['north'] });
    // four bolts slide out of the right door across the joint
    if (s > 0) b.group('mv_dlatch', [8, PAD + 284, RS + 1.4], () => { for (const y of [246, 270, 294, 320]) b.box(`door_latch${y}`, [-7, PAD + y - 2, RS + 0.5], [8, PAD + y + 2, RS + 2.8], steel('chr'), { hide: ['north'] }); });
    b.box(`door_strut${s}`, [s * T * 0.1 - 1.5, PAD + 262, RS - 5], [s * T * 0.1 + 1.5, PAD + 306, RS - 2.5], chrome, { ...q, hide: ['south'] });
  });
  cyl(b, 'collar', o, PAD + 334, PAD + 343, RS + 1.6, band('acc', 1));
  // the ledge the cradle carries the ship by
  cyl(b, 'ledge', o, PAD + 356, PAD + 361, RS + 9, band('bnd')); cyl(b, 'fore', o, PAD + 343, PAD + 404, RS, hull, { back: tiles, cap: 'none' });
  for (const a of [-75, 75]) onto(b, `fore_vent${a}`, o, a, RS - 1, 3, 13, PAD + 372, PAD + 392, plate('gun', { s: 40, f: 'v' }), { hide: ['north'] });
  for (const s of [-1, 1]) { onto(b, `porth${s}`, o, s * 60, RS - 1, 3.4, 17, PAD + 367, PAD + 384, port('hul'), { hide: ['north'] }); onto(b, `lit_port${s}`, o, s * 60, RS + 1.9, 0.9, 7, PAD + 372, PAD + 379, lamp('lampW2'), { hide: ['north'] }); }
  cyl(b, 'cockpit', o, PAD + 404, PAD + 424, RS - 2.5, window_, { back: tiles, cap: 'none' }); cyl(b, 'brow', o, PAD + 424, PAD + 430, RS + 2.4, band('bnd')); cyl(b, 'sill', o, PAD + 401, PAD + 405, RS + 0.5, band('bnd')); for (const a of [-45, -15, 15, 45]) onto(b, `mullion${a}`, o, a, RS - 1.5, 3, 3, PAD + 405, PAD + 424, beam('hul', { solid: 1 }), { hide: ['north', ...UD] });
  cone(b, 'nose_a', o, PAD + 430, PAD + 458, RS, 36, hull, { back: tiles, hide: UD }); cone(b, 'nose_b', o, PAD + 458, PAD + 482, 36, 24, panel({ course: 24, few: 1 }), { back: tiles, hide: UD }); cone(b, 'nose_c', o, PAD + 482, PAD + 498, 24, 11, band('acc', 2), { hide: UD }); cyl(b, 'nose_tip', o, PAD + 497, PAD + 508, 8, band('bnd'), { sides: 8, cap: 'up' }); b.box('nose_probe', [-1.5, PAD + 508, -1.5], [1.5, PAD + 530, 1.5], chrome, { hide: ['down'] });
  // thruster blocks that hold the ship upright on its way home: four mouths each
  for (const a of [-105, 105]) onto(b, `rcs${a}`, o, a, RS - 2, 6, 12, PAD + 436, PAD + 448, mk((d) => { d.relief(0, 0, d.w, d.h, 'gun', 2); if (d.w > 10) for (const x of [2, 7]) for (const y of [2, 7]) { d.r(x, y, 3, 3, 'blk', 0); d.hl(x, y + 3, 3, 'chr', 3); } }), { hide: ['north'] });
  // side ailerons high above the boosters, each on a root with its actuator
  for (const s of [-1, 1]) b.group(s > 0 ? 'flap_r' : 'flap_l', [s * 42, PAD + 389, -8], () => { for (const [i, x0, x1, y0, y1] of [[0, 42, 54, 363, 419], [1, 54, 65, 363, 407], [2, 65, 72, 363, 395]]) b.box(`flap${s}${i}`, [s * x0, PAD + y0, -12 + i * 0.4], [s * x1, PAD + y1, -4 - i * 0.4], i === 2 ? band('bnd', 2) : wing, { hide: [s > 0 ? 'west' : 'east'] }); b.box(`flap_root${s}`, [s * 39.5, PAD + 368, -13], [s * 47, PAD + 414, -3], beam('gun', { s: 23 }), { hide: [s > 0 ? 'west' : 'east'] }); b.box(`flap_rod${s}`, [s * 47, PAD + 386, -3.8], [s * 61, PAD + 390, -0.5], chrome, { hide: ['north'] }); b.box(`flap_eye${s}`, [s * 60, PAD + 384, -3.8], [s * 65, PAD + 392, 0.5], plate('bnd'), { hide: ['north'] }); });
  b.box('decal_emblem', [-12, PAD + 370, RS], [12, PAD + 394, RS + 1.6], X.blank, { hide: ['north'] }); b.box('emblem_frame', [-13.5, PAD + 368.5, RS - 1], [13.5, PAD + 395.5, RS + 1], steel('alu'), { hide: ['north'] });
  for (const i of range(5)) b.group(`badge${i}`, [0, PAD + 388, RS], () => onto(b, `badge_p${i}`, o, -30, RS, 1.4, 7, PAD + 362 + i * 8.4, PAD + 369 + i * 8.4, X.badge, { hide: ['north'] }));
  for (const i of range(10)) b.group(`mark${i}`, [0, PAD + 388, RS], () => { const e = onto(b, `mark_p${i}`, o, 30, RS, 1.2, 3.4, PAD + 362 + (i % 5) * 8.4, PAD + 368 + (i % 5) * 8.4, X.mark, { hide: ['north'] }), d = i < 5 ? -4 : 3; e.from[0] += d; e.to[0] += d; });
  // level by level. First flight: an escape tower on the nose
  b.group('mv_l0', [0, PAD + 505, 0], () => { b.box('l0_tower', [-5, PAD + 508, -5], [5, PAD + 540, 5], frame, { hide: UD }); b.box('l0_motor', [-4.5, PAD + 540, -4.5], [4.5, PAD + 562, 4.5], band('bnd', 2), { hide: ['down'] }); b.box('l0_ring', [-8, PAD + 538, -8], [8, PAD + 542, 8], plate('gun')); b.box('l0_tip', [-2.5, PAD + 562, -2.5], [2.5, PAD + 568, 2.5], band('acc'), { hide: ['down'] }); });
  // from the middle of the game: short wings under the nose
  b.group('mv_l2', [0, PAD + 440, 0], () => { for (const s of [-1, 1]) { b.box(`l2_wing${s}a`, [s * 38, PAD + 438, 6], [s * 50, PAD + 456, 10], tiles, { hide: [s > 0 ? 'west' : 'east'] }); b.box(`l2_wing${s}b`, [s * 50, PAD + 438, 6.4], [s * 58, PAD + 449, 9.6], band('acc', 2), { hide: [s > 0 ? 'west' : 'east'] }); } });
  // last level: a second crown of lamps, a dish, heavier wing tips
  b.group('mv_l3', [0, PAD + 440, 0], () => { for (const y of [236, 326]) cyl(b, `l3_belt${y}`, o, PAD + y, PAD + y + 6, RS + 0.9, band('foil', 1), { back: tiles, cap: 'none' }); cyl(b, 'l3_crown', o, PAD + 454, PAD + 460, 38.6, band('foil')); cyl(b, 'lit_l3', o, PAD + 456, PAD + 458, 39.1, lamp('lampT'), { cap: 'none' }); for (const a of [150, 210]) { onto(b, `l3_mast${a}`, o, a, 30, 14, 4, PAD + 462, PAD + 466, chrome, { hide: ['north', 'south'] }); onto(b, `l3_dish${a}`, o, a, 44, 3, 16, PAD + 456, PAD + 472, port('foil'), {}); } });
  void at; void grating;
}
