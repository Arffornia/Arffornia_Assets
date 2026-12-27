// Four boilers of 3 x 3 x 3 blocks for a tower the player builds. Every side drinks light in its middle, one block above
// the base (spec 037). Water enters at the foot (blue port), steam leaves at the top (orange port).
import { K, carve, heat, made, make, metal, plated, px, rivets, sheet, wheel } from './base.mjs';

const WATER = [0, 0], STEAM = [2, 2], META = { footprint: [3, 3], height: 3 };
const HOLES = [[[-24, 0, 16], [-8, 16, 24]], [[8, 32, 16], [24, 48, 24]]];
const cut = (b, n, f, t, mat) => carve(b, n, f.map((v, i) => Math.min(v, t[i])), t.map((v, i) => Math.max(v, f[i])), mat, HOLES);
const ports = (b) => { K.port(b, 'water', { kind: 'fluid_in', face: 'south', cell: WATER, depth: 8 }); K.port(b, 'steam', { kind: 'fluid_out', face: 'south', cell: STEAM }); };
const sq = (b, n, w, y0, y1, mat) => cut(b, n, [-w, y0, -w], [w, y1, w], mat);
// the same part on the four sides: [across, y, out]
const sides = (b, n, [x0, y0, z0], [x1, y1, z1], mat) => { cut(b, `${n}s`, [x0, y0, z0], [x1, y1, z1], mat); cut(b, `${n}n`, [-x1, y0, -z1], [-x0, y1, -z0], mat); cut(b, `${n}e`, [z0, y0, -x1], [z1, y1, -x0], mat); cut(b, `${n}w`, [-z1, y0, x0], [-z0, y1, x1], mat); };
const relief = (b, x, y, z) => { b.box('relief0', [x - 2, y, z - 2], [x + 2, y + 1.4, z + 2], metal('br', 4)); b.box('relief1', [x - 1.2, y + 1.4, z - 1.2], [x + 1.2, 47, z + 1.2], metal('cu', 4)); b.box('relief2', [x - 1.8, 47, z - 1.8], [x + 1.8, 48, z + 1.8], metal('br', 5)); };

