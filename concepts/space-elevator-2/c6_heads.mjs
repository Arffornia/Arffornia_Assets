// The four heads, one per level, under the nose chosen by NOSE in c5_spec.mjs: the same nose at the four levels, growing with the ship.
import { mk, beam, lamp, cyl, cone, onto, plate, inside, sideOf } from './c6_kit.mjs';
import { PAD, RS, NOSE, NOSE_Y, NOSE_K } from './c5_spec.mjs';
import { panel, tiles, band, lattice, quilt, quarters, slope, bolt } from './c6_skins.mjs';

const o = [0, 0], P = (y) => PAD + y, UD = ['up', 'down'], q8 = { sides: 8 }, fine = panel({ course: 20, few: 1, plain: 1 });
const thruster = mk((d) => { d.relief(0, 0, d.w, d.h, 'irn', 2); if (d.w > 10) for (const x of [2, 7]) for (const v of [2, 7]) { d.r(x, v, 3, 3, 'blk', 0); d.hl(x, v + 3, 3, 'brx', 4); } });
const wing = mk((d) => { d.fill((x, y) => { const v = y % 12; return ['til', v === 0 ? 4 : v === 11 ? 0 : 2]; }); if (d.w > 5) for (let y = 3; y < d.h - 2; y += 12) bolt(d, d.w >> 1, y, 'til'); });

const SKIN = { q0: quarters(12, 0, fine), q1: quarters(12, 1, fine), g: fine, o: band('bnd', 2), s: band('stm', 2), t: tiles };
// leaning plates through a list of [height, radius, skin of the piece above]
function shell(b, id, y, pts, S = 12, skins = SKIN) { pts.slice(1).forEach(([h, r], i) => { const [h0, r0, k] = pts[i]; cone(b, `${id}_s${i}`, o, y + h0, y + h, r0, r, slope(skins[k], r0, r, S), { sides: S, hide: S === 4 ? [...UD, 'east', 'west'] : UD }); }); }
const radius = (pts, h) => { const i = Math.max(1, pts.findIndex((p) => p[0] >= h)), [a, b] = [pts[i - 1], pts[i]]; return a[1] + ((b[1] - a[1]) * (h - a[0])) / (b[0] - a[0]); };
// a rib that follows the same list at angle a; `out` is how far the edge of the body stands beyond its flats
function rib(b, id, y, pts, a, w, t, m, out) { pts.slice(1).forEach(([h, r], i) => { const [h0, q] = pts[i], r0 = q * out, r1 = r * out, th = Math.atan2(r0 - r1, h - h0), d = r0 * Math.cos(th), s = y + h0 - r0 * Math.sin(th); b.box(`${id}_rib${a}-${i}`, [-w / 2, s, d - 2], [w / 2, s + Math.hypot(r0 - r1, h - h0), d + t], m, { origin: [0, y + h0, 0], rotation: [(-th * 180) / Math.PI, a, 0], hide: ['north'] }); }); }
const hoop = (b, id, y, h, r, ramp) => cyl(b, id, o, y, y + h, r, band(ramp));

