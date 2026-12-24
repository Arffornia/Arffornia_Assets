// Block skins of the second shape round: plates of one block, each with its own bevel, tone and wear, laid on the 16 px grid of the world.
import * as P from '../../tools/pix/pix.mjs';
import { mk, mkc, sideOf, cl } from './c6_kit.mjs';
P.addRamp('iro', ['#6b675f', '#948f85', '#b7b1a5', '#cfc9bc', '#e8e3d6']);
P.addRamp('cpr', ['#5e2f22', '#8f4a35', '#bd6b4e', '#d98a6a', '#f2b596']);
P.addRamp('vdg', ['#1d3d36', '#2f6054', '#4a8a78', '#6fae99', '#a3d3bf']);
P.addRamp('slt', ['#16171b', '#24272c', '#353940', '#494e56', '#666c75']);

const wrap = (h, s) => ((h % s) + s) % s, up = (c, y) => Math.round(c.y1 - y) - 1;
const dice = (...a) => { let h = 2166136261; for (const v of a) { h ^= (v | 0) + 0x9e37; h = Math.imul(h, 16777619); h ^= h >>> 13; } return ((h >>> 0) % 997) / 997; };
const DRAW = {
  vent(d, x, y, w, r) { for (let j = 3; j < 12; j += 3) { d.hl(x + 3, y + j, w - 6, 'blk', 1); d.hl(x + 3, y + j + 1, w - 6, r, 4); } },
  hatch(d, x, y, w, r) { d.relief(x + 2, y + 2, w - 4, 12, r, 3); d.r(x + w - 6, y + 6, 2, 4, 'gun', 1); d.p(x + w - 6, y + 6, 'chr', 3); d.r(x + 2, y + 4, 1, 2, 'gun', 2); d.r(x + 2, y + 10, 1, 2, 'gun', 2); },
  cross(d, x, y, w, r) { for (let j = 2; j < 14; j++) { const q = Math.round(((j - 2) * (w - 5)) / 11); d.p(x + 2 + q, y + j, r, 4); d.p(x + 2 + q, y + j + 1, r, 0); d.p(x + w - 3 - q, y + j, r, 4); d.p(x + w - 3 - q, y + j + 1, r, 0); } },
  gauge(d, x, y, w) { const X = x + (w >> 1) - 4; d.art(X, y + 4, ['.kkkkkk.', 'kwwwwwwk', 'kwwwwrwk', 'kwwwrwwk', 'kwwkwwgk', 'kwgwwggk', '.kkkkkk.'], { k: ['gun', 1], w: ['pnt', 4], r: ['bnd', 2], g: ['oxy', 3] }); },
  dent(d, x, y, w, r) { d.relief(x + 3, y + 3, w - 6, 10, r, 1, false); } };
