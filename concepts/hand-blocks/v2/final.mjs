// The winner of round 2 rebuilt on one rule: a framed steel plate sits against the machine (back half of the block, always
// a full square, so no gap in a wall) and the mechanism stands out in front. Front is north; the six facings are rotations.
import { Part, writePart } from './part.mjs';
import { boiler, picto, tube, ROWS } from './takes.mjs';

const only = (face, f) => (s, d) => { if (d === face) f(s); };
const Z = 10; // front of the plate
// f = front of the collar: it fills the opening left in a wall, the mechanism stands out of it
function mount(z, f, gussets) {
  const p = new Part(), bolts = only('north', (s) => { s.rect(0, 0, 12, 1, 'st:1').rect(0, 0, 1, 12, 'st:1').rect(0, 11, 12, 1, 'st:4'); for (const [x, y] of [[1, 1], [10, 1], [1, 10], [10, 10]]) s.px(x, y, 'st:6'); });
  const flank = (s, d) => { if (d !== 'east' && d !== 'west') return; s.rect(2, 1, s.w - 4, s.h - 2, 'st:3').rect(2, 1, s.w - 4, 1, 'st:1').rect(2, s.h - 2, s.w - 4, 1, 'st:5'); for (const y of [3, s.h - 4]) s.px(s.w >> 1, y, 'st:5').px(s.w >> 1, y + 1, 'st:1'); };
  p.box([2, 2, z], [14, 14, 16], 'st', 3, { paint: bolts, skip: ['up', 'down', 'east', 'west'] });
  p.box([0, 14, f], [16, 16, 16], 'gm', 4).box([0, 0, f], [16, 2, 16], 'gm', 3).box([0, 2, f], [2, 14, 16], 'gm', 3, { paint: flank, skip: ['up', 'down'] }).box([14, 2, f], [16, 14, 16], 'gm', 3, { paint: flank, skip: ['up', 'down'] });
  // bright gusset on each corner, one thin step proud of the frame
  if (gussets) for (const x of [0, 13]) for (const y of [0, 13]) p.box([x, y, f - 0.4], [x + 3, y + 3, f], 'gm', 4, { paint: only('north', (s) => s.px(1, 1, 'gm:6')), skip: ['south'] });
  return p;
}
const ring = (p, x, y, R, z0, z1, r, b, bore = null) => { // stepped circle, optionally bored
  for (const [a, c, w] of ROWS[R]) {
    const m = (a + c) / 2, h = bore && Math.abs(m) < bore.length ? bore[Math.floor(Math.abs(m))] : 0, k = m > R / 2 ? b + 1 : m < -R / 2 ? b - 1 : b, paint = (s, d) => { if (d === 'north' || d === 'east' || d === 'west') s.rect(0, 0, s.w, s.h, `${r}:${k}`); if (d === 'north' && m > R - 1.2) s.rect(0, 0, s.w, 1, `${r}:${b + 2}`); };
    if (h) p.box([x - w, y + a, z0], [x - h, y + c, z1], r, b, { paint }).box([x + h, y + a, z0], [x + w, y + c, z1], r, b, { paint }); else p.box([x - w, y + a, z0], [x + w, y + c, z1], r, b, { paint });
  }
};
const bolt = (p, x, y, z) => p.box([x - 0.75, y - 0.75, z - 0.6], [x + 0.75, y + 0.75, z], 'st', 5, { skip: ['south'] });

