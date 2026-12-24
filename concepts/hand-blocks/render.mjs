// Offline render of Minecraft block models (the same JSON the game loads) with vanilla face shading and
// smooth-lighting AO, on the CPU: no game client, no GPU. MC_ASSETS = folder holding extracted `<ns>/{models,textures}`.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

export const DIRS = { north: [0, 0, -1], south: [0, 0, 1], west: [-1, 0, 0], east: [1, 0, 0], up: [0, 1, 0], down: [0, -1, 0] };
const SHADE = { north: 0.8, south: 0.8, west: 0.6, east: 0.6, up: 1, down: 0.5 };
// block-space point -> the face's own 2D frame (u to the right, v down, 0..16), and back
export const toST = { north: ([x, y]) => [16 - x, 16 - y], south: ([x, y]) => [x, 16 - y], west: ([, y, z]) => [z, 16 - y], east: ([, y, z]) => [16 - z, 16 - y], up: ([x, , z]) => [x, z], down: ([x, , z]) => [x, 16 - z] };
export const fromST = { north: (s, t, d) => [16 - s, 16 - t, d], south: (s, t, d) => [s, 16 - t, 16 - d], west: (s, t, d) => [d, 16 - t, s], east: (s, t, d) => [16 - d, 16 - t, 16 - s], up: (s, t, d) => [s, 16 - d, t], down: (s, t, d) => [s, d, 16 - t] };
export const uvAt = ([u0, v0, u1, v1], rot, s, t) => {
  const [a, b] = { 0: [s, t], 90: [t, 1 - s], 180: [1 - s, 1 - t], 270: [1 - t, s] }[rot || 0];
  return [u0 + (u1 - u0) * a, v0 + (v1 - v0) * b];
};

const texCache = new Map();
export function readPng(file) {
  if (texCache.has(file)) return texCache.get(file);
  const [w, h] = execFileSync('magick', ['identify', '-format', '%w %h', `${file}[0]`]).toString().split(' ').map(Number);
  const t = { file, w, h, d: execFileSync('magick', [file, '-colorspace', 'sRGB', '-depth', '8', 'RGBA:-'], { maxBuffer: 1 << 28 }) };
  if (h > w && fs.existsSync(`${file}.mcmeta`)) { t.h = w; t.frames = h / w; }
  texCache.set(file, t); return t;
}

export class Assets {
  constructor(roots) { this.roots = roots; this.models = new Map(); }
  find(id, kind, ext) {
    const [ns, p] = id.includes(':') ? id.split(':') : ['minecraft', id];
    for (const r of this.roots) { const f = path.join(r, ns, kind, p + ext); if (fs.existsSync(f)) return f; }
    throw new Error(`missing ${kind} ${id}`);
  }
  model(id) {
    if (this.models.has(id)) return this.models.get(id);
    const j = JSON.parse(fs.readFileSync(this.find(id, 'models', '.json')));
    const up = j.parent && !/builtin/.test(j.parent) ? this.model(j.parent) : { textures: {}, elements: [] };
    const m = { textures: { ...up.textures, ...j.textures }, elements: j.elements || up.elements };
    this.models.set(id, m); return m;
  }
  tex(m, ref) { let r = ref; while (r?.startsWith('#')) r = m.textures[r.slice(1)]; return readPng(this.find(r, 'textures', '.png')); }
}

const rotY = ([x, y, z], n) => { for (let i = 0; i < n; i++) [x, z] = [16 - z, x]; return [x, y, z]; };
const dirY = (d, n) => { const o = ['north', 'east', 'south', 'west'], i = o.indexOf(d); return i < 0 ? d : o[(i + n) % 4]; };
const rotX = ([x, y, z], n) => { for (let i = 0; i < n; i++) [y, z] = [z, 16 - y]; return [x, y, z]; };
const dirX = (d, n) => { const o = ['up', 'north', 'down', 'south'], i = o.indexOf(d); return i < 0 ? d : o[(i + n) % 4]; };

