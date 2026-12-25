// Materials and helpers of the ground modules. One texel = 1 px = 1/16 block. Every mark has a cause: joint, rivet, chip, drip, grime.
import { cyl, cone as cone5 } from './c5_kit.mjs';
import { bar, hsh, range } from './lib.mjs';
export { cyl, bar, hsh, range };
// inside: also draw the inner face, for a shade seen from below
// the leaning plates are rectangles: what sticks out past the neighbours towards the narrow end is cut away
const taper = (m, r0, r1) => ({ open: true, paint(c) { const top = r1 / Math.max(r0, r1), foot = r0 / Math.max(r0, r1); m.paint({ ...c, put: (x, y, q, a) => { const k = top + ((foot - top) * (y + 0.5)) / c.h, out = (c.face === 'south' || c.face === 'north') && Math.abs(x + 0.5 - c.w / 2) > (k * c.w) / 2 + 0.35; c.put(x, y, q, out ? 0 : a); } }); } });
export const cone = (b, n, at, y0, y1, r0, r1, m0, o = {}, m = taper(m0, r0, r1)) => cone5(o.inside ? { box: (k, f, t, q, p) => b.box(k, f, t, q, { ...p, hide: p.hide.filter((h) => h !== 'north') }) } : b, n, at, y0, y1, r0, r1, m, o);

// seven tones each, darkest first, shadows cooler and lights warmer
const PAL = Object.fromEntries(Object.entries({
  iron: '17181d 23252c 31343d 41454f 555a65 6f7581 939aa5', steel: '2b3038 434a54 5f6872 7d8791 9ca6ae bcc5ca dfe5e6', cream: '5f5a54 877f75 aca497 cac3b5 dfdacd efece2 fbfaf4',
  orange: '4f1d0c 7c2f0e a84410 cf5c15 ea7a22 f79c40 ffc878', teal: '08272c 0d3d42 13595c 1b7a78 2a9c93 56bfae a0e3d0', copper: '33130c 58220f 823817 a85427 c97643 e59f6d f8cfa4', brass: '3a2609 5e400f 866018 ad8326 cfa63e e9c968 f9e9a8',
  stone: '3d3f44 505358 63666b 75787c 878a8c 9a9c9b b1b2ae', sand: '514b45 6a635b 827a70 988f83 aca395 bfb7a7 d5cebf', wood: '2e1c10 4a2f1a 694526 875d35 a47648 bf9260 d9b384', rubber: '0c0c0f 16161a 212127 2e2e36 3e3e48 53535f 6d6d7a',
  canvas: '4b4335 6a604d 8a7e67 a69a80 bfb398 d4caaf e8e0c9', rust: '35170d 54240f 733513 90491c a9602b be7c42 d49d64', glass: '0d1b22 14303a 1f4a55 2f6a74 4f929a 84bfc2 c9ebea', blood: '3a0c0a 5e1410 8a2017 b43322 d5513a ea7f64 f8b7a0',
  brk: '33170f 512318 71362a 8c4838 a35b48 bd7a62 dba88d', verdi: '12302c 1d4a43 2f6a5d 4a8a78 6ba896 94c7b3 c6e4d5', pine: '0b1f1c 12302b 1b463d 285c50 3b7565 5d9482 93bfad', ice: '4f7f9a 78a8bd 9cc7d6 bcdfe8 d8eff3 ecf8f9 ffffff', bglass: '17321f 24502f 367345 519860 7bbd84 aedbb0 e0f4dc',
  moss: '1f2b16 2f4020 41562c 566f3a 6e894b 8aa463 a9bf83', warm: 'b4470d ee7d1c ffa93c ffc766 ffe09a fff0c8 fffaf0', cyan: '0c6d68 128a80 19a89b 4fe0cb 8af3e2 b2fff0 f4fffd', red: '6a0d08 8f150c b01c10 f03a22 ff6a4c ff9a80 ffe0d6',
}).map(([k, v]) => [k, v.split(' ').map((h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)))]));

