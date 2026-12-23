// Round 4: the owner's visit of 2026-12-23 (ops#28, R2 to R8). The family of v3 stays; only what he asked for changes.
// Front is north. State options are for parts the game picks by blockstate: opt.working, opt.open (valve), opt.level 0 to 4 (gauge).
import { Part, writePart } from '../v3/part.mjs';
import { bolt, bolts, chip } from '../v3/material.mjs';
import { build as buildR3, on, mount, ring, hex, hopper, slide, pipeIn, FLANK, BOLT, chip2 } from '../v3/blocks.mjs';
import { ROWS } from '../v2/takes.mjs';
import { CONTROLLERS } from './controllers.mjs';

// ------------------------------------------------------------------------------------------------ signs on the sides
// Shape says what goes through, the arrow says which way: no sign needs its colour to be read
const SIGN = {
  energy: { rows: BOLT, paper: 'yellow:2', ink: 'dk:0' },
  fluid: { rows: ['..kk..', '..kk..', '.kkkk.', 'kkkkkk', 'kkkkkk', '.kkkk.'], paper: 'iv:4', ink: 'dk:1' },
  gas: { rows: ['.kk...', '.kk.kk', '....kk', 'kk....', 'kk.kk.', '...kk.'], paper: 'iv:4', ink: 'dk:1' },
};
const ARROW = ['..k...', '.k....', 'kkkkkk', '.k....', '..k...'];
const RAMP_OF = { in: 'bl', out: 'or' };
function signed(p, kind, way) {
  const { rows, paper, ink } = SIGN[kind];
  for (const post of p.boxes.filter((b) => b.from[1] === 2 && b.to[1] === 14 && b.to[0] - b.from[0] === 2)) post.paint = on(Object.fromEntries(['west', 'east'].map((d) => [d, (s) => {
    FLANK(s);
    const x0 = 2, [r, k] = paper.split(':');
    s.rect(x0, 1, 6, 6, paper).rect(x0, 1, 6, 1, `${r}:${+k + 0.5}`).rect(x0, 6, 6, 1, `${r}:${+k - 0.5}`);
    rows.forEach((row, y) => [...row].forEach((c, x) => c === 'k' && s.px(x0 + x, 1 + y, ink)));
    s.rect(x0, 7, 6, 5, `${RAMP_OF[way]}:2.5`);
    const left = (d === 'west') === (way === 'out'); // the front is on the left of the west side
    ARROW.forEach((row, y) => [...row].forEach((c, x) => c === 'k' && s.px(x0 + (left ? x : 5 - x), 7 + y, 'iv:6')));
  }])));
  return p;
}

// a coloured plate wider than any pipe end of the pack (10 px, 12 for the biggest), so that blue or orange still shows once plugged
function collar(p, r, z0, z1, k = 3) {
  p.box([2, 2, z0], [14, 14, z1], r, k).box([1, 3.95, z0 + 0.1], [15, 12.05, z1 - 0.1], r, k).box([3.95, 1, z0 + 0.2], [12.05, 15, z1 - 0.2], r, k);
}

