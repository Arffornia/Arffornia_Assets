// The small world round the detector: two players and a tree. px, 16 = 1 block, y up.
import { Model } from '../../tools/da/kit.mjs';
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const rnd = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 974634777) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export const px = (fn) => ({ paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.put(x, y, hex(fn(x, y, c))); } });
export const made = {};
export const slim = (m) => ({
  r: [m.resolution.width, m.resolution.height], tex: m.textures[0].source, glow: m.glow,
  e: Object.fromEntries(m.elements.map((e) => [e.uuid, [e.name, e.from, e.to, e.origin, e.rotation || 0, Object.fromEntries(Object.entries(e.faces).filter(([, f]) => f.texture !== null).map(([k, f]) => [k, f.uv]))]])), o: m.outliner,
});
export function make(id, meta, build) { const b = new Model(id, { footprint: [1, 1], height: 2, texelsPerBlock: 16, ...meta }); build(b); made[id] = b.build().bbmodel; }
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