class Skin {
  constructor(c) { this.c = c; this.w = c.w; this.h = c.h; this.d = new Array(c.w * c.h).fill(null); this.tall = c.h > c.w; this.side = c.face !== 'up' && c.face !== 'down'; }
  px(x, y, r, k = 3) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = r ? [r, k] : null; return this; }
  fill(r, k = 3) { return this.rect(0, 0, this.w, this.h, r, k); }
  rect(x, y, w, h, r, k = 3) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.px(i, j, r, k); return this; }
  sh(x, y, k) { const q = x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[y * this.w + x]; if (q) this.d[y * this.w + x] = [q[0], q[1] + k]; return this; }
  shr(x, y, w, h, k) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.sh(i, j, k); return this; }
  // a raised plate: lit above and left, shaded below and right. k < 0 sinks it
  lift(x, y, w, h, k = 1) { return this.shr(x, y, w, 1, k).shr(x, y + 1, 1, h - 2, k * 0.6).shr(x, y + h - 1, w, 1, -k * 1.2).shr(x + w - 1, y + 1, 1, h - 2, -k * 0.8); }
  bolt(x, y, k = 1.6) { return this.sh(x, y, k).sh(x, y + 1, -k); }
  art(x, y, rows, map) { rows.forEach((l, j) => [...l].forEach((ch, i) => { const m = map[ch]; if (m) this.px(x + i, y + j, ...m); })); return this; }
  r(k) { return hsh(k, this.c.face.length * 7 + (this.c.face.charCodeAt(0) & 15), this.c.seed * 13 + 5); }
  out() { this.d.forEach((q, i) => { const x = i % this.w, y = (i / this.w) | 0; if (!q) return this.c.put(x, y, [0, 0, 0], 0); this.c.put(x, y, PAL[q[0]][Math.max(0, Math.min(6, Math.round(q[1])))]); }); }
}
export const skin = (fn, o = {}) => ({ ...o, paint(c) { const s = new Skin(c); fn(s, c); s.out(); } });