// ------------------------------------------------------------------------------------------------ energy input: a socket
function socket(p) {
  const glaze = (s, d, m, side) => {
    if (d === 'up') s.rect(0, 0, s.w, s.h, 'iv:5').rect(1, 0, s.w - 2, 1, 'iv:6');
    if (d === 'north' && Math.abs(m) < 3) s.rect(side > 0 ? s.w - 1 : 0, 0, 1, s.h, 'iv:3');
  };
  collar(p, 'bl', 6, 7.4); ring(p, 8, 8, 6, 7.4, 10, 'bl', 3); ring(p, 8, 8, 4, 5.4, 6, 'iv', 1.5); // painted plate, as on the other entries
  ring(p, 8, 8, 5, 3.8, 5.4, 'iv', 3); // ceramic: two sheds, then the mouth
  ring(p, 8, 8, 5, 0.8, 3, 'iv', 4, [3, 3, 2.4], glaze);
  ring(p, 8, 8, 4, 3, 3.8, 'iv', 1.5);
  p.box([4.8, 4.8, 2.6], [11.2, 11.2, 2.9], 'dk', 0, { flat: true, skip: ['south'], paint: (s) => s.rect(0, 0, s.w, s.h, 'dk:0') });
  // one copper sleeve round one pin: three holes would draw a face
  for (const [a, b] of [[[5.8, 9.4], [10.2, 10.2]], [[5.8, 5.8], [10.2, 6.6]], [[5.8, 6.6], [6.6, 9.4]], [[9.4, 6.6], [10.2, 9.4]]]) p.box([...a, 1.6], [...b, 2.6], 'cu', 4, { skip: ['south'] });
  p.box([7.2, 7.2, 1], [8.8, 8.8, 2.6], 'cu', 4, { skip: ['south'], paint: on({ north: (s) => s.px(0, 0, 'cu:6').px(1, 0, 'cu:5').px(0, 1, 'cu:5').px(1, 1, 'cu:3') }) });
  // a yellow ear on each side of the socket: a flash three texels wide
  const mini = ['..k', '.kk', '.k.', 'kkk', '.k.', 'kk.', 'k..'];
  for (const x of [0.2, 12.8]) p.box([x, 3.5, 4.6], [x + 3, 12.5, 6], 'yellow', 2, { flat: true, skip: ['south'], paint: on({ north: (s) => { s.rect(0, 0, 3, 9, 'yellow:2').rect(0, 0, 3, 1, 'yellow:3').rect(0, 8, 3, 1, 'yellow:1'); mini.forEach((row, y) => [...row].forEach((c, i) => c === 'k' && s.px(i, y + 1, 'dk:0'))); } }) });
}

// ------------------------------------------------------------------------------------------------ gas: a square flange on its corner, a nozzle behind a grille
function coupling(p, r = 'bl') {
  const C = [8, 8, 4], rot = { origin: C, axis: 'z', angle: 45 };
  ring(p, 8, 8, 6, 8.6, 10, 'st', 3); ring(p, 8, 8, 4, 4.6, 8.6, r, 2.5);
  p.box([3.4, 3.4, 2.8], [12.6, 12.6, 4.6], r, 3, { rot, paint: on({ north: (s) => { s.rect(0, 0, s.w, 1, `${r}:4.5`).rect(0, 0, 1, s.h, `${r}:4`); chip(s, 3, 0, 2); }, up: (s) => s.rect(0, 0, s.w, s.h, `${r}:2.5`), west: (s) => s.rect(0, 0, s.w, s.h, `${r}:3`), east: (s) => s.rect(0, 0, s.w, s.h, `${r}:2`) }) });
  for (const [i, j] of [[-5, 0], [5, 0], [0, 5], [0, -5]]) hex(p, 8 + i, 8 + j, 2.8);
  ring(p, 8, 8, 3, 0.8, 2.8, 'st', 4, [2, 1], (s, d, m) => { if (d === 'up') s.rect(0, 0, s.w, 1, 'st:6'); if (d === 'north' && m > 2) s.rect(0, 0, s.w, 1, 'st:5.5'); });
  p.box([5.9, 5.9, 1.7], [10.1, 10.1, 2], 'dk', 0, { flat: true, skip: ['south'], paint: (s) => s.rect(0, 0, s.w, s.h, 'dk:0') });
  for (const x of [6.9, 8.4]) p.box([x, 6, 1.1], [x + 0.7, 10, 1.7], 'st', 5, { skip: ['south', 'up', 'down'] }); // grille: nothing solid goes through
}