export class World {
  constructor(assets) { this.a = assets; this.b = new Map(); this.quads = []; }
  // spec: { model | connected, facing (quarter turns y), rx, full (occludes), tint, group }
  set(x, y, z, spec) { this.b.set(`${x},${y},${z}`, { x, y, z, full: true, ...spec }); return this; }
  at(x, y, z) { return this.b.get(`${x},${y},${z}`); }
  full(x, y, z) { return y < 0 || !!this.at(x, y, z)?.full; }
  bake() {
    for (const b of this.b.values()) {
      const parts = b.connected ? b.connected(this, b) : b.models || [b.model];
      for (const p of parts) this.bakeModel(b, typeof p === 'string' ? { model: p } : p);
    }
  }
  bakeModel(b, { model, facing = b.facing || 0, rx = b.rx || 0 }) {
    const m = typeof model === 'string' ? this.a.model(model) : model;
    for (const e of m.elements) for (const [dir, f] of Object.entries(e.faces)) {
      const cull = f.cullface && dirY(dirX(f.cullface, rx), facing), n = dirY(dirX(dir, rx), facing);
      if (cull) { const c = DIRS[cull]; if (this.full(b.x + c[0], b.y + c[1], b.z + c[2])) continue; }
      const [x0, y0, z0] = e.from, [x1, y1, z1] = e.to;
      const d = { north: z0, south: 16 - z1, west: x0, east: 16 - x1, up: 16 - y1, down: y0 }[dir];
      const a = toST[dir]([x0, y0, z0]), c = toST[dir]([x1, y1, z1]);
      const s0 = Math.min(a[0], c[0]), s1 = Math.max(a[0], c[0]), t0 = Math.min(a[1], c[1]), t1 = Math.max(a[1], c[1]);
      const uv = f.uv || [s0, t0, s1, t1];
      const v = [[0, 0], [0, 1], [1, 1], [1, 0]].map(([s, t]) => {
        let p = fromST[dir](s0 + (s1 - s0) * s, t0 + (t1 - t0) * t, d);
        if (e.rotation) p = spin(p, e.rotation);
        p = rotY(rotX(p, rx), facing);
        const q = uvAt(uv, f.rotation, s, t);
        return { p: [b.x + p[0] / 16, b.y + p[1] / 16, b.z + p[2] / 16], uv: [q[0] / 16, q[1] / 16], ao: e.shade === false || m.ao === false ? 1 : this.ao(b, n, p) };
      });
      this.quads.push({ v, tex: this.a.tex(m, f.texture), k: e.shade === false ? 1 : SHADE[n], tint: f.tintindex != null ? b.tint : null, light: e.neoforge_data?.block_light || 0 });
    }
  }
  // vanilla smooth lighting: brightness of the 4 cells touching the corner in the layer in front of the face
  ao(b, n, p) {
    const N = DIRS[n], ax = [0, 1, 2].filter((i) => !N[i]), c = [b.x + N[0], b.y + N[1], b.z + N[2]];
    const corner = (i, j) => { const at = (di, dj) => { const q = [...c]; q[ax[0]] += di; q[ax[1]] += dj; return this.full(...q) ? 0.2 : 1; }; const e1 = at(i, 0), e2 = at(0, j); return (at(0, 0) + e1 + e2 + (e1 < 1 && e2 < 1 ? 0.2 : at(i, j))) / 4; };
    const f = p[ax[0]] / 16, g = p[ax[1]] / 16;
    return corner(-1, -1) * (1 - f) * (1 - g) + corner(1, -1) * f * (1 - g) + corner(-1, 1) * (1 - f) * g + corner(1, 1) * f * g;
  }
  box(p0, size, uvo, tex, scale, k = 1, turn = 0, pivot = p0) { // entity cuboid with the skin layout
    const [w, h, d] = size, [u, v] = uvo;
    const F = { north: [u + d, v + d, w, h], south: [u + 2 * d + w, v + d, w, h], east: [u, v + d, d, h], west: [u + d + w, v + d, d, h], up: [u + d, v, w, d], down: [u + d + w, v, w, d] };
    const c = Math.cos(turn), s = Math.sin(turn), S = { north: 0.92, south: 0.72, west: 0.78, east: 0.7, up: 1, down: 0.5 };
    for (const [dir, [fu, fv, fw, fh]] of Object.entries(F)) {
      const vs = [[0, 0], [0, 1], [1, 1], [1, 0]].map(([a, b]) => {
        let q = { north: [w - a * w, h - b * h, 0], south: [a * w, h - b * h, d], west: [0, h - b * h, a * d], east: [w, h - b * h, d - a * d], up: [w - a * w, h, d - b * d], down: [w - a * w, 0, d - b * d] }[dir];
        const X = p0[0] + q[0] * scale - pivot[0], Z = p0[2] + q[2] * scale - pivot[2];
        return { p: [pivot[0] + X * c - Z * s, p0[1] + q[1] * scale, pivot[2] + X * s + Z * c], uv: [(fu + a * fw) / 64, (fv + b * fh) / 64], ao: 1 };
      });
      this.quads.push({ v: vs, tex, k: S[dir] * k, tint: null });
    }
  }
  // a Blockbench machine (rest pose), its origin placed at [x, z]; turned 180 degrees so its front faces north
  // skip: a pattern on the names of parts to leave out
  bbmodel(file, x, z, skip = null) {
    const m = JSON.parse(fs.readFileSync(file)), t = readPng(file.replace(/\.bbmodel$/, '.png')), g = -1;
    for (const e of m.elements) for (const [dir, f] of Object.entries(e.faces)) {
      if (skip?.test(e.name) || f.texture == null || e.visibility === false) continue;
      const lo = e.from.map((v, i) => Math.min(v, e.to[i])), hi = e.from.map((v, i) => Math.max(v, e.to[i])), a = toST[dir](lo), c = toST[dir](hi);
      const d = { north: lo[2], south: 16 - hi[2], west: lo[0], east: 16 - hi[0], up: 16 - hi[1], down: lo[1] }[dir], r = (e.rotation || [0, 0, 0]).map((k) => k * Math.PI / 180), o = e.origin || [0, 0, 0];
      const turn = (p) => { let [X, Y, Z] = p; [Y, Z] = [Y * Math.cos(r[0]) - Z * Math.sin(r[0]), Y * Math.sin(r[0]) + Z * Math.cos(r[0])]; [X, Z] = [X * Math.cos(r[1]) + Z * Math.sin(r[1]), Z * Math.cos(r[1]) - X * Math.sin(r[1])]; return [X * Math.cos(r[2]) - Y * Math.sin(r[2]), X * Math.sin(r[2]) + Y * Math.cos(r[2]), Z]; };
      const s0 = Math.min(a[0], c[0]), s1 = Math.max(a[0], c[0]), t0 = Math.min(a[1], c[1]), t1 = Math.max(a[1], c[1]), n = turn(DIRS[dir]);
      const k = (n[1] > 0 ? 1 : 0.5) * n[1] ** 2 + 0.6 * n[0] ** 2 + 0.8 * n[2] ** 2;
      this.quads.push({ tex: t, k, tint: null, v: [[0, 0], [0, 1], [1, 1], [1, 0]].map(([s, q]) => { const p = turn(sub(fromST[dir](s0 + (s1 - s0) * s, t0 + (t1 - t0) * q, d), o)).map((v, i) => v + o[i]), w = uvAt(f.uv, f.rotation, s, q); return { p: [x + g * p[0] / 16, p[1] / 16, z + g * p[2] / 16], uv: [w[0] / m.resolution.width, w[1] / m.resolution.height], ao: 1 }; }) });
    }
    return this;
  }
  player(x, z, turn = 0) {
    const t = readPng(this.a.find('minecraft:entity/player/wide/steve', 'textures', '.png')), s = 0.9375 / 16, pv = [x, 0, z];
    const part = (px, py, pz, size, uv) => this.box([x + px * s, py * s, z + pz * s], size, uv, t, s, 1, turn, pv);
    part(-4, 24, -4, [8, 8, 8], [0, 0]); part(-4, 12, -2, [8, 12, 4], [16, 16]);
    part(4, 12, -2, [4, 12, 4], [40, 16]); part(-8, 12, -2, [4, 12, 4], [32, 48]);
    part(0, 0, -2, [4, 12, 4], [0, 16]); part(-4, 0, -2, [4, 12, 4], [16, 48]);
    return this;
  }
}
function spin(p, { origin: o, axis, angle }) {
  const r = angle * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), [x, y, z] = p.map((v, i) => v - o[i]);
  const q = axis === 'x' ? [x, y * c - z * s, y * s + z * c] : axis === 'y' ? [x * c + z * s, y, z * c - x * s] : [x * c - y * s, x * s + y * c, z];
  return q.map((v, i) => v + o[i]);
}

