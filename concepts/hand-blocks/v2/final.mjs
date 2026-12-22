// The winner of round 2 rebuilt on one rule: a framed steel plate sits against the machine (back half of the block, always
// a full square, so no gap in a wall) and the mechanism stands out in front. Front is north; the six facings are rotations.
import { Part, writePart } from './part.mjs';
import { boiler, picto, tube, ROWS } from './takes.mjs';

const only = (face, f) => (s, d) => { if (d === face) f(s); };
const Z = 10; // front of the plate
function mount(z = Z, face = null) {
  const p = new Part(), bolts = only('north', (s) => { if (face) s.rect(0, 0, 12, 12, face); s.rect(0, 0, 12, 1, 'st:1').rect(0, 0, 1, 12, 'st:1').rect(0, 11, 12, 1, 'st:4'); for (const [x, y] of [[1, 1], [10, 1], [1, 10], [10, 10]]) s.px(x, y, 'st:6'); });
  const flank = (s, d) => { if (d !== 'east' && d !== 'west') return; s.rect(2, 1, s.w - 4, s.h - 2, 'st:3').rect(2, 1, s.w - 4, 1, 'st:1').rect(2, s.h - 2, s.w - 4, 1, 'st:5'); for (const y of [3, s.h - 4]) s.px(s.w >> 1, y, 'st:5').px(s.w >> 1, y + 1, 'st:1'); };
  p.box([2, 2, z], [14, 14, 16], 'st', 3, { paint: bolts, skip: ['up', 'down', 'east', 'west'] });
  p.box([0, 14, z - 1], [16, 16, 16], 'gm', 4).box([0, 0, z - 1], [16, 2, 16], 'gm', 3).box([0, 2, z - 1], [2, 14, 16], 'gm', 3, { paint: flank, skip: ['up', 'down'] }).box([14, 2, z - 1], [16, 14, 16], 'gm', 3, { paint: flank, skip: ['up', 'down'] });
  // bright gusset on each corner, one thin step proud of the frame
  for (const x of [0, 13]) for (const y of [0, 13]) p.box([x, y, z - 1.4], [x + 3, y + 3, z - 1], 'gm', 4, { paint: only('north', (s) => s.px(1, 1, 'gm:6')), skip: ['south'] });
  return p;
}
const ring = (p, x, y, R, z0, z1, r, b, bore = null) => { // stepped circle, optionally bored
  for (const [a, c, w] of ROWS[R]) {
    const m = (a + c) / 2, h = bore && Math.abs(m) < bore.length ? bore[Math.floor(Math.abs(m))] : 0, k = m > R / 2 ? b + 1 : m < -R / 2 ? b - 1 : b, paint = (s, d) => { if (d === 'north' || d === 'east' || d === 'west') s.rect(0, 0, s.w, s.h, `${r}:${k}`); if (d === 'north' && m > R - 1.2) s.rect(0, 0, s.w, 1, `${r}:${b + 2}`); };
    if (h) p.box([x - w, y + a, z0], [x - h, y + c, z1], r, b, { paint }).box([x + h, y + a, z0], [x + w, y + c, z1], r, b, { paint }); else p.box([x - w, y + a, z0], [x + w, y + c, z1], r, b, { paint });
  }
};
const bolt = (p, x, y, z) => p.box([x - 0.75, y - 0.75, z - 0.6], [x + 0.75, y + 0.75, z], 'st', 5, { skip: ['south'] });

