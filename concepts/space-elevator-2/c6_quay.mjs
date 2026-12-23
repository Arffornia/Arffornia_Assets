// Delivery quay. Goods enter by the port, slide out under the curtain on rollers and wait for the crane. The floor weighs them: the dial turns with each pile.
// The screen shows what this quay wants and three slots that fill in: an empty slot is what is still missing.
import { port } from './c5_port.mjs';
import { M, bar, box, brick, cyl, metal, only, paint, picture, planks, range, roll, skin, stone, tube, hsh } from './c6_ground_kit.mjs';
import { goods } from './c6_goods.mjs';
import { DECK_Y, UNIT, INSIDE } from './c6_ground_spec.mjs';

const ICON = [
  ['....SSSS....', '...SssssD...', '...sssssD...', '............', '.SSSS..SSSS.', 'SssssDSssssD', 'sssssDsssssD', 'DDDDD.DDDDD.', '............'],
  ['OOOOOOOOOOOO', 'OwwwwwwwwwoO', 'OwowwwwwowwO', 'OwwowwwowwwO', 'OwwwowowwwwO', 'OwwwwowwwwwO', 'OwwwowowwwwO', 'OwwowwwowwwO', 'OOOOOOOOOOOO'],
  ['..TTTTTTTT..', '.tTTTTTTTTt.', '.tttttttttt.', '.wwwwwwwwww.', '.wwwwTwwwww.', '.wwwTTTwwww.', '.wwwwTwwwww.', '.tttttttttt.', '..tttttttt..'],
  ['gg........gg', 'gCCcCcCcCCgg', 'ggCcCcCcCcgg', 'ggCcCcCcCcgg', 'ggCcCcCcCcgg', 'ggCcCcCcCcgg', 'ggCcCcCcCcgg', 'ggCcCcCcCcgg', 'gg........gg']];
const INK = { s: ['steel', 4], S: ['steel', 6], D: ['steel', 2], o: ['orange', 3], O: ['orange', 5], w: ['cream', 5], t: ['teal', 3], T: ['teal', 5], c: ['copper', 3], C: ['copper', 5], g: ['wood', 4] };
const HUE = [['steel', 5], ['orange', 5], ['cyan', 3], ['copper', 5]];
const screen = (k) => skin((s, c) => { s.fill('iron', 0); for (let y = 1; y < s.h; y += 3) s.shr(0, y, s.w, 1, 0.4); s.rect(0, 0, s.w, 1, 'cyan', 1).rect(0, s.h - 1, s.w, 1, 'cyan', 1).rect(0, 0, 1, s.h, 'cyan', 1).rect(s.w - 1, 0, 1, s.h, 'cyan', 1); ICON[k].forEach((l, j) => [...l].forEach((ch, i) => INK[ch] && s.rect(3 + i * 2, 3 + j * 2, 2, 2, ...INK[ch]))); for (const j of [0, 1, 2]) { const x = 30, y = s.h - 8 - j * 7; for (let q = 0; q < 8; q += 2) s.px(x + q, y, 'cyan', 1).px(x + q, y + 4, 'cyan', 1); s.px(x, y + 2, 'cyan', 1).px(x + 7, y + 2, 'cyan', 1); } });
const slot = (k) => skin((s) => { s.fill(...HUE[k]).lift(0, 0, s.w, s.h, 1); });
const curtain = skin((s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const v = x % 4; s.px(x, y, v === 3 ? null : 'canvas', (v === 0 ? 5 : 4) - (y < 1 ? 2 : 0) - (y > s.h - 4 ? 1.4 : 0) - (hsh(x >> 2, y >> 2, 3) < 0.15 ? 0.8 : 0)); } }, { open: true });
const roof = skin((s) => { if (!s.side) for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px(x, y, 'orange', [5, 4, 2.6, 3.4][x % 4] + (y === 0 ? 1 : y === s.h - 1 ? -1 : 0)); else { s.fill('orange', 3); for (let x = 0; x < s.w; x += 4) s.shr(x, 0, 2, s.h, 1.6); } if (!s.side && s.w > 20) for (const x of [9, 41]) s.px(x, 3, 'iron', 4).px(x, 4, 'rust', 3).px(x, 5, 'rust', 4); });
const TALLY = ['.w.w.w.w...', '.w.w.w.w...', '.wwwwwww...', '.w.w.w.w...', '...........', '.w.w.w.....', '.w.w.w.....', '.w.w.w.....'];
const dial = skin((s) => { const cx = (s.w - 1) / 2, cy = (s.h - 1) / 2; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy); s.px(x, y, r > 7 ? 'brass' : 'cream', r > 7 ? 4 : r > 6 ? 3 : 5.4); if (r > 4.4 && r < 6.2 && Math.min(Math.abs(dx), Math.abs(dy)) < 0.6) s.px(x, y, 'iron', 1); } });
const EMBLEM = ['....O....', '...OOO...', '..OO.OO..', '..O...O..', '..OO.OO..', '.OOOOOOO.', 'OO.OOO.OO', 'O...w...O', '....w....'], backing = paint('iron', { mean: 16, k: 4, chip: 'steel', grime: false }), casing = { paint(c) { if (c.face !== 'north') return backing.paint(c); skin((s) => { s.fill('iron', 3.4).lift(0, 0, s.w, s.h, 1).shr(2, 2, s.w - 4, s.h - 4, 0.6).lift(2, 2, s.w - 4, s.h - 4, -1); for (let y = 6; y < 20; y += 3) s.rect(5, y, 9, 1, 'iron', 0).rect(5, y + 1, 9, 1, 'iron', 6).rect(s.w - 14, y, 9, 1, 'iron', 0).rect(s.w - 14, y + 1, 9, 1, 'iron', 6); s.art((s.w >> 1) - 4, 9, EMBLEM, { O: ['orange', 5], w: ['cream', 5] }); for (const x of [3, s.w - 4]) for (const y of [3, s.h - 5]) s.bolt(x, y, 2.4); }).paint(c); } };
export const arrow = (r = 'orange') => skin((s) => { if (s.side) return void s.fill('iron', 2); s.fill('iron', 2.4); s.lift(0, 0, s.w, s.h, 0.6); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const u = Math.abs(x - s.w / 2 + 0.5); if ((y > 0 && y < 7 && u <= y - 0.5) || (y >= 7 && y < 13 && u < 3)) s.px(x, y, r, 5 - (hsh(x >> 1, y >> 1, 4) < 0.16 ? 1.6 : 0)); } });
const bumper = skin((s, c) => { s.fill('orange', 4).lift(0, 0, s.w, s.h, 1); if (c.face === 'south') s.rect(1, 3, 3, 5, 'rubber', 3).lift(1, 3, 3, 5, 1); if (s.side) s.shr(0, s.h - 2, s.w, 2, -1); });
const rollr = tube('steel', { k: 3.6, ring: 19 }), wall = brick('rust'), deckp = paint('iron', { mean: 19, k: 2, chip: 'steel', grime: false });

