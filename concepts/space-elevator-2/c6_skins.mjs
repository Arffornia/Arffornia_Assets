// Skins of the rocket, in the materials of the machines: iron plates, orange enamel, copper, brass and the painted brick of the kit.
// Every mark is a cluster of texels with a cause: a lit edge, a joint, a bolt and its shadow, paint knocked off a corner. No grain.
// hul, bnd and acc are the team's three colours and nothing else here uses them.
import { addRamp } from '../../tools/pix/pix.mjs';
import { shades, toneOf, shadeOf, BRICKS } from '../../tools/pix/kit.mjs';
import { mk, mkc, sideOf, cl } from './c6_kit.mjs';

// hue-shifted metals of the hand-placed blocks: cool in the shade, warm in the light
addRamp('irn', ['#1a1a20', '#2b2a31', '#403d42', '#5c5654', '#857a6d']);
addRamp('stm', ['#343b47', '#5e6973', '#87918f', '#adb1a5', '#dcd9c8']);
addRamp('cpp', ['#4d211d', '#863c28', '#b55a37', '#dc8453', '#f4b482']);
addRamp('brx', ['#4a2e14', '#85591d', '#b5832c', '#dcaf4a', '#f3d67d']);
addRamp('til', ['#14161c', '#232730', '#353a45', '#4d545f', '#737a80']);

const wrap = (v, n) => ((v % n) + n) % n;
// a bolt head: a lit cap and the shadow under it
const bolt = (d, x, y, r) => { d.p(x, y, 'stm', 4); const q = d.at(x, y + 1); d.p(x, y + 1, q ? q[0] : r, q ? q[1] - 2 : 0); };
// enamel knocked off a corner, down to the steel, with the thickness of the paint in shadow under it
const chip = (d, x, y, w) => { d.hl(x, y, w, 'stm', 3); d.p(x, y, 'stm', 4); d.hl(x + 1, y + 1, w - 2, 'stm', 2); for (let i = 1; i < w - 1; i++) { const q = d.at(x + i, y + 2); if (q) d.p(x + i, y + 2, q[0], q[1] - 1); } };
// one plate: lit top and left, shaded foot and right, one light cluster high up, one dark cluster low down
function sheet(d, x, y, w, h, r, k) {
  d.r(x, y, w, h, r, k); d.hl(x, y, w, r, k + 1); d.vl(x, y, h, r, k + 1); d.vl(x + w - 1, y, h, r, k - 1); d.hl(x, y + h - 1, w, r, 0); d.p(x, y, r, 4); if (h > 6) d.hl(x + 1, y + h - 2, w - 2, r, k - 1);
  if (w < 9 || h < 12) return; const a = Math.min(8, w - 5); d.hl(x + 2, y + 3, a, r, k + 1); d.hl(x + 2, y + 4, Math.max(2, a - 3), r, k + 1); d.hl(x + w - 2 - a, y + h - 5, a, r, k - 1); d.hl(x + w - a + 1, y + h - 6, a - 3, r, k - 1);
}
const FEATURE = {
  hatch(d, x, y, w, r) { d.relief(x, y, 11, 13, r, 3); d.r(x + 7, y + 5, 2, 4, 'irn', 1); d.p(x + 7, y + 5, 'stm', 4); for (const j of [2, 9]) { d.r(x - 1, y + j, 2, 2, 'irn', 3); } },
  vent(d, x, y, w, r) { d.r(x, y, 11, 11, r, 1); for (let j = 1; j < 10; j += 3) { d.hl(x + 1, y + j, 9, r, 4); d.hl(x + 1, y + j + 1, 9, 'irn', 0); } },
  patch(d, x, y, w, r) { d.relief(x, y, 10, 9, 'stm', 2); for (const [a, b] of [[1, 1], [8, 1], [1, 6], [8, 6]]) bolt(d, x + a, y + b, 'stm'); },
  gauge(d, x, y) { d.art(x, y, ['.bbbbbb.', 'bwwwwwwb', 'bwwwwrwb', 'bwwwrwwb', 'bwwkwwgb', 'bwgwwggb', '.bbbbbb.'], { b: ['brx', 2], w: ['hul', 4], r: ['bnd', 2], g: ['acc', 3], k: ['irn', 0] }); } };
