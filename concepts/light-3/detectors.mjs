// Four detectors made of square or stepped masses, 7 blocks high. The two beams run along z and meet in the open at height C.
// Each grows in four stages (spec 037): 8 gold tracks, 9 teal crystals, 10 copper coils, 11 orange iron.
import { K, make, metal, plated, px, rivets, rnd, sheet } from './base.mjs';

export const C = 56, META = { footprint: [7, 7], height: 7 };
const pick = (list, r) => list[Math.floor(r * list.length)];
// crystals: blocks of 4 texels with a lit corner, each its own tone
const teal = px((x, y, c) => { const i = x & 3, j = y & 3, r = rnd(x >> 2, y >> 2, c.seed); if (i === 3 || j === 3) return '#143f47'; if (i === 0 && j === 0) return '#d2f6ef'; return r < 0.2 ? '#7fd8cf' : r < 0.6 ? '#3fa9a8' : '#2c8790'; });
// track chips: small gold plates with their wires
const gold = px((x, y, c) => { const i = x % 6, j = y % 5, r = rnd(Math.floor(x / 6), Math.floor(y / 5), c.seed); if (i === 5 || j === 4) return '#4b3010'; if (j === 0 && i < 4) return '#ffe9a6'; if (r < 0.3 && j === 2) return '#7a5317'; return pick(['#c48f2a', '#d9a63a', '#b27f22'], r); });
// a coil: strands of copper along the long side, tied every ten texels
const coil = px((x, y, c) => { const long = c.w >= c.h, u = long ? x : y, v = long ? y : x, V = (long ? c.h : c.w) - 1, r = rnd(Math.floor(u / 10), v >> 1, c.seed); if (u % 10 === 9) return v % 2 ? '#c9b798' : '#74685d'; if (u % 10 === 8) return '#54231d'; if (v === V) return '#54231d'; return v % 3 === 2 ? '#6d2e21' : v % 3 === 0 ? (r < 0.35 ? '#f4b482' : '#dc8453') : r < 0.3 ? '#a34e31' : '#b55a37'; });
const iron = (k = 0) => metal('or', 3.5 + k, sheet(13, k * 10)), frame = metal('gm', 3.6, sheet(11)), edge = metal('gm', 4.2, rivets(6)), pale = metal('iv', 4.4, rivets(6)), dark = metal('gm', 2.6, sheet(10));
const box = (b, n, [x, y, z], [w, h, d], m, o) => b.box(n, [x - w, C + y - h, z - d], [x + w, C + y + h, z + d], m, o); // centre and half sizes
// the collision: a white heart and short square tracks that fly out of it, in the colours of the layers
const TONES = { gold: ['#ffe07a', '#d9a02c'], teal: ['#8ff0e2', '#2fa79e'], violet: ['#c9a6ff', '#8a55d0'], white: ['#ffffff', '#e5d6ff'] };
function burst(b, z0, R, dirs) {
  const m = (t) => px((x, y, c) => (c.w > c.h ? x : y) % 4 < 2 ? TONES[t][0] : TONES[t][1]);
  box(b, 'heart', [0, 0, z0], [4, 4, 4], m('white')); box(b, 'heart2', [0, 0, z0], [5.4, 2.2, 2.2], m('violet')); box(b, 'heart3', [0, 0, z0], [2.2, 5.4, 2.21], m('violet')); box(b, 'heart4', [0, 0, z0], [2.21, 2.21, 5.4], m('violet'));
  dirs.forEach(([rx, rz, k, t], i) => b.box(`trace${i}`, [-1.3, C + 4, z0 - 1.3], [1.3, C + 4 + R * k, z0 + 1.3], m(t), { origin: [0, C, z0], rotation: [rx, 0, rz] }));
}
const STAR = [[0, 0, 1, 'gold'], [22, -38, 0.8, 'teal'], [-18, -66, 1, 'violet'], [12, -100, 0.7, 'gold'], [-25, 34, 0.75, 'teal'], [15, 72, 1, 'gold'], [-12, 118, 0.8, 'violet'], [20, 160, 0.7, 'teal'], [-20, 205, 0.85, 'gold']];
// the way in of a beam: a square flange and its violet cable
const mouth = (b, n, z, s, r = 6) => { box(b, `${n}#1`, [0, 0, z], [r, r, 1.6], metal('st', 4.2, rivets(5))); box(b, `${n}#2`, [0, 0, z + s * 2.4], [r - 2, r - 2, 1.2], metal('cu', 4.2)); };
const violet = px((x, y) => ((x + y) % 5 < 1 ? '#e2ccff' : (x + y) % 5 < 3 ? '#9a63e0' : '#5e2fa5'));

