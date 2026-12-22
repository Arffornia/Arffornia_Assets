// Shared kit for the vessel and press concepts: the accepted Smelter's finish (large calm areas, wear on edges only)
// with the Assembler's orange livery. Units px, 16 px = 1 block, front = +z.
import { addRamp, hsh, RAMPS, GLOW, mat as plainMat } from '../../tools/pix/pix.mjs';

addRamp('gun', ['#16130f', '#2b2620', '#403a32', '#5b5248', '#80766a'], null);
addRamp('redbrick', ['#3a1a13', '#6b2819', '#93392a', '#b45138', '#d47c5a'], null);
addRamp('stone', ['#2c2d2f', '#48494c', '#66686b', '#85878a', '#aaacae'], null);
addRamp('sig', ['#5a200c', '#ad4314', '#e36a1e', '#f28a36', '#ffc068'], null);
addRamp('cu', ['#4a1f12', '#8a4126', '#bf6a3c', '#dc8c58', '#f6bd8b'], null);
addRamp('steelb', ['#26292d', '#434850', '#676d75', '#8b929a', '#bcc2c8'], null);
addRamp('brass', ['#3d2a0c', '#6e5018', '#a37a2a', '#c9a043', '#ead07a'], null);
addRamp('timber', ['#33210f', '#57391d', '#7d582c', '#9c753c', '#bd955a'], null);
addRamp('soot', ['#0e0c0b', '#1a1614', '#282220', '#3b322d', '#54483f'], null);
addRamp('fire', ['#5c1c04', '#b4460c', '#f2801c', '#ffb948', '#ffeeb8'], null);
addRamp('glue', ['#5a3208', '#97590f', '#cf8a1e', '#e9b03f', '#fbdc88'], null);
addRamp('brine', ['#1d4a55', '#2f707c', '#4d98a1', '#7dbdc0', '#c4e6e2'], null);
addRamp('salt', ['#8f959b', '#bcc2c6', '#dde1e3', '#eef1f2', '#ffffff'], null);
addRamp('bone', ['#7d745c', '#aca184', '#d3c9ab', '#ebe4cc', '#fbf8ea'], null);
addRamp('water', ['#16345a', '#24508a', '#3a6fb4', '#6296d2', '#a5c8ee'], null);
addRamp('phen', ['#2e1508', '#54290f', '#7e431b', '#a5622c', '#cd8d4e'], null);
addRamp('hotp', ['#5a0d08', '#a31d10', '#dc3f1c', '#f77a35', '#ffd08a'], null);
export { hsh };

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
let look; const lookup = () => (look ||= new Map(Object.entries(RAMPS).filter(([n]) => !GLOW.has(n)).flatMap(([n, sh]) => sh.map((h, i) => [rgb(h).join(), [n, i]])).reverse()));
function finish(c) {
  if (c.w < 4 || c.h < 4) return;
  const at = (x, y) => lookup().get(c.get(x, y).slice(0, 3).join());
  const set = (x, y, n, i) => c.put(x, y, rgb(RAMPS[n][Math.max(0, Math.min(4, i))]));
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    const m = at(x, y); if (!m) continue; const [n, i] = m, e = Math.min(x, y, c.w - 1 - x, c.h - 1 - y);
    if (e === 0 && hsh(x, y, c.seed + 41) < 0.08) set(x, y, n, 4);
    else if (y === 0 || x === 0) set(x, y, n, i + 1);
    else if (y === c.h - 1 || x === c.w - 1) set(x, y, n, i - 1);
  }
}
export const mat = (ramp, design = {}, o = {}) => { const m = plainMat(ramp, design, { clean: true, surface: { jitter: 0.04 }, ...o }); return o.raw ? { ...m, ramp } : { ramp, paint(c) { m.paint(c); finish(c); } }; };