// ---------------------------------------------------------------- materials
// painted sheet: plates of unequal length with their own tone, a seam, rivets at the plate ends, chips on corners, a drip under a rivet, grime at the foot
export const paint = (ramp, { mean = 14, k = 4, chip = 'iron', grime = true, rivet = true, wear = 1, deco } = {}) => skin((s, c) => {
  s.fill(ramp, k + (c.face === 'up' ? 0.6 : c.face === 'down' ? -1.6 : 0)); const { w, h } = s;
  if (Math.min(w, h) >= 3) {
    const L = s.tall ? h : w, T = s.tall ? w : h, set = (a, b, d) => (s.tall ? s.sh(b, a, d) : s.sh(a, b, d));
    for (let a = 0, n = 0; a < L; n++) { let len = Math.round(mean * (0.7 + s.r(n) * 0.7)); if (L - a - len < 5) len = L - a; const tone = [-0.7, 0, 0, 0.6][Math.floor(s.r(n + 20) * 4)];
      for (let i = a; i < a + len; i++) for (let b = 0; b < T; b++) set(i, b, tone + (a && i === a ? 0.8 : i === a + len - 1 && a + len < L ? -1.8 : 0));
      if (rivet && T >= 5 && len > 5) for (const b of T > 7 ? [1, T - 3] : [(T >> 1) - 1]) for (const i of [a + 2, a + len - 3]) s.tall ? s.bolt(b, i) : s.bolt(i, b);
      a += len; }
  }
  if (w > 2 && h > 1) s.lift(0, 0, w, h, 1);
  if (w > 4 && h > 4) for (const [q, x, y, dx, dy] of [[31, 0, 0, 1, 1], [32, w - 1, 0, -1, 1], [33, 0, h - 1, 1, -1], [34, w - 1, h - 1, -1, -1]]) if (s.r(q) < 0.55) { s.px(x, y, chip, 4).px(x + dx, y, chip, 3); if (s.r(q + 5) < 0.6) s.px(x, y + dy, chip, 3).px(x + 2 * dx, y, 'rust', 3); }
  // the paint fades at the top, and it is gone in runs along the edges that hands and hooks touch: bare brushed steel, a dark line of primer under it
  if (wear && s.side && h > 9) s.shr(1, 1, w - 2, Math.max(2, Math.round(h * 0.16)), 0.45).shr(1, h - 1 - Math.max(2, Math.round(h * 0.2)), w - 2, Math.max(2, Math.round(h * 0.2)), -0.45);
  if (wear && Math.min(w, h) >= 5) { const bare = (x, y, lit) => s.px(x, y, 'steel', lit), run = (L, at) => { for (let a = 1; a < L - 2;) { const n = 3 + Math.floor(hsh(a, L, c.seed + 3) * 4); if (hsh(a, L, c.seed + 8) < 0.2 * wear) for (let i = a; i < Math.min(L - 1, a + n); i++) at(i, i > a && i < a + n - 1 && hsh(i, a, c.seed) < 0.5); a += n + 2; } };
    run(w, (x, deep) => { bare(x, 0, 5.4); if (deep) { bare(x, 1, 4.2); s.sh(x, 2, -1.6); } else s.sh(x, 1, -1.4); }); if (s.side) { run(h, (y, deep) => { bare(w - 1, y, 3.2); if (deep) bare(w - 2, y, 4); else s.sh(w - 2, y, -1); }); if (w > 12) run(h, (y) => { if (y > h * 0.5) bare(0, y, 5); }); }
    if (w > 15 && h > 11) { const x = 4 + Math.floor(s.r(61) * (w - 13)), y = 4 + Math.floor(s.r(62) * (h - 9)), n = 3 + Math.floor(s.r(63) * 3); for (let i = 0; i < n; i++) { s.px(x + i, y - (i >> 1), 'steel', 5); s.sh(x + i, y + 1 - (i >> 1), -1); } } }
  if (s.side && w > 7 && h > 11) { const x = 2 + Math.floor(s.r(41) * (w - 5)), n = 3 + Math.floor(s.r(42) * 4), y = Math.floor(h * 0.35 * s.r(43)) + 2; s.shr(x, y, 1, n, -1).sh(x, y + n, -0.5); }
  if (grime && s.side && c.y0 < 20 && h > 7) for (let x = 0; x < w; x++) s.shr(x, h - 2 - Math.floor(hsh(x >> 1, 5, c.seed) * 3), 1, 6, -0.8);
  deco?.(s, c);
});
// bare or dark metal: flat tone, lit edge, bolts at a step on the long side
export const metal = (ramp = 'iron', k = 3, { step = 6, deco } = {}) => skin((s, c) => {
  s.fill(ramp, k + (c.face === 'up' ? 0.7 : c.face === 'down' ? -1.4 : 0)); const { w, h } = s, L = Math.max(w, h), T = Math.min(w, h);
  if (T > 2) { for (let a = 0, n = 0; a < L; n++) { const len = 5 + Math.floor(s.r(n) * 9), t = (s.r(n + 9) - 0.5) * 1.1; s.tall ? s.shr(0, a, w, len, t) : s.shr(a, 0, len, h, t); a += len; } }
  if (T > 3 && L > 5) for (let a = 0; a < L; a++) for (let b2 = 1; b2 < T - 1; b2++) if (hsh(a >> 2, b2, c.seed + 6) < 0.3) s.tall ? s.sh(b2, a, 0.45) : s.sh(a, b2, 0.45);
  if (T > 1) s.lift(0, 0, w, h, 1); if (step && T > 3) for (let a = 2; a < L - 2; a += step) { const b = T > 8 ? [1, T - 3] : [(T >> 1) - 1]; for (const q of b) s.tall ? s.bolt(q, a) : s.bolt(a, q); }
  deco?.(s, c);
});
// turned round bar or tube: bright line, dark edge, a ring every `ring`
export const tube = (ramp = 'steel', { ring = 0, k = 3 } = {}) => skin((s) => { const v = s.h >= s.w, n = v ? s.w : s.h; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const a = v ? x : y, l = v ? y : x, u = n < 2 ? 0.4 : a / (n - 1); s.px(x, y, ramp, k + (u < 0.2 ? 0.6 : u < 0.5 ? 1.7 : u < 0.8 ? 0 : -1.4) + (ring && l % ring === 0 ? 1.4 : ring && l % ring === 1 ? -1.6 : 0)); } });
// brick, one tone per brick on every face, as on the assembler's chimney
export const brick = (ramp = 'brk', { k = 3.2, joint = ['sand', 1.6] } = {}) => skin((s, c) => { if (!s.side) { s.fill(ramp, k + 0.4); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (y % 4 === 3 || (x + (y >> 2) * 4) % 8 === 7) s.px(x, y, ...joint); return; }
  for (let y = 0; y < s.h; y++) { const wy = Math.round(c.y1 - y), r = Math.floor(wy / 4), v = ((wy % 4) + 4) % 4; for (let x = 0; x < s.w; x++) { const q = x + (r & 1) * 4, i = q >> 3, u = q & 7; if (v === 0 || u === 7) { s.px(x, y, ...joint); continue; } const t = hsh(i, r, c.seed + c.face.length); s.px(x, y, t > 0.94 ? 'iron' : t > 0.88 ? 'sand' : ramp, k + [-1.1, -0.5, 0, 0, 0.6, 1.1][Math.floor(t * 6)] + (v === 3 ? 0.6 : v === 1 ? -0.4 : 0)); } } });
