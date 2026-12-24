// Materials of the close-up rocket (concept 6). Every texel is placed by a rule a hand would follow: light from the top left, seams, folds, bolts, wear at the
// corners that get knocked. No random numbers: equal parts get equal pictures, so they share one place in the texture.
import * as P from '../../tools/pix/pix.mjs';
import { hex } from '../../tools/da/kit.mjs';
import { X, cyl, cone, onto, pack } from './c5_kit.mjs';
import { bar, range, base, DECK } from './lib.mjs';

export { X, cyl, cone, onto, pack, bar, range, base, DECK };
const { addRamp, RAMPS } = P;
addRamp('blk', ['#08090a', '#111214', '#1a1b1e', '#27292d', '#3b3e43']);
addRamp('pnt', ['#6a6d6e', '#a2a5a3', '#cbccc7', '#e3e2da', '#f8f6ec']);
addRamp('chr', ['#2a333e', '#5d6c7c', '#9dafbd', '#dbe6ee', '#ffffff']);
addRamp('brs', ['#3d2a0c', '#74521a', '#b3842c', '#deb24b', '#fae49a']);
addRamp('brk', ['#24140f', '#46291e', '#69402d', '#8b5a3d', '#b38059']);
addRamp('chrd', ['#0d0b0a', '#1b1614', '#2b2320', '#40362f', '#5c5046']);
addRamp('foam', ['#74380f', '#a65a1b', '#cc8233', '#e4a656', '#f6cd8e']);
addRamp('gun', ['#15181c', '#2a2f36', '#414952', '#5c6671', '#87929d']);
addRamp('alu', ['#4f565c', '#798188', '#9ea6ab', '#bfc6c9', '#e6ebec']);
addRamp('ht1', ['#3a0d06', '#5e1508', '#86200a', '#a83010', '#c4461a']);
addRamp('ht2', ['#a02a08', '#d64a0c', '#f77c1e', '#ffab42', '#ffd98a']);
export const cl = (k) => Math.max(0, Math.min(4, k));

// ------------------------------------------------------------------ a small canvas per face
class D {
  constructor(c) { this.c = c; this.w = c.w; this.h = c.h; this.b = new Array(c.w * c.h).fill(null); this.side = c.face !== 'up' && c.face !== 'down'; }
  p(x, y, r, k, a = 255) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; this.b[y * this.w + x] = r === null ? null : [r, cl(k), a]; }
  at(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.b[y * this.w + x]; }
  r(x, y, w, h, r, k) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.p(i, j, r, k); }
  fill(fn) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const q = fn(x, y); if (q) this.p(x, y, ...q); } }
  // shifts the shade of what is already there
  t(x, y, w, h, dk) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const q = this.at(i, j); if (q) this.p(i, j, q[0], q[1] + dk, q[2]); } }
  hl(x, y, w, r, k) { this.r(x, y, w, 1, r, k); } vl(x, y, h, r, k) { this.r(x, y, 1, h, r, k); }
  // raised (up) or sunk box: one lit edge, one dark edge
  relief(x, y, w, h, r, k, up = true) { this.r(x, y, w, h, r, k); const [a, b] = up ? [k + 1.4, k - 1.4] : [k - 1.4, k + 1.4]; const A = Math.round(a), B = Math.round(b); this.hl(x, y, w, r, A); this.vl(x, y, h, r, A); this.hl(x, y + h - 1, w, r, B); this.vl(x + w - 1, y, h, r, B); }
  bolt(x, y, r = 'stl') { this.p(x, y, r, 4); this.p(x + 1, y, r, 3); this.p(x, y + 1, r, 3); this.p(x + 1, y + 1, r, 1); }
  art(x, y, rows, key) { rows.forEach((l, j) => [...l].forEach((ch, i) => { const q = key[ch]; if (q !== undefined) q === null ? this.p(x + i, y + j, null) : this.p(x + i, y + j, ...q); })); }
  flush() { this.b.forEach((q, i) => { const x = i % this.w, y = Math.floor(i / this.w); if (!q) this.c.put(x, y, [0, 0, 0], 0); else this.c.put(x, y, hex(RAMPS[q[0]][q[1]]), q[2]); }); }
}
export const mk = (fn) => ({ paint(c) { const d = new D(c); fn(d, c); d.flush(); } });
// for long parts: u runs along the length, v across it, whichever way the face lies
const turn = (d) => { const v = d.h >= d.w; return { L: v ? d.h : d.w, n: v ? d.w : d.h, v, p: (a, b, r, k, al) => (v ? d.p(b, a, r, k, al) : d.p(a, b, r, k, al)), r(a, b, l, m, r, k) { for (let i = 0; i < l; i++) for (let j = 0; j < m; j++) this.p(a + i, b + j, r, k); } }; };

