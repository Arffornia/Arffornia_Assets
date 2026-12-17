// Smelter, tier 0: coal-fired brick kiln, stepped (r5 concept S1, process sheet smelter_beehive_s1.process.md).
// Ore is tipped into an iron hopper on the crown; coal goes in through the fire hatch at the foot of the front; the
// tap hole low on the east side pours into an iron mould on the plinth, next to the output port; slag runs off into a
// pot on the front. Working: the fire shows in the hatch, the stoke holes and a joint round the drum, the tap pours
// and the chimney smokes. Idle: nothing glows.
// Brian (2026-12-09): angular, not round; few large flat colour areas per part, wear only on edges; no crane, no
// side bin, no dial, no electric socket (a later tier is the same furnace with an electric input).
import { addRamp, hsh, RAMPS, GLOW } from '../pix.mjs';

addRamp('gun', ['#16130f', '#27221d', '#39332c', '#524a41', '#736a5c'], null);
addRamp('amber', ['#5c1c04', '#b4460c', '#ff8a1e', '#ffc24e', '#fff2c4'], null, { glow: true });
addRamp('slag', ['#0c0b0c', '#1a1716', '#2a2421', '#3d322b', '#57463a'], null);
addRamp('crust', ['#0d0908', '#1d1411', '#33241d', '#54402f', '#8a7a6c'], null);
addRamp('redbrick', ['#2a0f0a', '#5a1f14', '#88321f', '#ad4a2e', '#cf7350'], null);
addRamp('stone', ['#232426', '#3c3e41', '#5a5c5f', '#7b7d80', '#a3a5a7'], null);
addRamp('ore', ['#3a2418', '#6e4532', '#a4704f', '#d0a07c', '#f0cfae'], null);
addRamp('ironbar', ['#2a2c30', '#474b51', '#6b7077', '#959ba2', '#c4c9ce'], null);

const BASE = 16, BASE_TOP = 20;
const STEPS = [[14.5, 20, 24], [12.5, 24, 28], [10, 28, 32], [7, 32, 35], [5, 35, 37]];
const TOP = 37;
const HOOPS = [[9, 16.4], [16, 16.4], [26, 12.9], [30, 10.4]];

export const meta = {
  title: 'Smelter (stepped kiln)', note: 'Ore to ingots in a coal-fired brick kiln. Tier 0.', footprint: [3, 3], height: 3, tier: 0,
  ports: [{ id: 'out', kind: 'item', face: 'east', cell: [1, 0] }],
  process: [
    { name: 'ore hopper', parts: ['hopper#*', 'ore#*'] },
    { name: 'fire hatch', parts: ['window#*', 'window_glass'] },
    { name: 'stoke holes', parts: ['firehole_*'] },
    { name: 'tap and mould', parts: ['tap#*', 'mould', 'ingot#*', 'port_out'] },
    { name: 'slag pot', parts: ['slag_pot', 'slag#*', 'slag_spout'] },
  ],
  joints: {
    coils: { type: 'free', light: true, why: 'the coal fire seen through the hatch' },
    fire: { type: 'free', light: true, why: 'the fire in the stoke holes and the joint round the drum' },
    stream: { type: 'free', light: true, why: 'the metal stream from the tap' },
    ingot_hot: { type: 'free', respawn: true, why: 'a fresh cast ingot glows in the mould, then cools' },
    slag_drip: { type: 'free', why: 'slag runs off while the tap pours' },
  },
  lint: { allow: [
    { a: 'chimney#*', b: 'dome_*', check: 'overlap', why: 'the chimney is built into the courses' },
    { a: 'hoop_*', b: 'dome_*', check: 'overlap', why: 'the iron bands are shrunk round the courses' },
    { a: 'hoop_*', b: 'base', check: 'overlap', why: 'the iron bands are shrunk round the drum' },
    { a: 'hoop_*', b: 'chimney#*', check: 'overlap', why: 'the band runs round the chimney foot' },
    { a: 'hoop_*', b: 'window#*', check: 'overlap', why: 'the hatch frame is bolted over the band' },
    { a: 'coils', b: 'coils', check: 'thin', why: 'the glow of the fire behind the glass, not a part' },
    { a: 'stream', b: 'stream', check: 'thin', why: 'a stream of metal, not a driving part' },
    { a: 'slag_drip', b: 'slag_drip', check: 'thin', why: 'a dribble of slag' },
    { a: 'heat', b: 'heat', check: 'thin', why: 'the fire showing through the joint, not a part' },
    { a: 'firehole_*#2', b: 'firehole_*#2', check: 'thin', why: 'the fire seen in a stoke hole, not a part' },
  ] },
};
meta.fx = [
  { id: 'chimney_smoke', kind: 'smoke', at: [8, 46, -11], anims: ['working'], rise: 40, spread: 3, drift: 5, size: 1.1 },
  { id: 'window_sparks', kind: 'ember', at: [0, 10, 17.5], anims: ['working'], rise: 6, spread: 4, life: 0.6, count: 5 },
];
export const look = { glow: 1.3 };