// cut stone or cast concrete
export const stone = (ramp = 'stone', k = 4) => skin((s, c) => { s.fill(ramp, k + (c.face === 'up' ? 0.6 : 0)); const { w, h } = s; if (Math.min(w, h) < 3) return s.shr(0, 0, w, 1, 0.8);
  for (let q = 0; q < (w * h) / 60; q++) { const x = Math.floor(s.r(q) * w), y = Math.floor(s.r(q + 50) * h), n = 2 + Math.floor(s.r(q + 90) * 4); s.shr(x, y, n, 1 + (n > 3 ? 1 : 0), s.r(q + 130) < 0.5 ? -0.6 : 0.5); }
  if (!s.side && Math.min(w, h) > 40) for (let j = 0; j < h; j += 32) for (let i = 0; i < w; i += 32) { s.shr(i, j, 32, 32, (hsh(i, j, 4) - 0.5) * 1.3).shr(i, j, 32, 1, 0.9).shr(i, j, 1, 32, 0.7).shr(i, j + 31, 32, 1, -1.8).shr(i + 31, j, 1, 32, -1.8); }
  s.lift(0, 0, w, h, 1.1); 
  if (w > 9 && s.r(7) < 0.7) { let x = 3 + Math.floor(s.r(8) * (w - 6)); for (let y = 0; y < Math.min(h - 1, 7); y++) { s.sh(x, y, -1.5); if (s.r(60 + y) < 0.5) x += s.r(61 + y) < 0.5 ? 1 : -1; } } });
