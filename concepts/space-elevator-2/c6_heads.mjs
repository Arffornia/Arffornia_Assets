// The four noses, one per level: the same blunt nose in steps, grey plates below and orange above, each step on a ledge that closes the one under it, cut flat at the top. It grows with the ship.
import { mk, beam, lamp, cyl, cone, onto, plate, inside } from './c6_kit.mjs';
import { PAD, RS } from './c5_spec.mjs';
import { panel, tiles, band, lattice, quilt, quarters, slope, bolt } from './c6_skins.mjs';

const o = [0, 0], P = (y) => PAD + y, UD = ['up', 'down'], q8 = { sides: 8 }, fine = panel({ course: 20, few: 1, plain: 1 });
const thruster = mk((d) => { d.relief(0, 0, d.w, d.h, 'irn', 2); if (d.w > 10) for (const x of [2, 7]) for (const v of [2, 7]) { d.r(x, v, 3, 3, 'blk', 0); d.hl(x, v + 3, 3, 'brx', 4); } });
const rib = mk((d) => { const v = d.h > d.w; d.fill((x) => ['irn', x === 0 ? 4 : x === d.w - 1 ? 1 : 3]); if (v) for (let y = 4; y < d.h - 3; y += 9) bolt(d, d.w >> 1, y, 'irn'); });
const wing = mk((d) => { d.fill((x, y) => { const v = y % 12; return ['til', v === 0 ? 4 : v === 11 ? 0 : 2]; }); if (d.w > 5) for (let y = 3; y < d.h - 2; y += 12) bolt(d, d.w >> 1, y, 'til'); });

// storeys: [y0, y1, r0, r1, skin]. skin 0 and 1 are the two quarter patterns, 'o' the orange gores
function storeys(b, id, list) {
  list.forEach(([y0, y1, r0, r1, k], i) => {
    const m = k === 'o' ? band('bnd', 2) : quarters(12, k, fine);
    cone(b, `${id}_s${i}`, o, P(y0), P(y1), r0, r1, slope(m, r0, r1, 12), { hide: UD });
    const next = list[i + 1]; if (next) cyl(b, `${id}_ledge${i}`, o, P(y1), P(next[0]), r1 + 2.4, band(k === 'o' ? 'stm' : 'bnd'));
    if (i < 2 && k !== 'o') for (const a of [45, 135, 225, 315]) { const len = y1 - y0 - 8, x = (r0 - r1) / (y1 - y0), mid = r0 - x * 4; onto(b, `${id}_rib${i}${a}`, o, a, mid - 2.6, 4, 5, P(y0 + 3), P(y0 + 3 + len), rib, { origin: [0, P(y0 + 3), 0], hide: ['north', 'down'], rotation: [0, a, 0] }); }
  });
}
// the flat top: a wide steel lid that shuts the last storey, a square hatch in the middle
function lid(b, id, y, r) {
  cyl(b, `${id}_lid`, o, P(y), P(y + 6), r + 2.4, band('stm')); b.box(`${id}_hatch`, [-r * 0.6, P(y + 6), -r * 0.6], [r * 0.6, P(y + 10), r * 0.6], plate('bnd'), { hide: ['down'] });
}
const rcs = (b, id, r, y) => { for (const a of [-105, 105]) onto(b, `${id}_rcs${a}`, o, a, r - 2, 6, 12, P(y), P(y + 12), thruster, { hide: ['north'] }); };
const glassRing = (b, id, y0, y1, r, window_) => { cyl(b, `${id}_sill`, o, P(401), P(y0 + 1), r + 3, band('bnd')); cyl(b, `${id}_glass`, o, P(y0), P(y1), r, window_, { back: tiles, cap: 'none' }); for (const a of [-75, -45, -15, 15, 45, 75]) onto(b, `${id}_mull${a}`, o, a, (r / Math.cos(Math.PI / 12)) - 3, 4, 4, P(y0 + 1), P(y1), beam('hul', { solid: 1 }), { hide: ['north', ...UD] }); };
// steps: [height, radius at the top, skin]; the foot of each step is set back 2 px from the top of the one below
function nose(b, id, y, r, steps) { const list = []; for (const [h, top, k] of steps) { list.push([y, y + h, r, top, k]); y += h + 6; r = top - 2; } storeys(b, id, list); lid(b, id, y - 6, r + 2); }
// stepped side wing: root, three blades, each thinner and shorter
const wings = (b, id, y, blades, z = 8) => { for (const s of [-1, 1]) { const side = s > 0 ? 'west' : 'east'; blades.forEach(([x0, x1, h], i) => b.box(`${id}_wing${s}${i}`, [s * x0, P(y), z - 3 + i * 0.5], [s * x1, P(y + h), z + 3 - i * 0.5], i === blades.length - 1 ? band('acc') : wing, { hide: [side] })); b.box(`${id}_root${s}`, [s * (blades[0][0] - 4), P(y - 2), z - 5], [s * (blades[0][0] + 5), P(y + blades[0][2] + 4), z + 5], beam('irn', { s: 20 }), { hide: [side] }); } };

