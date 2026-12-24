// Shared kit of concept 5 (the rocket): livery materials, round bodies, and a packer that shares identical faces.
import * as P from '../../tools/pix/pix.mjs';
import { hex, png } from '../../tools/da/kit.mjs';
import { X as L, hsh, range } from './lib.mjs';

const { addRamp, RAMPS } = P;
addRamp('foil', ['#5a3410', '#8f5a1c', '#c98a2e', '#e9b75a', '#ffe7a6']);
// hul, bnd and acc are the three livery ramps: nothing but the rocket uses them, so a team can swap their exact colours.
addRamp('hul', ['#656c7a', '#a3a8ac', '#cdcdc6', '#e2dfd3', '#f6f3e6']);
addRamp('bnd', ['#6a2a18', '#a84717', '#d76c1e', '#ee9440', '#f9c377']);
addRamp('acc', ['#123441', '#1a5f62', '#258a80', '#4db39b', '#a4dfc0']);
addRamp('tnk', ['#4a535f', '#717c84', '#8f9998', '#b3b6aa', '#d9d6c6']);
addRamp('ice', ['#2f9fc4', '#7fcbe2', '#b4e2ef', '#d3f0f8', '#f6fdff']);
addRamp('sut', ['#2e2a28', '#4a4440', '#655e58', '#7f7871', '#99928b']);
addRamp('heat', ['#1d1a1d', '#3a3136', '#5b4a47', '#8a6a52', '#c79a68']);
addRamp('blu', ['#14161f', '#232a3e', '#374260', '#566389', '#8593b4']);
addRamp('oxy', ['#0a2c30', '#0f4f52', '#177a78', '#2ba597', '#7edccb']);
addRamp('lampO', ['#b4470d', '#ee7d1c', '#ffb347', '#ffe0a0', '#fffaf0']);
addRamp('lampT', ['#0c6d68', '#19a89b', '#4fe0cb', '#b2fff0', '#f4fffd']);
addRamp('lampR', ['#6a0d08', '#b01c10', '#f03a22', '#ff8468', '#ffe0d6']);
export const LIVERY = { hull: RAMPS.hul, band: RAMPS.bnd, accent: RAMPS.acc };

const cl = (k) => Math.max(0, Math.min(4, k));
const rgb = (r, k) => hex(RAMPS[r][cl(k)]);
// fn(x, y, c) returns [ramp, shade], [ramp, shade, alpha] or null for a see-through texel
const ROCKET = ['.....#.....', '....###....', '...#####...', '...#ooo#...', '...#ooo#...', '...#####...', '...#####...', '..#######..', '.#########.', '.##.###.##.', '....***....', '...**+**...', '....*+*....', '.....*.....'];
const ICON = [
  ['............', '...SSSSSS...', '..Ssssssd...', '..sssssdd...', '............', 'SSSSS.SSSSS.', 'Ssssd.Ssssd.', 'ssssd.ssssd.', '............', '............'],
  ['............', '.OOOOOOOOOO.', '.OowwwwwwO..', '.OwowwwwwO..', '.OwwowwwwO..', '.OwwwowwwO..', '.OwwwwowwO..', '.OwwwwwowO..', '.OOOOOOOOOO.', '............'],
  ['....TTTT....', '..TTttttTT..', '..tTTTTTTt..', '..tttttttt..', '..wwwwwwww..', '..wwwwwwww..', '..tttttttt..', '..tttttttt..', '...tttttt...', '............'],
  ['............', '.gCCCCCCCCg.', '.gcCcCcCcCg.', '.gcCcCcCcCg.', '.gcCcCcCcCg.', '.gcCcCcCcCg.', '.gcCcCcCcCg.', '.gcCcCcCcCg.', '.gccccccccg.', '............']];
