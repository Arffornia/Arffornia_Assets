// Launch post. Four columns, one per quay: when all are full the bar before the lever folds back and the red lever is free. Pulling it starts the launch.
import { shade } from './c6_lamp.mjs';
import { M, box, cyl, metal, only, paint, range, roll, skin, tube } from './c6_ground_kit.mjs';

const ROCKET = ['......w......', '.....www.....', '....wwwww....', '....wgggw....', '....wgggw....', '....wwwww....', '....woooW....', '....wwwww....', '...wwwwwww...', '..wwwwwwwww..', '..ww.www.ww..', '.....fff.....', '....fFFFf....', '.....FFF.....', '......F......'].map((l) => l.replace('W', 'w'));
const sign = skin((s, c) => { if (c.face !== 'south') return void s.fill('iron', 2); s.fill('glass', 0); for (const [x, y] of [[3, 4], [18, 3], [20, 12], [2, 15], [17, 18]]) s.px(x, y, 'glass', 5); s.art((s.w - 13) >> 1, (s.h - 15) >> 1, ROCKET, { w: ['cream', 6], g: ['teal', 5], o: ['orange', 4], f: ['orange', 5], F: ['warm', 4] }); s.lift(0, 0, s.w, s.h, 2); });
const board = skin((s, c) => { s.fill('iron', 3.4).lift(0, 0, s.w, s.h, 1.2); if (c.face !== 'up' && c.face !== 'south') return; for (let x = 4; x < s.w - 3; x += 1) s.px(x, 1, 'iron', x % 3 ? 5 : 1); });
// what the post does, without a word: pull the bar down, the rocket goes up
const DOWN = ['.rrr.', '.rrr.', '.rrr.', 'rrrrr', '.rrr.', '..r..'], GO = ['..o..', '.ooo.', '.owo.', '.ooo.', 'ooooo', 'o.f.o', '.f.f.'];
const plate = skin((s, c) => { s.fill('cream', 5).lift(0, 0, s.w, s.h, 1); if (c.face === 'south') s.art(2, 2, DOWN, { r: ['blood', 4] }).rect(1, 1, 7, 1, 'blood', 3).art(s.w - 7, 1, GO, { o: ['iron', 2], w: ['teal', 5], f: ['orange', 4] }); });
const sector = skin((s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const d = Math.hypot(x - (s.w - 1) / 2, y - s.h + 1); s.px(x, y, d > s.h - 0.5 ? null : 'iron', d > s.h - 2 ? 6 : d > s.h - 4 ? 2.4 : 4); if (d > s.h - 4 && d < s.h - 2 && x % 4 === 0) s.px(x, y, 'cream', 5); } }, { open: true });
const grip = skin((s, c) => { s.fill('red', c.face === 'up' ? 4 : 3); if (s.w > 8) { s.shr(0, 0, s.w, 1, 1); for (const x of [0, 1, s.w - 2, s.w - 1]) for (let y = 0; y < s.h; y++) s.px(x, y, 'cream', 5); } });
const column = skin((s) => { s.fill('iron', 0); for (const y of [1, 7, 13]) s.rect(0, y, s.w, 5, 'cyan', 3).lift(0, y, s.w, 5, 1); });
export const postCover = (b, k, i) => { const x = -10 + k * 6.66; box(b, `ms_post${i}`, [x - 2.1, 42, -9.3], [x + 2.1, 60, -9], shade, only('south')); };
// louvred side panel, held by four screws
const vents = paint('orange', { mean: 40, deco(s) { if (s.w < 9 || s.h < 9) return; for (let y = 3; y < s.h - 3; y += 3) s.rect(3, y, s.w - 6, 1, 'iron', 1).rect(3, y + 1, s.w - 6, 1, 'orange', 5.6); } });
const dialM = skin((s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const d = Math.hypot(x - (s.w - 1) / 2, y - (s.h - 1) / 2); s.px(x, y, d > 2.7 ? null : 'cream', 5.6); } s.px(2, 2, 'iron', 1).px(3, 1, 'blood', 4); }, { open: true });
const MUG = metal('teal', 4, { step: 0 });

