// The chassis under the six shapes of the third round: bones, hold, ledge, ports, collars and grids stay where the tower expects them, the bodies come from r3_forms.mjs.
import { mk, plate, beam, chrome, steel, lamp, cyl, onto, range, pick, grating, chequer, hazard } from './c6_kit.mjs';
import { LOOK, PAD, BX, RS, RB, FROST, HOSE_Y, LEVELS } from './c5_spec.mjs';
import { unit } from './c5_model.mjs';
import { shipEngines, boosterEngine } from './c6_engines.mjs';
import { plumb, band } from './c6_skins.mjs';
import { grime } from './look_skins.mjs';
import { ghost, chill, gate, grille } from './r2_skins.mjs';
import { wall, at } from './r2_form.mjs';
import { box } from './r3_blocks.mjs';
import { FORMS3 } from './r3_forms.mjs';

const V = FORMS3[LOOK], o = [0, 0], P = (y) => PAD + y, UD = ['up', 'down'], EW = ['east', 'west'], RAD = Math.PI / 180, R = RS;
const lining = mk((d) => { d.fill((x, y) => { const u = x % 14, v = y % 12; return u < 2 ? ['alu', u ? 1 : 4] : ['foam', v === 11 ? 0 : v === 0 ? 4 : v < 5 ? 3 : 2]; }); });
const port = (r) => mk((d) => { d.relief(0, 0, d.w, d.h, 'slt', 3); if (d.w > 12 && d.h > 12) d.fill((x, y) => { const q = Math.hypot(x - d.w / 2 + 0.5, y - d.h / 2 + 0.5); return q < 6 ? (q > 4 ? [r, 3] : ['blk', 1]) : null; }); });

export function blockShip(b) {
  b.group('ship', [0, PAD, 0], () => {
    shipEngines(b); V.skirt(b); wall(b, 'o', 'engine_bay', o, P(12), P(16), R - 3, plumb, 'down');
    // four shoes the deck holds the ship by, each under a buttress
    for (const a of [45, 135, 225, 315]) { at(b, `aft${a}c`, o, a, -6, 6, P(-1), P(5), 46, 67, steel('alu'), ['up']); at(b, `aft${a}a`, o, a, -5, 5, P(5), P(37), 40, 66, V.leg, ['north', 'down']); }
    const lids = []; for (const s of [-1, 1]) { const a = 180 - s * 26, m = s > 0 ? 'oxy' : 'cop'; onto(b, `port${s}`, o, a, R - 5, 10.5, 16, HOSE_Y - 9, HOSE_Y + 9, port(m), { hide: ['north'] }); lids.push([s, a, [Math.sin(a * RAD) * (R + 6), Math.cos(a * RAD) * (R + 6)], m]); }
    b.group('mv_lid', [0, HOSE_Y + 10, lids[0][2][1]], () => { for (const [s, a, p, m] of lids) b.box(`port_lid${s}`, [p[0] - 8, HOSE_Y - 8, p[1] - 0.9], [p[0] + 8, HOSE_Y + 10, p[1] + 0.9], plate(m, { s: 40 }), { origin: [p[0], HOSE_Y + 10, p[1]], rotation: [0, a, 0] }); });
    LEVELS.forEach((l, i) => b.group(`mv_l${i}`, [0, PAD, 0], () => { V.tank(b, `v${i}_t`, i, P(47), P(234 + l.top)); V.head(b, `v${i}_h`, i, P(404 + l.top), P(l.tip)); }));
    b.group('sg_top', [0, P(234), 0], () => top(b));
    const f = V.front; b.group('nm_long', [0, P(84), f], () => at(b, 'decal_name', o, 0, -7.5, 7.5, P(84), P(208), f - 1, f + 3.2, ghost, ['north', ...EW, ...UD])); b.group('nm_short', [0, P(58), f], () => at(b, 'decal_name2', o, 0, -5.5, 5.5, P(60), P(124), f - 1, f + 3.2, ghost, ['north', ...EW, ...UD]));
    // soot and frost lie on the plain part of the tank
    const [k, w, c, d] = V.coat, shell = (n, y0, y1, e, m) => (k === 's' ? box(b, n, c, w + e, (d?.[0] ?? -w) - e, (d?.[1] ?? w) + e, y0, y1, m, UD) : wall(b, k, n, c, y0, y1, w + e, m));
    b.group('soot_ship', [0, PAD, 0], () => shell('soot_s', P(48), P(80), 0.35, grime(false))); b.group('frost_ship', [0, FROST.ship[0], 0], () => shell('frost_s', FROST.ship[0], FROST.ship[0] + FROST.ship[1], 0.25, chill));
  });
}