// A. four ovens: thick white walls, a deep opening on each side, red tubes at the bottom, a drum of steam lying on top
make('boiler_a', META, (b) => {
  ports(b); sq(b, 'base', 23.9, 0, 5, metal('gm', 3.4, sheet(12))); sq(b, 'step', 22.6, 5, 9, metal('gm', 4, rivets(6)));
  b.box('tubes', [-15.5, 9, -15.5], [15.5, 38, 15.5], heat(24, 19, { tubes: true }));
  for (const x of [-1, 1]) for (const z of [-1, 1]) cut(b, `wall${x}${z}`, [x * 15, 9, z * 15], [x * 23, 36, z * 23], metal('iv', 4.4, sheet(10, x * 3 + z)));
  sides(b, 'sill', [-15, 9, 15.5], [15, 12, 22.4], metal('gm', 3.8, rivets(5))); sides(b, 'hood', [-15, 33, 15.5], [15, 36, 23.4], metal('or', 3.6, rivets(5))); for (const y of [15.4, 29.6]) sides(b, `tie${y}`, [-15, y - 0.9, 15.5], [15, y + 0.9, 17], metal('gm', 4.2, rivets(5)));
  sq(b, 'roof', 23.9, 36, 38.6, metal('gm', 3.8, sheet(12))); sq(b, 'roof2', 19, 38.6, 40, metal('gm', 4.4, rivets(6)));
  wheel(b, 'drum', 'x', [-1, 43.4, -4], 0, 4.5, 38, 8, metal('cu', 3.8)); for (const x of [-18, -7, 5, 16]) wheel(b, `band${x}`, 'x', [x, 43.4, -4], 0, 4.58, 2.4, 8, metal('gm', 4.2)); for (const x of [-14, 12]) b.box(`saddle${x}`, [x - 2, 40, -9], [x + 2, 43, 1], metal('gm', 4, rivets(3)));
  b.box('link', [12, 41, 0], [18, 46, 16], metal('cu', 4, plated(6))); relief(b, -10, 40, 12);
});
// B. the curtain of tubes: nothing in front of the heat. A narrow bundle of tubes between two heavy heads
make('boiler_b', META, (b) => {
  ports(b); sq(b, 'base', 23.9, 0, 8, metal('gm', 3.4, sheet(12))); sq(b, 'base2', 19, 8, 11, metal('or', 3.4, rivets(6))); sq(b, 'base3', 16.5, 11, 13.5, metal('gm', 4.2, rivets(5)));
  b.box('core', [-11.4, 13.5, -11.4], [11.4, 34.5, 11.4], heat(24, 9));
  for (let i = 0; i < 6; i++) sides(b, `tube${i}`, [-13.4 + i * 4.6, 13.5, 11.4], [-10.4 + i * 4.6, 34.5, 14], heat(24, 12.5)); for (const y of [17.6, 30.4]) sides(b, `tie${y}`, [-14.8, y - 0.9, 14], [14.8, y + 0.9, 15], metal('gm', 4.2, rivets(5)));
  sq(b, 'head3', 16.5, 34.5, 37, metal('gm', 4.2, rivets(5))); sq(b, 'head2', 20, 37, 40, metal('iv', 4.4, rivets(6))); sq(b, 'head', 23.9, 40, 46, metal('iv', 4.6, sheet(12))); sq(b, 'cap', 15, 46, 47, metal('gm', 4, sheet(10)));
  for (const [x, z] of [[20, -20], [-20, -20]]) { b.box(`down${x}${z}`, [x - 1.9, x < 0 && z > 0 ? 16 : 8, z - 1.9], [x + 1.9, x > 0 && z > 0 ? 32 : 40, z + 1.9], metal('cu', 3.8, plated(6))); b.box(`flange${x}${z}`, [x - 2.8, 22.6, z - 2.8], [x + 2.8, 25.4, z + 2.8], metal('br', 4)); }
});
// C. four funnels: stepped, polished, one a side. They squeeze the light onto a copper vessel in the middle
make('boiler_c', META, (b) => {
  ports(b); sq(b, 'base', 22, 0, 3.6, metal('gm', 3.8, sheet(11))); cut(b, 'base2', [-15, 3.6, -15], [15, 5, 15.9], metal('gm', 3.4, sheet(11))); b.box('plinth', [-11, 5, -11], [11, 8, 11], metal('or', 3.6, rivets(6)));
  wheel(b, 'vessel', 'y', [0, 24, 0], 0, 13.6, 32, 8, metal('cu', 3.8, plated(8))); for (const y of [10, 39]) wheel(b, `band${y}`, 'y', [0, y, 0], 0, 14.2, 2.6, 8, metal('br', 4, rivets(4))); wheel(b, 'dome', 'y', [0, 42.4, 0], 0, 8.6, 3, 8, metal('cu', 4.4, rivets(4))); 
  sides(b, 'spot', [-5.4, 18.6, 13], [5.4, 29.4, 15], heat(24, 11));
  // the inside of a funnel is polished, its back is steel. The widest ring has a white enamel front
  const polished = px((x, y) => { const d = Math.floor(x * 0.8 + y + 40); return d % 26 < 4 ? '#eef8fc' : d % 26 < 5 ? '#d3e8f1' : '#aecfdf'; }), back = metal('st', 3.6, rivets(5)), rim = metal('gm', 4.2, rivets(5)), warm = metal('br', 5);
  const skin = (hidden, k) => ({ paint: (c) => (c.face === hidden ? back : k === 3 && c.w !== 3 && c.h !== 3 ? rim : k < 2 ? warm : polished).paint(c) });
  [[5.4, 8, 12, 14.6], [7.6, 10.6, 14.6, 17.6], [10, 13, 17.6, 20.6], [12.4, 16, 20.6, 23.6]].forEach(([i, o, z0, z1], k) => { sides(b, `cone${k}t`, [-o, 24 + i, z0], [o, 24 + o, z1], skin('up', k)); sides(b, `cone${k}b`, [-o, 24 - o, z0], [o, 24 - i, z1], skin('down', k)); sides(b, `cone${k}l`, [-o, 24 - i, z0], [-i, 24 + i, z1], skin('', k)); sides(b, `cone${k}r`, [i, 24 - i, z0], [o, 24 + i, z1], skin('', k)); });
  for (const y of [15, 24, 33]) wheel(b, `coil${y}`, 'y', [0, y, 0], 0, 14.6, 3, 8, metal(y === 24 ? 'br' : 'gm', 4, rivets(4)));
  sides(b, 'prop', [-3, 5, 15.2], [3, 9, 19], metal('gm', 4, rivets(4))); sides(b, 'propf', [-3, 1, 14.9], [3, 5, 17], metal('gm', 4)); b.box('link', [6, 41.2, 4], [17.4, 45.6, 9], metal('cu', 4.2)); b.box('link2', [12.8, 41.21, 9], [17.39, 45.59, 16], metal('cu', 4.2)); b.box('fill', [-18, 5.6, 9], [-14, 9.6, 16], metal('bl', 3.6)); b.box('fill2', [-18, 5.61, 5], [-8, 9.59, 9], metal('bl', 3.6)); relief(b, -3, 43.9, -3);
});
// D. the stack: black plates one above the other drink the light on their edges, a tall steam bottle stands in a corner
make('boiler_d', META, (b) => {
  const all = [...HOLES, [[11, 0, -24], [24, 48, -11]]], c = (n, f, t, m) => carve(b, n, f, t, m, all);
  ports(b); c('base', [-20, 0, -20], [20, 5, 20], metal('gm', 3.4, sheet(12))); c('base2', [-12, 5, -12], [12, 9, 12], metal('or', 3.5, rivets(6)));
  b.box('mast', [-8, 9, -8], [8, 40, 8], heat(24, 15, { tubes: true }));
  const edge = (y) => ({ paint(q) { (q.side ? heat(24, 15, { calm: true }) : metal('dk', 3.4, (s) => { for (let k = 3; k < Math.min(s.w, s.h) >> 1; k += 4) { s.shr(k, k, s.w - 2 * k, 1, -1).shr(k, s.h - 1 - k, s.w - 2 * k, 1, 0.8).shr(k, k + 1, 1, s.h - 2 - 2 * k, -1).shr(s.w - 1 - k, k + 1, 1, s.h - 2 - 2 * k, 0.8); } })).paint(q); } });
  for (let i = 0; i < 7; i++) { const y = 9.6 + i * 4.3, w = 10.6 + i * 2.05; c(`plate${i}`, [-w, y, -w], [w, y + 2.6, w], edge(y)); c(`gasket${i}`, [-w + 5, y + 2.6, -w + 5], [w - 5, y + 4.3, w - 5], metal('dk', 3)); }
  
  c('head', [-23.9, 39.4, -23.9], [23.9, 43.4, 23.9], metal('iv', 4.5, sheet(11))); c('head2', [-16, 43.4, -16], [10.9, 45.4, 16], metal('gm', 4.2, rivets(5)));
  wheel(b, 'bottle', 'y', [17.4, 22.5, -17.4], 0, 6.2, 44, 8, metal('iv', 4.4, plated(8))); for (const y of [4, 16, 30, 41]) wheel(b, `ring${y}`, 'y', [17.4, y, -17.4], 0, 6.5, 2.2, 8, metal(y === 30 ? 'or' : 'gm', 4)); wheel(b, 'neck', 'y', [17.4, 46, -17.4], 0, 3.6, 3, 8, metal('cu', 4)); b.box('link', [15.6, 41.4, -11], [19.2, 45, 16], metal('cu', 4, plated(6))); relief(b, -7, 45.4, 0);
});

