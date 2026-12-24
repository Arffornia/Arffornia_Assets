// Calm skins of the slim rockets: one tone per side, a weld line where a real tank has one, and nothing else on the large surfaces.
import * as P from '../../tools/pix/pix.mjs';
import { mk, mkc, sideOf, cl } from './c6_kit.mjs';
P.addRamp('sst', ['#6d7780', '#9aa4ad', '#c0c9d0', '#d9e0e5', '#f8fbfd']);
P.addRamp('crb', ['#101215', '#191c20', '#23272d', '#2f343b', '#48505a']);
P.addRamp('crm', ['#8f8a7c', '#bdb8a8', '#dcd8ca', '#ebe8dd', '#faf8f1']);

const wrap = (h, s) => ((h % s) + s) % s, up = (c, y) => Math.round(c.y1 - y);
// painted tank: `s` is the height of one barrel
export const paint = (ramp, o = {}) => mkc((d, c) => {
  const S = o.s || 48, k = o.k ?? 3, i = sideOf(c, 12);
  if (!d.side) return void d.fill(() => [ramp, k - 1]);
  d.fill((x, y) => { const h = up(c, y), v = wrap(h, S), row = Math.floor(h / S), n = ((x >> 1) * 7 + (h >> 2) * 13 + i * 5 + row * 3) % 53; return v === 0 ? [ramp, k - 2] : v === S - 1 ? [ramp, k + 1] : [ramp, n === 11 || n === 30 ? k - 1 : k]; });
});
// bare rolled steel: short rings, each a hair lighter or darker than the next, brushed upright
export const steelSkin = (o = {}) => mkc((d, c) => {
  const S = o.s || 24, i = sideOf(c, 12); if (!d.side) return void d.fill(() => ['sst', 2]);
  d.fill((x, y) => { const h = up(c, y), v = wrap(h, S), row = Math.floor(h / S), tone = [2, 3, 2, 3, 3][(((row * 3 + ((i * 5) % 4 === 0 ? 1 : 0)) % 5) + 5) % 5], q = (x * 5 + i * 3 + row) % 11; if (v === 0) return ['sst', 1]; if (v === S - 1) return ['sst', 4]; return ['sst', cl(q === 2 && v > 4 && v < S - 5 ? tone + 1 : q === 7 && v > 8 ? tone - 1 : tone)]; });
});
// heat shield: small dark tiles, almost one tone
export const shield = mk((d) => d.fill((x, y) => { const r = Math.floor(y / 6), u = (x + (r % 2) * 3) % 6, n = (Math.floor((x + (r % 2) * 3) / 6) * 13 + r * 7) % 23; return ['crb', y % 6 === 5 || u === 5 ? 0 : n === 4 ? 4 : n === 9 ? 3 : 2]; }));
// vented ring between two stages: upright slots
export const slots = (ramp) => mk((d) => d.fill((x, y) => { if (!d.side) return [ramp, 1]; if (y < 3 || y > d.h - 4) return [ramp, y === 0 ? 4 : 2]; const u = x % 6; return u < 3 ? ['blk', u === 0 ? 0 : 1] : [ramp, u === 3 ? 4 : 2]; }));
// ribbed skirt, stringers side by side
export const ribs = (ramp, k = 2) => mk((d) => d.fill((x, y) => { if (!d.side) return [ramp, k]; if (y === 0) return [ramp, k + 1]; if (y === d.h - 1) return [ramp, k - 2]; const u = x % 5; return [ramp, u === 0 ? k + 1 : u === 4 ? k - 1 : k]; }));
export const flat = (ramp, k = 2) => mk((d) => { d.fill(() => [ramp, k]); if (d.side) { d.hl(0, 0, d.w, ramp, k + 1); if (d.h > 3) d.hl(0, d.h - 1, d.w, ramp, k - 1); } });
export const gridSkin = (ramp) => mk((d) => { if (Math.min(d.w, d.h) < 6) return void d.fill((x, y) => [ramp, (d.w > d.h ? x : y) % 5 === 0 ? 4 : 2]); d.fill((x, y) => { if (x < 2 || y < 2 || x > d.w - 3 || y > d.h - 3) return [ramp, x === 0 || y === 0 ? 4 : 2]; const u = (x - 2) % 5, v = (y - 2) % 5; return u === 4 || v === 4 ? [ramp, v === 4 ? 4 : 3] : null; }); });
// black and white quarters of the first big rockets; `q` sides of twelve share a colour
export const quarters = (ramp, q = 3, turn = 0) => mkc((d, c) => { const i = sideOf(c, 12), dark = Math.floor((i + turn) / q) % 2 === 0; if (!d.side) return void d.fill(() => ['crb', 1]); d.fill((x, y) => { const v = wrap(up(c, y), 48); return dark ? ['crb', v === 0 ? 1 : 2] : [ramp, v === 0 ? 1 : v === 47 ? 4 : 3]; }); });
// steel in front, tiles on the flanks and the back
export const bySide = (front, back, from = 3) => ({ paint(c) { const i = sideOf(c, 12); (i >= from && i <= 12 - from ? back : front).paint(c); } });
// grime of the flights: thin grey washes, darkest low down
export const grime = (hang) => mk((d) => d.fill((x, y) => { if (!d.side) return null; const n = x >> 1, l = d.h * (0.35 + 0.6 * (((n * 7) % 13) / 13)), h = d.h - y; if (h > l || (hang && n % 5 > 1)) return null; const q = h / l; return ['sut', hang ? 4 : q < 0.3 ? 2 : q < 0.65 ? 3 : 4]; }));
