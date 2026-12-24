// Six rockets that share a chassis and nothing else: outline, section, nose, booster and metals are each their own. Px, heights from the levels in c5_spec.mjs.
import { mk, plate, beam, tube, lamp, range, chequer, cyl } from './c6_kit.mjs';
import { PAD, BX, RS, RB } from './c5_spec.mjs';
import { wall } from './r2_form.mjs';
import { box, stack, posts, courses, mast } from './r3_blocks.mjs';
import { bricks, plates, cut, hoop, windows, slats, bars, sided, lacing } from './r3_skins.mjs';

const o = [0, 0], R = RS, P = (y) => PAD + y, UD = ['up', 'down'], mix = (a, b, u) => a + (b - a) * u, red = lamp('lampR'), inside = mk((d) => d.fill((x, y) => { const v = y % 16, u = x % 16; return d.side ? (v === 15 || u === 15 ? ['dks', 1] : ['gld', v < 2 ? 3 : v > 11 ? 1 : 2]) : ['dks', 2]; }));
const floor = chequer('gun'), brick = sided(bricks('smb'), plates('smb')), slate = sided(bricks('dks', { h: 16, w: 32 }), plates('dks')), steel = sided(plates('dks', { plan: ['vent', 'hatch', 'cross'], rare: 0.2 }), plates('dks')), iron = sided(plates('stw', { plan: ['vent', 'hatch', 'dent'], rare: 0.14 }), plates('stw'));
const paint = sided(plates('bnd', { s: 32, worn: 1 }), plates('bnd')), paint16 = sided(plates('bnd', { worn: 1, plan: ['vent', 'hatch'], rare: 0.12 }), plates('bnd')), copper = cut('cpr', 'vdg', 0.1), green = cut('vdg', 'cpr', 0.16), crate = sided(slats('bnd'), plates('bnd')), post = beam('dks', { s: 32, solid: 1 }), postO = beam('bnd', { s: 32, solid: 1 }), band = hoop('stw'), bandD = hoop('dks'), bandO = hoop('bnd');
const windowsOpen = mk((d) => d.fill((x, y) => { if (!d.side) return ['dks', 2]; const m = d.w / 2, e = x < 2 || x > d.w - 3 || y < 2 || y > d.h - 3 || Math.abs(x + 0.5 - m) < 1.5 || (d.h > 40 && Math.abs(y + 0.5 - d.h / 2) < 1.5); return e ? ['dks', y === 0 || x === 0 ? 4 : 2] : (x + y) % 17 < 2 ? ['gls', 4] : null; }));
const sidedShell = (m, s) => ({ paint(c) { (c.face === (s > 0 ? 'west' : 'east') ? steel : m).paint(c); } });
// a stepped nose for a booster: widths and materials from the foot up, `lean` moves each step towards the core
const nose = (b, kind, n, c, y, s, hs, ws, ms, lean = 0) => { let at = y; ws.forEach((w, j) => { stack(b, kind, `${n}${j}`, [c[0] - s * lean * j, 0], [[at, at + hs[j], w, ms[j]]]); at += hs[j]; }); const x = c[0] - s * lean * (ws.length - 1); b.box(`lit_red_${n}`, [x - 3, at, -3], [x + 3, at + 5, 3], red, { hide: ['down'] }); };
// walls of a square hold: one block at the back, one on each flank, two jambs beside the doors
const roomS = (W, m, edge) => (b, [y0, y1]) => { box(b, 'bay_back', o, W, -W, -14, y0, y1, m, UD); for (const s of [-1, 1]) { b.box(`bay_side${s}`, [s * 33, y0, -14], [s * W, y1, W - 3], m, { hide: [...UD, 'north'] }); } posts(b, 'bay_post', o, W, W, y0, y1, 9, 2, edge); for (const [i, y] of [[0, y0], [1, y1 - 7]]) { for (const s of [-1, 1]) b.box(`bay_rim${i}${s}`, [s * 36, y, -W - 1], [s * (W + 1), y + 7, W + 1], band, { hide: [] }); box(b, `bay_rimb${i}`, o, 36, -W - 1, -W + 4, y, y + 7, band, ['east', 'west', 'south']); } };
// the same with eight sides: the front one is left to the doors
const roomO = (c, W, m, edge) => (b, [y0, y1]) => { const T = W * Math.tan(Math.PI / 8); for (const i of [1, 2, 3, 4, 5, 6, 7]) b.box(`bay_wall#${i + 1}`, [c[0] - T, y0, c[1] + W - 3], [c[0] + T, y1, c[1] + W], m, { origin: [c[0], y0, c[1]], rotation: [0, i * 45, 0], hide: ['north', ...UD] }); for (const s of [-1, 1]) b.box(`bay_jamb${s}`, [s * 35, y0, c[1] + W - 26], [s * 42, y1, c[1] + W + 1], edge, { hide: ['north', ...UD] }); };

