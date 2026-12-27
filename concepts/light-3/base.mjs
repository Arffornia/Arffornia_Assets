// Shared by the three blocks: paints, builders and the small world around them. px, 16 = 1 block, y up.
import { Model } from '../../tools/da/kit.mjs';
import * as K from '../../tools/pix/kit.mjs';
import { density } from '../../tools/pix/density.mjs';
import { hsh } from '../../tools/pix/pix.mjs';
import { bolt } from '../hand-blocks/v3/material.mjs';

export { K };
export const { metal, rivets, plated } = K;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const rnd = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 974634777) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const px = (fn) => ({ paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.put(x, y, hex(fn(x, y, c))); } });
export const made = {}, info = {};
export function make(id, meta, build) {
  const b = new Model(id, { footprint: [1, 1], height: 2, texelsPerBlock: 16, ...meta }); build(b);
  const m = b.build().bbmodel, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const e of m.elements) if (!e.rotation) e.from.forEach((v, i) => { lo[i] = Math.min(lo[i], v); hi[i] = Math.max(hi[i], e.to[i]); });
  made[id] = m; info[id] = { cubes: m.elements.length, size: hi.map((v, i) => +((v - lo[i]) / 16).toFixed(2)), density: density(m) };
}

// Modern sheet: large plates with a fine joint, here a louvre, there a hatch, few bolts. `step`: the size of a plate
export const sheet = (step = 12, seed = 0) => (s, face, c) => {
  if (Math.min(s.w, s.h) < 5) { if (Math.max(s.w, s.h) > 9) rivets(6)(s); return; }
  const nx = Math.max(1, Math.round(s.w / step)), ny = Math.max(1, Math.round(s.h / step)), S = (c?.seed || 0) + seed + face.length * 7;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const x0 = Math.round((i * s.w) / nx), x1 = Math.round(((i + 1) * s.w) / nx), y0 = Math.round((j * s.h) / ny), y1 = Math.round(((j + 1) * s.h) / ny), w = x1 - x0, h = y1 - y0, r = (k) => hsh(i, j, S + k);
    s.shr(x0, y0, w, h, (r(1) - 0.5) * 0.9); if (i < nx - 1) s.shr(x1 - 1, y0, 1, h, -1.3); if (j < ny - 1) s.shr(x0, y1 - 1, w, 1, -1.3); if (i) s.shr(x0, y0, 1, h - 1, 0.5); if (j) s.shr(x0, y0, w - 1, 1, 0.5);
    const kind = r(2);
    if (w > 8 && h > 7 && kind < 0.34) for (let q = 0; q < Math.min(3, (h - 4) >> 1); q++) s.shr(x0 + 2, y0 + 2 + q * 2, w - 5, 1, -1.7);
    else if (w > 8 && h > 8 && kind < 0.62) { s.shr(x0 + 2, y0 + 2, w - 5, 1, -1.1).shr(x0 + 2, y0 + 3, 1, h - 6, -1.1).shr(x0 + 3, y0 + h - 4, w - 6, 1, 0.8).shr(x0 + w - 4, y0 + 3, 1, h - 6, 0.8); bolt(s, x0 + 4, y0 + 4); }
    else if (w > 6 && h > 6) { bolt(s, x0 + 1, y0 + 1); bolt(s, x0 + w - 3, y0 + 1); bolt(s, x0 + 1, y0 + h - 4); bolt(s, x0 + w - 3, y0 + h - 4); }
  }
};
export const silver = (ox, oy, L) => px((x, y, c) => {
  if (c.face !== 'south') return '#7d97a6';
  const X = x + ox, Y = y + oy, d = X * 0.8 + Y, sky = Y / L; if (x === c.w - 1 || y === c.h - 1) return '#6f93a8'; if (x === 0 || y === 0) return '#f7fdff';
  const k = ((d % 31) + 31) % 31; if (k < 4) return '#f4fcff'; if (k < 5) return '#d8edf6'; if (k > 11 && k < 13) return '#dcf0f8';
  return sky < 0.35 ? '#a9d0e6' : sky < 0.62 ? '#bcdcea' : sky < 0.7 ? '#93b29a' : '#a5bfa3';
});
// metal that the light has heated, pale where the ray lands. y is the height on the machine
const HEAT = ['#3a1f1b', '#6b2a1c', '#a63d1a', '#d9641f', '#f39a3c', '#ffcf7a'];
export const heat = (mid = 24, reach = 13, o = {}) => px((x, y, c) => {
  const Y = c.side ? c.y1 - y - 0.5 : (c.y0 + c.y1) / 2, k = 5.2 * (1 - Math.abs(Y - mid) / reach) + (o.calm ? (y === 0 ? 0.6 : y === c.h - 1 ? -0.8 : 0) : (rnd(x >> 1, y >> 2, c.seed) - 0.5) * 0.9), tube = o.tubes && c.side ? x % 3 : 1;
  return HEAT[Math.max(0, Math.min(5, Math.round(k - (tube === 0 ? 2.2 : tube === 2 ? 0.8 : 0))))];
});