// ------------------------------------------------------------------------------------------------ item input: a belt with chevrons over the rollers
const CHEVRON = ['k....k', '.k..k.', '..kk..'];
function belt(p) {
  hopper(p);
  const drums = p.boxes.filter((b) => b.animated); // the four rollers of v3 carry a belt now: only the first and the last still show
  p.boxes = p.boxes.filter((b) => !drums.slice(1, 3).includes(b));
  const step = (f) => (s, d) => {
    if (d !== 'up') return;
    const x0 = Math.floor((s.w - 6) / 2);
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
      const at = (y - f + 4) % 4, row = CHEVRON[at] || ''; // slats four texels long, a chevron on each
      s.px(x, y, x === 0 || x === s.w - 1 ? 'st:3' : row[x - x0] === 'k' ? 'st:5.5' : at === 3 ? 'dk:0' : at === 0 ? 'gm:2.5' : 'gm:1.5');
    }
  };
  p.anim = { frames: 4, meta: { frametime: 3 } };
  const o = 4, z1 = 9.4, rot = { origin: [8, o, z1], axis: 'x', angle: -22.5 };
  for (const b of drums) b.paint = drum(drums.indexOf(b));
  p.box([2.4, 4.4, 1.9], [13.6, 5.2, 9], 'gm', 2, { rot, flat: true, animated: ['up'], skip: ['south', 'down'], paint: (s, d, f) => step(f)(s, d) });
}
const drum = (n) => (s, d, f) => { // two light bands and two dark ones, a texel further every frame
  if (d !== 'up' && d !== 'north') return;
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px(x, y, (x + f + n) % 4 < 2 ? 'st:2' : d === 'up' ? 'st:5' : 'st:3');
};

// what a bus or a pipe end sits on. The game shows it only when something is plugged in front (state plugged)
function dock(p, r, back) {
  for (const [a, b] of [[[4, 11, 0], [12, 12.4, 1.6]], [[4, 3.6, 0], [12, 5, 1.6]], [[4, 5, 0], [5.6, 11, 1.6]], [[10.4, 5, 0], [12, 11, 1.6]]]) p.box(a, b, 'st', 4);
  for (const x of [0.6, 12]) p.box([x, 7, 0.3], [x + 3.4, 9, 1.4], r, 3.5);
  if (back > 2) for (const x of [0.6, 14]) p.box([x, 7, 1.4], [x + 1.4, 9, back], r, 3);
}

