// The detail coat of heavy-industry machines (docs/TEXTURE-DENSITY.md): masonry, sheet iron and decking whose marks
// are placed (seams, rivets, chips, rust, soot) and never repeat. `paintAt` gives each texel its place on
// the machine, so the courses of a wall line up over its cubes; the seed must differ per cube, or two sides are copies.
import { hex } from '../da/kit.mjs';
import { addRamp, GLOW, hsh, RAMPS } from './pix.mjs';
import { facePoint } from './blockpart.mjs';

addRamp('gun', ['#16130f', '#27221d', '#39332c', '#524a41', '#736a5c'], null);
addRamp('redbrick', ['#2a0f0a', '#5a1f14', '#88321f', '#ad4a2e', '#cf7350'], null);
addRamp('burnt', ['#170c0b', '#34171a', '#512527', '#6d3733', '#8a4d43'], null);
addRamp('clay', ['#3b1c10', '#7b4024', '#a95f36', '#c98350', '#e3ab78'], null);
addRamp('mortar', ['#24130f', '#3d211a', '#512f25', '#684335', '#825b48'], null);
addRamp('sheet', ['#1b1e22', '#2f343a', '#474e56', '#636c75', '#8b949c'], null);
addRamp('rust', ['#2b140c', '#4d2513', '#74391b', '#985228', '#bb7340'], null);
addRamp('soot', ['#0a0909', '#141211', '#1f1c1a', '#2c2825', '#3d3833'], null);

const clamp = (i) => Math.max(0, Math.min(4, i));
// A box whose texels are painted by fn({ face, x, y, w, h, p, seed }), p = the texel's place in model px at rest.
// fn returns [ramp, shade], an [r, g, b], or null to leave the texel out.
export function paintAt(from, to, fn) {
  return { paint(c) {
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
      const r = fn({ face: c.face, x, y, w: c.w, h: c.h, seed: c.seed, p: facePoint[c.face]((x + 0.5) / c.w, (y + 0.5) / c.h, from, to) });
      if (!r) continue;
      const col = typeof r[0] === 'string' ? hex(RAMPS[r[0]][clamp(r[1])]) : r;
      c.put(x, y, col); if (GLOW.has(r[0])) c.glow(x, y, col);
    }
  } };
}

// Running bond, `cw` x `ch` texels with the joint. Every brick gets its own firing colour and tone; some lose a corner,
// crack or lose their joint. u runs along the wall, v down from the top of the wall. soot 0..1 blackens in clusters.
export function brick(u, v, seed, { cw = 7, ch = 4, soot = 0, soldier = false } = {}) {
  if (soldier) [cw, ch] = [4, 99];
  const row = Math.floor(v / ch), su = u + (row & 1 ? cw >> 1 : 0), col = Math.floor(su / cw), i = su - col * cw, j = v - row * ch;
  const r = (k) => hsh(col, row, seed + k), kind = r(1), tone = r(2);
  const ramp = kind < 0.09 ? 'burnt' : kind > 0.94 ? 'clay' : 'redbrick', bump = tone < 0.22 ? -1 : tone > 0.88 ? 1 : 0;
  let out;
  if (i === cw - 1 || (!soldier && j === ch - 1)) out = ['mortar', hsh(u >> 2, v, seed + 4) < 0.3 ? 0 : hsh(u >> 1, v, seed + 5) < 0.12 ? 3 : 1];
  else {
    out = [ramp, (j === 0 ? 3 : 2) + bump];
    if (j === ch - 2 && !soldier) out[1] -= 1;
    if (r(6) < 0.13 && i === (r(7) < 0.5 ? 0 : cw - 2) && j === 0) out = ['mortar', 2];
    else if (r(8) < 0.1 && j === 1 && (i === 2 || i === 3)) out = [ramp, 1 + bump];
  }
  if (soot > 0) { const h = hsh(u >> 2, v >> 1, seed + 9); if (h < soot * 0.6 - 0.3) out = ['soot', out[0] === 'mortar' ? 1 : 3]; else if (h < soot) out = [out[0] === 'clay' ? 'redbrick' : out[0], out[1] - 1]; }
  return out;
}