// what each installation asks for: turning force, fuel, power
const PICT = {
  winch: ['....OOOO....', '.OO.OOOO.OO.', '.OOOOOOOOOO.', '..OOO..OOO..', 'OOOO....OOOO', 'OOOO....OOOO', '..OOO..OOO..', '.OOOOOOOOOO.', '.OO.OOOO.OO.', '....OOOO....'],
  fuel: ['.....TT.....', '.....TT.....', '....TTTT....', '...TTTTTT...', '...TTTTTT...', '..TTTTTTTT..', '..TwTTTTTT..', '..TwwTTTTT..', '...TwwTTT...', '....TTTT....'],
  power: ['......wwww..', '.....wwww...', '....wwww....', '...wwww.....', '..wwwwwwww..', '..wwwwwwww..', '.....wwww...', '....wwww....', '...www......', '..ww........'] };
const tx = (fn) => ({ paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const r = fn(x, y, c); if (!r) c.put(x, y, [0, 0, 0], 0); else c.put(x, y, rgb(r[0], r[1]), r[2] ?? 255); } } });
const side = (c) => c.face !== 'up' && c.face !== 'down';
const wy = (c, y) => Math.round(c.y1 - y);
const rim = (c, x, y) => (x === 0 || y === 0 ? 1 : x === c.w - 1 || y === c.h - 1 ? -1 : 0);

