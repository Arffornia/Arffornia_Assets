// The two boosters: painted barrels with a roll pattern, the collar the claw closes on, a cold gas bay behind an open lattice, four grid fins on real hinges.
import { X, mk, mkc, beam, plate, armour, tube, chrome, steel, lamp, cyl, cone, onto, range, sideOf, pick, inside } from './c6_kit.mjs';
import { PAD, BX, RB, FROST } from './c5_spec.mjs';
import { boosterEngine } from './c6_engines.mjs';
import { panel, band, arch, plumb, lattice, quilt, foam, frost, tiles } from './c6_skins.mjs';

const E = { sides: 8 }, UD = ['up', 'down'];
// barrels 44 px high, a weld bead between them; the first two carry the black and white quarters that show the roll from the ground
const barrel = (y0) => mkc((d, c) => { const i = sideOf(c, 8) % 4; d.fill((x, y) => { const h = Math.round(c.y1 - y) - y0, row = Math.floor(h / 44), v = 43 - (((h % 44) + 44) % 44), dark = y0 < PAD + 100 && row >= 2 && row < 4 && (i + row) % 2 === 0, r = dark ? 'gun' : 'hul', k = 2; if (v === 0) return [r, 4]; if (v === 43) return [r, 0]; if (v === 1 || v === 42) return ['alu', x % 3 === 0 ? 4 : 2]; if (x === 0) return [r, 3]; if (x === d.w - 1) return [r, 1]; if (v === 5 && x % 4 === 2) return [r, 4]; if (v === 6 && x % 4 === 2) return [r, 1]; return [r, k]; });
  for (let row = 0; row < 4; row++) { const y = Math.round(c.y1 - y0) - (row + 1) * 44; if ((i + row * 3) % 5 === 1) { d.relief(5, y + 14, 11, 13, 'hul', 3); d.r(12, y + 19, 2, 4, 'gun', 1); d.r(4, y + 16, 1, 3, 'gun', 2); d.r(4, y + 22, 1, 3, 'gun', 2); } if ((i + row * 3) % 7 === 3) for (const [a, w] of [[0, 9], [2, 6], [4, 8]]) d.hl(6, y + 24 + a, w, 'tnk', 1); } });
// service hatch: worn white paint round a warning triangle, bolts all round, ice in the lower corners
const hatch = mk((d) => { d.relief(0, 0, d.w, d.h, 'pnt', 3); if (d.w < 9 || !d.side) return; for (let x = 1; x < d.w - 1; x += 3) { d.p(x, 1, 'gun', 3); d.p(x, d.h - 2, 'gun', 3); } for (let y = 4; y < d.h - 3; y += 4) { d.p(1, y, 'gun', 3); d.p(d.w - 2, y, 'gun', 3); } d.art(3, 4, ['...s...', '..sks..', '..sks..', '.sskss.', '.ssKss.', 'sssksss', '.......'], { s: ['sig', 3], k: ['blk', 1], K: ['sig', 2] }); for (const [x, y] of [[0, 17], [0, 18], [1, 19], [0, 19], [2, 19], [12, 19], [13, 18], [13, 19]]) d.p(x, y, 'ice', 3); });
// a grid fin is all blades: deep cells, a lit edge on each
const fin = mk((d) => { if (Math.min(d.w, d.h) < 6) { d.fill((x, y) => ['alu', (d.w > d.h ? x : y) % 5 === 0 ? 4 : 2]); return; } d.fill((x, y) => { if (x < 2 || y < 2 || x > d.w - 3 || y > d.h - 3) return ['alu', x === 0 || y === 0 ? 4 : x === d.w - 1 || y === d.h - 1 ? 1 : 3]; const u = (x - 2) % 5, v = (y - 2) % 5; return u === 4 ? ['alu', 2] : v === 4 ? ['alu', 4] : v === 0 ? ['gun', 1] : null; }); });

