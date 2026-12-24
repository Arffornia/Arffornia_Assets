// The ship: a milled tank in rings, an open bay of cold bottles, the hold behind its two container doors, the bridge. Each level has its own nose (mv_l0 to mv_l3, in c6_heads.mjs).
import { X, mk, mkc, beam, plate, tube, chrome, chequer, grating, steel, hazard, lamp, cyl, cone, onto, range, sideOf, pick, inside } from './c6_kit.mjs';
import { PAD, RS, FROST, HOSE_Y } from './c5_spec.mjs';
import { painted } from './c6_booster.mjs';
import { coat, blank, mark, board, way } from './c6_team.mjs';
import { unit } from './c5_model.mjs';
import { shipEngines } from './c6_engines.mjs';
import { first, second, third, fourth } from './c6_heads.mjs';
import { panel, isogrid, tiles, band, bricks, arch, shield, lattice, quilt, drum, frost, slope, leaf, lining, nameplate, field, bolt } from './c6_skins.mjs';

const hull = panel(), UD = ['up', 'down'], EW = ['east', 'west'], T = RS * Math.tan(Math.PI / 12), RAD = Math.PI / 180, q8 = { sides: 8 };
const edge = mk((d) => d.fill((x) => ['stm', x === 0 ? 4 : x === d.w - 1 ? 1 : 2]));
const leafSkin = (half) => pick({ north: lining, east: edge, west: edge, up: edge, down: edge, all: leaf(half) }), shelf = pick({ up: chequer('irn'), down: grating, all: plate('irn') });
// one pane a side in a thick frame, brass at the sill; the cat of the crew has the second one
const CAT = ['b.....b....', 'bb...bb....', 'bbbbbbb....', 'bebbbeb....', 'bbbnbbb....', '.bbbbb.....', '.bbbbbb..b.', 'bbbbbbbb.b.', 'bbbbbbbbbb.'];
const window_ = mkc((d, c) => { const i = sideOf(c, 12); d.relief(0, 0, d.w, d.h, 'irn', 2); const w = d.w - 8, h = d.h - 7; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = (x + y * 1) % 17, low = y > h - 5; d.p(4 + x, 3 + y, low ? 'lampO' : 'gls', low ? (y === h - 4 ? 2 : x % 6 < 4 ? 1 : 0) : q < 4 ? 4 : q === 5 ? 3 : y < 4 ? 0 : 2); } d.hl(4, 2, w, 'irn', 0); d.vl(3, 3, h, 'irn', 1); d.hl(3, d.h - 4, w + 2, 'brx', 4); d.hl(3, d.h - 3, w + 2, 'brx', 1); if (i === 1) d.art(6, d.h - 13, CAT, { b: ['blk', 1], e: ['lampT', 3], n: ['bnd', 3] }); });
const port = (r) => mk((d) => { d.relief(0, 0, d.w, d.h, r, 2); if (d.w > 12 && d.h > 12) { d.fill((x, y) => { const q = Math.hypot(x - d.w / 2 + 0.5, y - d.h / 2 + 0.5); return q < 6 ? (q > 4.6 ? ['brx', y < d.h / 2 ? 4 : 2] : q > 3 ? ['blk', 1] : ['stm', 3]) : null; }); for (const x of [1, d.w - 2]) for (const y of [1, d.h - 3]) bolt(d, x, y, r); } });
const blade = mk((d) => { d.fill((x, y) => ['bnd', y % 14 === 0 ? 4 : y % 14 === 13 ? 0 : x === 0 ? 3 : 2]); if (d.w > 5) for (let y = 3; y < d.h - 3; y += 14) bolt(d, d.w >> 1, y, 'bnd'); });

