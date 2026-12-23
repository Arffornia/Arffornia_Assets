// Lamppost. Lights the ground under it, and beside a quay it reports that quay: three lenses at eye height, one per pile, and a signal arm that rises with the goods.
import { ICONS, tag } from './c6_goods.mjs';
import { M, box, cone, cyl, bar, lit, metal, only, paint, picture, range, skin, stone, tube, R8 } from './c6_ground_kit.mjs';

const mast = skin((s, c) => { s.fill('cream', 4); for (let y = 0; y < s.h; y++) { const wy = Math.round(c.y1 - y) % 22; if (wy === 0) s.shr(0, y, s.w, 1, -2); if (wy === 1) s.shr(0, y, s.w, 1, 1); } s.shr(0, 0, 1, s.h, 0.8).shr(s.w - 1, 0, 1, s.h, -0.8); });
const enamel = skin((s) => { s.fill('teal', 3); s.shr(0, 0, s.w, 2, 1).shr(0, s.h - 2, s.w, 1, -1.2).rect(0, s.h - 1, s.w, 1, 'cream', 5);  });
const base = paint('orange', { mean: 30, deco(s) { if (s.side && s.h > 9) { s.shr(0, 3, s.w, 1, -1.6).shr(0, 4, s.w, 1, 1).shr(0, s.h - 4, s.w, 1, -1.6); } } });
const fuses = skin((s) => { s.fill('iron', 1).lift(0, 0, s.w, s.h, -1); for (const i of [0, 1, 2]) s.rect(1, 1 + i * 3, 3, 2, 'cream', 4).px(2, 1 + i * 3, 'brass', 5).px(2, 2 + i * 3, 'brass', 3); });
const door = skin((s, c) => { s.fill('orange', 4).lift(0, 0, s.w, s.h, 1); if (c.face === 'south') s.lift(1, 1, s.w - 2, s.h - 2, -0.9).rect(s.w - 2, 4, 1, 3, 'brass', 5); });
const lenses = skin((s) => { s.fill('iron', 1); for (const y of [1, 7, 13]) { s.rect(0, y, 5, 4, 'warm', 2).shr(1, y, 3, 1, 1.5).shr(1, y + 1, 2, 1, 2.4); for (const x of [0, 4]) s.px(x, y, 'iron', 1).px(x, y + 3, 'iron', 1); } });
// the dark that hides the lenses still to be earned; it belongs to the bone miss<i> and shrinks upwards
export const lampCover = (b, i) => box(b, `ms_lamp${i}`, [-2.6, 42, 6.9], [2.6, 60, 7.2], shade, only('south'));
export const shade = skin((s) => { s.fill('iron', 0.6); for (let y = 0; y < s.h; y += 3) s.shr(0, y, s.w, 1, 0.8); });
const bulb = skin((s, c) => { s.fill('warm', 5); s.rect(0, 0, 1, s.h, 'iron', 4).rect(s.w - 1, 0, 1, s.h, 'iron', 4); if (c.face === 'down') s.rect(0, 0, s.w, 1, 'iron', 4).rect(0, s.h - 1, s.w, 1, 'iron', 4).rect(s.w >> 1, 0, 1, s.h, 'iron', 4); else s.rect(0, s.h - 1, s.w, 1, 'iron', 4).px(s.w >> 1, 2, 'warm', 6); });
const arm = skin((s) => { s.fill('orange', 4); s.rect(s.w - 6, 0, 2, s.h, 'cream', 6).shr(0, 0, s.w, 1, 1).shr(0, s.h - 1, s.w, 1, -1.4); });