// each nose gets its foot y, k for heights and q for widths, both 1 at level 3, and returns its outline
const NOSES = {
  // the cone of version 1 with its tip rounded off
  1(b, id, y, k, q) {
    const p = [[0, 44, 'q0'], [33, 34, 'q1'], [60, 25.5, 'o'], [82, 18, 's'], [88.5, 14, 's'], [93, 9, 's'], [96, 4.5, 's']].map(([h, r, m]) => [h * k, r * q, m]); shell(b, id, y, p);
    hoop(b, `${id}_h0`, y + 31 * k, 4, 36.4 * q, 'bnd'); hoop(b, `${id}_h1`, y + 58 * k, 4, 28 * q, 'bnd'); cyl(b, `${id}_cap`, o, y + 95 * k, y + 97 * k, 4.5 * q, band('stm'), { cap: 'up' }); return p;
  },
  // stout grey bullet held by four orange blades under a steel tip
  2(b, id, y, k, q) {
    const p = [[0, 44, 't'], [14, 43.5, 'g'], [34, 41, 'g'], [50, 35, 'g'], [63, 27, 'g'], [72, 19.5, 's'], [80, 12, 's'], [86, 4.5, 's']].map(([h, r, m]) => [h * k, r * q, m]); shell(b, id, y, p);
    hoop(b, `${id}_h0`, y + 12 * k, 4, 45.4 * q, 'acc'); for (const a of [45, 135, 225, 315]) rib(b, id, y, p.slice(0, 6), a, 9 * q, 5 * q, band('bnd'), 1.03); hoop(b, `${id}_h1`, y + 70 * k, 5, 25 * q, 'stm'); cyl(b, `${id}_cap`, o, y + 85 * k, y + 87 * k, 4.5 * q, band('stm'), { cap: 'up' }); return p;
  },
  // four faces and four ridges: a point cut like a gem
  3(b, id, y, k, q) {
    const f4 = panel({ course: 20, few: 1, plain: 1, sides: 4 }), skins = { a: quarters(4, 0, f4), b: quarters(4, 1, f4), o: band('bnd', 2), s: band('stm', 2) }, box = (n, h, t, r, m) => b.box(`${id}_${n}`, [-r * q, y + h * k, -r * q], [r * q, y + h * k + t, r * q], m), p = [[3, 33, 'a'], [38, 28, 'b'], [64, 19.5, 'o'], [80, 12, 's'], [88, 8, 's'], [93, 4, 's']].map(([h, r, m]) => [h * k, r * q, m]);
    box('plinth', 0, 4, 35, band('bnd')); shell(b, id, y, p, 4, skins); box('h0', 36.5, 4, 30, band('bnd')); box('h1', 62.5, 4, 21.6, band('acc')); box('h2', 78.5, 4, 13.6, band('stm')); box('cap', 92, 3 * k, 4, plate('stm')); for (const a of [45, 135, 225, 315]) rib(b, id, y, p.slice(0, 4), a, 6 * q, 1.6, beam('stm', { s: 20, solid: 1 }), Math.SQRT2 - 0.02); return p;
  },
  // long curve in orange under a heavy steel point
  4(b, id, y, k, q) {
    const p = [[0, 44, 't'], [20, 42.5, 'o'], [36, 39, 'o'], [52, 34, 'o'], [67, 27.5, 's'], [81, 20.5, 's'], [92, 13.5, 's'], [99, 8, 's'], [103, 4, 's']].map(([h, r, m]) => [h * k, r * q, m]); shell(b, id, y, p);
    hoop(b, `${id}_h0`, y + 18 * k, 4, 44.6 * q, 'stm'); hoop(b, `${id}_h1`, y + 65 * k, 5, 29 * q, 'acc'); cyl(b, `${id}_cap`, o, y + 102 * k, y + 104 * k, 4 * q, band('stm'), { cap: 'up' }); return p;
  },
  // six petals, orange and grey in turn, closed on a small button; dark seams and teal latches
  5(b, id, y, k, q) {
    const p = [[0, 45, 'p'], [15, 44, 'p'], [31, 41, 'p'], [47, 36, 'p'], [62, 29, 'p'], [76, 20, 'p'], [87, 11.5, 'p'], [94, 6.5, 'p']].map(([h, r, m]) => [h * k, r * q, m]); shell(b, id, y, p, 12, { p: { paint(c) { (Math.floor(((sideOf(c, 12) + 11) % 12) / 2) % 2 ? fine : SKIN.o).paint(c); } } });
    for (let i = 0; i < 6; i++) { const a = 15 + i * 60; rib(b, id, y, p, a, 5 * q, 1.2, beam('irn', { s: 40, solid: 1 }), 1.032); for (const h of [20, 54]) onto(b, `${id}_latch${h}-${a}`, o, a, (radius(p, h * k) - 1) * 1.03, 4.4, 9, y + h * k - 3, y + h * k + 4, plate('acc'), { hide: ['north'] }); }
    cyl(b, `${id}_cap`, o, y + 92 * k, y + 98 * k, 7 * q, band('stm'), { ...q8, cap: 'up' }); return p;
  },
};
const FLAT = NOSE === 3, SIDE = [0, 0, 0, -7, 0, 3][NOSE];
function nose(b, id, level, r) { const p = NOSES[NOSE](b, id, P(NOSE_Y[level]), NOSE_K[level], r / 44); rcs(b, id, FLAT ? r - 8 : r, NOSE_Y[level] + 5); return p; }
const rcs = (b, id, r, y) => { for (const a of [-105, 105]) onto(b, `${id}_rcs${a}`, o, a, r - 2, 6, 12, P(y), P(y + 12), thruster, { hide: ['north'] }); };
const glassRing = (b, id, y0, y1, r, window_) => { cyl(b, `${id}_sill`, o, P(401), P(y0 + 1), r + 3, band('bnd')); cyl(b, `${id}_glass`, o, P(y0), P(y1), r, window_, { back: tiles, cap: 'none' }); for (const a of [-75, -45, -15, 15, 45, 75]) onto(b, `${id}_mull${a}`, o, a, (r / Math.cos(Math.PI / 12)) - 3, 4, 4, P(y0 + 1), P(y1), beam('hul', { solid: 1 }), { hide: ['north', ...UD] }); };
// stepped side flap: a root bracket, a hinge that stands proud of both faces, three blades, each thinner and shorter, under a teal lip
const wings = (b, id, y, blades, z = 8) => { const rod = blades[0][0] + 6, tall = blades[0][2]; for (const s of [-1, 1]) {
  const side = s > 0 ? 'west' : 'east', X = (x) => s * (x + SIDE);
  blades.forEach(([x0, x1, h], i) => { const t = 3 - i * 0.5; b.box(`${id}_wing${s}${i}`, [X(x0 - (i ? 0 : 12)), P(y), z - t], [X(x1), P(y + h), z + t], i === blades.length - 1 ? band('acc') : wing, { hide: [side] }); if (i < blades.length - 1) b.box(`${id}_lip${s}${i}`, [X(i ? x0 : rod + 3), P(y + h - 1), z - t - 1], [X(x1 + 1), P(y + h + 2), z + t + 1], band('acc'), { hide: [side] }); });
  b.box(`${id}_root${s}`, [X(blades[0][0] - 10), P(y - 2), z - 5], [X(blades[0][0] + 5), P(y + tall * 0.45), z + 5], beam('irn', { s: 20 }), { hide: [side] });
  b.box(`${id}_pin${s}`, [X(rod - 2.5), P(y - 3), z - 4.5], [X(rod + 2.5), P(y + tall + 3), z + 4.5], plate('stm')); for (const [i, h] of [0.12, 0.72].entries()) b.box(`${id}_knuckle${s}${i}`, [X(rod - 4), P(y + tall * h), z - 6], [X(rod + 4), P(y + tall * h + 6), z + 6], plate('bnd'));
} };

