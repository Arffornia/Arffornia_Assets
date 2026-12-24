// Shared kit for the Space Elevator tower concepts. Units px (16 px = 1 block), origin at the footprint centre, front = +z.
// The legs, deck, core shaft and loading bay are today's model, taken bone by bone, so what the owner kept stays exact.
import * as today from '../../tools/pix/machines/space_elevator.mjs';
import * as consoleModel from '../../tools/pix/machines/space_elevator_console.mjs';
import * as P from '../../tools/pix/pix.mjs';

const { addRamp, hsh, mat } = P;
export { hsh };
export const DECK = 256, HID = [0.01, 0.01, 0.01];
export const range = (n) => [...Array(n).keys()];

addRamp('conc', ['#3c3d3e', '#5b5d5e', '#777a7b', '#929596', '#b0b3b3']);
addRamp('stl', ['#23272c', '#454c55', '#6e7781', '#98a1aa', '#cdd4da']);
addRamp('cop', ['#33130c', '#692a17', '#97492a', '#bf7046', '#eab088']);
addRamp('rub', ['#0b0b0d', '#151518', '#212126', '#303037', '#45454e']);
addRamp('gls', ['#0c1c26', '#15313f', '#22505f', '#3f8291', '#a6dde0']);
addRamp('tile', ['#0e0f13', '#191b21', '#262932', '#353a45', '#4c5260']);
addRamp('arc', ['#4d8fe0', '#7db7f7', '#b4dcff', '#e2f4ff', '#ffffff']);
addRamp('flm', ['#d9480f', '#f27a16', '#ffab2e', '#ffdc72', '#fffbe0']);
addRamp('frost', ['#8a9aa6', '#afbec8', '#cddae1', '#e5eef2', '#fbfeff']);

