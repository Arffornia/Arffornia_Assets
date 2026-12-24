// The four shapes of the second round. One chassis (bones, hold, ports, collars, slots of the team) and four bodies on it.
import { mk, plate, beam, chrome, steel, tube, lamp, cyl, onto, range, pick, grating, chequer, hazard } from './c6_kit.mjs';
import { LOOK, PAD, BX, RS, RB, FROST, HOSE_Y, LEVELS } from './c5_spec.mjs';
import { unit } from './c5_model.mjs';
import { shipEngines, boosterEngine } from './c6_engines.mjs';
import { plumb, band } from './c6_skins.mjs';
import { grime } from './look_skins.mjs';
import { ghost, chill, gate, grille } from './r2_skins.mjs';
import { wall, slope, edges, at, face } from './r2_form.mjs';
import { FORMS } from './r2_forms.mjs';

const V = FORMS[LOOK], o = [0, 0], P = (y) => PAD + y, UD = ['up', 'down'], EW = ['east', 'west'], RAD = Math.PI / 180, R = RS, K = V?.kind;
const lining = mk((d) => { d.fill((x, y) => { const u = x % 14, v = y % 12; return u < 2 ? ['alu', u ? 1 : 4] : ['foam', v === 11 ? 0 : v === 0 ? 4 : v < 5 ? 3 : 2]; }); });
const port = (r) => mk((d) => { d.relief(0, 0, d.w, d.h, 'slt', 3); if (d.w > 12 && d.h > 12) d.fill((x, y) => { const q = Math.hypot(x - d.w / 2 + 0.5, y - d.h / 2 + 0.5); return q < 6 ? (q > 4 ? [r, 3] : ['blk', 1]) : null; }); });

export function formShip(b) {
  b.group('ship', [0, PAD, 0], () => {
    shipEngines(b); const f = V.foot;
    slope(b, K, 'skirt', o, P(5), P(40), f.w0, f.w1, f.skin); wall(b, K, 'skirt_band', o, P(39), P(47), R + 2, f.band, 'both'); wall(b, K, 'engine_bay', o, P(12), P(16), R - 1, plumb, 'down');
    // four shoes the deck holds the ship by, each under a buttress
    for (const a of [45, 135, 225, 315]) { at(b, `aft${a}c`, o, a, -6, 6, P(-1), P(5), 46, 67, steel('alu'), ['up']); if (!V.fins) { at(b, `aft${a}a`, o, a, -4, 4, P(5), P(52), 44, 60, V.buttress, ['north', 'down']); at(b, `aft${a}b`, o, a, -4, 4, P(52), P(74), 44, 54, V.buttress, ['north', 'down']); } }
    const lids = []; for (const s of [-1, 1]) { const a = 180 - s * 26, m = s > 0 ? 'oxy' : 'cop'; onto(b, `port${s}`, o, a, R - 5, 10.5, 16, HOSE_Y - 9, HOSE_Y + 9, port(m), { hide: ['north'] }); lids.push([s, a, [Math.sin(a * RAD) * (R + 6), Math.cos(a * RAD) * (R + 6)], m]); }
    b.group('mv_lid', [0, HOSE_Y + 10, lids[0][2][1]], () => { for (const [s, a, p, m] of lids) b.box(`port_lid${s}`, [p[0] - 8, HOSE_Y - 8, p[1] - 0.9], [p[0] + 8, HOSE_Y + 10, p[1] + 0.9], plate(m, { s: 40 }), { origin: [p[0], HOSE_Y + 10, p[1]], rotation: [0, a, 0] }); });
    LEVELS.forEach((l, i) => b.group(`mv_l${i}`, [0, PAD, 0], () => { V.tank(b, `v${i}_t`, i, P(47), P(234 + l.top)); V.head(b, `v${i}_h`, i, P(404 + l.top), P(l.tip)); }));
    b.group('sg_top', [0, P(234), 0], () => top(b));
    // the name of the team runs up the front of the tank; empty until the team writes one
    b.group('nm_long', [0, P(84), R], () => at(b, 'decal_name', o, 0, -7.5, 7.5, P(84), P(208), R - 1, R + 0.5, ghost, ['north', ...EW, ...UD])); b.group('nm_short', [0, P(58), R], () => at(b, 'decal_name2', o, 0, -5.5, 5.5, P(60), P(124), R - 1, R + 0.5, ghost, ['north', ...EW, ...UD]));
    b.group('soot_ship', [0, PAD, 0], () => wall(b, K, 'soot_s', o, P(48), P(80), R + 0.35, grime(false)));
    b.group('frost_ship', [0, FROST.ship[0], 0], () => wall(b, K, 'frost_s', o, FROST.ship[0], FROST.ship[0] + FROST.ship[1], (V.tankW || R) + 0.25, chill));
  });
}