const bricks = (d) => d.fill((x, y) => { const row = (y / 4) | 0, yy = y % 4, xx = (x + (row & 1 ? 4 : 0)) % 8, t = hsh(((x + (row & 1 ? 4 : 0)) / 8) | 0, row, d.seed); return ['redbrick', yy === 3 || xx === 7 ? 0 : yy === 0 ? 3 : t < 0.14 ? 1 : 2]; });
const strut = (d, ramp) => { const v = d.h >= d.w; d.fill((x, y) => { const u = v ? y : x, w = v ? x : y, n = v ? d.w : d.h; return [ramp, w === 0 ? 4 : w === n - 1 ? 1 : u % 12 === 11 ? 1 : 2]; }); };
const boltsAt = (d, ramp, step = 8) => { for (let x = 2; x < d.w - 2; x += step) d.bolt(x, Math.max(0, (d.h >> 1) - 1), ramp); };
const flames = (d, x0, y0, w, h) => { for (let i = 0; i < w; i++) { const top = h * (0.25 + 0.4 * hsh(i >> 1, 3, d.seed)); for (let j = 0; j < h; j++) { const f = (j - top) / (h - top); d.px(x0 + i, y0 + j, ...(j < top ? ['soot', 0] : f < 0.3 ? ['fire', 1] : f < 0.6 ? ['fire', 2] : f < 0.85 ? ['fire', 3] : ['fire', 4])); } } };