// One finish on every painted face (the Refinery's, tools/da/kit.mjs M.paint, kept quiet): a one-texel bevel lit on
// the top and left edges and shaded on the bottom and right, and a few chips of bare metal on iron and stone edges.
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
let shadeOf;
const lookup = () => shadeOf ||= new Map(Object.entries(RAMPS).filter(([n]) => !GLOW.has(n)).flatMap(([n, sh]) => sh.map((h, i) => [hexRgb(h).join(), [n, i]])).reverse());
const CHIPPED = new Set(['gun', 'ironbar', 'stone']);
function finish(c) {
  if (c.w < 4 || c.h < 4) return;
  const at = (x, y) => lookup().get(c.get(x, y).slice(0, 3).join());
  const set = (x, y, n, i) => c.put(x, y, hexRgb(RAMPS[n][Math.max(0, Math.min(4, i))]));
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    const m = at(x, y); if (!m) continue;
    const [n, i] = m, edge = Math.min(x, y, c.w - 1 - x, c.h - 1 - y);
    if (edge === 0 && CHIPPED.has(n) && hsh(x, y, c.seed + 41) < 0.07) set(x, y, n, 4);
    else if (y === 0 || x === 0) set(x, y, n, i + 1);
    else if (y === c.h - 1 || x === c.w - 1) set(x, y, n, i - 1);
  }
}

