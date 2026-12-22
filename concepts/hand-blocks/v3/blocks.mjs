// Round 3: the shapes of v2/final.mjs, repainted with the material recipe, small modelled parts where the eye rests, and motion.
// Front is north. opt.cog = angle of the gear, opt.needle = -1 | 0 | 1, both for the preview of parts the game moves itself.
import { Part, writePart } from './part.mjs';
import { bolt, bolts, chip, drip, seamH, seamV } from './material.mjs';
import { casing } from './casing.mjs';
import { ROWS, picto } from '../v2/takes.mjs';

const on = (map) => (s, d, f) => map[d]?.(s, f);
const Z = 10;
const LID = (s) => { const h = s.h - 4; s.shr(3, 2, 10, 1, -1.5).shr(3, 3, 1, h - 1, -1).shr(4, h + 1, 9, 1, 0.5).shr(12, 3, 1, h - 2, 0.5); bolts(s, [[1, 1], [14, 1], [1, s.h - 3], [14, s.h - 3]], 'gm', 5.5); }; // pressed tray, bolted at the corners
const FLANK = (s) => { // side of the frame: a steel panel let into it, louvres so the machine breathes
  if (s.w < 6) return; const w = s.w - 4;
  s.rect(2, 1, w, s.h - 2, 'st:3').rect(2, 1, w, 1, 'st:1').rect(2, 2, 1, s.h - 4, 'st:2').rect(2, s.h - 2, w, 1, 'st:4.5');
  for (let y = 4; y < s.h - 4; y += 2) s.rect(3, y, w - 2, 1, 'st:1').rect(3, y + 1, w - 2, 1, 'st:4');
  bolt(s, 3, 2, 'st', 5); bolt(s, s.w - 4, s.h - 4, 'st', 5);
};
function mount(f, gussets) {
  const p = new Part(), z = Z;
  p.box([2, 2, z], [14, 14, 16], 'st', 3, { paint: on({ north: (s) => { bolts(s, [[1, 1], [10, 1], [1, 9], [10, 9]]); } }), skip: ['up', 'down', 'east', 'west'] });
  p.box([0, 14, f], [16, 16, 16], 'gm', 4, { paint: on({ up: LID, north: (s) => { chip2(s, 6, 0); } }) });
  p.box([0, 0, f], [16, 2, 16], 'gm', 3, { paint: on({ north: (s) => { s.shr(4, 1, 7, 1, -0.5); } }) });
  p.box([0, 2, f], [2, 14, 16], 'gm', 3, { paint: on({ east: FLANK, west: FLANK }), skip: ['up', 'down'] }).box([14, 2, f], [16, 14, 16], 'gm', 3, { paint: on({ east: FLANK, west: FLANK }), skip: ['up', 'down'] });
  if (gussets) for (const x of [0, 13]) for (const y of [0, 13]) p.box([x, y, f - 0.4], [x + 3, y + 3, f], 'gm', 4, { paint: on({ north: (s) => bolt(s, 1, 1, 'gm', 6) }), skip: ['south'] });
  return p;
}
const chip2 = (s, x, y) => s.px(x, y, 'gm:6').px(x + 1, y, 'gm:5.5'); // frame rubbed bright
const ring = (p, x, y, R, z0, z1, r, b, bore = null, paint = null, more = {}) => {
  for (const [a, c, w] of ROWS[R]) {
    const m = (a + c) / 2, h = bore && Math.abs(m) < bore.length ? bore[Math.floor(Math.abs(m))] : 0, k = m > R / 2 ? b + 0.5 : m < -R / 2 ? b - 1 : b;
    const skin = (side) => (s, d, f) => { // turned metal: the light sits on the upper left of the ring, never on every row
      s.rect(0, 0, s.w, s.h, `${r}:${k}`);
      if (d === 'north') { if (m > R - 1.2) for (let i = 0; i < s.w; i++) s.px(i, 0, `${r}:${b + (i % 5 < 3 ? 2 : 1.5)}`); else if (side >= 0) s.px(0, 0, `${r}:${k + (m > 0 ? 1.5 : 0.5)}`); if (side <= 0 && s.w > 1) s.px(s.w - 1, s.h - 1, `${r}:${k - 1}`); }
      else if (d === 'up') { for (let i = 1; i < s.w - 1; i++) s.sh(i, 0, i % 6 < 4 ? 1 : 0.5); }
      else if (d === 'east' || d === 'west') { s.rect(0, 0, s.w, s.h, `${r}:${k}`); if (s.w > 3) s.shr(d === 'west' ? 0 : s.w - 1, 0, 1, s.h, 1).shr(s.w >> 1, 0, 1, s.h, -0.5); }
      paint?.(s, d, m, side, f);
    };
    // north shows x from right to left: the box with the larger x is the left one
    if (h) p.box([x - w, y + a, z0], [x - h, y + c, z1], r, b, { paint: skin(-1), ...more }).box([x + h, y + a, z0], [x + w, y + c, z1], r, b, { paint: skin(1), ...more }); else p.box([x - w, y + a, z0], [x + w, y + c, z1], r, b, { paint: skin(0), ...more });
  }
};
const hex = (p, x, y, z, r = 'st', b = 4.5) => p.box([x - 1, y - 1, z - 0.7], [x + 1, y + 1, z], r, b, { skip: ['south'], paint: on({ north: (s) => s.px(0, 0, `${r}:6`).px(1, 0, `${r}:5`).px(0, 1, `${r}:4`).px(1, 1, `${r}:2`) }) });