const PLAN = [null, 'hatch', null, null, 'vent', null, null, 'patch', null, 'gauge', null, null];
// hull of riveted iron plates in courses; every other course is cut once, so that the joints never line up
export const panel = (o = {}) => mkc((d, c) => {
  const R = o.ramp || 'hul', S = o.sides || 12; if (!d.side) { d.fill((x, y) => [R, y === 0 ? 4 : 2]); return; }
  const i = sideOf(c, S), n = Math.max(1, Math.round(d.h / (o.course || 24)));
  for (let r = 0; r < n; r++) { const y0 = Math.round((r * d.h) / n), h = Math.round(((r + 1) * d.h) / n) - y0, cut = d.w > 17 && (i + r) % 3 !== 0 ? Math.round(d.w * ((i + r) % 3 === 1 ? 0.36 : 0.64)) : 0;
    (cut ? [[0, cut], [cut, d.w - cut]] : [[0, d.w]]).forEach(([x, w], q) => { const u = (i * 5 + r * 3 + q * 4) % 9, k = u === 3 ? 3 : 2; sheet(d, x, y0, w, h, u === 7 && !o.plain ? 'stm' : R, k); if (w > 7 && h > 9) { bolt(d, x + 2, y0 + 1, R); bolt(d, x + w - 3, y0 + 1, R); if (h > 14) { bolt(d, x + 2, y0 + h - 4, R); bolt(d, x + w - 3, y0 + h - 4, R); } }
      const f = PLAN[(i * 7 + r * 5) % PLAN.length]; if (!o.few && f && w > 14 && h > 21) FEATURE[f](d, x + ((w - 11) >> 1), y0 + 5, w, R); }); }
});
// bare tank: triangles milled out of the plate, each a sunk pocket with its own light
export const isogrid = mk((d) => { const H = 14, W = Math.max(12, d.w); d.fill((x, y) => { if (y < 3 || y > d.h - 4) return ['tnk', y === 0 || y === d.h - 3 ? 4 : y === d.h - 1 ? 0 : 3]; const r = Math.floor((y - 3) / H), v = (y - 3) % H, u = x - (d.w - W) / 2, e = Math.abs(u - W / 2 + 0.5), l = (((r % 2 ? H - v : v) + 0.5) * W) / 2 / H, g = e - l; if (v === 0) return ['tnk', 4]; if (v === 1) return ['tnk', 0]; if (Math.abs(g) < 0.9) return ['tnk', u < W / 2 ? 4 : 3]; if (g < 0 && g > -2.6 && u > W / 2) return ['tnk', 0]; return ['tnk', g > 0 ? 1 : v < 5 ? 1 : 2]; }); });
// black tiles of the hot side: one lit edge, whole tiles paler or darker, laid in half bond
export const tiles = mk((d) => { d.fill((x, y) => { const r = Math.floor(y / 6), xx = x + (r % 2) * 5, i = Math.floor(xx / 10), u = xx % 10, v = y % 6, q = (i * 5 + r * 3) % 11, k = q === 4 ? 3 : q === 7 ? 1 : 2; if (v === 5 || u === 9) return ['til', 0]; if (v === 0) return ['til', cl(k + (u < 6 ? 2 : 1))]; return ['til', v === 4 && u > 3 ? k - 1 : u === 0 ? cl(k + 1) : k]; }); });
// enamelled hoop: a lit lip, a dark foot, bolts, a joint, paint chipped at one corner. kind 2: the long gores of the nose, painted along its slope
export const band = (r, kind = 0) => mkc((d, c) => {
  if (!d.side) { d.fill((x, y) => { const g = Math.max(Math.abs(x - d.w / 2 + 0.5) / d.w, Math.abs(y - d.h / 2 + 0.5) / d.h); return [r, g > 0.47 ? 3 : g > 0.4 ? 1 : 2]; }); return; }
  const i = sideOf(c, 12); d.fill(() => [r, 2]);
  if (kind === 2) { const m = d.w >> 1; for (let y = 0, n = 0; y < d.h; y += 16, n++) { const h = Math.min(16, d.h - y); d.r(0, y, m, h, r, 3); d.r(m, y, d.w - m, h, r, 2); d.vl(m - 1, y, h, r, 4); d.vl(m, y, h, r, 1); if (y) { d.hl(0, y, d.w, r, 4); d.hl(0, y - 1, d.w, r, 0); } for (const x of [m - 5, m + 4]) if (h > 8) bolt(d, x, y + 2, r); if (h > 12 && (i + n) % 4 === 1) chip(d, m + 2, y + h - 5, 5); } }
  else { if (d.h > 4) d.hl(0, 1, d.w, r, 3); if (d.h > 7) { d.vl(0, 0, d.h, r, 3); d.vl(d.w - 1, 0, d.h, r, 1); d.hl(2, 3, Math.min(9, d.w - 5), r, 3); } if (d.h > 5) d.hl(0, d.h - 2, d.w, r, 1); if (d.h > 4) for (let x = 3; x < d.w - 2; x += d.w > 20 ? 8 : 6) bolt(d, x, (d.h >> 1) - (d.h > 7 ? 1 : 0), r); if (d.h > 8 && i % 4 === 1) chip(d, d.w - 9, d.h - 5, 6); }
  d.hl(0, 0, d.w, r, 4); d.hl(0, d.h - 1, d.w, r, 0);
});
// bricks of the machines (mix 3): 5 x 2 texels, mortar in shadow, blackened towards the fire
const names = new Map(), ramp = (hex) => { if (!names.has(hex)) { names.set(hex, `bk${names.size}`); addRamp(names.get(hex), shades(hex)); } return names.get(hex); };
export const bricks = (fire = 0) => mkc((d, c) => { const i = sideOf(c, 12), mortar = ramp(BRICKS.orange.mortar), w = { seed: 7 };
  d.fill((x, y) => { const course = Math.floor(y / 3), j = y % 3, X = x + (course % 2 ? 3 : 0), col = Math.floor(X / 6), u = X % 6; if (j === 2) return [mortar, 0]; if (u === 5) return [mortar, 1]; const id = `${i % 5}.${col}`, tone = toneOf(w, course, id), rnd = (q) => { const v = Math.sin((i % 5) * 91.7 + col * 47.3 + course * 13.1 + q * 7.9) * 4375.5; return v - Math.floor(v); }, hex = shadeOf(tone, rnd, d.side ? 'side' : 'up', u, 5, j, fire * Math.max(0, y / d.h - 0.35) * 1.5, true); return hex ? [ramp(tone), shades(tone).indexOf(hex)] : [mortar, 1]; }); });
