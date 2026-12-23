// Round 2, three takes on the hero blocks. Shared: blue goes in, orange comes out; the kind is the shape of the mechanism;
// brass and red levers belong to the controller only. An intake is hollow, an outlet stands out.
import { Art, Part, writePart } from './part.mjs';
import { PICTO } from '../glyphs.mjs';

const edges = (k) => ({ top: k === 'single' || k === 'horizontal', side: k === 'single' || k === 'vertical', dot: k === 'inner' });
const plate = (a, x, y, w, h, r, b, d) => { a.rect(x, y, w, h, `${r}:${b}`, d).rect(x, y, w, 1, `${r}:${b + 1}`).rect(x, y, 1, h, `${r}:${b + 1}`).rect(x, y + h - 1, w, 1, `${r}:${b - 1}`).rect(x + w - 1, y, 1, h, `${r}:${b - 1}`).px(x, y, `${r}:${b + 2}`).px(x + w - 1, y + h - 1, `${r}:${b - 2}`); return a; };
const rivet = (a, x, y, r, b) => a.px(x, y, `${r}:${b + 3}`).px(x, y + 1, `${r}:${b - 2}`);
const chips = (a, list, t) => { for (const [x, y] of list) a.px(x, y, t); return a; };

// girder frame, drawn only along the outline of a joined wall
function girder(a, k = 'single', r = 'gm', w = 2) {
  const e = edges(k);
  if (e.side) { a.rect(0, 0, w, 16, `${r}:3`, 0).rect(16 - w, 0, w, 16, `${r}:3`, 0).rect(0, 0, 1, 16, `${r}:4`).rect(w - 1, 0, 1, 16, `${r}:2`).rect(16 - w, 0, 1, 16, `${r}:4`).rect(15, 0, 1, 16, `${r}:1`); chips(a, [[0, 5], [0, 6], [16 - w, 9]], `${r}:5`); }
  if (e.top) { a.rect(0, 0, 16, w, `${r}:4`, 0).rect(0, 16 - w, 16, w, `${r}:3`, 0).rect(0, 0, 16, 1, `${r}:5`).rect(0, w - 1, 16, 1, `${r}:2`).rect(0, 16 - w, 16, 1, `${r}:4`).rect(0, 15, 16, 1, `${r}:1`); chips(a, [[6, 16 - w], [7, 16 - w]], `${r}:5`).px(9, 0, `${r}:6`).px(10, 0, `${r}:6`); }
  if (e.dot || (e.side && e.top)) for (const [X, Y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const n = e.dot ? w : 3, x = X * (16 - n), y = Y * (16 - n); // an inner corner wider than the frame it joins would stand open at the block border
    a.rect(x, y, n, n, `${r}:3`, 0).rect(x, y, n, 1, `${r}:4`).rect(x, y, 1, n, `${r}:4`).rect(x, y + n - 1, n, 1, `${r}:2`).rect(x + n - 1, y, 1, n, `${r}:2`).px(x + 1, y + 1, `${r}:6`); if (n > 2) a.px(x + 2, y + 2, `${r}:1`); }
  return a;
}
// ------------------------------------------------------------------------------------------------ structure casings
// ribbed hull: one tall sheet per block, two rolled ribs, a riveted lap at the foot. Seams line up, so it never reads as masonry
const hull = (k) => {
  const a = new Art('st:3', 2);
  for (const x of [3, 11]) a.rect(x - 1, 0, 1, 13, 'st:2').rect(x, 0, 1, 13, 'st:5', 1).rect(x + 1, 0, 1, 13, 'st:3', 1).rect(x + 2, 0, 1, 13, 'st:1');
  a.rect(7, 0, 1, 13, 'st:4').rect(0, 0, 16, 1, 'st:2').rect(0, 12, 16, 1, 'st:1').rect(0, 13, 16, 1, 'st:5', 1).rect(0, 14, 16, 1, 'st:3', 1).rect(0, 15, 16, 1, 'st:1', 1);
  for (const x of [1, 7, 9, 15]) a.px(x, 14, 'st:6');
  chips(a, [[3, 4], [3, 5], [11, 9]], 'st:6'); chips(a, [[6, 7], [6, 8], [14, 3], [8, 10]], 'st:2');
  return girder(a, k);
};
// boiler: rolled plate with a proud strap across, shaded as a curve
export const boiler = (k) => {
  const a = new Art('st:3', 2);
  for (let y = 0; y < 16; y++) a.rect(0, y, 16, 1, `st:${[2, 3, 4, 4, 3, 2, 0, 0, 0, 0, 3, 4, 4, 3, 3, 2][y]}`);
  a.rect(0, 6, 16, 1, 'gm:5', 1).rect(0, 7, 16, 2, 'gm:3', 1).rect(0, 9, 16, 1, 'gm:1', 1);
  a.rect(7, 7, 2, 2, 'gm:5', 0).px(7, 7, 'gm:6').px(8, 8, 'gm:2'); for (const x of [2, 13]) a.px(x, 7, 'gm:5').px(x, 8, 'gm:1');
  chips(a, [[5, 2], [6, 2], [12, 12]], 'st:5'); chips(a, [[9, 4], [2, 13]], 'st:2');
  return girder(a, k);
};
// pressed panel: a tray stamped in each plate, bright on its lower lip where the light falls in
const pressed = (k) => {
  const a = new Art('st:3', 1);
  a.rect(0, 0, 16, 1, 'st:4').rect(0, 15, 16, 1, 'st:1').rect(0, 0, 1, 16, 'st:4').rect(15, 0, 1, 16, 'st:1');
  a.rect(3, 3, 10, 10, 'st:2', 2).rect(3, 3, 10, 1, 'st:1').rect(3, 3, 1, 10, 'st:1').rect(3, 12, 10, 1, 'st:4').rect(12, 3, 1, 10, 'st:3');
  a.rect(5, 6, 6, 1, 'st:4', 1).rect(5, 7, 6, 1, 'st:1', 2).rect(5, 9, 6, 1, 'st:4', 1).rect(5, 10, 6, 1, 'st:1', 2);
  for (const [x, y] of [[2, 2], [13, 2], [2, 13], [13, 13]]) a.px(x, y, 'st:6');
  chips(a, [[6, 13], [7, 13], [13, 6]], 'st:5');
  return girder(a, k);
};
// ------------------------------------------------------------------------------------------------ mechanisms, front drawings
const steps = (a, x, y, w, h, r, [up, side, down], d) => a.rect(x, y, w, h, `${r}:${side}`, d).rect(x, y, w, 1, `${r}:${up}`, d).rect(x, y + h - 1, w, 1, `${r}:${down}`, d);
// a funnel seen from its mouth: the roof is in the shade, the floor catches the light, the throat is black behind a grate
function hopper(a, r = 'bl', x = 2, n = 12, d0 = 1) {
  for (let i = 0; i < 3; i++) steps(a, x + i, x + i, n - 2 * i, n - 2 * i, r, [2 - Math.min(i, 1), 3 - (i > 1 ? 1 : 0), 5 - i], d0 + i * 1.5);
  const t = x + 3, m = n - 6; a.rect(t, t, m, m, 'dk:0', 7);
  for (let i = 1; i < m; i += 2) a.rect(t + i, t, 1, m, 'st:4', 5.5).px(t + i, t, 'st:2').px(t + i, t + m - 1, 'st:5');
  a.rect(x, x, n, 1, `${r}:4`, d0 - 0.5); return a;
}
// a slide coming out of a slot: every step nearer to the player is lighter
function slide(a, r = 'or') {
  a.rect(2, 2, 12, 12, 'dk:2', 5).rect(3, 4, 10, 4, 'dk:0', 7);
  for (let i = 0; i < 6; i++) a.rect(3, 8 + i, 10, 1, `${r}:${[2, 3, 3, 4, 4, 5][i]}`, 5 - i);
  for (const x of [2, 13]) a.rect(x, 6, 1, 8, `${r}:2`, 0.5).px(x, 6, `${r}:4`);
  for (const x of [5, 10]) a.rect(x, 9, 1, 4, `${r}:2`); return a;
}
const disc = (R) => { const o = []; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if ((x - 7.5) ** 2 + (y - 7.5) ** 2 <= R * R) o.push([x, y]); return o; };
const round = (a, R, r, b, d) => { for (const [x, y] of disc(R)) { const t = (7.5 - x) + (7.5 - y) * 1.6; a.px(x, y, `${r}:${b + (t > R * 0.9 ? 1 : t < -R * 0.9 ? -1 : 0)}`, d); } return a; };
const hole = (a, R, r, b, d) => { for (const [x, y] of disc(R)) { const t = (7.5 - y); a.px(x, y, `${r}:${b + (t > R * 0.4 ? -1 : t < -R * 0.4 ? 1 : 0)}`, d); } return a; };
function socket(a, r = 'bl') { // open pipe flange, eight bolts
  round(a, 6.1, r, 3, 1); for (const [x, y] of [[7, 2], [8, 2], [13, 7], [13, 8], [7, 13], [8, 13], [2, 7], [2, 8]]) a.px(x, y, `${r}:${y < 8 ? 5 : 3}`, 1);
  hole(a, 4.4, r, 3, 2.5); hole(a, 3.6, r, 2, 4); hole(a, 2.6, 'dk', 0, 7);
  for (const [x, y] of [[4, 4], [11, 4], [4, 11], [11, 11]]) a.px(x, y, 'st:6', 0); return a;
}
export const picto = (s, x, y, m, ink = { n: 'dk:1', o: 'rd:3', b: 'bl:3' }) => { PICTO[m].forEach((row, j) => [...row].forEach((c, i) => ink[c] && s.px(x + i, y + j, ink[c]))); return s; };

// a side: the casing plate with a painted collar, so the way in or out also reads from the flank
const flank = (casing, r) => { const a = casing('single'); if (r) { a.rect(2, 3, 12, 1, `${r}:4`, 1).rect(2, 4, 12, 1, `${r}:3`, 1).rect(2, 5, 12, 1, `${r}:1`, 1); for (const x of [3, 12]) a.px(x, 4, 'gm:5'); } return a; };
const front = (paint, r = 'gm') => { const a = new Art('st:1', 2); a.deep = true; paint(a); return girder(a, 'single', r); };

function dial(p, x, y, z, R = 2.5) { p.box([x - R, y - R, z], [x + R, y + R, z + 1], 'br', 3, { paint: (s, d) => { if (d !== 'north') return; const n = s.w; s.rect(1, 1, n - 2, n - 2, 'iv:5'); s.px(n >> 1, n >> 1, 'dk:1'); if (n > 3) s.px((n >> 1) + 1, (n >> 1) - 1, 'rd:3'); } }); }
// lever with its slot; the red ball is the one thing on the machine that asks for a hand
export function lever(p, x, y, z, up = 1, len = 5) { const angle = up * -22.5; p.box([x - 1, y - 3, z], [x + 1, y + 3, z + 0.6], 'gm', 2, { paint: (s, d) => d === 'north' && s.rect(0, 1, s.w, s.h - 2, 'dk:0') });
  const rot = { origin: [x, y, z + 1], axis: 'x', angle }; p.box([x - 0.5, y, z - 0.2], [x + 0.5, y + len, z + 0.8], 'st', 5, { rot }); p.box([x - 1, y + len - 0.5, z - 0.7], [x + 1, y + len + 1.5, z + 1.3], 'rd', 3, { rot }); }

// ------------------------------------------------------------------------------------------------ take 1: cage. Girders outside, the mechanism lives in the opening
function cageTake(pack) {
  const c = hull, S = (r) => flank(c, r), mk = (n, r, f, extra) => { const p = new Part().shell({ north: f, side: S(r), end: S(null) }); if (extra) extra(p); return writePart(pack, n, p); };
  return {
    casing: c,
    item_in: mk('item_in', 'bl', front((a) => hopper(a))),
    item_out: mk('item_out', 'or', front((a) => slide(a)), (p) => {
      p.box([3, 11.6, 0.6], [13, 12.6, 5.4], 'or', 3, { rot: { origin: [8, 12.6, 5], axis: 'x', angle: -22.5 } }); p.box([2, 12, 4], [14, 13.5, 5.5], 'gm', 4); }),
    fluid_in: mk('fluid_in', 'bl', front((a) => socket(a))),
    smelter_controller: controllerFront(pack, 'smelter', c, front), assembler_controller: controllerFront(pack, 'assembler', c, front),
  };
}
function controllerFront(pack, m, c, front) {
  const p = new Part().shell({ north: front((a) => { a.rect(2, 2, 12, 12, 'gm:1', 3); }), side: c('single'), end: c('single') });
  p.box([2, 2, 0.8], [14, 14, 3], 'br', 3, { paint: (s, d) => d === 'north' && s.rect(1, 1, 10, 10, 'gm:3') });
  p.box([5.5, 5.5, 0.4], [13.5, 13.5, 1.4], 'br', 3, { paint: (s, d) => { if (d !== 'north') return; s.rect(1, 1, 6, 6, 'iv:4'); picto(s, 1, 1, m); } }); // nameplate
  lever(p, 3.8, 6, 0.9, 1, 4.4); for (const [x, r] of [[7, 'br'], [9.5, 'br'], [12, 'iv']]) p.box([x - 0.75, 3, 0.3], [x + 0.75, 4.5, 1.4], r, 3);
  return writePart(pack, `${m}_controller`, p);
}
// ------------------------------------------------------------------------------------------------ take 2: silhouette. A riveted base carries the mechanism, which gives the block its outline
const wallPaint = (s, d) => { if (s.w > 8 && s.h > 5) { for (let x = 2; x < s.w - 1; x += 4) s.px(x, 2, 'st:6').px(x, 3, 'st:1').px(x, s.h - 3, 'st:6').px(x, s.h - 2, 'st:1'); s.rect(3, s.h >> 1, 2, 1, 'st:4').rect(9, (s.h >> 1) + 1, 3, 1, 'st:2'); } };
function base(h, r) { const p = new Part(); p.box([0, 0, 0], [16, 2, 16], 'gm', 3).box([1, 2, 1], [15, h - 1, 15], 'st', 3, { paint: wallPaint }).box([0, h - 1, 0], [16, h + 1, 16], 'gm', 3);
  if (r) p.box([0.6, h - 3, 0.6], [15.4, h - 1.6, 15.4], r, 3); for (const x of [0, 14]) for (const z of [0, 14]) p.box([x, 2, z], [x + 2, h - 1, z + 2], 'gm', 3); return p; }
function flare(p, y, r) { // four tilted sheets, open to the sky
  const L = 6.6, inner = (dir) => (s, d) => { if (d === dir) { for (let j = 0; j < s.h; j++) s.rect(0, j, s.w, 1, `${r}:${[4, 3, 3, 2, 2, 1, 1][j]}`); } };
  p.box([1, y, 2.6], [15, y + L, 3.6], r, 3, { rot: { origin: [8, y, 3.6], axis: 'x', angle: -22.5 }, paint: inner('south') }).box([1, y, 12.4], [15, y + L, 13.4], r, 3, { rot: { origin: [8, y, 12.4], axis: 'x', angle: 22.5 }, paint: inner('north') });
  p.box([2.6, y, 1], [3.6, y + L, 15], r, 3, { rot: { origin: [3.6, y, 8], axis: 'z', angle: 22.5 }, paint: inner('east') }).box([12.4, y, 1], [13.4, y + L, 15], r, 3, { rot: { origin: [12.4, y, 8], axis: 'z', angle: -22.5 }, paint: inner('west') });
}
// round things in vanilla boxes: a stepped circle cut in rows, none overlaps another
export const ROWS = { 5: [[-5, -4, 3], [-4, -3, 4], [-3, 3, 5], [3, 4, 4], [4, 5, 3]], 6: [[-6, -5, 2.5], [-5, -4, 4], [-4, -3, 5], [-3, -2, 5], [-2, 2, 6], [2, 3, 5], [3, 4, 5], [4, 5, 4], [5, 6, 2.5]], 4: [[-4, -3, 2], [-3, -2, 3], [-2, 2, 4], [2, 3, 3], [3, 4, 2]], 3: [[-3, -2, 1.5], [-2, 2, 3], [2, 3, 1.5]] };
export function tube(p, x, y, R, z0, z1, r, b) { for (const [a, c, w] of ROWS[R]) p.box([x - w, y + a, z0], [x + w, y + c, z1], r, b, { paint: (s, d) => s.rect(0, 0, s.w, s.h, `${r}:${d === 'up' || a > 1 ? b + 1 : c < -1 ? b - 1 : b}`) }); }
// a bolted ring around a bore; open = nothing in it but the dark
function flange(p, x, y, z, r, open) {
  for (const [a, c, w] of ROWS[6]) { const hole = Math.abs(a + c) / 2 < 3 ? (a === -2 ? 3 : 2) : 0, paint = (s, d) => { s.rect(0, 0, s.w, s.h, `${r}:${a > 2 ? 4 : a < -2.6 ? 2 : 3}`); if (d === 'north' && a > 4) s.rect(0, 0, s.w, 1, `${r}:5`); };
    if (hole) p.box([x - w, y + a, z], [x - hole, y + c, z + 2], r, 3, { paint }).box([x + hole, y + a, z], [x + w, y + c, z + 2], r, 3, { paint }); else p.box([x - w, y + a, z], [x + w, y + c, z + 2], r, 3, { paint }); }
  p.box([x - 3.2, y - 3, z + 1.6], [x + 3.2, y + 3, z + 2], open ? 'dk' : r, open ? 0 : 2, { paint: (s) => open && s.rect(0, 0, s.w, s.h, 'dk:0') });
  for (const [i, j] of [[-4.2, 0], [4.2, 0], [0, 4.2], [0, -4.2]]) p.box([x + i - 0.75, y + j - 0.75, z - 0.4], [x + i + 0.75, y + j + 0.75, z + 1], 'st', 5);
}
function shapeTake(pack) {
  const c = boiler, out = { casing: c };
  let p = base(8, null); flare(p, 9, 'bl'); p.box([3, 9, 3], [13, 9.4, 13], 'dk', 1); for (const x of [5, 7.5, 10]) p.box([x, 10, 3], [x + 1, 11, 13], 'st', 4); out.item_in = writePart(pack, 'item_in', p);
  p = new Part(); p.box([0, 0, 0], [16, 2, 16], 'gm', 3).box([1, 2, 6], [15, 14, 15], 'st', 3, { paint: wallPaint }).box([0, 13, 4], [16, 15, 16], 'gm', 3).box([1, 2, 1], [3, 13, 6], 'or', 3).box([13, 2, 1], [15, 13, 6], 'or', 3);
  p.box([3, 6, 5.6], [13, 11, 6.2], 'dk', 0).box([3, 5.5, 0.4], [13, 6.5, 7.4], 'or', 4, { rot: { origin: [8, 6.5, 6.5], axis: 'x', angle: -45 }, paint: (s, d) => { if (d === 'up') for (const x of [2, 7]) s.rect(x, 0, 1, s.h, 'or:3'); } });
  p.box([2, 11.4, 1.4], [14, 12.4, 6.4], 'or', 3, { rot: { origin: [8, 12.4, 6], axis: 'x', angle: -22.5 } }); for (const x of [0, 14]) p.box([x, 2, 14], [x + 2, 13, 16], 'gm', 3); out.item_out = writePart(pack, 'item_out', p);
  p = base(5, null); tube(p, 8, 9.5, 4, 3, 11, 'bl', 3); p.box([4, 6, 11], [12, 13.5, 14], 'bl', 3); flange(p, 8, 9.5, 0.6, 'bl', true); out.fluid_in = writePart(pack, 'fluid_in', p);
  for (const m of ['smelter', 'assembler']) { p = base(6, null); const rot = { origin: [8, 7, 2], axis: 'x', angle: 22.5 };
    p.box([1, 6.5, 4], [15, 11, 15], 'st', 3, { paint: wallPaint }).box([1, 7, 2], [15, 15, 5], 'gm', 3, { rot, paint: (s, d) => d === 'north' && s.rect(1, 1, s.w - 2, s.h - 2, 'gm:2') }).box([0.6, 14.6, 1.6], [15.4, 15.6, 5.2], 'br', 4, { rot }).box([0.6, 7, 1.6], [1.6, 14.6, 5.2], 'br', 3, { rot }).box([14.4, 7, 1.6], [15.4, 14.6, 5.2], 'br', 3, { rot }).box([2, 8, 1.4], [9, 14.4, 2.4], 'br', 3, { rot, paint: (s, d) => { if (d === 'north') { s.rect(0, 0, 7, 6, 'iv:4'); picto(s, 0, 0, m); } } });
    p.box([10, 8, 1.6], [14, 14, 2.4], 'gm', 1, { rot }); p.box([11.5, 9.5, -1.4], [12.5, 10.5, 1.8], 'st', 5, { rot }).box([11, 9, -2.6], [13, 11, -1], 'rd', 3, { rot }); out[`${m}_controller`] = writePart(pack, `${m}_controller`, p); }
  return out;
}
// ------------------------------------------------------------------------------------------------ take 3: hatch. A thick enamel bezel carries the colour, the mechanism is a round or square hatch in it
function hatchTake(pack) {
  const c = pressed, bezel = (a, r) => { a.rect(1, 1, 14, 14, `${r}:3`, 0).rect(1, 1, 14, 1, `${r}:5`).rect(1, 1, 1, 14, `${r}:4`).rect(1, 14, 14, 1, `${r}:1`).rect(14, 2, 1, 13, `${r}:2`); chips(a, [[4, 1], [5, 1], [10, 1]], `${r}:6`); chips(a, [[12, 14], [13, 13], [2, 12]], 'st:3'); return a; };
  const F = (r, paint) => { const a = new Art('gm:3', 0); a.deep = true; a.rect(0, 0, 16, 1, 'gm:5').rect(0, 0, 1, 16, 'gm:4').rect(0, 15, 16, 1, 'gm:1').rect(15, 0, 1, 16, 'gm:1'); bezel(a, r); for (const [x, y] of [[2, 2], [12, 2], [2, 12], [12, 12]]) a.rect(x, y, 2, 2, 'gm:4').px(x, y, 'gm:6').px(x + 1, y + 1, 'gm:1'); paint(a); return a; };
  const mk = (n, r, f, extra) => { const p = new Part().shell({ north: f, side: flank(c, r), end: c('single') }); if (extra) extra(p); return writePart(pack, n, p); };
  const out = { casing: c };
  out.item_in = mk('item_in', 'bl', F('bl', (a) => { for (let i = 0; i < 3; i++) steps(a, 3 + i, 3 + i, 10 - 2 * i, 10 - 2 * i, 'bl', [1, 2, 5 - i], 1 + i * 2); a.rect(6, 6, 4, 4, 'dk:0', 7); }), (p) => { // a flared mouth behind two guard bars
    for (const x of [6, 9]) p.box([x, 4, 2.4], [x + 1, 12, 3.4], 'st', 5); });
  out.item_out = mk('item_out', 'or', F('or', (a) => { a.rect(4, 4, 8, 8, 'dk:0', 7); }), (p) => { // a tray pushed out, flap lifted
    p.box([4, 4, -0], [12, 5, 7], 'or', 4).box([4, 5, 0], [5, 7, 7], 'or', 3).box([11, 5, 0], [12, 7, 7], 'or', 3).box([4, 11, 0.4], [12, 12, 5], 'or', 5, { rot: { origin: [8, 12, 4.4], axis: 'x', angle: -22.5 } }); });
  out.fluid_in = mk('fluid_in', 'bl', F('bl', (a) => { hole(a, 5.6, 'st', 4, 0.5); hole(a, 4.6, 'bl', 2, 2); hole(a, 3.6, 'bl', 1, 4); hole(a, 2.6, 'dk', 0, 7); }));
  for (const m of ['smelter', 'assembler']) { const a = new Art('gm:3', 0); a.deep = true; a.rect(0, 0, 16, 1, 'gm:5').rect(0, 0, 1, 16, 'gm:4').rect(0, 15, 16, 1, 'gm:1').rect(15, 0, 1, 16, 'gm:1'); plate(a, 1, 1, 14, 14, 'br', 3, 0); a.rect(2, 2, 12, 12, 'gm:2', 2);
    const p = new Part().shell({ north: a, side: c('single'), end: c('single') }); p.box([5, 6, 0.6], [13, 14, 2], 'gm', 4, { paint: (s, d) => { if (d === 'north') { s.rect(1, 1, 6, 6, 'iv:4'); picto(s, 1, 1, m); } } }); lever(p, 3.5, 6, 1, 1, 5); dial(p, 7, 4, 0.8, 1.5); dial(p, 11, 4, 0.8, 1.5); out[`${m}_controller`] = writePart(pack, `${m}_controller`, p); }
  return out;
}
export const TAKES = { cage: cageTake, silhouette: shapeTake, trappe: hatchTake };
export function buildTake(id, pack) { const t = TAKES[id](pack), casing = pack.connected('casing', t.casing); return { ...t, casing }; }
