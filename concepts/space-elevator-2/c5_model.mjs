// Concept 5, the rocket the tower holds in its arms. Units px, 16 = 1 block, front = +z. Local heights of the rocket start at PAD.
import { base, bar, range, DECK } from './lib.mjs';
import { X, cyl, cone, onto } from './c5_kit.mjs';
import { port } from './c5_port.mjs';
import { site } from './c5_site.mjs';

import { PAD, BX, GZ, GM, RS, RB, HX, HZ, LINK, DOCK, GRIP, CRADLE, CTOP, JAW, KNUCKLE, TOWER, BAY, BOOM_Y, BOOM, HOSE_A, HOSE_Y, FROST, BELLS, STANDS, STAND_R, TROLLEY_Z, DECK_Y, UNIT } from './c5_spec.mjs';
import { ARM_REST } from './c5_motion.mjs';

export const meta = {
  title: 'The rocket in the tower\'s arms', footprint: [28, 30], height: 95,
  anchors: { bells: BELLS.map(([x, z]) => [x, PAD - 14, z]), boosterBell: [0, PAD - 12, 0], trench: [[132, 282, 0], [-132, 282, 0]], floods: [], beacons: [], vents: [] },
};

export function ship(b) {
  const o = [0, 0];
  b.group('ship', [0, PAD, 0], () => {
    b.group('bell1', [0, PAD, 0], () => { cyl(b, 'bell_c1', o, PAD - 7, PAD + 14, 15, X.bellHot, { sides: 8 }); cyl(b, 'bell_c2', o, PAD - 15, PAD - 7, 20, X.bellHot, { sides: 8 }); });
    b.group('bell3', [0, PAD, 0], () => BELLS.forEach(([x, z], i) => { cyl(b, `bell_b${i}`, [x, z], PAD - 7, PAD + 14, 10, X.bellHot, { sides: 8 }); cyl(b, `bell_a${i}`, [x, z], PAD - 15, PAD - 7, 13.5, X.bellHot, { sides: 8 }); }));
    cone(b, 'skirt', o, PAD + 4, PAD + 45, 46, 45, X.arch); cyl(b, 'engine_bay', o, PAD + 14, PAD + 44, 33, X.plumb, { cap: 'down' }); cyl(b, 'lit_bay', o, PAD + 40, PAD + 43, 41, X.lampO, { cap: 'down' });
    cyl(b, 'skirt_band', o, PAD + 44, PAD + 54, 46.5, X.band);
    // the tank is a stack of rings: the first always, the second from the middle of the game, the third at the end
    const ring = (n, y0, y1) => { cyl(b, `tank${n}`, o, PAD + y0, PAD + y1, RS - 4, X.tank, { back: X.tiles, cap: 'none' }); for (const i of range(12)) onto(b, `rib${n}${i}`, o, 15 + i * 30, RS - 5, 6.4, 5, PAD + y0, PAD + y1, X.rib, { hide: ['north', 'up', 'down'] }); };
    const race = (n, y0, y1) => { for (const a of [-52, 52]) onto(b, `race${n}${a}`, o, a, RS - 5, 10, 7, PAD + y0, PAD + y1, X.steel); };
    ring('a', 54, 119); race('a', 56, 118); for (const a of [-52, 52]) onto(b, `race_cap${a}`, o, a, RS - 5, 11.5, 10, PAD + 76, PAD + 88, X.accentS);
    b.group('sg_extra', [0, PAD + 119, 0], () => { ring('x', 119, 184); race('x', 119, 184); cyl(b, 'hoop_x', o, PAD + 118.5, PAD + 123.5, RS + 1.2, X.steel); });
    b.group('sg_long', [0, PAD + 119, 0], () => { ring('b', 119, 184); race('b', 119, 183); cyl(b, 'hoop_b', o, PAD + 118, PAD + 123, RS + 1.4, X.steel); });
    // stage 2 straps two drop tanks to the small rocket, before there are real boosters
    b.group('sg_pods', [0, PAD, 0], () => { for (const s of [-1, 1]) { const q = [s * 58, 0], e = { sides: 8 }, k = s > 0 ? 'r' : 'l'; cone(b, `pod_cone${k}`, q, PAD + 6, PAD + 16, 10, 12.5, X.bellHot, e); cyl(b, `pod_tank${k}`, q, PAD + 16, PAD + 104, 12, X.tank, { ...e, cap: 'none' }); for (const y of [16, 58, 98]) cyl(b, `pod_band${k}${y}`, q, PAD + y, PAD + y + 7, 13, X.band, e); cone(b, `pod_nose${k}`, q, PAD + 104, PAD + 122, 12, 4, X.accentS, e); for (const y of [30, 84]) b.box(`pod_link${k}${y}`, [s * 38, PAD + y, -4], [s * 48, PAD + y + 6, 4], X.steel); } });
    b.group('sg_cap', [0, PAD + 119, 0], () => cyl(b, 'cap_ring', o, PAD + 119, PAD + 124, RS + 1.4, X.steel));
    b.group('sg_inter', [0, PAD + 184, 0], () => {
      cyl(b, 'tank_top', o, PAD + 184, PAD + 189, RS + 1.4, X.steel); cyl(b, 'inter', o, PAD + 189, PAD + 222, RS - 2, X.lattice, { cap: 'none' }); cyl(b, 'inter_core', o, PAD + 189, PAD + 222, 22, X.foil, { sides: 8, cap: 'none' }); cyl(b, 'lit_core', o, PAD + 203, PAD + 206, 23, X.lampT, { sides: 8, cap: 'none' });
      for (const a of [45, 135, 225, 315]) { const q = [Math.sin((a * Math.PI) / 180) * 31, Math.cos((a * Math.PI) / 180) * 31]; b.box(`bottle${a}`, [q[0] - 6, PAD + 192, q[1] - 6], [q[0] + 6, PAD + 216, q[1] + 6], a % 180 === 45 ? X.oxy : X.copper); }
      cyl(b, 'inter_band', o, PAD + 222, PAD + 234, RS + 2, X.band);
    });
    b.group('sg_top', [0, PAD + 234, 0], () => {
    for (const s of [-1, 1]) { onto(b, `porth${s}`, o, s * 60, RS - 1, 3, 16, PAD + 368, PAD + 384, X.steel); onto(b, `lit_port${s}`, o, s * 60, RS + 1.4, 0.8, 9, PAD + 371.5, PAD + 380.5, X.lampW); }
    // cargo hold: nine fixed hull sides, a dark room behind, and the three front sides are the doors
    for (const i of range(9)) { const a = 60 + i * 30, w = (RS * Math.tan(Math.PI / 12)); b.box(`bay_hull#${i + 1}`, [-w, PAD + 234, RS - 3], [w, PAD + 334, RS], a > 91 && a < 269 ? X.tiles : X.hull, { origin: [0, PAD, 0], rotation: [0, a, 0], hide: ['north', 'up', 'down'] }); }
    b.box('hold_back', [-31, PAD + 236, -14], [31, PAD + 332, -12], X.hold, { hide: ['north', 'up', 'down', 'east', 'west'] });
    for (const s of [-1, 1]) b.box(`hold_side${s}`, [s * 31, PAD + 236, -12], [s * 29, PAD + 332, 32], X.hold, { hide: ['north', 'up', 'down', s > 0 ? 'east' : 'west'] });
    for (const i of range(4)) { b.box(`hold_shelf${i}`, [-29, PAD + 236 + i * 24, -12], [29, PAD + 239 + i * 24, 30], X.grate); b.box(`hold_lip${i}`, [-29, PAD + 236 + i * 24, 30], [29, PAD + 240 + i * 24, 32], X.bandS); }
    b.box('lit_hold', [-24, PAD + 329, 18], [24, PAD + 332, 24], X.lampW);
    range(12).forEach((i) => b.group(`load${i}`, [0, PAD + 239 + Math.floor(i / 3) * 24, 14], () => { const c = i % 3, x = (c - 1) * 19, y = PAD + 239 + Math.floor(i / 3) * 24; unit(b, `load_box${i}`, Math.floor(i / 3), x, y, 17.5); }));
    const w = RS * Math.tan(Math.PI / 12);
    for (const s of [-1, 1]) b.group(s > 0 ? 'door_r' : 'door_l', [s * 31.5, PAD + 234, 31.5], () => {
      b.box(`door_side${s}`, [-w, PAD + 235, RS - 2.5], [w, PAD + 333, RS + 0.4], X.door, { origin: [0, PAD, 0], rotation: [0, s * 30, 0] });
      b.box(`door_front${s}`, [0, PAD + 235, RS - 2.5], [s * w, PAD + 333, RS + 0.42], X.door);
      for (const y of [252, 312]) b.box(`door_bar${s}${y}`, [s * 1.5, PAD + y, RS + 0.4], [s * w, PAD + y + 5, RS + 2.4], X.bandS);
      b.box(`door_hinge${s}`, [-w * 0.8, PAD + 262, RS + 0.4], [w * 0.8, PAD + 306, RS + 1.8], X.accentS, { origin: [0, PAD, 0], rotation: [0, s * 30, 0] });
    });
    cyl(b, 'collar', o, PAD + 334, PAD + 343, RS + 1.6, X.accent);
    // the ledge the cradle carries the ship by
    cyl(b, 'ledge', o, PAD + 356, PAD + 361, RS + 9, X.bandS); cyl(b, 'fore', o, PAD + 343, PAD + 404, RS, X.hull, { back: X.tiles, cap: 'none' });
    cyl(b, 'cockpit', o, PAD + 404, PAD + 424, RS - 1.5, X.cockpit, { back: X.tiles, cap: 'none' }); cyl(b, 'brow', o, PAD + 424, PAD + 430, RS + 1.2, X.bandS);
    cone(b, 'nose_a', o, PAD + 430, PAD + 458, RS, 36, X.hullFine, { back: X.tiles }); cone(b, 'nose_b', o, PAD + 458, PAD + 482, 36, 24, X.hullFine, { back: X.tiles }); cone(b, 'nose_c', o, PAD + 482, PAD + 498, 24, 11, X.accentS); cyl(b, 'nose_tip', o, PAD + 497, PAD + 508, 8, X.bandS, { sides: 8 }); b.box('nose_probe', [-1.5, PAD + 508, -1.5], [1.5, PAD + 530, 1.5], X.steel);
    // side ailerons high above the boosters; four short fins at the foot, which the clamps hold
    for (const s of [-1, 1]) b.group(s > 0 ? 'flap_r' : 'flap_l', [s * 42, PAD + 389, -8], () => { for (const [i, x0, x1, y0, y1] of [[0, 42, 54, 363, 419], [1, 54, 65, 363, 407], [2, 65, 75, 363, 393]]) b.box(`flap${s}${i}`, [s * x0, PAD + y0, -12 + i * 0.4], [s * x1, PAD + y1, -4 - i * 0.4], i === 2 ? X.bandS : X.tiles); b.box(`flap_root${s}`, [s * 39.5, PAD + 368, -12.6], [s * 47, PAD + 414, -3.4], X.steel); });
    b.box('decal_emblem', [-12, PAD + 370, RS], [12, PAD + 394, RS + 1.6], X.blank); b.box('emblem_frame', [-13.5, PAD + 368.5, RS - 1], [13.5, PAD + 395.5, RS + 1], X.steel);
    for (const i of range(5)) b.group(`badge${i}`, [0, PAD + 388, RS], () => onto(b, `badge_p${i}`, o, -30, RS, 1.4, 7, PAD + 362 + i * 8.4, PAD + 369 + i * 8.4, X.badge));
    for (const i of range(10)) b.group(`mark${i}`, [0, PAD + 388, RS], () => onto(b, `mark_p${i}`, o, 30, RS, 1.2, 3.4, PAD + 362 + (i % 5) * 8.4, PAD + 368 + (i % 5) * 8.4, X.mark, { from: 0 }).from.forEach((v, k, f) => { if (k === 0) { const d = i < 5 ? -4 : 3; f[0] += d; b.elements.at(-1).to[0] += d; } }));
    });
    // four short fins at the foot, which the clamps hold
    for (const a of [45, 135, 225, 315]) { const q = { origin: [0, PAD, 0], rotation: [0, a, 0] }; b.box(`aft${a}a`, [-3, PAD + 4, 44], [3, PAD + 74, 55], X.tiles, q); b.box(`aft${a}b`, [-3.02, PAD + 4, 55], [3.02, PAD + 48, 65], X.bandS, q); b.box(`aft${a}c`, [-6, PAD - 1, 46], [6, PAD + 5, 67], X.steel, q); }
    for (const s of [-1, 1]) onto(b, `port${s}`, o, 180 - s * 26, RS - 5, 10, 16, HOSE_Y - 9, HOSE_Y + 9, s > 0 ? X.oxy : X.copper);
    b.group('nm_long', [0, PAD + 58, RS], () => onto(b, 'decal_name', o, 0, RS - 5, 7.4, 15, PAD + 58, PAD + 182, X.blank)); b.group('nm_short', [0, PAD + 58, RS], () => onto(b, 'decal_name2', o, 0, RS - 5, 7.4, 11, PAD + 55, PAD + 119, X.blank));
    b.group('soot_ship', [0, PAD, 0], () => cyl(b, 'soot_s', o, PAD + 55, PAD + 98, RS - 3.65, X.sootLow, { cap: 'none' }));
    b.group('frost_ship', [0, FROST.ship[0], 0], () => cyl(b, 'frost_s', o, FROST.ship[0], FROST.ship[0] + FROST.ship[1], RS - 3.3, X.frostSkin, { cap: 'none' }));
  });
}