// ------------------------------------------------------------------------------------------------ item input: roller intake
function hopper(p) {
  const o = 4, i = 12, z1 = 9.4;
  const wall = { down: [1, 1.5, 2], east: [1, 2, 3], west: [2, 3, 4] };
  for (const [near, far, half] of [[0, 3.7, 6], [3.7, 7.4, 7]]) {
    const L = 8 - half, R = 8 + half, a = z1 - far, b = z1 - near, sheet = (face) => (s, d) => {
      if (d !== face) return; const flat = face === 'down', n = flat ? s.h : s.w;
      for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { let k = flat ? y : x; if (face === 'west') k = n - 1 - k; if (flat) k = n - 1 - k; const depth = (flat ? n - 1 - k : k) / n * 0.5 + (near ? 0.5 : 0); s.px(x, y, `bl:${wall[face][Math.min(2, Math.floor(depth * 3))]}`); }
      // goods rub the cheeks at one height: a scored line, paint gone at the mouth
      if (!flat) { for (let x = 0; x < s.w; x++) s.sh(x, 8, 0.5).sh(x, 9, -0.5); if (near) chip(s, face === 'west' ? 0 : s.w - 2, 8, 2); bolt(s, 1, 3, 'bl', near ? 5 : 3.5); }
    };
    p.box([L, o - 1, a], [R, o, b], 'bl', 2, { rot: { origin: [8, o, z1], axis: 'x', angle: -22.5 }, paint: on({ up: (s) => s.rect(0, 0, s.w, s.h, 'dk:1') }) });
    p.box([L, i, a], [R, i + 1, b], 'bl', 3, { rot: { origin: [8, i, z1], axis: 'x', angle: 22.5 }, paint: sheet('down') });
    p.box([o - 1, L, a], [o, R, b], 'bl', 3, { rot: { origin: [o, 8, z1], axis: 'y', angle: 22.5 }, paint: sheet('east') });
    p.box([i, L, a], [i + 1, R, b], 'bl', 3, { rot: { origin: [i, 8, z1], axis: 'y', angle: -22.5 }, paint: sheet('west') });
  }
  // four real rollers. Seen from outside a turn is four rows of the drum; a weld runs round it as a helix and shows it turning
  p.anim = { frames: 8, meta: { frametime: 2, frames: [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7, { index: 0, time: 40 }] } };
  const drum = (first) => (s, d, f) => {
    if (d !== 'up' && d !== 'north') return;
    for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
      const row = d === 'up' ? s.h - 1 - y : s.h + y, lit = d === 'up' ? (y === 0 && s.h > 1 ? 4.5 : 5) : 1.5, turn = (((row + f + first + Math.floor(x / 3)) % 8) + 8) % 8;
      s.px(x, y, `st:${turn === 0 ? 1.5 : turn === 1 ? Math.min(6, lit + 1) : lit}`);
    }
    if (d === 'up') s.rect(0, 0, 1, s.h, 'st:2').rect(s.w - 1, 0, 1, s.h, 'st:2');
  };
  [[8.4, 5.6], [6.5, 6], [4.6, 6.4], [2.9, 6.6]].forEach(([z, half], n) => p.box([8 - half + 0.4, 3.7, z - 1.4], [8 + half - 0.4, 4.9, z], 'st', 4, { rot: { origin: [8, o, z1], axis: 'x', angle: -22.5 }, paint: drum(n * 3), animated: ['up', 'north'], skip: ['south', 'down'] }));
  const lipH = on({ north: (s) => { bolts(s, [[4, 0], [11, 0]], 'bl', 5.5); }, up: (s) => chip(s, 5, 0, 3) }), lipL = on({ north: (s) => { chip(s, 6, 0, 3); }, up: (s) => chip(s, 4, 0, 6) });
  const plate = (s) => { bolt(s, 0, 2, 'bl', 5); bolt(s, 0, 9, 'bl', 5); }, post = on({ north: (s) => { bolt(s, 0, 2, 'bl', 5.5); bolt(s, 0, 8, 'bl', 5.5); drip(s, 0, 10, 2); }, west: plate, east: plate });
  p.box([0.4, 14.2, 0.8], [15.6, 15.8, 2.8], 'bl', 4, { paint: lipH }).box([0.4, 0.2, 0.8], [15.6, 1.8, 2.8], 'bl', 4, { paint: lipL }).box([0.4, 1.8, 0.8], [2, 14.2, 2.8], 'bl', 3.5, { paint: post, skip: ['up', 'down'] }).box([14, 1.8, 0.8], [15.6, 14.2, 2.8], 'bl', 3.5, { paint: post, skip: ['up', 'down'] });
  for (const x of [0, 13]) for (const y of [0, 13]) p.box([x, y, 0.4], [x + 3, y + 3, 3.2], 'st', 3.5, { paint: on({ north: (s) => { bolt(s, 1, 1, 'st', 6); s.px(2, 0, 'st:5.5'); }, up: (s) => s.shr(0, 1, 2, 1, 0.5) }) });
  for (const x of [0.4, 14.2]) p.box([x, 3.4, 0.2], [x + 1.4, 5.4, 0.8], 'gm', 4, { skip: ['south'], paint: on({ north: (s) => s.px(0, 0, 'st:5.5') }) }); // bearing of the first roller, with its grease nipple
  p.box([3, 3, 8.8], [13, 13, 9.2], 'dk', 0, { flat: true, paint: on({ north: (s) => s.rect(0, 0, 10, 10, 'dk:0') }) });
  // rubber strips: matt, creased, their feet split and dusty from the goods
  [[4.1, 6.4], [6.1, 5.6], [8.1, 6], [10.1, 5.4]].forEach(([x, y], n) => p.box([x, y, 7.4], [x + 1.8, 12, 7.9], 'gm', 3, { paint: on({ north: (s) => { s.rect(0, 0, 2, s.h, 'gm:3').rect(0, 0, 1, s.h, 'gm:3.5').rect(0, 0, 2, 1, 'st:4').px(n % 2, 3, 'gm:2').px(n % 2, 4, 'gm:2.5').rect(0, s.h - 2, 2, 1, 'gm:4').rect(0, s.h - 1, 2, 1, 'gm:4.5').px((n + 1) % 2, s.h - 1, 'gm:2'); } }) }));
}
// ------------------------------------------------------------------------------------------------ item output: slide
function slide(p) {
  p.box([3, 3, 8.2], [13, 12.5, 8.8], 'dk', 0, { flat: true, paint: on({ north: (s) => s.rect(0, 0, 12, 10, 'dk:0') }) });
  const rot = { origin: [8, 1.6, 0.8], axis: 'x', angle: -45 };
  const cheek = on({ east: (s) => { bolt(s, 1, 1, 'or', 5.5); bolt(s, 3, 4, 'or', 5.5); }, west: (s) => { bolt(s, 1, 1, 'or', 5.5); bolt(s, 3, 4, 'or', 5.5); }, north: (s) => { chip(s, 0, 2); } });
  const rail = on({ up: (s) => { for (let y = 0; y < s.h; y++) s.px(0, y, y < 2 ? 'st:5.5' : y < 6 ? 'st:4.5' : y < 7 ? 'or:4' : 'or:5'); }, east: (s) => bolts(s, [[2, 1], [7, 1]], 'or', 5), west: (s) => bolts(s, [[2, 1], [7, 1]], 'or', 5), north: (s) => chip(s, 0, 0) });
  for (const x of [2, 12.6]) p.box([x, 6.4, 4], [x + 1.4, 12.6, 8.5], 'or', 3, { paint: cheek }).box([x + 0.05, 1.2, 0.4], [x + 1.35, 3.8, 10.6], 'or', 3, { rot, paint: rail });
  p.box([3.4, 1.2, 0.4], [12.6, 2.2, 10.6], 'or', 4, { rot, paint: on({ up: (s) => { // row 0 is the foot of the slide
    s.rect(0, 0, s.w, s.h, 'or:4'); for (let y = 6; y < s.h; y++) s.shr(0, y, s.w, 1, y > 7 ? -1 : -0.5); // it leaves the dark
    for (const x of [2, 6]) for (let y = 0; y < s.h; y++) s.px(x, y, `st:${y < 1 ? 6 : y < 4 ? 5.5 : y < 7 ? 4.5 : 3.5}`).sh(x + 1, y, -1); // skid rails, polished where goods land
    s.rect(4, 0, 2, 2, 'st:5').px(4, 0, 'st:5.5').rect(4, 2, 2, 2, 'or:5').sh(4, 4, 0.5); // paint worn through where every item leaves
  }, north: (s) => { s.rect(0, 0, s.w, 1, 'st:5').px(3, 0, 'st:6').px(6, 0, 'st:3.5'); } }) });
  p.box([2, 12.6, 5], [14, 14, 8.5], 'gm', 4);
  p.box([2.6, 11.6, 0.8], [13.4, 12.6, 6.6], 'or', 4, { rot: { origin: [8, 12.6, 6.6], axis: 'x', angle: 22.5 }, paint: on({ up: (s) => { seamH(s, 1, 4, s.w - 2); chip(s, 3, 0, 3); bolts(s, [[1, 2], [s.w - 2, 2]], 'or', 5.5); }, north: (s) => { chip(s, 4, 0, 2); }, down: (s) => s.shr(2, 1, 5, 1, -0.5) }) });
  // hinge: three knuckles on one pin
  p.box([2.4, 13.1, 4.2], [13.6, 13.7, 4.8], 'st', 5); for (const x of [3, 7, 11]) p.box([x, 12.8, 4], [x + 2, 14, 5], 'gm', 4.5, { paint: on({ north: (s) => s.px(0, 0, 'gm:6').px(1, 0, 'gm:5') }) });
}
// ------------------------------------------------------------------------------------------------ fluid input: flange
const BORE = [3, 3, 2.4];
function pipeIn(p) {
  ring(p, 8, 8, 4, 3.4, 8.6, 'bl', 2.5); ring(p, 8, 8, 6, 8.6, Z, 'st', 3);
  ring(p, 8, 8, 6, 0.8, 3.4, 'bl', 3, BORE, (s, d, m, side) => {
    if (d !== 'north') { if (d === 'west' || d === 'east') s.px(1, 0, s.h > 1 ? 'st:3' : s.at(1, 0)); return; }
    const row = Math.round(m * 2) / 2; // machined face round the bore, bare steel, then the paint
    if (Math.abs(m) < 3) { const e = side > 0 ? s.w - 1 : 0; for (let y = 0; y < s.h; y++) s.px(e, y, `st:${side > 0 ? 5 - y * 0.5 : 4 - y * 0.5}`); if (s.h > 1 && side > 0) { s.sh(0, 1, 0.5); chip(s, 0, 2); } if (s.h > 1 && side < 0) s.sh(1, 2, -0.5).sh(1, 3, -0.5); }
    if (row === 3.5) s.rect(2, 0, s.w - 4, 1, 'st:4.5').px(3, 0, 'st:5.5'); if (row === -3.5) s.rect(2, 0, s.w - 4, 1, 'st:3').px(5, 0, 'bl:1');
    if (row === 4.5) { s.px(1, 0, 'bl:5'); s.sh(s.w - 2, 0, -0.5); } if (row === -4.5) s.px(4, 0, 'bl:1').px(2, 0, 'bl:1.5'); if (row === -5.5) s.px(2, 0, 'bl:1');
  });
  p.box([4.8, 4.8, 2.7], [11.2, 11.2, 3], 'dk', 0, { flat: true, paint: (s) => { s.rect(0, 0, s.w, s.h, 'dk:0'); if (s.h > 3) s.rect(0, s.h - 1, s.w, 1, 'bl:1').rect(1, s.h - 1, 3, 1, 'bl:2'); } }); // wet floor of the pipe
  for (const [i, j] of [[-4.5, 0], [4.5, 0], [0, 4.5], [0, -4.5]]) hex(p, 8 + i, 8 + j, 0.8);
  for (const z of [4.4, 6.4]) p.box([6.4, 12, z], [9.6, 12.7, z + 1], 'st', 4, { skip: ['south'] }); // pipe clamps
}
// ------------------------------------------------------------------------------------------------ fluid output: tap
function tap(p) {
  ring(p, 8, 8.5, 6, 8.6, Z, 'st', 3); ring(p, 8, 8.5, 4, 7.4, 8.6, 'or', 4); ring(p, 8, 8.5, 3, 4.6, 7.4, 'or', 3);
  const body = (s) => { s.shr(0, 3, s.w, 1, -0.5); seamV(s, s.w - 2, 1, s.h - 2); chip(s, 1, 0, 2); };
  p.box([4.6, 5.6, 1], [11.4, 11.6, 5.4], 'or', 3, { paint: on({ north: body, east: body, west: body }) }).box([5.4, 11.6, 1.8], [10.6, 12.4, 4.8], 'st', 4).box([5.2, 3, 1.4], [10.8, 5.6, 5], 'or', 2.5, { paint: on({ north: (s) => { drip(s, 3, 0, 2); s.px(1, 1, 'or:4'); } }) });
  p.box([4, 1, 0.4], [12, 3, 6], 'or', 4, { paint: (s, d) => { if (d === 'down') s.rect(1, 1, s.w - 2, s.h - 2, 'dk:0').rect(2, 2, s.w - 4, 1, 'dk:3'); else if (d === 'north') { chip(s, 5, 0, 2); s.rect(3, 1, 2, 1, 'or:1.5').px(1, 1, 'st:4'); } else if (d === 'up') s.shr(2, 0, 3, 1, 0.5); } });
  // cast badge, two lines of raised letters
  p.box([5.4, 6.4, 0.5], [10.6, 10.6, 1], 'or', 4, { skip: ['south'], paint: on({ north: (s) => { s.rect(1, 1, 3, 2, 'or:2.5').rect(1, 1, 3, 1, 'or:2').px(1, 2, 'or:4').px(3, 2, 'or:4'); } }) });
  p.box([7.4, 12.45, 2.4], [8.6, 13.8, 3.6], 'st', 5).box([6.6, 12.5, 1.6], [9.4, 13, 4.4], 'gm', 4);
  p.box([4.6, 13.8, 2.2], [11.4, 14.7, 3.7], 'st', 4).box([7.2, 13.9, 1.2], [8.8, 14.8, 4.7], 'st', 4).box([7, 14.8, 2], [9, 15.4, 4], 'or', 4, { paint: on({ up: (s) => s.px(0, 0, 'st:6').px(1, 1, 'or:2') }) });
  const rim = (s, d) => { if (d === 'up') { for (let x = 0; x < Math.max(s.w, s.h); x++) if (x % 5 < 2) s.w > s.h ? s.px(x, 0, 'st:5.5') : s.px(0, x, 'st:5.5'); } else if (s.w > 6) s.px(3, 0, 'st:6').px(4, 0, 'st:5.5').px(7, 0, 'st:2.5'); };
  for (const [x, z, X, Q] of [[3.4, 0, 12.6, 1.2], [3.4, 4.7, 12.6, 5.9], [3.4, 1.2, 4.6, 4.7], [11.4, 1.2, 12.6, 4.7]]) p.box([x, 13.7, z], [X, 14.9, Q], 'st', 3.5, { paint: rim });
  // one drop, then a long rest
  p.anim = { frames: 6, meta: { frametime: 2, frames: [{ index: 0, time: 50 }, { index: 1, time: 8 }, { index: 2, time: 5 }, 3, 4, 5] } };
  const D = [[], [0], [0, 1], [2], [4], [5]];
  p.box([7.5, -5, 2.9], [8.5, 1, 3], 'st', 5, { ghost: true, animated: ['north'], skip: ['south', 'east', 'west', 'up', 'down'], paint: (s, d, f) => { s.rect(0, 0, 1, s.h, '-'); D[f].forEach((y, i) => s.px(0, y, i ? 'bl:4' : 'bl:5')); } });
}
// ------------------------------------------------------------------------------------------------ energy input: one bushing, one cable, one sign
const BOLT = ['...kk.', '..kk..', '.kkkk.', '...kk.', '..kk..', '.kk...'];
function terminal(p) {
  ring(p, 8, 8, 6, 8, Z, 'bl', 3, null, (s, d, m) => { if (d === 'north' && m > 4) chip(s, 3, 0, 2); });
  const glaze = (s, d, m) => { if (d === 'up') { s.rect(0, 0, s.w, s.h, 'iv:5'); s.px(1, 0, 'iv:6').px(2, 0, 'iv:6'); } if (d === 'north' && m > 2) s.px(1, 0, 'iv:6'); };
  for (const [a, b] of [[2.6, 3.8], [5, 6.2], [7.4, 8]]) ring(p, 8, 8, 3, a, b, 'iv', 2.5); // the neck, dusty between the sheds
  for (const z of [6.2, 3.8]) ring(p, 8, 8, 4, z, z + 1.2, 'iv', 4, null, glaze);
  ring(p, 8, 8, 4, 1.4, 2.6, 'cu', 3.5, null, (s, d, m, side) => { if (d === 'up') s.px(1, 0, 'cu:6').px(4, 0, 'cu:4'); if (d === 'north' && m < -2) s.px(0, 0, 'vd:3'); });
  p.box([5, 5, 0.8], [11, 11, 1.4], 'yellow', 2, { skip: ['south'], paint: on({ north: (s) => { s.rect(0, 0, 6, 6, 'yellow:2').rect(0, 0, 6, 1, 'yellow:3').rect(0, 5, 6, 1, 'yellow:1.5'); BOLT.forEach((row, y) => [...row].forEach((c, x) => c === 'k' && s.px(x, y, 'dk:0'))); } }) });
}
// ------------------------------------------------------------------------------------------------ rotation input: gear and shaft
export function gear(p, angle = 0) {
  const C = [8, 8, 4.5], teeth = (s, d) => { if (d !== 'north') return; const v = s.h > s.w, L = v ? s.h : s.w, q = (a, c, t) => (v ? s.px(c, a, t) : s.px(a, c, t));
    for (const a of [0, L - 1]) q(a, 0, 'st:6').px && q(a, 1, 'st:5'); for (const a of [2, L - 3]) for (let c = 0; c < (v ? s.w : s.h); c++) q(a, c, 'st:2.5'); // tips polished by the mesh, grease at the roots
    for (const a of [3, L - 4]) q(a, 1, 'st:1.5'); };
  for (const base of [0, 45]) p.box([1, 6.8, 3.2], [15, 9.2, 5.8], 'st', 4, { rot: { origin: C, axis: 'z', angle: base + angle }, paint: teeth }).box([6.8, 1, 3.2], [9.2, 15, 5.8], 'st', 4, { rot: { origin: C, axis: 'z', angle: base + angle }, paint: teeth });
  const more = { rot: { origin: C, axis: 'z', angle } };
  ring(p, 8, 8, 4, 2.6, 8.2, 'st', 3, null, (s, d, m, side) => { if (d === 'north' && Math.abs(m) < 2) for (const x of [0, s.w - 1]) s.px(x, 1, 'st:1').px(x, 2, 'st:1.5'); }, more); // lightening holes
  ring(p, 8, 8, 3, 2, 2.6, 'bl', 3, null, (s, d, m) => { if (d === 'north' && Math.abs(m) < 2) { chip(s, 0, 0); s.px(5, 2, 'bl:5'); } }, more);
  p.box([6.6, 6.6, 0], [9.4, 9.4, 2.4], 'st', 5, { ...more, paint: on({ north: (s) => { s.rect(0, 0, 3, 3, 'st:4').px(0, 0, 'st:6').px(1, 0, 'st:1').px(1, 1, 'st:3').px(2, 2, 'st:2'); }, up: (s) => s.px(1, 0, 'st:1').px(1, 1, 'st:1.5'), west: (s) => s.shr(0, 1, 2, 1, 1) }) }); // keyway: a turning shaft must show it
  return p;
}
function cog(p, opt) { ring(p, 8, 8, 6, 8.2, Z, 'bl', 3, null, (s, d, m) => { if (d === 'north' && m > 4) chip(s, 2, 0); }); if (!opt.noGear) gear(p, opt.cog || 0); }
// ------------------------------------------------------------------------------------------------ firebox
const FIRE = ['............', '............', '............', '....e.......', '...ee...e...', '..eeE..ee...', '.geEEeeEEeg.', 'EEFFEEEFFFEE', 'gEFFgEFgFFEg'];
function firedoor(p) {
  p.anim = { frames: 6, meta: { frametime: 5, frames: [0, 1, 2, 3, 4, 5, 3, 1, 4, 2] } };
  // the bed breathes: each coal has its own turn, the tongues above it rise and fall by a texel. Matt colours, no glow
  p.box([2, 4.6, 8.2], [14, 13.6, 8.8], 'dk', 0, { flat: true, animated: ['north'], paint: (s, d, f) => { if (d !== 'north') return; s.rect(0, 0, s.w, s.h, 'dk:0'); FIRE.forEach((_, y) => { for (let x = 0; x < 12; x++) { const lift = [0, 1, 1, 0, -1, 0][(f + (x >> 2) * 2) % 6], c = y > 5 ? FIRE[y][x] : FIRE[Math.max(0, Math.min(5, y + lift))][x]; if (c === '.') continue; const warm = y > 5 ? [0, 0.5, 1, 0.5, 0, -0.5][(f + x * 5 + y * 2) % 6] : 0; s.px(x, y, { e: 'rd:2', E: `or:${3 + warm}`, F: `or:${4.5 + warm}`, g: 'dk:3' }[c]); } }); } });
  p.box([0, 14, 3], [16, 16, 9], 'gm', 4, { paint: on({ north: (s) => { s.shr(4, 1, 8, 1, -1); chip2(s, 2, 0); bolts(s, [[1, 0], [14, 0]], 'gm', 5.5); }, up: (s) => bolts(s, [[1, 2], [14, 2]], 'gm', 5.5) }) }).box([0, 0, 3], [16, 2, 9], 'gm', 3);
  for (const x of [0, 14.4]) p.box([x, 2, 3], [x + 1.6, 14, 9], 'gm', 3, { skip: ['up', 'down'], paint: on({ east: FLANK, west: FLANK }) });
  const top = on({ north: (s) => { bolts(s, [[1, 0], [11, 0]], 'bl', 5.5); s.rect(4, 0, 5, 1, 'bl:2').px(5, 0, 'bl:1').px(6, 0, 'bl:1').px(7, 0, 'bl:1.5'); }, down: (s) => s.rect(1, 0, s.w - 2, s.h, 'dk:2') }); // soot licks the lintel
  const jamb = on({ north: (s) => { chip(s, 0, 4); s.sh(0, 0, -1); }, west: soot, east: soot }); function soot(s) { s.rect(0, 0, s.w, 2, 'bl:0.5').rect(0, 2, s.w, 1, 'bl:1.5'); bolt(s, 1, 4, 'bl', 4.5); }
  p.box([1.6, 12.6, 3.6], [14.4, 14, 8.2], 'bl', 4, { paint: top }).box([1.6, 5, 3.6], [3, 12.6, 8.2], 'bl', 3, { paint: jamb, skip: ['up', 'down'] }).box([13, 5, 3.6], [14.4, 12.6, 8.2], 'bl', 3, { paint: jamb, skip: ['up', 'down'] });
  p.box([1.6, 3.8, 2.6], [14.4, 5, 8.2], 'st', 4, { paint: on({ up: (s) => { s.shr(3, 2, 3, 1, 1).shr(7, 3, 4, 1, 1).px(4, 3, 'gm:2').px(9, 2, 'gm:2').px(5, 1, 'gm:2.5'); }, north: (s) => { s.px(4, 0, 'st:6').px(5, 0, 'st:6').px(9, 0, 'st:2.5'); } }) }); // ash on the hearth
  for (const x of [4.6, 7.5, 10.4]) p.box([x, 5, 5.4], [x + 1, 7.4, 6.4], 'st', 2.5, { paint: on({ north: (s) => s.px(0, 0, 'st:4.5').px(0, 1, 'st:2') }) });
  // the door on its hinges: ribbed cast iron, soot inside, a cool steel latch
  p.box([13.4, 5, 0], [14.6, 12.8, 3.4], 'gm', 3, { paint: (s, d) => { if (d === 'west' || d === 'east') { s.rect(0, 2, s.w, 1, 'gm:1.5').rect(0, 3, s.w, 1, 'gm:4.5').rect(0, 5, s.w, 1, 'gm:1.5').rect(0, 6, s.w, 1, 'gm:4.5'); if (d === 'west') s.shr(0, 0, s.w, s.h, -1); } if (d === 'north') { bolt(s, 0, 1, 'gm', 5.5); bolt(s, 0, 5, 'gm', 5.5); } } });
  for (const y of [6, 10.4]) p.box([13.2, y, 2.6], [15, y + 1.4, 4.4], 'st', 5);
  p.box([12.4, 8, 0.3], [13.4, 9.6, 1], 'st', 4.5).box([11.8, 8, 0.3], [12.4, 8.8, 1], 'st', 5);
  p.box([2.6, 2, 3.4], [13.4, 3.8, 8.2], 'gm', 2, { paint: on({ north: (s) => { for (const x of [1, 3, 7, 9]) s.px(x, 1, 'dk:0').px(x, 0, 'gm:3.5'); } }) }).box([6, 2.4, 2.4], [10, 3.4, 3.4], 'st', 4); // ash drawer, air holes
}
// ------------------------------------------------------------------------------------------------ controller
function desk(p, opt, m) {
  const rot = { origin: [8, 3, 3], axis: 'x', angle: 22.5 }, side = on({ east: FLANK, west: FLANK, north: (s) => { bolt(s, 0, 2, 'gm', 5.5); bolt(s, 0, 8, 'gm', 5.5); } });
  p.box([1, 1.4, 2.4], [15, 4, 8.8], 'st', 3, { paint: on({ north: (s) => { for (const x of [4, 6, 8, 10]) s.px(x, 1, 'st:0').sh(x, 2, 1); } }) }).box([0, 0, 1.6], [16, 1.4, 9], 'gm', 3, { paint: on({ up: (s) => s.shr(4, 0, 6, 1, 1) }) }).box([0, 1.4, 3], [1, 14, 9], 'gm', 3, { paint: side }).box([15, 1.4, 3], [16, 14, 9], 'gm', 3, { paint: side }).box([0, 14, 5], [16, 16, 9], 'gm', 4, { paint: on({ north: (s) => { bolts(s, [[1, 0], [14, 0]], 'gm', 5.5); chip2(s, 9, 0); } }) }).box([1, 4, 8.2], [15, 13, 9], 'st', 2);
  p.box([1.4, 3, 3], [14.6, 13.6, 5.4], 'gm', 3, { rot, paint: on({ north: (s) => s.rect(0, 0, s.w, s.h, 'gm:2') }) });
  const brass = on({ north: (s) => { const v = s.h > s.w; if (v) { s.px(0, 2, 'br:5').px(0, 3, 'br:5.5').px(0, 7, 'br:2'); } else { bolts(s, [[1, 0], [s.w - 2, 0]], 'br', 6); s.px(5, 0, 'br:6').px(6, 0, 'br:5.5'); } }, up: (s) => { s.px(4, 0, 'br:6').px(5, 0, 'br:6').shr(8, 1, 4, 1, -0.5); } });
  p.box([1, 12.8, 2.2], [15, 14.2, 5.6], 'br', 4, { rot, paint: brass }).box([1, 2.4, 2.2], [15, 3.6, 5.6], 'br', 3, { rot, paint: brass }).box([1, 3.6, 2.2], [2.2, 12.8, 5.6], 'br', 3, { rot, paint: brass, skip: ['up', 'down'] }).box([13.8, 3.6, 2.2], [15, 12.8, 5.6], 'br', 3, { rot, paint: brass, skip: ['up', 'down'] });
  p.box([5.7, 5, 2.5], [13.7, 12.8, 3], 'iv', 4, { rot, paint: on({ north: (s) => { s.rect(0, 0, 8, 8, 'iv:4').rect(0, 0, 8, 1, 'iv:2').rect(0, 0, 1, 8, 'iv:2.5').rect(1, 7, 7, 1, 'iv:3.5').px(7, 7, 'iv:2').px(7, 1, 'st:5').px(7, 6, 'iv:3'); picto(s, 1, 1, m); } }) });
  // gauge over the lever: brass bezel, white dial, three rests for the needle
  p.box([2.4, 9.6, 1.9], [5.4, 12.6, 3], 'br', 4, { rot, paint: on({ north: (s) => { s.rect(0, 0, 3, 3, 'br:4').px(0, 0, 'br:6').px(2, 2, 'br:2').px(1, 1, 'iv:5').px(1, 0, 'iv:5').px(0, 1, 'iv:4.5').px(2, 1, 'iv:4.5').px(1, 2, 'dk:1'); const n = opt.needle ?? -1; s.px(1 + n, n ? 1 : 0, 'rd:3').px(1, 1, 'rd:2'); } }) });
  p.box([2.8, 5, 2.6], [5, 9.4, 3], 'dk', 1, { rot, paint: on({ north: (s) => s.rect(1, 0, 1, 1, 'dk:0').rect(0, 0, 1, 4, 'gm:4') }) }).box([3.4, 6.2, 0.8], [4.4, 7.2, 3], 'st', 5, { rot }).box([2.9, 5.7, 0], [4.9, 7.7, 1.4], 'rd', 3, { rot, paint: on({ north: (s) => s.px(0, 0, 'rd:5.5').px(1, 0, 'rd:4').px(0, 1, 'rd:3.5').px(1, 1, 'rd:2') }) });
  for (const [x, r] of [[7, 'br'], [10, 'br'], [12.6, 'rd']]) p.box([x - 0.7, 3.8, 2.2], [x + 0.7, 5, 3], r, 4, { rot });
}
export const NAMES = ['item_in', 'item_out', 'fluid_in', 'fluid_out', 'energy_in', 'kinetic_in', 'firebox', 'smelter_controller', 'assembler_controller'];
const MAKE = { item_in: [hopper], item_out: [slide], fluid_in: [pipeIn], fluid_out: [tap], energy_in: [terminal], kinetic_in: [cog], firebox: [firedoor], smelter_controller: [desk, 'smelter'], assembler_controller: [desk, 'assembler'] };
export function build(pack, opt = {}) {
  const out = { casing: pack.connected('casing', casing) };
  for (const n of NAMES) { const [f, m] = MAKE[n], deep = f !== desk && f !== firedoor, p = mount(deep ? 6 : 9, deep && f !== hopper); f(p, opt, m); out[n] = writePart(pack, n, p); }
  out.kinetic_in_static = writePart(pack, 'kinetic_in_static', (() => { const p = mount(6, true); cog(p, { noGear: true }); return p; })());
  out.kinetic_in_gear = writePart(pack, 'kinetic_in_gear', gear(new Part()));
  return out;
}