function top(b) {
  const h = V.hold, [r1, h1] = face(K, 1, R), h0 = face(K, 0, R)[1], xw = 31, shelf = pick({ up: chequer('gun'), down: grating, all: plate('gun') }), Y = [P(234), P(334)];
  // the hold: a room behind two real doors, plates on the five other sides
  for (const i of [2, 3, 4, 5, 6]) { const [r, w] = face(K, i, R); at(b, `bay_hull#${i + 1}`, o, i * 45, -w, w, ...Y, r - 3, r, h.skin(i), ['north', ...UD]); } for (const s of [-1, 1]) at(b, `bay_half#${s > 0 ? 2 : 8}`, o, s * 45, 0, s * h1, ...Y, r1 - 3, r1, h.skin(s > 0 ? 1 : 7), ['north', ...UD]);
  b.box('hold_back', [-xw, P(236), -14], [xw, P(332), -12], lining, { hide: ['north', ...UD, ...EW] }); for (const s of [-1, 1]) { b.box(`hold_side${s}`, [s * xw, P(236), -12], [s * (xw - 2), P(332), 30], lining, { hide: ['north', ...UD, s > 0 ? 'east' : 'west'] }); b.box(`lit_hold_s${s}`, [s * 29, P(240), 25], [s * 28.4, P(328), 27], lamp('lampW2'), { hide: ['north', 'south', ...UD, s > 0 ? 'east' : 'west'] }); }
  for (const i of range(4)) { b.box(`hold_shelf${i}`, [-29, P(236 + i * 24), -12], [29, P(239 + i * 24), 29], shelf, { hide: ['north', ...EW] }); b.box(`hold_lip${i}`, [-29, P(235.6 + i * 24), 29], [29, P(240 + i * 24), 32], beam('bnd', { s: 19 }), { hide: ['north', ...EW] }); }
  b.box('lit_hold', [-24, P(329), 18], [24, P(332), 24], lamp('lampW2'), { hide: ['up'] });
  range(12).forEach((i) => b.group(`load${i}`, [0, P(239 + Math.floor(i / 3) * 24), 14], () => unit(b, `load_box${i}`, Math.floor(i / 3), ((i % 3) - 1) * 19, P(239 + Math.floor(i / 3) * 24), 17.5)));
  const px = r1 * Math.SQRT1_2 + 0.4; for (const s of [-1, 1]) b.group(s > 0 ? 'door_r' : 'door_l', [s * px, P(234), px], () => {
    const leaf = pick({ north: lining, east: hazard, west: hazard, all: gate(h.door, true) }), wing = pick({ north: lining, all: gate(h.door) });
    at(b, `door_front${s}`, o, 0, 0, s * h0, P(236), P(332), R - 2.5, R + 0.6, leaf); at(b, `door_side${s}`, o, s * 45, -s * h1, 0, P(236), P(332), r1 - 2.5, r1 + 0.55, wing);
    // a raised frame, three hinges on the cut corner, a bar to pull it by
    for (const y of [236.4, 286, 325.6]) at(b, `door_bar${s}${y | 0}`, o, 0, s * 1.2, s * h0, P(y), P(y + 6), R + 0.6, R + 1.7, beam(h.frame, { s: 40, solid: 1 }), ['north']); for (const x of [1.2, h0 - 4.4]) at(b, `door_rail${s}${x | 0}`, o, 0, s * x, s * (x + 4), P(242), P(326), R + 0.6, R + 1.5, beam(h.frame, { s: 32, solid: 1 }), ['north', ...UD]);
    for (const y of [246, 280, 314]) at(b, `door_hinge${s}${y}`, o, s * 45, -s * h1 * 0.8, 0, P(y), P(y + 9), r1 + 0.5, r1 + 3, plate('gun'), ['north']); at(b, `door_grip${s}`, o, 0, s * 8, s * 10.5, P(262), P(280), R + 1.6, R + 3, chrome, ['north']);
    if (s > 0) b.group('mv_dlatch', [8, P(284), R + 3], () => { for (const y of [250, 302]) b.box(`door_latch${y}`, [-7, P(y), R + 3], [8, P(y + 5), R + 5], steel('chr'), { hide: ['north'] }); });
  });
  wall(b, K, 'collar', o, P(333), P(343), R + 1.3, h.collar, 'both'); wall(b, K, 'hold_base', o, P(228), P(235.5), R + 1.3, h.collar, 'both');
  // the ledge the cradle carries the ship by
  cyl(b, 'ledge', o, P(356), P(361), R + 9, band('bnd')); wall(b, K, 'fore', o, P(343), P(404), R, h.fore);
  if (K === 'o') for (const s of [-1, 1]) { onto(b, `fore_eye${s}`, o, s * 45, r1 - 1, 3, 15, P(372), P(387), h.eye, { hide: ['north'] }); }
  // what a team can put on it: emblem over the door, one badge a stage, one mark a flight
  b.box('decal_emblem', [-12, P(368), R - 1], [12, P(392), R + 0.6], ghost, { hide: ['north', ...EW, ...UD] });
  for (const i of range(5)) b.group(`badge${i}`, [0, P(388), R], () => at(b, `badge_p${i}`, o, -45, -3.5 + (K === 'o' ? -12 : 0), 3.5 + (K === 'o' ? -12 : 0), P(364 + i * 7), P(369 + i * 7), r1 - 0.5, r1 + 1.6, band('acc'), ['north']));
  for (const i of range(10)) b.group(`mark${i}`, [0, P(388), R], () => { const x = (K === 'o' ? 8.6 : -3.5) + (i < 5 ? 0 : 4.5); at(b, `mark_p${i}`, o, 45, x, x + 3, P(364 + (i % 5) * 7), P(369 + (i % 5) * 7), r1 - 0.5, r1 + 1.4, steel('chr'), ['north']); });
  // what steers the ship on its way down, on both flanks above the boosters
  for (const s of [-1, 1]) b.group(s > 0 ? 'flap_r' : 'flap_l', [s * 47, P(388), -2], () => { b.box(`flap_root${s}`, [s * 43, P(377), -8], [s * 54.5, P(399), 4], beam('gun', { s: 23 }), { hide: [s > 0 ? 'west' : 'east'] }); (V.flap || flapGrid)(b, s); });
}
const flapGrid = (b, s) => b.box(`flap${s}`, [s * 54, P(370), -5], [s * 92, P(414), 1], grille(V.grid, V.gridFrame));