export function booster(b, s) {
  const k = s > 0 ? 'r' : 'l', o = [s * BX, 0], x = s * BX;
  // eight sides here, twelve on the ship: the same plate width on both
  const E = { sides: 8 };
  b.group(`booster_${k}`, [x, PAD, 0], () => {
    cyl(b, `bb_b${k}`, o, PAD - 6, PAD + 14, 12, X.bellHot, { sides: 8 }); cyl(b, `bb_a${k}`, o, PAD - 14, PAD - 6, 16.5, X.bellHot, { sides: 8 });
    cone(b, `b_skirt${k}`, o, PAD + 2, PAD + 31, 31, 27, X.arch, E); cyl(b, `b_base${k}`, o, PAD + 12, PAD + 32, 18, X.plumb, { ...E, cap: 'down' }); cyl(b, `b_band${k}`, o, PAD + 30, PAD + 41, 28, X.band, E);
    cyl(b, `b_tank${k}`, o, PAD + 41, PAD + 217, RB - 3, X.tank, { ...E, cap: 'none' }); for (const y of [128]) cyl(b, `b_hoop${k}${y}`, o, PAD + y, PAD + y + 4, RB + 1.2, X.steel, E);
    for (const i of range(8)) onto(b, `b_rib${k}${i}`, o, 22.5 + i * 45, RB - 3, 4.4, 4, PAD + 41, PAD + 217, X.rib, { hide: ['north', 'up', 'down'] });
    b.group(`bx_${k}`, [x, PAD + 217, 0], () => { cyl(b, `b_tankx${k}`, o, PAD + 217, PAD + 282, RB - 3, X.tank, { ...E, cap: 'none' }); cyl(b, `b_hoopx${k}`, o, PAD + 216, PAD + 220, RB + 1.2, X.steel, E); for (const i of range(8)) onto(b, `b_ribx${k}${i}`, o, 22.5 + i * 45, RB - 3, 4.4, 4, PAD + 217, PAD + 282, X.rib, { hide: ['north', 'up', 'down'] }); });
    b.group(`bt_${k}`, [x, PAD + 217, 0], () => {
    // the collar the claw closes on, right under the grid fins
    cyl(b, `b_collar${k}`, o, PAD + 222, PAD + 246, RB + 2, X.armour, E); cyl(b, `b_lip${k}`, o, PAD + 246, PAD + 251, RB + 4.5, X.bandS, E); cyl(b, `b_lip2${k}`, o, PAD + 217, PAD + 222, RB + 3.4, X.bandS, E);
    cyl(b, `b_inter${k}`, o, PAD + 251, PAD + 284, RB - 1, X.lattice, { ...E, cap: 'none' }); cyl(b, `b_core${k}`, o, PAD + 251, PAD + 284, 14, X.foil, { ...E, cap: 'none' }); cyl(b, `lit_core${k}`, o, PAD + 266, PAD + 269, 15, X.lampT, { ...E, cap: 'none' }); cyl(b, `b_accent${k}`, o, PAD + 284, PAD + 293, RB + 1, X.accent, E);
    cone(b, `b_nose_a${k}`, o, PAD + 293, PAD + 316, RB, 19, X.hullFine, E); cone(b, `b_nose_b${k}`, o, PAD + 316, PAD + 333, 19, 8.5, X.band, E); cyl(b, `b_tip${k}`, o, PAD + 332, PAD + 336, 6, X.steel, { sides: 8 });
    for (const i of range(4)) { const a = 45 + i * 90; b.group(`gf_yaw_${k}${i}`, [x, PAD + 256, 0], () => { b.box(`gf_root${k}${i}`, [x - 7, PAD + 252, 23], [x + 7, PAD + 260, 30], X.steel); b.group(`gridfin_${k}${i}`, [x, PAD + 256, 29], () => b.box(`gf${k}${i}`, [x - 12, PAD + 256, 27.5], [x + 12, PAD + 285, 31.5], X.grid)); }, [0, a, 0]); }
    b.box(`b_link${k}262`, [x - s * 24, PAD + 262, -5], [x - s * 41, PAD + 270, 5], X.steel); b.box(`b_pad${k}262`, [x - s * 36, PAD + 259, -8], [x - s * 41, PAD + 273, 8], X.bandS);
    });
    b.box(`b_race${k}`, [x - 4, PAD + 44, 21], [x + 4, PAD + 214, 29], X.steel, { origin: [x, PAD, 0], rotation: [0, s * 128, 0] });
    for (const y of [62]) { b.box(`b_link${k}${y}`, [x - s * 24, PAD + y, -5], [x - s * 41, PAD + y + 8, 5], X.steel); b.box(`b_pad${k}${y}`, [x - s * 36, PAD + y - 3, -8], [x - s * 41, PAD + y + 11, 8], X.bandS); }
    b.box(`decal_emblem_b${k}`, [x - 6.4, PAD + 174, RB - 4], [x + 6.4, PAD + 187, RB + 1.4], X.blank);
    b.group(`soot_${k}`, [x, PAD, 0], () => cyl(b, `soot_b${k}`, o, PAD + 42, PAD + 104, RB - 2.65, X.sootLow, { ...E, cap: 'none' })); b.group(`soot2_${k}`, [x, PAD, 0], () => cyl(b, `soot_t${k}`, o, PAD + 132, PAD + 216, RB - 2.65, X.sootHigh, { ...E, cap: 'none' }));
    b.group(`frost_${k}`, [x, FROST.boost[0], 0], () => cyl(b, `frost_b${k}`, o, FROST.boost[0], FROST.boost[0] + FROST.boost[1], RB - 2.3, X.frostSkin, { ...E, cap: 'none' }));
  });
}

