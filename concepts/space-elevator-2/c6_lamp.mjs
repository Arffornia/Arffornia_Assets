// Lamppost. Lights the ground under it, and beside a quay it reports that quay: three lenses at eye height, one per pile, and a signal arm that rises with the goods.
import { ICONS, tag } from './c6_goods.mjs';
import { rod } from './c6_pipe_kit.mjs';
import { M, box, cone, cyl, bar, lit, metal, only, paint, picture, range, skin, stone, tube, R8 } from './c6_ground_kit.mjs';

const mast = skin((s, c) => { s.fill('cream', 4); for (let y = 0; y < s.h; y++) { const wy = Math.round(c.y1 - y) % 22; if (wy === 0) s.shr(0, y, s.w, 1, -2); if (wy === 1) s.shr(0, y, s.w, 1, 1); } s.shr(0, 0, 1, s.h, 0.8).shr(s.w - 1, 0, 1, s.h, -0.8); });
// enamelled steel, spun in steps: green above with a worn white lip, cream below so that it throws the light down
const enamel = skin((s, c) => { if (c.face === 'down') { s.fill('cream', 6); return; } s.fill('teal', c.face === 'up' ? 4.6 : 4); if (!s.side) return; s.shr(0, 0, s.w, 1, 1.2).shr(0, s.h - 1, s.w, 1, -1.4).shr(0, 0, 1, s.h, 0.5).shr(s.w - 1, 0, 1, s.h, -0.6); });
const lip = skin((s, c) => { s.fill('cream', c.face === 'down' ? 6 : 5); if (s.side) { s.shr(0, s.h - 1, s.w, 1, -1.6); if (s.r(3) < 0.5) s.px(2, 0, 'iron', 2).px(3, 0, 'iron', 3); } });
const base = paint('orange', { mean: 30, deco(s) { if (s.side && s.h > 9) { s.shr(0, 3, s.w, 1, -1.6).shr(0, 4, s.w, 1, 1).shr(0, s.h - 4, s.w, 1, -1.6); } } });
// fluted cast iron, with the founder's band
const flute = skin((s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px(x, y, 'iron', [5.4, 4, 2][x % 3] - (y === 0 ? -0.6 : y > s.h - 3 ? 1 : 0)); if (s.h > 14) s.rect(0, s.h >> 1, s.w, 3, 'brass', 4).shr(0, s.h >> 1, s.w, 1, 1.4).shr(0, (s.h >> 1) + 2, s.w, 1, -1.6); });
const rib = skin((s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const u = s.w > 3 ? x / (s.w - 1) : 0, k = y / (s.h - 1); s.px(x, y, u > 0.25 + 0.75 * k * k ? null : 'orange', y === 0 ? 6 : 3.6 - k); } }, { open: true });
const fuses = skin((s) => { s.fill('iron', 1).lift(0, 0, s.w, s.h, -1); for (const i of [0, 1, 2]) s.rect(1, 1 + i * 3, 3, 2, 'cream', 4).px(2, 1 + i * 3, 'brass', 5).px(2, 2 + i * 3, 'brass', 3); });
const door = skin((s, c) => { s.fill('orange', 4).lift(0, 0, s.w, s.h, 1); if (c.face === 'south') s.lift(1, 1, s.w - 2, s.h - 2, -0.9).rect(s.w - 2, 4, 1, 3, 'brass', 5); });
// three round lenses in a black plate, a bright spot on each
const EYE = ['.www.', 'wWWww', 'wWwww', 'wwwwd', '.wdd.'];
const lenses = skin((s) => { s.fill('iron', 0.6); for (const y of [0, 6, 12]) s.art(1, y, EYE, { w: ['warm', 3], W: ['warm', 6], d: ['warm', 1] }); });
// the dark that hides the lenses still to be earned; it belongs to the bone miss<i> and shrinks upwards
export const lampCover = (b, i) => box(b, `ms_lamp${i}`, [-3.5, 42, 7.1], [3.5, 60, 7.4], blind, only('south'));
const blind = skin((s) => { s.fill('iron', 0.6); for (const y of [0, 6, 12]) s.art(1, y, EYE, { w: ['glass', 0], W: ['glass', 3], d: ['iron', 0] }); });
export const shade = skin((s) => { s.fill('iron', 0.6); for (let y = 0; y < s.h; y += 3) s.shr(0, y, s.w, 1, 0.8); });
const globe = skin((s) => { s.fill('warm', 5); s.shr(0, 0, 1, s.h, -0.6).shr(s.w - 1, 0, 1, s.h, -1.2); if (s.h > 4) s.rect(1, 1, 1, 2, 'warm', 6); });
// signal blade: painted board with a white bar and a forked end
const arm = skin((s) => { s.fill('orange', 4.4); if (s.w < 6) return void s.lift(0, 0, s.w, s.h, 1); s.shr(0, 0, s.w, 1, 1).shr(0, s.h - 1, s.w, 1, -1.6); const m = (s.h - 1) / 2; for (let y = 0; y < s.h; y++) { const f = Math.round(3 - Math.abs(y - m)); for (let x = s.w - Math.max(0, f); x < s.w; x++) s.px(x, y, null); for (let k = 0; k < 3; k++) s.px(s.w - 8 - Math.max(0, f) + k, y, 'cream', 6); } }, { open: true });
const glasses = skin((s) => { s.fill('iron', 3).lift(0, 0, s.w, s.h, 1); s.rect(1, 1, 3, 3, 'red', 4).px(1, 1, 'red', 6); s.rect(1, 5, 3, 3, 'cyan', 3).px(1, 5, 'cyan', 5); });