// the track the claw closes on: two rails, a ribbed steel groove between them
const grip = mk((d) => { d.fill((x, y) => (d.side ? (y < 5 || y > d.h - 6 ? ['gun', y === 0 || y === d.h - 5 ? 4 : y === 4 || y === d.h - 1 ? 0 : 2] : ['alu', x % 4 === 0 ? 4 : x % 4 === 3 ? 0 : 2]) : ['gun', 2])); if (d.side) { d.hl(0, 5, d.w, 'gun', 0); for (let x = 4; x < d.w - 3; x += 8) for (const y of [2, d.h - 3]) d.p(x, y, 'chr', 4); } });
// open bay: corner posts and two hoops
const posts = mk((d) => d.fill((x, y) => { if (!d.side) return null; if (y < 3 || y > d.h - 4) return ['alu', y === 0 || y === d.h - 3 ? 4 : y === 2 || y === d.h - 1 ? 1 : 2]; return x < 3 || x > d.w - 4 ? ['alu', x === 0 || x === d.w - 3 ? 4 : x === 2 || x === d.w - 1 ? 1 : 2] : null; }));
export function booster(b, s) {
  const k = s > 0 ? 'r' : 'l', o = [s * BX, 0], x = s * BX, inn = s > 0 ? 'east' : 'west';
  b.group(`booster_${k}`, [x, PAD, 0], () => {
    boosterEngine(b, s);
    cone(b, `b_skirt${k}`, o, PAD + 2, PAD + 31, 31, 27, arch, { ...E, hide: [...UD, 'east', 'west'] }); inside(b, /^b_skirt/); cyl(b, `b_base${k}`, o, PAD + 12, PAD + 32, 17, plumb, { ...E, cap: 'down' }); cyl(b, `b_band${k}`, o, PAD + 30, PAD + 41, 28, band('bnd', 1), E);
    cyl(b, `b_tank${k}`, o, PAD + 41, PAD + 217, RB - 3, barrel(PAD + 41), { ...E, cap: 'none' }); cyl(b, `b_hoop${k}`, o, PAD + 127, PAD + 131, RB + 0.6, steel('alu'), E);
    // corner straps on the outer faces: they stay clear of the frost
    for (const i of [1, 3, 5, 7]) onto(b, `b_rib${k}${i}`, o, 22.5 + i * 45, RB - 3, 4, 5, PAD + 41, PAD + 217, beam('hul', { s: 44, solid: 1 }), { hide: ['north', ...UD] });
    b.group(`bx_${k}`, [x, PAD + 217, 0], () => { cyl(b, `b_tankx${k}`, o, PAD + 217, PAD + 347, RB - 3, barrel(PAD + 217), { ...E, cap: 'none' }); cyl(b, `b_hoopx${k}`, o, PAD + 216, PAD + 220, RB + 1.2, band('acc'), E); for (const i of [1, 3, 5, 7]) onto(b, `b_ribx${k}${i}`, o, 22.5 + i * 45, RB - 3, 4, 5, PAD + 217, PAD + 347, beam('hul', { s: 33, solid: 1 }), { hide: ['north', ...UD] }); });
    b.group(`bt_${k}`, [x, PAD + 217, 0], () => {
      // the collar the claw closes on: black armour between two lips
      cyl(b, `b_collar${k}`, o, PAD + 222, PAD + 246, RB + 1, grip, { ...E, cap: 'none' }); cyl(b, `b_lip${k}`, o, PAD + 246, PAD + 251, RB + 4.5, band('bnd'), E); cyl(b, `b_lip2${k}`, o, PAD + 217, PAD + 222, RB + 3.4, band('bnd'), E);
      cyl(b, `b_inter${k}`, o, PAD + 251, PAD + 284, RB - 1, posts, { ...E, cap: 'none' }); cyl(b, `b_core${k}`, o, PAD + 251, PAD + 284, 13, quilt('foil'), { ...E, cap: 'none' }); // cold gas bottles stand in the bay, a brass line joins them
      for (const i of range(4)) { const a = (i * 90) + 45, q = { origin: [x, PAD, 0], rotation: [0, a - 45, 0], hide: UD }; b.box(`b_bottle${k}${i}`, [x - 5, PAD + 252, 12.4], [x + 5, PAD + 277, 21.6], tube(i % 2 ? 'oxy' : 'alu', { s: 25 }), q); b.box(`b_neck${k}${i}`, [x - 2, PAD + 277, 15], [x + 2, PAD + 283, 19], steel('chr'), q); } cyl(b, `b_main${k}`, o, PAD + 279, PAD + 281, 19.6, tube('cop', { plain: 1 }), { ...E, cap: 'none' }); cyl(b, `lit_core${k}`, o, PAD + 266, PAD + 268, 13.5, lamp('lampT'), { ...E, cap: 'none' }); cyl(b, `b_accent${k}`, o, PAD + 284, PAD + 293, RB + 1, band('acc', 1), E);
      cone(b, `b_nose_a${k}`, o, PAD + 293, PAD + 309, RB, 20, panel({ course: 16, few: 1 }), { ...E, hide: UD }); cone(b, `b_nose_b${k}`, o, PAD + 309, PAD + 321, 20, 10, band('bnd', 2), { ...E, hide: UD }); cyl(b, `b_tip${k}`, o, PAD + 320, PAD + 324, 7.6, steel('alu'), { sides: 8, cap: 'up' }); b.box(`lit_red_b${k}`, [x - 1.5, PAD + 324, -1.5], [x + 1.5, PAD + 326, 1.5], lamp('lampR'), { hide: ['down'] });
      // cold gas thrusters that turn it over: a block with two mouths, front and back
      for (const q of [-1, 1]) b.box(`b_rcs${k}${q}`, [x - 5, PAD + 296, q * 21], [x + 5, PAD + 305, q * 27], mk((d) => { d.relief(0, 0, d.w, d.h, 'gun', 2); if (d.w > 8 && d.side) for (const u of [2, d.w - 5]) { d.r(u, 3, 3, 3, 'blk', 0); d.hl(u, 6, 3, 'chr', 3); } }), { hide: ['down', q > 0 ? 'north' : 'south'] });
      for (const i of range(4)) { const a = 45 + i * 90; b.group(`gf_yaw_${k}${i}`, [x, PAD + 256, 0], () => { b.box(`gf_root${k}${i}`, [x - 8, PAD + 251, 24], [x + 8, PAD + 258, 31], plate('gun'), { hide: ['north', 'down'] }); b.group(`gridfin_${k}${i}`, [x, PAD + 256, 29], () => { b.box(`gf${k}${i}`, [x - 12, PAD + 258, 27], [x + 12, PAD + 287, 32], fin); b.box(`gf_arm${k}${i}`, [x - 3, PAD + 254, 26.5], [x + 3, PAD + 270, 32.6], plate('bnd'), { hide: ['down', 'east', 'west'] }); }); }, [0, a, 0]); }
      b.group(`clamp_${k}1`, [x - s * 24, PAD + 266, 0], () => { b.box(`b_link${k}262`, [x - s * 24, PAD + 262, -5], [x - s * 41, PAD + 270, 5], plate('gun'), { hide: ['east', 'west'] }); b.box(`b_pad${k}262`, [x - s * 36, PAD + 259, -8], [x - s * 41, PAD + 273, 8], plate('sig', { worn: 1 }), {}); });
    });
    // the front of the barrel carries something all the way up: a ladder of rungs, two bolted hatches, a tally of its flights in raised tiles
    { const w = { hide: ['north'] }; for (const y of [58, 146]) { b.box(`b_hatch${k}${y}`, [x - 7, PAD + y, RB - 3], [x + 7, PAD + y + 20, RB + 1.2], hatch, w); b.box(`b_hatchh${k}${y}`, [x + 3, PAD + y + 8, RB + 1.2], [x + 5, PAD + y + 13, RB + 2.6], steel('chr'), w); } for (let i = 0; i < 5; i++) b.box(`b_rung${k}${i}`, [x - 4, PAD + 84 + i * 8, RB - 3], [x + 4, PAD + 86 + i * 8, RB + 1.4], steel('alu'), w); b.box(`b_vent${k}`, [x - 6, PAD + 194, RB - 3], [x + 6, PAD + 212, RB + 0.8], plate('gun', { f: 'v', s: 40 }), w); }
    // cable duct with its clips, and a feed pipe that runs down the front
    const q = { origin: [x, PAD, 0], rotation: [0, s * 128, 0], hide: ['north', ...UD] }; b.box(`b_race${k}`, [x - 4, PAD + 44, 21], [x + 4, PAD + 214, 28.5], beam('gun', { s: 34, solid: 1 }), q); b.box(`b_feed${k}`, [x - 2.5, PAD + 50, 21], [x + 2.5, PAD + 214, 26.6], tube('cop', { s: 34 }), { ...q, rotation: [0, s * 45, 0] }); b.box(`b_feedbox${k}`, [x - 5, PAD + 41, 21], [x + 5, PAD + 54, 29], plate('bnd'), { ...q, rotation: [0, s * 45, 0], hide: ['north', 'down'] });
    b.group(`clamp_${k}0`, [x - s * 24, PAD + 66, 0], () => { b.box(`b_link${k}62`, [x - s * 24, PAD + 62, -5], [x - s * 41, PAD + 70, 5], plate('gun'), { hide: ['east', 'west'] }); b.box(`b_pad${k}62`, [x - s * 36, PAD + 59, -8], [x - s * 41, PAD + 73, 8], plate('sig', { worn: 1 }), {}); }); void inn;
    // last level: swept tail fins and two gilded belts
    b.group(`mv_l3b${k}`, [x, PAD, 0], () => { for (const a of [0, s * 90, 180]) { const w = { origin: [x, PAD, 0], rotation: [0, a, 0] }; b.box(`l3_tail${k}${a}`, [x - 2.5, PAD + 34, 26], [x + 2.5, PAD + 104, 37], tiles, { ...w, hide: ['north'] }); b.box(`l3_tailb${k}${a}`, [x - 3, PAD + 34, 37], [x + 3, PAD + 82, 47], band('acc', 2), { ...w, hide: ['north'] }); }
      { const a = s * 62 * Math.PI / 180, q = [x + Math.sin(a) * 37.5, Math.cos(a) * 37.5]; cone(b, `l3_ofoot${k}`, q, PAD + 108, PAD + 120, 6, 10.5, plate('gun'), { ...E, hide: ['up'] }); cyl(b, `l3_otank${k}`, q, PAD + 120, PAD + 292, 10, foam, { ...E, cap: 'none' }); for (const y of [122, 203, 284]) cyl(b, `l3_oring${k}${y}`, q, PAD + y, PAD + y + 7, 11.2, band('bnd'), E); cone(b, `l3_onose${k}`, q, PAD + 291, PAD + 320, 10.4, 2.4, band('acc', 2), { ...E, hide: UD }); }
      for (const y of [110, 206, 300]) cyl(b, `l3_belt${k}${y}`, o, PAD + y, PAD + y + 9, RB + 1.4, band('foil', 1), E); });
    b.box(`decal_emblem_b${k}`, [x - 6.4, PAD + 174, RB - 4], [x + 6.4, PAD + 187, RB + 1.4], X.blank, { hide: ['north'] });
    b.group(`soot_${k}`, [x, PAD, 0], () => cyl(b, `soot_b${k}`, o, PAD + 42, PAD + 104, RB - 2.65, X.sootLow, { ...E, cap: 'none' })); b.group(`soot2_${k}`, [x, PAD, 0], () => cyl(b, `soot_t${k}`, o, PAD + 132, PAD + 216, RB - 2.65, X.sootHigh, { ...E, cap: 'none' }));
    b.group(`frost_${k}`, [x, FROST.boost[0], 0], () => cyl(b, `frost_b${k}`, o, FROST.boost[0], FROST.boost[0] + FROST.boost[1], RB - 2.3, frost, { ...E, cap: 'none' }));
  });
  void chrome; void pick;
}