// ------------------------------------------------------------------ two towers a player could build, block by block
const steelBlock = px((x, y, c) => { const X = x % 16, Y = y % 16, e = Math.min(X, Y, 15 - X, 15 - Y); if (e === 0) return X === 15 || Y === 15 ? '#4d5762' : '#adb1a5'; if (e === 1) return '#87918f'; if (e === 2) return X === 2 || Y === 2 ? '#343b47' : '#68747c'; const d = Math.abs(X - Y) < 2 || Math.abs(X + Y - 15) < 2; return d ? ((X + Y) % 5 ? '#87918f' : '#adb1a5') : '#2a303a'; });
const steel = (b, H) => { const cell = (n, x, y, z) => b.box(n, [x * 16 - 8, y * 16, z * 16 - 8], [x * 16 + 8, y * 16 + 16, z * 16 + 8], steelBlock);
  for (let y = 0; y < H; y++) for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) { const corner = x && z, ring = (x || z) && (y === H - 1 || y % 3 === 2); if (corner || ring || y === H - 1) cell(`s${x}${y}${z}`, x, y, z); } };
const brick = (b, H) => { const T = H * 16; for (let i = 0; i < H; i += 3) { const y0 = i * 16, y1 = Math.min(T, y0 + 48); K.brick(b, `wall${i}`, { from: [-24, y0, -24], to: [24, y1, 24], palette: 'orange', seed: 5 + i }); }
  b.box('door', [-8, 0, 23], [8, 32, 24.4], px((x, y) => (x === 0 || x === 15 || y === 0 ? '#4a3420' : y % 8 === 7 ? '#4f3822' : x % 4 === 3 ? '#5d4329' : '#7d5a37'))); };
// the pipes of the player: water up, steam down, in front of the tower
const pipes = (b, T) => { K.pipe(b, 'water', { path: [[-16, T + 8, 24.2], [-16, T + 8, 29], [-16, 3, 29], [-16, 3, 60]], r: 2.2, carries: 'water', from: 'ground', to: 'port', cause: 'port' }); K.pipe(b, 'steam', { path: [[16, T + 40, 24.2], [16, T + 40, 29], [16, 3, 29], [16, 3, 60]], r: 2.2, carries: 'steam', from: 'port', to: 'ground', cause: 'port' }); };
for (const H of [9]) make('tower_steel', { footprint: [3, 3], height: H }, (b) => { steel(b, H); pipes(b, H * 16); });
for (const H of [5]) make('tower_brick', { footprint: [3, 3], height: H }, (b) => { brick(b, H); pipes(b, H * 16); });
void made;