export const M = {
  brick: mat('redbrick', { side: bricks, top(d) { d.fill((x, y) => ['redbrick', x % 8 === 7 || y % 8 === 7 ? 0 : x % 8 === 0 || y % 8 === 0 ? 4 : 3]); } }),
  sootBrick: mat('soot', { side: (d) => d.fill((x, y) => { const row = (y / 4) | 0, xx = (x + (row & 1 ? 4 : 0)) % 8; return ['soot', y % 4 === 3 || xx === 7 ? 0 : 2]; }) }),
  stone: mat('stone', { side(d) { d.fill((x, y) => ['stone', x % 8 === 7 ? 0 : x % 8 === 0 ? 3 : 2]); }, top(d) { d.fill((x, y) => { const u = x % 8, v = y % 8; return ['stone', u === 7 || v === 7 ? 0 : u === 0 || v === 0 ? 4 : u === 6 || v === 6 ? 2 : 3]; }); } }),
  iron: mat('gun', { all(d) { if (Math.min(d.w, d.h) <= 4) { strut(d, 'gun'); if (Math.min(d.w, d.h) >= 3) { const v = d.h > d.w; for (let u = 3; u < (v ? d.h : d.w) - 2; u += 8) d.px(v ? d.w >> 1 : u, v ? u : d.h >> 1, 'gun', 4); } return; } d.rings(1, 1, d.w - 2, d.h - 2, [['gun', 3], ['gun', 1]]); for (const [x, y] of [[1, 1], [d.w - 3, 1], [1, d.h - 3], [d.w - 3, d.h - 3]]) d.bolt(x, y, 'gun'); if (d.w > 20) for (let x = 14; x < d.w - 8; x += 12) { d.vline(x, 2, d.h - 4, 'gun', 0); d.vline(x + 1, 2, d.h - 4, 'gun', 3); } } }),
  plain: mat('gun', {}),
  strap: mat('gun', { all: (d) => { if (d.h >= 2 && d.w >= 5) boltsAt(d, 'gun', 6); } }),
  // house orange: one flat field in an iron frame, one weld, bolts in the corners
  sig: mat('sig', { all(d) { if (Math.min(d.w, d.h) <= 4) { strut(d, 'sig'); return; } d.fill((x, y) => ['sig', y < d.h * 0.3 ? 3 : 2]); if (d.w >= 7 && d.h >= 7) { d.rings(0, 0, d.w, d.h, [['gun', 2]]); for (const [x, y] of [[1, 1], [d.w - 2, 1], [1, d.h - 2], [d.w - 2, d.h - 2]]) d.px(x, y, 'gun', 4); } if (d.w >= 22) for (let x = 15; x < d.w - 6; x += 16) { d.vline(x, 1, d.h - 2, 'sig', 1); d.vline(x + 1, 1, d.h - 2, 'sig', 4); } } }),
  cyl: mat('sig', { side(d) { d.fill((x, y) => ['sig', y < 3 ? 3 : 2]); d.rect(0, 1, d.w, 2, 'gun', 2); d.rect(0, d.h - 3, d.w, 2, 'gun', 2); if (d.h > 14) d.rect(0, (d.h >> 1) - 1, d.w, 2, 'gun', 2); }, top(d) { d.fill(() => ['gun', 2]); boltsAt(d, 'gun', 4); } }),
  cu: mat('cu', { side(d) { const v = d.h; d.fill((x, y) => ['cu', y < v * 0.22 ? 3 : y < v * 0.72 ? 2 : 1]); if (d.w >= 7 && d.h >= 7) { d.rivets(1, 1, d.w - 2, 'cu', { step: 3, shadow: 0 }); d.rivets(1, d.h - 3, d.w - 2, 'cu', { step: 3, shadow: 0 }); } if (d.w >= 9) { d.vline(d.w - 2, 0, d.h, 'cu', 0); d.vline(d.w - 1, 0, d.h, 'cu', 4); } }, top(d) { d.fill((x, y) => ['cu', (x + y) % 9 === 0 ? 4 : 3]); if (d.w > 10 && d.h > 4) { d.rivets(2, 1, d.w - 4, 'cu', { step: 4, shadow: 1 }); d.rivets(2, d.h - 2, d.w - 4, 'cu', { step: 4, shadow: 1 }); } } }),
  cuPlain: mat('cu', { all(d) { if (Math.min(d.w, d.h) <= 4) strut(d, 'cu'); } }),
  // copper drums lying on their side: plate seams run round the drum, light from the slab's own angle
  cuDrum: mat('cu', { all(d) { const l = d.w >= d.h; d.fill((x, y) => { const u = l ? x : y; return ['cu', u % 12 === 11 ? 0 : u % 12 === 0 ? 4 : 2]; }); for (let u = 2; u < (l ? d.w : d.h); u += 12) for (let k = 1; k < (l ? d.h : d.w); k += 3) d.px(l ? u : k, l ? k : u, 'cu', 4); } }),
  cuCap: mat('cu', { all(d) { d.fill((x, y) => ['cu', 2]); d.rings(0, 0, d.w, d.h, [['cu', 1]]); } }),
  steel: mat('steelb', { all(d) { if (Math.min(d.w, d.h) <= 4) { const v = d.h >= d.w; d.fill((x, y) => { const w = v ? x : y, n = v ? d.w : d.h; return ['steelb', w === 0 ? 4 : w === n - 1 ? 1 : 3]; }); return; } d.fill((x, y) => ['steelb', y < d.h * 0.4 ? 3 : 2]); if (d.w > 6 && d.h > 6) d.rings(1, 1, d.w - 2, d.h - 2, [['steelb', 1]]); } }),
  die: mat('steelb', { all(d) { d.fill((x, y) => ['steelb', (x >> 1) % 3 === 0 ? 2 : 3]); d.rings(0, 0, d.w, d.h, [['steelb', 1]]); } }),
  brass: mat('brass', { all(d) { if (Math.min(d.w, d.h) <= 4) strut(d, 'brass'); } }),
  wood: mat('timber', { all(d) { const v = d.h > d.w; d.fill((x, y) => { const u = v ? x : y, w = v ? y : x; return ['timber', u % 4 === 3 ? 0 : hsh(u, w >> 3, d.seed) < 0.18 ? 1 : u % 4 === 0 ? 3 : 2]; }); } }),
  firebed: mat('soot', { all: (d) => d.fill((x, y) => { const h = hsh(x >> 1, y >> 1, d.seed); return h < 0.35 ? ['soot', 1] : h < 0.6 ? ['fire', 1] : h < 0.85 ? ['fire', 2] : ['fire', 3]; }) }, { raw: true }),
  flame: mat('fire', { all: (d) => d.fill((x, y) => { const t = y / Math.max(1, d.h - 1); return ['fire', t > 0.66 ? 4 : t > 0.33 ? 3 : 2]; }) }, { raw: true }),
  coal: mat('soot', { all: (d) => d.fill((x, y) => ['soot', hsh(x >> 1, y >> 1, d.seed) < 0.3 ? 3 : hsh(x, y, d.seed) < 0.3 ? 0 : 1]) }),
  hole: mat('soot', { all: (d) => d.fill(() => ['soot', 0]) }, { raw: true }),
  liquid: (r) => mat(r, { all: (d) => d.fill((x, y) => [r, d.side ? 2 : ((x + 2 * y) % 13 < 2 ? 4 : hsh(x >> 2, y >> 1, d.seed) < 0.25 ? 3 : 2)]) }, { raw: true }),
  chunks: (r) => mat(r, { all: (d) => d.fill((x, y) => { const h = hsh(x >> 1, y >> 1, d.seed); return [r, h < 0.12 ? 0 : h < 0.35 ? 1 : h < 0.8 ? 2 : 4]; }) }),
  salt: mat('salt', { all: (d) => d.fill((x, y) => ['salt', hsh(x >> 1, y >> 1, d.seed) < 0.25 ? 1 : hsh(x, y, d.seed + 2) < 0.3 ? 4 : 3]) }),
  part: (r) => mat(r, { all: (d) => { d.fill((x, y) => [r, (d.side ? y : x) % 2 ? 2 : 3]); } }),
  bars: mat('gun', { all: (d) => d.fill((x, y) => (x % 4 < 2 || y === 0 || y === d.h - 1 ? ['gun', x % 4 === 0 ? 4 : 2] : ['bone', hsh(x, y >> 1, d.seed) < 0.3 ? 1 : 3])) }),
  // arched fire door: brick arch round an open mouth, iron grate bars and flames behind
  mouth: mat('gun', { all(d) { d.rings(0, 0, d.w, d.h, [['gun', 3], ['gun', 1]]); flames(d, 2, 2, d.w - 4, d.h - 4); for (let x = 4; x < d.w - 3; x += 4) d.vline(x, d.h - 6, 4, 'gun', 1); } }, { raw: true }),
  gauge: mat('brass', { all(d) { d.radial((r, a) => (r > d.w / 2 - 1 ? ['brass', 3] : r < 0.8 ? ['gun', 0] : Math.abs(a - 50) < 14 ? ['sig', 1] : ['salt', 2])); } }, { raw: true }),
  gear: mat('gun', { all(d) { if (Math.min(d.w, d.h) < 5) strut(d, 'gun'); else d.fill(() => ['gun', 2]); } }),
  tooth: mat('gun', { all(d) { d.fill((x, y) => ['gun', y === 0 || x === d.w - 1 ? 4 : 3]); } }),
};
export const port = (face, kind = 'item') => { const r = { item: 'cu', fluid: 'water', energy: 'brass' }[kind]; const f = (d) => { d.rings(0, 0, d.w, d.h, [['cu', 3], kind === 'fluid' ? ['water', 3] : kind === 'item' ? ['sig', 3] : ['brass', 3], ['gun', 1]]); d.rect(3, 3, d.w - 6, d.h - 6, 'soot', 0); if (kind === 'fluid') { d.rect(4, d.h >> 1, d.w - 8, (d.h >> 1) - 4, 'water', 2); d.hline(4, d.h >> 1, d.w - 8, 'water', 4); } else d.hline(4, d.h - 5, d.w - 8, 'steelb', 3); }; return mat(r === 'water' ? 'cu' : r, { [face]: f }, {}); };

