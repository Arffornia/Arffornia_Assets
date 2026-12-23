// The four heads of the rocket, one per level, so that each step of the game has its own outline: a capsule under its escape tower, the crew cabin,
// a tall chequered nose with canards, the wide command dome.
import { mk, mkc, beam, plate, tube, chrome, chequer, steel, lamp, cyl, cone, onto, range, sideOf, inside, black } from './c6_kit.mjs';
import { PAD, RS } from './c5_spec.mjs';
import { panel, tiles, band, quilt, lattice } from './c6_skins.mjs';

const o = [0, 0], P = (y) => PAD + y, UD = ['up', 'down'], q8 = { sides: 8 }, hull = panel(), fine = panel({ course: 24, few: 1 });
// capsule: overlapping shingles, darker towards the shield; a round window and a hatch
const shingle = mkc((d, c) => { const i = sideOf(c, 12); d.fill((x, y) => { const v = y % 5, r = y > d.h - 9 ? 'til' : 'alu'; return [r, v === 0 ? 4 : v === 4 ? 0 : (x + (y / 5 | 0) * 5) % 11 === 0 ? 1 : 2]; }); if (!d.side) return; const m = d.w >> 1; if (i === 0) { d.relief(m - 6, 12, 12, 20, 'hul', 3); d.r(m - 3, 16, 6, 7, 'gun', 1); d.r(m - 2, 17, 4, 5, 'gls', 2); d.p(m - 2, 17, 'gls', 4); d.r(m + 3, 26, 1, 3, 'chr', 4); } if (i === 2 || i === 10) { d.r(m - 4, 16, 8, 8, 'gun', 3); d.r(m - 3, 17, 6, 6, 'gls', 1); d.p(m - 2, 18, 'gls', 4); d.p(m - 1, 18, 'gls', 4); } });
const truss = mk((d) => d.fill((x, y) => { const n = d.w, v = y % (2 * n), t = v < n ? v : 2 * n - 1 - v; return x < 2 || x > n - 3 ? ['bnd', x === 0 || x === n - 2 ? 4 : 2] : Math.abs(x - t) < 1.4 ? ['alu', 3] : y % n === 0 ? ['alu', 4] : null; }));
export function capsule(b) {
  cyl(b, 'l0_shield', o, P(404), P(411), RS + 1.5, band('til')); cone(b, 'l0_flare', o, P(411), P(417), RS + 0.5, 41, plate('gun'), { hide: UD }); cone(b, 'l0_cap', o, P(417), P(465), 41, 20, shingle, { hide: UD });
  for (const a of [45, 135, 225, 315]) onto(b, `l0_strap${a}`, o, a, RS - 1, 4, 7, P(396), P(419), plate('acc'), { hide: ['north'] });
  cyl(b, 'l0_chute', o, P(464), P(480), 19, band('bnd', 1), { ...q8, cap: 'none' }); cyl(b, 'l0_lid', o, P(480), P(485), 15, steel('alu'), { ...q8, cap: 'up' });
  // escape tower: open lattice on four feet, a motor with four canted nozzles, a needle
  for (const s of [-1, 1]) for (const q of [-1, 1]) b.box(`l0_foot${s}${q}`, [s * 9 - 2, P(478), q * 9 - 2], [s * 9 + 2, P(488), q * 9 + 2], plate('gun'), { hide: ['down'] });
  b.box('l0_tower', [-8, P(486), -8], [8, P(524), 8], truss, { hide: UD }); b.box('l0_ring', [-10, P(522), -10], [10, P(526), 10], plate('gun')); cyl(b, 'l0_motor', o, P(526), P(556), 7, band('bnd', 2), { ...q8, cap: 'up' });
  for (const a of [0, 90, 180, 270]) b.box(`l0_noz${a}`, [-2.4, P(520), 7], [2.4, P(532), 11.5], plate('gun'), { origin: [0, P(532), 8], rotation: [-24, a, 0] });
  cone(b, 'l0_tip', o, P(556), P(566), 7, 1.6, band('acc'), { ...q8, hide: UD });
}
export function cabin(b, { window_, frontR = RS }) {
  cyl(b, 'cockpit', o, P(404), P(424), RS - 2.5, window_, { back: tiles, cap: 'none' }); cyl(b, 'brow', o, P(424), P(430), RS + 2.4, band('bnd')); cyl(b, 'sill', o, P(401), P(405), RS + 0.5, band('bnd')); for (const a of [-45, -15, 15, 45]) onto(b, `mullion${a}`, o, a, RS - 1.5, 3, 3, P(405), P(424), beam('hul', { solid: 1 }), { hide: ['north', ...UD] });
  cone(b, 'nose_a', o, P(430), P(458), frontR, 36, hull, { back: tiles, hide: UD }); cone(b, 'nose_b', o, P(458), P(482), 36, 24, fine, { back: tiles, hide: UD }); cone(b, 'nose_c', o, P(482), P(498), 24, 11, band('acc', 2), { hide: UD }); cyl(b, 'nose_tip', o, P(497), P(508), 8, band('bnd'), { sides: 8, cap: 'up' }); b.box('nose_probe', [-1.5, P(508), -1.5], [1.5, P(530), 1.5], chrome, { hide: ['down'] });
  rcs(b, 'l1', RS, 436);
}
const rcs = (b, n, r, y) => { for (const a of [-105, 105]) onto(b, `${n}_rcs${a}`, o, a, r - 2, 6, 12, P(y), P(y + 12), mk((d) => { d.relief(0, 0, d.w, d.h, 'gun', 2); if (d.w > 10) for (const x of [2, 7]) for (const v of [2, 7]) { d.r(x, v, 3, 3, 'blk', 0); d.hl(x, v + 3, 3, 'chr', 3); } }), { hide: ['north'] }); };
// quarters of black and white, half a turn apart from course to course: the roll of the ship is read from the ground
const quarters = (row) => ({ paint(c) { ((Math.floor(sideOf(c, 12) / 3) + row) % 2 ? fine : tiles).paint(c); } });
export function needle(b, { window_ }) {
  cyl(b, 'l2_sill', o, P(401), P(405), RS + 0.5, band('bnd')); cyl(b, 'l2_glass', o, P(404), P(424), RS - 2.5, window_, { back: tiles, cap: 'none' }); cyl(b, 'l2_brow', o, P(424), P(431), RS + 2.4, band('acc', 1));
  cone(b, 'l2_a', o, P(431), P(466), RS, 38, quarters(0), { hide: UD }); cone(b, 'l2_b', o, P(466), P(504), 38, 27, quarters(1), { hide: UD }); cyl(b, 'l2_hoop', o, P(464), P(468), 39.2, band('bnd')); cyl(b, 'l2_hoop2', o, P(502), P(507), 28.4, band('bnd')); cone(b, 'l2_c', o, P(506), P(540), 26, 12, band('bnd', 2), { hide: UD }); cone(b, 'l2_d', o, P(540), P(562), 12, 4, steel('alu'), { ...q8, hide: UD }); b.box('l2_probe', [-1.5, P(560), -1.5], [1.5, P(590), 1.5], chrome, { hide: ['down'] }); b.box('l2_vane', [-6, P(572), -0.8], [6, P(576), 0.8], plate('acc'));
  for (const s of [-1, 1]) { for (const [i, x0, x1, y0, y1] of [[0, 38, 52, 436, 470], [1, 52, 63, 436, 460], [2, 63, 70, 436, 450]]) b.box(`l2_wing${s}${i}`, [s * x0, P(y0), 5 + i * 0.4], [s * x1, P(y1), 11 - i * 0.4], i === 2 ? band('acc', 2) : tiles, { hide: [s > 0 ? 'west' : 'east'] }); b.box(`l2_root${s}`, [s * 36, P(434), 3], [s * 45, P(473), 13], beam('gun', { s: 20 }), { hide: [s > 0 ? 'west' : 'east'] }); }
  rcs(b, 'l2', RS, 436);
}
// command dome: a wide ring of tall windows on struts, a gilded dome with ribs, masts and dishes
const tall = mkc((d, c) => { const i = sideOf(c, 12); d.fill(() => ['gun', 2]); d.hl(0, 0, d.w, 'gun', 4); d.hl(0, d.h - 1, d.w, 'gun', 0); d.vl(0, 0, d.h, 'gun', 4); d.vl(d.w - 1, 0, d.h, 'gun', 0); const m = d.w >> 1; for (const [x0, w] of [[3, m - 4], [m + 1, d.w - m - 4]]) for (let y = 3; y < d.h - 3; y++) for (let x = 0; x < w; x++) { const q = (x + y + i * 3) % 17; d.p(x0 + x, y, y > d.h - 9 ? 'lampO' : 'gls', y > d.h - 9 ? (y === d.h - 9 ? 2 : (x + i) % 5 < 3 ? 1 : 0) : q < 3 ? 4 : q === 4 ? 3 : y < 7 ? 0 : 2); } if (i % 3 === 1) { d.r(5, d.h - 13, 3, 3, 'gun', 0); d.r(4, d.h - 10, 5, 6, 'gun', 0); } });
const gores = mk((d) => d.fill((x, y) => { const v = y % 11; if (x < 2) return ['alu', x ? 1 : 4]; return ['foil', v === 0 ? 4 : v === 10 ? 0 : (x * 3 + y) % 13 === 0 ? 3 : 2]; }));
export function dome(b) {
  cyl(b, 'l3_sill', o, P(401), P(406), RS + 0.5, band('foil', 1)); cyl(b, 'l3_neck', o, P(404), P(422), RS - 1.5, hull, { back: tiles, cap: 'none' }); cone(b, 'l3_flare', o, P(422), P(440), RS, 55, lattice, { hide: [] }); inside(b, /^l3_flare#/); cyl(b, 'l3_core', o, P(405), P(440), 36, quilt('foil'), { ...q8, cap: 'none' }); cyl(b, 'l3_floor', o, P(439), P(445), 56.5, band('bnd', 1)); cyl(b, 'lit_l3_under', o, P(437.6), P(439), 47, lamp('lampT'), { cap: 'down' });
  cyl(b, 'l3_glass', o, P(445), P(469), 53, tall, { cap: 'none' }); cyl(b, 'l3_brow', o, P(469), P(476), 56.5, band('bnd')); cyl(b, 'lit_l3', o, P(471), P(473.4), 57.1, lamp('lampT'), { cap: 'none' });
  cone(b, 'l3_d1', o, P(476), P(492), 54, 43, gores, { hide: UD }); cone(b, 'l3_d2', o, P(492), P(504), 43, 26, gores, { hide: UD }); cone(b, 'l3_d3', o, P(504), P(510), 26, 13, band('acc'), { hide: UD }); cyl(b, 'l3_hub', o, P(508), P(518), 12, band('bnd'), { ...q8, cap: 'up' });
  b.box('l3_mast', [-2, P(518), -2], [2, P(572), 2], tube('alu', { s: 18 }), { hide: ['down'] }); for (const [y, w] of [[520, 11], [536, 7]]) { b.box(`l3_yard${y}`, [-w, P(y + 16), -1], [w, P(y + 18), 1], chrome); b.box(`l3_yardz${y}`, [-1, P(y + 16.1), -w], [1, P(y + 17.9), w], chrome); } b.box('lit_red_l3', [-3, P(572), -3], [3, P(577), 3], lamp('lampR'), { hide: ['down'] });
  for (const s of [-1, 1]) { b.box(`l3_arm${s}`, [s * 26 - 1.6, P(490), -28], [s * 26 + 1.6, P(520), -24.8], steel('chr'), { hide: ['down'] }); const q = { origin: [s * 26, P(522), -26], rotation: [38, s * 28, 0] }; b.box(`l3_dish${s}`, [s * 26 - 11, P(511), -27], [s * 26 + 11, P(533), -24.6], dish, q); b.box(`l3_horn${s}`, [s * 26 - 1.4, P(520.6), -24.6], [s * 26 + 1.4, P(523.4), -17], chrome, q); }
  for (const a of [30, 150, 210, 330]) onto(b, `l3_strut${a}`, o, a, 45, 9, 5, P(404), P(441), plate('acc'), { hide: ['north'] }); rcs(b, 'l3', 57, 446); void range; void chequer; void black;
}
const dish = mk((d) => { if (d.w < 10 || d.h < 10) return void d.fill(() => ['alu', 1]); d.fill((x, y) => { const r = Math.hypot(x - d.w / 2 + 0.5, y - d.h / 2 + 0.5); return r > d.w / 2 ? null : r > d.w / 2 - 1.6 ? ['bnd', 3] : ['alu', r > 7.4 ? 4 : r > 4 ? 3 : r > 2 ? 2 : 1]; }); });
