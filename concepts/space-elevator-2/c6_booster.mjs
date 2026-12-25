// The two boosters: painted barrels with a roll pattern, the collar the claw closes on, a cold gas bay behind an open lattice, four grid fins on real hinges.
import { X, mk, mkc, beam, plate, tube, chrome, steel, lamp, cyl, cone, onto, range, sideOf, pick, inside } from './c6_kit.mjs';
import { PAD, BX, RB, FROST } from './c5_spec.mjs';
import { coat, blank, mark, way } from './c6_team.mjs';
import { boosterEngine } from './c6_engines.mjs';
import { panel, band, bricks, arch, shield, quilt, drum, frost, tiles, slope, field, grille, bolt } from './c6_skins.mjs';

const E = { sides: 8 }, UD = ['up', 'down'];
// barrels 44 px high, a rolled bead between them, each side one plate, a steel one here and there
const barrelOf = (paint) => mkc((d, c) => { const i = sideOf(c, 8) % 4, n = Math.ceil(d.h / 44); for (let r = 0; r < n; r++) { const bot = d.h - r * 44, y = Math.max(0, bot - 44), h = bot - y, R = paint || ((i * 3 + r * 5) % 7 === 2 ? 'stm' : 'hul'); if (h < 4) continue;
  d.r(0, y, d.w, h, R, 2); d.hl(0, y, d.w, R, 4); d.hl(0, y + 1, d.w, 'stm', 3); d.hl(0, y + 2, d.w, R, 0); d.vl(0, y + 3, h - 4, R, 3); d.vl(d.w - 1, y + 3, h - 4, R, 1); d.hl(0, bot - 1, d.w, R, 0); d.hl(0, bot - 2, d.w, R, 1); if (h < 20) continue;
  for (let x = 2; x < d.w - 1; x += 5) { bolt(d, x, y + 4, R); bolt(d, x, bot - 5, R); } d.hl(3, y + 9, 7, R, 3); d.hl(3, y + 10, 4, R, 3); d.hl(d.w - 9, bot - 9, 6, R, 1); const q = (i + r * 3) % 5; if (q === 1) { d.relief(4, y + 15, 11, 14, R, 3); d.r(11, y + 20, 2, 4, 'brx', 3); for (const v of [17, 25]) d.r(3, y + v, 2, 2, 'stm', 3); } if (q === 3) for (let v = 0; v < 12; v += 3) { d.hl(5, y + 16 + v, 9, R, 4); d.hl(5, y + 17 + v, 9, 'irn', 0); } } });