// local origin under the lever's axle, y0 the top of the dock
export function post(b, y0) {
  const Y = (v) => y0 + v; box(b, 'lv_foot', [-16, y0, -16], [16, Y(2), 12], M.hazard); box(b, 'lv_plinth', [-14, Y(2), -14], [14, Y(5), 10], M.iron);
  box(b, 'lv_body', [-12, Y(5), -12], [12, Y(22), 7], paint('orange', { mean: 12 })); box(b, 'lv_door', [-8, Y(6.5), 7], [8, Y(17), 8], plate, only('south', 'east', 'west', 'up')); for (const s of [-1, 1]) box(b, `lv_edge${s}`, [s * 12.6 - 1.4, Y(5), 5.6], [s * 12.6 + 1.4, Y(22), 8.4], M.iron);
  box(b, 'lv_deck', [-14, Y(22), -13], [14, Y(24.4), 9], board);
  // oak side panels, two glass dials and a row of toggles on the desk
  for (const s of [-1, 1]) box(b, `lv_side${s}`, [s * 12.4 - 0.5, Y(7), -10], [s * 12.4 + 0.5, Y(20), 4], vents, only('east', 'west', 'up')); for (const s of [-1, 1]) { cyl(b, `lv_dial${s}`, [s * 11, 5.4], Y(24.4), Y(27.6), 2.9, M.brass, { sides: 8, cap: 'up' }); b.box(`lit_board_lv${s}`, [s * 11 - 2.5, Y(27.7), 2.9], [s * 11 + 2.5, Y(27.9), 7.9], dialM, only('up')); } for (const i of range(4)) { box(b, `lv_tg${i}`, [-4.8 + i * 3, Y(24.4), 5.6], [-3.6 + i * 3, Y(27), 6.8], i === 2 ? M.brass : M.rod); box(b, `lv_tgb${i}`, [-5.4 + i * 3, Y(24.4), 5], [-3 + i * 3, Y(24.9), 7.4], M.ironL, only('up', 'south')); }
  // cheeks with a notched arc, the axle between them
  for (const s of [-1, 1]) box(b, `lv_sector${s}`, [s * 7 - 0.6, Y(24.4), -8], [s * 7 + 0.6, Y(33), 8], sector, only('east', 'west')); roll(b, 'lv_axle', [0, Y(24.4), 0], 2.2, 27, 'x', M.brass);
  b.group('lever', [0, Y(24.4), 0], () => { for (const s of [-1, 1]) box(b, `lv_arm${s}`, [s * 10.5 - 1.3, Y(24.4), -1.6], [s * 10.5 + 1.3, Y(33), 1.6], tube('steel', { k: 4, ring: 9 })); box(b, 'lit_lever', [-14, Y(29.4), -2.2], [14, Y(33.4), 2.2], grip); });
  // the bar that keeps the lever: it folds back when the four columns are full
  for (const s of [-1, 1]) box(b, `lv_hinge${s}`, [s * 15 - 1.4, Y(23), 1.6], [s * 15 + 1.4, Y(28), 6.4], M.brass); b.group('lv_guard', [0, Y(26), 4], () => { for (const s of [-1, 1]) box(b, `lv_gd${s}`, [s * 15 - 0.9, Y(25), 4], [s * 15 + 0.9, Y(27), 11], M.hazard); box(b, 'lv_gdbar', [-16, Y(24.8), 11], [16, Y(27.2), 13], M.hazard); });
  // mast and sign, a little roof over it
  box(b, 'lv_post', [-2, Y(24.4), -12], [2, Y(32), -8], M.pole); box(b, 'lv_frame', [-14, Y(52), -14], [14, Y(78), -9.8], paint('iron', { mean: 14, k: 4, chip: 'steel', grime: false })); box(b, 'lit_sign', [-12, Y(54), -9.8], [12, Y(76), -9.4], sign, only('south')); box(b, 'lv_hood', [-15.4, Y(77.6), -15], [15.4, Y(80), -5], M.orange);
  // one column per quay, in the order they stand: left, front left, front right, right. A column fills with the piles of its quay
  box(b, 'lv_row', [-14, 41, -13], [14, 61, -9.6], M.iron); range(4).forEach((k) => { const x = -10 + k * 6.66; box(b, `lit_ready${k}`, [x - 2, 42, -9.6], [x + 2, 60, -9.3], column, only('south')); });
  // found from close: a mug left on the desk, and the key on its chain
  box(b, 'lv_mug', [9, Y(24.4), -11], [12, Y(28), -8], MUG); box(b, 'lv_mugh', [12, Y(25.2), -10], [13, Y(27.4), -9], MUG); box(b, 'lv_coffee', [9.5, Y(28), -10.5], [11.5, Y(28.05), -8.5], metal('wood', 1, { step: 0 }), only('up')); box(b, 'lv_chain', [-13.9, Y(13), 8.4], [-13.1, Y(22), 8.9], M.chain, only('south', 'north')); box(b, 'lv_key', [-14.6, Y(9), 8.4], [-12.4, Y(13), 9], M.brass, only('south', 'north', 'east', 'west'));
}
