// Face painter for cosmetics and pets, on the 8-tone house ramps (palette.mjs). It paints what the benchmark found
// on good Minecraft cosmetics and pets (docs/COSMETICS-BENCHMARK.md section 2): a top-lit gradient on every face
// with dithered band edges, a bevel rim (light top-left, dark bottom-right), sparse 2-texel clusters, then designed
// details: seams, panels, rivets, stripes, glass with a glint, gems, eyes, wear on edges and grime low down.
//   mat(ramp, design, o) -> { paint(ctx) } for tools/da/kit.mjs Model.box
//   design: { all(d), side(d), top(d), north(d) ... } run after the base, in that order
//   o: { k (base tone, 3.4), grad (gradient strength, 1), noise (cluster density, 0.035), rim ('bevel'|'outline'|'none'),
//        flat (one tone, no shading), wear (0..1 chipped edges), grime (0..1 dark low band), glow (paint the glowmask) }
import { HOUSE, GLOW_RAMPS, hexRgb } from './palette.mjs';

const RGB = Object.fromEntries(Object.entries(HOUSE).map(([k, v]) => [k, v.map(hexRgb)]));
const LOOK = new Map();
for (const [r, cols] of Object.entries(RGB)) cols.forEach((c, k) => { const key = c.join(','); if (!LOOK.has(key)) LOOK.set(key, [r, k]); });
const BAYER = [[0.125, 0.625], [0.875, 0.375]];

export const hsh = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
export const tones = (ramp) => RGB[ramp].length;

