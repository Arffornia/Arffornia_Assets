// Tanks: the pair at the tower's foot, the depot and the big reserve. A float on a wire drives the pointer of the outside scale, so the level is read from afar.
import { X } from './c5_kit.mjs';
import { port } from './c5_port.mjs';
import { M, R8, box, bar, brick, cone, cyl, hsh, mesh, metal, only, paint, range, roll, skin, stone, tube } from './c6_ground_kit.mjs';
import { FARM_Z, TANKS } from './c6_ground_spec.mjs';
import { arrow } from './c6_quay.mjs';
import { flange, path, valve } from './c6_pipe_kit.mjs';
import { signpost } from './c6_sign.mjs';

const DROP = ['...w...', '...w...', '..www..', '.wwwww.', '.wwwww.', 'wwwwwww', 'wwwwwww', '.wwwww.'], FLAKE = ['...w...', '.w.w.w.', '..www..', 'wwwwwww', '..www..', '.w.w.w.', '...w...'], ROCKET = ['..w..', '.www.', '.w.w.', '.www.', '.www.', 'wwwww', 'w.w.w'];
// welded shell: courses of 26 px whose joints step from side to side, a band of the fluid's colour, its mark on the front, rain streaks under the joints
const shell = (f) => skin((s, c) => { const hue = f === 'ox' ? 'teal' : 'orange'; s.fill('steel', 4.2); const n = +c.name.split('#')[1] || 1, side = n + (c.face === 'north' ? 4 : 0);
  for (let y = 0; y < s.h; y++) { const wy = Math.round(c.y1 - y) - Math.round(c.y0), r = Math.floor(wy / 26), v = wy % 26, t = hsh(r, side >> 1, 3); for (let x = 0; x < s.w; x++) { s.sh(x, y, [-0.6, 0, 0.2, 0.6][Math.floor(t * 4)] + (v === 25 ? 1.2 : v === 0 ? -2 : v === 1 ? -0.8 : 0)); if ((v === 3 || v === 22) && x % 5 === 2) s.sh(x, y, -1.6); if (v === 21 && x % 5 === 2) s.sh(x, y, 1.4); if ((r + side) % 2 && x === (s.w >> 1)) s.sh(x, y, -1.6); if ((r + side) % 2 && x === (s.w >> 1) + 1) s.sh(x, y, 1); } }
  for (const k of [0, 1]) { const x = 2 + Math.floor(hsh(side, k, 9) * (s.w - 4)), y = Math.floor(hsh(side, k, 11) * s.h * 0.6), l = 7 + Math.floor(hsh(side, k, 13) * 12); s.shr(x, y, 1, l, -0.8).shr(x + 1, y, 1, l >> 1, -0.5); }
  const b0 = Math.round(s.h * 0.34), bh = Math.min(24, Math.round(s.h * 0.2)); s.rect(0, b0, s.w, bh, hue, 4).shr(0, b0, s.w, 1, 1.4).shr(0, b0 + bh - 1, s.w, 1, -1.6); s.rect(0, b0 + 2, s.w, 1, 'cream', 5).rect(0, b0 + bh - 4, s.w, 1, 'cream', 5); if ((side === 2 || side === 4 || side === 6 || side === 8) && s.w > 13) s.art((s.w >> 1) - 3, b0 + (bh >> 1) - 4, f === 'ox' ? FLAKE : DROP, { w: ['cream', 6] });
  const m = Math.round(s.h * 0.64); s.rect(0, m, s.w, 4, 'iron', 4).shr(0, m, s.w, 1, 1.4).shr(0, m + 3, s.w, 1, -1.6); for (let x = 2; x < s.w; x += 5) s.sh(x, m + 1, 1.6);
  for (let x = 0; x < s.w; x++) if (hsh(x, side, 5) < 0.3) s.px(x, b0 + bh - 1, 'steel', 3); s.shr(0, 0, 1, s.h, 1).shr(s.w - 1, 0, 1, s.h, -1.2); });