// ------------------------------------------------------------------------------------------------ firebox: cold when empty, a fire with depth when it burns
const FLAME = ['or:6', 'or:5', 'or:4', 'or:3', 'rd:3', 'rd:2'];
// [x, z, width, height, first drawing]: tongues stand on three rows of the bed, the tall ones at the back
const TONGUES = [[3.4, 6.8, 2, 4, 0], [6.4, 7.2, 3, 5, 3], [10.4, 6.9, 2, 4, 5], [4.6, 9, 3, 6, 2], [9, 9.2, 3, 6, 6], [6.8, 10.8, 3, 6.4, 4]];
const LICK = [0, 1, 2, 1, 0, -1, -2, -1];
function firebox(p, { working } = {}) {
  p.boxes = p.boxes.filter((b) => b.to[2] - b.from[2] !== 6 || b.from[1] !== 2 || b.to[0] - b.from[0] !== 12); // the plate of the frame goes back to open the hearth
  const soot = on({ north: (s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px(x, y, `gm:${y % 3 === 2 || (x + (Math.floor(y / 3) % 2) * 2) % 4 === 3 ? 0 : 1 - y / 24}`); } }); // sooty fire bricks
  p.box([2, 2, 13], [14, 14, 16], 'gm', 1, { flat: true, skip: ['up', 'down', 'east', 'west'], paint: soot });
  p.box([0, 14, 3], [16, 16, 9], 'gm', 4, { paint: on({ north: (s) => { s.shr(4, 1, 8, 1, -1); chip2(s, 2, 0); bolts(s, [[1, 0], [14, 0]], 'gm', 5.5); }, up: (s) => bolts(s, [[1, 2], [14, 2]], 'gm', 5.5) }) }).box([0, 0, 3], [16, 2, 9], 'gm', 3);
  for (const x of [0, 14.4]) p.box([x, 2, 3], [x + 1.6, 14, 9], 'gm', 3, { skip: ['up', 'down'], paint: on({ east: FLANK, west: FLANK }) });
  const inner = (s) => { s.rect(0, 0, s.w, s.h, 'gm:1').rect(0, 0, s.w, 2, 'gm:0.5'); for (let y = 2; y < s.h; y += 3) s.rect(0, y, s.w, 1, 'gm:0'); if (working) for (let y = 3; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.at(x, y) === 'gm:1') s.px(x, y, `brick:${Math.min(2.5, y * 0.35)}`); }; // brick lit by the fire
  const jamb = on({ north: (s) => { chip(s, 0, 4); s.sh(0, 0, -1); }, west: inner, east: inner });
  p.box([1.6, 12.6, 3.6], [14.4, 14, 12.9], 'bl', 4, { paint: on({ north: (s) => { bolts(s, [[1, 0], [11, 0]], 'bl', 5.5); s.rect(4, 0, 5, 1, 'bl:2').px(5, 0, 'bl:1').px(6, 0, 'bl:1').px(7, 0, 'bl:1.5'); }, down: (s) => s.rect(1, 0, s.w - 2, s.h, 'dk:2') }) });
  for (const x of [1.6, 13]) p.box([x, 5, 3.6], [x + 1.4, 12.6, 12.9], 'bl', 3, { paint: jamb, skip: ['up', 'down'] });
  p.box([1.6, 3.8, 2.6], [14.4, 5, 12.9], 'st', 4, { paint: on({ up: (s) => { s.rect(1, 3, s.w - 2, s.h - 3, 'st:1.5'); for (let x = 2; x < s.w - 1; x += 2) s.rect(x, 4, 1, s.h - 4, 'dk:0'); s.shr(3, 1, 4, 1, 1); }, north: (s) => s.rect(4, 0, 4, 1, 'st:6') }) }); // grate: air comes through the slots
  for (const x of [4.6, 7.5, 10.4]) p.box([x, 5, 5.4], [x + 1, 7.4, 6.4], 'st', 2.5, { paint: on({ north: (s) => s.px(0, 0, 'st:4.5').px(0, 1, 'st:2') }) });
  p.box([13.4, 5, 0], [14.6, 12.8, 3.4], 'gm', 3, { paint: (s, d) => { if (d === 'west' || d === 'east') { s.rect(0, 2, s.w, 1, 'gm:1.5').rect(0, 3, s.w, 1, 'gm:4.5').rect(0, 5, s.w, 1, 'gm:1.5').rect(0, 6, s.w, 1, 'gm:4.5'); if (d === 'west') s.shr(0, 0, s.w, s.h, -1); } if (d === 'north') { bolt(s, 0, 1, 'gm', 5.5); bolt(s, 0, 5, 'gm', 5.5); } } });
  for (const y of [6, 10.4]) p.box([13.2, y, 2.6], [15, y + 1.4, 4.4], 'st', 5);
  p.box([12.6, 7.4, 0.4], [13.4, 10.4, 1.2], 'st', 4.5);
  p.box([2.6, 2, 3.4], [13.4, 3.8, 8.2], 'gm', 2, { paint: on({ north: (s) => { s.rect(1, 1, 2, 1, 'dk:0').rect(s.w - 3, 1, 2, 1, 'dk:0'); } }) }).box([6, 2.4, 2.4], [10, 3.4, 3.4], 'st', 4);
  if (!working) return;
  p.anim = { frames: 8, size: 128, meta: { frametime: 3 } };
  const heat = [0, 0.5, 1, 0.5, 0, -0.5, -1, -0.5];
  // bed of coals: five lumps at different heights, each with its own turn
  [[3.2, 6.7, 2.8, 1.4], [6, 6.5, 3.35, 1], [9.35, 6.6, 3.2, 1.6], [3.4, 8.8, 4.55, 1.8], [7.95, 8.9, 4.55, 1.3]].forEach(([x, z, w, h], n) => p.box([x, 5, z], [x + w, 5 + h, z + 2.6], 'rd', 2, { flat: true, light: 11, animated: ['north', 'up'], skip: ['south', 'down'], paint: (s, d, f) => { for (let y = 0; y < s.h; y++) for (let i = 0; i < s.w; i++) { const k = (i * 5 + y * 3 + n * 2) % 7; s.px(i, y, k < 2 ? 'gm:0.5' : k < 4 ? `rd:${2 + heat[(f + k + n) % 8] * 0.5}` : `or:${3 + heat[(f + k * 3 + n) % 8]}`); } } }));
  TONGUES.forEach(([x, z, w, h, first]) => p.box([x, 5.6, z], [x + w, 5.6 + h, z + 2], 'or', 4, { flat: true, light: 15, animated: ['north', 'east', 'west'], skip: ['south', 'up', 'down'], paint: (s, d, f) => {
    const t = (f + first) % 8, top = Math.max(0, 1 + LICK[t]); // rows of air above the tongue
    for (let y = 0; y < s.h; y++) for (let i = 0; i < s.w; i++) {
      const up = (s.h - 1 - y) / Math.max(1, s.h - 1 - top), tip = y - top, lean = t < 4 ? 0 : s.w - 1;
      const air = tip < 0 || (tip < 2 && s.w > 1 && i !== (s.w > 2 && tip === 1 ? 1 : lean) && !(s.w > 2 && tip === 1 && i === lean));
      s.px(i, y, air ? '-' : FLAME[Math.max(0, Math.min(5, Math.round(up * 4 + (s.w > 2 && i !== 1 ? 1 : 0))))]);
    }
  } }));
}