// turned metal: rings that follow the radius, for the top of a wheel
export const turned = (ramp, level, deco) => { const m = metal(ramp, level, deco), t = metal(ramp, level, (s) => { s.rect(0, 0, s.w, s.h, `${ramp}:${level + 0.4}`); for (let y = 0; y < s.h; y++) s.shr(0, y, s.w, 1, [0.6, 0, 0, -1][(s.h - 1 - y) % 4]); }); return { paint: (c) => (c.face === 'up' ? t : m).paint(c) }; };

// a wheel of plates round an axis, r0 to r1
export function wheel(b, n, axis, [cx, cy, cz], r0, r1, len, sides, mats, o = {}) {
  const w = 2 * r1 * Math.tan(Math.PI / sides), k = 360 / sides;
  for (let i = 0; i < sides; i++) {
    if (o.skip?.(i)) continue; const a = i * k + (o.spin || 0), L = len / 2 - (i % 2) * 0.12, m = Array.isArray(mats) ? mats[i % mats.length] : mats;
    const at = axis === 'z' ? [[cx - w / 2, cy + r0, cz - L], [cx + w / 2, cy + r1, cz + L], [0, 0, a]] : axis === 'x' ? [[cx - L, cy + r0, cz - w / 2], [cx + L, cy + r1, cz + w / 2], [a, 0, 0]] : [[cx - w / 2, cy - L, cz + r0], [cx + w / 2, cy + L, cz + r1], [0, a, 0]];
    b.box(`${n}#${i}`, at[0], at[1], m, { origin: [cx, cy, cz], rotation: a ? at[2] : undefined });
  }
}
// parts standing round a vertical axis, one every 360 / count degrees
export const around = (b, n, [x, y, z], r0, r1, w, h, count, mat, o = {}) => { for (let i = 0; i < count; i++) { const a = (o.spin || 0) + (i * 360) / count, m = typeof mat === 'function' ? mat(i) : mat; b.box(`${n}#${i}`, [x - w / 2, y, z + r0], [x + w / 2, y + h, z + r1], m, { origin: [x, y, z], rotation: a ? [0, a, 0] : undefined }); } };
// a box without the parts that lie in `holes`
export function carve(b, n, from, to, mat, holes) {
  let list = [[from, to]];
  for (const [f, t] of holes) list = list.flatMap(([a, c]) => {
    if (a.some((v, i) => v >= t[i] - 1e-6 || c[i] <= f[i] + 1e-6)) return [[a, c]];
    const out = [], lo = [...a], hi = [...c];
    for (const i of [1, 2, 0]) { if (lo[i] < f[i]) { const q = [...hi]; q[i] = f[i]; out.push([[...lo], q]); lo[i] = f[i]; } if (hi[i] > t[i]) { const q = [...lo]; q[i] = t[i]; out.push([q, [...hi]]); hi[i] = t[i]; } }
    return out;
  });
  list.forEach(([a, c], i) => b.box(list.length > 1 ? `${n}#${i}` : n, a, c, mat));
}