function api(c, reg = { x: 0, y: 0, w: c.w, h: c.h }) {
  const inside = (x, y) => x >= 0 && y >= 0 && x < reg.w && y < reg.h;
  const d = {
    w: reg.w, h: reg.h, face: c.face, side: c.face !== 'up' && c.face !== 'down', seed: c.seed + reg.x * 31 + reg.y * 17, y0: c.y0, y1: c.y1, name: c.name,
    sub: (x, y, w, h) => api(c, { x: reg.x + x, y: reg.y + y, w, h }),
    px(x, y, ramp, k) {
      if (!inside(x, y)) return; const cols = RGB[ramp]; if (!cols) throw new Error(`unknown ramp ${ramp}`);
      const col = cols[Math.max(0, Math.min(cols.length - 1, Math.round(k)))];
      c.put(reg.x + x, reg.y + y, col); if (GLOW_RAMPS.includes(ramp)) c.glow(reg.x + x, reg.y + y, col);
    },
    // a cut-out texel: entity models render with alpha cutout, so a face can be shaped (ears, fins, wings)
    cut(x, y) { if (inside(x, y)) c.put(reg.x + x, reg.y + y, [0, 0, 0], 0); },
    at(x, y) { if (!inside(x, y)) return null; return LOOK.get(c.get(reg.x + x, reg.y + y).join(',')) || null; },
    // lighten (+) or darken (-) a texel within its own ramp
    shift(x, y, dk) { const m = d.at(x, y); if (m && !GLOW_RAMPS.includes(m[0])) d.px(x, y, m[0], m[1] + dk); },
    rect(x, y, w, h, ramp, k) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) d.px(i, j, ramp, k); },
    hline(x, y, w, ramp, k) { d.rect(x, y, w, 1, ramp, k); },
    vline(x, y, h, ramp, k) { d.rect(x, y, 1, h, ramp, k); },
    fill(fn) { for (let y = 0; y < reg.h; y++) for (let x = 0; x < reg.w; x++) { const r = fn(x, y); if (r) d.px(x, y, r[0], r[1]); } },
    shiftRect(x, y, w, h, dk) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) d.shift(i, j, dk); },

    // the lit base of a face: gradient (top lighter on sides, tops lighter, bottoms darker), ordered dither at band
    // edges, sparse clusters one tone off, a bevel or outline rim
    base(ramp, o = {}) {
      const k0 = o.k ?? 3.4, g = o.grad ?? 1, n = o.noise ?? 0.035, s = d.seed, dither = (o.dither ?? true) && reg.h >= 6;
      const faceK = d.face === 'up' ? 0.25 : d.face === 'down' ? -1.5 : 0;
      for (let y = 0; y < reg.h; y++) for (let x = 0; x < reg.w; x++) {
        const t = reg.h > 1 ? y / (reg.h - 1) : 0.5, u = reg.w > 1 ? x / (reg.w - 1) : 0.5;
        let k = k0 + faceK + (d.side ? g * (0.7 - 1.4 * t) : g * 0.35 * (0.5 - (t + u) / 2));
        k = Math.floor(k + (dither ? BAYER[y & 1][x & 1] : 0.5));
        if (n && hsh(x >> 1, y, s) < n && hsh(x, y, s + 7) < 0.8) k += hsh(x >> 1, y, s + 3) < 0.55 ? -1 : 1;
        d.px(x, y, ramp, k);
      }
      const rim = o.rim ?? 'bevel';
      if (rim === 'bevel') d.bevel(0, 0, reg.w, reg.h, o.bevel ?? 1);
      else if (rim === 'outline') d.outline(0, 0, reg.w, reg.h, ramp, o.outlineK ?? 1);
    },
    // light top and left edge, dark bottom and right edge (a raised or rounded part); skipped on 1-2 texel sides
    bevel(x, y, w, h, s = 1) {
      if (h >= 3) { for (let i = x; i < x + w; i++) { d.shift(i, y, s); d.shift(i, y + h - 1, -s); } }
      if (w >= 3) { for (let j = y + 1; j < y + h - 1; j++) { d.shift(x, j, h >= 3 ? 0.5 * s + 0.5 : s); d.shift(x + w - 1, j, -s); } }
    },
    outline(x, y, w, h, ramp, k = 1) { d.hline(x, y, w, ramp, k); d.hline(x, y + h - 1, w, ramp, k); d.vline(x, y, h, ramp, k); d.vline(x + w - 1, y, h, ramp, k); },
    // an engraved panel line: dark on the top and left, light on the bottom and right
    panel(x, y, w, h, s = 2) {
      for (let i = x; i < x + w; i++) { d.shift(i, y, -s); d.shift(i, y + h - 1, 1); }
      for (let j = y + 1; j < y + h - 1; j++) { d.shift(x, j, -s); d.shift(x + w - 1, j, 1); }
    },
    // a raised plate of another ramp: its own rim, flat inside
    plate(x, y, w, h, ramp, k = 4) {
      d.rect(x, y, w, h, ramp, k);
      if (w >= 2 && h >= 2) { d.hline(x, y, w, ramp, k + 2); d.hline(x, y + h - 1, w, ramp, k - 2); if (h >= 3) { d.vline(x, y + 1, h - 2, ramp, k + 1); d.vline(x + w - 1, y + 1, h - 2, ramp, k - 1); } }
    },
    seamH(x, y, w) { for (let i = x; i < x + w; i++) { d.shift(i, y, -3); d.shift(i, y + 1, 1); } },
    seamV(x, y, h) { for (let j = y; j < y + h; j++) { d.shift(x, j, -3); d.shift(x + 1, j, 1); } },
    rivet(x, y, ramp) { const m = ramp ? [ramp] : d.at(x, y); if (!m) return; d.px(x, y, m[0], tones(m[0]) - 1); d.shift(x + 1, y + 1, -2); },
    rivets(x, y, len, o = {}) { const v = o.dir === 'v', step = o.step || 3; for (let t = o.phase || 0; t < len; t += step) d.rivet(v ? x : x + t, v ? y + t : y, o.ramp); },
    stripes(x, y, w, h, a, b, o = {}) { const sw = o.width || 2; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d.px(x + i, y + j, ...(Math.floor((i + j * (o.dir ?? 1) + 64) / sw) % 2 ? a : b)); },
    // worn paint: chipped texels on the rim, lighter (scratched) or bare metal underneath
    wear(k = 0.5, bare = null) {
      const s = d.seed + 41;
      for (let y = 0; y < reg.h; y++) for (let x = 0; x < reg.w; x++) {
        const edge = x === 0 || y === 0 || x === reg.w - 1 || y === reg.h - 1;
        if (!edge || hsh(x, y, s) >= 0.25 * k) continue;
        if (bare && hsh(x, y, s + 1) < 0.3) d.px(x, y, ...bare); else d.shift(x, y, y === 0 || x === 0 ? 1 : 2);
      }
    },
    // grime: a dithered darker band along the bottom of side faces
    grime(k = 0.5, rows = 2) {
      if (!d.side) return;
      for (let j = 0; j < Math.min(rows, reg.h); j++) for (let x = 0; x < reg.w; x++) { const y = reg.h - 1 - j; if (((x + y) & 1) === 0 && hsh(x, y, d.seed + 23) < k * (1 - j / rows)) d.shift(x, y, -1); }
    },
    // glass: dark at the bottom, lighter at the top, a diagonal glint
    glass(x, y, w, h, ramp = 'enamel', o = {}) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const t = h > 1 ? j / (h - 1) : 0.5; d.px(x + i, y + j, ramp, Math.floor((o.k ?? 3) + 1.6 * (0.5 - t) + BAYER[j & 1][i & 1])); }
      for (let i = 0; i < Math.min(w, h); i++) if (i + 1 < w) d.px(x + 1 + i, y + i, ramp, tones(ramp) - 1 - (i > 0 ? 1 : 0));
      if (o.frame) d.outline(x - 1, y - 1, w + 2, h + 2, ...o.frame);
    },
    // a cut gem: light top-left facets, dark bottom-right, a glint
    gem(x, y, w, h, ramp) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const t = (i / Math.max(1, w - 1) + j / Math.max(1, h - 1)) / 2; d.px(x + i, y + j, ramp, t < 0.3 ? 3 : t < 0.7 ? 2 : 1); }
      d.px(x, y, ramp, 4);
    },
    // a glowing eye or lamp: a lit core, a bright highlight texel top-left
    eye(x, y, w, h, ramp = 'lamp', o = {}) {
      d.rect(x, y, w, h, ramp, o.k ?? 3); if (w >= 2 || h >= 2) d.px(x + w - 1, y + h - 1, ramp, 2); d.px(x, y, ramp, 4);
    },
    // solar or window cells: a grid of glass cells with dark frames
    cells(x, y, w, h, ramp, cw = 2, ch = 2) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const fr = i % (cw + 1) === cw || j % (ch + 1) === ch; d.px(x + i, y + j, ramp, fr ? 1 : (i % (cw + 1)) + (j % (ch + 1)) === 0 ? 5 : 3); }
    },
    grille(x, y, w, h, ramp = 'gun') { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d.px(x + i, y + j, ramp, j % 2 ? 0 : i === 0 ? 4 : 3); },
    text(s, x, y, ramp, k) { const col = RGB[ramp][k]; c.text(s, reg.x + x, reg.y + y, col); },
  };
  return d;
}

export function mat(ramp, design = {}, o = {}) {
  return {
    paint(c) {
      const d = api(c);
      if (o.flat) d.rect(0, 0, c.w, c.h, ramp, o.k ?? 3); else d.base(ramp, o);
      for (const f of [design.all, d.side ? design.side : design.top, design[c.face]]) if (f) f(d);
      if (o.wear) d.wear(o.wear, o.bare);
      if (o.grime) d.grime(o.grime);
    },
  };
}