const raw = (ramp, all) => mat(ramp, typeof all === 'function' ? { all } : all, { clean: true });
const edge = (d, x, y) => (x === 0 || y === 0 ? 1 : x === d.w - 1 || y === d.h - 1 ? -1 : 0);
const cl = (i) => Math.max(0, Math.min(4, i));
export const X = {
  // cast foundation blocks: pour joints, form-tie holes, stains under the ties
  conc: raw('conc', { side(d) { d.fill((x, y) => ['conc', cl((y % 12 === 11 ? 1 : hsh(x >> 2, y >> 1, d.seed) < 0.12 ? 1 : 2) + edge(d, x, y))]); for (let x = 5; x < d.w - 3; x += 14) for (let y = 4; y < d.h - 1; y += 12) { d.rect(x, y, 2, 2, 'conc', 0); if (y + 3 < d.h) d.px(x, y + 2, 'conc', 1); } }, top(d) { d.fill((x, y) => ['conc', cl((x % 24 === 23 || y % 24 === 23 ? 1 : hsh(x >> 2, y >> 2, d.seed) < 0.14 ? 2 : 3) + (edge(d, x, y) > 0 ? 1 : 0))]); } }),
  tread: raw('gph', { all(d) { d.fill((x, y) => ['gph', (x + 2 * y) % 5 === 0 ? 4 : (x + 2 * y) % 5 === 1 ? 1 : 2]); d.rings(0, 0, d.w, d.h, [['gph', 3]]); } }),
  hazard: raw('sig', (d) => d.stripes(0, 0, d.w, d.h, ['gph', 1], ['sig', 2], { width: 4 })),
  steel: raw('stl', (d) => { const v = d.h >= d.w; d.fill((x, y) => { const u = v ? y : x, w = v ? x : y, n = v ? d.w : d.h; return ['stl', u % 24 === 23 ? 1 : w === 0 ? 4 : w === n - 1 ? 1 : hsh(w, u >> 3, d.seed) < 0.2 ? 2 : 3]; }); }),
  copper: raw('cop', (d) => { const v = d.h >= d.w; d.fill((x, y) => { const u = v ? y : x, w = v ? x : y, n = v ? d.w : d.h; return ['cop', u % 20 === 19 ? 0 : u % 20 === 0 ? 4 : w === 0 ? 4 : w === n - 1 ? 1 : hsh(w, u >> 2, d.seed) < 0.18 ? 2 : 3]; }); }),
  // coil winding: turns lie across the face, one lit row per turn
  coil: raw('cop', { side(d) { d.fill((x, y) => { const c = Math.abs(x + 0.5 - d.w / 2) / (d.w / 2), q = y % 4; return ['cop', q === 3 ? 0 : cl((q === 0 ? 4 : q === 1 ? 3 : 2) - (c > 0.86 ? 2 : c > 0.6 ? 1 : 0))]; }); if (d.w >= 24 && d.h > 20) for (const x of [Math.floor(d.w * 0.25), Math.floor(d.w * 0.75) - 3]) { d.rect(x, 0, 4, d.h, 'stl', 2); d.vline(x, 0, d.h, 'stl', 4); d.vline(x + 3, 0, d.h, 'stl', 0); for (let y = 3; y < d.h; y += 8) d.px(x + 1, y, 'stl', 0); } }, top(d) { d.radial((r) => ['cop', Math.floor(r) % 4 === 3 ? 0 : Math.floor(r) % 4 === 0 ? 4 : 2]); } }),
  rubber: raw('rub', (d) => d.fill((x, y) => { const v = d.h < d.w ? x : y; return ['rub', v % 4 === 3 ? 0 : v % 4 === 0 ? 4 : 2]; })),
  glass: raw('gls', (d) => { d.fill((x, y) => ['gls', (x + y) % 11 < 2 ? 4 : (x + y) % 11 < 4 ? 3 : y < d.h / 3 ? 2 : 1]); d.rings(0, 0, d.w, d.h, [['gph', 1]]); if (d.w > 14) for (let x = 11; x < d.w - 4; x += 12) d.vline(x, 0, d.h, 'gph', 2); }),
  tile: raw('tile', (d) => d.fill((x, y) => { const r = Math.floor(y / 6), xx = x + (r % 2) * 4; return ['tile', y % 6 === 5 || xx % 8 === 7 ? 0 : y % 6 === 0 ? 4 : hsh(xx >> 3, r, d.seed) < 0.25 ? 3 : 2]; })),
  ribbon: raw('gph', (d) => d.fill((x, y) => ['gph', y % 48 < 2 ? 4 : (x + (y >> 1)) % 4 === 0 ? 4 : (x + (y >> 1)) % 4 === 1 ? 2 : 1])),
  frost: raw('frost', (d) => d.fill((x, y) => ['frost', cl((y % 16 === 15 ? 1 : hsh(x >> 1, y >> 2, d.seed) < 0.22 ? 4 : 3) + (x === d.w - 1 ? -1 : 0))])),
  bell: raw('stl', (d) => d.fill((x, y) => ['stl', y % 4 === 3 ? 0 : cl(1 + (x % 5 === 0 ? 1 : 0) + (y < 3 ? 1 : 0))])),
  dark: raw('gph', (d) => d.fill((x, y) => ['gph', y % 4 === 0 ? 1 : 0])),
  // names starting with lit_ are drawn unlit on the stage and go to the glowmask in the mod
  arc: raw('arc', (d) => d.fill((x, y) => ['arc', (x + y) % 5 === 0 ? 3 : 4])),
  arcBlue: raw('arc', (d) => d.fill((x, y) => ['arc', (x + y) % 3 === 0 ? 2 : 1])),
  flame: raw('flm', (d) => d.fill((x, y) => { const t = d.side ? y / d.h : 0; return ['flm', cl(Math.round(4.3 - t * 3.6 + (hsh(x >> 1, y >> 2, d.seed) - 0.5) * 1.6))]; })),
  lampWarm: raw('flm', (d) => { d.fill(() => ['flm', 4]); d.rings(0, 0, d.w, d.h, [['flm', 2]]); }),
};

// Today's materials, caught by the first part that wears them, so new parts share the kept parts' finish.
const WEARS = { plate: 'leg_se_plinth', hub: 'bay_beacon_base', orange: 'bay_bollard', trim: 'leg_se_line', clamp: 'leg_se_lineclamp', panel: 'leg_se_handle_prev', white: 'mast' };
const KEEP = /^(leg_|deck$|bay$|line_|core$)/;
export function base(b, o = {}) {
  const seen = new Map(), box = b.box.bind(b), group = b.group.bind(b), chamfer = b.chamfer.bind(b);
  let depth = 0, skip = 0; const names = [];
  b.box = (n, f, t, m, q) => { const k = `${names[0] || ''}:${n.replace(/#.*/, '')}`; if (!seen.has(k)) seen.set(k, []); const l = seen.get(k); if (!l.includes(m)) l.push(m); if (skip || o.drop?.test(n)) return null; return box(n, f, t, m, q); };
  b.group = (n, at, fn, r) => { names.push(n); depth++; const off = depth === 1 && !KEEP.test(n); if (off) skip++; let g; if (skip) fn(); else g = group(n, at, fn, r); if (off) skip--; depth--; names.pop(); return g; };
  today.build(b, { mat });
  delete b.box; delete b.group; b.anims.length = 0;
  const leg = seen.get('leg_se:leg_se'), pad = seen.get('leg_se_pad:leg_se'), mast = seen.get('mast:mast');
  // leg_se in build order: foot, plates, white panels, hatch panel, collar ...
  const T = { plate: seen.get('leg_se_pad:leg_se_plinth')[0], hub: pad[0], orange: pad[1], clamp: pad[2], trim: pad[3], foot: leg[0], panel: leg.find((m, i) => i > 1 && m !== pad[0] && m !== pad[1]), white: mast[0], girt: mast[1], brace: mast[2], roller: seen.get('line_west:duct_west')?.[0] };
  foundation(b, T); dock(b, T); freightPod(b, T);
  return T;
}