const dome = skin((s) => { s.fill('steel', 5); s.shr(0, 0, 1, s.h, 1).shr(s.w - 1, 0, 1, s.h, -1.6); for (let y = 6; y < s.h; y += 7) s.shr(0, y, s.w, 1, -1.8).shr(0, y + 1, s.w, 1, 0.8); }), ladder = mesh(['##....##', '##....##', '########', '##....##', '##....##'], { '#': ['iron', 5] });
const scale = skin((s, c) => { if (c.face !== 'south') return void s.fill('iron', 3).lift(0, 0, s.w, s.h, 1); s.fill('cream', 5).lift(0, 0, s.w, s.h, 1); for (let y = 2; y < s.h - 2; y += 1) { const k = (s.h - 3 - y); if (k % 4 === 0) s.rect(s.w - (k % 16 === 0 ? 5 : 3), y, k % 16 === 0 ? 4 : 2, 1, 'iron', 1); } s.rect(1, s.h - Math.round(s.h * 0.2), 2, Math.round(s.h * 0.2) - 1, 'blood', 4).rect(1, 1, 2, Math.round(s.h * 0.16), 'teal', 4); });

// n: name; at: centre; fluid 'ox' or 'fuel'; the scale hangs at angle `turn` from the front
export function tank(b, n, { at: [x, z], r, y0 = 3, y1, fluid = 'ox', turn = 0, steps = true, frost, hatch }, pointers) {
  const o = [x, z], hue = fluid === 'ox' ? M.teal : M.orange; cyl(b, `${n}_ring`, o, y0, y0 + 9, r + 2, brick('rust'), { ...R8, cap: 'up' }); cyl(b, `${n}_shell`, o, y0 + 9, y1, r, shell(fluid), { ...R8, cap: 'none' });
  for (const [k, y] of [[0, y0 + 9], [2, y1 - 5]]) cyl(b, `${n}_hoop${k}`, o, y, y + 5, r + 1.6, hue, { ...R8, cap: k === 0 ? 'up' : 'down' });
  cone(b, `${n}_dome`, o, y1, y1 + r * 0.55, r + 0.4, r * 0.42, dome, { sides: 8, hide: ['east', 'west', 'down', 'up'] }); const t = y1 + r * 0.55; box(b, `${n}_neck`, [x - r * 0.36, t - 1, z - r * 0.36], [x + r * 0.36, t + 6, z + r * 0.36], hue); box(b, `${n}_valve`, [x - 2, t + 6, z - 2], [x + 2, t + 11, z + 2], M.brass); box(b, `${n}_flap`, [x - 3, t + 11, z - 3], [x + 3, t + 12.4, z + 3], M.iron);
  const q = { origin: [x, 0, z], rotation: turn ? [0, turn, 0] : undefined }, s0 = y0 + 22, s1 = y1 - 10;
  b.box(`${n}_scale`, [x - 6, s0, z + r + 0.4], [x + 6, s1, z + r + 2.3], M.iron, q); b.box(`lit_gauge_s${n}`, [x - 6, s0, z + r + 2.3], [x + 6, s1, z + r + 2.4], scale, { ...q, ...only('south') }); b.box(`${n}_pulley`, [x - 2, s1 + 1, z + r - 1], [x + 2, s1 + 5, z + r + 5], M.brass, q); b.box(`${n}_wire`, [x + 0.6, s0, z + r + 3], [x + 1.4, s1 + 3, z + r + 3.8], M.rod, { ...q, ...only('south', 'east', 'west') });
 pointers.push([n, (up) => b.box(`lit_gauge_${n}`, [x - 7, up ? s1 - 8 : s0 + 1, z + r + 2.6], [x + 3, up ? s1 - 4.4 : s0 + 4.6, z + r + 5], pointer, q)]);
  if (steps) { const l = { origin: [x, 0, z], rotation: [0, turn + 90, 0] }; b.box(`${n}_lad`, [x - 4, y0 + 4, z + r + 4.6], [x + 4, y1 + 5, z + r + 4.7], ladder, { ...l, ...only('north', 'south') }); for (const y of [y0 + 24, y1 - 14]) b.box(`${n}_ladb${y}`, [x - 4, y, z + r], [x + 4, y + 1.6, z + r + 4.6], M.iron, { ...l, ...only('up', 'down', 'east', 'west') }); }
  if (hatch) { const [a, y] = hatch, g = { origin: [x, 0, z], rotation: [0, a, 0] }; b.box(`${n}_hat`, [x - 8, y - 8, z + r - 1], [x + 8, y + 8, z + r + 1], hatchM, g); b.box(`${n}_hatl`, [x - 6, y - 6, z + r + 1], [x + 6, y + 6, z + r + 2.4], hatchL, g); b.box(`${n}_hath`, [x - 3.4, y - 1, z + r + 2.4], [x + 3.4, y + 1, z + r + 4.4], M.brass, g); b.box(`${n}_hatg`, [x + 6, y - 5, z + r + 0.6], [x + 8, y + 5, z + r + 3], M.iron, g); }
  if (frost) b.group(frost, [x, y0 + 15, z], () => cyl(b, `frost_${n}`, o, y0 + 15, y1 - 6, r + 0.4, X.frostSkin, { ...R8, cap: 'none' })); return { s0, s1 };
}
// inspection door: bolted frame, dished lid with a brass bar, hinge at the right
const hatchM = skin((s) => { s.fill('iron', 4).lift(0, 0, s.w, s.h, 1.2); for (const x of [1, s.w >> 1, s.w - 2]) for (const y of [1, s.h - 3]) s.bolt(x, y, 2); }), hatchL = skin((s) => { s.fill('steel', 4.6).lift(0, 0, s.w, s.h, 1.3); if (s.w > 8 && s.h > 8) s.lift(2, 2, s.w - 4, s.h - 4, -1.3); });
const pointer = skin((s) => { s.fill('red', 3); s.lift(0, 0, s.w, s.h, 1); if (s.w > 6) s.rect(s.w - 3, 1, 2, s.h - 2, 'warm', 6); });

