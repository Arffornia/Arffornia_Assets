// Part writer of round 3: the material recipe on every box face, contact shadows baked from the real neighbours of each texel,
// and boxes whose drawing has several frames, packed in a small animated texture of their own.
import fs from 'node:fs';
import path from 'node:path';
import { pngOf, rgb, SIDES, Art } from '../kit.mjs';
import { toST, fromST, DIRS } from '../render.mjs';
import { Part, flicker } from '../v2/part.mjs';
import { Face, material } from './material.mjs';

const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
function turn(p, rot, back) {
  if (!rot) return p; const r = rot.angle * Math.PI / 180 * (back ? -1 : 1), c = Math.cos(r), s = Math.sin(r), [x, y, z] = p.map((v, i) => v - rot.origin[i]);
  const q = rot.axis === 'x' ? [x, y * c - z * s, y * s + z * c] : rot.axis === 'y' ? [x * c + z * s, y, z * c - x * s] : [x * c - y * s, x * s + y * c, z];
  return q.map((v, i) => v + rot.origin[i]);
}
const inside = (b, p) => { const q = turn(p, b.rot, true); return q.every((v, i) => v > b.from[i] + 0.02 && v < b.to[i] - 0.02); };
// steps to take off a texel: 1 when a part above keeps the light away, half a step more in a corner
function shadow(boxes, b, p, n) {
  const solid = boxes.filter((o) => o !== b && !o.ghost), hit = (q) => solid.some((o) => inside(o, q)), up = Math.abs(n[1]) > 0.7 ? [0, 0, 0] : [0, 1, 0]; let k = 0;
  if (n[1] > -0.7) for (let t = 0.6; t <= 3; t += 0.6) if (hit(add(add(p, n, 0.15 + t * (up[1] ? 0.7 : 1)), up, t))) { k = 1; break; }
  const t1 = Math.abs(n[1]) > 0.7 ? [1, 0, 0] : [0, 1, 0], t2 = [n[1] * t1[2] - n[2] * t1[1], n[2] * t1[0] - n[0] * t1[2], n[0] * t1[1] - n[1] * t1[0]]; let c = 0;
  for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (hit(add(add(add(p, n, 0.35), t1, i), t2, j))) c++;
  return k + (c ? 0.5 : 0);
}
class Atlas {
  constructor(size, frames = 1) { this.S = size; this.n = frames; this.px = Array(size * size * frames).fill([57, 51, 56, 255]); this.x = this.y = 2; this.h = 0; }
  put(skins, w, h) {
    const G = 2, S = this.S; if (this.x + w + G > S) { this.x = G; this.y += this.h + 2 * G; this.h = 0; } if (this.y + h + G > S) throw new Error('atlas full');
    skins.forEach((s, f) => { for (let j = -G; j < h + G; j++) for (let i = -G; i < w + G; i++) { const t = s.c[Math.max(0, Math.min(h - 1, j)) * w + Math.max(0, Math.min(w - 1, i))]; this.px[((f * S) + this.y + j) * S + this.x + i] = t === '-' ? [0, 0, 0, 0] : [...rgb(t), 255]; } });
    const uv = [this.x, this.y, this.x + w, this.y + h].map((v) => v * 16 / S); this.x += w + 2 * G; this.h = Math.max(this.h, h); return uv;
  }
  write(file, anim) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, pngOf(this.S, this.S * this.n, (x, y) => this.px[y * this.S + x], true)); if (anim) fs.writeFileSync(`${file}.mcmeta`, `${JSON.stringify({ animation: anim })}\n`); }
}
export const stats = {};
// drops the faces no eye can reach: every point of them lies against another solid box
export function prune(p) {
  const solid = p.boxes.filter((b) => !b.ghost && !b.rot);
  for (const b of p.boxes) if (!b.rot && !b.ghost) b.skip = SIDES.filter((d) => {
    if (b.skip.includes(d)) return true;
    const n = DIRS[d], k = n.findIndex(Boolean), [i, j] = [0, 1, 2].filter((q) => q !== k), at = (n[k] < 0 ? b.from[k] : b.to[k]) + n[k] * 0.03, steps = (q) => { const L = b.to[q] - b.from[q], m = Math.max(2, Math.ceil(L / 0.25)); return Array.from({ length: m }, (_, t) => b.from[q] + L * (t + 0.5) / m); };
    return steps(i).every((u) => steps(j).every((v) => solid.some((o) => o !== b && at > o.from[k] && at < o.to[k] && u > o.from[i] && u < o.to[i] && v > o.from[j] && v < o.to[j])));
  });
  return p;
}
// part.anim = { frames: number of drawings, meta: mcmeta animation, size: side of its texture (64) }
// box options: light = 1 to 15, seen lit in the dark (NeoForge face data); dense = texels per px, 1 but for a screen
// shaded: a lit box keeps the shade of its sides (a thing under a lamp, not a flame). own = 't': drawn in a texture of its own, <name>_t, so that
// a child model can swap that part's look alone
// fit: the smallest square texture that holds the block, in place of 256
export function writePart(pack, name, part, { quiet, fit } = {}) {
  if (fit) for (const size of [64, 128, 192]) try { return write(pack, name, part, size, quiet); } catch (e) { if (e.message !== 'atlas full') throw e; }
  return write(pack, name, part, 256, quiet);
}
function write(pack, name, part, size, quiet) {
  if (!quiet) flicker(name, part.boxes.filter((b) => !b.ghost));
  const still = new Atlas(size), moving = part.anim && new Atlas(part.anim.size || 64, part.anim.frames), textures = {}, own = new Map(), elements = [], count = { texels: 0, change: 0 };
  part.boxes.forEach((b, at) => {
    const el = { from: b.from, to: b.to, faces: {} }; if (b.rot) el.rotation = b.rot; if (b.light) Object.assign(el, { ...(b.shaded ? {} : { shade: false }), neoforge_data: { block_light: b.light, sky_light: b.light } }); const D = b.dense || 1;
    for (const d of SIDES) {
      if (b.skip.includes(d)) continue;
      const p = toST[d](b.from), q = toST[d](b.to), fw = Math.abs(p[0] - q[0]), fh = Math.abs(p[1] - q[1]), w = Math.max(1, Math.round(fw * D)), h = Math.max(1, Math.round(fh * D));
      const s0 = Math.min(p[0], q[0]), t0 = Math.min(p[1], q[1]), deep = { north: b.from[2], south: 16 - b.to[2], west: b.from[0], east: 16 - b.to[0], up: 16 - b.to[1], down: b.from[1] }[d], n = turn(DIRS[d], b.rot && { ...b.rot, origin: [0, 0, 0] });
      const animated = b.animated?.includes(d), skins = Array.from({ length: animated ? part.anim.frames : 1 }, (_, f) => {
        const s = material(new Face(w, h, `${b.r}:${b.b}`), b.r, b.b, (at * 7 + SIDES.indexOf(d)) % 16); if (b.paint) b.paint(s, d, f);
        if (!b.ghost && !b.flat) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = shadow(part.boxes, b, turn(fromST[d](s0 + (x + 0.5) * fw / w, t0 + (y + 0.5) * fh / h, deep), b.rot), n); if (k) s.sh(x, y, -k); }
        return s;
      });
      for (let y = 0; y < h; y++) for (let x = 1; x < w; x++) { count.texels++; if (skins[0].at(x, y) !== skins[0].at(x - 1, y)) count.change++; }
      el.faces[d] = { uv: (animated ? moving : b.own ? own.get(b.own) || own.set(b.own, new Atlas(64)).get(b.own) : still).put(skins, w, h), texture: animated ? '#a' : `#${b.own || 'b'}` };
      if (!b.rot && Math.abs(deep) < 1e-6) el.faces[d].cullface = d;
    }
    if (Object.keys(el.faces).length) elements.push(el); // a part hidden on every side: the game refuses a box without a face
  });
  const file = (k) => path.join(pack.root, pack.ns, 'textures/block', `${name}_${k}.png`);
  still.write(file('b')); textures.b = `${pack.ns}:block/${name}_b`; if (moving) { moving.write(file('a'), part.anim.meta); textures.a = `${pack.ns}:block/${name}_a`; }
  for (const [k, atlas] of own) { atlas.write(file(k)); textures[k] = `${pack.ns}:block/${name}_${k}`; }
  textures.particle = pack.tex('metal_particle', new Art('gm:3'));
  const f = path.join(pack.root, pack.ns, 'models/block', `${name}.json`); fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify({ parent: 'minecraft:block/block', render_type: 'minecraft:cutout', ambientocclusion: false, textures, elements }));
  const quads = elements.reduce((k, e) => k + Object.keys(e.faces).length, 0); pack.models.set(name, quads); stats[name] = { quads, change: +(count.change / count.texels).toFixed(2) };
  return `${pack.ns}:block/${name}`;
}
export { Part };
