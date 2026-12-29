// A block face is one 16x16 drawing plus a depth map (pixels sunk below the block face). relief() turns it into
// Minecraft model elements: only visible quads, every quad of a side culled with that side, so a buried port costs nothing.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fromST, toST, uvAt } from './render.mjs';

export const RAMP = {
  iron: ['#16130f', '#2b2620', '#443d35', '#625950', '#8d8274'], steel: ['#26292d', '#4a4f57', '#737981', '#9ba2a9', '#ced3d7'],
  stone: ['#3a3b3d', '#5b5c5f', '#7b7d80', '#96989a', '#b9bbbb'], brick: ['#3a1a13', '#6b2819', '#93392a', '#b45138', '#d47c5a'],
  copper: ['#4a1f12', '#8a4126', '#bb6539', '#dc8c58', '#f6bd8b'], orange: ['#5a200c', '#a8420f', '#df6618', '#f58f38', '#ffc878'],
  blue: ['#132a52', '#1f4c8c', '#2f74c4', '#5da2e6', '#b0d8fb'], yellow: ['#4d3606', '#96700f', '#dba91c', '#f7d146', '#fff2a6'],
  soot: ['#0b0a0a', '#171413', '#26211f', '#3b342f', '#564b42'], bone: ['#77705e', '#aaa38c', '#d6cfb8', '#ede8d6', '#fffdf2'],
  ember: ['#3a1206', '#7e2608', '#c24c12', '#ea7e26', '#fbb860'],
  white: ['#70767d', '#a3a9b0', '#cfd3d7', '#e6e9eb', '#fafbfb'], graph: ['#0d0e12', '#1b1d23', '#2a2d36', '#3f434f', '#5d6370'],
  bronze: ['#2e1710', '#5c3121', '#7f4730', '#9c5f41', '#c08763'],
  // hue-shifted metals of round 2: cool in the shade, warm in the light
  st: ['#1f232c', '#343b47', '#4d5762', '#68747c', '#87918f', '#adb1a5', '#d6d3c0'], gm: ['#141217', '#242027', '#393338', '#544b49', '#74685d', '#9c8b74', '#c9b798'],
  bl: ['#14203a', '#1d3860', '#2a558a', '#3c78b0', '#629fce', '#9cc8e2', '#dcebee'], or: ['#3a1713', '#692817', '#9f4216', '#d0661c', '#ea8f38', '#f7bd6b', '#fde6b4'],
  br: ['#2e1c10', '#563614', '#85591d', '#b5832c', '#dcaf4a', '#f3d67d', '#fff3c0'], iv: ['#4b4640', '#7d766a', '#aba491', '#d0c9b2', '#e9e3cd', '#f8f4e3', '#ffffff'],
  rd: ['#2c0d12', '#571419', '#8a1f1f', '#b93a2b', '#db6a45', '#f0a075', '#fbd3ae'], dk: ['#060608', '#0d0d11', '#16161b', '#212127', '#2f2f36', '#42424a', '#5a5a62'],
  deep: ['#17171a', '#27272c', '#3a3a41', '#50505a', '#6f6f7b'], cu: ['#2b1416', '#54231d', '#863c28', '#b55a37', '#dc8453', '#f4b482', '#ffe0bd'], vd: ['#1f3a38', '#33594f', '#4d7d6b', '#74a28a', '#a3c7ab'],
  gn: ['#0b2a1c', '#12472c', '#1c6b3c', '#2f9150', '#58b76a', '#97d993', '#d6f3c4'],
  brass: ['#3d2a0c', '#74551a', '#ab812d', '#d3aa4a', '#f3dc8c'],
};
// a half step ("st:3.5") is the tone between two steps: brushed marks and grime need less than a full one
export const rgb = (t) => { const [r, i] = t.split(':'), R = RAMP[r], k = Math.max(0, Math.min(R.length - 1, +i)), lo = Math.floor(k), at = (n, c) => parseInt(R[n].slice(c, c + 2), 16); return [1, 3, 5].map((c) => (k === lo ? at(lo, c) : Math.round(at(lo, c) + (at(lo + 1, c) - at(lo, c)) * (k - lo)))); };