// The fire trench: an open steel channel across the trunk's head, a ridge in the middle, both ends open.
export function trench(b, T) {
  const y0 = DECK + 6, top = PAD - 14;
  for (const s of [-1, 1]) {
    const z = s * 62; b.box(`tr_wall${s}`, [-132, y0, z - 4], [132, top, z + 4], X.armour); b.box(`tr_cap${s}`, [-134, top, z - 6], [134, top + 6, z + 6], T.orange);
    for (const x of [-127, -83, -39, 39, 83, 127]) b.box(`tr_rib${s}${x}`, [x - 4, y0 - 4, s * 66], [x + 4, top + 1, s * 74], T.white);
    b.box(`tr_foot${s}`, [-134, y0 - 5, s * 60], [134, y0 + 3, s * 71], T.plate);
    // the water main of the deluge
    b.box(`tr_main${s}`, [-130, top - 13, s * 66], [130, top - 6, s * 72.5], X.pipeT);
  }
  for (const s of [-1, 1]) for (const [i, x, w] of [[0, -105, 18], [1, -61, 18], [2, 0, 35], [3, 61, 18], [4, 105, 18]]) { b.box(`tr_panel${s}${i}`, [x - w, y0 + 25, s * 66], [x + w, y0 + 44, s * 69], T.panel); if (i === 2) b.box(`tr_sign${s}`, [x - w + 6, y0 + 29, s * 69], [x + w - 6, y0 + 40, s * 70], X.hazard); }
  // sloped floor: four plates falling away from the ridge, and a kicker at each open end
  for (const s of [-1, 1]) { bar(b, `tr_floor${s}`, [0, y0 + 34, 0], [s * 122, y0 + 7, 0], 6, 116, X.scorch); bar(b, `tr_kick${s}`, [s * 118, y0 + 6, 0], [s * 142, y0 + 15, 0], 6, 124, T.plate); b.box(`tr_under${s}`, [s * 54, y0 - 6, -58], [s * 128, y0 + 1, 58], T.plate); }
  b.box('tr_ridge', [-9, y0 + 20, -58], [9, y0 + 40, 58], X.steel, { origin: [0, y0 + 30, 0], rotation: [0, 0, 45] });
  // table: cross beams that carry the boosters and the ship over the open channel
  for (const x of [-122, -57, 57, 122]) { b.box(`tb_beam${x}`, [x - 6, top + 1, -58], [x + 6, PAD - 3, 58], T.plate); b.box(`tb_plate${x}`, [x - 7, PAD - 3, -58], [x + 7, PAD - 1, 58], X.slat); }
  for (const s of [-1, 1]) b.box(`tb_long${s}`, [-51, top + 1.1, s * 50], [51, PAD - 3.1, s * 58], T.plate);
  // four clamps hold the ship by its foot fins, two carry each booster
  for (const [i, sx, sz] of [[0, 1, 1], [1, 1, -1], [2, -1, -1], [3, -1, 1]]) b.group(`hold${i}`, [sx * 53, PAD - 4, sz * 53], () => { b.box(`hd_a${i}`, [sx * 47.5, PAD - 6, sz * 47.5], [sx * 58, PAD + 10, sz * 58], T.orange); b.box(`hd_b${i}`, [sx * 40, PAD + 6, sz * 40], [sx * 54, PAD + 14, sz * 54], X.steel); });
  b.group('bst', [0, PAD, 0], () => { for (const s of [-1, 1]) for (const z of [-1, 1]) b.box(`bs_seat${s}${z}`, [s * BX - 16, PAD - 6, z * 27], [s * BX + 16, PAD + 7, z * 35], T.orange), b.box(`bs_beam${s}${z}`, [s * 63, PAD - 12, z * 27.5], [s * 116, PAD - 6, z * 34.5], X.steel); });
  // ten countdown lamps along the front, a walkway above them, seen from the dock below
  for (const i of range(10)) { const x = [-114, -96, -70, -52, -14, 14, 52, 70, 96, 114][i]; b.box(`cd_case${i}`, [x - 8.6, y0 + 3, 66], [x + 8.6, y0 + 21, 71], T.white); b.box(`cd_glass${i}`, [x - 6.5, y0 + 5.5, 71], [x + 6.5, y0 + 18.5, 71.8], X.glassO); b.group(`cd_on${i}`, [x, y0 + 12, 71], () => b.box(`lit_cd${i}`, [x - 6.5, y0 + 5.5, 71.7], [x + 6.5, y0 + 18.5, 72.8], X.lampO)); }
  for (const s of [-1, 1]) { b.box(`wk_floor${s}`, [-134, top + 2, s * 68], [134, top + 5, s * 88], X.slat); b.box(`wk_rail${s}`, [-134, top + 5, s * 87], [134, top + 23, s * 88], X.rail, { hide: ['up', 'down', 'east', 'west'] }); for (const x of [-105, -61, 61, 105]) bar(b, `wk_strut${s}${x}`, [x, y0 + 26, s * 70], [x, top + 2, s * 84], 4, 4, X.steel); }
  // two work lamps under the trench light the dock
  for (const s of [-1, 1]) { b.box(`wl_case${s}`, [s * 46 - 11, y0 - 11, 62], [s * 46 + 11, y0 - 5, 78], T.orange); b.box(`lit_dock${s}`, [s * 46 - 8, y0 - 13, 64], [s * 46 + 8, y0 - 11, 76], X.lampW); }
  // raking props and ribs between the old trunk and the trench
  for (const s of [-1, 1]) { for (const z of [-44, 0, 44]) { bar(b, `prop${s}${z}`, [s * 48, 216, z * 0.75], [s * 112, y0 - 4, z], 11, 11, T.white); b.box(`prop_h${s}${z}`, [s * 101, y0 - 10, z - 8], [s * 121, y0 - 4, z + 8], T.orange); } for (const x of [-30, 30]) bar(b, `propz${s}${x}`, [x, 222, s * 50], [x, y0 - 3, s * 65], 9, 9, T.white); b.box(`rib${s}`, [s * 84, y0 - 11, -58], [s * 92, y0 - 5, 58], X.steel); }
}