// skin of the rocket: 32 px plates in staggered halves, a lit lip under each joint, rivets, drips and a few hatches
const skin = (ramp, o = {}) => tx((x, y, c) => {
  if (!side(c)) return [ramp, 1 + (rim(c, x, y) > 0 ? 1 : 0)];
  const P = o.course || 32, h = wy(c, y), row = Math.floor(h / P), r = ((h % P) + P) % P, half = c.w > 14 ? (row % 2 ? Math.floor(c.w * 0.5) : -9) : -9;
  const tone = hsh(row, x > half ? 1 : 0, c.seed) < 0.24 ? -1 : hsh(row, 7, c.seed) > 0.86 ? 1 : 0;
  if (r === 0) return [ramp, 0]; if (r === P - 1) return [ramp, 4]; if (x === half) return [ramp, 1];
  if ((r === 3 || r === P - 4) && x % 4 === 1) return [ramp, 1];
  if (x === c.w - 1) return [ramp, 1]; if (x === 0) return [ramp, 4];
  const hat = hsh(row, 21, c.seed) < 0.3 && c.w > 16 && P > 20;
  if (hat) { const u = x - (row % 2 ? 2 : Math.floor(c.w / 2) + 1), v = P - 9 - r; if (u >= 0 && u < 8 && v >= 0 && v < 11) { if (u === 0 || v === 0 || u === 7 || v === 10) return [ramp, 1]; if (v === 5 && u > 1 && u < 5) return ['bnd', 2]; return [ramp, 3]; } }
  if (r > P - 13 && hsh(x, row, c.seed + 3) < 0.16 && hsh(x, r, c.seed) < 0.75) return [ramp, 1];
  return [ramp, 2 + tone + (hsh(x >> 2, y >> 1, c.seed + 5) < 0.09 ? 1 : 0)];
});
const tiles = tx((x, y, c) => {
  const h = side(c) ? wy(c, y) : y, r = Math.floor(h / 7), v = ((h % 7) + 7) % 7, xx = x + (r % 2) * 4, i = xx >> 3, u = xx % 8, q = hsh(i, r, c.seed);
  if (v === 0 || u === 7) return ['blu', 0]; const k = q < 0.16 ? 1 : q > 0.9 ? 3 : 2;
  return ['blu', cl((v === 6 ? k + 1 : k) - 1)];
});
const band = (ramp, o = {}) => tx((x, y, c) => {
  const e = rim(c, x, y); if (e) return [ramp, e > 0 ? 4 : 0];
  if (!side(c)) return [ramp, 2 + (hsh(x >> 1, y >> 1, c.seed) < 0.15 ? -1 : 0)];
  if (c.h >= 9 && o.chev && ((x + y) % 12) < 4 && y > 2 && y < c.h - 3) return [ramp, 1];
  if (x % 6 === 2 && y === 2) return [ramp, 0]; if (x % 6 === 2 && y === 1) return [ramp, 4];
  return [ramp, y > c.h * 0.7 ? 1 : hsh(x >> 1, y >> 1, c.seed) < 0.12 ? 3 : 2];
});
const HOLE = null;
export const X = {
  ...L,
  hull: skin('hul'), tank: skin('tnk'), hullFine: skin('hul', { course: 14 }), tiles,
  band: band('bnd', { chev: true }), bandS: band('bnd'), accent: band('acc', { chev: true }), accentS: band('acc'), oxy: band('oxy'),
  // engine bell: cooling tubes, blued then browned by the heat towards the mouth
  bellHot: tx((x, y, c) => { if (!side(c)) return ['heat', 0]; const h = c.y1 - y, k = x % 3 === 0 ? 3 : x % 3 === 1 ? 2 : 1; return y === c.h - 1 ? ['heat', 4] : y === 0 ? ['heat', 0] : [((h * 7) | 0) % 40 < 14 ? 'blu' : 'heat', k]; }),
  // open grille of a grid fin, seen through
  grid: tx((x, y, c) => (Math.min(c.w, c.h) < 6 ? ['stl', x % 5 === 0 || y % 5 === 0 ? 4 : 2] : x < 2 || y < 2 || x > c.w - 3 || y > c.h - 3 ? ['stl', x === 0 || y === 0 ? 4 : 2] : (x + y) % 6 === 0 || (x - y + 600) % 6 === 0 ? ['stl', 3] : HOLE)),
  rail: tx((x, y, c) => (!side(c) ? HOLE : y < 2 ? ['sig', y ? 2 : 4] : x % 14 < 2 ? ['sig', x % 14 ? 1 : 3] : y === (c.h >> 1) ? ['stl', 3] : y > c.h - 3 ? ['gph', 3] : HOLE)),
  grate: tx((x, y, c) => (side(c) ? ['gph', y ? 1 : 4] : x % 4 === 0 || y % 4 === 0 ? ['gph', x % 4 === 0 ? 3 : 2] : ['gph', 0])),
  web: tx((x, y, c) => { const S = Math.min(c.w, c.h), l = c.w > c.h ? x : y, a = c.w > c.h ? y : x, p = l % (2 * S), t = p < S ? p : 2 * S - p; return Math.abs(a - t) < 1.6 ? ['wht', Math.abs(a - t) < 0.7 ? 3 : 1] : l % (2 * S) < 2 ? ['wht', 2] : HOLE; }),
  pipeO: tx((x, y, c) => { const v = c.h > c.w ? x : y, l = c.h > c.w ? y : x, n = Math.min(c.w, c.h); return l % 28 < 3 ? ['gph', l % 28 === 0 ? 4 : 2] : ['cop', cl(3 - Math.floor((v * 3) / n) + (v === 0 ? 1 : 0))]; }),
  pipeT: tx((x, y, c) => { const v = c.h > c.w ? x : y, l = c.h > c.w ? y : x, n = Math.min(c.w, c.h); return l % 28 < 3 ? ['gph', l % 28 === 0 ? 4 : 2] : ['oxy', cl(3 - Math.floor((v * 3) / n) + (v === 0 ? 1 : 0))]; }),
  // trench floor: scorched firebrick between steel ribs
  scorch: tx((x, y, c) => { const r = y >> 3, xx = x + (r % 2) * 6; if (x % 44 < 3) return ['stl', x % 44 === 0 ? 3 : 1]; return y % 8 === 7 || xx % 12 === 11 ? ['gph', 0] : hsh(xx >> 2, r, c.seed) < 0.2 ? ['heat', 2] : ['heat', hsh(x >> 1, y >> 1, c.seed) < 0.3 ? 0 : 1]; }),
  // blast wall: ribbed armour plate, bolts, soot rising from the bottom
  armour: tx((x, y, c) => { const p = 44, u = x % p; if (!side(c)) return ['gph', 2]; if (u < 2) return ['gph', u ? 0 : 4]; if (y === 0) return ['gph', 4]; if (y === c.h - 1) return ['gph', 0]; const m = Math.floor(c.h / 2); if (y === m) return ['gph', 0]; if (y === m + 1) return ['gph', 4]; if ((u === 5 || u === p - 4) && (y % 9 === 4)) return ['wht', 1]; if (u > 14 && u < 32 && y > m + 5 && y < c.h - 6) return ['gph', (y - m) % 4 === 0 ? 4 : (y - m) % 4 === 1 ? 0 : 1]; return ['gph', hsh(x >> 1, y >> 1, c.seed) < 0.14 ? 3 : 2]; }),
  crate: tx((x, y, c) => { const e = Math.min(x, y, c.w - 1 - x, c.h - 1 - y); if (e < 2) return ['sig', e ? 1 : 3]; if (Math.abs(x - y) < 2 && c.face !== 'up') return ['sig', 3]; return e === 2 ? ['sig', 0] : ['wht', hsh(x >> 1, y >> 1, c.seed) < 0.2 ? 1 : 2]; }),
  crateB: tx((x, y, c) => { const e = Math.min(x, y, c.w - 1 - x, c.h - 1 - y); if (e < 2) return ['gph', e ? 2 : 4]; if (y > 5 && y < 9) return ['oxy', 3]; return e === 2 ? ['gph', 0] : ['wht', hsh(x >> 1, y >> 1, c.seed) < 0.2 ? 2 : 3]; }),
  hold: tx((x, y, c) => (y % 12 === 0 ? ['gph', 4] : x % 9 === 0 ? ['gph', 3] : ['gph', 1])),
  // catwalk: pale steel slats, so a deck reads from above at night
  slat: tx((x, y, c) => (side(c) ? ['stl', y ? 1 : 4] : y % 5 === 0 ? ['stl', 0] : x % 22 === 0 ? ['stl', 1] : ['stl', y % 5 === 1 ? 3 : 2])),
  // lit sign of the launch post: a rocket on its flame, no word, so no language
  signGo: tx((x, y, c) => { if (c.face !== 'south') return ['gph', 1]; if (rim(c, x, y)) return ['lampT', 1]; const u = x - Math.floor((c.w - ROCKET[0].length) / 2), v = y - Math.floor((c.h - ROCKET.length) / 2), k = ROCKET[v]?.[u]; return k === '#' ? ['lampT', 4] : k === 'o' ? ['lampT', 0] : k === '*' ? ['lampO', 2] : k === '+' ? ['lampO', 3] : ['gph', 0]; }),
  lampW: tx((x, y, c) => ['lampO', x % 5 === 0 || y % 5 === 0 ? 3 : 4]), lampO: tx((x, y, c) => ['lampO', rim(c, x, y) ? 1 : 2]), lampT: tx((x, y, c) => ['lampT', rim(c, x, y) ? 1 : 3]), lampR: tx((x, y, c) => ['lampR', rim(c, x, y) ? 1 : 2]),
  cockpit: tx((x, y, c) => (x === 0 || x === c.w - 1 || y === 0 || y === c.h - 1 ? ['gph', 2] : y === c.h - 2 || x === 1 || x === c.w - 2 ? ['gph', 0] : (x + y * 2) % 19 < 4 ? ['lampT', 3] : y > c.h * 0.62 ? ['lampO', 2] : ['gls', y < c.h * 0.35 ? 3 : 2])),
  // frost shell: solid, with icicles of clear ice along its top edge, which rides the filling level
  frostSkin: tx((x, y, c) => { if (!side(c)) return HOLE; const e = 3 + hsh(x >> 1, 3, c.seed) * 13 + hsh(x, 4, c.seed) * 4; if (y < e) return HOLE; if (y < e + 3) return ['ice', 0]; if (y < e + 6) return ['ice', 1]; const r = hsh(x >> 1, y >> 3, c.seed); return ['ice', r < 0.18 ? 2 : r > 0.8 || y % 32 === 31 ? 4 : 3]; }),
  // soot climbs in tongues; its edge only is broken
  sootLow: tx((x, y, c) => { if (!side(c)) return HOLE; const h = c.h - y, t = c.h * (0.25 + 0.45 * hsh(x >> 2, 1, c.seed) + 0.25 * hsh(x, 2, c.seed)); if (h > t || (h > t * 0.7 && hsh(x, y >> 2, c.seed) < 0.5)) return HOLE; return ['sut', cl(Math.round((h / t) * 3.4 + hsh(x >> 1, y >> 3, c.seed) - 0.6))]; }),
  sootHigh: tx((x, y, c) => { if (!side(c)) return HOLE; const w = hsh(x >> 2, 1, c.seed) + hsh(x, 2, c.seed) * 0.4; if (w < 0.72) return HOLE; const t = c.h * (0.35 + 0.6 * hsh(x >> 1, 3, c.seed)); return y > t || (y > t * 0.7 && hsh(x, y >> 2, c.seed) < 0.5) ? HOLE : ['sut', cl(2 + Math.round((y / t) * 2))]; }),
  glassO: tx((x, y, c) => (rim(c, x, y) ? ['gph', 1] : (x + y) % 7 < 2 ? ['cop', 1] : ['cop', 0])),
  // ribs that stand out of the tanks, lit on one edge, bolted
  rib: tx((x, y, c) => (!side(c) ? ['hul', 3] : x === 0 ? ['hul', 4] : x === c.w - 1 ? ['hul', 0] : wy(c, y) % 16 === 5 ? ['hul', 0] : ['hul', wy(c, y) % 32 === 0 ? 1 : 2])),
  // engine skirt: a tiled wall with an arched opening in every side, the pipes show behind
  arch: tx((x, y, c) => { if (!side(c)) return ['blu', 1]; const m = 4, u = Math.min(x, c.w - 1 - x), top = 6 + Math.max(0, m + 3 - u); if (u >= m && y >= top) return HOLE; if (u >= m - 1 && y >= top - 1) return ['stl', 3]; return ['blu', (x + (y >> 2) * 3) % 6 === 0 || y % 5 === 0 ? 0 : 2]; }),
  // inside of the engine bay: copper and steel pipes, clamps
  plumb: tx((x, y, c) => { if (!side(c)) return ['gph', 0]; const q = Math.floor(x / 5), v = x % 5, r = ['cop', 'stl', 'cop', 'oxy'][(q + c.seed) % 4]; if (y % 12 < 2) return ['gph', y % 12 ? 2 : 4]; return v === 4 ? ['gph', 0] : [r, 3 - v]; }),
  // crinkled gold foil round what must not freeze
  foil: tx((x, y, c) => { const k = hsh(x >> 2, y >> 2, c.seed), d = (x + y * 2 + Math.floor(k * 5)) % 7; return ['foil', cl((k < 0.3 ? 1 : k > 0.75 ? 3 : 2) + (d === 0 ? 1 : d === 4 ? -1 : 0))]; }),
  // open lattice of the interstages
  lattice: tx((x, y, c) => { if (!side(c)) return HOLE; if (y < 3 || y > c.h - 4) return ['stl', y === 0 || y === c.h - 3 ? 4 : 2]; if (x < 2 || x > c.w - 3) return ['stl', x === 0 ? 4 : 1]; const S = c.w - 4, p = (y - 3) % (2 * S), t = p < S ? p : 2 * S - p; return Math.abs(x - 2 - t) < 1.6 ? ['stl', x - 2 - t < 0 ? 4 : 2] : HOLE; }),
  // deliveries: bars, drums, coils
  bars: tx((x, y, c) => { const o = side(c), v = o ? y % 6 : x % 6, w = o ? x + ((y / 6) | 0) * 5 : y; if (v === 5) return ['stl', 0]; return w % 17 === 16 ? ['stl', 1] : ['stl', v === 0 ? 4 : v === 4 ? 2 : 3]; }),
  drum: tx((x, y, c) => (!side(c) ? ['oxy', (x + y) % 9 === 0 ? 1 : 3] : y % 6 === 0 ? ['oxy', 4] : y % 6 === 1 ? ['oxy', 0] : y > 6 && y < 12 ? ['wht', 3] : ['oxy', 2])),
  coil: tx((x, y, c) => { const e = c.face === 'east' || c.face === 'west'; if (e) { const u = Math.abs(x - c.w / 2 + 0.5), v = Math.abs(y - c.h / 2 + 0.5), m = Math.max(u, v); return m < 3 ? ['gph', 0] : m < 4 ? ['stl', 3] : ['cop', (m | 0) % 2 ? 1 : 3]; } return ['cop', x % 3 === 0 ? 4 : x % 3 === 1 ? 2 : 1]; }),
  // hut the deliveries come out of: three dark mouths behind the curtains
  hut: tx((x, y, c) => { if (rim(c, x, y)) return ['wht', rim(c, x, y) > 0 ? 4 : 1]; if (c.face === 'south') { const q = (x - 3) % 19; if (y > 4 && x > 2 && x < c.w - 3 && q >= 0 && q < 18) return ['gph', 0]; return ['wht', 2]; } if (!side(c)) return ['wht', y % 8 === 0 ? 1 : 3]; return ['wht', x % 16 === 0 ? 1 : hsh(x >> 1, y >> 1, c.seed) < 0.1 ? 2 : 3]; }),
  curtain: tx((x, y, c) => (side(c) ? (x % 4 === 3 ? HOLE : ['gph', y < 2 ? 4 : x % 4 === 0 ? 3 : y > c.h - 4 ? 1 : 2]) : ['gph', 2])),
  pallet: tx((x, y, c) => (side(c) ? (y === 0 ? ['sig', 4] : ['sig', x % 20 < 3 ? 1 : 2]) : (() => { const u = (x - 1 + 19) % 19, v = Math.abs(y - c.h / 2 + 0.5); return v < 9 && u > 0 && u < 18 && (u === 1 || u === 17 || v > 7.4) && (u < 6 || u > 12) ? ['sig', 3] : x % 19 === 0 ? ['gph', 0] : y % 5 === 0 ? ['stl', 1] : ['stl', 2]; })())),
  // lit board over a stand: a picture of what it wants, four times life size
  board: tx((x, y, c) => { if (c.face !== 'south') return ['gph', 1]; if (rim(c, x, y)) return ['lampT', 1]; const k = +c.name.slice(-1), u = Math.floor((x - (c.w - 24) / 2) / 2), v = Math.floor((y - (c.h - 20) / 2) / 2), p = ICON[k][v]?.[u]; return !p || p === '.' ? ['gph', 0] : { s: ['stl', 3], S: ['stl', 4], d: ['stl', 1], o: ['sig', 2], O: ['sig', 4], w: ['wht', 3], t: ['oxy', 2], T: ['oxy', 4], c: ['cop', 2], C: ['cop', 4], g: ['gph', 3] }[p]; }),
  pict: tx((x, y, c) => { if (c.face !== 'south') return ['gph', 1]; if (rim(c, x, y)) return ['lampT', 1]; const u = Math.floor((x - (c.w - 24) / 2) / 2), v = Math.floor((y - (c.h - 20) / 2) / 2), p = PICT[c.name.split('_').pop()][v]?.[u]; return !p || p === '.' ? ['gph', 0] : { O: ['sig', 3], T: ['oxy', 3], w: ['lampO', 3] }[p]; }),
  // painted on the ground in front of the port: put it in here
  arrow: tx((x, y, c) => { if (side(c)) return ['gph', 2]; const u = Math.abs(x - c.w / 2 + 0.5), v = y; return (v < 7 && u <= v + 0.5) || (v >= 7 && v < 13 && u < 2.6) ? ['sig', 4] : ['gph', (x + y) % 5 === 0 ? 2 : 1]; }),
  dim: tx((x, y, c) => (rim(c, x, y) ? ['stl', 2] : ['lampT', 0])),
  door: { paint(c) { (c.face === 'north' ? X.hold : X.hull).paint(c); } },
  blank: tx(() => ['hul', 3]), mark: tx((x, y, c) => ['bnd', rim(c, x, y) < 0 ? 1 : 2]), badge: tx((x, y, c) => (rim(c, x, y) ? ['gph', 1] : ['acc', x + y < c.w ? 4 : 2])),
};