// Cast and rolled iron, any size: lit upper edge, plates with a seam and a rivet row, dents two texels wide, rust that
// starts at rivets and lower edges. o.rivets: spacing (0 = none); o.plate: seam spacing; o.rust 0..1.
export const iron = (ramp = 'gun', o = {}) => (g) => {
  const lying = g.w >= g.h, L = lying ? g.w : g.h, W = lying ? g.h : g.w, a = lying ? g.x : g.y, b = lying ? g.y : g.x, h = (x, y, k) => hsh(x, y, g.seed + g.face.length * 7 + k);
  let i = g.y === 0 || (g.x === 0 && g.w > 2) ? 3 : g.y === g.h - 1 && g.h > 2 ? 1 : 2;
  const step = o.plate ?? 11, n = Math.max(1, Math.round(L / step)), size = L / n, k = Math.floor((a + 0.5) / size), s = Math.round(k * size);
  if (n > 1) { if (h(k, 1, 1) < 0.35) i -= 1; if (k > 0 && a === s) return [ramp, 0]; if (k > 0 && a === s + 1) i = 3; }
  const riv = o.rivets ?? 5, rows = W >= 9 ? [1, W - 2] : W >= 3 ? [W >> 1] : W === 2 ? [0] : [];
  if (riv && L >= 6 && (a - s) % riv === 2 && a < L - 1) { if (rows.includes(b)) return [ramp, 4]; if (rows.includes(b - 1)) return h(a, b, 3) < (o.rust ?? 0.3) ? ['rust', 2] : [ramp, 0]; }
  const t = h(g.x >> 1, g.y >> 1, 5); if (t < 0.05) i -= 1; else if (t > 0.985) i += 1;
  if (h(g.x >> 1, g.y, 6) < (o.rust ?? 0.3) * (g.y >= g.h - 2 ? 0.25 : 0.02)) return ['rust', i];
  if ((g.x === 0 || g.x === g.w - 1) && h(g.x, g.y, 8) < 0.03) return [ramp, 4];
  return [ramp, i];
};

// Iron decking seen from above or on its edge: plates of unequal length in staggered rows, a rivet at each corner,
// one plate in three with a tread, scuffs along the walkways. wear(p) 0..1 adds soot and rust where the machine sheds it.
export function deck(p, seed, { ramp = 'sheet', wear = () => 0, row = 8 } = {}) {
  const X = Math.floor(p[0]) + 64, Z = Math.floor(p[2]) + 64, r = Math.floor(Z / row), z = Z - r * row;
  const shift = Math.floor(hsh(r, 1, seed) * 12), q = X + shift, pair = Math.floor(q / 22), cut = 9 + Math.floor(hsh(pair, r, seed + 2) * 5), first = q - pair * 22 < cut, x = first ? q - pair * 22 : q - pair * 22 - cut, w = first ? cut : 22 - cut, id = pair * 2 + (first ? 0 : 1);
  const dirt = wear(p), h = hsh(X >> 1, Z >> 1, seed + 5);
  if (x === w - 1 || z === row - 1) return dirt > 0.3 && h < 0.5 ? ['rust', 0] : [ramp, 0];
  let i = 2 + (hsh(id, r, seed + 3) < 0.3 ? -1 : 0); if (x === 0 || z === 0) i += 1;
  const cx = Math.min(x, w - 2 - x), cz = Math.min(z, row - 2 - z);
  if (cx === 1 && cz === 1) return [ramp, 3 + (i > 1 ? 1 : 0)];
  if (hsh(id, r, seed + 4) < 0.4 && cx > 1 && cz > 0) { if (z % 2 === 1 && (x + (z & 2)) % 4 < 2) i += 1; }
  if (h < 0.03) i -= 1;
  if (dirt > 0) { const d = hsh(X >> 1, Z >> 1, seed + 8); if (d < dirt * 0.2) return ['soot', 3 + (i > 2 ? 1 : 0)]; if (d < dirt * 0.3) return ['rust', i]; if (d < dirt) i -= 1; }
  return [ramp, i];
}

// A square mass with cut corners as one compound: two crossed boxes and four corner faces, hidden faces left out.
// mat(from, to) makes the material of each cube; r = half width, c = size of the cut.
export function cutBox(b, name, y0, y1, r, c, mat) {
  const s = c / Math.SQRT2, k = r - c, add = (n, f, t, o) => b.box(`${name}#${n}`, f, t, mat(f, t, n), o);
  add(1, [-k, y0, -r], [k, y1, r], { hide: ['east', 'west', 'down'] });
  add(2, [-r, y0, -k], [r, y1 - 0.01, k], { hide: ['north', 'south', 'down'] });
  CORNERS.forEach(([sx, sz, a], i) => add(3 + i, [sx * k - s, y0, sz * k - s], [sx * k + s, y1 - 0.02, sz * k + s], { origin: [sx * k, y0, sz * k], rotation: [0, a, 0], hide: ['north', 'east', 'west', 'down'] }));
}
// the four corners and the turn about y that brings a part's south side to face out of them
export const CORNERS = [[1, 1, 45], [1, -1, 135], [-1, -1, 225], [-1, 1, 315]];