export const aim = (on, at, yaw, tilt) => { const r = Math.PI / 180, d = [Math.sin(yaw * r) * Math.cos(tilt * r), -Math.sin(tilt * r), Math.cos(yaw * r) * Math.cos(tilt * r)]; return { on, at: at.map((v, i) => v + d[i] * 5), dir: d.map((v) => Math.round(v * 1000) / 1000) }; };
export const flood = (b, T, n, x, y, z, yaw, tilt) => { b.group(`fl_${n}`, [x, y, z], () => { b.box(`fl_case${n}`, [x - 13, y - 8, z - 5], [x + 13, y + 8, z + 4], T.plate); for (const q of [-1, 1]) b.box(`lit_fl${n}${q}`, [x + q * 6.3 - 5, y - 5.5, z + 3.6], [x + q * 6.3 + 5, y + 5.5, z + 5.4], X.lampW, { hide: ['north'] }); }, [tilt, yaw, 0]); meta.anchors.floods.push(aim(n[0] === 'h' ? 'tw_top' : null, [x, y, z], yaw, tilt)); };
// What stands on the last bay and rises with it: winch house, crane, lamps, the column of the wait.
function head(b, T) {
  const f = GZ + GM;
  b.box('hd_floor', [-GM - 12, TOWER, GZ - GM - 10], [GM + 12, TOWER + 9, f + 12], T.orange); for (const s of [-1, 1]) { b.box(`hd_house${s}`, [s * 26, TOWER + 9, GZ - 30], [s * (GM + 8), TOWER + 36, GZ + 14], T.panel); b.box(`lit_house${s}`, [s * 28, TOWER + 20, GZ + 13.5], [s * (GM + 5), TOWER + 29, GZ + 14.8], X.lampW); }
  b.group('winch', [0, TOWER + 20, f - 2], () => b.prism('winch_drum', [0, TOWER + 20, f - 2], 10, 24, 'x', X.rubber, 8));
  for (const s of [-1, 1]) b.group(`cable${s > 0 ? '_r' : '_l'}`, [s * 7, TOWER + 12, f + 8], () => b.box(`cable_b${s}`, [s * 7 - 1.3, CTOP, f + 6.7], [s * 7 + 1.3, TOWER + 12, f + 9.3], X.steel));
  b.group('counterweight', [0, TOWER - 40, GZ + 4], () => { b.box('cw', [-14, TOWER - 84, GZ - 8], [14, TOWER - 14, GZ + 16], X.hazard); b.box('cw_top', [-16, TOWER - 14, GZ - 9], [16, TOWER - 6, GZ + 17], X.steel); });
  b.box('mast_a', [-34, TOWER + 36, GZ - 26], [-28, TOWER + 150, GZ - 20], T.white); b.box('mast_b', [-32.5, TOWER + 150, GZ - 24.5], [-29.5, TOWER + 226, GZ - 21.5], X.copper); b.box('lit_red_mast', [-34, TOWER + 226, GZ - 26], [-28, TOWER + 232, GZ - 20], X.lampR);
  for (const s of [-1, 1]) { b.box(`lit_red_h${s}`, [s * (GM + 6), TOWER + 9, f + 4], [s * (GM + 11), TOWER + 16, f + 9], X.lampR); b.box(`hd_arm${s}`, [s * (GM + 11), TOWER + 1, f + 2], [s * (GM + 34), TOWER + 6, f + 8], X.steel); flood(b, T, `h${s > 0 ? 'r' : 'l'}`, s * (GM + 27), TOWER - 8, f + 10, s * -16, 50); }
}
export function tower(b, T) {
  const f = GZ + GM, n = 9, y0 = 26, web = { hide: ['up', 'down', 'east', 'west'] };
  b.box('tw_footing', [-52, -2, GZ - 44], [52, 8, GZ + 44], X.conc); b.box('tw_shoe', [-42, 8, GZ - 42], [42, 22, GZ + 42], T.orange);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(`tw_boot${sx}${sz}`, [sx * (GM + 3), 22, GZ + sz * (GM + 3)], [sx * (GM - 14), 50, GZ + sz * (GM - 14)], T.plate);
  // nine bays of the same height; the last three are added one by one as the site grows
  const span = (tag, lo, hi) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(`tw_post${tag}${sx}${sz}`, [sx * GM, lo, GZ + sz * GM], [sx * (GM - 11), hi, GZ + sz * (GM - 11)], T.white); };
  const bay = (j) => { const y = y0 + j * BAY, up = y + BAY; for (const s of [-1, 1]) { b.box(`tw_girt${s}${j}`, [s * (GM - 2), up - 7, GZ - 25], [s * (GM - 8), up, GZ + 25], X.steel); for (const q of [-1, 1]) bar(b, `tw_x${s}${j}${q}`, [s * (GM - 5) + q * 1.1, y + 1, GZ - q * 24], [s * (GM - 5) + q * 1.1, up - 8, GZ + q * 24], 4, 4, T.white); }
    b.box(`tw_girtn${j}`, [-25, up - 7, GZ - GM + 2], [25, up, GZ - GM + 8], X.steel); if (j < 5) b.box(`tw_girts${j}`, [-25, up - 7, f - 9], [25, up, f - 3], T.plate); b.box(`tw_web${j}`, [-25, y, GZ - GM + 4], [25, up - 7, GZ - GM + 6], X.web, web); b.box(`ln_lift${j}`, [-8, y, GZ - 26], [8, up, GZ - 14], T.plate, { hide: ['up', 'down'] }); };
  const gallery = (i, y) => { b.box(`gal_floorb${i}`, [-GM - 18, y, GZ - GM - 16], [GM + 18, y + 4, GZ - 28], X.grate); b.box(`gal_edgeb${i}`, [-GM - 19, y - 3, GZ - GM - 17], [GM + 19, y + 0.5, GZ - GM - 12], T.orange);
    // the shaft stays open for the counterweight
    for (const s of [-1, 1]) { b.box(`gal_floor${i}${s}`, [s * 25, y, GZ - 28], [s * (GM + 18), y + 4, f - 4], X.grate); b.box(`gal_edge${i}${s}`, [s * (GM + 14), y - 3, GZ - GM - 12], [s * (GM + 19), y + 0.5, f - 3.5], T.orange); b.box(`gal_r${i}${s}`, [s * (GM + 17), y + 4, GZ - GM - 16], [s * (GM + 18), y + 22, f - 4], X.rail, { hide: ['up', 'down', 'north', 'south'] }); } b.box(`gal_rn${i}`, [-GM - 18, y + 4, GZ - GM - 16], [GM + 18, y + 22, GZ - GM - 15], X.rail, web); };
  const rails = (tag, lo, hi) => { for (const s of [-1, 1]) b.box(`tw_rail${tag}${s}`, [s * 20, lo, f - 1], [s * 28, hi, f + 6], X.steel); }, top6 = y0 + 6 * BAY;
  span('', 20, top6); rails('', 400, top6); for (const j of range(6)) bay(j); gallery(0, 300); gallery(1, 690);
  for (const j of range(n)) if (j > 5) b.group(`bay${j}`, [0, y0 + j * BAY, GZ], () => { span(j, y0 + j * BAY, y0 + (j + 1) * BAY); rails(j, y0 + j * BAY, y0 + (j + 1) * BAY); bay(j); if (j === 6) gallery(2, 880); });
  b.box('ln_ox', [17, 24, GZ - 20], [23, HOSE_Y - 1, GZ - 14], X.pipeT); b.box('ln_fuel', [-23, 24, GZ - 20], [-17, HOSE_Y - 1, GZ - 14], X.pipeO);

  // the carriage: rollers on the rails, the cradle for the ship in the middle and, once there are boosters, a two-link arm on each side
  b.group('carriage', [0, GRIP, f], () => {
    const c = CRADLE;
    b.box('ca_plate', [-28, GRIP + 62, f + 7], [28, CTOP, f + 14], T.plate); for (const y of [GRIP + 62, CTOP - 10]) b.box(`ca_beam${y}`, [-46, y, f + 5], [46, y + 10, f + 17], T.orange); b.box('ca_hazard', [-34, c - 26, f + 14], [34, c - 16, f + 16], X.hazard);
    for (const s of [-1, 1]) { for (const y of [66, 122]) b.box(`ca_roll${s}${y}`, [s * 17, GRIP + y, f + 1], [s * 31, GRIP + y + 9, f + 8], X.rubber); b.box(`ca_lamp${s}`, [s * 9, GRIP + 72, f + 14], [s * 21, GRIP + 84, f + 17], T.plate); b.box(`lit_ca${s}`, [s * 10.5, GRIP + 73.5, f + 16.6], [s * 19.5, GRIP + 82.5, f + 18], X.lampT); }
    // neck of the cradle: a boxed bracket that carries the weight back to the rails
    b.box('cr_neck', [-22, c - 24, f + 14], [22, c + 10, JAW[1] - 2], T.orange); b.box('cr_neckb', [-30, c - 18, f + 14], [30, c - 10, JAW[1] - 6], X.hazard); for (const s of [-1, 1]) { bar(b, `cr_strut${s}`, [s * 18, GRIP + 72, f + 16], [s * 18, c - 22, JAW[1] - 8], 11, 11, T.white); b.box(`cr_pin${s}`, [s * JAW[0] - 6, c - 13, JAW[1] - 6], [s * JAW[0] + 6, c + 13, JAW[1] + 6], X.steel); }
    b.box('cr_pad', [-8, c - 6, JAW[1] + 6], [8, c + 6, -47], X.rubber);
    const arc = (n, a, r0, r1, w, y, h, m) => b.box(n, [-w, y - h, r0], [w, y + h, r1], m, { origin: [0, y, 0], rotation: [0, a, 0] });
    for (const s of [-1, 1]) { const k = s > 0 ? 'r' : 'l', [px, pz] = [s * JAW[0], JAW[1]], [qx, qz] = [s * KNUCKLE[0], KNUCKLE[1]];
      b.group(`jaw_${k}`, [px, c, pz], () => { for (const [y, h] of [[c + 4.5, 5.8], [c - 14, 5]]) { arc(`jw_a${k}${h}`, s * 148, 48, 57, 12.6, y, h, T.white); arc(`jw_b${k}${h}`, s * 120, 48, 59.6, 14, y, h - 0.4, T.white); } for (const a of [148, 120]) arc(`jw_w${k}${a}`, s * a, 50, 57, 5, c - 5, 5, X.steel); arc(`jw_p${k}`, s * 134, 46.2, 48.4, 9, c, 6, X.rubber); b.box(`jw_pin${k}`, [qx - 5, c - 12, qz - 5], [qx + 5, c + 12, qz + 5], X.steel); arc(`jw_o${k}`, s * 134, 59, 63, 10, c - 5, 13, T.orange);
        b.group(`finger_${k}`, [qx, c, qz], () => { for (const [y, h] of [[c + 4.5, 5.8], [c - 14, 5]]) { arc(`fg_a${k}${h}`, s * 90, 48, 60, 13.8, y, h, T.white); arc(`fg_b${k}${h}`, s * 62, 48, 59.6, 13.6, y, h - 0.3, h > 5 ? X.hazard : T.orange); arc(`fg_c${k}${h}`, s * 35, 48.8, 59, 12, y, h - 0.6, h > 5 ? X.hazard : T.orange); } for (const a of [90, 62, 35]) arc(`fg_w${k}${a}`, s * a, 50, 57, 5, c - 5, 5, X.steel); for (const a of [76, 35]) { arc(`fg_h${k}${a}`, s * a, 54.4, 61, 5, c + 12, 11, X.steel); arc(`fg_hc${k}${a}`, s * a, 53.8, 62, 6, c + 23, 3, T.orange); } arc(`fg_p${k}`, s * 62, 46.2, 48.4, 10, c, 5, X.rubber); arc(`fg_t${k}`, s * 16, 47.4, 57, 7, c - 4, 12, X.steel); arc(`lit_ca_j${k}`, s * 90, 60, 61, 4, c + 4, 2.4, X.lampT); }); }); }
    b.group('arms', [0, GRIP, f], () => {
      b.box('ca_plate2', [-28, GRIP - 32, f + 7], [28, GRIP + 62, f + 14], T.plate); b.box('ca_beam-32', [-46, GRIP - 32, f + 5], [46, GRIP - 22, f + 17], T.orange); b.box('ca_beam24', [-46, GRIP + 26, f + 5], [46, GRIP + 34, f + 17], T.orange); b.box('ca_hazard2', [-34, GRIP + 4, f + 14], [34, GRIP + 14, f + 16], X.hazard); for (const s of [-1, 1]) { b.box(`ca_roll${s}-26`, [s * 17, GRIP - 26, f + 1], [s * 31, GRIP - 17, f + 8], X.rubber); b.box(`ca_knuckle${s}`, [s * (HX - 8), GRIP - 24, HZ - 8], [s * (HX + 8), GRIP + 26, HZ + 6], T.white); }
      for (const s of [-1, 1]) { const k = s > 0 ? 'r' : 'l', x = s * HX, D = 2 * LINK, at = (z) => HZ + z;
        // both links are drawn along +z and folded to their docked angles by the bones
        b.group(`arm_${k}`, [x, GRIP, HZ], () => {
          for (const y of [-20, 13]) b.box(`arm_ch${k}${y}`, [x - 6, GRIP + y, at(6)], [x + 6, GRIP + y + 9, at(LINK - 7)], T.white); b.box(`arm_hub${k}`, [x - 9, GRIP - 23, at(-7)], [x + 9, GRIP + 25, at(9)], T.orange);
          b.box(`arm_web${k}`, [x - 3.5, GRIP - 11, at(8)], [x + 3.5, GRIP + 13, at(LINK - 8)], X.web); b.box(`arm_ram${k}`, [x + s * 6, GRIP - 3, at(13)], [x + s * 12, GRIP + 3, at(38)], T.plate); b.box(`arm_rod${k}`, [x + s * 7.5, GRIP - 1.5, at(38)], [x + s * 10.5, GRIP + 1.5, at(LINK - 8)], X.steel);
          for (const y of [-21, 13.5]) b.box(`arm_fork${k}${y}`, [x - 8, GRIP + y, at(LINK - 9)], [x + 8, GRIP + y + 8, at(LINK + 8)], T.orange); b.box(`arm_pin${k}`, [x - 4, GRIP - 24, at(LINK - 4)], [x + 4, GRIP + 25, at(LINK + 4)], X.steel);
          b.group(`fore_${k}`, [x, GRIP, at(LINK)], () => {
            b.box(`arm_f_hub${k}`, [x - 7, GRIP - 12, at(LINK - 7)], [x + 7, GRIP + 13, at(LINK + 9)], T.white); b.box(`arm_f_beam${k}`, [x - 5, GRIP - 9, at(LINK + 9)], [x + 5, GRIP + 11, at(D - 54)], T.white); b.box(`arm_f_cap${k}`, [x - 6, GRIP + 11, at(LINK + 2)], [x + 6, GRIP + 13.5, at(D - 54)], T.orange);
            b.group(`head_${k}`, [x, GRIP, at(D)], () => {
              b.box(`arm_head${k}`, [x - 13, GRIP - 23, at(D - 54)], [x + 13, GRIP + 19, at(D - 45)], T.plate); b.box(`lit_arm${k}`, [x - 4, GRIP + 19, at(D - 52)], [x + 4, GRIP + 21, at(D - 46)], X.lampT); b.box(`arm_neck${k}`, [x - 10, GRIP - 10, at(D - 45)], [x + 10, GRIP + 12, at(D - 41)], X.steel);
              const grip = (n, a, r0, r1, w, h, m) => b.box(n, [x - w, GRIP + 1 - h, at(D) + r0], [x + w, GRIP + 1 + h, at(D) + r1], m, { origin: [x, GRIP, at(D)], rotation: [0, a, 0] });
              // two palms outside, one finger on each side that slides out of its palm round the collar
              for (const q of [-1, 1]) { grip(`palm${k}${q}`, q * 152, 36.5, 41, 15, 10, T.orange); if (q > 0) grip(`palm_p${k}`, 180, 31, 41, 4, 6, X.rubber); b.group(`claw_${k}${q > 0 ? 'a' : 'b'}`, [x, GRIP, at(D)], () => { grip(`claw_s${k}${q}`, q * 100, 31.5, 35.5, 14, 8, T.plate); grip(`claw_p${k}${q}`, q * 100, 30.3, 31.5, 9, 5, X.rubber); }); }
            });
          }, [0, s * (ARM_REST.fore - ARM_REST.up), 0]);
        }, [0, s * ARM_REST.up, 0]); }
    });
  });

  // ten teal lamps up the front of the tower: the time left before the ship is back, readable from anywhere in front
  b.group('tw_top', [0, TOWER, GZ], () => { head(b, T); b.box('tl_strip', [-7, 570, f - 3], [7, 1032, f + 1], X.armour); for (const i of range(10)) { const y = 578 + i * 45; b.box(`tl_case${i}`, [-6, y, f + 1], [6, y + 36, f + 2.4], X.dim); b.group(`tl_on${i}`, [0, y + 18, f + 2], () => b.box(`lit_tl${i}`, [-4.5, y + 2, f + 2], [4.5, y + 34, f + 3.2], X.lampT)); }

  // the bascule crane: its rear weight drops into the head as the boom rises
  b.group('slew', [0, TOWER + 9, GZ], () => {
    cyl(b, 'sl_ring', [0, GZ], TOWER + 9, TOWER + 16, 25, X.steel, { sides: 8 });
    for (const s of [-1, 1]) { b.box(`hd_cheek${s}`, [s * 14, TOWER + 16, GZ - 13], [s * 22, BOOM_Y + 12, GZ + 13], T.white); b.box(`hd_cap${s}`, [s * 12.5, BOOM_Y - 9, GZ - 9], [s * 24, BOOM_Y + 9, GZ + 9], X.steel); }
  b.group('boom', [0, BOOM_Y, GZ], () => {
    b.box('bm_king', [-4, BOOM_Y + 7, GZ - 4], [4, BOOM_Y + 74, GZ + 4], T.white); b.box('bm_crown', [-6, BOOM_Y + 70, GZ - 7], [6, BOOM_Y + 78, GZ + 7], T.orange);
    for (const [i, z] of [[0, 190], [1, 350]]) bar(b, `bm_tie${i}`, [0, BOOM_Y + 73 + i * 1.5, GZ + 5], [0, BOOM_Y + 17, GZ + z], 2, 2, X.steel); bar(b, 'bm_tie2', [0, BOOM_Y + 73, GZ - 5], [0, BOOM_Y + 9, GZ - 44], 3, 3, X.steel);
    for (const s of [-1, 1]) { b.box(`bm_low${s}`, [s * 11, BOOM_Y - 10, GZ - 52], [s * 5, BOOM_Y - 4, GZ + BOOM], T.orange); }
    b.box('bm_top', [-3, BOOM_Y + 12, GZ - 40], [3, BOOM_Y + 18, GZ + BOOM - 40], T.orange); b.box('bm_webm', [-1, BOOM_Y - 5, GZ - 40], [1, BOOM_Y + 13, GZ + BOOM - 20], X.web, { hide: ['up', 'down', 'north', 'south'] }); b.box('bm_webl', [-6, BOOM_Y - 8, GZ - 40], [6, BOOM_Y - 6, GZ + BOOM], X.web, { hide: ['north', 'south', 'east', 'west'] });
    b.box('bm_pin', [-14, BOOM_Y - 7, GZ - 7], [14, BOOM_Y + 7, GZ + 7], X.steel); b.box('bm_weight', [-10, BOOM_Y - 24, GZ - 51], [10, BOOM_Y + 10, GZ - 28], X.hazard); b.box('bm_nose', [-13, BOOM_Y - 12, GZ + BOOM - 6], [13, BOOM_Y - 2, GZ + BOOM + 4], T.plate); b.box('lit_red_boom', [-3, BOOM_Y - 2, GZ + BOOM - 3], [3, BOOM_Y + 4, GZ + BOOM + 3], X.lampR);
    b.group('trolley', [0, BOOM_Y - 10, TROLLEY_Z], () => { b.box('tro', [-14, BOOM_Y - 16, TROLLEY_Z - 9], [14, BOOM_Y - 10, TROLLEY_Z + 9], T.plate); b.group('hang', [0, BOOM_Y - 16, TROLLEY_Z], () => { b.group('rope', [0, BOOM_Y - 16, TROLLEY_Z], () => { for (const s of [-1, 1]) b.box(`rope${s}`, [s * 7 - 0.8, BOOM_Y - 116, TROLLEY_Z - 0.8], [s * 7 + 0.8, BOOM_Y - 16, TROLLEY_Z + 0.8], X.steel); });
      b.group('hook', [0, BOOM_Y - 116, TROLLEY_Z], () => { const y = BOOM_Y - 116; b.box('hook_bar', [-30, y - 6, TROLLEY_Z - 5], [30, y, TROLLEY_Z + 5], T.orange); b.box('hook_block', [-10, y, TROLLEY_Z - 5], [10, y + 8, TROLLEY_Z + 5], X.steel); b.box('lit_hook', [-4, y - 9, TROLLEY_Z - 3], [4, y - 6, TROLLEY_Z + 3], X.lampW); b.group('sling', [0, y - 6, TROLLEY_Z], () => { b.box('pal_net', [-28.5, y - 14, TROLLEY_Z - 6], [28.5, y - 11, TROLLEY_Z + 6], X.steel); for (const i of [-1, 0, 1]) b.box(`pal_strap${i}`, [i * 19 - 1.2, y - 31.3, TROLLEY_Z - 9.2], [i * 19 + 1.2, y - 13.5, TROLLEY_Z + 9.2], X.rubber); for (const s of [-1, 1]) b.box(`pal_sling${s}`, [s * 26, y - 11, TROLLEY_Z - 1], [s * 24, y - 6, TROLLEY_Z + 1], X.steel); }); }); }); });
  });
  });
  });

  // two hoses: oxygen on the right, fuel on the left, each fed by its line inside the tower
  for (const s of [-1, 1]) { const x = s * 33, y = HOSE_Y, L = 62, m = s > 0 ? X.pipeT : X.pipeO; b.box(`ln_out${s}`, [s * 17, y - 3, GZ - 20], [x + s * 3, y + 3, GZ - 14], m); b.box(`ln_fwd${s}`, [x - 3, y - 3.1, GZ - 14], [x + 3, y + 3.1, f + 2], m);
    b.group(s > 0 ? 'hose_ox' : 'hose_fuel', [x, y, f + 5], () => { b.box(`hs_knuckle${s}`, [x - 7, y - 14, f - 1], [x + 7, y + 12, f + 11], T.white); b.box(`hs_beam${s}`, [x - 4, y - 12, f + 11], [x + 4, y - 5, f + L - 6], T.orange); b.box(`hs_pipe${s}`, [x - 4, y - 4, f + 11], [x + 4, y + 4, f + L - 4], m); b.box(`hs_head${s}`, [x - 8, y - 8, f + L - 8], [x + 8, y + 8, f + L], X.steel); }, [0, -s * HOSE_A, 0]); }
}

