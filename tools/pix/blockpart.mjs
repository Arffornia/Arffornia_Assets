// The player's own blocks on the assembled machine (owner, 2026-12-23): a vanilla block model (JSON + texture) becomes
// kit cubes with the very same texels, so the port placed by hand is the port seen on the formed machine.
import fs from 'node:fs';
import path from 'node:path';
import { readPng } from './png.mjs';

const PACK = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../concepts/hand-blocks/ingame/pack/assets/arffornia');
const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
export const blockTexture = (name) => once(`t:${name}`, () => readPng(fs.readFileSync(path.join(PACK, 'textures/block', `${name}.png`))));
export const hasBlock = (name) => fs.existsSync(path.join(PACK, 'models/block', `${name}.json`));
const blockModel = (name) => once(`m:${name}`, () => JSON.parse(fs.readFileSync(path.join(PACK, 'models/block', `${name}.json`), 'utf8')));

// Block space (0..16, front towards -z) to model space around the block centre. `inv` is the way back.
const TURN = {
  south: { fwd: ([x, y, z]) => [-x, y, -z], inv: ([x, y, z]) => [-x, y, -z] },
  east: { fwd: ([x, y, z]) => [-z, y, x], inv: ([x, y, z]) => [z, y, -x] },
  west: { fwd: ([x, y, z]) => [z, y, -x], inv: ([x, y, z]) => [-z, y, x] },
  north: { fwd: (p) => p, inv: (p) => p },
  up: { fwd: ([x, y, z]) => [x, -z, y], inv: ([x, y, z]) => [x, z, -y] },
};
const NORMAL = { north: [0, 0, -1], south: [0, 0, 1], west: [-1, 0, 0], east: [1, 0, 0], down: [0, -1, 0], up: [0, 1, 0] };
const faceOf = (n) => Object.keys(NORMAL).find((f) => NORMAL[f].every((v, i) => Math.abs(v - n[i]) < 1e-6));
// point of a face at (s, t), 0..1 from its top left as seen from outside, in the box [a, b]; and back
const ON = {
  north: (s, t, a, b) => [b[0] - s * (b[0] - a[0]), b[1] - t * (b[1] - a[1]), a[2]], south: (s, t, a, b) => [a[0] + s * (b[0] - a[0]), b[1] - t * (b[1] - a[1]), b[2]],
  west: (s, t, a, b) => [a[0], b[1] - t * (b[1] - a[1]), a[2] + s * (b[2] - a[2])], east: (s, t, a, b) => [b[0], b[1] - t * (b[1] - a[1]), b[2] - s * (b[2] - a[2])],
  up: (s, t, a, b) => [a[0] + s * (b[0] - a[0]), b[1], a[2] + t * (b[2] - a[2])], down: (s, t, a, b) => [a[0] + s * (b[0] - a[0]), a[1], b[2] - t * (b[2] - a[2])],
};
const OFF = {
  north: (p, a, b) => [(b[0] - p[0]) / (b[0] - a[0]), (b[1] - p[1]) / (b[1] - a[1])], south: (p, a, b) => [(p[0] - a[0]) / (b[0] - a[0]), (b[1] - p[1]) / (b[1] - a[1])],
  west: (p, a, b) => [(p[2] - a[2]) / (b[2] - a[2]), (b[1] - p[1]) / (b[1] - a[1])], east: (p, a, b) => [(b[2] - p[2]) / (b[2] - a[2]), (b[1] - p[1]) / (b[1] - a[1])],
  up: (p, a, b) => [(p[0] - a[0]) / (b[0] - a[0]), (p[2] - a[2]) / (b[2] - a[2])], down: (p, a, b) => [(p[0] - a[0]) / (b[0] - a[0]), (b[2] - p[2]) / (b[2] - a[2])],
};
export { ON as facePoint };

// Places the elements of `block` with its front towards `face` around the block centre `c` (px).
// o.keep(el, i): which elements; o.clip([lo, hi]) in model px trims plain boxes that run into the machine's wall.
export function blockPart(b, name, block, face, c, o = {}) {
  const model = blockModel(block), T = TURN[face], out = [];
  model.elements.forEach((el, i) => {
    if (o.keep && !o.keep(el, i)) return;
    const mid = (p) => p.map((v) => v - 8), at = (p) => T.fwd(mid(p)).map((v, k) => v + c[k]);
    const p = at(el.from), q = at(el.to); let lo = p.map((v, k) => Math.min(v, q[k])), hi = p.map((v, k) => Math.max(v, q[k]));
    if (o.clip && !el.rotation) { lo = lo.map((v, k) => Math.max(v, o.clip[0][k])); hi = hi.map((v, k) => Math.min(v, o.clip[1][k])); if (lo.some((v, k) => hi[k] - v < 0.05)) return; }
    const src = Object.fromEntries(Object.entries(el.faces).map(([f, d]) => [faceOf(T.fwd(NORMAL[f])), { f, d }]));
    const paint = (g) => {
      const s = src[g.face]; if (!s) return;
      if (s.d.rotation) throw new Error(`${block}: rotated face UVs are not supported`);
      const t = blockTexture(model.textures[s.d.texture.slice(1)].split('/').pop()), [u0, v0, u1, v1] = s.d.uv;
      for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
        const w = ON[g.face]((x + 0.5) / g.w, (y + 0.5) / g.h, lo, hi), l = T.inv(w.map((v, k) => v - c[k])).map((v) => v + 8), [a, e] = OFF[s.f](l, el.from, el.to);
        const X = Math.min(t.w - 1, Math.floor(((u0 + a * (u1 - u0)) / 16) * t.w)), Y = Math.min(t.h - 1, Math.floor(((v0 + e * (v1 - v0)) / 16) * t.h)), k = (Y * t.w + X) * 4;
        g.put(x, y, [t.data[k], t.data[k + 1], t.data[k + 2]]);
      }
    };
    let turn = {};
    if (el.rotation) {
      // the axis and its sign go through the same turn as the box
      const { origin, axis, angle } = el.rotation, ax = T.fwd([+(axis === 'x'), +(axis === 'y'), +(axis === 'z')]);
      turn = { origin: at(origin), rotation: ax.map((v) => v * angle + 0) };
    }
    out.push(b.box(`${name}#${i + 1}`, lo, hi, { paint }, { hide: Object.keys(NORMAL).filter((f) => !src[f]), ...turn }));
  });
  return out;
}
