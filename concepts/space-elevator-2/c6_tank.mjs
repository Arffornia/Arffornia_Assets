// Tanks: the pair at the tower's foot, the depot and the big reserve. A float on a wire drives the pointer of the outside scale, so the level is read from afar.
import { X } from './c5_kit.mjs';
import { port } from './c5_port.mjs';
import { M, R8, box, bar, brick, cone, cyl, hsh, lit, mesh, only, paint, range, roll, skin, stone, tube } from './c6_ground_kit.mjs';
import { TANKS } from './c6_ground_spec.mjs';
import { arrow } from './c6_quay.mjs';
import { signpost } from './c6_sign.mjs';

const DROP = ['...w...', '...w...', '..www..', '.wwwww.', '.wwwww.', 'wwwwwww', 'wwwwwww', '.wwwww.'], FLAKE = ['...w...', '.w.w.w.', '..www..', 'wwwwwww', '..www..', '.w.w.w.', '...w...'], ROCKET = ['..w..', '.www.', '.w.w.', '.www.', 'wwwww', 'w...w'];
// welded shell: courses of 26 px whose joints step from side to side, a band of the fluid's colour, its mark on the front, rain streaks under the joints
const shell = (f) => skin((s, c) => { const hue = f === 'ox' ? 'teal' : 'orange'; s.fill('steel', 4.2); const n = +c.name.split('#')[1] || 1, side = n + (c.face === 'north' ? 4 : 0);
  for (let y = 0; y < s.h; y++) { const wy = Math.round(c.y1 - y) - Math.round(c.y0), r = Math.floor(wy / 26), v = wy % 26, t = hsh(r, side >> 1, 3); for (let x = 0; x < s.w; x++) { s.sh(x, y, [-0.6, 0, 0.2, 0.6][Math.floor(t * 4)] + (v === 25 ? 1.2 : v === 0 ? -2 : v === 1 ? -0.8 : 0)); if ((v === 3 || v === 22) && x % 5 === 2) s.sh(x, y, -1.6); if (v === 21 && x % 5 === 2) s.sh(x, y, 1.4); if ((r + side) % 2 && x === (s.w >> 1)) s.sh(x, y, -1.6); if ((r + side) % 2 && x === (s.w >> 1) + 1) s.sh(x, y, 1); } }
  for (const k of [0, 1]) { const x = 2 + Math.floor(hsh(side, k, 9) * (s.w - 4)), y = Math.floor(hsh(side, k, 11) * s.h * 0.6), l = 7 + Math.floor(hsh(side, k, 13) * 12); s.shr(x, y, 1, l, -0.8).shr(x + 1, y, 1, l >> 1, -0.5); }
  const b0 = Math.round(s.h * 0.34), bh = Math.min(24, Math.round(s.h * 0.2)); s.rect(0, b0, s.w, bh, hue, 4).shr(0, b0, s.w, 1, 1.4).shr(0, b0 + bh - 1, s.w, 1, -1.6); s.rect(0, b0 + 2, s.w, 1, 'cream', 5).rect(0, b0 + bh - 4, s.w, 1, 'cream', 5); if (side % 2 && s.w > 13) s.art((s.w >> 1) - 3, b0 + (bh >> 1) - 4, f === 'ox' ? FLAKE : DROP, { w: ['cream', 6] });
  const m = Math.round(s.h * 0.64); s.rect(0, m, s.w, 4, 'iron', 4).shr(0, m, s.w, 1, 1.4).shr(0, m + 3, s.w, 1, -1.6); for (let x = 2; x < s.w; x += 5) s.sh(x, m + 1, 1.6);
  for (let x = 0; x < s.w; x++) if (hsh(x, side, 5) < 0.3) s.px(x, b0 + bh - 1, 'steel', 3); s.shr(0, 0, 1, s.h, 1).shr(s.w - 1, 0, 1, s.h, -1.2); });
const dome = skin((s) => { s.fill('steel', 5); s.shr(0, 0, 1, s.h, 1).shr(s.w - 1, 0, 1, s.h, -1.6); for (let y = 6; y < s.h; y += 7) s.shr(0, y, s.w, 1, -1.8).shr(0, y + 1, s.w, 1, 0.8); }), ladder = mesh(['##....##', '##....##', '########', '##....##', '##....##'], { '#': ['iron', 5] });
const scale = skin((s, c) => { if (c.face !== 'south') return void s.fill('iron', 3).lift(0, 0, s.w, s.h, 1); s.fill('cream', 5).lift(0, 0, s.w, s.h, 1); for (let y = 2; y < s.h - 2; y += 1) { const k = (s.h - 3 - y); if (k % 4 === 0) s.rect(s.w - (k % 16 === 0 ? 5 : 3), y, k % 16 === 0 ? 4 : 2, 1, 'iron', 1); } s.rect(1, s.h - Math.round(s.h * 0.2), 2, Math.round(s.h * 0.2) - 1, 'blood', 4).rect(1, 1, 2, Math.round(s.h * 0.16), 'teal', 4); });