export const FORMS3 = {
  // 1. a huge cargo crate on a narrow square trunk
  enclume: { front: 40, grid: 'dks', gridFrame: 'bnd', leg: post, flap: [22, 376, 401], coat: ['s', 40, o],
    skirt(b) { stack(b, 's', 'skirt', o, [[P(5), P(23), 48, bars], [P(23), P(40), 44, steel], [P(40), P(47), 46, band]]); },
    hold: { shell: roomS(44, iron, post), door: 'bnd', frame: post, jamb: post, neck: steel },
    tank(b, n, i, y0, y1) { const m = Math.round(mix(y0, y1, 0.5)); stack(b, 's', n, o, [[y0, m - 4, 40, iron], [m - 4, m + 4, 43.6, bandO], [m + 4, y1 - 8, 40, iron], [y1 - 8, y1, 44, band]]); posts(b, `${n}p`, o, 40, 40, y0, y1 - 8, 10, 3, post); },
    head(b, n, i, y0, y1) { const w = [60, 70, 80, 88][i], z = [-Math.min(w, 80), 52], H = y1 - y0, y = y0 + 20, t = y0 + H * 0.6, q = (u) => [z[0] + (w - w * u) * 0.92, z[1] - (w - w * u) * 0.6], h = (y1 - 12 - t - 10) / 3;
      stack(b, 's', `${n}s`, o, [[y0, y0 + 8, 50, steel], [y0 + 8, y, w - 12, bars, [z[0] + 12, z[1] - 8]], [y, y + 12, w + 2, postO, [z[0] - 2, z[1] + 2]], [y + 12, t - 2, w - 4, crate, [z[0] + 4, z[1] - 4]], [t - 2, t + 10, w + 2, postO, [z[0] - 2, z[1] + 2]], ...[[0.8, steel], [0.56, crate], [0.3, steel]].map(([u, m], j) => [t + 10 + j * h, t + 10 + (j + 1) * h, w * u, m, q(u)])]);
      posts(b, `${n}c`, o, w - 4, [z[0] + 4, z[1] - 4], y + 12, t - 2, 14, 5, post); const k = i > 1 ? 3 : 2; for (const j of range(k - 1)) { const x = (-1 + (2 * (j + 1)) / k) * (w - 4); for (const f of [0, 1]) b.box(`${n}v${j}${f}`, [x - 5, y + 12, f ? z[1] - 5 : z[0] + 1], [x + 5, t - 2, f ? z[1] - 0.5 : z[0] + 5], post, { hide: [...UD, f ? 'north' : 'south'] }); }
      mast(b, n, [0, (q(0.3)[0] + q(0.3)[1]) / 2], y1 - 12, 6, tube('alu', { s: 14 }), red); },
    booster: { frame: 'stw', kind: 's', w: 26, crown: 27, grid: 20, ring: bandO, collar: steel,
      foot(b, n, c) { stack(b, 's', n, c, [[P(6), P(24), 31, bars], [P(24), P(40), 28, steel], [P(40), P(46), 29, band]]); }, tank(b, n, c, s, y0, y1) { const m = (y0 + y1) / 2; stack(b, 's', n, c, [[y0, m - 3, 26, iron], [m - 3, m + 3, 28.4, bandO], [m + 3, y1, 26, iron]]); posts(b, `${n}p`, c, 26, 26, y0, y1, 7, 2, post); },
      top(b, n, c, s, y0, y1) { stack(b, 's', n, c, [[y0, y1, 27, iron]]); posts(b, `${n}p`, c, 27, 27, y0, y1, 6, 1, post); }, cap(b, n, c, s, y) { nose(b, 's', n, c, y, s, [7, 11, 10, 8], [29, 23, 16, 9], [bandO, paint16, paint16, steel]); } } },

  // 2. squat and wide, brick courses between steel hoops like the Smelter, a lit glass lantern under a copper roof
  marmite: { front: 60, reach: 53, grid: 'dks', gridFrame: 'bnd', leg: post, flap: [26, 374, 402], coat: ['o', 50, [0, 8]],
    skirt(b) { stack(b, 'o', 'skirt', [0, 6], [[P(5), P(18), 58, steel], [P(18), P(40), 55, bars], [P(40), P(47), 57, band]]); },
    hold: { w: 58, shell: roomO([0, 8], 50, brick, post), door: 'bnd', frame: post, jamb: post, neck: slate },
    tank(b, n, i, y0, y1) { const k = Math.max(1, Math.round((y1 - y0) / 44)), c = [0, 8]; stack(b, 'o', n, c, courses(y0, y1, k).flatMap(([a, z], j) => [[a, z - 6, 52, j < k / 2 ? brick : copper], [z - 6, z, 54.4, band]])); },
    head(b, n, i, y0, y1) { const W = [52, 60, 68, 72][i], g = y0 + (i > 1 ? 30 : 14), l = g + (y1 - g) * 0.36, k = i ? 4 : 3, C = Math.cos(Math.PI / 8); stack(b, 'o', `${n}s`, o, [[y0, y0 + 8, W - 14, steel], ...(i > 1 ? [[y0 + 8, g - 7, W - 5, copper]] : []), [i > 1 ? g - 7 : y0 + 8, g, W, bandO]]);
      // one tier of glass with a warm deck behind it, then copper courses that step in to a blunt point
      wall(b, 'o', `${n}in`, o, g, l - 6, W - 12, inside); wall(b, 'o', `${n}win`, o, g, l - 6, W - 4, windowsOpen); for (const q of range(8)) b.box(`${n}post${q}`, [-5, g, (W - 4) / C - 5], [5, l - 6, (W - 4) / C + 2], post, { origin: [0, g, 0], rotation: [0, 22.5 + q * 45, 0], hide: ['north', ...UD] });
      stack(b, 'o', `${n}c`, o, [[l - 6, l, W - 1, band], ...courses(l, y1 - 12, k).flatMap(([a, z], j) => { const w = (W - 8) * [1, 0.77, 0.52, 0.26][j]; return j < k - 1 ? [[a, z - 5, w, j % 2 ? copper : green], [z - 5, z, w + 1.6, band]] : [[a, z, w, steel]]; })]); mast(b, n, o, y1 - 12, 6, tube('cop', { s: 14 }), red); },
    booster: { frame: 'cpr', kind: 'o', w: 33, crown: 31, grid: 20, turn: 45, ring: band, collar: steel,
      foot(b, n, c) { stack(b, 'o', n, c, [[P(6), P(20), 38, steel], [P(20), P(40), 35, bars], [P(40), P(46), 37, band]]); }, tank(b, n, c, s, y0, y1) { stack(b, 'o', n, c, courses(y0, y1, Math.max(1, Math.round((y1 - y0) / 44))).flatMap(([a, z]) => [[a, z - 5, 33, copper], [z - 5, z, 35.2, band]])); },
      top(b, n, c, s, y0, y1) { stack(b, 'o', n, c, [[y0, y1, 32, copper]]); }, cap(b, n, c, s, y) { nose(b, 'o', n, c, y, s, [6, 11, 10, 8], [34, 28, 20, 11], [band, copper, copper, steel]); } } },

  // 3. a stepped pyramid from the ground to the beacon, each step a course of blocks under a pale kerb
  ziggourat: { front: 48, reach: 45, grid: 'stw', gridFrame: 'dks', leg: post, flap: [20, 376, 401], coat: ['s', 44.4, o, [-44, 48]],
    skirt(b) { stack(b, 's', 'skirt', o, [[P(5), P(34), 56, slate, [-54, 60]], [P(34), P(41), 58, band, [-55, 62]], [P(41), P(47), 50, slate, [-46, 54]]]); },
    hold: { shell: roomS(44, slate, post), door: 'bnd', frame: post, jamb: post, neck: slate },
    tank(b, n, i, y0, y1) { const m = mix(y0, y1, 0.52); stack(b, 's', n, o, [[y0, m - 7, 50, slate, [-44, 54]], [m - 7, m, 52, band, [-45, 56]], [m, y1 - 7, 46, iron, [-44, 48]], [y1 - 7, y1, 48, band, [-45, 50]]]); },
    head(b, n, i, y0, y1) { const w = [[54, 40, 24, 10], [62, 50, 36, 22, 10], [74, 60, 45, 30, 14], [80, 66, 50, 34, 18]][i], m = i ? [slate, paint16, paint16, paint16, slate] : [slate, paint16, paint16, slate], h = (y1 - y0 - 12) / w.length; const rows = []; w.forEach((q, j) => { const a = y0 + j * h; const d = [-Math.min(q, 74), Math.min(q, 54)]; rows.push([a, a + h - 6, q, m[j], d], [a + h - 6, a + h, q + 3, band, [d[0] - 3, d[1] + 3]]); }); stack(b, 's', n, o, rows); b.box(`lit_red_t${n}`, [-5, y1 - 12, -5], [5, y1 - 2, 5], red, { hide: ['down'] });
      const q = w[1], f = Math.min(q, 54), t0 = y0 + h, t1 = y0 + 2 * h - 6; for (const x of [-0.55, 0.55]) b.box(`${n}w${x}`, [x * q - 6, t0, f - 2], [x * q + 6, t1 + 2, f + 5], post, { hide: ['north', 'down'] }); for (const v of [-1, 1]) b.box(`${n}wx${v}`, [v * (q - 2), t0, -8], [v * (q + 5), t1 + 2, 8], post, { hide: [v > 0 ? 'west' : 'east', 'down'] }); },
    booster: { frame: 'dks', kind: 's', w: 26, crown: 24, grid: 18, ring: band, collar: steel,
      foot(b, n, c, s) { const C = [c[0] + s * 9, 0]; stack(b, 's', n, C, [[P(6), P(38), 38, slate, 40], [P(38), P(46), 40, band, 42]]); }, tank(b, n, c, s, y0, y1, x) { if (x) return stack(b, 's', n, c, [[y0, y1 - 6, 26, slate], [y1 - 6, y1, 28, band]]); const m = mix(y0, y1, 0.5); stack(b, 's', n, c, [[m, y1 - 6, 26, iron], [y1 - 6, y1, 28, band]]); stack(b, 's', `${n}w`, [c[0] + s * 5, 0], [[y0, m - 6, 32, slate, 34], [m - 6, m, 34, band, 36]]); },
      top(b, n, c, s, y0, y1) { stack(b, 's', n, c, [[y0, y1, 25, slate]]); }, cap(b, n, c, s, y) { nose(b, 's', n, c, y, s, [5, 10, 4, 10, 8], [28, 20, 22, 13, 7], [band, paint16, band, paint16, slate]); } } },

  // 4. orange scaffolding with the copper tanks in the open: one sees the sky through the head
  cage: { front: 44, grid: 'dks', gridFrame: 'bnd', leg: postO, flap: [22, 376, 401], coat: ['s', 40, o],
    skirt(b) { stack(b, 's', 'skirt', o, [[P(5), P(20), 47, steel], [P(20), P(40), 44, bars], [P(40), P(47), 47, bandO]]); },
    hold: { shell: roomS(44, steel, postO), door: 'bnd', frame: post, jamb: postO, neck: steel },
    tank(b, n, i, y0, y1) { const m = i ? mix(y0, y1, 0.62) : y1 - 7; stack(b, 's', n, o, [[y0, m - 7, 40, steel], [m - 7, m, 46, bandO]]); posts(b, `${n}q`, o, 40, 40, y0, m - 7, 12, 4, postO); if (!i) return; stack(b, 'o', `${n}k`, o, [[m, y1 - 8, 33, copper]]); box(b, `${n}roof`, o, 46, -46, 46, y1 - 8, y1, bandO); posts(b, `${n}p`, o, 42, 42, m, y1 - 8, 13, 2, postO); },
    head(b, n, i, y0, y1) { const w = [50, 56, 62, 66][i], z = Math.min(w, 58), H = y1 - y0, t = y0 + 14 + H * 0.46, r = w * 0.55, h = (y1 - 12 - t - 14) / 4; stack(b, 's', `${n}f`, o, [[y0, y0 + 6, 46, steel], [y0 + 6, y0 + 16, w, bandO, z]]); posts(b, `${n}p`, o, w, z, y0 + 16, t, 15, 0, postO);
      const g = (y0 + 16 + t) / 2; stack(b, 'o', `${n}t`, o, [[y0 + 16, y0 + 23, r + 3, band], [y0 + 23, g - 4, r, copper], [g - 4, g + 4, r + 3, band], [g + 4, t - 7, r, copper], [t - 7, t, r + 3, band]]);
      // the closed nose over the open bay
      stack(b, 's', `${n}r`, o, [[t, t + 14, w + 3, bars, z + 3], ...[[0.8, paint16], [0.6, paint16], [0.38, paint16], [0.18, steel]].map(([u, m], j) => [t + 14 + j * h, t + 14 + (j + 1) * h, w * u, m, z * u])]); mast(b, n, o, y1 - 12, 6, tube('alu', { s: 14 }), red); },
    booster: { frame: 'dks', kind: 's', w: 26, crown: 25, grid: 20, ring: bandO, collar: steel,
      foot(b, n, c) { stack(b, 's', n, c, [[P(6), P(22), 31, steel], [P(22), P(40), 28, bars], [P(40), P(46), 30, bandO]]); }, tank(b, n, c, s, y0, y1, x) { const m = x ? y0 : mix(y0, y1, 0.66); if (!x) stack(b, 's', n, c, [[y0, m - 6, 26, paint16], [m - 6, m, 29, band]]); stack(b, 'o', `${n}k`, c, [[m, y1 - 6, 19, copper]]); box(b, `${n}r`, c, 29, -29, 29, y1 - 6, y1, band); posts(b, `${n}p`, c, 26, 26, m, y1 - 6, 10, 1, postO); },
      top(b, n, c, s, y0, y1) { stack(b, 's', n, c, [[y0, y1, 26, steel]]); posts(b, `${n}p`, c, 26, 26, y0, y1, 7, 1, postO); }, cap(b, n, c, s, y) { nose(b, 's', n, c, y, s, [7, 11, 10, 8], [29, 22, 14, 7], [bars, paint16, paint16, steel]); } } },

  // 5. the two boosters are the tall towers, the ship sits low between them with a glazed bridge
  trident: { front: 44, grid: 'stw', gridFrame: 'dks', leg: post, flap: [18, 378, 400], coat: ['o', 42, o],
    skirt(b) { stack(b, 'o', 'skirt', o, [[P(5), P(22), 52, steel], [P(22), P(40), 48, bars], [P(40), P(47), 49, band]]); },
    hold: { shell: roomO(o, 44, iron, post), door: 'bnd', frame: post, jamb: post, neck: steel },
    tank(b, n, i, y0, y1) { const m = mix(y0, y1, 0.55); stack(b, 'o', n, o, [[y0, m - 4, 42, slate], [m - 4, m + 4, 46, bandO], [m + 4, y1 - 7, 42, iron], [y1 - 7, y1, 46, band]]); },
    head(b, n, i, y0, y1) { const h = y1 - y0 - 14, y = (u) => y0 + h * u; stack(b, 'o', n, o, [[y0, y0 + 8, 50, band], [y0 + 8, y(0.32), 46, iron], [y(0.32), y(0.37), 50, bandO], [y(0.37), y(0.53), 45, windows('dks')], [y(0.53), y(0.58), 50, bandO], [y(0.58), y(0.72), 40, iron], [y(0.72), y(0.85), 30, paint16], [y(0.85), y1 - 14, 18, slate]]); mast(b, n, o, y1 - 14, 6, tube('alu', { s: 14 }), red); },
    booster: { frame: 'bnd', kind: 'o', w: 28, crown: 26, grid: 17, turn: 45, ring: band, collar: steel,
      foot(b, n, c, s) { stack(b, 'o', n, c, [[P(6), P(22), 34, steel], [P(22), P(40), 31, bars], [P(40), P(46), 32, band]]); for (const a of [45, 90, 135]) b.box(`${n}fin${a}`, [c[0] - 4, P(6), 26], [c[0] + 4, P(a === 90 ? 96 : 76), 44], paint16, { origin: [c[0], P(6), 0], rotation: [0, s > 0 ? a : -a, 0], hide: ['north'] }); }, tank(b, n, c, s, y0, y1) { stack(b, 'o', n, c, courses(y0, y1, Math.max(1, Math.round((y1 - y0) / 80))).flatMap(([a, z], j) => [[a, z - 6, 28, paint16], [z - 6, z, 30.4, bandD]])); },
      top(b, n, c, s, y0, y1) { stack(b, 'o', n, c, [[y0, y1, 27, paint16]]); }, cap(b, n, c, s, y) { nose(b, 'o', n, c, y, s, [8, 92, 7, 80, 8, 28, 26, 22], [30, 26, 29, 26, 29, 23, 16, 9], [bandD, paint16, bandD, paint16, band, slate, slate, slate]); } } },

  // 6. a cross-shaped core held by two far boosters on stone-bridge buttresses, the nose is two shells round a lit core
  arche: { front: 44, reach: 44, grid: 'stw', gridFrame: 'cpr', leg: post, flap: [24, 374, 402], coat: ['s', 44, o, [-27, 27]],
    skirt(b) { cross(b, 'skirt', P(5), P(24), 58, 36, slate); cross(b, 'skirt2', P(24), P(40), 51, 32, green); cross(b, 'skirt3', P(40), P(47), 53, 34, band); },
    hold: { shell: roomS(44, green, post), door: 'bnd', frame: post, jamb: post, neck: slate },
    tank(b, n, i, y0, y1) { const m = mix(y0, y1, 0.5); cross(b, `${n}a`, y0, m - 4, 44, 27, green); cross(b, `${n}h`, m - 4, m + 4, 46.4, 29.4, band); cross(b, `${n}b`, m + 4, y1 - 7, 44, 27, iron); cross(b, `${n}k`, y1 - 7, y1, 47, 30, band); },
    head(b, n, i, y0, y1) { const g = y0 + 26, H = y1 - g, w = [54, 62, 70, 74][i], y = (u) => g + H * u, Z = 25; stack(b, 's', `${n}b`, o, [[y0, y0 + 9, 46, band, 46], [y0 + 9, g - 7, w - 6, slate, 40], [g - 7, g, w + 1, band, 43]]);
      // each shell: foot, belly, shoulder, tip; the inner side is steel, the outer one orange
      const row = [[0, 0.2, w - 24, w - 1, paint], [0.2, 0.44, w - 22, w + 4, paint], [0.44, 0.6, w - 32, w - 6, paint], [0.6, 0.73, w - 46, w - 18, paint]]; for (const s of [-1, 1]) row.forEach(([u, v, a, z, m], j) => { const d = Z - j * 2; b.box(`${n}s${s}${j}`, [s * a, y(u), -d], [s * z, y(v) - (j === 1 ? 7 : 0), d], sidedShell(m, s)); if (j === 1) b.box(`${n}k${s}`, [s * (a - 1.5), y(v) - 7, -d - 2], [s * (z + 2), y(v), d + 2], band); });
      stack(b, 's', `${n}t`, o, [[y(0.73), y(0.76), w - 28, band, Z - 5], [y(0.76), y(0.85), w - 34, paint16, Z - 7], [y(0.85), y(0.94), (w - 34) * 0.55, slate, 12], [y(0.94), y1, 5, slate, 5]]);
      // the capsule they protect, with its bridge lit
      const c = Math.min(20, w - 38), t = y(0.58); stack(b, 'o', `${n}c`, o, [[g, y(0.12), c + 6, steel], [y(0.12), y(0.3), c, copper], [y(0.3), y(0.36), c + 3, bandO], [y(0.36), y(0.48), c - 1, windows('dks')], [y(0.48), y(0.53), c + 3, bandO], [y(0.53), t, c - 7, steel]]); b.box(`lit_red_${n}`, [-4, t, -4], [4, t + 8, 4], red, { hide: ['down'] }); },
    booster: { frame: 'cpr', kind: 's', w: 26, crown: 25, grid: 19, ring: band, collar: steel,
      foot(b, n, c, s) { stack(b, 's', n, [c[0] + s * 3, 0], [[P(6), P(26), 36, slate, 34], [P(26), P(40), 31, green, 30], [P(40), P(46), 32, band, 31]]); }, tank(b, n, c, s, y0, y1) { const m = (y0 + y1) / 2; stack(b, 's', n, c, [[y0, m - 4, 26, copper], [m - 4, m + 3, 28.4, band], [m + 3, y1, 26, copper]]); },
      top(b, n, c, s, y0, y1) { stack(b, 's', n, c, [[y0, y1, 26, copper]]); }, cap(b, n, c, s, y) { nose(b, 's', n, c, y, s, [6, 11, 10, 8], [28, 22, 16, 10], [band, paint16, paint16, slate], 5); },
      bridge(b, n, c, s) { for (const [i, x0, y0, y1] of [[0, 70, 276, 306], [1, 60, 290, 314], [2, 47, 302, 320]]) b.box(`${n}${i}`, [s * x0, P(y0), -10], [s * (x0 + 14), P(y1), 10], i % 2 ? iron : slate, {}); b.box(`${n}t`, [s * 45, P(182), -12], [s * 72, P(194), 12], slate, { hide: ['east', 'west'] }); b.box(`${n}u`, [s * 60, P(170), -10], [s * 72, P(182), 10], iron, { hide: ['up', s > 0 ? 'east' : 'west'] }); },
      brace(b, n, c, s) { b.box(`${n}t`, [s * 45.4, P(118), -14], [s * 72, P(134), 14], slate, { hide: ['east', 'west'] }); b.box(`${n}u`, [s * 60, P(100), -12], [s * 72, P(118), 12], iron, { hide: ['up', s > 0 ? 'east' : 'west'] }); } } },
};
function cross(b, n, y0, y1, w, t, m) { box(b, `${n}x`, o, w, -t, t, y0, y1, m); box(b, `${n}z`, o, t, -Math.min(w, 58), Math.min(w, 58), y0 + 0.02, y1 - 0.02, m); }
void bricks; void plate; void cyl; void BX; void RB; void R; 