// R33: the feet stood on nothing. Each foot now sits in a cast footing with anchor frames; ground beams tie the four together.
function foundation(b, T) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const cx = sx * 127, cz = sz * 127, n = `foot_${sx > 0 ? 'e' : 'w'}${sz > 0 ? 's' : 'n'}`;
    b.box(`${n}_block`, [cx - 41, -2, cz - 41], [cx + 41, 5, cz + 41], X.conc);
    for (const [i, a, c] of [[0, 1, 0], [1, -1, 0], [2, 0, 1], [3, 0, -1]]) {
      const w = a ? 6 : 20, d = a ? 20 : 6, x = cx + a * 31, z = cz + c * 31;
      b.box(`${n}_step${i}`, [x - w - (a ? 0 : 0), 5, z - d], [x + w, 11, z + d], X.conc); b.box(`${n}_strap${i}`, [a ? Math.min(cx + a * 18, cx + a * 38) : x - 5, 11, a ? z - 5 : Math.min(cz + c * 18, cz + c * 38)], [a ? Math.max(cx + a * 18, cx + a * 38) : x + 5, 15.5, a ? z + 5 : Math.max(cz + c * 18, cz + c * 38)], T.orange);
      for (const s of [-1, 1]) b.box(`${n}_bolt${i}${s}`, [x + (a ? a * 2 : s * 14) - 2, 11, z + (a ? s * 14 : c * 2) - 2], [x + (a ? a * 2 : s * 14) + 2, 15, z + (a ? s * 14 : c * 2) + 2], X.steel);
    }
  }
  const beam = (n, f, t) => b.box(n, f, t, X.conc);
  for (const s of [-1, 1]) for (const q of [-1, 1]) { beam(`gbeam_z${s}${q}`, [s * 127 - 9, -2, q > 0 ? 22 : -86], [s * 127 + 9, 4, q > 0 ? 86 : -22]); beam(`gbeam_x${s}${q}`, [q > 0 ? 42 : -86, -2, s * 127 - 9], [q > 0 ? 86 : -42, 4, s * 127 + 9]); }
  beam('gbeam_back', [-42, -2, -136], [42, 4, -118]);
}

// Where the player delivers: a raised dock on the front edge, crates on a rail cart that runs into the bay, the console beside it.
function dock(b, T) {
  b.box('dock', [-46, 0, 114], [66, 8, 168], T.plate); b.box('dock_top', [-44, 8, 116], [64, 8.6, 166], X.tread); b.box('dock_edge', [-46, 3, 168], [66, 8.4, 169.5], X.hazard);
  for (const x of [-46, 62]) b.box(`dock_post${x}`, [x, 8, 163], [x + 4, 22, 167], T.orange);
  b.box('dock_bed', [-15, 0, 50], [15, 5, 114], X.conc);
  for (const s of [-1, 1]) b.box(`dock_rail${s}`, [s * 10 - 1.5, 5 + 0.02, 44], [s * 10 + 1.5, 9.8, 160], X.steel);
  for (const z of [54, 66, 78, 90, 102]) b.box(`dock_tie${z}`, [-15, 5, z], [15, 6.6, z + 5], T.girt);
  b.box('dock_stop', [-14, 8.6, 160], [14, 15, 164], X.hazard);
  b.group('cart', [0, 10, 136], () => {
    b.box('cart_bed', [-15, 12, 118], [15, 15, 154], T.orange); b.box('cart_sill', [-13, 10.6, 120], [13, 12, 152], T.girt);
    for (const s of [-1, 1]) for (const z of [124, 146]) b.prism(`cart_wheel${s}${z}`, [s * 10, 12, z], 2.6, 3, 'x', X.steel, 8);
    b.group('cargo', [0, 15, 136], () => { b.box('crate_a', [-12, 15, 121], [0, 27, 134], T.orange); b.box('crate_b', [1, 15, 122], [12, 25, 134], T.white); b.box('crate_c', [-11, 15, 137], [3, 26, 151], T.white); b.box('crate_d', [4, 15, 138], [13, 24, 150], X.copper); b.box('crate_e', [-6, 27, 126], [5, 36, 138], T.orange); });
  });
  // today's console block, front to the south, beside the cart
  const n0 = b.anims.length; consoleModel.build(b, P, { at: [44, 8.6, 142] }); b.anims.length = n0;
}