// n: name; at: centre; fluid 'ox' or 'fuel'; the scale hangs at angle `turn` from the front
export function tank(b, n, { at: [x, z], r, y0 = 3, y1, fluid = 'ox', turn = 0, steps = true, frost }) {
  const o = [x, z], hue = fluid === 'ox' ? M.teal : M.orange; cyl(b, `${n}_ring`, o, y0, y0 + 9, r + 2, brick('rust'), { ...R8, cap: 'up' }); cyl(b, `${n}_shell`, o, y0 + 9, y1, r, shell(fluid), { ...R8, cap: 'none' });
  for (const [k, y] of [[0, y0 + 9], [2, y1 - 5]]) cyl(b, `${n}_hoop${k}`, o, y, y + 5, r + 1.6, hue, { ...R8, cap: k === 0 ? 'up' : 'down' });
  cone(b, `${n}_dome`, o, y1, y1 + r * 0.55, r + 0.4, r * 0.42, dome, { sides: 8, hide: ['east', 'west', 'down', 'up'] }); const t = y1 + r * 0.55; box(b, `${n}_neck`, [x - r * 0.36, t - 1, z - r * 0.36], [x + r * 0.36, t + 6, z + r * 0.36], hue); box(b, `${n}_valve`, [x - 2, t + 6, z - 2], [x + 2, t + 11, z + 2], M.brass); b.group(`${n}_vent`, [x, t + 11, z - 2], () => box(b, `${n}_flap`, [x - 3, t + 11, z - 3], [x + 3, t + 12.4, z + 3], M.iron));
  const q = { origin: [x, 0, z], rotation: turn ? [0, turn, 0] : undefined }, s0 = y0 + 22, s1 = y1 - 10;
  const a = (turn * Math.PI) / 180, L = (u, v) => [x + u * Math.cos(a) + v * Math.sin(a), z - u * Math.sin(a) + v * Math.cos(a)];
  b.box(`${n}_scale`, [x - 6, s0, z + r + 0.4], [x + 6, s1, z + r + 2.4], scale, q); b.box(`${n}_pulley`, [x - 2, s1 + 1, z + r - 1], [x + 2, s1 + 5, z + r + 5], M.brass, q); b.box(`${n}_wire`, [x + 0.6, s0, z + r + 3], [x + 1.4, s1 + 3, z + r + 3.8], M.rod, { ...q, ...only('south', 'east', 'west') });
  const [px, pz] = L(0, r + 4); b.group(`lvl_${n}`, [px, s0 + 2, pz], () => b.box(`lit_gauge_${n}`, [x - 7, s0 + 1, z + r + 2.6], [x + 3, s0 + 4.6, z + r + 5], pointer, q));
  if (steps) { const l = { origin: [x, 0, z], rotation: [0, turn + 90, 0] }; b.box(`${n}_lad`, [x - 4, y0 + 4, z + r + 4.6], [x + 4, y1 + 5, z + r + 4.7], ladder, { ...l, ...only('north', 'south') }); for (const y of [y0 + 24, y1 - 14]) b.box(`${n}_ladb${y}`, [x - 4, y, z + r], [x + 4, y + 1.6, z + r + 4.6], M.iron, { ...l, ...only('up', 'down', 'east', 'west') }); }
  if (frost) b.group(frost, [x, y0 + 15, z], () => cyl(b, `frost_${n}`, o, y0 + 15, y1 - 6, r + 0.4, X.frostSkin, { ...R8, cap: 'none' })); return { s0, s1 };
}
const pointer = skin((s) => { s.fill('red', 3); s.lift(0, 0, s.w, s.h, 1); if (s.w > 6) s.rect(s.w - 3, 1, 2, s.h - 2, 'warm', 6); });