export function farm(b, T) {
  for (const s of [-1, 1]) { const o = [s * 92, -150], m = s > 0 ? X.oxy : T.orange, p = s > 0 ? X.pipeT : X.pipeO;
    b.box(`fm_foot${s}`, [s * 64, -2, -178], [s * 120, 9, -122], X.conc); const e = { sides: 8 }; cyl(b, `fm_base${s}`, o, 9, 22, 26, T.plate, { ...e, cap: 'up' }); cyl(b, `fm_tank${s}`, o, 22, 154, 24, X.tank, { ...e, cap: 'none' }); for (const i of range(8)) onto(b, `fm_rib${s}${i}`, o, 22.5 + i * 45, 23.5, 3, 4, 47, 136, T.white, { hide: ['north', 'up', 'down'] }); for (const y of [40, 136]) cyl(b, `fm_hoop${s}${y}`, o, y, y + 7, 25.6, m, e); cone(b, `fm_dome${s}`, o, 154, 168, 24, 11, X.tank, e); cyl(b, `fm_cap${s}`, o, 167, 176, 10, m, e);
    b.box(`fm_pipe${s}`, [s * 88, 172, -153], [s * 38, 178, -147], p); b.box(`fm_drop${s}`, [s * 44, 26, -153], [s * 38, 172, -147], p); b.box(`fm_in${s}`, [s * 38, 26, -159], [s * 17, 32, -153], p); b.box(`fm_valve${s}`, [s * 36, 60, -157], [s * 46, 72, -143], X.steel);
    b.group(`frost_t${s > 0 ? 'r' : 'l'}`, [o[0], FROST.tank[0], o[1]], () => cyl(b, `frost_f${s}`, o, FROST.tank[0], FROST.tank[0] + FROST.tank[1], 24.4, X.frostSkin, { sides: 8, cap: 'none' }));
  }
}