export function first(b) {
  cyl(b, 'l0_sill', o, P(401), P(407), RS + 1.5, band('bnd')); cyl(b, 'l0_brow', o, P(407), P(415), RS + 2.4, band('acc'));
  nose(b, 'l0', 415, 44, [[30, 37, 0], [22, 29, 'o']]); rcs(b, 'l0', RS - 1, 418);
}
export function second(b, { window_ }) {
  glassRing(b, 'l1', 404, 424, RS - 2.5, window_); cyl(b, 'l1_brow', o, P(424), P(431), RS + 2.4, band('acc'));
  nose(b, 'l1', 431, 44, [[28, 38.5, 0], [22, 32, 1], [20, 24.5, 'o']]); wings(b, 'l1', 435, [[38, 50, 26], [50, 58, 17]]); rcs(b, 'l1', RS, 434);
}
export function third(b, { window_ }) {
  glassRing(b, 'l2', 404, 426, RS - 2.5, window_); cyl(b, 'l2_brow', o, P(426), P(434), RS + 2.4, band('acc'));
  nose(b, 'l2', 434, 44, [[32, 38.5, 0], [28, 31.5, 1], [24, 24, 'o'], [15, 18.5, 'o']]); wings(b, 'l2', 440, [[38, 52, 36], [52, 63, 26], [63, 70, 15]]); rcs(b, 'l2', RS, 438);
}
// last level: the bridge stands out on an open truss between two teal rings, and the nose has one storey more
export function fourth(b, { window_ }) {
  cyl(b, 'l3_ring', o, P(401), P(408), RS + 2.4, band('acc')); cone(b, 'l3_flare', o, P(408), P(420), RS - 1, 51, lattice, { hide: [] }); inside(b, /^l3_flare#/); cyl(b, 'l3_core', o, P(408), P(420), 37, quilt('foam'), { ...q8, cap: 'none' }); cyl(b, 'l3_floor', o, P(420), P(426), 52.5, band('bnd'));
  cyl(b, 'l3_glass', o, P(426), P(448), 48, window_, { back: tiles, cap: 'none' }); for (const a of [-75, -45, -15, 15, 45, 75, 105, 135, 165, 195, 225, 255]) onto(b, `l3_mull${a}`, o, a, 47, 4, 4, P(426), P(448), beam('hul', { solid: 1 }), { hide: ['north', ...UD] });
  cyl(b, 'l3_brow', o, P(448), P(456), 52.5, band('acc')); cyl(b, 'lit_l3', o, P(450.5), P(453), 53.1, lamp('lampT'), { cap: 'none' });
  nose(b, 'l3', 456, 49, [[34, 43, 0], [30, 36, 1], [26, 29, 'o'], [18, 22.5, 'o']]); for (const q of [-1, 1]) b.box(`lit_red_l3${q}`, [q * 17 - 2, P(588), -2], [q * 17 + 2, P(591.5), 2], lamp('lampR'), { hide: ['down'] });
  wings(b, 'l3', 460, [[44, 60, 44], [60, 72, 33], [72, 81, 20]]); rcs(b, 'l3', 49, 460);
}