// ------------------------------------------------------------------ steelwork
// rolled beam: two lit flanges, a sunk web with long lightening holes, a bolted splice every `s`
export const beam = (ramp, o = {}) => mk((d) => {
  const t = turn(d), { L, n } = t, s = o.s || 32;
  if (n < 5 || L < n * 1.4) { t.r(0, 0, L, n, ramp, 2); t.r(0, 0, L, 1, ramp, 4); t.r(0, n - 1, L, 1, ramp, 1); if (L < n * 1.4 && n > 7) { d.relief(2, 2, d.w - 4, d.h - 4, ramp, 2, false); d.bolt(Math.floor(d.w / 2) - 1, Math.floor(d.h / 2) - 1); } else for (let u = s - 1; u < L - 2; u += s) { t.r(u, 0, 1, n, ramp, 1); t.r(u + 1, 0, 1, n, ramp, 4); } return; }
  const f = n >= 12 ? 3 : n >= 8 ? 2 : 1, m = n - 2 * f; t.r(0, 0, L, f, ramp, 3); t.r(0, 0, L, 1, ramp, 4); t.r(0, n - f, L, f, ramp, 2); t.r(0, n - 1, L, 1, ramp, 1); if (ramp === 'sig' || ramp === 'pnt') for (let i = 0, u = 9 + ((n * 7 + L) % 17); u < L - 9; i++, u += 37 + ((i * 23 + n) % 41)) { const z = 3 + ((i * 5 + n) % 4), b = i % 2 ? n - 1 : 0, s2 = i % 2 ? -1 : 1; for (let j = 0; j < z; j++) t.p(u + j, b, 'alu', ramp === 'sig' ? 4 : 2); for (let j = 1; j < z - 1; j++) t.p(u + j, b + s2, ramp === 'sig' ? 'alu' : 'brk', 2); } t.r(0, f, L, m, ramp, 2); t.r(0, f, L, 1, ramp, 0); t.r(0, f + m - 1, L, 1, ramp, 3);
  const q = Math.max(1, Math.round((L - 4) / s)), step = L / q, hw = m >= 8 ? m - 6 : m >= 5 ? m - 3 : Math.max(1, m - 2);
  for (let i = 0; i < q; i++) { const a = Math.round(i * step), e = Math.round((i + 1) * step), mid = Math.round((a + e) / 2), hl = Math.min(12, Math.round((e - a) * 0.36)), b0 = f + Math.floor((m - hw) / 2);
    // lightening slot: straight edges, shade under its top edge, light on its lower one
    if (!o.solid && (q < 3 || i % 2 === 0)) { const x0 = (mid - hl / 2) | 0; t.r(x0, b0, hl, hw, 'gun', 2); t.r(x0, b0, hl, 1, 'gun', 0); if (hw > 2) t.r(x0, b0, 1, hw, 'gun', 1); t.r(x0, b0 + hw, hl, 1, ramp, 4); }
    // splice plate with four bolts across the joint
    const w = Math.min(4, Math.floor(step / 5)); if (i || o.ends) { t.r(a - w, 0, 2 * w, n, ramp, 3); t.r(a - w, 0, 1, n, ramp, 4); t.r(a + w - 1, 0, 1, n, ramp, 1); t.r(a, 0, 1, n, ramp, 1); if (n > 7) for (const u of [a - w + 1, a + 2]) for (const v of [1, n - 3]) { t.p(u, v, ramp, 4); t.p(u, v + 1, ramp, 1); } }
  }
});
// painted steel plate: a folded edge, a groove, a bolt in each corner; wide plates are cut into bays, `f` names what each bay carries
const FEAT = {
  v(d, x, y, w, h, r) { const n = Math.min(6, Math.floor((h - 2) / 3)), y0 = y + Math.floor((h - n * 3) / 2); for (let i = 0; i < n; i++) { d.hl(x + 1, y0 + i * 3, w - 2, r, 4); d.hl(x + 1, y0 + i * 3 + 1, w - 2, 'blk', 1); d.hl(x + 1, y0 + i * 3 + 2, w - 2, r, 1); } },
  h(d, x, y, w, h, r) { const W = Math.min(w, 13), H = Math.min(h, 15), X0 = x + Math.floor((w - W) / 2), Y0 = y + Math.floor((h - H) / 2); d.r(X0, Y0, W, H, r, 1); d.relief(X0 + 1, Y0 + 1, W - 2, H - 2, r, 3); d.r(X0, Y0 + 2, 1, 3, 'stl', 3); d.r(X0, Y0 + H - 5, 1, 3, 'stl', 3); if (W > 7) { d.r(X0 + W - 5, Y0 + (H >> 1) - 1, 2, 4, 'gun', 1); d.p(X0 + W - 5, Y0 + (H >> 1) - 1, 'stl', 4); } },
  x(d, x, y, w, h, r) { for (let i = 0; i < w; i++) { const j = Math.round((i * (h - 1)) / (w - 1)); d.p(x + i, y + j, r, 4); d.p(x + i, y + j + 1, r, 1); d.p(x + w - 1 - i, y + j, r, 4); d.p(x + w - 1 - i, y + j + 1, r, 1); } },
  g(d, x, y, w, h) { const X0 = x + (w >> 1) - 4, Y0 = y + (h >> 1) - 4; d.art(X0, Y0, ['.kkkkkk.', 'kwwwwwwk', 'kwwwwrwk', 'kwwwrwwk', 'kwwkwwgk', 'kwgwwggk', 'kwwwwwwk', '.kkkkkk.'], { k: ['gun', 1], w: ['pnt', 4], r: ['sig', 2], g: ['oxy', 3] }); },
  b(d, x, y, w, h, r) { for (let i = 3; i < h - 2; i += 6) { d.hl(x, y + i, w, r, 4); d.hl(x, y + i + 1, w, r, 1); } },
  z(d, x, y, w, h) { d.r(x, y, w, h, 'blk', 2); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if ((i + j) % 8 < 4) d.p(x + i, y + j, 'sig', (i + j) % 8 === 0 ? 4 : j > h - 3 ? 2 : 3); },
  n() {} };