function top(b) {
  const h = V.hold, xw = 31, shelf = pick({ up: chequer('gun'), down: grating, all: plate('gun') }), Y = [P(234), P(334)], F = h.w ?? R;
  // the hold: a room behind two real doors, a block wall on the three other sides
  h.shell(b, Y);
  b.box('hold_back', [-xw, P(236), -14], [xw, P(332), -12], lining, { hide: ['north', ...UD, ...EW] }); for (const s of [-1, 1]) { b.box(`hold_side${s}`, [s * xw, P(236), -12], [s * (xw - 2), P(332), 30], lining, { hide: ['north', ...UD, s > 0 ? 'east' : 'west'] }); b.box(`lit_hold_s${s}`, [s * 29, P(240), 25], [s * 28.4, P(328), 27], lamp('lampW2'), { hide: ['north', 'south', ...UD, s > 0 ? 'east' : 'west'] }); }
  for (const i of range(4)) { b.box(`hold_shelf${i}`, [-29, P(236 + i * 24), -12], [29, P(239 + i * 24), 29], shelf, { hide: ['north', ...EW] }); b.box(`hold_lip${i}`, [-29, P(235.6 + i * 24), 29], [29, P(240 + i * 24), 32], beam('bnd', { s: 19 }), { hide: ['north', ...EW] }); }
  b.box('lit_hold', [-24, P(329), 18], [24, P(332), 24], lamp('lampW2'), { hide: ['up'] });
  range(12).forEach((i) => b.group(`load${i}`, [0, P(239 + Math.floor(i / 3) * 24), 14], () => unit(b, `load_box${i}`, Math.floor(i / 3), ((i % 3) - 1) * 19, P(239 + Math.floor(i / 3) * 24), 17.5)));
  for (const s of [-1, 1]) b.box(`hold_jamb${s}`, [s * 31, P(234), 28], [s * 36, P(334), F - 3.4], h.jamb, { hide: [...UD, 'north'] });
  for (const s of [-1, 1]) b.group(s > 0 ? 'door_r' : 'door_l', [s * 35, P(234), F - 1], () => {
    const leaf = pick({ north: lining, east: hazard, west: hazard, all: gate(h.door, true) });
    b.box(`door_front${s}`, [0, P(236), F - 3], [s * 35, P(332), F + 1], leaf); 
    for (const y of [238, 284, 324]) b.box(`door_bar${s}${y}`, [s * 1.4, P(y), F + 1], [s * 34, P(y + 6), F + 3], h.frame, { hide: ['north'] }); for (const x of [1.4, 29]) b.box(`door_rail${s}${x | 0}`, [s * x, P(244), F + 1], [s * (x + 5), P(324), F + 2.8], h.frame, { hide: ['north', ...UD] }); b.box(`door_grip${s}`, [s * 8, P(262), F + 3], [s * 11, P(280), F + 5], chrome, { hide: ['north'] });
    if (s > 0) b.group('mv_dlatch', [8, P(284), F + 3], () => { for (const y of [252, 304]) b.box(`door_latch${y}`, [-7, P(y), F + 3], [8, P(y + 5), F + 5], steel('chr'), { hide: ['north'] }); });
  });
  // the ring the cradle carries the ship by is round for all six, a turret between the hold and the head
  cyl(b, 'ledge', o, P(356), P(361), R + 9, band('bnd')); wall(b, 'o', 'fore', o, P(334), P(404), R, h.neck);
  b.box('decal_emblem', [-12, P(368), R - 1], [12, P(392), R + 0.6], ghost, { hide: ['north', ...EW, ...UD] }); const r1 = R;
  for (const i of range(5)) b.group(`badge${i}`, [0, P(388), R], () => at(b, `badge_p${i}`, o, -45, -15.5, -8.5, P(364 + i * 7), P(369 + i * 7), r1 - 0.5, r1 + 1.6, band('acc'), ['north']));
  for (const i of range(10)) b.group(`mark${i}`, [0, P(388), R], () => { const x = 8.6 + (i < 5 ? 0 : 4.5); at(b, `mark_p${i}`, o, 45, x, x + 3, P(364 + (i % 5) * 7), P(369 + (i % 5) * 7), r1 - 0.5, r1 + 1.4, steel('chr'), ['north']); });
  // what steers the ship on its way down, on both flanks above the boosters
  for (const s of [-1, 1]) b.group(s > 0 ? 'flap_r' : 'flap_l', [s * 47, P(388), -2], () => { b.box(`flap_root${s}`, [s * 43, P(377), -8], [s * 54, P(399), 4], beam('gun', { s: 23 }), { hide: [s > 0 ? 'west' : 'east'] }); const [w, y0, y1] = V.flap || [26, 374, 402]; b.box(`flap${s}`, [s * 53, P(y0), -5], [s * (53 + w), P(y1), 1], grille(V.grid, V.gridFrame)); });
}