// `mix` puts another metal on a share of the plates; `plan` lists what a plate may carry, one in `rare`
// quarters of two metals, turned at every joint: seen from far the roll of the ship can be read
export const checker = (a, b, h = 48) => ({ paint(c) { const q = ((sideOf(c, 8) + 1) >> 1) % 2, put = c.put.bind(c), row = (y) => Math.floor((c.y1 - y - 0.5) / h) % 2; b.paint(c); a.paint(Object.create(c, { put: { value: (x, y, ...v) => { if ((row(y) + q) % 2) put(x, y, ...v); } } })); } });
export const blocks = (ramp, o = {}) => mkc((d, c) => {
  const S = o.sides || 8, k0 = o.k ?? 2, i = sideOf(c, S) % 4, cs = o.s || 16;
  if (!d.side) { d.fill((x, y) => [ramp, x % 16 === 0 || y % 16 === 0 ? 0 : x % 16 === 1 || y % 16 === 1 ? 3 : dice(x >> 1, y, 5) < 0.2 ? k0 - 1 : k0]); return; }
  const n = Math.max(1, Math.round(d.w / cs)), cells = new Map(), cw = d.w / n, at = (x, row) => { const sh = o.brick && row % 2 ? cw / 2 : 0, u = x + sh; return [Math.floor(u / cw), Math.round(Math.floor(u / cw) * cw - sh), Math.round((Math.floor(u / cw) + 1) * cw - sh)]; };
  d.fill((x, y) => { const h = up(c, y), row = Math.floor(h / cs), v = cs - 1 - wrap(h, cs), [col, x0, x1] = at(x, row), u = x - x0, w = x1 - x0, t = dice(i, row, col, o.seed || 1), r = o.mix && dice(i, row, col, 77) < o.mix[1] ? o.mix[0] : ramp;
    if (v === 0 && u > 1 && w > 9 && d.h - y >= cs && !cells.has(`${row}/${col}`)) cells.set(`${row}/${col}`, [x0, y, w, r, dice(i, row, col, 31), dice(i, row, col, 19)]);
    let k = k0 + (t < 0.14 ? -1 : t > 0.88 ? 1 : 0); if (v === 0) return [r, cl(k + 2)]; if (v === cs - 1) return [r, cl(k - (row % 2 ? 1 : 2))]; if (u === 0) return [r, cl(k + 1)]; if (u === w - 1) return [r, cl(k - 1)];
    if (o.rivets !== 0 && w > 9 && (row + col) % 2 === 0 && (u === 2 || u === w - 3)) { if (v === 2 || v === cs - 5) return [r, 4]; if (v === 3 || v === cs - 4) return [r, 0]; }
    const g = dice((x + (y % 3)) >> 2, y, i, row); if (g < (o.noise ?? 0.09)) k -= 1; else if (g > 1 - (o.noise ?? 0.07)) k += 1; return [r, cl(k)]; });
  const plan = o.plan || []; for (const [x, y, w, r, a, b] of cells.values()) { if (plan.length && a < (o.rare ?? 0.16) && x >= 0 && x + w <= d.w) DRAW[plan[Math.floor(b * plan.length)]](d, x, y, w, r); else if (a > 0.8) { const X = x + 3 + Math.floor(b * (w - 6)); for (let j = 1; j < 5 + b * 9; j++) { const q = d.at(X, y + j); if (q) d.p(X, y + j, q[0], q[1] - 1); } } }
});
// painted plates knocked back to the metal at their corners
export const worn = (m, metal = 'iro') => mk2((d, c) => { m.paint(c); if (!d.side) return; for (let y = 0; y < c.h; y += 16) for (let x = 0; x < c.w; x += 16) { const q = dice(x, y + (c.y1 | 0), c.w); if (q > 0.4) continue; const X = Math.min(c.w - 4, x + (q > 0.2 ? 0 : 11)), hx = P.RAMPS[metal]; for (const [a, b, k] of [[0, 0, 3], [1, 0, 3], [2, 0, 2], [0, 1, 3], [1, 1, 1], [0, 2, 1]]) if (X + a < c.w && y + b < c.h) c.put(q > 0.2 ? X + a : X + 3 - a, y + b, rgb(hx[k])); } });
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mk2 = (fn) => ({ paint(c) { fn({ side: c.face !== 'up' && c.face !== 'down' }, c); } });
// ribbed insulation of the big tank: courses that swell and sink, a strap every two blocks
export const foamRib = (ramp) => mkc((d, c) => { const i = sideOf(c, 8) % 2; d.fill((x, y) => { if (!d.side) return [ramp, 2]; const h = up(c, y), v = 7 - wrap(h, 8), row = Math.floor(h / 8), g = dice((x + row * 3) >> 2, y, i); if (wrap(h, 64) > 61) return ['slt', wrap(h, 64) === 63 ? 4 : 1]; if (x === 0) return [ramp, 3]; if (x === d.w - 1) return [ramp, 1]; const k = v === 0 ? 4 : v < 3 ? 3 : v < 6 ? 2 : v === 6 ? 1 : 0; return [ramp, cl(g < 0.12 ? k - 1 : g > 0.93 ? k + 1 : k)]; }); });
// cut-out of a leaning plate: nothing is drawn outside the slanted edges, so the corners of a nose are clean steps of one texel
export const trim = (m, [a0, a1], [b0, b1]) => ({ paint(c) { m.paint(c); if (c.face !== 'south') return; for (let y = 0; y < c.h; y++) { const u = (y + 0.5) / c.h, l = b0 + (a0 - b0) * u, r = b1 + (a1 - b1) * u; for (let x = 0; x < c.w; x++) if (x + 0.5 < l - 0.55 || x + 0.5 > r + 0.55) c.put(x, y, [0, 0, 0], 0); } } });
// a rectangle kept for the name or the emblem of the team: nothing shows until something is painted in it
export const ghost = { paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.put(x, y, [0, 0, 0], 1); } };
// big grid: cells of six px in a heavy frame, so the grille reads from the ground
export const grille = (ramp, frame) => mk((d) => { if (Math.min(d.w, d.h) < 9) { d.fill((x, y) => [frame, (d.w > d.h ? x : y) % 8 === 0 ? 4 : (d.w > d.h ? y : x) === 0 ? 3 : 2]); return; }
  const nx = Math.round((d.w - 6) / 8), ny = Math.round((d.h - 6) / 8); d.fill((x, y) => { if (x < 3 || y < 3 || x > d.w - 4 || y > d.h - 4) return [frame, x === 0 || y === 0 ? 4 : x === d.w - 1 || y === d.h - 1 || x === 2 || y === 2 ? 1 : 2]; const u = ((x - 3) * nx) / (d.w - 6), v = ((y - 3) * ny) / (d.h - 6), fu = (u % 1) * 8, fv = (v % 1) * 8; if (fv >= 6) return [ramp, fv >= 7 ? 1 : 4]; if (fu >= 6) return [ramp, fu >= 7 ? 1 : 3]; return null; }); });