export const wheelM = skin((s) => { const cx = (s.w - 1) / 2, cy = (s.h - 1) / 2; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const d = Math.hypot(x - cx, y - cy); s.px(x, y, d > cx + 0.4 ? null : d > cx - 1.4 ? 'blood' : Math.min(Math.abs(x - cx), Math.abs(y - cy)) < 1 ? 'blood' : d < 2 ? 'brass' : null, d > cx - 1 ? 5 : 4); } }, { open: true });
export const rimR = metal('blood', 4, { step: 0 });
// hand wheel facing +z
export const handwheel = (b, bone, [x, y, z], r = 5) => { box(b, `${bone}_w`, [x - r, y - r, z], [x + r, y + r, z + 1.2], wheelM, only('south', 'north')); roll(b, `${bone}_r`, [x, y, z + 0.6], r, 2.2, 'z', rimR, { cap: false }); box(b, `${bone}_h`, [x - 1.2, y - 1.2, z - 2.4], [x + 1.2, y + 1.2, z + 2], M.brass); };
const slab = (b, n, w, d) => { box(b, `${n}_slab`, [-w, 0, -d], [w, 3, d], stone('stone', 4.4)); for (const s of [-1, 1]) { box(b, `${n}_edge${s}`, [s * w - (s > 0 ? 4 : 0.6), 0, -d - 0.4], [s * w + (s > 0 ? 0.6 : 4), 4, d + 0.4], M.iron); } };
export { slab };
const coat = (hue) => skin((s) => { s.fill(hue, 4); const v = s.h > s.w, L = v ? s.h : s.w; for (let l = 9; l < L - 2; l += 20) v ? s.shr(0, l, s.w, 1, -1.8).shr(0, l + 1, s.w, 1, 1.3) : s.shr(l, 0, 1, s.h, -1.8).shr(l + 1, 0, 1, s.h, 1.3); });
export const PIPE = { ox: coat('teal'), fuel: coat('orange') };
// round pipe from f to t; the ends reach half a pipe further so that bends close
export const run = (b, n, f, t, r, m) => { const k = [0, 1, 2].find((i) => Math.abs(t[i] - f[i]) > 0.01), c = f.map((v, i) => (v + t[i]) / 2), len = Math.abs(t[k] - f[k]) + r * 1.2; if (k === 1) cyl(b, n, [c[0], c[2]], c[1] - len / 2, c[1] + len / 2, r, m, { ...R8, cap: 'none' }); else roll(b, n, c, r, len, k ? 'z' : 'x', m, { cap: false }); };
const flow = skin((s, c) => { s.fill('cream', 5).lift(0, 0, s.w, s.h, 1); if (c.face === 'east' || c.face === 'west') return; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const v = Math.abs(y - (s.h - 1) / 2), u = c.face === 'north' ? s.w - 1 - x : x; if (u > 2 && u < s.w - 2 && (u < 6 ? v < (6 - (u > 5 ? 5 : u)) * 0 + (u - 2) * 0.9 : v < 1)) s.px(x, y, 'iron', 1); } });
// sleeve along x with the arrow of the flow, towards -x
export const sleeve = (b, n, [x, y, z]) => box(b, n, [x - 6, y - 3.7, z - 3.7], [x + 6, y + 3.7, z + 3.7], flow);