const studs = (step, r) => (s) => { if (s.w >= s.h) for (let x = 2; x < s.w - 1; x += step) s.px(x, s.h >> 1, `${r}:5`); else for (let y = 2; y < s.h - 1; y += step) s.px(s.w >> 1, y, `${r}:5`); };
function hopper(p) {
  const o = 4, i = 12, z1 = 9.4, tone = { up: [2, 3, 5], down: [1, 1, 2], east: [1, 2, 3], west: [2, 3, 4] };
  // each sheet is cut in two lengths, the wide one at the mouth, so the four close their corners
  for (const [near, far, half] of [[0, 3.7, 6], [3.7, 7.4, 7]]) {
    const L = 8 - half, R = 8 + half, a = z1 - far, b = z1 - near, inner = (face) => (s, d) => {
      if (d !== face) return; const flat = face === 'up' || face === 'down', n = flat ? s.h : s.w;
      for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { let k = flat ? y : x; if (face === 'up' || face === 'west') k = n - 1 - k; if (face === 'up') k = n - 1 - k; if (face === 'down') k = n - 1 - k; const depth = (face === 'up' || face === 'down' ? n - 1 - k : k) / n * 0.5 + (near ? 0.5 : 0); s.px(x, y, `bl:${tone[face][Math.min(2, Math.floor(depth * 3))]}`); }
      if (face === 'up') for (let y = 0; y < s.h; y += 2) s.rect(2, y, s.w - 4, 1, 'st:5').rect(2, y + 1, s.w - 4, 1, 'st:1'); // rollers
    };
    p.box([L, o - 1, a], [R, o, b], 'bl', 3, { rot: { origin: [8, o, z1], axis: 'x', angle: -22.5 }, paint: inner('up') });
    p.box([L, i, a], [R, i + 1, b], 'bl', 3, { rot: { origin: [8, i, z1], axis: 'x', angle: 22.5 }, paint: inner('down') });
    p.box([o - 1, L, a], [o, R, b], 'bl', 3, { rot: { origin: [o, 8, z1], axis: 'y', angle: 22.5 }, paint: inner('east') });
    p.box([i, L, a], [i + 1, R, b], 'bl', 3, { rot: { origin: [i, 8, z1], axis: 'y', angle: -22.5 }, paint: inner('west') });
  }
  // rolled lip round the mouth, steel shoes on its corners
  const lip = studs(5, 'bl'); p.box([0.4, 14.2, 0.8], [15.6, 15.8, 2.8], 'bl', 4, { paint: lip }).box([0.4, 0.2, 0.8], [15.6, 1.8, 2.8], 'bl', 4, { paint: lip }).box([0.4, 1.8, 0.8], [2, 14.2, 2.8], 'bl', 4, { paint: lip, skip: ['up', 'down'] }).box([14, 1.8, 0.8], [15.6, 14.2, 2.8], 'bl', 4, { paint: lip, skip: ['up', 'down'] });
  for (const x of [0, 13]) for (const y of [0, 13]) p.box([x, y, 0.4], [x + 3, y + 3, 3.2], 'st', 4);
  p.box([3, 3, 8.8], [13, 13, 9.2], 'dk', 0, { paint: only('north', (s) => s.rect(0, 0, 10, 10, 'dk:0')) });
  // rubber strips over the throat, as on a parcel belt: solid goods, not water
  for (const [x, y] of [[4.1, 6.4], [6.1, 5.6], [8.1, 6], [10.1, 5.4]]) p.box([x, y, 7.4], [x + 1.8, 12, 7.9], 'gm', 4);
}
function slide(p) {
  p.box([3, 3, 8.2], [13, 12.5, 8.8], 'dk', 0, { paint: only('north', (s) => s.rect(0, 0, 12, 10, 'dk:0')) });
  const rot = { origin: [8, 1.6, 0.8], axis: 'x', angle: -45 };
  for (const x of [2, 12.6]) p.box([x, 6.4, 4], [x + 1.4, 12.6, 8.5], 'or', 3, { paint: studs(3, 'or') }).box([x, 1.2, 0.4], [x + 1.4, 3.8, 10.6], 'or', 3, { rot });
  p.box([3.4, 1.2, 0.4], [12.6, 2.2, 10.6], 'or', 4, { rot, paint: (s, d) => { if (d !== 'up') return; s.rect(0, 0, s.w, s.h, 'or:4').rect(0, 0, s.w, 3, 'or:3').rect(0, 0, s.w, 1, 'or:2').rect(0, s.h - 1, s.w, 1, 'st:5'); for (const x of [2, 6]) s.rect(x, 0, 1, s.h, 'st:4'); } });
  // lifted flap on its hinge pin
  p.box([2, 12.6, 5], [14, 14, 8.5], 'gm', 4).box([2.6, 11.6, 0.8], [13.4, 12.6, 6.6], 'or', 4, { rot: { origin: [8, 12.6, 6.6], axis: 'x', angle: 22.5 } });
  for (const x of [4, 11]) p.box([x, 12.8, 4.6], [x + 1, 13.8, 5], 'st', 5);
}
const BORE = [3, 3, 2.4];
function pipeIn(p) {
  ring(p, 8, 8, 4, 3.4, 8.6, 'bl', 2); ring(p, 8, 8, 6, 8.6, Z, 'st', 3); ring(p, 8, 8, 6, 0.8, 3.4, 'bl', 3, BORE);
  p.box([4.8, 4.8, 2.7], [11.2, 11.2, 3], 'dk', 0, { paint: (s) => s.rect(0, 0, s.w, s.h, 'dk:0') });
  for (const [i, j] of [[-4.6, 0], [4.6, 0], [0, 4.6], [0, -4.6]]) bolt(p, 8 + i, 8 + j, 0.8);
}
function tap(p) { // barrel, nozzle turned down, hand wheel on top: what comes out falls out
  ring(p, 8, 8.5, 6, 8.6, Z, 'st', 3); ring(p, 8, 8.5, 4, 7.4, 8.6, 'or', 4); ring(p, 8, 8.5, 3, 4.6, 7.4, 'or', 3);
  p.box([4.6, 5.6, 1], [11.4, 11.6, 5.4], 'or', 3).box([5.4, 11.6, 1.8], [10.6, 12.4, 4.8], 'or', 4).box([5.2, 3, 1.4], [10.8, 5.6, 5], 'or', 2);
  p.box([4, 1, 0.4], [12, 3, 6], 'or', 4, { paint: (s, d) => { if (d === 'down') s.rect(1, 1, s.w - 2, s.h - 2, 'dk:0'); } });
  p.box([5.6, 6.8, 0.6], [10.4, 10.4, 1], 'or', 4, { skip: ['south'] }).box([7.4, 12.4, 2.4], [8.6, 13.8, 3.6], 'st', 4);
  p.box([4.6, 13.8, 2.2], [11.4, 14.7, 3.7], 'st', 4).box([7.2, 13.9, 1.2], [8.8, 14.8, 4.7], 'st', 4).box([7, 14.8, 2], [9, 15.4, 4], 'or', 4);
  for (const [x, z, X, Q] of [[3.4, 0, 12.6, 1.2], [3.4, 4.7, 12.6, 5.9], [3.4, 1.2, 4.6, 4.7], [11.4, 1.2, 12.6, 4.7]]) p.box([x, 13.7, z], [X, 14.9, Q], 'st', 3);
}
const BOLT = ['...kk..', '..kk...', '.kkkk..', '...kk..', '..kk...', '..k....'];
function terminals(p) { // two ribbed porcelain insulators, copper lugs with a cable clamp, and the one bolt sign of the set
  p.box([1.4, 6.2, 8.2], [14.6, 14, Z], 'bl', 3, { paint: only('north', studs(10, 'bl')) });
  for (const x of [5, 11]) {
    for (const a of [6.4, 4.4]) ring(p, x, 10, 3, a, a + 1, 'iv', 4);
    p.box([x - 1.5, 8.5, 3.4], [x + 1.5, 11.5, 8.2], 'iv', 3, { skip: ['north', 'south'] }).box([x - 1.7, 8.3, 2.6], [x + 1.7, 11.7, 3.6], 'copper', 3).box([x - 0.8, 9.2, 0.4], [x + 0.8, 10.8, 2.6], 'copper', 4);
  }
  p.box([4.5, 0.6, 7.4], [11.5, 6.6, 8.6], 'dk', 2, { paint: only('north', (s) => { s.rect(0, 0, 7, 6, 'yellow:2').rect(0, 0, 7, 1, 'yellow:3'); BOLT.forEach((row, y) => [...row].forEach((c, x) => c === 'k' && s.px(x, y, 'dk:0'))); }) });
}
function cog(p) {
  ring(p, 8, 8, 6, 8.2, Z, 'bl', 3);
  for (const angle of [0, 45]) p.box([1, 6.8, 3.2], [15, 9.2, 5.8], 'st', 4, { rot: { origin: [8, 8, 4.5], axis: 'z', angle } }).box([6.8, 1, 3.2], [9.2, 15, 5.8], 'st', 4, { rot: { origin: [8, 8, 4.5], axis: 'z', angle } });
  ring(p, 8, 8, 4, 2.6, 8.2, 'st', 3); ring(p, 8, 8, 3, 2, 2.6, 'bl', 3);
  p.box([6.6, 6.6, 0], [9.4, 9.4, 2.4], 'st', 5, { paint: only('north', (s) => s.rect(0, 0, 3, 3, 'st:4').px(1, 1, 'st:1')) });
}
function firedoor(p) { // cast-iron stove mouth: the door stands open, the coals are in sight, the blue surround says "goes in"
  p.box([2, 4.6, 8.2], [14, 13.6, 8.8], 'dk', 0, { paint: only('north', (s) => { const F = ['............', '............', '....e.......', '...ee...e...', '.e.eE..ee.e.', '.eeEEe.eEee.', 'eeEFEeeEFEEe', 'EEFFFEEFFFEE', 'gEgFEggEFgEg']; s.rect(0, 0, s.w, s.h, 'dk:0'); F.forEach((row, y) => [...row].forEach((c, x) => c !== '.' && s.px(x, y, { e: 'rd:2', E: 'or:3', F: 'or:5', g: 'dk:3' }[c]))); }) });
  p.box([0, 14, 3], [16, 16, 9], 'gm', 4).box([0, 0, 3], [16, 2, 9], 'gm', 3).box([0, 2, 3], [1.6, 14, 9], 'gm', 3, { skip: ['up', 'down'] }).box([14.4, 2, 3], [16, 14, 9], 'gm', 3, { skip: ['up', 'down'] });
  const s4 = studs(4, 'bl'); p.box([1.6, 12.6, 3.6], [14.4, 14, 8.2], 'bl', 4, { paint: s4 }).box([1.6, 5, 3.6], [3, 12.6, 8.2], 'bl', 3, { paint: s4, skip: ['up', 'down'] }).box([13, 5, 3.6], [14.4, 12.6, 8.2], 'bl', 3, { paint: s4, skip: ['up', 'down'] });
  p.box([1.6, 3.8, 2.6], [14.4, 5, 8.2], 'st', 4); // hearth
  for (const x of [4.6, 7.5, 10.4]) p.box([x, 5, 5.4], [x + 1, 7.4, 6.4], 'st', 3);
  p.box([13.4, 5, -0], [14.6, 12.8, 3.4], 'gm', 3, { paint: (s, d) => { if (d === 'west') s.rect(1, 2, s.w - 2, 1, 'gm:1').rect(1, 5, s.w - 2, 1, 'gm:1'); } });
  for (const y of [6, 10.4]) p.box([13.2, y, 2.6], [15, y + 1.4, 4.4], 'st', 5);
  p.box([2.6, 2, 3.4], [13.4, 3.8, 8.2], 'gm', 2).box([6, 2.4, 2.4], [10, 3.4, 3.4], 'st', 4);
}
function desk(p, m) { // cabinet up to the full height, console tilted towards the player
  const rot = { origin: [8, 3, 3], axis: 'x', angle: 22.5 };
  p.box([1, 1.4, 2.4], [15, 4, 8.8], 'st', 3).box([0, 0, 1.6], [16, 1.4, 9], 'gm', 3).box([0, 1.4, 3], [1, 14, 9], 'gm', 3).box([15, 1.4, 3], [16, 14, 9], 'gm', 3).box([0, 14, 5], [16, 16, 9], 'gm', 4).box([1, 4, 8.2], [15, 13, 9], 'st', 2);
  p.box([1.4, 3, 3], [14.6, 13.6, 5.4], 'gm', 3, { rot, paint: only('north', (s) => s.rect(0, 0, s.w, s.h, 'gm:2')) });
  p.box([1, 12.8, 2.2], [15, 14.2, 5.6], 'br', 4, { rot }).box([1, 2.4, 2.2], [15, 3.6, 5.6], 'br', 3, { rot }).box([1, 3.6, 2.2], [2.2, 12.8, 5.6], 'br', 3, { rot, skip: ['up', 'down'] }).box([13.8, 3.6, 2.2], [15, 12.8, 5.6], 'br', 3, { rot, skip: ['up', 'down'] });
  p.box([5.7, 5, 2.5], [13.7, 12.8, 3], 'iv', 4, { rot, paint: only('north', (s) => { s.rect(0, 0, 8, 8, 'iv:4').rect(0, 0, 8, 1, 'iv:2').rect(0, 0, 1, 8, 'iv:2'); picto(s, 1, 1, m); }) });
  p.box([2.8, 5, 2.6], [5, 12.4, 3], 'dk', 1, { rot }).box([3.4, 6.6, 0.8], [4.4, 7.6, 3], 'st', 5, { rot }).box([2.9, 6.1, 0], [4.9, 8.1, 1.4], 'rd', 3, { rot });
  for (const [x, r] of [[7, 'br'], [10, 'br'], [12.6, 'rd']]) p.box([x - 0.7, 3.8, 2.2], [x + 0.7, 5, 3], r, 4, { rot });
}
export function build(pack) {
  const out = { casing: pack.connected('casing', boiler) }, mk = (n, f, ...a) => { const deep = f !== desk && f !== firedoor, p = mount(Z, deep ? 6 : 9, deep && f !== hopper); f(p, ...a); out[n] = writePart(pack, n, p); };
  mk('item_in', hopper); mk('item_out', slide); mk('fluid_in', pipeIn); mk('fluid_out', tap); mk('energy_in', terminals); mk('kinetic_in', cog); mk('firebox', firedoor);
  for (const m of ['smelter', 'assembler']) mk(`${m}_controller`, desk, m);
  return out;
}
