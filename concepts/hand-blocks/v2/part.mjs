// A block as a small machine part: drawn faces with deep pixel relief, plus free boxes that may tilt (as vanilla allows:
// one axis, steps of 22.5 degrees). Every box face is its own little drawing, packed into one texture per block.
import fs from 'node:fs';
import path from 'node:path';
import { Art, relief, pngOf, rgb, SIDES } from '../kit.mjs';
import { toST } from '../render.mjs';

export class Skin {
  constructor(w, h, t) { this.w = w; this.h = h; this.c = Array(w * h).fill(t); }
  px(x, y, t) { if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.c[y * this.w + x] = t; return this; }
  rect(x, y, w, h, t) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, t); return this; }
}
// worn metal edge: the light runs along the top edge and breaks where hands and tools rub
const WEAR = '...##.........#......###........';
export function metal(s, r, b) {
  s.rect(0, 0, s.w, s.h, `${r}:${b}`);
  if (s.h > 2) { s.rect(0, 0, s.w, 1, `${r}:${b + 1}`).rect(0, s.h - 1, s.w, 1, `${r}:${b - 1}`); }
  if (s.w > 2) { s.rect(0, 0, 1, s.h - 1, `${r}:${b + 1}`).rect(s.w - 1, 1, 1, s.h - 1, `${r}:${b - 1}`); }
  if (s.w > 7 && s.h > 1) for (let x = 0; x < s.w; x++) if (WEAR[(x + s.h * 3) % 32] === '#') s.px(x, 0, r === 'bl' || r === 'or' ? 'st:5' : `${r}:${b + 2}`); // enamel chips down to bare steel
  if (s.w > 2 && s.h > 2) s.px(s.w - 1, s.h - 1, `${r}:${b - 2}`);
  return s;
}
export class Part {
  constructor() { this.boxes = []; }
  // paint(skin, dir) overrides the plain metal of ramp r at level b
  box(from, to, r, b = 3, { rot, paint, skip = [], ...more } = {}) { this.boxes.push({ from, to, r, b, rot, paint, skip, ...more }); return this; }
  // a body closed on all six sides by drawn 16x16 faces
  shell(faces) { this.faces = faces; return this; }
}
// two straight boxes showing the same plane in the same place would flicker in game
export function flicker(name, boxes) {
  const flat = boxes.filter((b) => !b.rot), side = { west: [0, 'from'], east: [0, 'to'], down: [1, 'from'], up: [1, 'to'], north: [2, 'from'], south: [2, 'to'] };
  flat.forEach((a, i) => flat.slice(i + 1).forEach((b) => { for (const d of SIDES) {
    const [ax, end] = side[d]; if (a.skip.includes(d) || b.skip.includes(d) || Math.abs(a[end][ax] - b[end][ax]) > 1e-3 || d === 'south') continue;
    if ([0, 1, 2].filter((k) => k !== ax).every((k) => Math.min(a.to[k], b.to[k]) - Math.max(a.from[k], b.from[k]) > 1e-3)) console.warn(`${name}: ${d} faces overlap at ${a[end][ax]}: ${a.from}/${a.to} and ${b.from}/${b.to}`);
  } }));
  for (const b of flat) if ([...b.from, ...b.to].some((v) => v < 0 || v > 16)) console.warn(`${name}: leaves the block ${b.from}/${b.to}`);
}
export function writePart(pack, name, part) {
  flicker(name, part.boxes);
  const textures = {}, elements = [], seen = new Map();
  for (const s of part.faces ? SIDES : []) {
    const a = part.faces[s] || (s === 'up' || s === 'down' ? part.faces.end : part.faces.side) || part.faces.all; if (!a) continue;
    if (!seen.has(a)) { const k = `f${seen.size}`; seen.set(a, k); textures[k] = pack.tex(`${name}_${k}`, a); }
    elements.push(...relief(s, `#${seen.get(a)}`, a));
  }
  if (part.boxes.length) {
    const S = 256, G = 2, atlas = Array(S * S).fill(rgb('gm:3')); // a gutter of repeated edge pixels: no neighbour bleeds in from afar
     let X = G, Y = G, H = 0;
    for (const b of part.boxes) {
      const el = { from: b.from, to: b.to, faces: {} }; if (b.rot) el.rotation = b.rot;
      for (const d of SIDES) {
        if (b.skip.includes(d)) continue;
        const p = toST[d](b.from), q = toST[d](b.to), fw = Math.abs(p[0] - q[0]), fh = Math.abs(p[1] - q[1]), w = Math.max(1, Math.round(fw)), h = Math.max(1, Math.round(fh));
        const s = metal(new Skin(w, h, `${b.r}:${b.b}`), b.r, b.b); if (b.paint) b.paint(s, d);
        if (X + w + G > S) { X = G; Y += H + 2 * G; H = 0; } if (Y + h + G > S) throw new Error(`${name}: atlas full`);
        for (let j = -G; j < h + G; j++) for (let i = -G; i < w + G; i++) atlas[(Y + j) * S + X + i] = rgb(s.c[Math.max(0, Math.min(h - 1, j)) * w + Math.max(0, Math.min(w - 1, i))]);
        el.faces[d] = { uv: [X, Y, X + w, Y + h].map((v) => v * 16 / S), texture: '#b' }; X += w + 2 * G; H = Math.max(H, h);
      }
      elements.push(el);
    }
    const f = path.join(pack.root, pack.ns, 'textures/block', `${name}_b.png`); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, pngOf(S, S, (x, y) => atlas[y * S + x])); textures.b = `${pack.ns}:block/${name}_b`;
  }
  textures.particle = pack.tex('metal_particle', new Art('gm:3'));
  const f = path.join(pack.root, pack.ns, 'models/block', `${name}.json`); fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify({ parent: 'minecraft:block/block', ambientocclusion: false, textures, elements }));
  const n = elements.reduce((k, e) => k + Object.keys(e.faces).length, 0); pack.models.set(name, n);
  if (n > 900) console.warn(`${name}: ${n} quads`);
  return `${pack.ns}:block/${name}`;
}
export { Art };
