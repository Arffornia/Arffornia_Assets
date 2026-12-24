// Packs the faces a model still draws into the smallest texture that holds them. Every face keeps its texels one for one, so
// the picture does not change: only the empty part of the texture goes. Faces with the same texels share one place.
import { png } from '../da/kit.mjs';
import { readPng } from './png.mjs';

const GUTTER = 1; // texels between two faces, painted with the border of the one placed last, as in the atlas of tools/da/kit.mjs.
// A gutter for each would push the Smelter's cutaway to twice the size

/** Returns { json, texture, glowmask, before: [w, h], after: [w, h] }: a copy of the model with new UVs and its two PNG files. */
export function pack(json, texture, glowmask) {
  const out = structuredClone(json), base = readPng(texture), glow = readPng(glowmask), islands = new Map();
  if (base.w !== glow.w || base.h !== glow.h) throw new Error(`the texture is ${base.w}x${base.h} and its glow mask ${glow.w}x${glow.h}`);
  if (json.resolution.width !== base.w || json.resolution.height !== base.h) throw new Error(`the UVs are for ${json.resolution.width}x${json.resolution.height}, the texture is ${base.w}x${base.h}`);
  for (const el of out.elements) for (const [face, f] of Object.entries(el.faces || {})) {
    if (f.texture === null || f.texture === undefined || !f.uv) continue;
    const [u0, v0, u1, v1] = f.uv, x = Math.min(u0, u1), y = Math.min(v0, v1), w = Math.abs(u1 - u0), h = Math.abs(v1 - v0);
    if (![x, y, w, h].every(Number.isInteger)) throw new Error(`${el.name}.${face}: its texture does not start and end on whole texels`);
    const rows = [w, h]; for (const t of [base, glow]) for (let j = 0; j < h; j++) rows.push(Buffer.from(t.data.buffer, t.data.byteOffset + ((y + j) * t.w + x) * 4, w * 4).toString('latin1'));
    const id = rows.join('|'), q = islands.get(id) || { x, y, w, h, faces: [] }; q.faces.push({ f, x, y }); islands.set(id, q);
  }
  const list = [...islands.values()].sort((a, b) => b.h - a.h || b.w - a.w), before = [base.w, base.h], after = smallest(list, before);
  const [W, H] = after, tex = new Uint8Array(W * H * 4), mask = new Uint8Array(W * H * 4);
  for (const q of list) {
    for (const [from, to] of [[base, tex], [glow, mask]]) for (let j = -GUTTER; j < q.h + GUTTER; j++) for (let i = -GUTTER; i < q.w + GUTTER; i++) {
      const X = q.X + i, Y = q.Y + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const s = ((q.y + Math.max(0, Math.min(q.h - 1, j))) * from.w + q.x + Math.max(0, Math.min(q.w - 1, i))) * 4; to.set(from.data.subarray(s, s + 4), (Y * W + X) * 4);
    }
    for (const { f, x, y } of q.faces) f.uv = f.uv.map((v, k) => (k % 2 ? v - y + q.Y : v - x + q.X));
  }
  out.resolution = { width: W, height: H };
  return { json: out, texture: png(W, H, tex), glowmask: png(W, H, mask), before, after };
}

function smallest(list, before) {
  const sizes = [64, 128, 256, 512, 1024, 2048].flatMap((w) => [w / 2, w].map((h) => [w, h])).filter(([w, h]) => w * h < before[0] * before[1]).sort((a, b) => a[0] * a[1] - b[0] * b[1]);
  for (const [w, h] of [...sizes, before]) if (place(list, w, h)) return [w, h];
  throw new Error(`the faces do not fit in ${before.join('x')}`);
}
// skyline packing: each face goes where its top edge is lowest, then furthest left
function place(list, W, H) {
  const top = new Int32Array(W);
  for (const q of list) {
    const w = q.w + GUTTER, h = q.h + GUTTER; let best = null;
    for (let x = 0; x + q.w <= W; x++) {
      let y = 0; for (let i = x; i < Math.min(W, x + w); i++) if (top[i] > y) y = top[i];
      if (y + q.h <= H && (!best || y < best[1])) best = [x, y];
    }
    if (!best) return false;
    [q.X, q.Y] = best; top.fill(best[1] + h, best[0], Math.min(W, best[0] + w));
  }
  return true;
}