export function lamps(b, T) {
  // two floodlight masts in front, aimed at the rocket; four more on the galleries
  for (const s of [-1, 1]) { const x = s * 144, z = 182; b.box(`lm_foot${s}`, [x - 9, -1, z - 9], [x + 9, 7, z + 9], X.conc); b.box(`lm_pole${s}`, [x - 3.5, 7, z - 3.5], [x + 3.5, 142, z + 3.5], T.white); b.box(`lm_boot${s}`, [x - 6, 7, z - 6], [x + 6, 22, z + 6], T.orange); b.box(`lm_bar${s}`, [x - 17, 134, z - 3], [x + 17, 140, z + 3], X.steel); flood(b, T, `m${s > 0 ? 'r' : 'l'}`, x, 149, z, s * -141.6, -68); flood(b, T, `g${s > 0 ? 'r' : 'l'}`, s * (GM + 38), 712, GZ + 22, s * -14, 24); }
}

// one delivered unit, 17 px: bars, crates, drums or coils
export function unit(b, n, kind, x, y, z) {
  if (kind === 0) { b.box(`${n}a`, [x - 8.5, y, z - 8.5], [x + 8.5, y + 12, z + 8.5], X.bars); b.box(`${n}b`, [x - 6, y + 12, z - 8.5], [x + 6, y + 17, z + 8.5], X.bars); }
  else if (kind === 1) b.box(`${n}a`, [x - 8.5, y, z - 8.5], [x + 8.5, y + 17, z + 8.5], X.crate);
  else if (kind === 2) cyl(b, `${n}a`, [x, z], y, y + 17, 8.4, X.drum, { sides: 8, cap: 'up' });
  else { b.box(`${n}a`, [x - 7, y, z - 8.5], [x + 7, y + 17, z + 8.5], X.coil); b.box(`${n}b`, [x - 8.5, y + 5, z - 3.5], [x + 8.5, y + 12, z + 3.5], X.steel); }
}
// The four stands, squared to the block grid: the port beside each takes the item, the curtain lets it out, the pallet shows what has been delivered.
export function stands(b, T) {
  STANDS.forEach(([x, z], i) => { const side = i < 2 ? -1 : 1;
    b.group(`stand${i}`, [x, 0, z], () => {
      b.box(`st_foot${i}`, [x - 32, -1, z - 32], [x + 32, 2, z + 16], X.conc); b.box(`st_deck${i}`, [x - 30, 2, z - 12], [x + 30, DECK_Y, z + 13], X.pallet);
      b.box(`st_hut${i}`, [x - 31.5, 2, z - 31.5], [x + 31.5, 28, z - 12], X.hut); b.box(`st_roof${i}`, [x - 33, 28, z - 33], [x + 33, 32, z - 10], T.orange);
      b.box(`st_lampc${i}`, [x - 8, 32, z - 27], [x + 8, 36, z - 17], T.plate); b.box(`lit_stand${i}`, [x - 6, 36, z - 25], [x + 6, 39, z - 19], X.lampW);
      b.box(`st_board${i}`, [x - 20, 32, z - 14], [x + 20, 58, z - 10.4], T.plate); b.box(`lit_board${i}`, [x - 18, 34, z - 10.4], [x + 18, 56, z - 9.6], X.board); b.box(`st_mat${i}`, [x + side * 40 - 8, -1, z + 1], [x + side * 40 + 8, 0.7, z + 15], X.arrow);
      for (const j of range(3)) b.group(`cur${i}_${j}`, [x + (j - 1) * UNIT, DECK_Y + 18.5, z - 11], () => b.box(`st_cur${i}${j}`, [x + (j - 1) * UNIT - 9, DECK_Y + 0.5, z - 11.6], [x + (j - 1) * UNIT + 9, DECK_Y + 18.5, z - 10.8], X.curtain));
      port(b, `port${i}`, 'item', [x + side * 40, 0, z - 8]);
    });
    b.group(`pal${i}`, [x, DECK_Y, z], () => { for (const j of range(3)) b.group(`unit${i}_${j}`, [x + (j - 1) * UNIT, DECK_Y, z], () => unit(b, `un${i}${j}`, i, x + (j - 1) * UNIT, DECK_Y, z)); }); });
}

