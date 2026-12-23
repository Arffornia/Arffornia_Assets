// Lamppost. Lights the ground under it, and beside a quay it reports that quay: three lenses at eye height, one per pile, and a signal arm that rises with the goods.
import { ICONS, tag } from './c6_goods.mjs';
import { M, box, cone, cyl,  only, paint, patina, range, skin, stone, hsh, R8 } from './c6_ground_kit.mjs';

const mast = skin((s, c) => { s.fill('cream', 4); for (let y = 0; y < s.h; y++) { const wy = Math.round(c.y1 - y) % 22; if (wy === 0) s.shr(0, y, s.w, 1, -2); if (wy === 1) s.shr(0, y, s.w, 1, 1); } s.shr(0, 0, 1, s.h, 0.8).shr(s.w - 1, 0, 1, s.h, -0.8); });
const base = paint('orange', { mean: 30, deco(s) { if (s.side && s.h > 9) { s.shr(0, 3, s.w, 1, -1.6).shr(0, 4, s.w, 1, 1).shr(0, s.h - 4, s.w, 1, -1.6); } } });
// cast iron under green paint: flutes, worn to the metal at hand height, moss and rust at the foot
const flute = skin((s, c) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const wy = c.y1 - y, bare = wy > 20 && wy < 34 && hsh(x, y >> 1, 4) < 0.5 && x % 3 === 0, low = wy < 13 + hsh(x, 2, c.seed) * 4; s.px(x, y, bare ? 'steel' : low && x % 3 === 2 ? 'rust' : 'pine', bare ? 4.6 : [5.6, 4, 1.8][x % 3] - (low ? 0.4 : 0)); } s.shr(0, 0, s.w, 1, 1).shr(0, s.h - 1, s.w, 1, -1.4); });
const cast = skin((s, c) => { s.fill('pine', c.face === 'up' ? 4.6 : 3.8).lift(0, 0, s.w, s.h, 1.3); if (s.side && s.h > 4) for (let x = 2; x < s.w - 1; x += 4) s.bolt(x, s.h >> 1, 1.6); if (s.w > 7) for (let x = 1; x < s.w - 1; x++) if (hsh(x, s.h, c.seed) < 0.3) s.px(x, 0, 'steel', 5); });
// openwork bracket: a scroll in a quarter circle, sawn out of plate
const LACE = ['gggggggggggggggggggg', 'gGGGGGGGGGGGGGGGGGGg', 'gG......gg........gg', 'gG....gg..gg.....gg.', 'gG...g......g...gg..', 'gG..g..ggg...g..g...', 'gG..g.g...g..g.gg...', 'gG..g.g.b.g..g.g....', 'gG..g..ggg..g.gg....', 'gGg..g.....g..g.....', 'gG.g..ggggg..gg.....', 'gG..g.......gg......', 'gG...ggggggg.g......', 'gG..........gg......', 'gG.gg......gg.......', 'gGg..g....gg........', 'gGg.b.g..gg.........', 'gG.gg..ggg..........', 'gG...ggg............', 'gGgggg..............', 'gGgg................', 'gg..................'];
const lace = skin((s, c) => LACE.forEach((l, y) => [...l].forEach((ch, x) => { const X = c.face === 'east' ? s.w - 1 - x : x; if (ch !== '.') s.px(X, y, ch === 'b' ? 'brass' : 'iron', ch === 'G' ? 5.4 : ch === 'b' ? 5 : LACE[y - 1]?.[x] === '.' ? 5.6 : 3.6); })), { open: true });
// lantern: glass panes in an iron cage, the mantle burns behind them; smoke has browned the top of the glass
const cage = skin((s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const e = Math.min(x, s.w - 1 - x), f = Math.min(y, s.h - 1 - y), m = Math.abs(x - (s.w - 1) / 2) < 1.1, r = y === 6; s.px(x, y, e < 2 || f < 2 || m || r ? 'iron' : null, x === 0 || y === 0 ? 5.6 : e === 0 || y === s.h - 1 ? 1.4 : r ? 5 : 3.4); } }, { open: true });
const pane = skin((s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const d = Math.hypot((x - (s.w - 1) / 2) / 1.1, (y - s.h * 0.56) / 1.5), g = (x + y) % 13 < 2; s.px(x, y, 'warm', Math.max(1.4, 6 - d * 0.62) + (g ? 0.8 : 0) - (y < 3 ? 1.4 : 0)); } });
const mantle = skin((s) => { s.fill('warm', 6); });
// hipped roof of old copper, its vent and its spike
const hip = skin((s, c) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const v = x % 5, old = hsh(x, 5, c.seed) > 0.7 && y > s.h * 0.35; s.px(x, y, old ? 'copper' : 'verdi', (old ? 3 : 4) + (v === 0 ? 1.6 : v === 1 ? -1.4 : 0) - (y > s.h - 2 ? 1.6 : 0) + (y === 0 ? 1 : 0)); } });
const fuses = skin((s) => { s.fill('iron', 1).lift(0, 0, s.w, s.h, -1); for (const i of [0, 1, 2]) s.rect(1, 1 + i * 3, 3, 2, 'cream', 4).px(2, 1 + i * 3, 'brass', 5).px(2, 2 + i * 3, 'brass', 3); });
const door = skin((s, c) => { s.fill('pine', 4).lift(0, 0, s.w, s.h, 1); if (c.face === 'south') s.lift(1, 1, s.w - 2, s.h - 2, -0.9).rect(s.w - 2, 4, 1, 3, 'brass', 5); });
// three round lenses in a black plate, a bright spot on each
const EYE = ['.www.', 'wWWww', 'wWwww', 'wwwwd', '.wdd.'];
const lenses = skin((s) => { s.fill('iron', 0.6); for (const y of [0, 6, 12]) s.art(1, y, EYE, { w: ['warm', 3], W: ['warm', 6], d: ['warm', 1] }); });
// the dark that hides the lenses still to be earned; it belongs to the bone miss<i> and shrinks upwards
export const lampCover = (b, i) => box(b, `ms_lamp${i}`, [-3.5, 42, 7.1], [3.5, 60, 7.4], blind, only('south'));
const blind = skin((s) => { s.fill('iron', 0.6); for (const y of [0, 6, 12]) s.art(1, y, EYE, { w: ['glass', 0], W: ['glass', 3], d: ['iron', 0] }); });
export const shade = skin((s) => { s.fill('iron', 0.6); for (let y = 0; y < s.h; y += 3) s.shr(0, y, s.w, 1, 0.8); });
// signal blade: painted board with a white bar and a forked end
const arm = skin((s) => { s.fill('orange', 4.4); if (s.w < 6) return void s.lift(0, 0, s.w, s.h, 1); s.shr(0, 0, s.w, 1, 1).shr(0, s.h - 1, s.w, 1, -1.6); const m = (s.h - 1) / 2; for (let y = 0; y < s.h; y++) { const f = Math.round(3 - Math.abs(y - m)); for (let x = s.w - Math.max(0, f); x < s.w; x++) s.px(x, y, null); for (let k = 0; k < 3; k++) s.px(s.w - 8 - Math.max(0, f) + k, y, 'cream', 6); } }, { open: true });
const glasses = skin((s) => { s.fill('iron', 3).lift(0, 0, s.w, s.h, 1); s.rect(1, 1, 3, 3, 'red', 4).px(1, 1, 'red', 6); s.rect(1, 5, 3, 3, 'cyan', 3).px(1, 5, 'cyan', 5); });