export const wheelM = skin((s) => { const cx = (s.w - 1) / 2, cy = (s.h - 1) / 2; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const d = Math.hypot(x - cx, y - cy); s.px(x, y, d > cx + 0.4 ? null : d > cx - 1.4 ? 'blood' : Math.min(Math.abs(x - cx), Math.abs(y - cy)) < 1 ? 'blood' : d < 2 ? 'brass' : null, d > cx - 1 ? 5 : 4); } }, { open: true });
// hand wheel facing +z
export const handwheel = (b, bone, [x, y, z], r = 5) => b.group(bone, [x, y, z], () => { box(b, `${bone}_w`, [x - r, y - r, z], [x + r, y + r, z + 1.2], wheelM, only('south', 'north')); box(b, `${bone}_h`, [x - 1.2, y - 1.2, z - 2.4], [x + 1.2, y + 1.2, z + 2], M.brass); });
const slab = (b, n, w, d) => { box(b, `${n}_slab`, [-w, 0, -d], [w, 3, d], stone('stone', 4.4)); for (const s of [-1, 1]) { box(b, `${n}_edge${s}`, [s * w - (s > 0 ? 4 : 0), 0, -d], [s * w + (s > 0 ? 0 : 4), 4, d], M.iron); } };
export { slab };
const flowM = (hue) => skin((s) => { const v = s.h > s.w, n = v ? s.w : s.h; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const a = v ? x : y, l = v ? y : x, u = a / (n - 1); s.px(x, y, l % 32 < 3 ? 'iron' : hue, (l % 32 < 3 ? 4 : 4) + (u < 0.2 ? 0.6 : u < 0.5 ? 1.4 : u < 0.8 ? -0.3 : -1.6) + (l % 32 === 0 ? 1 : l % 32 === 2 ? -1.6 : 0)); if (l % 32 > 14 && l % 32 < 20 && !v) { const k = l % 32 - 14; if (Math.abs(a - (n - 1) / 2) < k * 0.5) s.px(x, y, 'cream', 5); } } });
export const PIPE = { ox: flowM('teal'), fuel: flowM('orange') };
export const run = (b, n, f, t, r, m) => { const k = [0, 1, 2].find((i) => Math.abs(t[i] - f[i]) > 0.01), a = f.map((v, i) => (i === k ? Math.min(v, t[i]) - r : v - r)), z = f.map((v, i) => (i === k ? Math.max(v, t[i]) + r : v + r)); box(b, n, a, z, m); };

export function depot(b) {
  slab(b, 'fu', 64, 48); tank(b, 'a0', { at: [-30, -14], r: 25, ...TANKS.a0, fluid: 'ox', turn: -20 }); tank(b, 'a1', { at: [30, -14], r: 25, ...TANKS.a1, fluid: 'fuel', turn: 20 }); box(b, 'fu_walk', [-30, 122, -18], [30, 124, -10], M.grate); for (const s of [-1, 1]) box(b, `fu_rail${s}`, [-22, 124, -14 + s * 4 - 0.1], [22, 134, -14 + s * 4 + 0.1], mesh(['########', '........', '...#....', '...#....', '########', '...#....', '...#....', '...#....', '...#....', '...#....'], { '#': ['orange', 4] }), only('north', 'south'));
  // pump: the port feeds it, its wheel turns while fuel comes in, a riser goes to each tank
  port(b, 'portf', 'fluid', [-24, 0, 40]); box(b, 'fu_mat', [-32, 0, 49], [-16, 2.6, 63], arrow(), only('up', 'south', 'east', 'west'));
  run(b, 'fu_in', [-24, 8, 32], [-24, 8, 26], 3, PIPE.ox); run(b, 'fu_in2', [-24, 8, 24], [-10, 8, 24], 2.9, M.steel); box(b, 'fu_bed', [-12, 3, 14], [22, 6, 36], M.iron); box(b, 'fu_pump', [-9, 6, 18], [7, 21, 32], paint('teal', { mean: 9 })); cyl(b, 'fu_head', [-1, 25], 21, 26, 5, M.brass, { ...R8, cap: 'up' }); box(b, 'fu_motor', [8, 6, 18], [20, 18, 32], paint('orange', { mean: 11 })); for (const z of [21, 25, 29]) box(b, `fu_fin${z}`, [9, 18, z - 0.8], [19, 19.6, z + 0.8], M.iron);
  b.group('pump', [-1, 13.5, 33], () => { roll(b, 'fu_wheel', [-1, 13.5, 34], 6.5, 2.4, 'z', M.steel, { capM: spokes }); box(b, 'fu_crank', [-2.2, 17, 35.2], [0.2, 19.4, 37.4], M.brass); });
  run(b, 'fu_out', [-30, 17, 12], [30, 17, 12], 2.6, M.steel); for (const [s, p] of [[-1, PIPE.ox], [1, PIPE.fuel]]) { run(b, `fu_up${s}`, [s * 30, 17, 14], [s * 30, 40, 14], 2.8, p); handwheel(b, `fu_v${s}`, [s * 30, 29, 18.6], 5); }
  // found from close: the tasting tap drips into a bucket
  box(b, 'fu_tap', [41, 13, 10], [43, 15, 17], M.brass); box(b, 'fu_tap2', [41.4, 10.6, 15], [42.6, 13, 16.4], M.brass); b.group('drip', [42, 10, 15.7], () => box(b, 'lit_drip', [41.5, 8.6, 15.2], [42.5, 10.4, 16.2], lit('warm', { k: 1 }))); box(b, 'fu_pail', [38.4, 3, 12], [45.6, 9, 19.2], pail); box(b, 'fu_pailin', [39, 8, 12.6], [45, 8.1, 18.6], lit('warm', { k: 1, edge: 0 }), only('up')); signpost(b, 'fuel', [50, 36], 3);
}
const spokes = skin((s) => { const cx = (s.w - 1) / 2, cy = (s.h - 1) / 2; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const d = Math.hypot(x - cx, y - cy); s.px(x, y, d > 4.6 ? 'blood' : 'iron', d > 5.6 ? 5 : d > 4.6 ? 3 : d < 1.6 ? 5 : Math.abs(x - cx) < 0.8 ? 5 : 1); } }), pail = skin((s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px(x, y, 'steel', 4 + (x === 0 ? 1.4 : x === s.w - 1 ? -1.4 : 0) + (y === 1 || y === s.h - 2 ? -1.4 : y === 0 ? 1 : 0)); });

