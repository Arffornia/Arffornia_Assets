// The material recipe (see recipe.md) as painting primitives. Every mark is a thing: a rolled stroke, a worn edge, a chip,
// a seam, a bolt, a drip. Nothing is random: the layout comes from the size of the face and its number.
import { Skin } from '../v2/part.mjs';

export class Face extends Skin {
  at(x, y) { return this.c[y * this.w + x]; }
  // k steps lighter or darker than what is already there
  sh(x, y, k) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return this; const [r, i] = this.at(x, y).split(':'); return this.px(x, y, `${r}:${Math.max(0, +i + k)}`); }
  shr(x, y, w, h, k) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.sh(x + i, y + j, k); return this; }
}
const PAINTED = new Set(['bl', 'or']), STILL = new Set(['dk', 'iv', 'yellow']);
// light along an edge breaks once or twice, by half a tone, in runs of three texels or more: shorter runs read as noise
const EDGE = [1, 1, 1, 1, 1.5, 1.5, 1.5, 1.5, 1.5, 1, 1, 1, 1, 1, 1, 1];
export function material(s, r, b, seed = 0) {
  const { w, h } = s, tall = h > w, L = tall ? h : w, T = tall ? w : h, put = (a, c, k) => (tall ? s.sh(c, a, k) : s.sh(a, c, k));
  s.rect(0, 0, w, h, `${r}:${b}`);
  if (w < 2 && h < 2) return s;
  if (!STILL.has(r) && L >= 6 && T >= 3 && w * h >= 40) {
    if (PAINTED.has(r)) { // enamel: one reflection cut in steps, a dirty foot
      const n = Math.min(5, L >> 1); for (let c = 1; c < Math.min(T - 1, 5); c++) for (let a = 0; a < n; a++) put(1 + a + ((seed * 3) % 3) + (4 - c), c, 0.5);
      for (let c = T - 2; c > 5; c -= 3) for (let a = 0; a < 4; a++) put((seed * 5 + c * 7) % (L - 4) + a, c, -0.5);
    } else if (r !== 'gm' || w * h < 60) for (let c = 1; c < T - 1; c++) { // rolled metal: strokes of 3 to 6 texels along the part, half a tone off
      const n = 3 + (c * 7 + seed) % 4, a0 = (c * 5 + seed * 3) % Math.max(1, L - n); for (let a = 0; a < n; a++) put(a0 + a, c, c % 2 ? 0.5 : -0.5);
    }
  }
  if (h > 1) { for (let x = 0; x < w; x++) s.px(x, 0, `${r}:${b + EDGE[(x + seed * 3) % 16]}`); s.rect(0, h - 1, w, 1, `${r}:${b - 1}`); }
  if (w > 2) { for (let y = 1; y < h - 1; y++) s.px(0, y, `${r}:${b + 0.5}`).px(w - 1, y, `${r}:${b - 1}`); if (h > 2) s.px(w - 1, h - 1, `${r}:${b - 2}`); }
  if (w > 3) s.px(0, 0, `${r}:${b + 2}`);
  return s;
}
export const seamH = (s, x, y, w) => s.shr(x, y, w, 1, -1.5).shr(x, y + 1, w, 1, 0.5);
export const seamV = (s, x, y, h) => s.shr(x, y, 1, h, -1.5).shr(x + 1, y, 1, h, 0.5);
// bolt head: lit cap, its shadow under it
export const bolt = (s, x, y, r = 'st', k = 5.5) => s.px(x, y, `${r}:${k}`).sh(x, y + 1, -1.5);
export const bolts = (s, list, r, k) => { for (const [x, y] of list) bolt(s, x, y, r, k); return s; };
// paint knocked off down to steel: bright metal, the thickness of the enamel in shadow under it
export const chip = (s, x, y, w = 1) => { for (let i = 0; i < w; i++) s.px(x + i, y, i ? 'st:4.5' : 'st:5.5').sh(x + i, y + 1, -1); return s; };
// something ran down from here
export const drip = (s, x, y, n) => { for (let i = 0; i < n; i++) s.sh(x, y + i, i < n - 1 ? -1 : -0.5); return s; };