const barrel = barrelOf();
export const painted = barrelOf('tem');
// service hatch: worn white paint round a warning triangle, bolts all round, ice in the lower corners
const hatch = mk((d) => { d.relief(0, 0, d.w, d.h, 'pnt', 3); if (d.w < 9 || !d.side) return; for (let x = 1; x < d.w - 1; x += 3) { d.p(x, 1, 'gun', 3); d.p(x, d.h - 2, 'gun', 3); } for (let y = 4; y < d.h - 3; y += 4) { d.p(1, y, 'gun', 3); d.p(d.w - 2, y, 'gun', 3); } d.art(3, 4, ['...s...', '..sks..', '..sks..', '.sskss.', '.ssKss.', 'sssksss', '.......'], { s: ['sig', 3], k: ['blk', 1], K: ['sig', 2] }); for (const [x, y] of [[0, 17], [0, 18], [1, 19], [0, 19], [2, 19], [12, 19], [13, 18], [13, 19]]) d.p(x, y, 'ice', 3); });
// the track the claw closes on: two iron rails, a ribbed steel groove between them
const grip = mk((d) => { d.fill((x, y) => (d.side ? (y < 5 || y > d.h - 6 ? ['irn', y === 0 || y === d.h - 5 ? 4 : y === 4 || y === d.h - 1 ? 0 : 2] : ['stm', x % 4 === 0 ? 4 : x % 4 === 3 ? 0 : 2]) : ['irn', 2])); if (d.side) { d.hl(0, 5, d.w, 'irn', 0); for (let x = 4; x < d.w - 3; x += 8) for (const y of [2, d.h - 3]) d.p(x, y, 'stm', 4); } });
const jets = mk((d) => { d.relief(0, 0, d.w, d.h, 'irn', 2); if (d.w > 8 && d.side) for (const u of [2, d.w - 5]) { d.r(u, 3, 3, 3, 'blk', 0); d.hl(u, 6, 3, 'brx', 4); } });
// a grid fin: a deep steel frame round see-through cells, a spine on the outer face, two ears on a pin and the ram that opens it
const W = 16.5, HI = 45, Y = PAD + 256;
function gridFin(b, k, i, x) {
  const n = `${k}${i}`, B = (id, x0, x1, y0, y1, z0, z1, m, hide = []) => b.box(`gf_${id}${n}`, [x + x0, Y + y0, z0], [x + x1, Y + y1, z1], m, { hide });
  B('ear', -9, 9, -7, 5, 23, 28, plate('irn'), ['north']);
  b.group(`gridfin_${n}`, [x, Y, 31], () => {
    B('pin', -12, 12, -2, 2, 29, 33, chrome); for (const s of [-1, 1]) B(`lug${s}`, s * 5, s * 9, -3.4, 10, 28.4, 33.8, steel('bnd'), ['down']);
    B('mesh', -W + 3, W - 3, 13, HI - 4, 29, 33, grille, ['up', 'down', 'east', 'west']);
    B('foot', -W, W, 8, 13, 28, 34, beam('stm', { s: 12, solid: 1 })); B('head', -W, W, HI - 4, HI, 28, 34, steel('bnd')); for (const s of [-1, 1]) B(`post${s}`, s * (W - 3), s * W, 13, HI - 4, 28, 34, beam('stm', { s: 19, solid: 1 }), UD);
    B('spine', -2, 2, 13, HI - 4, 33, 35.4, steel('stm'), [...UD, 'north']);
  });
}
// open bay: corner posts and two hoops
const posts = mk((d) => d.fill((x, y) => { if (!d.side) return null; if (y < 3 || y > d.h - 4) return ['alu', y === 0 || y === d.h - 3 ? 4 : y === 2 || y === d.h - 1 ? 1 : 2]; return x < 3 || x > d.w - 4 ? ['alu', x === 0 || x === d.w - 3 ? 4 : x === 2 || x === d.w - 1 ? 1 : 2] : null; }));
export function booster(b, s) {
  const k = s > 0 ? 'r' : 'l', o = [s * BX, 0], x = s * BX;
  b.group(`booster_${k}`, [x, PAD, 0], () => {
    boosterEngine(b, s);
    cone(b, `b_skirt${k}`, o, PAD + 2, PAD + 31, 31, 27, arch, { ...E, hide: [...UD, 'east', 'west'] }); inside(b, /^b_skirt/); cyl(b, `b_base${k}`, o, PAD + 12, PAD + 32, 17, pick({ down: shield, all: bricks(1) }), { ...E, cap: 'down' }); { const [n, c] = coat(`b_band${k}`, 'bnd'); cyl(b, n, o, PAD + 30, PAD + 41, 28, band(c), E); }
    cyl(b, `b_tank${k}`, o, PAD + 41, PAD + 307, RB - 3, barrel, { ...E, cap: 'none' }); for (const y of [128, 216]) { const [n, c] = coat(`b_hoop${k}${y}`, y > 200 ? 'acc' : 'stm', 'ink'); cyl(b, n, o, PAD + y, PAD + y + 5, RB + 1.2, band(c), E); }
    // the painted barrels stand just proud of the frost and the soot, or the colour would be gone each time the tanks are full
    if (way.bands) for (const [n, y0, y1] of [['team_coat', 131, 166], ['ink_coat', 166, 195], ['team_coatb', 195, 218]]) cyl(b, `${n}${k}`, o, PAD + y0, PAD + y1, RB - 1.9, painted, { ...E, cap: 'none' });
    // corner straps on the outer faces: they stay clear of the frost
    for (const i of [1, 3, 5, 7]) onto(b, `b_rib${k}${i}`, o, 22.5 + i * 45, RB - 3, 4, 5, PAD + 41, PAD + 307, beam('hul', { s: 44, solid: 1 }), { hide: ['north', ...UD] });
    b.group(`bx_${k}`, [x, PAD + 307, 0], () => { cyl(b, `b_tankx${k}`, o, PAD + 307, PAD + 447, RB - 3, barrel, { ...E, cap: 'none' }); for (const y of [305, 393]) { const [n, c] = coat(`b_hoopx${k}${y}`, y > 350 ? 'acc' : 'stm', 'ink'); cyl(b, n, o, PAD + y, PAD + y + 5, RB + 1.2, band(c), E); } if (way.bands) for (const [n, y0, y1] of [['team_coatx', 308, 337], ['ink_coatx', 337, 366], ['team_coatxb', 366, 395]]) cyl(b, `${n}${k}`, o, PAD + y0, PAD + y1, RB - 1.9, painted, { ...E, cap: 'none' }); for (const i of [1, 3, 5, 7]) onto(b, `b_ribx${k}${i}`, o, 22.5 + i * 45, RB - 3, 4, 5, PAD + 307, PAD + 447, beam('hul', { s: 44, solid: 1 }), { hide: ['north', ...UD] }); });
    b.group(`bt_${k}`, [x, PAD + 217, 0], () => {
      // the collar the claw closes on: black armour between two lips
      cyl(b, `b_collar${k}`, o, PAD + 222, PAD + 246, RB + 1, grip, { ...E, cap: 'none' }); cyl(b, `b_lip${k}`, o, PAD + 246, PAD + 251, RB + 4.5, band('bnd'), E); cyl(b, `b_lip2${k}`, o, PAD + 217, PAD + 222, RB + 3.4, band('bnd'), E);
      cyl(b, `b_inter${k}`, o, PAD + 251, PAD + 272, RB - 1, posts, { ...E, cap: 'none' }); cyl(b, `b_core${k}`, o, PAD + 251, PAD + 272, 13, quilt('foam'), { ...E, cap: 'none' }); // cold gas bottles stand in the bay, a brass line joins them
      for (const i of range(4)) { const a = (i * 90) + 45, q = { origin: [x, PAD, 0], rotation: [0, a - 45, 0], hide: UD }; b.box(`b_bottle${k}${i}`, [x - 5, PAD + 251.5, 12.4], [x + 5, PAD + 266, 21.6], tube(i % 2 ? 'oxy' : 'stm', { s: 14 }), q); b.box(`b_neck${k}${i}`, [x - 2, PAD + 266, 15], [x + 2, PAD + 271, 19], steel('chr'), q); } cyl(b, `b_main${k}`, o, PAD + 268, PAD + 270, 19.6, tube('cpp', { plain: 1 }), { ...E, cap: 'none' }); cyl(b, `lit_core${k}`, o, PAD + 258, PAD + 260, 13.5, lamp('lampT'), { ...E, cap: 'none' }); cyl(b, `b_accent${k}`, o, PAD + 272, PAD + 281, RB + 1.4, band('acc'), E);
      // the cap, squared: a straight foot, two leaning storeys and a small steel point
      const sq = (n, r, y0, y1, m, hide = []) => b.box(`b_${n}${k}`, [x - r, PAD + y0, -r], [x + r, PAD + y1, r], m, { hide }), plates = panel({ course: 10, few: 1, plain: 1, sides: 4 }), lean = (n, r0, r1, y0, y1, m) => cone(b, `b_${n}${k}`, o, PAD + y0, PAD + y1, r0, r1, slope(m, r0, r1, 4), { sides: 4, hide: [...UD, 'east', 'west'] });
      sq('nose_a', 20.5, 281, 289, plates, ['down']); lean('nose_b', 20.5, 15.5, 289, 300, plates); sq('ledge', 17.5, 299, 303, band('bnd')); lean('nose_c', 15, 9, 303, 313, band('bnd', 2)); lean('nose_d', 9, 5, 313, 318, band('stm', 2)); sq('stub', 4.5, 317, 321, plate('stm'), ['down']); b.box(`lit_red_b${k}`, [x - 2, PAD + 321, -2], [x + 2, PAD + 324, 2], lamp('lampR'), { hide: ['down'] });
      // cold gas thrusters that turn it over: a block with two mouths, front and back
      for (const q of [-1, 1]) b.box(`b_rcs${k}${q}`, [x - 5, PAD + 284, q * 20], [x + 5, PAD + 293, q * 25], jets, { hide: ['down', q > 0 ? 'north' : 'south'] });
      for (const i of range(4)) b.group(`gf_yaw_${k}${i}`, [x, Y, 0], () => gridFin(b, k, i, x), [0, 45 + i * 90, 0]);
      b.group(`clamp_${k}1`, [x - s * 24, PAD + 266, 0], () => { b.box(`b_link${k}262`, [x - s * 24, PAD + 262, -5], [x - s * 41, PAD + 270, 5], plate('gun'), { hide: ['east', 'west'] }); b.box(`b_pad${k}262`, [x - s * 36, PAD + 259, -8], [x - s * 41, PAD + 273, 8], plate('sig', { worn: 1 }), {}); });
    });
    // the front of the barrel carries something all the way up: a ladder of rungs, two bolted hatches, a tally of its flights in raised tiles
    { const w = { hide: ['north'] }; for (const y of [58, 146]) { b.box(`b_hatch${k}${y}`, [x - 7, PAD + y, RB - 3], [x + 7, PAD + y + 20, RB + 1.2], hatch, w); b.box(`b_hatchh${k}${y}`, [x + 3, PAD + y + 8, RB + 1.2], [x + 5, PAD + y + 13, RB + 2.6], steel('chr'), w); } for (let i = 0; i < 5; i++) b.box(`b_rung${k}${i}`, [x - 4, PAD + 84 + i * 8, RB - 3], [x + 4, PAD + 86 + i * 8, RB + 1.4], steel('stm'), w); b.box(`b_vent${k}`, [x - 6, PAD + 194, RB - 3], [x + 6, PAD + 212, RB + 0.8], plate('stm', { f: 'v', s: 40 }), w); }
    // cable duct with its clips, and a feed pipe that runs down the front
    const q = { origin: [x, PAD, 0], rotation: [0, s * 128, 0], hide: ['north', ...UD] }; b.box(`b_race${k}`, [x - 4, PAD + 44, 21], [x + 4, PAD + 214, 28.5], beam('gun', { s: 34, solid: 1 }), q); b.box(`b_feed${k}`, [x - 2.5, PAD + 50, 21], [x + 2.5, PAD + 214, 26.6], tube('cop', { s: 34 }), { ...q, rotation: [0, s * 45, 0] }); b.box(`b_feedbox${k}`, [x - 5, PAD + 41, 21], [x + 5, PAD + 54, 29], plate('bnd'), { ...q, rotation: [0, s * 45, 0], hide: ['north', 'down'] });
    b.group(`clamp_${k}0`, [x - s * 24, PAD + 66, 0], () => { b.box(`b_link${k}62`, [x - s * 24, PAD + 62, -5], [x - s * 41, PAD + 70, 5], plate('gun'), { hide: ['east', 'west'] }); b.box(`b_pad${k}62`, [x - s * 36, PAD + 59, -8], [x - s * 41, PAD + 73, 8], plate('sig', { worn: 1 }), {}); });
    // last level: swept tail fins and two gilded belts
    b.group(`mv_l3b${k}`, [x, PAD, 0], () => { for (const a of [0, s * 90, 180]) { const w = { origin: [x, PAD, 0], rotation: [0, a, 0] }; b.box(`l3_tail${k}${a}`, [x - 2.5, PAD + 34, 26], [x + 2.5, PAD + 104, 37], tiles, { ...w, hide: ['north'] }); b.box(`l3_tailb${k}${a}`, [x - 3, PAD + 34, 37], [x + 3, PAD + 82, 47], band('acc'), { ...w, hide: ['north'] }); }
      { const a = s * 118 * Math.PI / 180, q = [x + Math.sin(a) * 37.5, Math.cos(a) * 37.5]; cone(b, `l3_ofoot${k}`, q, PAD + 108, PAD + 120, 6, 10.5, plate('gun'), { ...E, hide: ['up'] }); cyl(b, `l3_otank${k}`, q, PAD + 120, PAD + 292, 10, drum('foam'), { ...E, cap: 'none' }); for (const y of [122, 203, 284]) cyl(b, `l3_oring${k}${y}`, q, PAD + y, PAD + y + 7, 11.2, band('bnd'), E); cone(b, `l3_onose${k}`, q, PAD + 291, PAD + 302, 10, 6.5, slope(band('stm', 2), 10, 6.5, 8), { ...E, hide: UD }); b.box(`l3_ostep${k}`, [q[0] - 7.5, PAD + 302, q[1] - 7.5], [q[0] + 7.5, PAD + 306, q[1] + 7.5], steel('bnd')); }
      for (const y of [172, 262, 350]) cyl(b, `l3_belt${k}${y}`, o, PAD + y, PAD + y + 9, RB + 1.4, band('brx'), E); });
    { const [n, m] = blank(`emblem_b${k}`, field); b.box(n, [x - 6.4, PAD + 174, RB - 4], [x + 6.4, PAD + 187, RB + 2.2], m, { hide: ['north'] }); mark(b, `emblem_b${k}`, [x - 6.4, PAD + 174, RB + 2.2], [x + 6.4, PAD + 187, RB + 2.8], 1); }
    b.group(`soot_${k}`, [x, PAD, 0], () => cyl(b, `soot_b${k}`, o, PAD + 42, PAD + 104, RB - 2.65, X.sootLow, { ...E, cap: 'none' })); b.group(`soot2_${k}`, [x, PAD, 0], () => cyl(b, `soot_t${k}`, o, PAD + 132, PAD + 215, RB - 2.65, X.sootHigh, { ...E, cap: 'none' }));
    b.group(`frost_${k}`, [x, FROST.boost[0], 0], () => cyl(b, `frost_b${k}`, o, FROST.boost[0], FROST.boost[0] + FROST.boost[1], RB - 2.3, frost, { ...E, cap: 'none' }));
  });
}