// n names it; quay: true adds the report of the quay; the light hangs over +z
export function lamp(b, n, { h = 80, quay, twin = false } = {}) {
  const o = [0, 0]; box(b, `${n}_slab`, [-9, 0, -9], [9, 3, 9], stone('stone', 4)); box(b, `${n}_slab2`, [-7, 3, -7], [7, 5, 7], stone('stone', 5));
  // cast foot with four ribs and their nuts
  cone(b, `${n}_foot`, o, 5, 9, 6.4, 4.8, base, { sides: 8, t: 1, hide: ['east', 'west', 'up', 'down'] }); cyl(b, `${n}_base`, o, 9, 23, 4.8, base, { ...R8, cap: 'none' });
  for (const a of [45, 135, 225, 315]) { const q = { origin: [0, 0, 0], rotation: [0, a, 0] }; b.box(`${n}_rib${a}`, [4.2, 5, -0.7], [9.2, 17, 0.7], rib, { ...q, ...only('north', 'south') }); b.box(`${n}_nut${a}`, [6.6, 5, -1.4], [9.4, 7, 1.4], M.brass, { ...q, hide: ['down'] }); }
  const ring = (k, y, r, t = 2.4) => cyl(b, `${n}_ring${k}`, o, y, y + t, r, M.brass, { ...R8, cap: 'up' }); ring(0, 22.6, 5.4); cyl(b, `${n}_shaft`, o, 25, 41, 3.6, flute, { ...R8, cap: 'none' }); ring(1, 40.4, 4.4); cyl(b, `${n}_mast`, o, 42.8, h, 2.5, mast, { ...R8, cap: 'none' }); ring(2, h - 2, 3.6);
  // service hatch left ajar: the fuses of the three lenses
  box(b, `${n}_box`, [-2.6, 10, 4.2], [2.6, 21, 5.6], fuses, only('south', 'east', 'west', 'up')); b.box(`${n}_door`, [-2.6, 10, 5.4], [2.6, 21, 6.2], door, { origin: [-2.6, 10, 5.6], rotation: [0, -62, 0] });
  // a swan neck in four lengths, a scroll that carries it, a bell of enamelled steel, a glass globe behind its guard
  const reach = (s) => { const k = s > 0 ? '' : 'b', z = 20 * s, N = [[h, 0], [h + 9, 2], [h + 14, 8], [h + 14, 14], [h + 9, 20]]; N.slice(1).forEach(([y, d], i) => rod(b, `${n}_neck${k}${i}`, [0, N[i][0] - 0.3, s * N[i][1]], [0, y, s * d], 1.7, M.pole));
    N.slice(1, 4).forEach(([y, d], i) => box(b, `${n}_knot${k}${i}`, [-2.2, y - 2.2, s * d - 2.2], [2.2, y + 2.2, s * d + 2.2], M.brass)); bar(b, `${n}_scroll${k}`, [0, h - 12, s * 2], [0, h + 2, s * 9], 1.4, 1.6, M.brass); bar(b, `${n}_scroll2${k}`, [0, h + 2, s * 9], [0, h + 12.6, s * 9.4], 1.4, 1.6, M.brass); box(b, `${n}_curl${k}`, [-1, h - 1, s * 10 - 1.6], [1, h + 2.6, s * 10 + 1.6], M.brass);
    cyl(b, `${n}_cap${k}`, [0, z], h + 3, h + 9, 3, M.brass, { ...R8, cap: 'up' }); for (const [q, r, y0, y1, m] of [[0, 4.4, 1.2, 3.4, enamel], [1, 6.6, -0.8, 1.2, enamel], [2, 8.8, -2.8, -0.8, enamel], [3, 10.6, -4.6, -2.8, enamel], [4, 11.2, -5.8, -4.6, lip]]) cyl(b, `${n}_bell${k}${q}`, [0, z], h + y0, h + y1, r, m, { ...R8, cap: 'both' });
    cyl(b, `lit_yard_${n}${k}`, [0, z], h - 10.4, h - 5.8, 4, globe, { ...R8, cap: 'none' }); cyl(b, `lit_yard_${n}${k}x`, [0, z], h - 12, h - 10.4, 2.6, globe, { ...R8, cap: 'down' });
    for (const a of [0, 90, 180, 270]) b.box(`${n}_guard${k}${a}`, [-0.5, h - 13, z + 5], [0.5, h - 5.8, z + 6], M.ironL, { origin: [0, h, z], rotation: [0, a + 45, 0], hide: ['up'] }); for (const a of [45, 135]) b.box(`${n}_guardx${k}${a}`, [-0.5, h - 13.8 + a / 900, z - 6], [0.5, h - 12.8 + a / 900, z + 6], M.ironL, { origin: [0, h, z], rotation: [0, a, 0] }); };
  reach(1); if (twin) reach(-1);
  if (quay === undefined) { for (const [i, y] of [50, 58, 66].entries()) box(b, `${n}_peg${i}`, [-6, y, -0.7], [6, y + 1.4, 0.7], M.steel, { hide: [] }); return; }
  // signal case on two straps: a hood with cheeks over each lens
  for (const y of [44, 57]) box(b, `${n}_strap${y}`, [-3.2, y, -3.2], [3.2, y + 1.8, 3], M.brass, { hide: ['south'] }); box(b, `${n}_sig`, [-4.4, 41, 2.6], [4.4, 61.4, 6.8], M.iron); box(b, `${n}_sigroof`, [-5.4, 61.4, 1.6], [5.4, 63, 10], M.orange); box(b, `${n}_sigsill`, [-5, 39.6, 2.2], [5, 41, 7.6], M.brass); box(b, `lit_lens_${n}`, [-3.5, 42, 6.8], [3.5, 60, 7.1], lenses, only('south'));
  for (const j of range(3)) { const y = 47.4 + j * 6; box(b, `${n}_hood${j}`, [-3.6, y, 6.8], [3.6, y + 0.8, 10.4], M.ironL, { hide: ['north'] }); for (const q of [-1, 1]) box(b, `${n}_cheek${j}${q}`, [q * 3.6 - (q > 0 ? 0.7 : 0), y - 3, 6.8], [q * 3.6 + (q > 0 ? 0 : 0.7), y, 9.4], M.ironL, { hide: ['north', 'up'] }); }
  // what is counted: the mark of the goods on an enamel plate under the lenses
  box(b, `${n}_tag`, [-4.5, 28.6, 3.8], [4.5, 37.6, 5], tag(ICONS[quay]), only('south', 'up', 'east', 'west', 'down')); for (const y of [27.4, 37.6]) box(b, `${n}_tagb${y}`, [-5, y, 3.4], [5, y + 1.2, 5.6], M.brass);
  // the signal arm: down when the quay is empty, level when it is full. Its glasses and its weight balance the blade, a rod goes down into the case
  const y = h - 8; box(b, `${n}_pivot`, [-2.6, y - 2.6, 1.8], [2.6, y + 2.6, 4.2], M.iron); box(b, `${n}_rod`, [-4.6, 63, 4.6], [-3.6, y - 3, 5.6], M.rod, only('north', 'south', 'east', 'west'));
  b.group(`${n}_arm`, [0, y, 5], () => { box(b, `${n}_blade`, [2.6, y - 3, 5], [27, y + 3, 6], arm, { hide: ['east', 'west'] }); box(b, `${n}_boss`, [-2, y - 2, 4.4], [2.6, y + 2, 7], M.brass); box(b, `${n}_glass`, [-7, y - 4.5, 5], [-2, y + 4.5, 6], glasses); box(b, `${n}_wt`, [-10.4, y - 2.4, 4.6], [-7, y + 2.4, 6.6], M.hazard); });
}