// n names it; quay: number of the quay it reports; the lantern hangs over +z
export function lamp(b, n, { h = 88, quay } = {}) {
  const o = [0, 0]; box(b, `${n}_slab`, [-10, 0, -10], [10, 3, 10], stone('stone', 4)); box(b, `${n}_slab2`, [-8, 3, -8], [8, 6, 8], stone('sand', 4));
  // cast pedestal: a square die between two mouldings, then a fluted column with brass collars that grows thinner
  box(b, `${n}_die0`, [-7, 6, -7], [7, 8, 7], cast); box(b, `${n}_die`, [-5.6, 8, -5.6], [5.6, 21, 5.6], M.pine); box(b, `${n}_die1`, [-6.8, 21, -6.8], [6.8, 23.4, 6.8], cast); cone(b, `${n}_neck`, o, 23.4, 27, 5.4, 3.8, M.pine, { sides: 8, t: 1, hide: ['east', 'west', 'up', 'down'] });
  const ring = (k, y, r, t = 2) => cyl(b, `${n}_ring${k}`, o, y, y + t, r, M.brass, { ...R8, cap: 'up' }); cyl(b, `${n}_shaft`, o, 26, 60, 3.4, flute, { ...R8, cap: 'none' }); ring(1, 39, 4.3); ring(2, 60, 4.2); cyl(b, `${n}_mast`, o, 62, h + 12, 2.6, flute, { ...R8, cap: 'none' }); ring(3, h - 12, 3.7); ring(4, h + 9.6, 3.8); cone(b, `${n}_finial`, o, h + 12, h + 19, 3, 0.6, M.brass, { sides: 8, t: 1, hide: ['east', 'west', 'up', 'down'] });
  for (const [a, c] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) box(b, `${n}_nut${a}${c}`, [a * 8.4 - 1.3, 3, c * 8.4 - 1.3], [a * 8.4 + 1.3, 5.4, c * 8.4 + 1.3], M.brass);
  // service hatch left ajar: the fuses of the three lenses
  box(b, `${n}_box`, [-2.6, 9, 5.6], [2.6, 20, 6], fuses, only('south')); b.box(`${n}_door`, [-2.6, 9, 6], [2.6, 20, 6.8], door, { origin: [-2.6, 9, 6], rotation: [0, -62, 0] });
  // arm: a steel bar carried by a sawn scroll, a hook, two links of chain
  const z = 23, t = h + 7; box(b, `${n}_arm0`, [-1.4, t, 2], [1.4, t + 2.6, z + 4], M.ironL); box(b, `${n}_armt`, [-1.8, t - 0.6, z + 3], [1.8, t + 3.2, z + 5.4], M.brass); box(b, `${n}_lace`, [-0.3, t - 22, 2.4], [0.3, t, 22.4], lace, only('east', 'west')); box(b, `${n}_wall`, [-1.6, t - 23, 2], [1.6, t, 3.4], M.ironL); for (const [i, k] of [[0, 0], [1, 90]]) b.box(`${n}_link${i}`, [-1.5, t - 4, z - 0.4], [1.5, t + 0.4, z + 0.4], M.chain, { origin: [0, t, z], rotation: k ? [0, 90, 0] : undefined, ...only('north', 'south') });
  // the lantern itself: four sides that lean in towards the foot, a hipped copper roof, a tray that catches the soot
  const y0 = h - 23, y1 = h - 5, R = 8.4, r = 6.2; cone(b, `${n}_cage`, [0, z], y0, y1, r, R, cage, { sides: 4, t: 0.6, inside: false, hide: ['east', 'west', 'up', 'down'] }); for (const e of [0]) cone(b, `lit_yard_${n}`, [0, z], y0 + 1, y1 - 1, r - 1.2, R - 1.2, pane, { sides: 4, t: 0.6 + e, hide: ['east', 'west', 'up', 'down'] });
  box(b, `${n}_eave`, [-R - 1.6, y1 - 0.6, z - R - 1.6], [R + 1.6, y1 + 1.2, z + R + 1.6], M.ironL); cone(b, `${n}_hip`, [0, z], y1 + 1.2, y1 + 6.4, R + 1.2, 3, hip, { sides: 4, t: 1, hide: ['east', 'west', 'up', 'down'] }); box(b, `${n}_vent`, [-2.8, y1 + 5.4, z - 2.8], [2.8, y1 + 8, z + 2.8], M.brass);
  box(b, `${n}_tray`, [-r - 0.9, y0 - 1.6, z - r - 0.9], [r + 0.9, y0 + 0.4, z + r + 0.9], M.ironL); box(b, `lit_yard_${n}x`, [-3.4, y0 - 2.4, z - 3.4], [3.4, y0 - 1.5, z + 3.4], mantle, only('down', 'south', 'north', 'east', 'west')); box(b, `${n}_drop`, [-1, y0 - 4.6, z - 1], [1, y0 - 2.4, z + 1], M.brass);
  if (quay === undefined) { box(b, `${n}_peg`, [-9, 66, -0.8], [9, 67.6, 0.8], M.steel); for (const s of [-1, 1]) box(b, `${n}_pegk${s}`, [s * 9 - 1.1, 65.6, -1.1], [s * 9 + 1.1, 68, 1.1], M.brass); return; }
  // signal case on two straps: a hood with cheeks over each lens
  for (const y of [44, 57]) box(b, `${n}_strap${y}`, [-3.2, y, -3.2], [3.2, y + 1.8, 3], M.brass, { hide: ['south'] }); box(b, `${n}_sig`, [-4.4, 41, 2.6], [4.4, 61.4, 6.8], M.pine); box(b, `${n}_sigroof`, [-5.4, 61.4, 1.6], [5.4, 63, 10], patina); box(b, `${n}_sigsill`, [-5, 39.6, 2.2], [5, 41, 7.6], M.brass); box(b, `lit_lens_${n}`, [-3.5, 42, 6.8], [3.5, 60, 7.1], lenses, only('south'));
  for (const j of range(3)) { const y = 47.4 + j * 6; box(b, `${n}_hood${j}`, [-3.6, y, 6.8], [3.6, y + 0.8, 10.4], M.ironL, { hide: ['north'] }); for (const q of [-1, 1]) box(b, `${n}_cheek${j}${q}`, [q * 3.6 - (q > 0 ? 0.7 : 0), y - 3, 6.8], [q * 3.6 + (q > 0 ? 0 : 0.7), y, 9.4], M.ironL, { hide: ['north', 'up'] }); }
  // what is counted: the mark of the goods on an enamel plate under the lenses
  box(b, `${n}_tag`, [-4.5, 28.6, 3.8], [4.5, 37.6, 5], tag(ICONS[quay]), only('south', 'up', 'east', 'west', 'down')); for (const y of [27.4, 37.6]) box(b, `${n}_tagb${y}`, [-5, y, 3.4], [5, y + 1.2, 5.6], M.brass);
  // the signal arm: down when the quay is empty, level when it is full. Its glasses and its weight balance the blade, a rod goes down into the case
  const y = 70; box(b, `${n}_pivot`, [-2.6, y - 2.6, 1.8], [2.6, y + 2.6, 4.2], M.iron); box(b, `${n}_rod`, [-4.6, 63, 4.6], [-3.6, y - 3, 5.6], M.rod, only('north', 'south', 'east', 'west'));
  b.group(`${n}_arm`, [0, y, 5], () => { box(b, `${n}_blade`, [2.6, y - 3, 5], [27, y + 3, 6], arm, { hide: ['east', 'west'] }); box(b, `${n}_boss`, [-2, y - 2, 4.4], [2.6, y + 2, 7], M.brass); box(b, `${n}_glass`, [-7, y - 4.5, 5], [-2, y + 4.5, 6], glasses); box(b, `${n}_wt`, [-10.4, y - 2.4, 4.6], [-7, y + 2.4, 6.6], M.hazard); });
}