export class Art {
  constructor(token = 'soot:0', depth = 0) { this.c = Array(256).fill(token); this.d = Array(256).fill(depth); }
  px(x, y, t, d) { if (x < 0 || y < 0 || x > 15 || y > 15) return this; if (t) this.c[y * 16 + x] = t; if (d != null) this.d[y * 16 + x] = d; return this; }
  rect(x, y, w, h, t, d) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.px(i, j, t, d); return this; }
  // lit from the top left, as vanilla: light top/left edge, dark bottom/right edge
  bevel(x, y, w, h, r, d, [hi, mid, lo] = [3, 2, 1]) {
    this.rect(x, y, w, h, `${r}:${mid}`, d); this.rect(x, y, w, 1, `${r}:${hi}`); this.rect(x, y, 1, h, `${r}:${hi}`);
    this.rect(x, y + h - 1, w, 1, `${r}:${lo}`); this.rect(x + w - 1, y, 1, h, `${r}:${lo}`); return this;
  }
  ring(x, y, w, h, t, r, d, [hi, mid, lo] = [3, 2, 1]) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const e = Math.min(i, j, w - 1 - i, h - 1 - j); if (e >= t) continue;
      const tl = Math.min(i, j) <= Math.min(w - 1 - i, h - 1 - j);
      this.px(x + i, y + j, `${r}:${e === 0 ? (tl ? hi : lo) : e === t - 1 && t > 1 ? mid : mid}`, d);
    } return this;
  }
  // rows of characters; legend: char -> token | [token, depth]
  map(x, y, rows, L) { rows.forEach((row, j) => [...row].forEach((ch, i) => { const v = L[ch]; if (v == null) return; Array.isArray(v) ? this.px(x + i, y + j, v[0], v[1]) : this.px(x + i, y + j, v); })); return this; }
  // painted contact shadow: a pixel just under or right of a higher one drops one step (vanilla has no real shadow)
  shadow() {
    const c = [...this.c];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const d = this.d[y * 16 + x], up = y ? this.d[(y - 1) * 16 + x] : d, le = x ? this.d[y * 16 + x - 1] : d;
      if (up < d || le < d) { const [r, i] = c[y * 16 + x].split(':'); this.c[y * 16 + x] = `${r}:${Math.max(0, i - 1)}`; }
    } return this;
  }
  png() { return pngOf(16, 16, (x, y) => rgb(this.c[y * 16 + x])); }
}
export function pngOf(w, h, at, alpha = false) {
    const n = alpha ? 4 : 3, row = w * n + 1, raw = Buffer.alloc(h * row); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) Buffer.from(at(x, y)).copy(raw, y * row + 1 + x * n);
    const chunk = (n, b) => { const o = Buffer.alloc(12 + b.length); o.writeUInt32BE(b.length); o.write(n, 4); b.copy(o, 8); o.writeUInt32BE(zlib.crc32(o.subarray(4, 8 + b.length)), 8 + b.length); return o; };
    const hd = Buffer.alloc(13); hd.writeUInt32BE(w); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = alpha ? 6 : 2;
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const NORMAL = { north: [0, 0, -1], south: [0, 0, 1], west: [-1, 0, 0], east: [1, 0, 0], up: [0, 1, 0], down: [0, -1, 0] };
const faceOf = (v) => Object.keys(NORMAL).find((k) => NORMAL[k].every((n, i) => Math.abs(n - v[i]) < 1e-6));
// quarter: only that 8x8 quarter of the drawing (0 top left .. 3 bottom right)
export function relief(dir, tex, art, quarter = null) {
  const inside = (x, y) => quarter == null || ((x > 7 ? 1 : 0) === quarter % 2 && (y > 7 ? 1 : 0) === quarter >> 1);
  const out = [], seen = Array.from({ length: 256 }, (_, i) => !inside(i & 15, i >> 4)), D = (x, y) => (x < 0 || y < 0 || x > 15 || y > 15 || !inside(x, y) ? null : art.d[y * 16 + x]);
  // deeper than its distance to the block edge, a pixel would cut into the relief of the next side (holes, flicker)
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (!art.open && !(art.deep && Math.min(x, y, 15 - x, 15 - y) > 1) && D(x, y) > Math.min(x, y, 15 - x, 15 - y)) throw new Error(`${tex} ${dir}: depth ${D(x, y)} at ${x},${y} reaches the next side`);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    if (seen[y * 16 + x]) continue;
    const d = D(x, y); let w = 1, h = 1;
    while (x + w < 16 && !seen[y * 16 + x + w] && D(x + w, y) === d) w++;
    for (let ok = true; ok && y + h < 16;) { for (let i = 0; i < w; i++) if (seen[(y + h) * 16 + x + i] || D(x + i, y + h) !== d) ok = false; if (ok) h++; }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) seen[(y + j) * 16 + x + i] = true;
    const x1 = x + w, y1 = y + h, deepest = (cells) => Math.max(d, ...cells.filter((v) => v != null));
    const R = (n) => [...Array(n).keys()];
    const walls = { left: deepest(R(h).map((j) => D(x - 1, y + j))), right: deepest(R(h).map((j) => D(x1, y + j))), top: deepest(R(w).map((i) => D(x + i, y - 1))), bottom: deepest(R(w).map((i) => D(x + i, y1))) };
    const back = Math.max(...Object.values(walls)), a = fromST[dir](x, y, d), b = fromST[dir](x1, y1, back);
    const el = { from: a.map((v, i) => Math.min(v, b[i])), to: a.map((v, i) => Math.max(v, b[i])), faces: {} };
    el.faces[dir] = { ...pick(dir, el, dir, [x, y, x1, y1]), texture: tex, cullface: dir };
    if (back > d) for (const [side, deep] of Object.entries(walls)) {
      if (deep <= d) continue;
      const o = fromST[dir](8, 8, 0), p = fromST[dir](...{ left: [7, 8], right: [9, 8], top: [8, 7], bottom: [8, 9] }[side], 0), n = faceOf(p.map((v, i) => v - o[i]));
      const strip = { left: [x, y, x + 1, y1], right: [x1 - 1, y, x1, y1], top: [x, y, x1, y + 1], bottom: [x, y1 - 1, x1, y1] }[side];
      el.faces[n] = { ...pick(n, el, dir, strip), texture: tex, cullface: dir };
    }
    out.push(el);
  }
  return out;
}
// uv + rotation of a quad so that each corner samples the drawing at its own projected place, clamped to `box`
function pick(face, el, dir, [u0, v0, u1, v1]) {
  const c = [toST[face](el.from), toST[face](el.to)], d = { north: el.from[2], south: 16 - el.to[2], west: el.from[0], east: 16 - el.to[0], up: 16 - el.to[1], down: el.from[1] }[face];
  const s0 = Math.min(c[0][0], c[1][0]), s1 = Math.max(c[0][0], c[1][0]), t0 = Math.min(c[0][1], c[1][1]), t1 = Math.max(c[0][1], c[1][1]);
  const want = (s, t) => { const [a, b] = toST[dir](fromST[face](s0 + (s1 - s0) * s, t0 + (t1 - t0) * t, d)); return [Math.max(u0, Math.min(u1, a)), Math.max(v0, Math.min(v1, b))]; };
  let best, err = 1e9;
  for (const rot of [0, 90]) for (const uv of [[u0, v0, u1, v1], [u1, v0, u0, v1], [u0, v1, u1, v0], [u1, v1, u0, v0]]) {
    let e = 0; for (const [s, t] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const w = want(s, t), g = uvAt(uv, rot, s, t); if (u1 - u0 > 1 || face === dir) e += Math.abs(w[0] - g[0]); if (v1 - v0 > 1 || face === dir) e += Math.abs(w[1] - g[1]); }
    if (e < err - 1e-6) { err = e; best = rot ? { uv, rotation: rot } : { uv }; }
  }
  return best;
}