// The painted materials, shared with the screen model (smelter_cutaway.mjs) so both read as one machine.
export function materials(plainMat) {
  // flat areas: no grain, no weathering, only the soft light band of surface() and the edge finish
  const mat = (ramp, design = {}, o = {}) => {
    const m = plainMat(ramp, design, { clean: true, surface: { jitter: 0 }, ...o });
    return o.flat || GLOW.has(ramp) ? m : { paint(c) { m.paint(c); finish(c); } };
  };

  // ---------------------------------------------------------------- materials
  // large bricks in one tone: a lit top row, a shaded bottom row, dark mortar (structure, not noise)
  const bricks = (d) => d.fill((x, y) => { const row = (y / 4) | 0, yy = y % 4, xx = (x + (row & 1 ? 4 : 0)) % 8; return ['redbrick', yy === 3 || xx === 7 ? 0 : yy === 0 ? 3 : yy === 2 ? 1 : 2]; });
  const brickMat = mat('redbrick', { side: bricks, top(d) { d.fill((x, y) => ['redbrick', x % 8 === 7 || y % 8 === 7 ? 0 : x % 8 === 0 || y % 8 === 0 ? 4 : 3]); } });
  const ironMat = mat('gun', { side(d) { if (d.w >= 6 && d.h >= 3) bolts(d, 6); } });
  const bolts = (d, step = 8) => { if (d.h >= 2) for (let x = 2; x < d.w - 2; x += step) d.bolt(x, Math.max(0, Math.floor(d.h / 2) - 1), 'gun'); };
  const bandMat = mat('gun', { side: (d) => bolts(d) });
  const stoneMat = mat('stone', {
    side(d) { d.fill((x, y) => ['stone', x % 8 === 7 ? 0 : x % 8 === 0 ? 3 : 2]); },
    top(d) { d.fill((x, y) => { const u = x % 8, v = y % 8; return ['stone', u === 7 || v === 7 ? 0 : u === 0 || v === 0 ? 4 : u === 6 || v === 6 ? 2 : 3]; }); },
  });
  const oreMat = mat('ore', { all(d) { d.fill((x, y) => { const h = hsh(x >> 2, y >> 2, d.seed + 5); return ['ore', h < 0.3 ? 3 : h < 0.75 ? 2 : 1]; }); } });
  const glassMat = mat('slag', { all(d) { d.fill((x, y) => ['slag', y === 1 ? 3 : 1]); } }, { flat: true });
  const coilMat = mat('amber', { all(d) { d.fill((x, y) => ['amber', y < 2 ? 4 : 3]); } }, { clean: true });
  const amberMat = mat('amber', { all(d) { d.fill((x, y) => ['amber', y === 0 ? 4 : 3]); } }, { clean: true });
  const flameMat = mat('amber', { all(d) { d.fill((x, y) => { const t = y / Math.max(1, d.h - 1); return ['amber', t > 0.6 ? 4 : t > 0.25 ? 3 : 2]; }); } }, { clean: true });
  // a stoke hole: a soot-black opening under a lighter brick arch (no iron frame: it must not read as a port)
  const fireholeMat = mat('stone', { side(d) { d.fill((x, y) => ['stone', y === 0 ? 4 : 3]); d.rect(1, 2, d.w - 2, d.h - 3, 'slag', 0); d.hline(1, 2, d.w - 2, 'slag', 2); } });
  const mouldMat = mat('gun', {
    up(d) { const n = 3, len = Math.floor((d.h - 2) / n); for (let i = 0; i < n; i++) d.rect(2, 1 + i * len + 1, d.w - 4, len - 2, 'slag', 0); },
  });
  const ingotMat = mat('ironbar', { up(d) { d.fill(() => ['ironbar', 3]); }, side(d) { d.fill((x, y) => ['ironbar', y === 0 ? 3 : 2]); } });
  const outPort = mat('gun', {
    east(d) { d.rect(2, 2, d.w - 4, d.h - 4, 'slag', 0); for (let y = d.h - 4; y >= 3; y -= 3) d.rect(3, y, d.w - 6, 1, 'ironbar', 3); },
    west(d) { d.rect(2, 2, d.w - 4, d.h - 4, 'slag', 0); },
  });
  const potMat = mat('gun', { side(d) { d.fill((x, y) => (y < 2 ? ['crust', 2] : null)); } });
  const crustMat = mat('crust', { all(d) { d.fill((x, y) => ['crust', hsh(x >> 1, y >> 1, d.seed + 2) < 0.2 ? 4 : 1]); } });
  const hatchFrame = mat('gun', { all(d) { if (d.w >= 4 && d.h >= 4) for (const [x, y] of [[0, 0], [d.w - 2, d.h - 2]]) d.bolt(x, y, 'gun'); } });

  return { mat, bricks, brickMat, ironMat, bolts, bandMat, stoneMat, oreMat, glassMat, coilMat, amberMat, flameMat, fireholeMat, mouldMat, ingotMat, outPort, potMat, crustMat, hatchFrame };
}

