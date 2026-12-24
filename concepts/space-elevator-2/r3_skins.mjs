// Block skins of the third shape round, at the scale of the Smelter: one brick or one plate is a motif of 8 or 16 texels, with a dark joint and a few plain tones.
// Everything is counted from the lower edge and the middle of the face, so equal boxes get equal pictures and share one place in the texture.
import * as P from '../../tools/pix/pix.mjs';
import { mk, pick, cl } from './c6_kit.mjs';
P.addRamp('smb', ['#3a1a14', '#7c3823', '#a34e31', '#c06a48', '#dd9670']);
P.addRamp('dks', ['#1b1c21', '#30323a', '#454852', '#5b5f6a', '#7e8390']);
P.addRamp('stw', ['#4b463f', '#857b6e', '#a99d8d', '#c5b9a8', '#e6dccb']);
P.addRamp('gld', ['#7a3d08', '#d88a1e', '#f7bd45', '#ffdd86', '#fff3c4'], 0, { glow: true });

const dice = (...a) => { let h = 2166136261; for (const v of a) { h ^= (v | 0) + 0x9e37; h = Math.imul(h, 16777619); h ^= h >>> 13; } return ((h >>> 0) % 997) / 997; };
const mod = (a, n) => ((a % n) + n) % n;
// col and row of a cell of cw x ch, with the texel inside it; the grid is centred on the face and stands on its lower edge
const cell = (d, x, y, cw, ch, shift = 0) => { const v = d.h - 1 - y, row = Math.floor(v / ch), n = Math.max(1, Math.round(d.w / cw)), off = Math.floor((d.w - n * cw) / 2), u = x - off + (row % 2 ? shift : 0); return { row, col: Math.floor(u / cw), u: mod(u, cw), v: ch - 1 - mod(v, ch) }; };

// courses of bricks: dark joints two sides, a lit upper edge, a few bricks darker or paler
export const bricks = (ramp, o = {}) => { const cw = o.w || 16, ch = o.h || 8, k0 = o.k ?? 2, joint = o.joint || [ramp, 0]; return mk((d) => d.fill((x, y) => {
  const q = cell(d, x, y, cw, ch, cw / 2), t = dice(q.row, q.col, o.seed || 3), k = k0 + (t < 0.2 ? -1 : t > 0.84 ? 1 : 0); if (q.v === ch - 1 || q.u === cw - 1) return joint;
  if (q.v === 0) return [ramp, cl(k + 1)]; if (q.v === ch - 2 && q.u % 5 !== 2) return [ramp, cl(k - 1)]; return [ramp, k - (dice(x, y, 9) < 0.05 ? 1 : 0)]; })); };
// plates of one block: rolled edge, joint, a bolt in the corners of every other plate, scratches; `plan` puts a vent, a hatch or a cross on some
const MARK = {
  vent(d, x, y, s, r) { for (let j = 4; j < s - 4; j += 3) { d.hl(x + 3, y + j, s - 7, 'blk', 1); d.hl(x + 3, y + j + 1, s - 7, r, 4); } },
  hatch(d, x, y, s, r) { d.relief(x + 3, y + 3, s - 7, s - 7, r, 3); d.r(x + s - 7, y + (s >> 1) - 1, 2, 3, 'gun', 1); },
  dent(d, x, y, s, r) { d.relief(x + 3, y + 3, s - 7, s - 7, r, 1, false); },
  cross(d, x, y, s, r) { for (let j = 2; j < s - 3; j++) for (const X of [x + j, x + s - 2 - j]) { d.p(X, y + j, r, 4); d.p(X, y + j + 1, r, 0); } } };