export function formBooster(b, s) {
  const B = V.booster, k = s > 0 ? 'r' : 'l', x = s * BX, c = [x, 0], W = B.kind === 'q' ? RB - 1.5 : RB, H = W - 5.5, mid = 217 + LEVELS[2].top, end = 217 + LEVELS[3].top, J = B.kind, edge = B.edge;
  b.group(`booster_${k}`, [x, PAD, 0], () => {
    boosterEngine(b, s); slope(b, J, `b_skirt${k}`, c, P(6), P(38), W + (B.flare ?? 2), W, B.foot); wall(b, J, `b_base${k}`, c, P(12), P(16), W - 2, plumb, 'down'); wall(b, J, `b_band${k}`, c, P(37), P(46), W + 1.6, B.band, 'both');
    wall(b, J, `b_tank${k}`, c, P(46), P(mid), W, B.skin); edges(b, J, `b_edge${k}`, c, P(46), P(mid), W, 5, 1.6, edge); wall(b, J, `b_mid${k}`, c, P(172), P(180), W + 1.6, B.band, 'both');
    b.group(`bx_${k}`, [x, P(mid), 0], () => { wall(b, J, `b_tankx${k}`, c, P(mid), P(end), W, B.skin); edges(b, J, `b_edgex${k}`, c, P(mid), P(end), W, 5, 1.6, edge); wall(b, J, `b_midx${k}`, c, P(mid + 2), P(mid + 10), W + 1.6, B.band, 'both'); });
    for (const y of [104, 226]) at(b, `b_hatch${k}${y}`, c, 0, -7, 7, P(y), P(y + 20), W - 1, W + 2, plate('gun', { s: 40, f: 'h' }), ['north']); for (const i of range(6)) at(b, `b_rung${k}${i}`, c, 0, -4, 4, P(130 + i * 7), P(132 + i * 7), W - 1, W + 1.8, steel('alu'), ['north']); at(b, `b_feed${k}`, c, s * 90, -3, 3, P(46), P(mid), W - 1, W + 3.4, tube(B.pipe || 'cop', { s: 32 }), ['north', ...UD]);
    // everything above the tank rides on the level
    b.group(`bt_${k}`, [x, P(217), 0], () => {
      wall(b, J, `b_lip${k}`, c, P(217), P(223), W + 1.6, B.band, 'both'); cyl(b, `b_collar${k}`, c, P(222), P(246), RB - 0.4, B.collar || plate('gun', { s: 24 }), { cap: 'both' }); wall(b, J, `b_top${k}`, c, P(246), P(305), H, B.top || B.skin); edges(b, J, `b_edget${k}`, c, P(246), P(305), H, 5, 1, edge); B.cap(b, `b_cap${k}`, c, s, H); b.box(`lit_red_b${k}`, [x - 2, P(B.lampY), -2], [x + 2, P(B.lampY + 3), 2], lamp('lampR'), { hide: ['down'] });
      // four grids, about four times the area of the last ones, folded along the body and laid flat for the way down
      for (const i of range(4)) { const a = 45 + i * 90; b.group(`gf_yaw_${k}${i}`, [x, P(255), 0], () => { const [rq] = face(J, 1, H); b.box(`gf_root${k}${i}`, [x - 9, P(248), rq - 1], [x + 9, P(253.5), rq + 1.6], plate('gun'), { hide: ['north'] }); b.group(`gridfin_${k}${i}`, [x, P(255), rq + 2], () => { b.box(`gf${k}${i}`, [x - 14, P(256), rq + 1.9], [x + 14, P(306), rq + 6.3], grille(V.grid, V.gridFrame)); b.box(`gf_arm${k}${i}`, [x - 5, P(254), rq + 1.8], [x + 5, P(264), rq + 7], plate('gun'), { hide: ['down'] }); }); }, [0, a, 0]); }
      b.group(`clamp_${k}1`, [x, P(218), 0], () => { for (const z of [-11, 11]) b.box(`b_link${k}${z}`, [x - s * (W - 1), P(214), z - 3], [s * (R + 0.8), P(221), z + 3], plate('gun'), { hide: EW }); });
    });
    b.group(`clamp_${k}0`, [x, P(58), 0], () => { for (const z of [-9, 9]) b.box(`b_strut${k}${z}`, [x - s * (W - 1), P(55), z - 3], [s * (R + 0.8), P(62), z + 3], plate('gun'), { hide: EW }); });
    at(b, `decal_emblem_b${k}`, c, 0, -6.5, 6.5, P(190), P(203), W - 1, W + 0.5, ghost, ['north', ...EW, ...UD]);
    b.group(`soot_${k}`, [x, PAD, 0], () => wall(b, J, `soot_b${k}`, c, P(47), P(110), W + 0.35, grime(false))); b.group(`soot2_${k}`, [x, PAD, 0], () => wall(b, J, `soot_t${k}`, c, P(100), P(150), W + 0.3, grime(true)));
    b.group(`frost_${k}`, [x, FROST.boost[0], 0], () => wall(b, J, `frost_b${k}`, c, FROST.boost[0], FROST.boost[0] + FROST.boost[1], W + 0.2, chill));
  });
}