export function depot(b) {
  slab(b, 'fu', 64, 48); const P = []; tank(b, 'a0', { at: [-30, -14], r: 25, hatch: [-65, 40], ...TANKS.a0, fluid: 'ox', turn: -20 }, P); tank(b, 'a1', { at: [30, -14], r: 25, hatch: [65, 40], ...TANKS.a1, fluid: 'fuel', turn: 20 }, P); b.group('lvl_a', [0, 27, 0], () => P.forEach(([, f]) => f())); box(b, 'fu_walk', [-30, 122, -18], [30, 124, -10], M.grate); for (const s of [-1, 1]) box(b, `fu_rail${s}`, [-22, 124, -14 + s * 4 - 0.1], [22, 134, -14 + s * 4 + 0.1], mesh(['########', '........', '...#....', '...#....', '########', '...#....', '...#....', '...#....', '...#....', '...#....'], { '#': ['orange', 4] }), only('north', 'south'));
  // pump: the port feeds it, its wheel turns while fuel comes in, a riser goes to each tank
  port(b, 'portf', 'fluid', [-24, 0, 40]); box(b, 'fu_mat', [-32, 0, 49], [-16, 2.6, 63], arrow(), only('up', 'south', 'east', 'west'));
  run(b, 'fu_in', [-24, 8, 32], [-24, 8, 26], 3, PIPE.ox); run(b, 'fu_in2', [-24, 8, 24], [-10, 8, 24], 2.9, M.steel); box(b, 'fu_bed', [-12, 3, 14], [22, 6, 36], M.iron); box(b, 'fu_pump', [-9, 6, 18], [7, 21, 32], paint('teal', { mean: 9 })); cyl(b, 'fu_head', [-1, 25], 21, 26, 5, M.brass, { ...R8, cap: 'up' }); roll(b, 'fu_motor', [14.4, 13, 25], 5.6, 11.6, 'x', paint('orange', { mean: 11 }), { capM: M.iron }); for (const q of range(4)) roll(b, `fu_fin${q}`, [10.6 + q * 2.6, 13, 25], 6.8, 1, 'x', M.ironL); box(b, 'fu_mfoot', [9, 6, 20], [20, 8, 30], M.iron); box(b, 'fu_mbox', [11, 18.6, 22], [18, 22, 28], M.cream); roll(b, 'fu_shaft', [7.8, 13, 25], 2.4, 3, 'x', M.brass); flange(b, 'fu_pf', [-1, 28.6, 25], 1, 2.8); path(b, 'fu_pu', [[-1, 26, 25], [-1, 36, 25], [-1, 36, 12], [-1, 17, 12]], 2.4, M.steel, { bend: 4 });
  b.group('pump', [-1, 13.5, 33], () => { roll(b, 'fu_wheel', [-1, 13.5, 34], 6.5, 2.4, 'z', M.steel, { capM: spokes }); box(b, 'fu_crank', [-2.2, 17, 35.2], [0.2, 19.4, 37.4], M.brass); });
  run(b, 'fu_out', [-30, 17, 12], [30, 17, 12], 2.6, M.steel); for (const [s, p] of [[-1, PIPE.ox], [1, PIPE.fuel]]) { path(b, `fu_up${s}`, [[s * 30, 17, 14], [s * 30, 46, 14], [s * 30, 46, 8]], 2.8, p, { bend: 4 }); flange(b, `fu_uf${s}`, [s * 30, 21.6, 14], 1, 2.8); flange(b, `fu_ug${s}`, [s * 30, 46, 11.4], 2, 2.8); handwheel(b, `fu_v${s}`, [s * 30, 31, 18.6], 5); box(b, `fu_vs${s}`, [s * 30 - 1, 30, 14], [s * 30 + 1, 32, 18.2], M.rod); }
  // found from close: a tap low on the fuel tank, and the can somebody is filling
  box(b, 'fu_tap', [42, 17, 6], [45, 20, 16], M.brass); box(b, 'fu_taph', [40, 20, 12.6], [47, 21.6, 14.6], rimR); box(b, 'fu_tapn', [42.6, 14.6, 13.4], [44.4, 17, 15.6], M.brass); box(b, 'fu_can', [36, 3, 11], [47, 13, 18], can); box(b, 'fu_canh', [37.4, 13, 13.6], [41, 15.4, 15.4], M.orange); box(b, 'fu_cann', [42, 13, 13], [45, 14.4, 16], M.iron); signpost(b, 'fuel', [76, 30], 1);
}
const bolted = skin((s) => { s.fill('orange', 4).lift(0, 0, s.w, s.h, 1.2); if (s.w > 6 && s.h > 6) for (const x of [1, s.w - 3]) for (const y of [1, s.h - 3]) s.bolt(x, y, 1.6); });
const can = skin((s) => { s.fill('orange', 4).lift(0, 0, s.w, s.h, 1.2); if (s.side && s.w > 8) for (let k = 0; k < 8; k++) for (const x of [1 + k, s.w - 2 - k]) s.sh(x, 1 + k, 1.3).sh(x, 2 + k, -1.3); });
const spokes = skin((s) => { const cx = (s.w - 1) / 2, cy = (s.h - 1) / 2; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const d = Math.hypot(x - cx, y - cy); s.px(x, y, d > 4.6 ? 'blood' : 'iron', d > 5.6 ? 5 : d > 4.6 ? 3 : d < 1.6 ? 5 : Math.abs(x - cx) < 0.8 ? 5 : 1); } });