// ------------------------------------------------------------------ geometry
const T8 = Math.tan(Math.PI / 8);
// end faces of an octagon are painted as one disc (rim, field, boss), so the crossed slabs never read as a star
const CAPS = { x: ['east', 'west'], y: ['up', 'down'], z: ['north', 'south'] };
const CAPPED = new Set(['gun', 'brass', 'steelb', 'cu', 'sig', 'stone']);
const capped = (m, axis, r) => (!CAPPED.has(m.ramp) || (axis === 'y' && r > 6.5) ? m : { ramp: m.ramp, paint(c) {
  if (!CAPS[axis].includes(c.face)) return m.paint(c);
  const R = Math.max(c.w, c.h) / 2, sh = RAMPS[m.ramp];
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const d = Math.hypot(x + 0.5 - c.w / 2, y + 0.5 - c.h / 2); c.put(x, y, rgb(sh[d > R - 1.1 ? 1 : R > 6 && Math.abs(d - R * 0.62) < 0.6 ? 1 : 2])); }
} });
export const oct = (b, n, c, r, len, axis, m, o = {}) => b.prism(n, c, r, len, axis, capped(m, axis, r), 8, o);
// open eight-sided wall: eight staves round a vertical axis
export function ring(b, n, [cx, cz], y0, y1, r, th, m) {
  for (let i = 0; i < 8; i++) { const w = r * T8, e = i % 2 ? 0.02 : 0; b.box(`${n}#${i + 1}`, [cx - w, y0 + e, cz + r - th], [cx + w, y1 - e, cz + r], m, { origin: [cx, y0, cz], rotation: [0, i * 45, 0] }); }
}
// spur gear with an axis x or z: body, rim teeth, hub
export function gear(b, n, c, axis, pitchR, teeth, thick, o = {}) {
  const k = { x: 0, z: 2 }[axis], w = (Math.PI * pitchR) / teeth * 0.84;
  oct(b, `${n}_body`, c, pitchR - 1.6, thick - 1, axis, o.body || M.gear);
  oct(b, `${n}_hub`, c, Math.max(1.6, pitchR * 0.3), thick + 0.8, axis, o.hub || M.brass);
  for (let i = 0; i < teeth; i++) {
    const f = [...c], t = [...c]; f[k] -= thick / 2 - (i % 3) * 0.02; t[k] += thick / 2 - (i % 3) * 0.02;
    const [u, v] = axis === 'x' ? [1, 2] : [0, 1]; f[u] = c[u] + pitchR - 2.4; t[u] = c[u] + pitchR + 1.2; f[v] = c[v] - w / 2; t[v] = c[v] + w / 2;
    const rot = [0, 0, 0]; rot[k] = (o.phase || 0) + (360 * i) / teeth;
    b.box(`${n}_t#${i + 1}`, f, t, M.tooth, { origin: c, rotation: rot });
  }
}
export function chimney(b, x, z, y0, y1 = 48, w = 9) {
  const h = w / 2; b.box('stack', [x - h, y0, z - h], [x + h, y1 - 3, z + h], M.brick);
  b.box('stack_band', [x - h - 0.8, y0 + (y1 - y0) * 0.55, z - h - 0.8], [x + h + 0.8, y0 + (y1 - y0) * 0.55 + 2, z + h + 0.8], M.strap);
  b.box('stack_cap', [x - h - 1.2, y1 - 3, z - h - 1.2], [x + h + 1.2, y1 - 0.02, z + h + 1.2], M.stone); b.box('stack_hole', [x - h + 1.6, y1 - 0.02, z - h + 1.6], [x + h - 1.6, y1, z + h - 1.6], M.hole);
  return { kind: 'smoke', at: [x, y1 + 1, z], rise: 22, spread: 3, drift: 5, size: 1.1, color: '#6f6a66', count: 8, life: 3 };
}
// collar flush with the boundary, 11 px, centred on the cell
export function portBox(b, id, face, x, y, z, kind = 'item', depth = 3, s = 5.5) {
  const d = { south: [[x - s, y - s, z - depth], [x + s, y + s, z]], north: [[x - s, y - s, z], [x + s, y + s, z + depth]], east: [[x - depth, y - s, z - s], [x, y + s, z + s]], west: [[x, y - s, z - s], [x + depth, y + s, z + s]], up: [[x - s, y - depth, z - s], [x + s, y, z + s]] }[face];
  b.box(`port_${id}`, d[0], d[1], port(face, kind));
}
// steam engine-free drive: boiler on a firebox, used by the presses (copper drum along x on brick)
export function boiler(b, [x0, x1], z, { y = 13, r = 8, d = 12, door = 'south' } = {}) {
  const xm = (x0 + x1) / 2;
  b.box('fb', [x0, 3, z - d], [x1, y, z + d], M.brick); b.box('fb_band', [x0 - 0.7, y - 2.02, z - d - 0.7], [x1 + 0.7, y + 0.6, z + d + 0.7], M.strap);
  if (door === 'north') b.box('fb_mouth', [xm - 5, 3.2, z - d - 1], [xm + 5, y - 3, z - d + 0.5], M.mouth); else if (door === 'south') b.box('fb_mouth', [xm - 5, 3.2, z + d - 0.5], [xm + 5, y - 3, z + d + 1], M.mouth); else b.box('fb_mouth', [x0 - 1, 3.2, z - 5], [x0 + 0.5, y - 3, z + 5], M.mouth);
  oct(b, 'drum', [xm, y + r - 1, z], r, x1 - x0 - 2, 'x', M.cuDrum); for (const x of [x0 + 3, x1 - 3]) oct(b, `drum_band${x < xm ? 1 : 2}`, [x, y + r - 1, z], r + 0.8, 2, 'x', M.strap);
}
export const clock = (len, fps = 20) => [...Array(Math.round(len * fps) + 1).keys()].map((i) => i / fps);
export const ease = (u) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
export const ramp = (t, a, b2) => ease((t - a) / (b2 - a));
// value that goes 0 -> 1 in [a, b] and back to 0 in [c, d]
export const pulse = (t, a, b2, c, d) => ramp(t, a, b2) - ramp(t, c, d);
export function animate(b, len, bones, name = 'working') {
  const tracks = {}; for (const [bone, ch] of Object.entries(bones)) { tracks[bone] = {}; for (const [c, fn] of Object.entries(ch)) tracks[bone][c] = clock(len).map((t) => [t, fn(t)]); }
  b.anim(name, len, tracks);
}
export const HID = [0.01, 0.01, 0.01];
// ------------------------------------------------------------------ the toggle (knuckle) and its frame
// Two links of length A from a fixed pin [x, y, z] towards +x (s = 1) or -x. theta = 0 is straight (pressing).
// plane 'y': the knee drops by A sin(theta). plane 'z': it bends back to -z. Returns the bone tracks.
export function toggle(b, id, [x, y, z], A, s, plane, { w = 5, d = 5, theta, platen }) {
  const ax = plane === 'y' ? 'z' : 'y', long = 2 * d + 3, k = x + s * A, p = x + s * 2 * A;
  const pin = (n, px, r = 2.4, l = long, m = M.brass) => oct(b, n, [px, y, z], r, l, ax, m);
  const link = (n, a, c, o, m) => { const lo = Math.min(a, c), hi = Math.max(a, c); if (plane === 'y') b.box(n, [lo, y - w / 2, z - d + o], [hi, y + w / 2, z + d - o], m); else b.box(n, [lo, y - d + o, z - w / 2], [hi, y + d - o, z + w / 2], m); };
  pin(`${id}_pin0`, x, 2.6, long + 1.4, M.steel);
  b.group(`${id}_a`, [x, y, z], () => { link(`${id}_link_a`, x - s * 1.5, k + s * 1.6, 0, M.sig); pin(`${id}_eye_a`, x, w * 0.62, 2 * d + 0.6, M.iron); pin(`${id}_knee`, k, 4.6, 2 * d + 1.6, M.brass); pin(`${id}_knee_pin`, k, 2, 2 * d + 3.4, M.steel); });
  b.group(`${id}_platen`, [p, y, z], () => { b.group(`${id}_b`, [p, y, z], () => { link(`${id}_link_b`, k + s * 1.4, p + s * 1.5, 1.4, M.sig); pin(`${id}_eye_b`, p, w * 0.62, 2 * d + 0.4, M.iron); }); pin(`${id}_pin2`, p, 2.4); platen(p); });
  const rad = (t) => (theta(t) * Math.PI) / 180, sg = plane === 'y' ? -1 : 1, r3 = (v) => (plane === 'y' ? [0, 0, v] : [0, v, 0]);
  return { tracks: { [`${id}_a`]: { rotation: (t) => r3(sg * s * theta(t)) }, [`${id}_b`]: { rotation: (t) => r3(-sg * s * theta(t)) }, [`${id}_platen`]: { position: (t) => [-s * 2 * A * (1 - Math.cos(rad(t))), 0, 0] } },
    knee: (t) => A * Math.sin(rad(t)), stroke: (t) => 2 * A * (1 - Math.cos(rad(t))), joints: { [`${id}_a`]: { type: 'revolute', axis: ax }, [`${id}_b`]: { type: 'revolute', axis: ax }, [`${id}_platen`]: { type: 'prismatic', axis: 'x' } } };
}
// single-acting lift: the knee is a roller on the crosshead, its own weight lets it down when the steam leaves
export function lifter(b, id, [x, y, z], { top, r = 5.4, d = 6 }) {
  oct(b, `${id}_cyl`, [x, (3 + top) / 2, z], r, top - 3, 'y', M.cyl);
  b.group(id, [x, y, z], () => { oct(b, `${id}_rod`, [x, (y - 7 + top + 0.6) / 2, z], 2.4, y - 7 - top - 0.6, 'y', M.steel); b.box(`${id}_head`, [x - 5.4, y - 7.2, z - d], [x + 5.4, y - 4.6, z + d], M.iron); });
}
// a press head: iron block, orange field on the outer faces, feet on the plinth
export function head(b, n, [x0, x1], [y0, y1], [z0, z1], o = {}) {
  b.box(n, [x0, y0, z0], [x1, y1, z1], M.iron); if (!o.bare) { b.box(`${n}_f`, [x0 + 1, y0 + 4, z1 - 0.2], [x1 - 1, y1 - 4, z1 + 0.8], M.sig); b.box(`${n}_t`, [x0 + 1, y1 - 0.2, z0 + 3], [x1 - 1, y1 + 0.8, z1 - 3], M.sig); }
  if (o.out) { const x = o.out > 0 ? x1 : x0; b.box(`${n}_o`, [x - 0.4 * o.out, y0 + 5, z0 + 4], [x + 0.8 * o.out, y1 - 6, z1 - 4], M.sig); b.box(`${n}_or`, [x + 0.7 * o.out, (y0 + y1) / 2 - 2, z0 + 1], [x + 1.6 * o.out, (y0 + y1) / 2 + 2, z1 - 1], M.iron); }
  b.box(`${n}_foot`, [x0 - 1, 3, z0 - 0.6], [x1 + 1, y0 + 0.2, z1 + 0.6], M.stone);
}
export const tie = (b, n, x0, x1, y, z, r = 1.9) => { oct(b, n, [(x0 + x1) / 2, y, z], r, x1 - x0, 'x', M.steel); for (const [i, x] of [x0 + 1.2, x1 - 1.2].entries()) oct(b, `${n}_nut${i}`, [x, y, z], r + 1.4, 2.4, 'x', M.brass); };
export const tracksOf = (...list) => Object.assign({}, ...list);
// finished plates standing in a low iron rack beside the way out
export function rack(b, [x, z], n = 3) { b.box('rack', [x - 5.5, 3, z - 4.6], [x + 5.5, 5, z + 4.6], M.iron); for (const s of [-1, 1]) b.box(`rack${s}`, [x + s * 5 - 0.9, 5, z - 4.6], [x + s * 5 + 0.9, 8.6, z + 4.6], M.iron); for (let i = 0; i < n; i++) b.box(`rack_p${i}`, [x - 3.6 + i * 2.7, 5, z - 4], [x - 1.8 + i * 2.7, 13 - (i % 2) * 0.6, z + 4], M.part('phen')); }
// the pressed plate: a pale stack of paper falls in, comes out brown and thin; two bones that hand over
export function plate(b, [x, y, z], { t = 2, s = 5, axis = 'x' }) {
  const e = axis === 'x' ? [t / 2, s, s] : [s, s, t / 2], bx = (n, g, m) => b.box(n, [x - e[0] * g, y - e[1], z - e[2] * (axis === 'z' ? g : 1)], [x + e[0] * g, y + e[1], z + e[2] * (axis === 'z' ? g : 1)], m);
  b.group('raw', [x, y, z], () => bx('raw_plate', 1.7, M.part('bone'))); b.group('done', [x, y, z], () => bx('done_plate', 1, M.part('phen')));
}
export const plateTracks = (T, drop, fall, side = [0, 0]) => ({
  raw: { position: (t) => [0, drop * (1 - ramp(t, T[0], T[1]) ** 1), 0], scale: (t) => (t >= T[0] && t < T[2] ? [1, 1, 1] : HID) },
  done: { position: (t) => { const u = Math.max(0, Math.min(1, (t - T[3]) / (T[4] - T[3]))); return [side[0] * u, -fall * u * u, side[1] * u]; }, scale: (t) => (t >= T[2] && t < T[4] ? [1, 1, 1] : HID) },
});