// sawn beam: long grain down its length, split ends, a knot
export const timber = skin((s, c) => { const v = s.h >= s.w; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const l = v ? y : x, a = v ? x : y, T = v ? s.w : s.h, L = v ? s.h : s.w, g = hsh(a, (l + a * 7) >> 4, c.seed); s.px(x, y, 'wood', 3.7 + (g < 0.3 ? -0.9 : g > 0.75 ? 0.8 : 0) + (a === 0 ? 1.1 : a === T - 1 ? -1.3 : 0) - ((l < 3 || l > L - 4) && a % 2 ? 1.2 : 0)); } });
export const planks = (k = 3.4, across = false) => skin((s, c) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const a = across ? x : y, l = across ? y : x, i = Math.floor(a / 5), v = a % 5, t = hsh(i, 3, c.seed), g = hsh(l >> 2, a, c.seed + 2); s.px(x, y, 'wood', k + (t - 0.5) * 1.6 + (v === 0 ? 0.8 : v === 4 ? -1.8 : g < 0.16 ? -0.8 : 0)); } if (s.w > 6 && s.h > 4) for (const x of [1, s.w - 2]) for (let y = 1; y < s.h; y += 5) (across ? s.px(y, x, 'iron', 4) : s.px(x, y, 'iron', 4)); });
export const tin = (across = false) => skin((s, c) => { const L = 22; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const a = across ? y : x, l = across ? x : y, v = a % 4, t = hsh(a >> 3, Math.floor(l / L), c.seed + 1), e = l % L; let k = [5.4, 4.4, 2.6, 3.6][v] + (t - 0.5) * 0.9; const red = e < 1 + hsh(a >> 1, 3, c.seed) * 5 && t > 0.35; s.px(x, y, red ? 'rust' : 'steel', red ? k - 0.6 : k); if (e === 0) s.sh(x, y, 1); if (e === L - 1) s.sh(x, y, -1.6); if (e === 2 && v === 0 && (a >> 2) % 3 === 0) s.px(x, y, 'iron', 1); } if (s.side && s.h < 4) for (let x = 0; x < s.w; x++) for (let y = 0; y < s.h; y++) s.px(x, y, hsh(x >> 2, 3, c.seed) < 0.16 ? 'rust' : 'steel', 3.4 - y * 1.1 + (x % 4 === 0 ? 1 : 0)); else if (s.side) s.shr(0, s.h - 1, s.w, 1, -1.4); });
// standing seams of old copper, green with brown runs
export const patina = skin((s, c) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const v = x % 8, t = hsh(x >> 3, 2, c.seed), b = hsh(x >> 1, 9, c.seed), old = b > 0.72 && y > s.h * (0.3 + b * 0.4); s.px(x, y, old ? 'copper' : 'verdi', (old ? 2.4 : 3.6) + (t - 0.5) + (v === 0 ? 1.6 : v === 1 ? -1.8 : 0) - (y === s.h - 1 ? 1.4 : 0) + (y % 19 === 0 ? 0.8 : y % 19 === 18 ? -1 : 0)); } });
export const hazard = (a = 'orange', w = 4) => skin((s, c) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const o = ((x + y) % (2 * w)) < w; s.px(x, y, o ? a : 'iron', (o ? 4 : 1.4) + (hsh(x >> 1, y >> 1, c.seed) < 0.1 ? -1 : 0)); } if (s.w > 2 && s.h > 2) s.lift(0, 0, s.w, s.h, 0.8); });
export const grate = skin((s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px(x, y, 'iron', !s.side ? (x % 4 === 0 ? 5 : y % 6 === 0 ? 4 : 0) : y ? 2 : 5); });
export const hole = skin((s) => { s.fill('iron', 0); s.shr(0, 0, s.w, 2, -1); });
export const lit = (ramp = 'warm', { k = 5, edge = 3, deco } = {}) => skin((s, c) => { s.fill(ramp, k); if (s.w > 2 && s.h > 2) { s.rect(0, 0, s.w, 1, ramp, edge).rect(0, s.h - 1, s.w, 1, ramp, edge).rect(0, 0, 1, s.h, ramp, edge).rect(s.w - 1, 0, 1, s.h, ramp, edge); } if (s.w > 9 && s.h > 9) { for (let x = 4; x < s.w - 2; x += 5) s.rect(x, 0, 1, s.h, 'iron', 2); for (let y = 4; y < s.h - 2; y += 6) s.rect(0, y, s.w, 1, 'iron', 3); } deco?.(s, c); });
export const glass = (ramp = 'glass', k = 1.5) => skin((s) => { s.fill(ramp, k); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if ((x + y) % 9 < 2) s.sh(x, y, 1.6); s.lift(0, 0, s.w, s.h, 0.8); });
// round face cut out of a square plate; fn(d, angle in degrees from the top, clockwise) gives [ramp, tone]
export const disc = (fn, deco) => skin((s, c) => { const cx = (s.w - 1) / 2, cy = (s.h - 1) / 2, R = s.w / 2; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const d = Math.hypot(x - cx, y - cy); if (d > R - 0.1) s.px(x, y, null); else s.px(x, y, ...fn(d, (Math.atan2(x - cx, cy - y) * 180) / Math.PI, R)); } deco?.(s, c); }, { open: true });
// see-through: # solid, . empty, repeated
// welded netting: upright rods in front, a flat bar every 8 px behind them, a bright dot where they cross
export const netting = skin((s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const v = x % 4 === 1, h = y % 8 === 3; if (v || h) s.px(x, y, 'steel', v && h ? 6 : v ? 4.6 : 2.6); } }, { open: true });
export const mesh = (rows, map) => skin((s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const m = map[rows[y % rows.length][x % rows[0].length]]; m ? s.px(x, y, ...m) : s.px(x, y, null); } }, { open: true });
export const picture = (rows, map, ground = ['iron', 1], { z = 1, back = metal('iron', 2) } = {}) => skin((s, c) => { if (c.face !== 'south') { s.out = () => back.paint(c); return; } s.fill(...ground); const X = (s.w - rows[0].length * z) >> 1, Y = (s.h - rows.length * z) >> 1; rows.forEach((l, j) => [...l].forEach((ch, i) => { if (map[ch]) s.rect(X + i * z, Y + j * z, z, z, ...map[ch]); })); });