export function guides(b, T) {
  // landing lights on the four corners of the table, they blink when the ship comes home
  for (const [i, sx, sz] of [[0, 1, 1], [1, 1, -1], [2, -1, -1], [3, -1, 1]]) { b.box(`gd_case${i}`, [sx * 124, PAD - 9, sz * 74], [sx * 132, PAD + 3, sz * 82], T.orange); b.box(`lit_guide${i}`, [sx * 125, PAD + 3, sz * 75], [sx * 131, PAD + 8, sz * 81], X.lampT); }
}
export function dockExtras(b, T) {
  // the launch post, alone in the middle of the dock
  const lx = 0, z = 154; b.box('lv_foot', [lx - 15, 8.6, z - 15], [lx + 15, 12, z + 11], T.orange); b.box('lv_base', [lx - 11, 12, z - 11], [lx + 11, 30, z + 8], T.white); b.box('lv_top', [lx - 13, 30, z - 13], [lx + 13, 34, z + 10], X.hazard);
  b.box('lv_post', [lx - 3, 34, z - 12], [lx + 3, 60, z - 8], X.steel); b.box('lv_frame', [lx - 14, 60, z - 14], [lx + 14, 86, z - 10], T.orange); b.box('lit_sign', [lx - 12, 62, z - 10], [lx + 12, 84, z - 9], X.signGo);
  b.group('lever', [lx, 33, z], () => { for (const s of [-1, 1]) b.box(`lv_arm${s}`, [lx + s * 10 - 2, 33, z - 2], [lx + s * 10 + 2, 52, z + 2], X.steel); b.box('lit_lever', [lx - 16, 51, z - 4], [lx + 16, 59, z + 4], X.lampO); });
  guides(b, T);
}