// A. the open block: four square shells one in the other, a corner cut out in steps down to the point

const open = (L) => (b) => {
  K.floor(b, 'floor', { variant: 'deck' });
  const shell = (n, r0, r1, Z, cut, m, o = {}) => { // six slabs: the upper right front is missing
    const put = (id, f, t) => t[2] > f[2] && b.box(`${n}#${id}`, [f[0], C + f[1], f[2]], [t[0], C + t[1], t[2]], typeof m === 'function' ? m(id) : m, o);
    put('t0', [-r1, r0, -Z], [0, r1, Z]); put('t1', [0, r0, -Z], [r1, r1, cut]); put('d', [-r1, -r1, -Z], [r1, -r0, Z]); put('l', [-r1, -r0, -Z], [-r0, r0, Z]); put('r0', [r0, -r0, -Z], [r1, 0, Z]); put('r1', [r0, 0, -Z], [r1, r0, cut]); };
  shell('track', 5, 13, 42, -6, gold); shell('trackrim', 12, 14, 42.6, -5.4, metal('br', 4, sheet(12))); 
  if (L > 8) shell('crystal', 14, 23, 37, -13, teal); if (L > 8) shell('crystalrim', 22.6, 24.4, 37.6, -12.4, metal('st', 3.8, sheet(12)));
  if (L > 9) { shell('coil', 24.4, 33, 32, -20, coil); shell('coilrim', 32.6, 34.4, 32.6, -19.4, metal('br', 3.5, sheet(12))); }
  if (L > 10) { shell('yoke', 34.4, 45, 26, -27, (i) => iron(i.charCodeAt(0) % 2 ? 0.2 : -0.2)); for (const z of [-22, 0, 22]) { const c = z < -25; for (const s of [-1, 1]) { box(b, `beltv${s}${z}`, [s * 46.4, s > 0 && !c && z > -27 ? -23 : 0, z], [1.4, s > 0 && !c ? 23 : 46, 2.4], edge); } box(b, `beltt${z}`, [-23, 46.4, z], [23, 1.4, 2.41], edge); }
    for (const x of [-40, 40]) for (const y of [-40, 40]) if (!(x > 0 && y > 0)) box(b, `corner${x}${y}`, [x * 1.02, y * 1.02, 0], [6.4, 6.4, 28], metal('gm', 4, sheet(12))); }
  const R = L > 10 ? 47 : L > 9 ? 34.4 : L > 8 ? 24.4 : 14; for (const z of [-18, 18]) for (const s of [-1, 1]) { b.box(`foot${s}${z}`, [s * R * 0.62 - 8, 3, z - 6], [s * R * 0.62 + 8, 7, z + 6], edge); if (C - R > 9) b.box(`leg${s}${z}`, [s * R * 0.62 - 5, 7, z - 4], [s * R * 0.62 + 5, C - R + 0.5, z + 4], frame); }
  mouth(b, 'in', 43.4, 1); mouth(b, 'back', -43.4, -1); burst(b, 6, 24, [[10, -20, 1, 'gold'], [28, -45, 1.1, 'teal'], [-12, -68, 1, 'violet'], [35, -10, 0.8, 'violet'], [30, -80, 0.8, 'gold'], [-16, -34, 0.7, 'teal']]);
};
// B. the two jaws: two stepped pyramids lying on a sledge, point to point. The grains meet in the gap
const jaws = (L) => (b) => {
  K.floor(b, 'floor', { variant: 'deck' });
  for (const x of [-26, 26]) b.box(`rail${x}`, [x - 3, 3, -54], [x + 3, 7, 54], metal('st', 4, rivets(9)));
  for (const s of [-1, 1]) {
    const slab = (n, r, z0, z1, m) => box(b, `${n}${s}`, [0, 0, (s * (z0 + z1)) / 2], [r, r, (z1 - z0) / 2], m), rim = (n, r, z, m) => { box(b, `${n}t${s}`, [0, r, s * z], [r + 1.4, 1.4, 1.6], m); box(b, `${n}b${s}`, [0, -r, s * z], [r + 1.4, 1.4, 1.6], m); for (const q of [-1, 1]) box(b, `${n}s${s}${q}`, [q * r, 0, s * z], [1.4, r - 1.4, 1.59], m); };
    slab('track', 11, 9, 17, gold); rim('trackrim', 11, 10.6, metal('br', 4.4)); slab('neck', 13, 17, 54, dark);
    if (L > 8) { slab('crystal', 21, 17, 25, teal); rim('crystalrim', 21, 18.6, metal('st', 4.4, rivets(5))); }
    if (L > 9) { slab('coilcore', 27, 25, 36, metal('gm', 3, sheet(9))); for (const [i, z] of [[0, 27.6], [1, 33.4]]) { for (const q of [-1, 1]) { box(b, `coilh${s}${q}${i}`, [0, q * 30, s * z], [33, 3.4, 2.2], coil); box(b, `coilv${s}${q}${i}`, [q * 30, 0, s * z], [3.4, 26.6, 2.2], coil); } } }
    if (L > 10) { slab('iron', 46, 36, 43, iron()); slab('iron2', 41, 43, 46, dark); slab('iron3', 46, 46, 53, iron(-0.4)); for (const x of [-1, 1]) for (const y of [-1, 1]) box(b, `tie${s}${x}${y}`, [x * 41, y * 41, s * 44.5], [5.6, 5.6, 9.6], metal('gm', 4.2, sheet(10))); for (const [q, r, d] of [[0, 34, 54], [1, 20, 55]]) box(b, `step${s}${q}`, [0, 0, s * (d - 1)], [r, r, 1], q ? metal('or', 3.9, sheet(10)) : dark); for (const x of [-1, 1]) for (const y of [-1, 1]) box(b, `rib${s}${x}${y}`, [x * 25, y * 25, s * 54], [3, 13, 1.6], edge); box(b, `seamh${s}`, [0, 0, s * 35.6], [44, 2, 0.8], edge); box(b, `seamv${s}`, [0, 0, s * 35.4], [2, 44, 0.8], edge); }
    else { b.box(`stand${s}`, [-14, 7, s * 40], [14, C - 8, s * 52], frame); }
    b.box(`cart${s}`, [-34, 6, s * 30], [34, 12, s * 53.4], edge); mouth(b, `m${s}`, s * 52.4, s, 7);
  }
  b.box('sledge', [-20, 3, -30], [20, 8, 30], frame); b.box('sledge2', [-34, 8, -24], [34, 15, 24], metal('gm', 4, sheet(11))); b.box('sledge3', [-27, 15, -15], [27, 22, 15], metal('or', 3.4, sheet(11))); b.box('sledge4', [-19, 22, -7.4], [19, 28, 7.4], metal('gm', 4, sheet(10))); burst(b, 0, 21, STAR);
};
// C. the staircase: the grains meet in a small cage in front, then every wall behind it is bigger than the last
const stairs = (L) => (b) => {
  K.floor(b, 'floor', { variant: 'deck' });
  const wall = (n, r, z, d, m, up = r) => { box(b, n, [0, (up - r) / 2 + 0, z], [r, (up + r) / 2, d], m); }, leg = (n, r, z, d) => { const top = C - r; if (top > 6) { b.box(`${n}leg`, [-r * 0.8, 3, z - d], [r * 0.8, top + 0.4, z + d], frame); b.box(`${n}sole`, [-r * 0.8 - 2, 3, z - d - 1.5], [r * 0.8 + 2, 6, z + d + 1.5], edge); } };
  // the cage: four posts and two lids, open on every side
  for (const x of [-1, 1]) { box(b, `cage${x}`, [x * 13, 0, 30.4], [2.2, 13, 2.2], metal('br', 4, rivets(5))); for (const y of [-1, 1]) box(b, `gusset${x}${y}`, [x * 13, y * 11, 35], [1.8, 2, 2.6], metal('br', 4)); } b.box('inleg', [-3, 3, 50.4], [3, C - 5, 53.4], frame); b.box('insole', [-6, 3, 50.1], [6, 9, 55], edge); for (const y of [-1, 1]) box(b, `lid${y}`, [0, y * 14.6, 41], [15.4, 1.8, 12.6], metal('gm', 4.2, sheet(11))); b.box('cageleg', [-9, 3, 33], [9, C - 16.4, 49], frame); b.box('cagesole', [-11, 3, 30], [11, 7, 52], edge);
  for (const [i, z] of [26, 21, 16].entries()) { wall(`track${i}`, 15 + i, z, 1.7, gold); for (const s of [-1, 1]) box(b, `trackrim${i}${s}`, [s * (15.6 + i), 0, z], [1.4, 16.4 + i, 2.2], metal('br', 4.2, rivets(5))); } leg('track', 14, 21, 6);
  if (L > 8) { wall('crystal', 24, 7.5, 5, teal); for (const s of [-1, 1]) { box(b, `crystalrim${s}`, [s * 24.8, 0, 7.5], [1.6, 26, 5.8], metal('st', 4.2, rivets(6))); box(b, `crystaltop${s}`, [0, s * 24.8, 7.5], [23.2, 1.6, 5.79], metal('st', 4.2, rivets(6))); } leg('crystal', 26, 7.5, 5); }
  if (L > 9) { wall('magnet', 27, -10, 7, metal('gm', 3, sheet(10))); for (const [i, z] of [-5.4, -14.6].entries()) for (const s of [-1, 1]) { box(b, `coilh${i}${s}`, [0, s * 31, z], [35, 4, 3.6], coil); box(b, `coilv${i}${s}`, [s * 31, 0, z], [4, 27, 3.6], coil); } leg('magnet', 35, -10, 7); }
  if (L > 10) { for (const [i, [r, z]] of [[42, -26], [45, -36], [48, -46]].entries()) { box(b, `iron${i}`, [0, (r - 48) / 2, z], [r, (r + 48) / 2 - 0.0, 3.6], iron(i * 0.2 - 0.2)); if (i < 2) box(b, `gap${i}`, [0, (r - 52) / 2, z - 5], [r - 5, (r + 42) / 2, 1.5], dark); } for (const s of [-1, 1]) { box(b, `buttress${s}`, [s * 47, -20, -36], [3, 30, 15], metal('gm', 4, sheet(10))); box(b, `buttresstop${s}`, [s * 47, 11.4, -36], [3.6, 1.6, 15.6], edge); } }
  mouth(b, 'in', 52.3, 1, 5); burst(b, 43, 9.4, STAR);
  const end = L > 10 ? -51 : L > 9 ? -19 : L > 8 ? 1 : 13; mouth(b, 'back', end, -1, 6);
};
// D. the nine cases: a wall seven blocks wide, a window in the middle, eight drawers round it, an iron frame
const cases = (L) => (b) => {
  K.floor(b, 'floor', { variant: 'deck' });
  const ring = (n, r0, r1, d, m) => { for (const s of [-1, 1]) { box(b, `${n}h${s}`, [0, (s * (r0 + r1)) / 2, 0], [r1, (r1 - r0) / 2, d], m); box(b, `${n}v${s}`, [(s * (r0 + r1)) / 2, 0, 0], [(r1 - r0) / 2, r0, d], m); } };
  ring('track', 13, 17, 21, gold); ring('trackrim', 12.4, 17.4, 18, metal('br', 3.8, sheet(11))); if (L > 8) for (const s of [-1, 1]) ring(`fill${s}`, 17, L > 9 ? 41 : 30, 7 + s * 0.5, dark);
  if (L < 11) b.box('stand', [-13, 3, -14], [13, C - (L > 8 ? 40 : 17), 14], frame); 
  if (L > 8) for (const [i, [x, y]] of [[0, 1], [1, 0], [0, -1], [-1, 0]].entries()) { box(b, `drawer${i}`, [x * 28.6, y * 28.6, 0], [11.6, 11.6, 13], metal('st', 3, sheet(9))); for (const p of [-1, 0, 1]) for (const q of [-1, 0, 1]) { const d = 14.6 + ((p + q + i + 4) % 2) * 1.6; box(b, `cry${i}${p}${q}`, [x * 28.6 + p * 7.4, y * 28.6 + q * 7.4, 0], [3.4, 3.4, d], teal); } }
  if (L > 9) for (const x of [-1, 1]) for (const y of [-1, 1]) { const X = x * 28.6, Y = y * 28.6; box(b, `core${x}${y}`, [X, Y, 0], [6, 6, 20], metal('st', 4, rivets(4))); box(b, `corecap${x}${y}`, [X, Y, 0], [3.4, 3.4, 21.6], metal('or', 4)); for (const s of [-1, 1]) { box(b, `ch${x}${y}${s}`, [X, Y + s * 9, 0], [11.7, 2.9, 17], coil); box(b, `cv${x}${y}${s}`, [X + s * 9, Y, 0], [2.7, 6.1, 17], coil); } }
  if (L > 10) { ring('iron', 41, 50, 15, iron()); for (const s of [-1, 1]) for (const q of [-1, 1]) { box(b, `corner${s}${q}`, [s * 44, q * 44, 0], [7.4, 7.4, 18], metal('gm', 4, sheet(10))); } for (const x of [-20, 20]) for (const s of [-1, 1]) { box(b, `clamp${x}${s}`, [x, s * 46, 0], [4, 5.6, 17], edge); box(b, `clamq${x}${s}`, [s * 46, x, 0], [5.6, 4, 17], edge); } for (const x of [-1, 1]) b.box(`foot${x}`, [x * 30, 3, -34], [x * 50, 9, 34], edge); for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(`stay${x}${z}`, [x * 37, 9, z * 15], [x * 47, 30, z * 25], frame); }
  for (const s of [-1, 1]) { mouth(b, `m${s}`, s * 46, s, 6); b.box(`gleg${s}`, [-5, 20, s * 46 - 3.4], [5, C - 6, s * 46 + 3.4], frame); b.box(`gsole${s}`, [-9, 3, s * 46 - 7], [9, 20, s * 46 + 7], metal('gm', 4, sheet(10))); for (const q of [-1, 1]) box(b, `cable${s}${q}`, [q * 4.4, 0, s * 46], [0.9, 6.6, 1.2], violet); }
  burst(b, 14, 13, STAR.map(([a, c, k, t], i) => [i % 2 ? 58 : 32, c, k * 1.5, t]));
};
export const DETECTORS = { a: open, b: jaws, c: stairs, d: cases };
for (const [k, f] of Object.entries(DETECTORS)) for (const L of [8, 9, 10, 11]) make(`detector_${k}${L}`, META, f(L));