const LOG = skin((s, c) => { if (c.face !== 'south') return void s.fill('iron', 3); s.fill('cream', 5).lift(0, 0, s.w, s.h, 1); for (const i of range(6)) s.art(3 + (i % 3) * 8, 2 + (i > 2 ? 9 : 0), ROCKET, { w: i < 5 ? ['orange', 3] : ['cream', 3] }); });
export function reserve(b) {
  slab(b, 'rs', 48, 48); const P = []; tank(b, 'rs', { at: [0, -4], r: 36, hatch: [-45, 76], ...TANKS.rs, fluid: 'ox', turn: 0, steps: true }, P); b.group('lvl_rs', [0, 27, 0], () => P[0][1]()); for (const s of [-1, 1]) for (const q of [-1, 1]) bar(b, `rs_brace${s}${q}`, [s * 42, 3, -4 + q * 42], [s * 26, 40, -4 + q * 26], 4, 4, tube('iron', { k: 4, ring: 12 }));
  for (const s of [-1, 1]) for (const q of [-1, 1]) { b.box(`rs_plate${s}${q}`, [-5.5, 33, 35], [5.5, 46, 37.4], bolted, { origin: [0, 0, -4], rotation: [0, Math.atan2(s, q) * 180 / Math.PI, 0] }); box(b, `rs_shoe${s}${q}`, [s * 42 - 4.6, 3, -4 + q * 42 - 4.6], [s * 42 + 4.6, 6, -4 + q * 42 + 4.6], M.orange); }
  run(b, 'rs_out', [-24, 10, -36], [-24, 10, -48], 3, PIPE.ox); run(b, 'rs_dr', [0, 17, 28], [0, 17, 37], 3, M.steel); box(b, 'rs_vb', [-4, 13, 36], [4, 21, 41], M.brass); handwheel(b, 'rs_v', [0, 17, 43], 6);
  // a rocket is painted for each launch the tank has fed; the plate hangs next to the gauge under its own strip of light
  const g = { origin: [0, 0, -4], rotation: [0, 45, 0] }; b.box('rs_log', [-13, 46, 32], [13, 66, 33.4], LOG, g); b.box('rs_logh', [-14, 66, 31], [14, 68, 37], M.teal, g); b.box('lit_house_rl', [-11, 65.2, 33.6], [11, 66, 35.6], M.warm, { ...g, ...only('down', 'south') }); box(b, 'lit_house_rs', [-3, 180, 24], [3, 184, 27], M.warm);
}
// the pair at the tower's foot: places, sizes and frost bones of c5
export function farm(b) { const P = [], z = FARM_Z; for (const s of [-1, 1]) { const k = s > 0 ? 'r' : 'l', f = s > 0 ? 'ox' : 'fuel', x = s * 92; box(b, `fm_foot${s}`, [x - 28, 0, z - 28], [x + 28, 9, z + 28], stone('stone', 4.4)); tank(b, `f${k}`, { at: [x, z], r: 24, ...TANKS[`f${k}`], fluid: f, turn: s * 90, steps: false, frost: `frost_t${k}` }, P); P.pop()[1](1); const p = PIPE[f]; path(b, `fm_p${s}`, [[s * 84, 172, z], [s * 40, 172, z], [s * 40, 29, z], [s * 40, 29, -166], [s * 20, 29, -166]], 3, p); valve(b, `fm_v${s}`, [s * 40, 61, z], [0, 1, 0], 3, [0, 0, -1]); } }