export const SIDES = ['north', 'south', 'west', 'east', 'up', 'down'];
export class Pack {
  constructor(root, ns) { this.root = root; this.ns = ns; this.models = new Map(); fs.rmSync(path.join(root, ns), { recursive: true, force: true }); }
  tex(name, art) { const f = path.join(this.root, this.ns, 'textures/block', `${name}.png`); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, art.png()); return `${this.ns}:block/${name}`; }
  // faces: { all | side | end | north | ... : Art }
  block(name, faces) {
    const textures = {}, elements = [], names = new Map();
    for (const s of SIDES) {
      const a = faces[s] || (s === 'up' || s === 'down' ? faces.end : faces.side) || faces.all;
      if (!names.has(a)) { const k = Object.keys(faces).find((q) => faces[q] === a); names.set(a, k); textures[k] = this.tex(`${name}_${k}`, a); }
      elements.push(...relief(s, `#${names.get(a)}`, a));
    }
    textures.particle = Object.values(textures)[0];
    const f = path.join(this.root, this.ns, 'models/block', `${name}.json`); fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify({ parent: 'minecraft:block/block', textures, elements }));
    this.models.set(name, elements.reduce((n, e) => n + Object.keys(e.faces).length, 0));
    return `${this.ns}:block/${name}`;
  }
  // Connected casing. paint(kind) draws the 5 compact tiles: single | vertical | horizontal | inner | full; each
  // 8x8 quarter of a face picks one of them from its two edge neighbours and the diagonal.
  connected(name, paint) {
    const tiles = Object.fromEntries(['single', 'vertical', 'horizontal', 'inner', 'full'].map((k) => [k, paint(k)])), cache = new Map();
    const face = (dir, l) => {
      const Q = [[l.u, l.l, l.ul], [l.u, l.r, l.ur], [l.d, l.l, l.dl], [l.d, l.r, l.dr]].map(([v, h, c]) => (v && h ? (c ? 'full' : 'inner') : v ? 'vertical' : h ? 'horizontal' : 'single'));
      const key = `${dir}/${Q}`; if (cache.has(key)) return cache.get(key);
      const a = new Art(); a.open = true; for (let i = 0; i < 256; i++) { const t = tiles[Q[(i >> 4 > 7 ? 2 : 0) + ((i & 15) > 7 ? 1 : 0)]]; a.c[i] = t.c[i]; a.d[i] = t.d[i]; }
      const id = `${name}/${Q.map((q) => q[0]).join('')}`, m = { textures: { t: this.tex(id, a) }, elements: relief(dir, '#t', a) }; cache.set(key, m); return m;
    };
    const fn = (w, b) => SIDES.map((dir) => {
      const o = fromST[dir](8, 8, 0), step = (s, t) => { const p = fromST[dir](8 + s, 8 + t, 0); return p.map((v, i) => v - o[i]); }, n = NORMAL[dir];
      const on = (s, t) => { const q = step(s, t), c = [b.x + q[0], b.y + q[1], b.z + q[2]]; return w.at(...c)?.group === b.group && !w.full(c[0] + n[0], c[1] + n[1], c[2] + n[2]); };
      return { model: face(dir, { u: on(0, -1), d: on(0, 1), l: on(-1, 0), r: on(1, 0), ul: on(-1, -1), ur: on(1, -1), dl: on(-1, 1), dr: on(1, 1) }) };
    });
    // the same tiles for the mod's `arffornia:connected` loader (client/model/ConnectedModel in Arffornia_Mods)
    const ids = {}; for (const [t, a] of Object.entries(tiles)) { a.open = true; ids[t] = this.tex(`${name}_${t}`, a); }
    const f = path.join(this.root, this.ns, 'models/block', `${name}.json`); fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, JSON.stringify({ parent: 'minecraft:block/block', loader: 'arffornia:connected', textures: { particle: ids.single }, tiles: Object.entries(tiles).map(([t, a]) => [0, 1, 2, 3].map((q) => ({ textures: { t: ids[t], particle: ids[t] }, elements: SIDES.flatMap((s) => relief(s, '#t', a, q)) }))) }));
    return fn;
  }
}