export function first(b) {
  cyl(b, 'l0_sill', o, P(401), P(407), RS + 1.5, band('bnd')); cyl(b, 'l0_brow', o, P(407), P(415), RS + 2.4, band('acc'));
  nose(b, 'l0', 0, 44);
}
export function second(b, { window_ }) {
  glassRing(b, 'l1', 404, 424, RS - 2.5, window_); cyl(b, 'l1_brow', o, P(424), P(431), RS + 2.4, band('acc'));
  nose(b, 'l1', 1, 44); wings(b, 'l1', 435, [[38, 53, 24], [53, 64, 15]]);
}
export function third(b, { window_ }) {
  glassRing(b, 'l2', 404, 426, RS - 2.5, window_); cyl(b, 'l2_brow', o, P(426), P(434), RS + 2.4, band('acc'));
  nose(b, 'l2', 2, 44); wings(b, 'l2', 440, [[38, 56, 37], [56, 69, 27], [69, 78, 16]]);
}
// last level: the bridge stands out on an open truss between two teal rings, and the nose has one storey more
export function fourth(b, { window_ }) {
  cyl(b, 'l3_ring', o, P(401), P(408), RS + 0.5, band('acc')); cyl(b, 'l3_core', o, P(408), P(428), 36, quilt('foam'), { ...q8, cap: 'none' }); cyl(b, 'l3_neck', o, P(408), P(420), RS - 2, lattice, { cap: 'none' }); cone(b, 'l3_flare', o, P(420), P(428), RS - 1, 49, slope(fine, RS - 1, 49, 12), { hide: UD }); inside(b, /^l3_flare#/); cyl(b, 'l3_floor', o, P(428), P(433), 51.5, band('bnd'));
  cyl(b, 'l3_glass', o, P(433), P(453), 47, window_, { back: tiles, cap: 'none' }); for (const a of [-75, -45, -15, 15, 45, 75, 105, 135, 165, 195, 225, 255]) onto(b, `l3_mull${a}`, o, a, 46, 4, 4, P(433), P(453), beam('hul', { solid: 1 }), { hide: ['north', ...UD] });
  cyl(b, 'l3_brow', o, P(453), P(460), 51.5, band('acc')); cyl(b, 'lit_l3', o, P(455.4), P(457.6), 52.1, lamp('lampT'), { cap: 'none' });
  const p = nose(b, 'l3', 3, 48), h = 52 * NOSE_K[3], x = radius(p, h); for (const q of [-1, 1]) b.box(`lit_red_l3${q}`, [q * x - 2.5, P(460 + h), -2], [q * x + 2.5, P(464 + h), 2], lamp('lampR'));
  wings(b, 'l3', 464, [[42, 66, 43], [66, 81, 31], [81, 91, 18]]);
}