function hopper(p) {
  const L = 7.4, tilt = (axis, origin, angle) => ({ origin, axis, angle }), shade = (face, bright) => (s, d) => { if (d === face) for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const deep = face === 'up' || face === 'down' ? j : i, n = face === 'up' || face === 'down' ? s.h : s.w, t = face === 'down' || face === 'east' ? deep / n : deep / n; s.px(i, j, `bl:${bright - (face === 'up' ? (t > 0.6 ? 0 : t > 0.3 ? 1 : 2) : face === 'west' ? (t > 0.6 ? 0 : t > 0.3 ? 1 : 2) : (t < 0.4 ? 0 : t < 0.7 ? 1 : 2))}`); } };
  const o = 4, i = 12, z1 = 9.4, z0 = z1 - L;
  p.box([2.2, o - 1, z0], [13.8, o, z1], 'bl', 3, { rot: tilt('x', [8, o, z1], -22.5), paint: shade('up', 4) });
  p.box([2.2, i, z0], [13.8, i + 1, z1], 'bl', 3, { rot: tilt('x', [8, i, z1], 22.5), paint: shade('down', 3) });
  p.box([o - 1, 2.2, z0], [o, 13.8, z1], 'bl', 3, { rot: tilt('y', [o, 8, z1], 22.5), paint: shade('east', 3) });
  p.box([i, 2.2, z0], [i + 1, 13.8, z1], 'bl', 3, { rot: tilt('y', [i, 8, z1], -22.5), paint: shade('west', 3) });
  // rolled lip round the mouth: a thick rim says "drop it in here"
  p.box([0, 14.6, 0.8], [16, 16, 2.8], 'bl', 4).box([0, 0, 0.8], [16, 1.4, 2.8], 'bl', 4).box([0, 1.4, 0.8], [1.4, 14.6, 2.8], 'bl', 4, { skip: ['up', 'down'] }).box([14.6, 1.4, 0.8], [16, 14.6, 2.8], 'bl', 4, { skip: ['up', 'down'] });
  p.box([3, 3, 9], [13, 13, 9.4], 'dk', 0, { paint: only('north', (s) => s.rect(0, 0, 10, 10, 'dk:0')) });
  for (const x of [4.5, 7.5, 10.5]) p.box([x, 3, 7.6], [x + 1, 13, 8.6], 'st', 5);
}
function slide(p) {
  p.box([2, 3, 8.6], [14, 13, 9.6], 'dk', 0, { paint: only('north', (s) => s.rect(0, 0, 12, 10, 'dk:0')) });
  for (const [x, X] of [[1, 3], [13, 15]]) p.box([x, 2, 1.6], [X, 6, 9], 'or', 3).box([x, 6, 4], [X, 13, 9], 'or', 3);
  p.box([3, 1.2, 0.4], [13, 2.2, 10.6], 'or', 4, { rot: { origin: [8, 1.6, 0.8], axis: 'x', angle: -45 }, paint: (s, d) => { if (d === 'up') { for (let j = 0; j < s.h; j++) s.rect(0, j, s.w, 1, `or:${[2, 2, 3, 3, 3, 4, 4, 4, 5, 5][j] ?? 5}`); for (const x of [2, 7]) s.rect(x, 0, 1, s.h, 'st:4').px(x, s.h - 1, 'st:6'); } } });
  // lifted flap on its hinge pin
  p.box([1, 12.6, 6.8], [15, 14.2, 9], 'gm', 4).box([3, 11.8, 1.6], [13, 12.8, 7.4], 'or', 4, { rot: { origin: [8, 12.8, 7.4], axis: 'x', angle: 22.5 } });
  for (const x of [4, 11]) p.box([x, 13.8, 6.6], [x + 1, 14.6, 8], 'st', 5);
}
const BORE = [3, 3, 2.4];
function pipeIn(p) {
  ring(p, 8, 8, 4, 3, Z, 'bl', 2); ring(p, 8, 8, 6, 8.6, Z, 'st', 3); ring(p, 8, 8, 6, 0.8, 3.4, 'bl', 3, BORE);
  p.box([4.8, 4.8, 2.7], [11.2, 11.2, 3], 'dk', 0, { paint: (s) => s.rect(0, 0, s.w, s.h, 'dk:0') });
  for (const [i, j] of [[-4.6, 0], [4.6, 0], [0, 4.6], [0, -4.6]]) bolt(p, 8 + i, 8 + j, 0.8);
}
function tap(p) { // barrel, nozzle turned down, hand wheel on top: what comes out falls out
  ring(p, 8, 8.5, 6, 8.6, Z, 'st', 3); ring(p, 8, 8.5, 4, 7.4, 8.6, 'or', 4); ring(p, 8, 8.5, 3, 4.6, 7.4, 'or', 3);
  p.box([4.6, 5.6, 1], [11.4, 11.6, 5.4], 'or', 3).box([5.4, 11.6, 1.8], [10.6, 12.4, 4.8], 'or', 4).box([5.2, 3, 1.4], [10.8, 5.6, 5], 'or', 2);
  p.box([4, 1, 0.4], [12, 3, 6], 'or', 4, { paint: (s, d) => { if (d === 'down') s.rect(1, 1, s.w - 2, s.h - 2, 'dk:0'); } });
  p.box([5.6, 6.8, 0.6], [10.4, 10.4, 1], 'or', 4, { skip: ['south'] }).box([7.4, 12.4, 2.8], [8.6, 13.8, 4], 'st', 4);
  p.box([3.4, 13.8, 2.6], [12.6, 14.8, 4.2], 'st', 4).box([7.2, 13.8, 0], [8.8, 14.8, 6.8], 'st', 4).box([7, 14.8, 2.4], [9, 15.4, 4.4], 'or', 4);
  for (const [x, z, X, Q] of [[3.4, 0, 12.6, 1.2], [3.4, 5.6, 12.6, 6.8], [3.4, 1.2, 4.6, 5.6], [11.4, 1.2, 12.6, 5.6]]) p.box([x, 13.7, z], [X, 14.9, Q], 'st', 3);
}
function terminals(p) { // two ribbed porcelain insulators in a blue cradle, bare contact at the tip
  p.box([1.6, 3, 8], [14.4, 13, Z], 'bl', 3).box([1.6, 11.6, 6.6], [14.4, 13, 8], 'bl', 4).box([1.6, 3, 6.6], [14.4, 4.4, 8], 'bl', 2);
  for (const x of [4.9, 11.1]) { for (const a of [6.4, 4.4, 2.4]) { ring(p, x, 8, 3, a, a + 1.2, 'iv', 4); p.box([x - 1.6, 6.4, a + 1.2], [x + 1.6, 9.6, a + 2], 'iv', 2, { skip: ['north', 'south'] }); } p.box([x - 0.7, 7.3, 0.6], [x + 0.7, 8.7, 2.4], 'st', 4); }
}
function cog(p) {
  ring(p, 8, 8, 6, 8.2, Z, 'bl', 3);
  for (const angle of [0, 45]) p.box([1, 6.8, 4.2], [15, 9.2, 7], 'st', 4, { rot: { origin: [8, 8, 5.6], axis: 'z', angle } }).box([6.8, 1, 4.2], [9.2, 15, 7], 'st', 4, { rot: { origin: [8, 8, 5.6], axis: 'z', angle } });
  ring(p, 8, 8, 4, 3.4, 8.2, 'st', 3); ring(p, 8, 8, 3, 2.6, 3.4, 'bl', 3);
  p.box([6.6, 6.6, 0], [9.4, 9.4, 3], 'st', 5, { paint: only('north', (s) => s.rect(0, 0, 3, 3, 'st:4').px(1, 1, 'st:1')) });
}
function firedoor(p) { // cast-iron door ajar on its grate, ash drawer below; the blue handle keeps "goes in"
  p.box([2, 5, 8.4], [14, 14, 9.6], 'dk', 0, { paint: only('north', (s) => { s.rect(0, 0, 12, 9, 'dk:0').rect(0, 6, 12, 3, 'rd:0'); for (const [x, y] of [[2, 7], [3, 7], [6, 8], [7, 7], [9, 7], [4, 8], [10, 8]]) s.px(x, y, x % 3 ? 'rd:2' : 'rd:3'); }) });
  p.box([1, 13.4, 6], [15, 15, 9], 'gm', 4).box([1, 5, 6], [2.6, 13.4, 9], 'gm', 3).box([13.4, 5, 6], [15, 13.4, 9], 'gm', 3).box([1, 4, 5], [15, 5.2, 9], 'gm', 4);
  for (const x of [4.2, 6.4, 8.6, 10.8]) p.box([x, 5.2, 6.4], [x + 1, 13.4, 7.4], 'st', 3);
  p.box([1.4, 5.4, 5], [8.2, 13.2, 6.2], 'gm', 2, { rot: { origin: [1.4, 9, 6.2], axis: 'y', angle: 45 }, paint: only('north', (s) => { s.rect(1, 1, s.w - 2, s.h - 2, 'gm:3'); s.rect(2, 2, s.w - 4, 1, 'gm:1').rect(2, 4, s.w - 4, 1, 'gm:1'); }) });
  for (const y of [6, 11]) p.box([0.8, y, 4.6], [2.4, y + 1.6, 6.4], 'st', 4);
  p.box([2.6, 1, 6], [13.4, 3.6, 9], 'gm', 2).box([5.6, 1.8, 4.6], [10.4, 2.8, 6], 'bl', 4);
}
function desk(p, m) { // cabinet up to the full height, console tilted towards the player
  const rot = { origin: [8, 3, 3], axis: 'x', angle: 22.5 }, X = [1, 15];
  p.box([1, 1, 2.4], [15, 4, 9], 'st', 3).box([0, 0, 1.6], [16, 1.4, 9], 'gm', 3).box([1, 4, 8.2], [15, 13, 9], 'st', 2);
  p.box([X[0], 3, 3], [X[1], 14.4, 5.6], 'gm', 3, { rot, paint: only('north', (s) => s.rect(0, 0, s.w, s.h, 'gm:2')) });
  p.box([0.6, 13.6, 2.2], [15.4, 15, 5.6], 'br', 4, { rot }).box([0.6, 2.4, 2.2], [15.4, 3.6, 5.6], 'br', 3, { rot }).box([0.6, 3.6, 2.2], [1.8, 13.6, 5.6], 'br', 3, { rot, skip: ['up', 'down'] }).box([14.2, 3.6, 2.2], [15.4, 13.6, 5.6], 'br', 3, { rot, skip: ['up', 'down'] });
  p.box([6, 5.4, 2.5], [14, 13.4, 3], 'iv', 4, { rot, paint: only('north', (s) => { s.rect(0, 0, 8, 8, 'iv:4').rect(0, 0, 8, 1, 'iv:2').rect(0, 0, 1, 8, 'iv:2'); picto(s, 1, 1, m); }) });
  p.box([2.8, 5, 2.6], [5, 12.4, 3], 'dk', 1, { rot }).box([3.4, 6.6, 0.8], [4.4, 7.6, 3], 'st', 5, { rot }).box([2.9, 6.1, 0], [4.9, 8.1, 1.4], 'rd', 3, { rot });
  for (const [x, r] of [[7, 'br'], [10, 'br'], [12.6, 'rd']]) p.box([x - 0.7, 3.8, 2.2], [x + 0.7, 5, 3], r, 4, { rot });
}
export function build(pack) {
  const out = { casing: pack.connected('casing', boiler) }, mk = (n, f, ...a) => { const p = mount(); f(p, ...a); out[n] = writePart(pack, n, p); };
  mk('item_in', hopper); mk('item_out', slide); mk('fluid_in', pipeIn); mk('fluid_out', tap); mk('energy_in', terminals); mk('kinetic_in', cog); mk('firebox', firedoor);
  for (const m of ['smelter', 'assembler']) mk(`${m}_controller`, desk, m);
  return out;
}