export function ship(b) {
  const o = [0, 0], at = (a, r) => [Math.sin(a * RAD) * r, Math.cos(a * RAD) * r];
  b.group('ship', [0, PAD, 0], () => {
    shipEngines(b);
    cone(b, 'skirt', o, PAD + 4, PAD + 45, 46, 45, arch, { hide: [...UD, ...EW] }); inside(b, /^skirt#/); cyl(b, 'engine_bay', o, PAD + 14, PAD + 44, 32, pick({ down: shield, all: bricks(1) }), { cap: 'down' }); cyl(b, 'lit_bay', o, PAD + 41, PAD + 43, 41, lamp('lampO'), { cap: 'down' }); for (const c of b.elements.slice(-6)) { c._hide.add('north'); c._hide.add('south'); }
    { const [n, r] = coat('skirt_band', 'bnd'); cyl(b, n, o, PAD + 44, PAD + 54, 46.5, band(r), { cap: 'both' }); }
    // the tank is a stack of rings: the first always, the second from the middle of the game, the third at the end
    const back = tiles, ring = (n, y0, y1) => { cyl(b, `tank${n}`, o, PAD + y0, PAD + y1, RS - 4, isogrid, { back, cap: 'none' }); for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((i) => i % 2 === 0 || i === 11 || i === 1)) onto(b, `rib${n}${i}`, o, 15 + i * 30, RS - 5, 6.4, 5, PAD + y0, PAD + y1, beam('hul', { s: 32, solid: 1 }), { hide: ['north', ...UD] }); };
    const race = (n, y0, y1) => { for (const a of [-52, 52]) onto(b, `race${n}${a}`, o, a, RS - 5, 9.4, 8, PAD + y0, PAD + y1, a < 0 ? tube('cpp', { s: 21 }) : beam('irn', { s: 32, solid: 1 }), { hide: ['north', ...UD] }); };
    ring('a', 54, 119); race('a', 56, 118); for (const a of [-52, 52]) onto(b, `race_cap${a}`, o, a, RS - 5, 11.5, 11, PAD + 76, PAD + 88, plate('acc'), { hide: ['north'] });
    const hoop = (n, y, r = 'stm') => cyl(b, r === 'bnd' ? coat(`hoop_${n}`, r)[0] : `hoop_${n}`, o, PAD + y - 1, PAD + y + 5, RS + 1.4, band(r === 'bnd' ? coat(n, r)[1] : r)) || [-52, 52].forEach((a) => onto(b, `hoop_clip${n}${a}`, o, a, RS - 5, 9.4, 13, PAD + y - 1.6, PAD + y + 5.6, plate(r), { hide: ['north'] }));
    // level by level the tank gets longer: what fills the space under sg_long, which rises with the hold
    b.group('sg_mid', [0, PAD + 119, 0], () => { ring('m', 119, 164); race('m', 119, 164); ring('n', 164, 209); race('n', 164, 209); hoop('m', 119, 'acc'); hoop('n', 164); });
    b.group('sg_extra', [0, PAD + 119, 0], () => { [119, 177, 234, 292].forEach((y, i, l) => { ring(`x${i}`, y, l[i + 1] || 349); race(`x${i}`, y, l[i + 1] || 349); hoop(`x${i}`, y, i % 2 ? 'stm' : 'acc'); }); });
    b.group('sg_long', [0, PAD + 119, 0], () => { ring('b', 119, 184); race('b', 119, 183); hoop('b', 119.4, 'bnd'); });
    // stage 2 straps two drop tanks to the small rocket, before there are real boosters
    b.group('sg_pods', [0, PAD, 0], () => { ring('p', 119, 149); race('p', 119, 149); hoop('p', 119, 'acc'); for (const s of [-1, 1]) { const q = [s * 63, 0], k = s > 0 ? 'r' : 'l'; cone(b, `pod_cone${k}`, q, PAD + 4, PAD + 16, 12, 17, plate('gun'), { ...q8, hide: ['up'] }); cyl(b, `pod_tank${k}`, q, PAD + 16, PAD + 166, 16.5, drum('foam'), { ...q8, cap: 'none' }); if (way.bands) cyl(b, `team_coat_pod${k}`, q, PAD + 98, PAD + 161, 16.9, painted, { ...q8, cap: 'none' }); for (const y of [16, 91, 160]) cyl(b, `pod_band${k}${y}`, q, PAD + y, PAD + y + 6, 17.5, band('bnd'), q8); cone(b, `pod_nose${k}`, q, PAD + 166, PAD + 180, 16, 11.5, slope(band('stm', 2), 16, 11.5, 8), { ...q8, hide: UD }); cyl(b, `pod_step${k}`, q, PAD + 180, PAD + 184, 13, band('bnd'), q8); cone(b, `pod_nose2${k}`, q, PAD + 184, PAD + 196, 10.5, 6, slope(band('bnd', 2), 10.5, 6, 8), { ...q8, hide: UD }); b.box(`pod_tip${k}`, [q[0] - 7, PAD + 196, -7], [q[0] + 7, PAD + 200, 7], steel('stm')); b.box(`pod_pipe${k}`, [s * 63 - 2.5, PAD + 10, 15.5], [s * 63 + 2.5, PAD + 158, 20.5], tube('alu', { s: 22 }), { hide: ['north', 'down'] }); for (const y of [30, 84, 146]) b.box(`pod_link${k}${y}`, [s * 38, PAD + y, -4], [s * 48, PAD + y + 6, 4], steel('chr'), { hide: EW }); } });
    b.group('sg_cap', [0, PAD + 119, 0], () => { ring('c', 119, 152); race('c', 119, 152); hoop('c', 119, 'acc'); { const [n, r] = coat('cap_ring', 'bnd'); cyl(b, n, o, PAD + 152, PAD + 164, RS + 2, band(r)); if (way.plate) board(b, '_s', PAD + 126); if (way.bands) cyl(b, 'team_coat_ship', o, PAD + 124, PAD + 153, RS - 2.9, painted, { cap: 'none' }); } });
    b.group('sg_inter', [0, PAD + 184, 0], () => {
      cyl(b, 'tank_top', o, PAD + 184, PAD + 189, RS + 1.4, band('acc')); cyl(b, 'inter', o, PAD + 189, PAD + 222, RS - 2, lattice, { cap: 'none' }); cyl(b, 'inter_core', o, PAD + 189, PAD + 222, 20, quilt('foam'), { ...q8, cap: 'none' }); cyl(b, 'lit_core', o, PAD + 204, PAD + 206, 20.6, lamp('lampT'), { ...q8, cap: 'none' });
      for (const a of [45, 135, 225, 315]) { const q = at(a, 31), m = a % 180 === 45 ? 'oxy' : 'cop'; b.box(`bottle${a}`, [q[0] - 6, PAD + 194, q[1] - 6], [q[0] + 6, PAD + 213, q[1] + 6], tube(m === 'cop' ? 'cpp' : m, { s: 14 }), { hide: ['down'] }); }
      { const [n, r] = coat('inter_band', 'bnd'); cyl(b, n, o, PAD + 222, PAD + 234, RS + 2, band(r)); } if (way.plate) board(b);
      // the striped step under the doors
      for (const a of [-30, 0, 30]) onto(b, `door_step${a}`, o, a, RS + 1, 5, T * 2 + 1.4, PAD + 225, PAD + 231, hazard, { hide: ['north'] });
    });
    b.group('sg_top', [0, PAD + 234, 0], () => top(b));
    // four short fins at the foot, which the clamps hold: hot tiles, a coloured leading edge, a steel shoe
    for (const a of [45, 135, 225, 315]) { const q = { origin: [0, PAD, 0], rotation: [0, a, 0] }; b.box(`aft${a}a`, [-3, PAD + 4, 44], [3, PAD + 74, 55], tiles, { ...q, hide: ['north', 'down', 'south'] }); b.box(`aft${a}b`, [-3.6, PAD + 5, 55], [3.6, PAD + 50, 65], blade, { ...q, hide: ['down', 'north'] }); b.box(`aft${a}d`, [-3.6, PAD + 50, 50], [3.6, PAD + 76, 57], blade, { ...q, hide: ['north'] }); b.box(`aft${a}c`, [-6, PAD - 1, 46], [6, PAD + 5, 67], steel('stm'), { ...q, hide: ['up'] }); }
    // the two fuelling ports and the lids that fall shut when the hoses leave
    const lids = []; for (const s of [-1, 1]) { const a = 180 - s * 26, m = s > 0 ? 'oxy' : 'cop'; onto(b, `port${s}`, o, a, RS - 5, 10, 16, HOSE_Y - 9, HOSE_Y + 9, port(m), { hide: ['north'] }); const p = at(a, RS + 6); lids.push([s, a, p, m]); }
    b.group('mv_lid', [0, HOSE_Y + 10, lids[0][2][1]], () => { for (const [s, a, p, m] of lids) b.box(`port_lid${s}`, [p[0] - 8, HOSE_Y - 8, p[1] - 0.9], [p[0] + 8, HOSE_Y + 10, p[1] + 0.9], plate(m, { s: 40 }), { origin: [p[0], HOSE_Y + 10, p[1]], rotation: [0, a, 0] }); });
    b.group('nm_long', [0, PAD + 58, RS], () => onto(b, 'decal_name', o, 0, RS - 5, 7.4, 15, PAD + 58, PAD + 183.4, nameplate, { hide: ['north'] })); b.group('nm_short', [0, PAD + 58, RS], () => onto(b, 'decal_name2', o, 0, RS - 5, 7.4, 11, PAD + 55, PAD + 119, nameplate, { hide: ['north'] }));
    b.group('soot_ship', [0, PAD, 0], () => cyl(b, 'soot_s', o, PAD + 55, PAD + 98, RS - 3.65, X.sootLow, { cap: 'none' }));
    b.group('frost_ship', [0, FROST.ship[0], 0], () => cyl(b, 'frost_s', o, FROST.ship[0], FROST.ship[0] + FROST.ship[1], RS - 3.3, frost, { cap: 'none' }));
    // last level: swept fins on the four shoulders of the foot
    b.group('mv_l3f', [0, PAD, 0], () => {
      // two more tanks on the rear shoulders, above the fins
      for (const s of [-1, 1]) { const q = [s * 41, -41], k = s > 0 ? 'r' : 'l'; cone(b, `l3_foot${k}`, q, PAD + 132, PAD + 144, 7, 12, plate('gun'), { ...q8, hide: ['up'] }); cyl(b, `l3_tank${k}`, q, PAD + 144, PAD + 266, 11.5, drum('foam'), { ...q8, cap: 'none' }); for (const y of [146, 202, 258]) cyl(b, `l3_ring${k}${y}`, q, PAD + y, PAD + y + 7, 12.6, band('bnd'), q8); cone(b, `l3_nose${k}`, q, PAD + 265, PAD + 278, 11.5, 7.5, slope(band('stm', 2), 11.5, 7.5, 8), { ...q8, hide: UD }); b.box(`l3_step${k}`, [q[0] - 8.5, PAD + 278, q[1] - 8.5], [q[0] + 8.5, PAD + 282, q[1] + 8.5], steel('bnd')); for (const y of [150, 262]) b.box(`l3_link${k}${y}`, [-4, PAD + y, -48.5], [4, PAD + y + 6, -40], steel('stm'), { origin: [0, PAD, 0], rotation: [0, -s * 45, 0], hide: ['north', 'south'] }); } for (const a of [45, 135, 225, 315]) b.box(`l3_fin${a}`, [-2.6, PAD + 22, 65], [2.6, PAD + 66, 76], band('acc'), { origin: [0, PAD, 0], rotation: [0, a, 0], hide: ['north'] }); });
  });
}