// ------------------------------------------------------------------ round bodies
// Upright n-gon: one thin box per pair of sides, front sides in `m`, back half (the belly, -z) in `back` when given.
export function cyl(b, n, [x, z], y0, y1, r, m, o = {}) {
  const S = o.sides || 12, w = r * Math.tan(Math.PI / S), cap = o.cap ?? 'both';
  for (const i of range(S / 2)) {
    const a = (i * 360) / S, e = i * 0.012, mm = !o.back ? m : { paint(c) { const d = c.face === 'south' ? a : c.face === 'north' ? a - 180 : 0, t = Math.abs(d) > 180 ? 360 - Math.abs(d) : Math.abs(d); (t > 91 ? o.back : m).paint(c); } };
    b.box(`${n}#${i + 1}`, [x - w, y0 + e, z - r], [x + w, y1 - e, z + r], mm, { origin: [x, y0, z], rotation: a ? [0, a, 0] : undefined, hide: ['east', 'west', ...(cap === 'both' ? [] : cap === 'up' ? ['down'] : cap === 'down' ? ['up'] : ['up', 'down'])] });
  }
}
// Cone section from r0 at y0 to r1 at y1: leaning plates, so noses and skirts slope instead of stepping.
export function cone(b, n, [x, z], y0, y1, r0, r1, m, o = {}) {
  const S = o.sides || 12, th = Math.atan2(r0 - r1, y1 - y0), len = Math.hypot(r0 - r1, y1 - y0), w = Math.max(r0, r1) * Math.tan(Math.PI / S), d = r0 * Math.cos(th), s0 = -r0 * Math.sin(th), t = o.t || 3;
  for (const i of range(S)) { const a = (i * 360) / S, g = Math.abs(a > 180 ? a - 360 : a), e = (i % 2) * 0.03; b.box(`${n}#${i + 1}`, [x - w, y0 + s0, z + d - t - e], [x + w, y0 + s0 + len, z + d - e], o.back && g > 91 ? o.back : m, { origin: [x, y0, z], rotation: [(-th * 180) / Math.PI, a, 0], hide: ['north', ...(o.hide || [])] }); }
}
// a plate standing on the side of a round body at angle a (0 = front), from radius r out to r + t
export const onto = (b, n, [x, z], a, r, t, w, y0, y1, m, o = {}) => b.box(n, [x - w / 2, y0, z + r], [x + w / 2, y1, z + r + t], m, { origin: [x, y0, z], rotation: a ? [0, a, 0] : undefined, ...o });