export const plate = (ramp, o = {}) => mk((d) => {
  const f = o.f || 'n', k = o.k ?? 2; if (Math.min(d.w, d.h) < 5) { const t = turn(d); t.r(0, 0, t.L, t.n, ramp, k); t.r(0, 0, t.L, 1, ramp, k + 2); if (t.n > 2) t.r(0, t.n - 1, t.L, 1, ramp, k - 1); for (let u = 7; u < t.L - 4; u += 16) { t.p(u, t.n >> 1, 'stl', 4); t.p(u + 1, t.n >> 1, ramp, 0); } return; }
  const S = o.s || 32, qx = Math.max(1, Math.round(d.w / S)), qy = Math.max(1, Math.round(d.h / S)); let i = 0;
  for (let b = 0; b < qy; b++) for (let a = 0; a < qx; a++) { const x0 = Math.round((a * d.w) / qx), x1 = Math.round(((a + 1) * d.w) / qx), y0 = Math.round((b * d.h) / qy), y1 = Math.round(((b + 1) * d.h) / qy), w = x1 - x0, h = y1 - y0; d.r(x0, y0, w, h, ramp, k); d.r(x0, y0 + Math.floor(h * 0.72), w, h - Math.floor(h * 0.72), ramp, k - (k > 1 ? 0.0 : 0));
    d.hl(x0, y0, w, ramp, k + 2); d.vl(x0, y0, h, ramp, k + 1); d.hl(x0, y1 - 1, w, ramp, k - 2); d.vl(x1 - 1, y0, h, ramp, k - 1);
    if (Math.min(w, h) >= 11) { d.hl(x0 + 2, y0 + 2, w - 4, ramp, k - 1); d.vl(x0 + 2, y0 + 2, h - 4, ramp, k - 1); d.hl(x0 + 2, y1 - 3, w - 4, ramp, k + 1); d.vl(x1 - 3, y0 + 2, h - 4, ramp, k + 1); if (Math.min(w, h) >= 16) for (const [bx, by] of [[x0 + 4, y0 + 4], [x1 - 6, y0 + 4], [x0 + 4, y1 - 6], [x1 - 6, y1 - 6]]) d.bolt(bx, by, o.bolt); const c = Math.min(w, h) >= 16 ? 7 : 4; FEAT[f[i % f.length]](d, x0 + c, y0 + Math.min(c, 5), w - 2 * c, h - 2 * Math.min(c, 5), ramp); }
    else if (w >= 5 && h >= 5) for (let bx = x0 + 3; bx < x1 - 4; bx += 12) d.bolt(bx, y0 + (h >> 1) - 1, o.bolt);
    // paint knocked off the outer corner, always the lower right and the upper left
    if ((o.worn ?? ramp === 'sig') && Math.min(w, h) >= 7) { for (let x = x0 + 3; x < x1 - 4; x++) { const q = (x * 7 + w * 3 + h) % 31; if (q < 5 || q === 19) { d.p(x, y0, 'alu', 4); if (q > 0 && q < 4) { d.p(x, y0 + 1, 'alu', 3); d.t(x, y0 + 2, 1, 1, -1); } } } for (let y = y0 + 4; y < y1 - 2; y++) { const q = (y * 5 + h * 3 + w) % 29; if (q < 3) d.p(x1 - 1, y, 'alu', 2); if (q === 1) d.p(x1 - 2, y, 'alu', 3); } }
    if ((o.worn ?? ramp === 'sig') && Math.min(w, h) >= 9) { d.art(x1 - 5, y1 - 4, ['....s', '...ss', '..sSs', '.ssSS'], { s: ['stl', 3], S: ['stl', 2] }); d.art(x0, y0, ['Sss.', 'ss..', 's...'], { s: ['stl', 3], S: ['stl', 4] }); } i++; }
});
// black rubber and black armour stay black on every face: a woven grain, two shades that never leave black
export const black = mk((d) => { d.fill((x, y) => ['blk', ((x >> 1) + (y >> 1)) % 2 ? 2 : 1]); if (Math.min(d.w, d.h) > 5) { d.hl(0, 0, d.w, 'blk', 4); d.vl(0, 0, d.h, 'blk', 3); d.hl(0, d.h - 1, d.w, 'blk', 0); d.vl(d.w - 1, 0, d.h, 'blk', 0); } });
// black armour: chamfered blocks bolted side by side
export const armour = mk((d) => { const S = 16, qx = Math.max(1, Math.round(d.w / S)), qy = Math.max(1, Math.round(d.h / S)); for (let b = 0; b < qy; b++) for (let a = 0; a < qx; a++) { const x0 = Math.round((a * d.w) / qx), x1 = Math.round(((a + 1) * d.w) / qx), y0 = Math.round((b * d.h) / qy), y1 = Math.round(((b + 1) * d.h) / qy), w = x1 - x0, h = y1 - y0; d.r(x0, y0, w, h, 'blk', 2); d.hl(x0, y0, w, 'blk', 4); d.vl(x0, y0, h, 'blk', 3); d.hl(x0, y1 - 1, w, 'blk', 0); d.vl(x1 - 1, y0, h, 'blk', 0); if (w > 9 && h > 9) { d.relief(x0 + 4, y0 + 4, w - 8, h - 8, 'blk', 2, false); d.p(x0 + 2, y0 + 2, 'gun', 3); d.p(x1 - 3, y0 + 2, 'gun', 3); d.p(x0 + 2, y1 - 3, 'gun', 3); d.p(x1 - 3, y1 - 3, 'gun', 3); } } });
// polished rod: one hard dark reflection beside a white one
export const chrome = mk((d) => { const t = turn(d), Q = [3, 4, 4, 2, 1, 2, 3, 2]; for (let v = 0; v < t.n; v++) { const k = Q[Math.min(7, Math.floor((v * 8) / t.n))]; t.r(0, v, t.L, 1, 'chr', k); } });
// round tube: light on the upper third, a flange with bolts every `s`
export const tube = (ramp, o = {}) => mk((d) => { if (!d.side && d.w === d.h) { d.relief(0, 0, d.w, d.h, 'gun', 2); return; } const t = turn(d), s = o.s || 24; for (let v = 0; v < t.n; v++) { const q = v / Math.max(1, t.n - 1); t.r(0, v, t.L, 1, ramp, q < 0.12 ? 3 : q < 0.36 ? 4 : q < 0.6 ? 2 : q < 0.85 ? 1 : 0); } if (o.plain) return; for (let u = Math.floor(s / 2); u < t.L - 3; u += s) { t.r(u - 1, 0, 4, t.n, 'gun', 2); t.r(u - 1, 0, 1, t.n, 'gun', 4); t.r(u + 1, 0, 1, t.n, 'gun', 0); if (t.n > 4) for (let v = 1; v < t.n; v += 3) t.p(u + 2, v, 'stl', 4); } });
// ribbed hose: rings that bend
export const hose = (ramp) => mk((d) => { const t = turn(d); for (let u = 0; u < t.L; u++) for (let v = 0; v < t.n; v++) { const q = v / Math.max(1, t.n - 1), k = q < 0.2 ? 3 : q < 0.5 ? 4 : q < 0.8 ? 2 : 1; t.p(u, v, ramp, u % 4 === 3 ? k - 3 : u % 4 === 0 ? k : k - 1); } });
// raised lozenges, two ways round
export const chequer = (ramp = 'gun') => mk((d) => { d.fill((x, y) => { const a = x % 8, b = y % 8, q = a < 4 === b < 4, i = a % 4, j = b % 4; return q ? (j === i ? [ramp, 4] : j === i + 1 ? [ramp, 1] : [ramp, 2]) : j === 3 - i ? [ramp, 4] : j === 4 - i ? [ramp, 1] : [ramp, 2]; }); if (d.side) { d.fill(() => [ramp, 2]); d.hl(0, 0, d.w, ramp, 4); d.hl(0, d.h - 1, d.w, ramp, 0); } });
// open grating: one sees through it
export const grating = mk((d) => { if (d.side) { d.fill((x, y) => ['gun', y === 0 ? 4 : y === d.h - 1 ? 1 : 2]); return; } d.fill((x, y) => (x < 2 || y < 2 || x > d.w - 3 || y > d.h - 3 ? ['gun', x === 0 || y === 0 ? 4 : 2] : y % 4 === 1 ? ['gun', 4] : y % 4 === 2 ? ['gun', 2] : x % 16 < 2 ? ['gun', x % 16 ? 1 : 3] : null)); });
export const railing = mk((d) => d.fill((x, y) => (!d.side ? null : y < 2 ? ['sig', y ? 2 : 4] : x % 16 < 2 ? ['sig', x % 16 ? 1 : 3] : y === (d.h >> 1) || y === (d.h >> 1) + 1 ? ['gun', y === (d.h >> 1) ? 4 : 2] : y > d.h - 4 ? ['sig', y === d.h - 3 ? 4 : 2] : null)));
// hazard: broad bars, worn where boots go
export const hazard = mk((d) => { d.fill((x, y) => { const q = (x + y) % 12; return q < 6 ? ['sig', q === 0 ? 4 : 3] : ['blk', q === 6 ? 3 : 2]; }); d.hl(0, d.h - 1, d.w, 'blk', 1); });
// cast concrete: shutter boards, tie holes, a rust run under each
export const conc = mk((d) => { const L = d.side ? 8 : 24; d.fill((x, y) => ['conc', y % L === L - 1 ? 1 : y % L === 0 ? 3 : 2]); if (d.side) for (let x = 7; x < d.w - 3; x += 20) { d.p(x, 3, 'conc', 0); d.p(x + 1, 3, 'conc', 1); d.p(x, 4, 'conc', 1); d.p(x + 1, 4, 'conc', 4); if (d.h > 9) { d.p(x, 6, 'brk', 3); d.p(x, 7, 'brk', 3); } } else { for (let x = 23; x < d.w; x += 24) d.vl(x, 0, d.h, 'conc', 1); d.hl(0, 0, d.w, 'conc', 4); d.vl(0, 0, d.h, 'conc', 4); } });
// flat steel with a milled finish, for pins and brackets
export const steel = (ramp = 'stl') => mk((d) => { const t = turn(d); t.r(0, 0, t.L, t.n, ramp, 2); t.r(0, 0, t.L, 1, ramp, 4); if (t.n > 2) t.r(0, t.n - 1, t.L, 1, ramp, 1); if (t.n > 4) t.r(0, 1 + Math.floor(t.n / 4), t.L, 1, ramp, 3); if (t.n > 5 && t.L > 5) { t.r(0, 0, 1, t.n, ramp, 3); t.r(t.L - 1, 0, 1, t.n, ramp, 1); } if (t.n > 6 && t.L < 20) d.bolt((d.w >> 1) - 1, (d.h >> 1) - 1, 'chr'); });
// lamps and little screens
export const lamp = (r) => mk((d) => { d.fill((x, y) => [r, x === 0 || y === 0 || x === d.w - 1 || y === d.h - 1 ? 1 : 3]); if (d.w > 5 && d.h > 5) d.r(2, 2, d.w - 4, d.h - 4, r, 4); if (d.w > 9 && d.h > 6) { for (let x = 4; x < d.w - 3; x += 5) d.vl(x, 0, d.h, 'gun', 2); if (d.h > 11) for (let y = 4; y < d.h - 3; y += 6) d.hl(0, y, d.w, 'gun', 3); } });
export const glassy = (o = {}) => mk((d) => { d.fill((x, y) => { const q = (x + y) % 22; return ['gls', q < 5 ? 3 : q === 6 ? 3 : y > d.h * 0.6 ? 1 : 2]; }); for (const [a, b, w, h] of [[0, 0, d.w, 2], [0, d.h - 2, d.w, 2], [0, 0, 2, d.h], [d.w - 2, 0, 2, d.h]]) d.r(a, b, w, h, o.frame || 'gun', 2); d.hl(0, 0, d.w, o.frame || 'gun', 4); });
export { D };
export const pick = (o) => ({ paint(c) { (o[c.face] || o[c.face === 'up' || c.face === 'down' ? 'flat' : 'side'] || o.all).paint(c); } });
// box tilted in the frame of a leg, an arm or a prop: same numbers as b.box, with a pivot and an angle
export const tilt = (origin, rotation) => ({ origin, rotation });
addRamp('lampW2', ['#c98a3a', '#ffd58a', '#ffe9bf', '#fff4de', '#fffdf6']);

addRamp('til', ['#1a1c21', '#2b2e36', '#3e424d', '#555b68', '#747b8a']);
// which of the sides of a round body a face is, 0 at the front, turning towards +x
export const sideOf = (c, S) => { const n = +(c.name.split('#')[1] || 1) - 1; return c.face === 'north' ? n + S / 2 : n; };
export const mkc = (fn) => ({ paint(c) { const d = new D(c); fn(d, c); d.flush(); } });
// both sides of the plates of a cone are seen: from outside and from below
export const inside = (b, re) => { for (const e of b.elements) if (re.test(e.name)) e._hide.delete('north'); };