// ------------------------------------------------------------------ geometry
const deg = (r) => (r * 180) / Math.PI;
// a bar from p to q, w across x and d across z before it leans
export function bar(b, n, p, q, w, d, m, o = {}) {
  const v = q.map((c, i) => c - p[i]), L = Math.hypot(...v), a = Math.asin(v[2] / L), c = Math.atan2(-v[0], v[1]);
  return b.box(n, [p[0] - w / 2, p[1], p[2] - d / 2], [p[0] + w / 2, p[1] + L, p[2] + d / 2], m, { origin: p, rotation: [deg(a), 0, deg(c)], ...o });
}
// closed band round a vertical axis
export function hoop(b, n, [cx, cz], y0, y1, r, t, m, sides = 8, spin = 0, skip) {
  for (const i of range(sides)) { if (skip?.(i)) continue; const h = (r + t) * Math.tan(Math.PI / sides), e = (i % 2) * 0.03; b.box(`${n}#${i + 1}`, [cx - h, y0 + e, cz + r], [cx + h, y1 - e, cz + r + t], m, { origin: [cx, y0, cz], rotation: [0, spin + (i * 360) / sides, 0] }); }
}
// closed band round an axis along z
export function rim(b, n, [cx, cy], z0, z1, r, t, m, sides = 24) {
  for (const i of range(sides)) { const h = (r + t) * Math.tan(Math.PI / sides), e = (i % 2) * 0.03; b.box(`${n}#${i + 1}`, [cx - h, cy + r, z0 + e], [cx + h, cy + r + t, z1 - e], typeof m === 'function' ? m(i) : m, { origin: [cx, cy, z0], rotation: [0, 0, (i * 360) / sides] }); }
}
export const drum = (b, n, c, r, len, axis, m, sides = 8, o) => b.prism(n, c, r, len, axis, m, sides, o);
// square lattice column: posts, girts and X braces, `skip` names an open face (n, s, e, w)
export function lattice(b, n, [cx, cz], y0, y1, M, p, step, T, o = {}) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(`${n}_post${sx}${sz}`, [cx + sx * M - (sx > 0 ? p : 0), y0, cz + sz * M - (sz > 0 ? p : 0)], [cx + sx * M + (sx > 0 ? 0 : p), y1, cz + sz * M + (sz > 0 ? 0 : p)], o.post || T.white);
  const k = Math.round((y1 - y0) / step), h = (y1 - y0) / k, faces = [['s', 0, 1], ['n', 0, -1], ['e', 1, 0], ['w', -1, 0]].filter(([f]) => !(o.skip || '').includes(f)), i0 = M - p / 2;
  for (const j of range(k + 1)) for (const [f, ax, az] of faces) { const y = Math.min(y1 - 3, y0 + j * h), e = ax ? 0.05 : 0; b.box(`${n}_girt${f}${j}`, [cx + (ax ? ax * i0 - 1.5 : -M + p), y + e, cz + (az ? az * i0 - 1.5 : -M + p)], [cx + (ax ? ax * i0 + 1.5 : M - p), y + 3 + e, cz + (az ? az * i0 + 1.5 : M - p)], T.girt); }
  for (const j of range(k)) for (const [f, ax, az] of faces) for (const s of [-1, 1]) { const a = -s * (M - p), c = s * (M - p), ya = y0 + j * h + 2, yb = y0 + (j + 1) * h + 1, q = i0 + s * 0.4; bar(b, `${n}_brace${f}${j}${s}`, ax ? [cx + ax * q, ya, cz + a] : [cx + a, ya, cz + az * q], ax ? [cx + ax * q, yb, cz + c] : [cx + c, yb, cz + az * q], 2, 2, T.brace); }
}
// one lightning bolt from p to q as a chain of bars: white core in a blue sheath, all inside one bone that scales
export function bolt(b, bone, p, q, { steps = 6, jag = 10, w = 2, seed = 1 } = {}) {
  const pts = range(steps + 1).map((i) => p.map((v, k) => v + ((q[k] - v) * i) / steps + (i && i < steps ? (hsh(i, k * 7 + 3, seed) - 0.5) * 2 * jag : 0)));
  b.group(bone, p.map((v, k) => (v + q[k]) / 2), () => pts.slice(1).forEach((c, i) => { bar(b, `lit_${bone}_core${i}`, pts[i], c, w, w, X.arc); bar(b, `lit_${bone}_halo${i}`, pts[i], c, w + 0.02, w * 2.4, X.arcBlue); }));
}