function top(b) {
  const o = [0, 0];
  // cargo hold: nine hull sides, a padded room behind, and the three front sides are the doors
  for (const i of range(9)) { const a = 60 + i * 30; b.box(`bay_hull#${(i + 2) % 12 + 1}`, [-T, PAD + 234, RS - 3], [T, PAD + 334, RS], a > 91 && a < 269 ? tiles : hull, { origin: [0, PAD, 0], rotation: [0, a, 0], hide: ['north', ...UD] }); }
  // a steel frame stands round the opening
  for (const s of [-1, 1]) b.box(`door_frame${s}`, [-s * T, PAD + 234, RS - 1], [-s * T + s * 5, PAD + 334, RS + 2.2], beam('stm', { s: 25, solid: 1 }), { origin: [0, PAD, 0], rotation: [0, s * 60, 0], hide: ['north', ...UD] });
  b.box('hold_back', [-31, PAD + 236, -14], [31, PAD + 332, -12], lining, { hide: ['north', ...UD, ...EW] }); for (const s of [-1, 1]) { b.box(`hold_side${s}`, [s * 31, PAD + 236, -12], [s * 29, PAD + 332, 32], lining, { hide: ['north', ...UD, s > 0 ? 'east' : 'west'] }); b.box(`hold_jamb${s}`, [s * 31.5, PAD + 235, 30], [s * 27.5, PAD + 333, 33], hazard, { hide: ['north', ...UD, s > 0 ? 'east' : 'west'] }); b.box(`lit_hold_s${s}`, [s * 29, PAD + 240, 25], [s * 28.4, PAD + 328, 27], lamp('lampW2'), { hide: ['north', 'south', ...UD, s > 0 ? 'east' : 'west'] }); }
  for (const i of range(4)) { b.box(`hold_shelf${i}`, [-29, PAD + 236 + i * 24, -12], [29, PAD + 239 + i * 24, 29], shelf, { hide: ['north', ...EW] }); b.box(`hold_lip${i}`, [-29, PAD + 235.6 + i * 24, 29], [29, PAD + 240 + i * 24, 32], beam('brx', { s: 19, solid: 1 }), { hide: ['north', ...EW] }); }
  b.box('lit_hold', [-24, PAD + 329, 18], [24, PAD + 332, 24], lamp('lampW2'), { hide: ['up'] });
  range(12).forEach((i) => b.group(`load${i}`, [0, PAD + 239 + Math.floor(i / 3) * 24, 14], () => unit(b, `load_box${i}`, Math.floor(i / 3), ((i % 3) - 1) * 19, PAD + 239 + Math.floor(i / 3) * 24, 17.5)));
  for (const s of [-1, 1]) b.group(s > 0 ? 'door_r' : 'door_l', [s * 31.5, PAD + 234, 31.5], () => { const q = { origin: [0, PAD, 0], rotation: [0, s * 30, 0] };
    b.box(`door_side${s}#${s > 0 ? 2 : 12}`, [-T, PAD + 235, RS - 2.5], [T, PAD + 333, RS + 0.4], leafSkin(0), q); b.box(`door_front${s}`, [0, PAD + 235, RS - 2.5], [s * T, PAD + 333, RS + 0.42], leafSkin(s));
    // stiffeners, and three hinges that wrap the corner
    for (const y of [258, 322]) b.box(`door_bar${s}${y}`, [s * 1.5, PAD + y, RS + 0.4], [s * T, PAD + y + 6, RS + 2.6], steel('stm'), { hide: ['north'] });
    // the lock rod and its handle, as on a container
    b.box(`door_lock${s}`, [s * 9.6, PAD + 238, RS + 0.4], [s * 11.6, PAD + 330, RS + 3], chrome, { hide: ['north', ...UD] }); b.box(`door_hand${s}`, [s * 3.4, PAD + 268, RS + 1.4], [s * 11.6, PAD + 271, RS + 4], steel('brx'), { hide: ['north'] }); for (const y of [246, 280, 314]) b.box(`door_hinge${s}${y}`, [s * T * 0.35, PAD + y, RS + 0.4], [s * T, PAD + y + 10, RS + 2.4], plate('acc'), { ...q, hide: ['north'] });
    // four bolts slide out of the right door across the joint
    if (s > 0) b.group('mv_dlatch', [8, PAD + 284, RS + 1.4], () => { for (const y of [246, 276, 316]) b.box(`door_latch${y}`, [-7, PAD + y - 2, RS + 0.5], [8, PAD + y + 2, RS + 2.8], steel('chr'), { hide: ['north'] }); });
    b.box(`door_strut${s}`, [s * T * 0.1 - 1.5, PAD + 262, RS - 5], [s * T * 0.1 + 1.5, PAD + 306, RS - 2.5], chrome, { ...q, hide: ['south'] });
  });
  cyl(b, 'collar', o, PAD + 334, PAD + 343, RS + 1.6, band('acc'));
  // the ledge the cradle carries the ship by
  { const [n, r] = coat('ledge', 'bnd'); cyl(b, n, o, PAD + 356, PAD + 361, RS + 9, band(r)); } cyl(b, 'fore', o, PAD + 343, PAD + 404, RS, hull, { back: tiles, cap: 'none' });
  for (const a of [-75, 75]) onto(b, `fore_vent${a}`, o, a, RS - 1, 3, 13, PAD + 372, PAD + 392, plate('gun', { s: 40, f: 'v' }), { hide: ['north'] });
  for (const s of [-1, 1]) { onto(b, `porth${s}`, o, s * 60, RS - 1, 3.4, 17, PAD + 367, PAD + 384, port('hul'), { hide: ['north'] }); onto(b, `lit_port${s}`, o, s * 60, RS + 1.9, 0.9, 7, PAD + 372, PAD + 379, lamp('lampW2'), { hide: ['north'] }); }
  // one head per level
  for (const [n, fn] of [['l0', first], ['l1', second], ['l2', third], ['l3', fourth]]) b.group(`mv_${n}`, [0, PAD + 404, 0], () => fn(b, { window_ }));
  // side ailerons high above the boosters, each on a root with its actuator
  for (const s of [-1, 1]) b.group(s > 0 ? 'flap_r' : 'flap_l', [s * 42, PAD + 389, -8], () => { for (const [i, x0, x1, y0, y1] of [[0, 42, 54, 363, 419], [1, 54, 65, 363, 407], [2, 65, 72, 363, 395]]) b.box(`flap${s}${i}`, [s * x0, PAD + y0, -12 + i * 0.4], [s * x1, PAD + y1, -4 - i * 0.4], blade, { hide: [s > 0 ? 'west' : 'east'] }); b.box(`flap_root${s}`, [s * 39.5, PAD + 368, -13], [s * 47, PAD + 414, -3], beam('irn', { s: 23 }), { hide: [s > 0 ? 'west' : 'east'] }); b.box(`flap_rod${s}`, [s * 47, PAD + 386, -3.8], [s * 61, PAD + 390, -0.5], chrome, { hide: ['north'] }); b.box(`flap_eye${s}`, [s * 60, PAD + 384, -3.8], [s * 65, PAD + 392, 0.5], plate('bnd'), { hide: ['north'] }); });
  { const [n, m] = blank('emblem', field); b.box(n, [-12, PAD + 370, RS], [12, PAD + 394, RS + 1.6], m, { hide: ['north'] }); mark(b, 'emblem', [-12, PAD + 370, RS + 1.6], [12, PAD + 394, RS + 2.2], 2); } b.box('emblem_frame', [-13.5, PAD + 368.5, RS - 1], [13.5, PAD + 395.5, RS + 1], steel('brx'), { hide: ['north'] });
  for (const i of range(5)) b.group(`badge${i}`, [0, PAD + 388, RS], () => onto(b, `badge_p${i}`, o, -30, RS, 1.4, 7, PAD + 362 + i * 8.4, PAD + 369 + i * 8.4, X.badge, { hide: ['north'] }));
  for (const i of range(10)) b.group(`mark${i}`, [0, PAD + 388, RS], () => { const e = onto(b, `mark_p${i}`, o, 30, RS, 1.2, 3.4, PAD + 362 + (i % 5) * 8.4, PAD + 368 + (i % 5) * 8.4, X.mark, { hide: ['north'] }), d = i < 5 ? -4 : 3; e.from[0] += d; e.to[0] += d; });
  b.group('mv_l3b', [0, PAD + 280, 0], () => { for (const y of [236, 326]) cyl(b, `l3_belt${y}`, o, PAD + y, PAD + y + 6, RS + 0.9, band('brx'), { back: tiles, cap: 'none' }); });
}