// engine skirt: an arch in every side of a riveted iron wall
export const arch = mk((d) => { const m = 4; d.fill((x, y) => { if (!d.side) return ['irn', 2]; const u = Math.min(x, d.w - 1 - x), top = 7 + Math.max(0, m + 4 - u); if (y > d.h - 5) return ['stm', y === d.h - 4 ? 4 : y === d.h - 1 ? 0 : 2]; if (u >= m && y >= top) return null; if (u >= m - 1 && y >= top - 1) return ['stm', x < d.w / 2 ? 4 : 2]; return ['irn', y === 0 ? 4 : x === 0 ? 3 : u === m - 2 ? 1 : 2]; }); for (let x = 5; x < d.w - 4; x += 5) bolt(d, x, 2, 'irn'); for (let y = 12; y < d.h - 6; y += 7) { bolt(d, 1, y, 'irn'); bolt(d, d.w - 2, y, 'irn'); } });
// heat shield seen from below: a ring main and four feeds over sooty plates
export const shield = mk((d) => d.fill((x, y) => { const u = x - d.w / 2 + 0.5, v = y - d.h / 2 + 0.5, r = Math.hypot(u, v), R = d.w / 2, m = Math.min(Math.abs(u), Math.abs(v)); if (m < 2 && r > 5) return ['cpp', (Math.abs(u) < Math.abs(v) ? u : v) < 0 ? 4 : 1]; if (Math.abs(r - R * 0.62) < 1.6) return ['stm', r < R * 0.62 ? 4 : 1]; if (r > R - 2) return ['irn', 4]; return ['irn', x % 12 === 0 || y % 12 === 0 ? 0 : x % 12 === 1 || y % 12 === 1 ? 3 : r < R * 0.5 ? 1 : 2]; }));
export const lattice = mk((d) => d.fill((x, y) => { if (!d.side) return null; if (y < 3 || y > d.h - 4) return ['stm', y === 0 || y === d.h - 3 ? 4 : y === 2 || y === d.h - 1 ? 1 : 3]; const S = d.w, H = d.h - 6, t = ((y - 3) / H) * S, a = x - t, c = S - 1 - x - t; if (Math.abs(a) < 1.7) return ['stm', a < -0.4 ? 4 : a < 0.7 ? 3 : 1]; if (Math.abs(c) < 1.7) return ['stm', c < -0.4 ? 1 : c < 0.7 ? 3 : 4]; return null; }));
// quilted blanket: pillows stitched at the corners
export const quilt = (r) => mk((d) => d.fill((x, y) => { const u = x % 9, v = y % 9, e = Math.min(u, v); if (u === 8 || v === 8) return [r, 0]; if ((u === 0 && v === 0) || (u === 7 && v === 7)) return [r, 1]; return [r, e === 0 ? 4 : u + v < 6 ? 3 : u + v > 11 ? 1 : 2]; }));
// pressed plates of the strapped tanks, two tones a course
export const drum = (r) => mk((d) => d.fill((x, y) => { if (!d.side) return [r, 2]; const v = y % 12; return [r, v === 0 ? 4 : v === 11 ? 0 : v === 1 ? 3 : v > 8 ? 1 : x === 0 ? 3 : x === d.w - 1 ? 1 : 2]; }));
// black and white quarters that show the roll of a body from the ground
export const quarters = (S, row, white, black = tiles) => ({ paint(c) { ((Math.floor(sideOf(c, S) / (S / 4)) + row) % 2 ? white : black).paint(c); } });
// frost: squat blocks of ice under each lip, joined into a coat near the foot; bare metal shows between them
const DROP = [7, 13, 4, 10, 16, 6, 11, 3, 14, 8, 5, 12];
export const frost = mkc((d, c) => { const i = sideOf(c, 4) % 2; d.fill((x, y) => { if (!d.side) return null; const n = (x >> 1) + i * 5, q = y / d.h, row = Math.floor(y / 33), v = y % 33, L = Math.round(DROP[(n * 5 + row * 3) % 12] * (0.45 + q * 1.5)); if (v < L) return ['ice', v < 2 ? 4 : v > L - 3 ? 2 : (x & 1) && v > L - 7 ? 2 : 3]; const up = Math.round(DROP[(n * 7 + row) % 12] * (q - 0.35) * 0.9); return 32 - v < up ? ['ice', 32 - v > up - 2 ? 4 : 3] : null; }); });
// a leaning plate cut along its two slanted edges, one texel a step, so that a nose has clean corners: r0 at the foot, r1 at the top
export const slope = (m, r0, r1, S) => ({ paint(c) { m.paint(c); if (c.face !== 'south') return; const t = Math.tan(Math.PI / S); for (let y = 0; y < c.h; y++) { const hw = (r1 + (r0 - r1) * ((y + 0.5) / c.h)) * t; for (let x = 0; x < c.w; x++) if (Math.abs(x + 0.5 - c.w / 2) > hw + 0.55) c.put(x, y, [0, 0, 0], 0); } } });
// container door: folded steel sheet in a frame, a striped sill. `half` paints the sign of the hold, an arrow into a box: 0 none, -1 or 1 one of its halves
const CRATE = ['......................', '......................', '..........ww..........', '..........ww..........', '..........ww..........', '..........ww..........', '......ww..ww..ww......', '.......wwwwwwww.......', '........wwwwww........', '.........wwww.........', '..ww......ww......ww..', '..ww..............ww..', '..ww..............ww..', '..ww..............ww..', '..ww..............ww..', '..wwwwwwwwwwwwwwwwww..', '..wwwwwwwwwwwwwwwwww..', '......................', '......................'];
export const leaf = (half) => mk((d) => { if (!d.side || d.w < 6) { d.fill(() => ['irn', 2]); return; }
  d.fill((x, y) => { const u = x % 6; return ['bnd', u === 0 ? 4 : u < 3 ? 3 : u === 3 ? 2 : u === 4 ? 1 : 0]; }); for (const y of [0, d.h - 12]) { d.r(0, y, d.w, 5, 'irn', 2); d.hl(0, y, d.w, 'irn', 4); d.hl(0, y + 4, d.w, 'irn', 0); for (let x = 3; x < d.w; x += 7) bolt(d, x, y + 2, 'irn'); }
  d.fill((x, y) => (y > d.h - 8 ? ((x + y) % 10 < 5 ? ['sig', y === d.h - 7 ? 4 : 3] : ['blk', y === d.h - 7 ? 3 : 1]) : null));
  if (half) d.art(half > 0 ? 0 : d.w - 11, 30, CRATE.map((l) => (half > 0 ? l.slice(11) : l.slice(0, 11))), { w: ['hul', 4], '.': ['irn', 1] }); });