// floodlight mast in front, aimed at the rocket: place, height and bone (fl_ml, fl_mr) of c5
const louvre = skin((s, c) => { s.fill('iron', 3.6).lift(0, 0, s.w, s.h, 1); if (c.face === 'north') for (let y = 3; y < s.h - 2; y += 3) s.rect(2, y, s.w - 4, 1, 'iron', 0).rect(2, y + 1, s.w - 4, 1, 'iron', 6); });
export function flood(b, side) {
  const k = side > 0 ? 'r' : 'l', n = `lm_${k}`; box(b, `${n}_slab`, [-9, 0, -9], [9, 6, 9], stone('stone', 4)); cyl(b, `${n}_base`, [0, 0], 6, 26, 6, base, { ...R8, cap: 'up' }); cyl(b, `${n}_mast`, [0, 0], 26, 138, 3.2, mast, { ...R8, cap: 'none' }); for (const y of [40, 58, 76, 94, 112]) box(b, `${n}_step${y}`, [-6, y, -0.8], [6, y + 1.4, 0.8], M.steel, only('up', 'south', 'north', 'east', 'west'));
  box(b, `${n}_bar`, [-17, 136, -3], [17, 141, 3], M.orange); b.group(`fl_m${k}`, [0, 149, 0], () => { box(b, `fl_case${k}`, [-14, 140, -5], [14, 158, 4], louvre); box(b, `fl_hood${k}`, [-15, 157, -5], [15, 159, 9], M.orange); for (const q of [-1, 1]) box(b, `lit_fl_m${k}${q}`, [q * 6.6 - 5.4, 142, 4], [q * 6.6 + 5.4, 156, 5], M.warm, only('south', 'down', 'east', 'west')); }, [-68, side * -141.6, 0]);
}