export const plates = (ramp, o = {}) => mk((d) => { const s = o.s || 16, k0 = o.k ?? 2, seen = new Set();
  d.fill((x, y) => { const q = cell(d, x, y, s, s), t = dice(q.row, q.col, o.seed || 7), r = o.mix && (q.row + q.col) % 2 ? o.mix : ramp, k = k0 + (t < 0.18 ? -1 : t > 0.86 ? 1 : 0); if (q.v === 0) return [r, cl(k + 2)]; if (q.u === 0) return [r, cl(k + 1)]; if (q.v === s - 1 || q.u === s - 1) return [r, 0]; if (q.v === s - 2) return [r, cl(k - 1)];
    if ((q.row + q.col) % 2 === 0 && !o.plain) { const a = q.u === 2 || q.u === s - 4, b = q.v === 2 || q.v === s - 5; if (a && b) return [r, 4]; if (a && (q.v === 3 || q.v === s - 4)) return [r, 0]; } return [r, k - (dice(x >> 1, y, 4) < 0.05 ? 1 : 0)]; });
  if (o.plan && d.side) for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) { const q = cell(d, x, y, s, s), id = `${q.row}/${q.col}`; if (q.u || q.v || seen.has(id) || x + s > d.w || y + s > d.h) continue; seen.add(id); const t = dice(q.row, q.col, 41); if (t < (o.rare ?? 0.16)) MARK[o.plan[Math.floor(dice(q.row, q.col, 5) * o.plan.length)]](d, x, y, s, o.mix && (q.row + q.col) % 2 ? o.mix : ramp); }
  if (o.worn) for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) { const q = cell(d, x, y, s, s), t = dice(q.row, q.col, 13); if (t > 0.34) continue; const X = t > 0.17 ? q.u : s - 2 - q.u, Y = q.v; if (X >= 0 && X + Y < 4) d.p(x, y, 'stw', X + Y < 2 ? 3 : 1); } });
// cut copper: four small squares a block, some gone green
export const cut = (ramp, old, share = 0) => mk((d) => d.fill((x, y) => { const q = cell(d, x, y, 8, 8), t = dice(q.row, q.col, 23), r = t < share ? old : ramp, k = 2 + (t > 0.86 ? 1 : t > 0.7 ? -1 : 0); return [r, q.v === 7 || q.u === 7 ? 0 : q.v === 0 ? 4 : q.u === 0 ? 3 : k]; }));
// a hoop of cast steel: light, with a dark clamp every block, as on the Smelter
export const hoop = (ramp = 'stw') => mk((d) => { d.fill((x, y) => { const u = mod(x - (d.w >> 1), 16), t = dice(x >> 2, y >> 1, 8); return [ramp, y === 0 ? 4 : y === d.h - 1 && d.side ? 0 : u === 0 ? 4 : u === 15 ? 0 : t < 0.16 ? 1 : t > 0.86 ? 4 : 2]; }); if (d.side && d.h > 5) for (let x = (d.w >> 1) % 16; x < d.w - 1; x += 16) d.r(x + 7, d.h >> 1, 2, 2, 'gun', 1); });
// windows of one block with a heavy frame, warm at the bottom: somebody is in
export const windows = (frame = 'dks', o = {}) => mk((d) => { if (!d.side) { d.fill(() => [frame, 2]); return; } const n = Math.max(1, Math.round(d.w / (o.w || 16))), cw = d.w / n; d.fill((x, y) => { const u = Math.floor(x % cw), W = Math.floor(cw); if (u < 2 || u >= W - 2 || y < 2 || y > d.h - 3) return [frame, y === 0 || u === 0 ? 4 : y === d.h - 1 || u >= W - 1 ? 0 : 2]; const g = (u + y) % 14, h = d.h - 3 - y; return h < d.h * 0.42 ? ['gld', h < 2 ? 1 : h < d.h * 0.24 ? 2 : 1] : ['gls', g < 3 ? 4 : g === 3 ? 3 : 1]; }); });
// planks of a cargo crate laid flat, in the colour of the team
export const slats = (ramp) => mk((d) => d.fill((x, y) => { const v = d.h - 1 - y, r = Math.floor(v / 12), q = 11 - (v % 12), t = dice(r, x >> 5, 2); return [ramp, q === 0 ? 4 : q === 11 ? 0 : q === 10 ? 1 : (x + r * 13) % 32 === 0 ? 0 : (x + r * 13) % 32 === 1 ? 4 : t < 0.3 ? 1 : dice(x >> 2, y, 6) > 0.95 ? 3 : 2]; }));
// warning bars, eight texels wide
export const bars = mk((d) => d.fill((x, y) => { const q = mod(x + y, 16); return q < 8 ? ['bnd', y === 0 ? 4 : 2] : ['dks', y === 0 ? 3 : 1]; }));
export const sided = (side, flat) => pick({ side, flat });
// open lacing in flat bars two texels wide; nothing is half transparent
export const lacing = (ramp, s = 32) => mk((d) => d.fill((x, y) => { if (!d.side) return null; const v = mod(d.h - 1 - y, s), a = (v * d.w) / s; if (v < 3) return [ramp, v === 2 ? 4 : 1]; return Math.abs(x - a) < 1.7 || Math.abs(d.w - 1 - x - a) < 1.7 ? [ramp, x < a ? 3 : 2] : null; }));
