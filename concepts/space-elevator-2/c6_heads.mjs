// The four noses, one per level: the same blunt nose in steps, grey plates below and orange above, each step on a ledge that closes the one under it, cut flat at the top. It grows with the ship.
import { mk, beam, lamp, cyl, cone, onto, plate, inside } from './c6_kit.mjs';
import { PAD, RS } from './c5_spec.mjs';
import { panel, tiles, band, lattice, quilt, quarters, slope, bolt } from './c6_skins.mjs';

const o = [0, 0], P = (y) => PAD + y, UD = ['up', 'down'], q8 = { sides: 8 }, fine = panel({ course: 20, few: 1, plain: 1 });
const thruster = mk((d) => { d.relief(0, 0, d.w, d.h, 'irn', 2); if (d.w > 10) for (const x of [2, 7]) for (const v of [2, 7]) { d.r(x, v, 3, 3, 'blk', 0); d.hl(x, v + 3, 3, 'brx', 4); } });
const wing = mk((d) => { d.fill((x, y) => { const v = y % 12; return ['til', v === 0 ? 4 : v === 11 ? 0 : 2]; }); if (d.w > 5) for (let y = 3; y < d.h - 2; y += 12) bolt(d, d.w >> 1, y, 'til'); });

// storeys: [y0, y1, r0, r1, skin]. skin 0 and 1 are the two quarter patterns, 'o' the orange gores
function storeys(b, id, list) {
  list.forEach(([y0, y1, r0, r1, k], i) => {
    const m = k === 'o' ? band('bnd', 2) : quarters(12, k, fine);
    cone(b, `${id}_s${i}`, o, P(y0), P(y1), r0, r1, slope(m, r0, r1, 12), { hide: UD });
    const next = list[i + 1]; if (next) cyl(b, `${id}_ledge${i}`, o, P(y1), P(next[0]), r1 + 2.4, band(k === 'o' ? 'stm' : next[4] === 'o' ? 'acc' : 'bnd'));
  });
}
// the flat top: a wide steel lid that shuts the last storey, a square hatch in the middle
function lid(b, id, y, r) {
  cyl(b, `${id}_lid`, o, P(y), P(y + 6), r + 2.4, band('stm')); b.box(`${id}_hatch`, [-r * 0.6, P(y + 6), -r * 0.6], [r * 0.6, P(y + 10), r * 0.6], plate('bnd', { s: 12, bolt: 'stm' }), { hide: ['down'] });
}
const rcs = (b, id, r, y) => { for (const a of [-105, 105]) onto(b, `${id}_rcs${a}`, o, a, r - 2, 6, 12, P(y), P(y + 12), thruster, { hide: ['north'] }); };
const glassRing = (b, id, y0, y1, r, window_) => { cyl(b, `${id}_sill`, o, P(401), P(y0 + 1), r + 3, band('bnd')); cyl(b, `${id}_glass`, o, P(y0), P(y1), r, window_, { back: tiles, cap: 'none' }); for (const a of [-75, -45, -15, 15, 45, 75]) onto(b, `${id}_mull${a}`, o, a, (r / Math.cos(Math.PI / 12)) - 3, 4, 4, P(y0 + 1), P(y1), beam('hul', { solid: 1 }), { hide: ['north', ...UD] }); };
// steps: [height, radius at the top, skin]; the foot of each step is set back 3 px from the top of the one below
function nose(b, id, y, r, steps) { const list = []; for (const [h, top, k] of steps) { list.push([y, y + h, r, top, k]); y += h + 6; r = top - 3; } storeys(b, id, list); lid(b, id, y - 6, r + 3); }
// stepped side wing: root, three blades, each thinner and shorter
const wings = (b, id, y, blades, z = 8) => { for (const s of [-1, 1]) { const side = s > 0 ? 'west' : 'east'; blades.forEach(([x0, x1, h], i) => b.box(`${id}_wing${s}${i}`, [s * x0, P(y), z - 3 + i * 0.5], [s * x1, P(y + h), z + 3 - i * 0.5], i === blades.length - 1 ? band('acc') : wing, { hide: [side] })); b.box(`${id}_root${s}`, [s * (blades[0][0] - 4), P(y - 2), z - 5], [s * (blades[0][0] + 5), P(y + blades[0][2] + 4), z + 5], beam('irn', { s: 20 }), { hide: [side] }); } };

export function first(b) {
  cyl(b, 'l0_sill', o, P(401), P(407), RS + 1.5, band('bnd')); cyl(b, 'l0_brow', o, P(407), P(415), RS + 2.4, band('acc'));
  nose(b, 'l0', 415, 44, [[22, 40, 0], [20, 32, 'o']]); rcs(b, 'l0', RS - 1, 418);
}
export function second(b, { window_ }) {
  glassRing(b, 'l1', 404, 424, RS - 2.5, window_); cyl(b, 'l1_brow', o, P(424), P(431), RS + 2.4, band('acc'));
  nose(b, 'l1', 431, 44, [[24, 40, 0], [24, 31, 'o']]); wings(b, 'l1', 435, [[38, 50, 19], [50, 58, 12]]); rcs(b, 'l1', RS, 434);
}
export function third(b, { window_ }) {
  glassRing(b, 'l2', 404, 426, RS - 2.5, window_); cyl(b, 'l2_brow', o, P(426), P(434), RS + 2.4, band('acc'));
  nose(b, 'l2', 434, 44, [[24, 41, 0], [20, 35, 1], [22, 27.5, 'o']]); wings(b, 'l2', 440, [[38, 52, 29], [52, 63, 21], [63, 70, 13]]); rcs(b, 'l2', RS, 438);
}
// last level: the bridge stands out on an open truss between two teal rings, and the nose has one storey more
export function fourth(b, { window_ }) {
  cyl(b, 'l3_ring', o, P(401), P(408), RS + 0.5, band('acc')); cyl(b, 'l3_core', o, P(408), P(428), 36, quilt('foam'), { ...q8, cap: 'none' }); cyl(b, 'l3_neck', o, P(408), P(420), RS - 2, lattice, { cap: 'none' }); cone(b, 'l3_flare', o, P(420), P(428), RS - 1, 49, slope(fine, RS - 1, 49, 12), { hide: UD }); inside(b, /^l3_flare#/); cyl(b, 'l3_floor', o, P(428), P(433), 51.5, band('bnd'));
  cyl(b, 'l3_glass', o, P(433), P(453), 47, window_, { back: tiles, cap: 'none' }); for (const a of [-75, -45, -15, 15, 45, 75, 105, 135, 165, 195, 225, 255]) onto(b, `l3_mull${a}`, o, a, 46, 4, 4, P(433), P(453), beam('hul', { solid: 1 }), { hide: ['north', ...UD] });
  cyl(b, 'l3_brow', o, P(453), P(460), 51.5, band('acc')); cyl(b, 'lit_l3', o, P(455.4), P(457.6), 52.1, lamp('lampT'), { cap: 'none' });
  nose(b, 'l3', 460, 48, [[26, 44.5, 0], [22, 38, 1], [20, 31, 'o'], [14, 24.5, 'o']]); for (const q of [-1, 1]) b.box(`lit_red_l3${q}`, [q * 17 - 2, P(566), -2], [q * 17 + 2, P(569.5), 2], lamp('lampR'), { hide: ['down'] });
  wings(b, 'l3', 464, [[42, 60, 34], [60, 72, 25], [72, 81, 15]]); rcs(b, 'l3', 48, 463);
}