// ------------------------------------------------------------------------------------------------ valve and pressure gauge: two blocks of pipe
// a pipe along x, cut in rows like ring()
// k = 0.97: a hair thinner, so that its faces never lie in the plane of the part in front
function pipeX(p, R, x0, x1, r, b, k = 1, skip = []) {
  for (const [a, c, w] of ROWS[R]) p.box([x0, 8 + a * k, 8 - w * k], [x1, 8 + c * k, 8 + w * k], r, a > 1 ? b + 0.5 : c < -1 ? b - 1 : b, { skip });
}
function line(p) {
  for (const [x0, x1] of [[0, 2], [14, 16]]) pipeX(p, 5, x0, x1, 'st', 3.5);
  pipeX(p, 4, 2, 14, 'cu', 3, 0.97, ['east', 'west']);
  for (const x of [2, 13]) for (const [y, z] of [[11.4, 4.6], [11.4, 11.4], [4.6, 4.6], [4.6, 11.4]]) p.box([x === 2 ? 2 : 13.2, y - 0.8, z - 0.8], [x === 2 ? 2.8 : 14, y + 0.8, z + 0.8], 'st', 5, { skip: [x === 2 ? 'west' : 'east'] });
}
function valve(p, { open } = {}) {
  line(p);
  p.box([4.6, 4.2, 4.2], [11.4, 11.8, 11.8], 'gm', 3.5, { paint: on({ north: (s) => bolts(s, [[0, 0], [6, 0], [0, 6], [6, 6]], 'gm', 5.5), up: (s) => bolts(s, [[1, 1], [5, 1]], 'gm', 5.5) }) });
  ring(p, 8, 8, 3, 2.6, 4.2, 'st', 4);
  const arm = (along, r, z, t) => p.box(along ? [3.4, 8 - t, z] : [8 - t, 3.4, z], along ? [12.6, 8 + t, z + 0.7] : [8 + t, 12.6, z + 0.7], r, 4);
  p.box([7.3, 7.3, 0.6], [8.7, 8.7, 2.6], 'st', 5.5);
  ring(p, 8, 8, 6, 0.9, 2.1, 'rd', 3, [4.6, 4.6, 4.2, 3.2], (s, d, m) => { if (d === 'north' && m > 4) s.rect(0, 0, s.w, 1, 'rd:5'); });
  arm(!open, 'rd', 1.2, 0.6); arm(open, 'iv', 1, 1.1); // cream bar: along the pipe it is open, across it is shut
  // the same sign on the roof
  p.box(open ? [4.4, 12.4, 7.2] : [7.2, 12.4, 4.4], open ? [11.6, 13.4, 8.8] : [8.8, 13.4, 11.6], 'iv', 4).box([7, 11.8, 7], [9, 12.4, 9], 'st', 4);
}
function gauge(p, { level = 0 } = {}) {
  line(p);
  ring(p, 8, 8, 6, 2.4, 13.6, 'gm', 3); // a drum across the pipe, a dial on both ends
  ring(p, 8, 8, 6, 1.2, 2.4, 'cu', 4, [4.6, 4.6, 4.2, 3.2], (s, d, m) => { if (d === 'north' && m > 4) s.rect(0, 0, s.w, 1, 'cu:6'); });
  const face = on({ north: (s) => { // one scale, its last third red. No other mark: two dots and a bar draw a face
    s.rect(0, 0, s.w, s.h, 'iv:4.5').rect(0, 0, s.w, 1, 'iv:3');
    const arc = [[1, 5], [1, 4], [1, 3], [2, 2], [3, 1], [4, 1], [5, 1], [6, 1], [7, 2], [8, 3], [8, 4], [8, 5]];
    arc.forEach(([x, y], i) => s.px(x, y, i < 8 ? 'dk:4' : 'rd:3'));
  } });
  p.box([3, 3, 2], [13, 13, 2.4], 'iv', 4, { flat: true, skip: ['south', 'up', 'down', 'east', 'west'], paint: face });
  const rot = { origin: [8, 7, 1.7], axis: 'z', angle: [-45, -22.5, 0, 22.5, 45][level] }; // seen from the front, left to right
  p.box([7.5, 6.6, 1.5], [8.5, 11.6, 1.9], 'dk', 1, { rot, flat: true, ghost: true, paint: (s) => s.rect(0, 0, s.w, s.h, 'dk:0') }).box([7, 6, 1.2], [9, 8, 1.6], 'st', 5);
}