// removes whole bones of the shared base
export function prune(b, re) { const gone = new Set(), all = (g) => { for (const c of g.children) typeof c === 'string' ? gone.add(c) : all(c); }, walk = (l) => l.filter((g) => { if (typeof g === 'string') return true; if (re.test(g.name)) { all(g); return false; } g.children.splice(0, g.children.length, ...walk(g.children)); return true; }); b.root.splice(0, b.root.length, ...walk(b.root)); b.elements = b.elements.filter((e) => !gone.has(e.uuid)); }

export function build(b) {
  const T = base(b, { drop: /^(rail_post|rail_bar|deck_pipe|deck_strut|fpod|cart_|dock_(stop|rail|tie|bed|post))/ });
  prune(b, /^(cargo|freight|cart)$/); meta.anchors.floods.length = 0; trench(b, T); tower(b, T); farm(b, T); lamps(b, T); dockExtras(b, T); stands(b, T); site(b, T); ship(b); for (const s of [-1, 1]) booster(b, s);
  Object.assign(meta.anchors, { vents: { ship: [[RS * 0.7, PAD + 196, RS * 0.7], [-RS * 0.7, PAD + 197, RS * 0.7]], boost: [0, PAD + 214, RB], tank: [[92, 178, -150], [-92, 178, -150]] } });
}