// ------------------------------------------------------------------ the world
make('yard', { footprint: [9, 7] }, (b) => K.floor(b, 'floor', { variant: 'slabs' }));
const SKIN = '#c08e6b';
const player = (id, shirt, trousers, hair) => make(id, {}, (b) => {
  const cloth = ([a, c, d]) => px((x, y, q) => (y === q.h - 1 ? d : rnd(x, y, q.seed) < 0.18 ? c : a));
  b.box('leg1', [-3.8, 0, -1.9], [-0.05, 11, 1.9], cloth(trousers)); b.box('leg2', [0.05, 0, -1.9], [3.8, 11, 1.9], cloth(trousers)); b.box('body', [-3.8, 11, -1.9], [3.8, 22, 1.9], cloth(shirt));
  for (const s of [-1, 1]) b.group(`arm${s}`, [s * 5.6, 21, 0], () => { b.box(`sleeve${s}`, [s * 3.8, 16, -1.8], [s * 7.2, 22, 1.8], cloth(shirt)); b.box(`hand${s}`, [s * 3.8, 11, -1.8], [s * 7.2, 16, 1.8], px((x, y) => (rnd(x, y, 3) < 0.4 ? '#b98462' : SKIN))); });
  b.group('head', [0, 22, 0], () => b.box('skull', [-3.8, 22, -3.8], [3.8, 29.6, 3.8], px((x, y, q) => (q.face === 'up' || y < 2 || (q.face !== 'south' && y < 6) ? hair : q.face === 'south' && y === 4 && (x === 1 || x === 6) ? '#ffffff' : q.face === 'south' && y === 4 && (x === 2 || x === 5) ? '#3b4f8f' : q.face === 'south' && y === 6 && x > 2 && x < 5 ? '#8d5a45' : SKIN))));
});
player('alix', ['#e07a2a', '#c9661d', '#a14f14'], ['#3c4b7a', '#334069', '#262f4d'], '#4a2f1d'); player('sam', ['#2f9c92', '#26857c', '#1b655e'], ['#5a5560', '#4b4751', '#37343c'], '#22181a');
const LEAF = ['#3f7f33', '#4b8f3b', '#36702c', '#58a046'], leaf = px((x, y, c) => LEAF[Math.floor(rnd(x, y, c.seed) * 4)]), bark = px((x, y) => (x % 3 === 0 ? '#5a4128' : rnd(x, y, 5) < 0.2 ? '#7d5f3e' : '#6b4f31'));
make('tree', { footprint: [5, 5], height: 6 }, (b) => { b.box('trunk', [-7, 0, -7], [7, 58, 7], bark); b.box('l1', [-38, 42, -38], [38, 68, 38], leaf); b.box('l2', [-24, 68, -24], [24, 92, 24], leaf); });
const puff = px((x, y, c) => (c.face === 'up' ? '#ffffff' : c.face === 'down' ? '#cfd6da' : rnd(x, y, 3) < 0.25 ? '#e2e8ea' : '#f1f5f6'));
make('steam', {}, (b) => [[0, 1, 0, 1.6], [1, 5, -0.6, 2.2], [2.6, 10, 0.8, 2.9], [5, 16, -1, 3.4], [2, 15, 2, 1.9], [8, 23, 0.6, 2.8]].forEach(([x, y, z, r], i) => b.box(`p${i}`, [x - r, y - r, z - r], [x + r, y + r, z + r], puff)));

export const models = () => Object.fromEntries(Object.entries(made).map(([id, m]) => [id, {
  r: [m.resolution.width, m.resolution.height], tex: m.textures[0].source,
  e: Object.fromEntries(m.elements.map((e) => [e.uuid, [e.name, e.from, e.to, e.origin, e.rotation || 0, Object.fromEntries(Object.entries(e.faces).filter(([, f]) => f.texture !== null).map(([k, f]) => [k, f.uv]))]])), o: m.outliner,
}]));
make('perch', { footprint: [1, 1], height: 9 }, (b) => { for (let y = 0; y < 9; y++) b.box(`p${y}`, [-8, y * 16, -8], [8, y * 16 + 16, 8], px((x, Y) => (x === 0 || Y === 0 ? '#a9977a' : x === 15 || Y === 15 ? '#6d5c45' : rnd(x >> 1, Y, y) < 0.3 ? '#94815f' : '#8a7657'))); });