// ------------------------------------------------------------------ packer
// Same painting as kit.build(), but the seed only has three variants per material and size, and equal faces share one place in the texture.
const FACES = { north: [0, 1], south: [0, 1], east: [2, 1], west: [2, 1], up: [0, 2], down: [0, 2] };
export function pack(model) {
  const isl = new Map(), slots = {};
  for (const el of model.elements) for (const [face, [i, j]] of Object.entries(FACES)) {
    if (el._hide.has(face)) { el.faces[face] = { uv: [0, 0, 0, 0], texture: null }; continue; }
    const w = Math.max(1, Math.round(el.to[i] - el.from[i])), h = Math.max(1, Math.round(el.to[j] - el.from[j])), px = new Uint8Array(w * h * 4), own = /^(decal_|ink_(letters|emblem|pennant))/.test(el.name);
    const put = (x, y, c, a = 255) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const o = (y * w + x) * 4; for (const k of [0, 1, 2]) px[o + k] = Math.max(0, Math.min(255, Math.round(c[k]))); px[o + 3] = a; };
    const ctx = { w, h, face, side: j === 1, y0: el.from[1], y1: el.to[1], name: el.name, seed: own || model.oneSeed ? 1 : model.seedOf(el.name) % 2, put, get: (x, y) => { const o = (y * w + x) * 4; return [px[o], px[o + 1], px[o + 2]]; }, glow() {}, text() {} };
    el._mat.paint(ctx); if (el._decal) el._decal(ctx);
    let any = false; for (let k = 3; k < px.length; k += 4) if (px[k]) { any = true; break; }
    if (!any) { el.faces[face] = { uv: [0, 0, 0, 0], texture: null }; continue; }
    const key = `${w}x${h}${own ? el.name.replace(/#.*/, '') + (j === 1 && face === 'south') : ''}:${Buffer.from(px).toString('base64')}`;
    if (!isl.has(key)) isl.set(key, { w, h, px, users: [] }); isl.get(key).users.push([el, face]);
    if (own && (face === 'south' || el.name === 'ink_pennantb')) slots[el.name.replace(/^decal_/, '').replace(/#.*/, '')] = isl.get(key);
  }
  const all = [...isl.values()].sort((p, q) => q.h - p.h || q.w - p.w), area = all.reduce((s, q) => s + (q.w + 2) * (q.h + 2), 0);
  // skyline packing: place each face at the lowest free spot
  const fit = (W) => { const sky = new Int32Array(W); let H = 0; for (const q of all) { const w = q.w + 2, h = q.h + 2; if (w > W) return Infinity; let best = Infinity, bx = 0; for (let x = 0; x + w <= W; x++) { let m = 0; for (let k = 0; k < w; k++) { if (sky[x + k] > m) m = sky[x + k]; if (m >= best) break; } if (m < best) { best = m; bx = x; } } q.x = bx + 1; q.y = best + 1; sky.fill(best + h, bx, bx + w); H = Math.max(H, best + h); } return H; };
  if (process.env.ISLANDS) { const n = {}; for (const q of all) { const k = q.users[0][0].name.replace(/[-#\d].*/, ''); (n[k] ||= [0, 0])[0]++; n[k][1] += (q.w + 2) * (q.h + 2); } console.log(Object.entries(n).sort((a, c) => c[1][1] - a[1][1]).slice(0, 16).map(([k, v]) => k + ' ' + v).join(' | ')); }
  let W = 512, H; for (;;) { H = fit(W); if (H <= W) break; if (H <= 2 * W && W >= 1024) break; W *= 2; }
  let TH = 64; while (TH < H) TH *= 2;
  const tex = new Uint8Array(W * TH * 4);
  for (const q of all) { for (let y = -1; y <= q.h; y++) for (let x = -1; x <= q.w; x++) { const s = (Math.max(0, Math.min(q.h - 1, y)) * q.w + Math.max(0, Math.min(q.w - 1, x))) * 4, o = ((q.y + y) * W + q.x + x) * 4; for (let k = 0; k < 4; k++) tex[o + k] = q.px[s + k]; } for (const [el, face] of q.users) el.faces[face] = { uv: [q.x, q.y, q.x + q.w, q.y + q.h], texture: 0 }; }
  const data = png(W, TH, tex);
  model.meta.slots = Object.fromEntries(Object.entries(slots).map(([k, q]) => [k, [q.x, q.y, q.w, q.h]]));
  const bb = { meta: { format_version: '4.10', model_format: 'free', box_uv: false }, name: model.id, model_identifier: '', visible_box: [1, 1, 0], resolution: { width: W, height: TH }, elements: model.elements.map(({ _mat, _hide, _decal, ...r }) => r), outliner: model.root,
    textures: [{ path: '', name: `${model.id}.png`, folder: '', namespace: '', id: '0', width: W, height: TH, uv_width: W, uv_height: TH, particle: false, render_mode: 'default', render_sides: 'auto', visible: true, internal: true, saved: true, uuid: model.uuid('tex'), source: `data:image/png;base64,${data.toString('base64')}` }], animations: model.anims, arffornia: model.meta };
  return { bbmodel: bb, png: data, atlas: [W, TH], used: Math.round((100 * area) / (W * TH)), faces: all.length };
}