// a little ice where the cold tank sweats: short shelves on the joints of the plates, bare metal between them
export const chill = mkc((d, c) => { const i = sideOf(c, 8) % 2; d.fill((x, y) => { if (!d.side) return null; const row = Math.floor(y / 32), v = y % 32, q = dice(i, row, x >> 3), n = dice(x >> 1, row, i); if (q > 0.24) return null; const l = 1 + Math.floor(n * 6); return v < l ? ['ice', v === 0 ? 4 : v < 3 ? 3 : (x + y) % 2 ? 3 : 2] : null; }); });
// cargo door: framed plates of the team colour, a white crate and an arrow so that nobody takes it for a window
const CRATE = ['wwwwwwwwwwww', 'w..w....w..w', 'w...w..w...w', 'w....ww....w', 'wwwwwwwwwwww', 'w....ww....w', 'w...w..w...w', 'w..w....w..w', 'wwwwwwwwwwww'];
export const gate = (ramp, sign) => mk((d) => { if (!d.side) return void d.fill(() => ['gun', 2]); d.fill((x, y) => { const v = y % 24, g = dice(x >> 2, y, 3); return [ramp, v === 0 ? 4 : v === 23 ? 0 : v === 1 ? 3 : g < 0.12 ? 1 : g > 0.92 ? 3 : 2]; }); d.vl(0, 0, d.h, ramp, 4); d.vl(d.w - 1, 0, d.h, ramp, 0); for (let y = 3; y < d.h; y += 24) for (const x of [2, d.w - 4]) d.bolt(x, y, 'chr'); if (sign && d.w > 14) d.art((d.w - 12) >> 1, 33, CRATE, { w: ['pnt', 4] }); d.fill((x, y) => (y > d.h - 9 ? ((x + y) % 8 < 4 ? ['blk', 1] : ['sig', y === d.h - 8 ? 4 : 3]) : null)); });
// cabin glass in a deep frame, lamps lit behind the lower edge
export const panes = (frame = 'slt') => mk((d) => { d.fill((x, y) => { const m = d.w >> 1, e = x < 3 || y < 3 || x > d.w - 4 || y > d.h - 4 || (d.w > 22 && (x === m || x === m - 1)); if (e || !d.side) return [frame, x === 0 || y === 0 ? 4 : x === d.w - 1 || y === d.h - 1 ? 0 : 2]; const q = (x + y) % 13; return y > d.h - 7 ? ['lampO', y === d.h - 6 ? 2 : 1] : ['gls', q < 3 ? 4 : q === 3 ? 3 : y < 5 ? 1 : 2]; }); });