// the platform every tower stands on: wider than the deck, carried by struts from under it
export function platform(b, T, hx, hz) {
  b.box('platform_foot', [-hx, DECK, -hz], [hx, DECK + 7, hz], T.orange); b.box('platform_top', [-hx + 4, DECK + 7, -hz + 3], [hx - 4, DECK + 12, hz - 3], T.hub);
  for (const s of [-1, 1]) { for (const z of [-0.62, 0, 0.62]) { bar(b, `corbel_x${s}${z}`, [s * 50, 214, z * hz * 0.7], [s * (hx - 8), DECK + 2, z * hz], 12, 12, T.white); b.box(`corbel_px${s}${z}`, [s * (hx - 16), DECK - 5, z * hz - 8], [s * (hx - 1), DECK, z * hz + 8], T.plate); }
    if (hz > 62) for (const x of [-0.5, 0.5]) { bar(b, `corbel_z${s}${x}`, [x * hx * 0.7, 214, s * 50], [x * hx, DECK + 2, s * (hz - 8)], 12, 12, T.white); b.box(`corbel_pz${s}${x}`, [x * hx - 8, DECK - 5, s * (hz - 16)], [x * hx + 8, DECK, s * (hz - 1)], T.plate); } }
}
// ------------------------------------------------------------------ time
export const ease = (u) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };
export const ramp = (t, a, c) => ease((t - a) / (c - a));
export const lin = (t, a, c) => Math.max(0, Math.min(1, (t - a) / (c - a)));
export const pulse = (t, a, c, d, e) => ramp(t, a, c) - ramp(t, d, e);
export const on = (t, wins) => (wins.some(([a, c]) => t >= a && t < c) ? [1, 1, 1] : HID);
// fast strikes inside [a, c]: a bolt is lit for one tick in three, at its own phase
export const strikes = (t, a, c, k, every = 3) => (t >= a && t < c && (Math.floor(t * 20 + 1e-6) + k) % every === 0 ? [1, 1, 1] : HID);
// 20 keys a second, keys on a straight line dropped
export function clip(b, name, len, bones, loop) {
  const tracks = {}, N = Math.round(len * 20);
  for (const [bone, ch] of Object.entries(bones)) { tracks[bone] = {}; for (const [c, fn] of Object.entries(ch)) {
    const all = range(N + 1).map((i) => [i / 20, fn(i / 20).map((v) => Math.round(v * 1000) / 1000)]), keep = [];
    all.forEach((k, i) => { const l = keep.at(-1), n = all[i + 1]; if (l && n && k[1].every((v, j) => Math.abs(v - (l[1][j] + ((n[1][j] - l[1][j]) * (k[0] - l[0])) / (n[0] - l[0]))) < 0.002)) return; keep.push(k); });
    tracks[bone][c] = keep;
  } }
  b.anim(name, len, tracks); b.anims.at(-1).loop = loop ? 'loop' : 'hold';
}
// The cart rolls into the bay (a..b), its crates are in the freight pod that rises up the shaft (b..c) to `top`; the cart is back by `end`.
export const freight = (a, m, c, top, end) => ({
  cart: { position: (t) => [0, 0, -112 * (ramp(t, a, m) - ramp(t, end - 1, end - 0.1))] }, cargo: { scale: (t) => (t < m || t > end - 0.05 ? [1, 1, 1] : HID) },
  freight: { position: (t) => [0, (top - 10) * ramp(t, m, c), 0], scale: (t) => (t >= m - 0.05 && t < c ? [1, 1, 1] : HID) },
});
export const freightPod = (b, T) => b.group('freight', [0, 10, 0], () => { b.box('fpod', [-10, 12, -10], [10, 34, 10], T.white); b.box('fpod_cap', [-11, 34, -11], [11, 38, 11], T.orange); b.box('fpod_base', [-11, 9.4, -11], [11, 12, 11], T.orange); });
export const sample = (len, fn, step = 0.05) => range(Math.round(len / step) + 1).map((i) => [i * step, ...fn(i * step)]);