// inside of the hold: ribbed iron with a brass net rail, pale enough for the goods to stand out
export const lining = mk((d) => { d.fill((x, y) => { const u = x % 12, v = y % 24; if (v === 11) return ['brx', 3]; if (v === 12) return ['brx', 1]; if (u === 0) return ['stm', 3]; if (u === 1) return ['stm', 1]; if (u === 11) return ['stm', 0]; return ['stm', v === 0 ? 2 : v === 23 || v === 13 ? 0 : 1]; }); for (let y = 11; y < d.h; y += 24) for (let x = 6; x < d.w; x += 12) bolt(d, x, y, 'brx'); });
// the long orange plate of the front: a column of bare steel plates, left quiet for the name of the team
export const nameplate = mk((d) => { d.fill((x, y) => ['bnd', y === 0 || x === 0 ? 4 : y === d.h - 1 ? 0 : x === d.w - 1 ? 1 : 2]); if (!d.side || d.w < 8) return; const m = 12, H = d.h - 2 * m, n = Math.round(H / 20); for (let k = 0; k < n; k++) { const y = m + Math.round((k * H) / n), h = m + Math.round(((k + 1) * H) / n) - y; d.r(2, y, d.w - 4, h, 'stm', 1); d.hl(2, y, d.w - 4, 'stm', k ? 3 : 0); d.hl(2, y + h - 1, d.w - 4, 'stm', 0); d.vl(2, y, h, 'stm', 2); d.hl(4, y + 3, 4, 'stm', 2); } for (const y of [4, d.h - 7]) { bolt(d, 3, y, 'bnd'); bolt(d, d.w - 4, y, 'bnd'); } });
// the empty place of the emblem: a bare steel plate held by four bolts
export const field = mk((d) => { sheet(d, 0, 0, d.w, d.h, 'stm', 1); if (d.side && d.w > 9) for (const x of [2, d.w - 3]) for (const y of [2, d.h - 4]) bolt(d, x, y, 'stm'); });
// one pane of the grid fins: deep square cells, seen through
export const grille = mk((d) => { const n = Math.min(d.w, d.h); if (n < 6) { const v = d.h > d.w; d.fill((x, y) => { const a = (v ? y : x) % 6, e = v ? x : y; return ['stm', a === 0 ? 4 : a === 5 ? 1 : e === 0 ? 3 : 2]; }); return; } const cx = Math.round((d.w - 1) / 6), cy = Math.round((d.h - 1) / 6), at = (q, L, m) => { const s = (L - 1) / m, k = Math.floor(q / s + 1e-6); return q - Math.round(k * s); }; d.fill((x, y) => { const u = at(x, d.w, cx), v = at(y, d.h, cy); return v === 0 ? ['stm', 4] : u === 0 ? ['stm', 3] : v === 1 ? ['irn', 0] : u === 1 ? ['irn', 1] : null; }); });
export { bolt, wrap };