// floodlight mast in front, aimed at the rocket: place, height and bone (fl_ml, fl_mr) of c5
const louvre = skin((s, c) => { s.fill('iron', 3.6).lift(0, 0, s.w, s.h, 1); if (c.face === 'north') for (let y = 3; y < s.h - 2; y += 3) s.rect(2, y, s.w - 4, 1, 'iron', 0).rect(2, y + 1, s.w - 4, 1, 'iron', 6); });
export function flood(b, side) {
  const k = side > 0 ? 'r' : 'l', n = `lm_${k}`; box(b, `${n}_slab`, [-9, 0, -9], [9, 6, 9], stone('stone', 4)); cyl(b, `${n}_base`, [0, 0], 6, 26, 6, base, { ...R8, cap: 'up' }); cyl(b, `${n}_mast`, [0, 0], 26, 138, 3.2, mast, { ...R8, cap: 'none' }); for (const y of [40, 58, 76, 94, 112]) box(b, `${n}_step${y}`, [-6, y, -0.8], [6, y + 1.4, 0.8], M.steel, only('up', 'south', 'north', 'east', 'west'));
  box(b, `${n}_bar`, [-17, 136, -3], [17, 141, 3], M.orange); b.group(`fl_m${k}`, [0, 149, 0], () => { box(b, `fl_case${k}`, [-14, 140, -5], [14, 158, 4], louvre); box(b, `fl_hood${k}`, [-15, 157, -5], [15, 159, 9], M.orange); for (const q of [-1, 1]) box(b, `lit_fl_m${k}${q}`, [q * 6.6 - 5.4, 142, 4], [q * 6.6 + 5.4, 156, 5], M.warm, only('south', 'down', 'east', 'west')); }, [-68, side * -141.6, 0]);
}