export function build(b, { mat: plainMat }) {
  const { mat, bricks, brickMat, ironMat, bolts, bandMat, stoneMat, oreMat, glassMat, coilMat, amberMat, flameMat, fireholeMat, mouldMat, ingotMat, outPort, potMat, crustMat, hatchFrame } = materials(plainMat);

  // ---------------------------------------------------------------- plinth, stepped kiln, bands, chimney
  b.box('plinth', [-24, 0, -24], [24, 3, 24], stoneMat);
  b.box('base', [-BASE, 3.01, -BASE], [BASE, BASE_TOP, BASE], brickMat);
  STEPS.forEach(([r, y0, y1], i) => b.box(`dome_${i + 1}`, [-r, y0, -r], [r, y1, r], brickMat));
  HOOPS.forEach(([y, r], i) => b.box(`hoop_${i + 1}`, [-r, y, -r], [r, y + 1.2, r], bandMat));
  b.box('chimney#1', [5, 25.9, -14], [11, 45.9, -8], brickMat);
  b.box('chimney#2', [4.5, 44.5, -14.5], [11.5, 46, -7.5], ironMat);

  // ---------------------------------------------------------------- TOP: the ore hopper is the inlet
  // The rim stands on the top face of the block grid (y 48): the multiblock's item input port is the top middle block,
  // so a vanilla hopper set on it pours its spout straight into this mouth.
  b.box('hopper#1', [-4, TOP, -4], [4, 44, 4], ironMat);
  b.box('hopper#7', [-5, 40, -5], [5, 41, 5], ironMat);
  b.box('hopper#2', [-6, 44, -6], [6, 45.5, 6], ironMat);
  b.box('hopper#3', [-7, 45.5, -7], [7, 48, -6], ironMat);
  b.box('hopper#4', [-7, 45.5, 6], [7, 48, 7], ironMat);
  b.box('hopper#5', [-7, 45.5, -6], [-6, 48, 6], ironMat);
  b.box('hopper#6', [6, 45.5, -6], [7, 48, 6], ironMat);
  b.box('ore#1', [-6, 45.5, -6], [6, 47, 6], oreMat);
  b.box('ore#2', [-4, 47, -4], [4, 47.99, 4], oreMat);

  // ---------------------------------------------------------------- SOUTH: the fire hatch, where the coal goes in
  b.box('window#1', [-5, 5, 15], [-3, 15, 17.4], hatchFrame);
  b.box('window#2', [3, 5, 15], [5, 15, 17.4], hatchFrame);
  b.box('window#3', [-5.5, 15, 15.6], [5.5, 17.5, 17.2], hatchFrame);
  b.box('window#4', [-3, 5, 15.6], [3, 7, 17.4], hatchFrame);
  b.box('window#5', [-3, 13, 15.6], [3, 15, 17.4], hatchFrame);
  b.box('window_glass', [-3, 7, 15.8], [3, 13, 16.6], glassMat);
  b.group('coils', [0, 7, 16.6], () => b.box('coils', [-3, 7, 16.6], [3, 13, 16.75], coilMat));

  // ---------------------------------------------------------------- stoke holes on the other three faces, and the fire
  // [name, from, to] of the stone surround and of its fire, proud of the bands (16.4) so the clay shows it
  const HOLES = [
    ['w', [-17, 6.5, -3.5], [-15.4, 14.5, 3.5], [-17.1, 8, -2.25], [-17, 13, 2.25]],
    ['e', [15.4, 10.5, 5], [17, 18.5, 12], [17, 12, 6.25], [17.1, 17, 10.75]],
    ['n', [-3.5, 6.5, -17], [3.5, 14.5, -15.4], [-2.25, 8, -17.1], [2.25, 13, -17]],
  ];
  for (const [s, f, t] of HOLES) b.box(`firehole_${s}#1`, f, t, fireholeMat);
  b.group('fire', [0, 12, 0], () => {
    for (const [s, , , f, t] of HOLES) b.box(`firehole_${s}#2`, f, t, flameMat);
    b.box('heat', [-16.06, 12, -16.06], [16.06, 13, 16.06], mat('amber', { all(d) { d.fill((x) => ['amber', x % 8 < 5 ? 1 : 2]); } }, { clean: true }), { hide: ['up', 'down'] });
  });

  // ---------------------------------------------------------------- EAST: low tap hole, pour into the mould, output
  b.box('tap#1', [15.5, 7.5, -2.5], [17.5, 12, 2.5], ironMat);
  b.box('tap#2', [16.5, 9, -1.2], [21, 10.2, 1.2], mat('gun', { up(d) { d.fill((x, y) => ['gun', y === 0 || y === d.h - 1 ? 3 : 0]); } }));
  b.group('stream', [20.3, 9, 0], () => b.box('stream', [19.8, 5, -0.5], [20.8, 9, 0.5], amberMat));
  b.box('mould', [18, 3, -5], [23.2, 5, 5], mouldMat); // runs up to the output port, which it feeds
  b.group('ingot_hot', [20.4, 4.6, 0], () => b.box('ingot_hot', [19, 4.6, -1.3], [21.8, 5.4, 1.3], amberMat));
  b.box('ingot#1', [18.5, 3, 6.5], [22.5, 4.5, 10], ingotMat);
  b.box('ingot#2', [19, 4.5, 7], [22, 6, 9.5], ingotMat);
  b.box('port_out', [23.2, 3, -4], [24, 13, 4], outPort);

  // ---------------------------------------------------------------- SOUTH: slag spout and pot, right of the hatch
  b.box('slag_spout', [9.5, 14.3, 15.5], [12, 15.8, 21], mat('gun', { up(d) { d.fill((x, y) => ['crust', x === 0 || x === d.w - 1 ? 2 : 0]); } }));
  b.box('slag_pot', [7.5, 3, 17.5], [14, 9, 23.8], potMat);
  b.box('slag#1', [7.9, 9, 17.9], [13.6, 10.5, 23.4], crustMat);
  b.box('slag#2', [8.8, 10.5, 18.8], [12.6, 12, 22.6], crustMat);
  b.box('slag#3', [9.6, 12, 19.4], [12, 13.5, 21.8], crustMat);
  b.group('slag_drip', [10.75, 14.3, 20.6], () => b.box('slag_drip', [10.25, 13.5, 20.1], [11.25, 14.3, 21.1], crustMat));

  // ---------------------------------------------------------------- animation
  const L = 8; // divides the website hero's 8 s loop
  const hide = [0.02, 0.02, 0.02], show = [1, 1, 1];
  const steady = (n = 13) => ({ scale: [...Array(n).keys()].map((q) => [q * L / (n - 1), q === 0 || q === n - 1 ? show : [0.94 + 0.08 * hsh(q, 1, 5), 0.9 + 0.12 * hsh(q, 2, 5), 1]]) });
  // two pours per loop, so the furnace always has something moving
  const pour = (a, b2) => [[a, hide], [a + 0.25, show], [b2 - 0.25, [1, 1.08, 1]], [b2, hide]];
  const stream = { scale: [[0, hide], ...pour(0.8, 2.6), ...pour(4.8, 6.6), [L, hide]] };
  const ingot = { scale: [[0, hide], [1.2, hide], [2.4, show], [3.8, show], [4.0, hide], [5.2, hide], [6.4, show], [7.8, show], [L, hide]] };
  const drip = { scale: [[0, hide], [1.0, hide], [1.3, show], [2.2, [1, 0.7, 1]], [2.5, hide], [5.0, hide], [5.3, show], [6.2, [1, 0.7, 1]], [6.5, hide], [L, hide]] };
  b.anim('working', L, { coils: steady(), fire: { scale: [[0, show], [L, show]] }, stream, ingot_hot: ingot, slag_drip: drip });
  // idle in game: nothing glows, nothing pours
  const off = { scale: [[0, hide], [1, hide]] };
  b.anim('idle', 1, { coils: off, fire: off, stream: off, ingot_hot: off, slag_drip: off });
}