const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export function draw(world, { eye, at, fov = 50, size = [1280, 720], ss = 2, sky = [[122, 166, 238], [196, 215, 246]], cvd = false, frame = 0 }, out) {
  const W = size[0] * ss, H = size[1] * ss, col = new Uint8Array(W * H * 3), zb = new Float32Array(W * H);
  const f = norm(sub(at, eye)), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), k = H / 2 / Math.tan(fov * Math.PI / 360);
  for (let y = 0; y < H; y++) { const q = Math.min(1, Math.max(0, y / H * 1.5)); for (let x = 0; x < W; x++) for (let i = 0; i < 3; i++) col[(y * W + x) * 3 + i] = sky[0][i] + (sky[1][i] - sky[0][i]) * q; }
  for (const Q of world.quads) {
    let P = Q.v.map((v) => { const d = sub(v.p, eye); return [dot(d, r), dot(d, u), dot(d, f), v.uv[0], v.uv[1], v.ao]; });
    const np = []; // near clip
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], N = 0.05; if (a[2] > N) np.push(a); if ((a[2] > N) !== (b[2] > N)) { const t = (N - a[2]) / (b[2] - a[2]); np.push(a.map((v, j) => v + (b[j] - v) * t)); } }
    if (np.length < 3) continue;
    const S = np.map((p) => [W / 2 + p[0] / p[2] * k, H / 2 - p[1] / p[2] * k, 1 / p[2], p[3] / p[2], p[4] / p[2], p[5] / p[2]]);
    for (let i = 1; i + 1 < S.length; i++) tri(S[0], S[i], S[i + 1], Q);
  }
  function tri(a, b, c, { tex, k: shade, tint }) {
    const ar = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (ar >= 0) return; // back face
    const step = tex.frames ? (typeof frame === 'function' ? frame(tex) : frame) % tex.frames : 0;
    const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
    const y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const X = x + 0.5, Y = y + 0.5;
      const wb = ((X - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (Y - a[1])) / ar, wc = ((b[0] - a[0]) * (Y - a[1]) - (X - a[0]) * (b[1] - a[1])) / ar, wa = 1 - wb - wc;
      if (wa < -1e-7 || wb < -1e-7 || wc < -1e-7) continue;
      const iz = wa * a[2] + wb * b[2] + wc * c[2], o = y * W + x; if (iz <= zb[o]) continue;
      const uu = (wa * a[3] + wb * b[3] + wc * c[3]) / iz, vv = (wa * a[4] + wb * b[4] + wc * c[4]) / iz, l = (wa * a[5] + wb * b[5] + wc * c[5]) / iz * shade;
      const tx = Math.min(tex.w - 1, Math.max(0, Math.floor(uu * tex.w))), ty = Math.min(tex.h - 1, Math.max(0, Math.floor(vv * tex.h))), q = ((ty + step * tex.h) * tex.w + tx) * 4;
      if (tex.d[q + 3] < 26) continue;
      zb[o] = iz; for (let i = 0; i < 3; i++) col[o * 3 + i] = tex.d[q + i] * l * (tint ? tint[i] / 255 : 1);
    }
  }
  if (cvd) { // deuteranopia, Machado 2009, severity 1, in linear light
    const M = [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.01182, 0.04294, 0.968881]], L = Array.from({ length: 256 }, (_, i) => (i / 255) ** 2.2);
    for (let o = 0; o < col.length; o += 3) { const v = [L[col[o]], L[col[o + 1]], L[col[o + 2]]]; for (let i = 0; i < 3; i++) col[o + i] = 255 * Math.min(1, Math.max(0, dot(M[i], v))) ** (1 / 2.2); }
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  execFileSync('magick', ['-size', `${W}x${H}`, '-depth', '8', 'RGB:-', '-filter', 'box', '-resize', `${size[0]}x${size[1]}`, out], { input: Buffer.from(col.buffer), maxBuffer: 1 << 28 });
}