// n names it; quay: true adds the report of the quay; the light hangs over +z
export function lamp(b, n, { h = 80, quay, twin = false } = {}) {
  const o = [0, 0]; box(b, `${n}_slab`, [-8, 0, -8], [8, 4, 8], stone('stone', 4));
  cyl(b, `${n}_base`, o, 4, 22, 5, base, { ...R8, cap: 'up' }); box(b, `${n}_ring`, [-3.8, 22, -3.8], [3.8, 25, 3.8], M.brass); cyl(b, `${n}_mast`, o, 25, h, 2.6, mast, { ...R8, cap: 'none' });
  // service hatch left ajar: the fuses of the three lenses
  box(b, `${n}_box`, [-2.6, 8, 4.4], [2.6, 19, 6], fuses, only('south', 'east', 'west', 'up')); b.box(`${n}_door`, [-2.6, 8, 5.8], [2.6, 19, 6.6], door, { origin: [-2.6, 8, 6], rotation: [0, -62, 0] });
  const reach = (s) => { const k = s > 0 ? '' : 'b', z = 19 * s;
    bar(b, `${n}_arma${k}`, [0, h - 9, s * 1.5], [0, h + 5, s * 10], 3, 3, M.pole); bar(b, `${n}_armb${k}`, [0, h + 5, s * 9], [0, h + 5.01, s * 20], 3, 3, M.pole); bar(b, `${n}_stay${k}`, [0, h - 22, s * 2], [0, h + 4, s * 13], 1.4, 1.4, M.brass);
    box(b, `${n}_neck${k}`, [-2.4, h - 2, z - 2.4], [2.4, h + 7, z + 2.4], M.brass); cone(b, `${n}_shade${k}`, [0, z], h - 8, h - 1, 9.5, 3, enamel, { sides: 8, t: 1, hide: ['east', 'west', 'up', 'down'], inside: true }); cyl(b, `${n}_rim${k}`, [0, z], h - 9, h - 7.4, 9.8, M.cream, { ...R8, cap: 'none' }); cyl(b, `${n}_crown${k}`, [0, z], h - 2.2, h - 0.2, 3.9, M.brass, { ...R8, cap: 'up' });
    box(b, `lit_yard_${n}${k}`, [-2.6, h - 10, z - 2.6], [2.6, h - 3, z + 2.6], bulb, only('down', 'north', 'south', 'east', 'west')); };
  reach(1); if (twin) reach(-1); box(b, `${n}_top`, [-2, h, -2], [2, h + 4, 2], M.orange);
  if (quay === undefined) return;
  box(b, `${n}_sig`, [-3.6, 40, 2.4], [3.6, 62, 6.6], M.iron); box(b, `${n}_sigroof`, [-4.6, 62, 1.4], [4.6, 63.4, 9], M.orange); box(b, `lit_lens_${n}`, [-2.5, 42, 6.6], [2.5, 60, 6.9], lenses, only('south'));
  for (const j of range(3)) box(b, `${n}_hood${j}`, [-2.8, 47 + j * 6, 6.6], [2.8, 48 + j * 6, 9.2], M.ironL, only('up', 'south', 'east', 'west', 'down'));
  // what is counted: the mark of the goods on an enamel plate under the lenses
  box(b, `${n}_tag`, [-4.5, 30, 3], [4.5, 39, 4.2], tag(ICONS[quay]), only('south', 'up', 'east', 'west', 'down'));
  // the signal arm: down when the quay is empty, level when it is full
  roll8(b, `${n}_pivot`, [0, h - 14, 3.4]); b.group(`${n}_arm`, [0, h - 14, 4], () => { box(b, `${n}_blade`, [2, h - 16.5, 3.6], [22, h - 11.5, 4.8], arm); box(b, `${n}_tail`, [-7, h - 15.4, 3.6], [2, h - 12.6, 4.8], M.iron); });
}
const roll8 = (b, n, [x, y, z]) => box(b, n, [x - 2.5, y - 2.5, z - 2], [x + 2.5, y + 2.5, z + 2.4], M.brass);

// floodlight mast in front, aimed at the rocket: place, height and bone (fl_ml, fl_mr) of c5
const louvre = skin((s, c) => { s.fill('iron', 3.6).lift(0, 0, s.w, s.h, 1); if (c.face === 'north') for (let y = 3; y < s.h - 2; y += 3) s.rect(2, y, s.w - 4, 1, 'iron', 0).rect(2, y + 1, s.w - 4, 1, 'iron', 6); });
export function flood(b, side) {
  const k = side > 0 ? 'r' : 'l', n = `lm_${k}`; box(b, `${n}_slab`, [-9, 0, -9], [9, 6, 9], stone('stone', 4)); cyl(b, `${n}_base`, [0, 0], 6, 26, 6, base, { ...R8, cap: 'up' }); cyl(b, `${n}_mast`, [0, 0], 26, 138, 3.2, mast, { ...R8, cap: 'none' }); for (const y of [40, 58, 76, 94, 112]) box(b, `${n}_step${y}`, [-6, y, -0.8], [6, y + 1.4, 0.8], M.steel, only('up', 'south', 'north', 'east', 'west'));
  box(b, `${n}_bar`, [-17, 136, -3], [17, 141, 3], M.orange); b.group(`fl_m${k}`, [0, 149, 0], () => { box(b, `fl_case${k}`, [-14, 140, -5], [14, 158, 4], louvre); box(b, `fl_hood${k}`, [-15, 157, -5], [15, 159, 9], M.orange); for (const q of [-1, 1]) box(b, `lit_fl_m${k}${q}`, [q * 6.6 - 5.4, 142, 4], [q * 6.6 + 5.4, 156, 5], M.warm, only('south', 'down', 'east', 'west')); }, [-68, side * -141.6, 0]);
}