// ------------------------------------------------------------------------------------------------ all of them
export const CHANGED = {
  energy_in: () => { const p = signed(mount(6, true), 'energy', 'in'); socket(p); return p; },
  item_in: (o) => { const p = mount(6, false); belt(p); if (o?.plugged) dock(p, 'bl', 0); return p; },
  item_out: (o) => { const p = mount(6, true); slide(p); if (o?.plugged) dock(p, 'or', 6); return p; },
  firebox: (o) => { const p = mount(9, false); firebox(p, o); return p; },
  fluid_in: () => { const p = signed(mount(6, true), 'fluid', 'in'); collar(p, 'bl', 3.6, 5); pipeIn(p); return p; },
  fluid_out: () => { const p = signed(mount(6, true), 'fluid', 'out'); collar(p, 'or', 3.6, 5, 4); pipeIn(p, 'or'); return p; },
  gas_in: () => { const p = signed(mount(6, true), 'gas', 'in'); coupling(p); return p; },
  gas_out: () => { const p = signed(mount(6, true), 'gas', 'out'); coupling(p, 'or'); return p; },
  valve: (o) => { const p = new Part(); valve(p, o); return p; },
  gauge: (o) => { const p = new Part(); gauge(p, o); return p; },
};
// blocks: name -> model id. opt goes to every part. concept = which controller drawing (a, b, c, d)
export function build(pack, opt = {}, concepts = ['a', 'b', 'c', 'd']) {
  const out = buildR3(pack, { cog: opt.cog });
  for (const [n, make] of Object.entries(CHANGED)) out[n] = writePart(pack, n, make(opt), { fit: true });
  for (const c of concepts) for (const m of ['smelter', 'assembler']) out[`${m}_controller_${c}`] = writePart(pack, `${m}_controller_${c}`, CONTROLLERS[c](m, opt), { fit: true });
  return out;
}
export { Part };