export function quay(b, i, side) {
  const n = `st${i}`, q = -side;
  box(b, `${n}_foot`, [-33, 0, -33], [33, 3, 16], stone('stone', 4)); box(b, `${n}_bed`, [-31, 3, -31], [31, 4, 13], deckp, only('up'));
  // weighing floor: an orange frame with rollers in it
  box(b, `${n}_front`, [-31, 3, 12.4], [31, 6.4, 15.4], M.hazard); for (const s of [-1, 1]) box(b, `${n}_rim${s}`, [s * 31 - (s > 0 ? 2.4 : 0), 3, -12], [s * 31 + (s > 0 ? 0 : 2.4), 6.4, 12.4], M.orange); for (const z of range(5)) box(b, `${n}_roll${z}`, [-28.6, 4, -10 + z * 4.6], [28.6, DECK_Y, -7.6 + z * 4.6], rollr, only('up', 'south'));
  for (const s of [-1, 1]) { box(b, `${n}_stop${s}`, [s * 34.5 - 2.5, 0, 11], [s * 34.5 + 2.5, 11, 16], bumper); }
  // shed: brick cheeks on a stone sill, a riveted lintel, a tin roof that sheds the rain backwards
  for (const s of [-1, 1]) box(b, `${n}_cheek${s}`, [s * 30 - 2.5, 3, -32], [s * 30 + 2.5, 27, -12], wall); box(b, `${n}_back`, [-27.5, 3, -32], [27.5, 27, -29], wall, only('north')); box(b, `${n}_dark`, [-27.5, 4, -29], [27.5, 27, -28.6], M.hole, only('south'));
  for (const s of [-1, 1]) box(b, `${n}_jamb${s}`, [s * 9.5 - 0.9, 4, -13.4], [s * 9.5 + 0.9, 25, -11.8], M.steel); box(b, `${n}_lintel`, [-34, 24.6, -14], [34, 30, -9.6], paint('orange', { mean: 17 })); for (const s of [-1, 1]) box(b, `${n}_corbel${s}`, [s * 30 - 3.4, 20, -12], [s * 30 + 3.4, 24.6, -9.8], M.iron);
  bar(b, `${n}_roof`, [0, 32.4, -7], [0, 27.4, -36], 72, 1.8, roof); box(b, `${n}_gutter`, [-36, 25, -38], [36, 27.6, -35.4], M.steel); box(b, `${n}_spout`, [q * 34 - 1.4, 2, -37.4], [q * 34 + 1.4, 25, -34.8], M.rod);
  range(3).forEach((j) => b.group(`cur${i}_${j}`, [(j - 1) * UNIT, 25, -12.6], () => box(b, `${n}_cur${j}`, [(j - 1) * UNIT - 8.6, 6.4, -12.8], [(j - 1) * UNIT + 8.6, 25, -12.2], curtain, only('north', 'south'))));
  // the duct from the port into the shed: this is the way the goods take
  const x0 = side * 32.5, x1 = side * 47; box(b, `${n}_duct`, [Math.min(x0, x1), 2, -31], [Math.max(x0, x1), 17, -16], paint('teal', { mean: 15 })); box(b, `${n}_ducth`, [Math.min(x0, side * 48), 16.6, -32], [Math.max(x0, side * 48), 18.6, -14.6], M.iron); port(b, `port${i}`, 'item', [side * 40, 0, -8]); box(b, `${n}_mat`, [side * 40 - 8, 0, 1], [side * 40 + 8, 1.6, 15], arrow(), only('up', 'south', 'east', 'west'));
  // screen in a hooded case on two posts, its cable goes down into the shed
  for (const s of [-1, 1]) box(b, `${n}_leg${s}`, [s * 14 - 1.6, 28, -15.6], [s * 14 + 1.6, 40, -12.4], M.ironL); box(b, `${n}_case`, [-22.5, 36, -16], [22.5, 63, -10.6], casing); box(b, `lit_board${i}`, [-20, 38, -10.6], [20, 61, -10.2], screen(i), only('south')); box(b, `${n}_hood`, [-23.6, 62.6, -17], [23.6, 64.8, -6], M.orange); for (const s of [-1, 1]) box(b, `${n}_blink${s}`, [s * 22 - 1.1, 37, -10.6], [s * 22 + 1.1, 62.6, -7.6], M.iron);
  range(3).forEach((j) => b.group(`got${i}_${j}`, [13.5, 41 + j * 7, -10], () => box(b, `lit_board_got${i}${j}`, [11, 41.8 + j * 7, -10.2], [17, 44.8 + j * 7, -9.8], slot(i), only('south'))));
  // dial of the scale, on a stand beside the floor
  const dx = q * 40; box(b, `${n}_dfoot`, [dx - 4, 0, 2], [dx + 4, 2.4, 10], M.iron); box(b, `${n}_dpost`, [dx - 1.6, 2.4, 4.4], [dx + 1.6, 18, 7.6], M.pole); roll(b, `${n}_dial`, [dx, 24.5, 6], 8, 4, 'z', M.brass, { capM: dial }); b.group(`scale${i}`, [dx, 24.5, 8.2], () => box(b, `${n}_needle`, [dx - 0.7, 23, 8.1], [dx + 0.7, 30, 8.9], M.red)); box(b, `${n}_dhub`, [dx - 1.2, 23.3, 8], [dx + 1.2, 25.7, 9.3], M.brass); bar(b, `${n}_drod`, [dx, 1.2, 4], [q * 32, 4.4, 4], 1.6, 1.6, M.brass);
  // found from close: the foreman's slate and gloves on the shed's side wall
  const wx = q * 32.5, sl = [Math.min(wx, wx + q * 0.8), Math.max(wx, wx + q * 0.8)]; box(b, `${n}_slate`, [sl[0], 11, -30], [sl[1], 23, -17], skin((s) => { s.fill('wood', 4).rect(1, 1, s.w - 2, s.h - 2, 'glass', 0).art(1, 2, TALLY, { w: ['cream', 5] }); })); box(b, `${n}_glove`, [Math.min(wx, wx + q * 1.4), 5, -20], [Math.max(wx, wx + q * 1.4), 10, -16], paint('canvas', { rivet: false, grime: false, chip: 'canvas' }));
  // work lamp under the lintel
  box(b, `${n}_lampc`, [-6, 30, -11], [6, 32.6, -5], M.iron); box(b, `lit_stand${i}`, [-5, 28.8, -9.4], [5, 30, -5.6], M.warm);
}
export function pallet(b, i) { range(3).forEach((j) => b.group(`unit${i}_${j}`, [(j - 1) * UNIT, DECK_Y, 0], () => goods(b, `un${i}${j}`, i, (j - 1) * UNIT, DECK_Y, 0))); }