export function blockBooster(b, s) {
  const B = V.booster, k = s > 0 ? 'r' : 'l', x = s * BX, c = [x, 0], W = B.w, mid = 217 + LEVELS[2].top, end = 217 + LEVELS[3].top, H = B.crown;
  const side = (y0, y1, z0, z1, n, m) => b.box(n, [x - s * (W - 1), P(y0), z0], [s * ((V.reach || R) + 0.8), P(y1), z1], m, { hide: EW });
  b.group(`booster_${k}`, [x, PAD, 0], () => {
    boosterEngine(b, s); wall(b, 'o', `b_base${k}`, c, P(12), P(16), W - 3, plumb, 'down'); B.foot(b, `b_foot${k}`, c, s); B.tank(b, `b_tank${k}`, c, s, P(46), P(mid - 5), false);
    b.group(`bx_${k}`, [x, P(mid), 0], () => B.tank(b, `b_tankx${k}`, c, s, P(mid - 5), P(end - 5), true));
    // everything above the tank rides on the level: a round collar for the hand of the tower, then the crown with its four big grids
    b.group(`bt_${k}`, [x, P(217), 0], () => {
      cyl(b, `b_lip${k}`, c, P(212), P(219), RB + 3, B.ring, { cap: 'both' }); cyl(b, `b_collar${k}`, c, P(219), P(250), RB - 0.4, B.collar, { cap: 'none' }); B.top(b, `b_top${k}`, c, s, P(250), P(B.capY ?? 296)); B.cap(b, `b_cap${k}`, c, s, P(B.capY ?? 296));
      for (const i of range(4)) { const a = (B.turn ?? 0) + i * 90; b.group(`gf_yaw_${k}${i}`, [x, P(255), 0], () => { b.box(`gf_root${k}${i}`, [x - 9, P(250), H - 2], [x + 9, P(255.5), H + 2], plate('gun'), { hide: ['north', 'down'] }); b.group(`gridfin_${k}${i}`, [x, P(255), H + 2], () => { b.box(`gf${k}${i}`, [x - B.grid, P(257), H + 1.4], [x + B.grid, P(294), H + 4.4], grille('dks', B.frame || 'bnd')); b.box(`gf_arm${k}${i}`, [x - 5, P(254), H + 1.2], [x + 5, P(264), H + 6.6], plate('gun'), { hide: ['down'] }); }); }, [0, a, 0]); }
      b.group(`clamp_${k}1`, [x, P(214), 0], () => { for (const z of [-11, 11]) side(204, 211, z - 3, z + 3, `b_link${k}${z}`, plate('gun')); });
      if (B.bridge) B.bridge(b, `b_br${k}`, c, s);
    });
    b.group(`clamp_${k}0`, [x, P(58), 0], () => { for (const z of [-9, 9]) side(55, 62, z - 3, z + 3, `b_strut${k}${z}`, plate('gun')); });
    if (B.brace) B.brace(b, `b_bs${k}`, c, s);
    at(b, `decal_emblem_b${k}`, c, 0, -6.5, 6.5, P(190), P(203), W - 1, W + 2.6, ghost, ['north', ...EW, ...UD]);
    const shell = (n, y0, y1, e, m) => (B.kind === 's' ? box(b, n, c, W + e, -W - e, W + e, y0, y1, m, UD) : wall(b, 'o', n, c, y0, y1, W + e, m));
    b.group(`soot_${k}`, [x, PAD, 0], () => shell(`soot_b${k}`, P(47), P(110), 0.35, grime(false))); b.group(`soot2_${k}`, [x, PAD, 0], () => shell(`soot_t${k}`, P(100), P(150), 0.3, grime(true))); b.group(`frost_${k}`, [x, FROST.boost[0], 0], () => shell(`frost_b${k}`, FROST.boost[0], FROST.boost[0] + FROST.boost[1], 0.2, chill));
  });
}