const LOG = skin((s, c) => { if (c.face !== 'south') return void s.fill('iron', 3); s.fill('cream', 5).lift(0, 0, s.w, s.h, 1); for (const i of range(6)) s.art(2 + (i % 3) * 7, 2 + (i > 2 ? 8 : 0), ROCKET, { w: i < 5 ? ['orange', 4] : ['cream', 3] }); });
export function reserve(b) {
  slab(b, 'rs', 48, 48); tank(b, 'rs', { at: [0, -4], r: 36, ...TANKS.rs, fluid: 'ox', turn: 0, steps: true }); for (const s of [-1, 1]) for (const q of [-1, 1]) bar(b, `rs_brace${s}${q}`, [s * 42, 3, -4 + q * 42], [s * 26, 40, -4 + q * 26], 4, 4, tube('iron', { k: 4, ring: 12 }));
  run(b, 'rs_out', [-24, 10, -36], [-24, 10, -48], 3, PIPE.ox); handwheel(b, 'rs_v', [28, 24, 32], 6); box(b, 'rs_vb', [25, 21, 26], [31, 27, 30], M.brass);
  // found from close: a rocket is painted for each launch the tank has fed
  b.box('rs_log', [-12, 14, 35.2], [12, 32, 36.4], LOG, { origin: [0, 0, -4], rotation: [0, -45, 0] }); box(b, 'lit_house_rs', [-3, 180, 24], [3, 184, 27], M.warm);
}
// the pair at the tower's foot: places, sizes and frost bones of c5
export function farm(b) { for (const s of [-1, 1]) { const k = s > 0 ? 'r' : 'l', f = s > 0 ? 'ox' : 'fuel', x = s * 92; box(b, `fm_foot${s}`, [x - 28, 0, -178], [x + 28, 9, -122], stone('stone', 4.4)); tank(b, `f${k}`, { at: [x, -150], r: 24, ...TANKS[`f${k}`], fluid: f, turn: s * 90, steps: false, frost: `frost_t${k}` }); const p = PIPE[f]; run(b, `fm_pipe${s}`, [s * 88, 172, -150], [s * 41, 172, -150], 3, p); run(b, `fm_drop${s}`, [s * 41, 172, -150], [s * 41, 29, -150], 2.95, p); run(b, `fm_in${s}`, [s * 41, 29, -156], [s * 20, 29, -156], 2.9, p); box(b, `fm_vb${s}`, [s * 41 - 4, 56, -154], [s * 41 + 4, 66, -146], M.brass); handwheel(b, `fm_v${s}`, [s * 41, 61, -144], 6); } }