export const M = { cream: paint('cream'), orange: paint('orange'), teal: paint('teal'), iron: metal('iron', 3), ironL: metal('iron', 4), steel: metal('steel', 4), brass: metal('brass', 4, { step: 0 }), copper: metal('copper', 4, { step: 0 }), conc: stone(), sand: stone('sand'), hazard: hazard(), grate, hole, rod: tube('steel', { k: 4 }), pole: tube('iron', { k: 3 }), warm: lit('warm'), cyan: lit('cyan', { k: 4, edge: 2 }), red: lit('red', { k: 4, edge: 3 }), glass: glass(), rubber: metal('rubber', 3, { step: 0 }), wood: planks(), pine: paint('pine'), tin: tin(), rope: skin((s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px(x, y, 'canvas', (x + y) % 3 === 0 ? 1.5 : (x + y) % 3 === 1 ? 4 : 3); }), chain: mesh(['.#', '#.', '#.'], { '#': ['steel', 4] }) };

// ---------------------------------------------------------------- building
export const box = (b, n, f, t, m, o) => b.box(n, f, t, m, o);
export const only = (...keep) => ({ hide: ['north', 'south', 'east', 'west', 'up', 'down'].filter((f) => !keep.includes(f)) });
// a builder whose local 0,0 is a place of the site
export const moved = (b, [x, y, z]) => { const s = (p) => p && [p[0] + x, p[1] + y, p[2] + z]; return { meta: b.meta, box: (n, f, t, m, o = {}) => b.box(n, s(f), s(t), m, o.origin ? { ...o, origin: s(o.origin) } : o), group: (n, at, fn, r) => b.group(n, s(at), fn, r) }; };
export const place = (b, bone, [x, z], yaw, fn) => b.group(bone, [x, 0, z], () => fn(moved(b, [x, 0, z])), yaw ? [0, yaw, 0] : undefined);
// round body lying along x or z: n sides as crossed slabs
export function roll(b, n, [x, y, z], r, len, axis, m, { sides = 8, cap = true, capM, end } = {}) {
  const w = r * Math.tan(Math.PI / sides), k = axis === 'z' ? 2 : 0;
  for (const i of range(sides / 2)) { const e = i * 0.012, f = [x, y, z], t = [x, y, z]; const c = axis === 'z' ? 0 : 2; f[c] -= w; t[c] += w; f[1] -= r; t[1] += r; f[k] -= len / 2 - e; t[k] += len / 2 - e; const rot = [0, 0, 0]; rot[k] = (i * 360) / sides; const ends = axis === 'z' ? ['north', 'south'] : ['east', 'west'], sidesOff = axis === 'z' ? ['east', 'west'] : ['north', 'south']; b.box(`${n}#${i + 1}`, f, t, capM ? { paint(q) { (ends.includes(q.face) ? capM : m).paint(q); } } : m, { origin: [x, y, z], rotation: i ? rot : undefined, hide: [...sidesOff, ...(cap ? ends.filter((q) => end && q !== end) : ends)] }); }
}
export const R8 = { sides: 8 };
// faces no one can see: against the ground, or fully against another box of the same bone
export function cull(b, groups = b.root) {
  const AX = { east: [0, 1], west: [0, 0], up: [1, 1], down: [1, 0], south: [2, 1], north: [2, 0] }, at = new Map(b.elements.map((e) => [e.uuid, e])); let n = 0;
  const go = (g) => { const own = g.children.filter((c) => typeof c === 'string').map((c) => at.get(c)).filter((e) => e && !e.rotation); for (const e of own) for (const [f, [i, hi]] of Object.entries(AX)) { if (e._hide.has(f)) continue; const p = hi ? e.to[i] : e.from[i], o = [0, 1, 2].filter((k) => k !== i); if ((f === 'down' && p <= 1.2) || own.some((q) => q !== e && !q._mat.open && !e._mat.open && (hi ? q.from[i] <= p + 0.02 && q.to[i] > p + 0.05 : q.to[i] >= p - 0.02 && q.from[i] < p - 0.05) && o.every((k) => q.from[k] <= e.from[k] + 0.02 && q.to[k] >= e.to[k] - 0.02))) { e._hide.add(f); n++; } } g.children.forEach((c) => typeof c !== 'string' && go(c)); };
  go({ children: groups }); return n;
}
