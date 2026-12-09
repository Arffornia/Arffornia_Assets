// Smelter, tier 0: brick beehive kiln (r5 concept S1, process sheet smelter_beehive_s1.process.md, storyboard
// docs/storyboards/smelter/). Lines up with the Arffornia_Mods multiblock: controller south (front), item input west,
// item output east, energy north, all on the middle layer.
// Power: a cable from a separate generator enters the socket on the back; a copper bus runs into the heater coils
// under the crucible, seen glowing through the front window. Ore heaps in a timber hopper behind a funnel inlet;
// a jib crane dips its bucket in, swings over the crown and empties it into the mouth. The tap spout on the east
// pours into an iron mould on a timber-and-iron rack where the cold ingots wait at the output port. Slag runs off
// into a pot on the south-east corner. Idle: nothing glows, the crane is parked, the dial reads cold.
import { addRamp, hsh, RAMPS, GLOW } from '../pix.mjs';

addRamp('gun', ['#16130f', '#27221d', '#39332c', '#524a41', '#736a5c'], { clusters: 0.035, streaks: 0.05, chips: 0.1, grime: 0.5 });
addRamp('sig', ['#4f1c0b', '#a63d12', '#e0661c', '#f78c2f', '#ffbd5e'], { clusters: 0.03, chips: 0.12, grime: 0.5 });
addRamp('amber', ['#5c1c04', '#b4460c', '#ff8a1e', '#ffc24e', '#fff2c4'], null, { glow: true });
addRamp('lampblue', ['#1d4a6b', '#3f86b8', '#8cc8ef', '#c4e6ff', '#f2fbff'], null, { glow: true });
addRamp('slag', ['#0c0b0c', '#1a1716', '#2a2421', '#3d322b', '#57463a'], { clusters: 0.1 });
addRamp('crust', ['#0d0908', '#1d1411', '#33241d', '#54402f', '#8a7a6c'], { clusters: 0.12 }); // slag: brown-black glass, cold
addRamp('redbrick', ['#2a0f0a', '#5a1f14', '#88321f', '#ad4a2e', '#cf7350'], { clusters: 0.06, grime: 0.6 });
addRamp('stone', ['#232426', '#3c3e41', '#5a5c5f', '#7b7d80', '#a3a5a7'], { clusters: 0.08, grime: 0.5 });
addRamp('wood', ['#2a1a0e', '#4a2f18', '#6b4524', '#8c5d33', '#b07d4a'], { streaks: 0.14, clusters: 0.04 });
addRamp('verd', ['#3a1a0c', '#7a3a1a', '#b8652e', '#e09050', '#ffd29a'], { clusters: 0.04, chips: 0.06 }); // bright copper conductors
addRamp('rubber', ['#0b0b0c', '#161618', '#222226', '#333338', '#4a4a50'], null);
addRamp('ceramic', ['#6f6a5e', '#a49e8e', '#cfc8b5', '#e6e0cf', '#fbf8ee'], null);
addRamp('ore', ['#3a2418', '#6e4532', '#a4704f', '#d0a07c', '#f0cfae'], { clusters: 0.1 }); // raw iron: rust and tan
addRamp('ironbar', ['#2a2c30', '#474b51', '#6b7077', '#959ba2', '#c4c9ce'], { clusters: 0.03 });

const BASE_R = 16, BASE_TOP = 20;
const STEPS = [[14.5, 20, 24], [12.5, 24, 28], [10, 28, 32], [7, 32, 35], [5, 35, 37]];
const TOP = 37;
const HOOPS = [[9, 16.4], [16, 16.4], [26, 12.9], [30, 10.4]];

// crane: the post stands where the hopper and the mouth are the same distance away, so one jib radius serves both
const POST = [-10, -18], JIB_R = 20.6;
const AT_HOPPER = -119.05, AT_MOUTH = -60.95, PARKED = -90; // y rotation of the jib: +y turns +x towards -z

export const meta = {
  title: 'Smelter (beehive kiln)', note: 'Ore to ingots in an electrically heated brick kiln. Tier 0.', footprint: [3, 3], height: 3, tier: 0,
  ports: [
    { id: 'in', kind: 'item', face: 'west', cell: [1, 1] },
    { id: 'out', kind: 'item', face: 'east', cell: [1, 1] },
    { id: 'energy', kind: 'energy', face: 'north', cell: [1, 1] },
  ],
  process: [
    { name: 'ore inlet', parts: ['port_in', 'funnel#*', 'hopper#*', 'ore#*'] },
    { name: 'crane', parts: ['jib#*', 'bucket#*', 'crane_post'] },
    { name: 'power socket', parts: ['port_energy', 'terminal_box', 'ins#*', 'bus#*', 'cable#*'] },
    { name: 'heat window', parts: ['window#*', 'dial#*'] },
    { name: 'output rack', parts: ['mould', 'rack_ingot#*', 'rack#*', 'port_out', 'bench#*'] },
    { name: 'slag pot', parts: ['slag_pot', 'slag#*', 'slag_spout'] },
    { name: 'fire holes', parts: ['firehole_w#*', 'firehole_e#*', 'firehole_n#*'] },
  ],
  joints: {
    jib: { type: 'revolute', axis: 'y' },
    bucket: { type: 'prismatic', axis: 'y', min: -3, max: 0 },
    needle: { type: 'revolute', axis: 'z' },
    bucket_ore: { type: 'free', respawn: true, why: 'the load: filled at the hopper, emptied over the mouth' },
    coils: { type: 'free', light: true, why: 'the heater glow behind the window' },
    melt: { type: 'free', light: true, why: 'the fire: the melt in the mouth, the fire holes and the heat in the drum joint' },
    lamp: { type: 'free', light: true, why: 'the power lamp' },
    stream: { type: 'free', light: true, why: 'the metal stream from the tap' },
    ingot_hot: { type: 'free', respawn: true, why: 'a fresh cast ingot glows in the mould, then is taken by the port' },
    slag_drip: { type: 'free', why: 'slag runs off while the tap pours' },
  },
  lint: { allow: [
    { a: 'chimney#*', b: 'dome_*', check: 'overlap', why: 'the chimney is built into the dome courses' },
    { a: 'hoop_*', b: 'dome_*', check: 'overlap', why: 'the iron hoops are shrunk round the courses' },
    { a: 'hoop_*', b: 'base#*', check: 'overlap', why: 'the iron hoops are shrunk round the drum' },
    { a: 'hoop_*', b: 'chimney#*', check: 'overlap', why: 'the hoop runs round the chimney foot' },
    { a: 'hoop_*', b: 'window#*', check: 'overlap', why: 'the window frame is bolted over the hoop' },
    { a: 'hoop_*', b: 'tap#*', check: 'overlap', why: 'the tap frame is bolted over the hoop' },
    { a: 'jib#4', b: 'jib#4', check: 'thin', why: 'the hoist rope: it hangs, it does not drive' },
    { a: 'bucket_ore', b: 'bucket_ore', check: 'thin', why: 'the ore load heaped in the bucket, not a driving part' },
    { a: 'coils', b: 'coils', check: 'thin', why: 'the glow of the heater behind the glass, not a part' },
    { a: 'funnel#*', b: 'hopper#*', check: 'overlap', why: 'the flared funnel lips are set into the hopper boards' },
    { a: 'bucket#*', b: 'ore#*', check: 'sweep', why: 'the bucket digs into the ore heap' },
    { a: 'bucket#*', b: 'ore#*', check: 'overlap', why: 'at the start of the loop the bucket sits in the heap it scoops' },
    { a: 'jib#4', b: 'bucket*', check: 'overlap', why: 'the hoist rope runs down through the hook into the bucket' },
    { a: 'jib#4', b: 'bucket*', check: 'sweep', why: 'the hook rides up and down the hoist rope' },
    { a: 'needle', b: 'needle', check: 'thin', why: 'a gauge needle, it drives nothing' },
    { a: 'stream', b: 'stream', check: 'thin', why: 'a stream of metal, not a driving part' },
    { a: 'slag_drip', b: 'slag_drip', check: 'thin', why: 'a dribble of slag' },
    { a: 'firehole_*#2', b: 'firehole_*#2', check: 'thin', why: 'the fire seen in a stoke hole, not a part' },
  ] },
};
meta.fx = [
  { id: 'chimney_smoke', kind: 'smoke', at: [8, 46, -11], anims: ['working'], rise: 40, spread: 3, drift: 5, size: 1.1 },
  { id: 'window_sparks', kind: 'ember', at: [0, 10, 17.5], anims: ['working'], rise: 6, spread: 4, life: 0.6, count: 5 },
];
export const look = { glow: 1.3 };

// the Refinery's finish (tools/da/kit.mjs M.paint), in ramp shades: a 1-texel bevel lit on the top and left edges and
// shaded on the bottom and right, and bare metal showing where the paint chipped off the edges
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
let shadeOf;
const lookup = () => shadeOf ||= new Map(Object.entries(RAMPS).filter(([n]) => !GLOW.has(n)).flatMap(([n, sh]) => sh.map((h, i) => [hexRgb(h).join(), [n, i]])).reverse());
const CHIPPED = new Set(['gun', 'ironbar', 'verd', 'stone']);
function finish(c) {
  if (c.w < 4 || c.h < 4) return;
  const at = (x, y) => lookup().get(c.get(x, y).slice(0, 3).join());
  const set = (x, y, n, i) => c.put(x, y, hexRgb(RAMPS[n][Math.max(0, Math.min(4, i))]));
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    const m = at(x, y); if (!m) continue;
    const [n, i] = m, edge = Math.min(x, y, c.w - 1 - x, c.h - 1 - y);
    if (edge === 0 && CHIPPED.has(n) && hsh(x, y, c.seed + 41) < 0.14) set(x, y, n, 4);
    else if (y === 0 || x === 0) set(x, y, n, i + 1);
    else if (y === c.h - 1 || x === c.w - 1) set(x, y, n, i - 1);
  }
}

export function build(b, { mat: plainMat }) {
  const mat = (ramp, design, o = {}) => {
    const m = plainMat(ramp, design, { weather: 1, ...o });
    return o.clean || o.flat || GLOW.has(ramp) ? m : { paint(c) { m.paint(c); finish(c); } };
  };

  // ---------------------------------------------------------------- materials
  const bricks = (d, ramp = 'redbrick', ch = 3, cw = 6) => {
    d.courses(0, 0, d.w, d.h, ramp, ch, cw);
    d.fill((x, y) => { const row = (y / ch) | 0, xx = x + (row & 1 ? cw >> 1 : 0), h = hsh((xx / cw) | 0, row, d.seed); if (y % ch === ch - 1 || xx % cw === cw - 1) return null; return h < 0.1 ? [ramp, 1] : h > 0.9 && y % ch === 0 ? [ramp, 4] : h > 0.82 ? ['slag', 2] : null; });
  };
  const brickMat = mat('redbrick', { side(d) { bricks(d); for (let x = 0; x < d.w; x++) if (hsh(x, 3, d.seed) < 0.3) d.px(x, d.h - 1, 'slag', 2); }, top(d) { d.fill((x, y) => ['redbrick', (x + y) % 7 === 0 ? 1 : (x * 3 + y) % 11 === 0 ? 4 : 3]); d.rings(0, 0, d.w, d.h, [['redbrick', 1]]); } });
  const domeMat = mat('redbrick', {
    side(d) { bricks(d, 'redbrick', 2, 5); d.hline(0, 0, d.w, 'redbrick', 4); for (let x = 0; x < d.w; x++) if (hsh(x, 9, d.seed) < 0.25) d.px(x, d.h - 1, 'slag', 2); },
    top(d) { d.fill((x, y) => { const r = Math.hypot(x - d.w / 2, y - d.h / 2); return ['redbrick', (r | 0) % 2 ? 2 : 3]; }); },
  });
  const hoopMat = mat('gun', { side(d) { d.fill((x) => ['gun', x % 5 === 0 ? 4 : 2]); for (let x = 2; x < d.w; x += 5) d.px(x, 0, 'gun', 0); }, top(d) { d.fill(() => ['gun', 1]); } }, { clean: true });
  const stoneMat = mat('stone', {
    side(d) { d.courses(0, 0, d.w, d.h, 'stone', 4, 9); d.fill((x, y) => (hsh(x >> 1, y >> 1, d.seed) < 0.07 ? ['slag', 2] : null)); },
    top(d) { d.courses(0, 0, d.w, d.h, 'stone', 8, 8); d.fill((x, y) => (hsh(x, y, d.seed + 3) < 0.04 ? ['stone', 4] : null)); },
  });
  const buttressMat = mat('stone', {
    side(d) { d.courses(0, 0, d.w, d.h, 'stone', 3, 5); d.hline(0, 0, d.w, 'stone', 4); if (d.h > 6) { d.rect(1, 3, d.w - 2, 1, 'gun', 2); d.bolt(Math.floor(d.w / 2) - 1, 2, 'gun'); } },
    top(d) { d.fill((x, y) => ['stone', (x + y) % 3 ? 3 : 2]); d.rings(0, 0, d.w, d.h, [['stone', 1]]); },
  });
  const woodMat = mat('wood', {
    all(d) { d.fill((x, y) => ['wood', (x + (y >> 2)) % 4 === 0 ? 1 : y % 6 === 5 ? 0 : (hsh(x, y >> 1, d.seed) < 0.15 ? 3 : 2)]); for (let y = 2; y < d.h; y += 6) { d.px(1, y, 'gun', 3); if (d.w > 3) d.px(d.w - 2, y, 'gun', 3); } },
  });
  // hopper boards: vertical planks, two iron bands with rivets
  const hopperMat = mat('wood', {
    side(d) {
      d.fill((x, y) => ['wood', x % 4 === 3 ? 0 : (hsh(x, y >> 2, d.seed) < 0.2 ? 3 : 2)]);
      for (const y of [2, d.h - 4]) if (y > 0 && y < d.h) { d.rect(0, y, d.w, 2, 'gun', 2); d.hline(0, y, d.w, 'gun', 3); d.rivets(1, y + 1, d.w - 2, 'gun'); }
    },
    top(d) { d.fill(() => ['wood', 1]); },
  });
  const oreMat = mat('ore', {
    all(d) { d.fill((x, y) => { const h = hsh(x >> 1, y >> 1, d.seed + 5), g = hsh(x, y, 11); return h < 0.22 ? ['ore', 4] : h < 0.4 ? ['stone', 3] : h < 0.55 ? ['ore', 1] : g < 0.12 ? ['sig', 1] : ['ore', h < 0.8 ? 2 : 3]; }); },
  });
  const ironMat = mat('gun', { all(d) { d.fill((x, y) => ['gun', y === 0 ? 4 : x % 3 === 0 ? 1 : 2]); } });
  const plateMat = mat('gun', { all(d) { d.rings(0, 0, d.w, d.h, [['gun', 1]]); if (d.w > 4 && d.h > 4) { d.bolt(1, 1, 'gun'); d.bolt(d.w - 3, d.h - 3, 'gun'); } } });
  // the ore inlet: a funnel throat, ore-coloured ring round a dark opening, so a pipe end clearly feeds it
  const funnelPort = mat('gun', {
    west(d) { d.rings(0, 0, d.w, d.h, [['gun', 0], ['gun', 3], ['gun', 1]]); d.fill((x, y) => { if (x < 3 || y < 3 || x > d.w - 4 || y > d.h - 4) return null; const h = hsh(x >> 1, y >> 1, 21); return y < 4 ? ['slag', 0] : h < 0.25 ? ['ore', 4] : h < 0.5 ? ['ore', 3] : h < 0.8 ? ['ore', 2] : ['ore', 1]; }); for (const [x, y] of [[1, 1], [d.w - 3, 1], [1, d.h - 3], [d.w - 3, d.h - 3]]) d.bolt(x, y, 'gun'); },
    side(d) { d.fill((x, y) => ['gun', y === 0 ? 4 : 2]); },
  });
  const funnelMat = mat('gun', { all(d) { d.fill((x, y) => ['gun', (x + y) % 4 === 0 ? 3 : 2]); d.hline(0, 0, d.w, 'gun', 4); } });
  // the power socket: dark iron frame, verdigris copper plate, a cable gland and four bolts
  const socketPort = mat('gun', {
    north(d) {
      d.rings(0, 0, d.w, d.h, [['gun', 0], ['gun', 3], ['gun', 1]]);
      d.rect(3, 3, d.w - 6, d.h - 6, 'verd', 2); d.rings(3, 3, d.w - 6, d.h - 6, [['verd', 1]]);
      d.fill((x, y) => { const r = Math.hypot(x - d.w / 2 + 0.5, y - d.h + 3.5); return r < 2.6 ? ['rubber', 1] : r < 3.4 ? ['verd', 4] : null; });
      for (const x of [4, d.w - 6]) { d.rect(x, 4, 2, 4, 'ceramic', 3); d.rect(x, 4, 2, 1, 'verd', 4); }
      for (const [x, y] of [[1, 1], [d.w - 3, 1], [1, d.h - 3], [d.w - 3, d.h - 3]]) d.bolt(x, y, 'gun');
    },
    side(d) { d.fill((x, y) => ['gun', y === 0 ? 4 : 2]); },
  });
  const boxMat = mat('gun', { side(d) { d.rings(0, 0, d.w, d.h, [['gun', 1], ['gun', 3]]); d.vent(2, 2, d.w - 4, Math.min(4, d.h - 4), 'gun'); }, top(d) { d.fill(() => ['gun', 2]); d.rings(0, 0, d.w, d.h, [['gun', 1]]); } });
  const verdMat = mat('verd', { all(d) { d.fill((x, y) => ['verd', y === 0 ? 4 : x % 3 === 0 ? 1 : (hsh(x, y, 7) < 0.2 ? 3 : 2)]); } });
  const ceramicMat = mat('ceramic', { all(d) { d.fill((x, y) => ['ceramic', y === 0 ? 4 : y === d.h - 1 ? 1 : 3]); } }, { clean: true });
  const glassMat = mat('slag', { all(d) { d.fill((x, y) => ['slag', (y % 3 === 1) ? 3 : (x + y) % 5 === 0 ? 2 : 1]); } }, { clean: true });
  const coilMat = mat('amber', { all(d) { d.fill((x, y) => ['amber', y % 3 === 1 ? 4 : (x + y) % 4 === 0 ? 2 : 3]); } }, { clean: true });
  const lintelMat = mat('gun', {
    side(d) { d.rings(0, 0, d.w, d.h, [['gun', 0], ['gun', 3]]); if (d.w >= 10 && d.h >= 9) d.hexMark(Math.floor((d.w - 9) / 2), Math.floor((d.h - 8) / 2)); else d.hline(1, 1, d.w - 2, 'gun', 4); },
  });
  const dialFace = mat('ceramic', {
    all(d) { d.fill((x, y) => { const a = Math.atan2(y - d.h / 2, x - d.w / 2), r = Math.hypot(x - d.w / 2 + 0.5, y - d.h / 2 + 0.5); return r > d.w / 2 - 1.2 && a > -1.4 && a < -0.4 ? ['sig', 2] : ['ceramic', 3]; }); },
  }, { clean: true });
  const needleMat = mat('sig', { all(d) { d.fill(() => ['sig', 1]); } }, { clean: true });
  const amberMat = mat('amber', { all(d) { d.fill((x, y) => ['amber', y === 0 ? 4 : (x + y) % 4 === 0 ? 2 : 3]); } }, { clean: true });
  const lampMat = mat('lampblue', { all(d) { d.fill((x, y) => ['lampblue', x === 1 && y === 1 ? 4 : 3]); } }, { clean: true });
  const lampOff = mat('slag', { all(d) { d.fill((x, y) => ['slag', x === 1 && y === 1 ? 4 : 2]); d.rings(0, 0, d.w, d.h, [['gun', 1]]); } }, { clean: true });
  const mouldMat = mat('gun', {
    up(d) {
      d.rings(0, 0, d.w, d.h, [['gun', 1], ['gun', 3]]);
      const n = 3, len = Math.floor((d.h - 4) / n);
      for (let i = 0; i < n; i++) { const y = 2 + i * len; d.rect(1, y + 1, d.w - 2, len - 2, 'slag', 0); d.hline(1, y + 1, d.w - 2, 'slag', 2); }
    },
    side(d) { d.fill((x, y) => ['gun', y === 0 ? 4 : 2]); for (let x = 2; x < d.w - 1; x += 5) d.bolt(x, 0, 'gun'); },
  });
  const ingotMat = mat('ironbar', { up(d) { d.fill((x, y) => ['ironbar', x === 0 || y === 0 ? 4 : (x + y) % 5 === 0 ? 2 : 3]); }, side(d) { d.fill((x, y) => ['ironbar', y === 0 ? 4 : y === d.h - 1 ? 1 : 2]); } });
  const outPort = mat('gun', {
    east(d) { d.rings(0, 0, d.w, d.h, [['gun', 0], ['gun', 3]]); d.rect(2, 2, d.w - 4, d.h - 4, 'slag', 0); for (let y = d.h - 4; y >= 3; y -= 2) for (let x = 2 + ((y >> 1) & 1); x < d.w - 3; x += 3) { d.rect(x, y, 2, 1, 'ironbar', 4); d.px(x + 1, y, 'ironbar', 2); } for (const [x, y] of [[1, 1], [d.w - 3, 1]]) d.bolt(x, y, 'gun'); },
    west(d) { d.rings(0, 0, d.w, d.h, [['gun', 1]]); d.rect(2, 2, d.w - 4, d.h - 4, 'slag', 0); },
    side(d) { d.fill((x, y) => ['gun', y === 0 ? 4 : 2]); },
  });
  const potMat = mat('gun', { side(d) { d.fill((x, y) => ['gun', y < 2 ? 3 : (hsh(x, y, 3) < 0.15 ? 1 : 2)]); d.fill((x, y) => (y < 3 && hsh(x, 2, d.seed) < 0.4 ? ['crust', 1] : null)); d.hline(0, 0, d.w, 'gun', 4); }, top(d) { d.fill(() => ['gun', 1]); } });
  // a fire hole: a stoke hole in the brick under a lighter brick arch, soot-black when idle (no iron frame: it must
  // not read as one more port), the fire shows in it when the kiln works
  const fireholeMat = mat('redbrick', {
    side(d) { d.fill((x, y) => ['redbrick', y < 2 ? 4 : 1]); d.rect(1, 2, d.w - 2, d.h - 3, 'slag', 0); d.fill((x, y) => (y === 2 && x > 0 && x < d.w - 1 ? ['slag', 2] : null)); for (let x = 1; x < d.w - 1; x += 2) d.px(x, 1, 'redbrick', 2); },
  });
  const flameMat = mat('amber', { all(d) { d.fill((x, y) => { const t = y / Math.max(1, d.h - 1), w = Math.abs(x - (d.w - 1) / 2) / ((d.w + 1) / 2); return ['amber', w > 1 - t * 0.9 ? 1 : t > 0.7 ? 4 : t > 0.35 ? 3 : 2]; }); } }, { clean: true });
  const crustMat = mat('crust', { all(d) { d.fill((x, y) => { const h = hsh(x, y, d.seed + 2); return ['crust', h < 0.2 ? 0 : h < 0.45 ? 1 : h < 0.85 ? 2 : 4]; }); } });

  // ---------------------------------------------------------------- plinth, kiln body, buttresses
  b.box('plinth', [-24, 0, -24], [24, 3, 24], stoneMat);
  b.prism('base', [0, (3.01 + BASE_TOP) / 2, 0], BASE_R, BASE_TOP - 3.01, 'y', brickMat, 12);
  STEPS.forEach(([r, y0, y1], i) => b.prism(`dome_${i + 1}`, [0, (y0 + y1) / 2, 0], r, y1 - y0, 'y', i === 0 ? brickMat : domeMat, 12));
  HOOPS.forEach(([y, r], i) => b.prism(`hoop_${i + 1}`, [0, y + 0.6, 0], r, 1.2, 'y', hoopMat, 12));
  b.prism('mouth', [0, TOP + 0.2, 0], 4.4, 0.4, 'y', mat('slag', { all(d) { d.fill((x, y) => ['slag', hsh(x, y, 2) < 0.3 ? 2 : 0]); } }), 12);
  // the melt in the mouth and the heat seam under the crown light together (one bone: the budget is 10)
  // fire holes on the west, east and north-east faces of the drum, so the fire reads from every side
  const HOLES = [['w', 180, 6.5], ['e', 0, 10.5], ['n', 60, 6.5]]; // [side, y turn of the +x face, sill height]
  const hole = (side, turn, y0, name, r0, r1, half, h, m) => b.box(name, [r0, y0, -half], [r1, y0 + h, half], m, turn ? { origin: [0, y0, 0], rotation: [0, turn, 0] } : {});
  for (const [side, turn, y0] of HOLES) {
    const t = turn === 180 ? 0 : turn, flip = turn === 180 ? -1 : 1;
    const [r0, r1] = flip > 0 ? [15.4, 16.45] : [-16.45, -15.4]; // just proud of the hoops (16.4)
    hole(side, t, y0, `firehole_${side}#1`, r0, r1, 3.5, 8, fireholeMat);
  }
  // the fire, the melt in the mouth, and the heat seam round the drum light together (one bone: the budget is 10)
  b.group('melt', [0, TOP, 0], () => {
    b.prism('melt', [0, TOP + 0.65, 0], 4, 0.5, 'y', amberMat, 12);
    b.prism('seam', [0, 35.08, 0], 6.6, 0.1, 'y', amberMat, 12, { hide: ['down'] });
    for (const [side, turn, y0] of HOLES) {
      const t = turn === 180 ? 0 : turn, flip = turn === 180 ? -1 : 1;
      const [r0, r1] = flip > 0 ? [16.45, 16.55] : [-16.55, -16.45];
      hole(side, t, y0 + 1.5, `firehole_${side}#2`, r0, r1, 2.25, 5, flameMat);
    }
    b.prism('heat', [0, 12.5, 0], 16.06, 1, 'y', amberMat, 12, { hide: ['up', 'down'] });
  });
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const x0 = sx > 0 ? 11.5 : -16.5, z0 = sz > 0 ? 11.5 : -16.5;
    b.box(`buttress_${sx > 0 ? 'e' : 'w'}${sz > 0 ? 's' : 'n'}#1`, [x0, 3, z0], [x0 + 5, 15, z0 + 5], buttressMat);
    const cx0 = sx > 0 ? 11.5 : -15.5, cz0 = sz > 0 ? 11.5 : -15.5;
    b.box(`buttress_${sx > 0 ? 'e' : 'w'}${sz > 0 ? 's' : 'n'}#2`, [cx0, 15, cz0], [cx0 + 4, 18, cz0 + 4], buttressMat);
  }
  b.box('chimney#1', [5, 26, -14], [11, 45.9, -8], brickMat);
  b.box('chimney#2', [4.5, 44.5, -14.5], [11.5, 46, -7.5], ironMat);

  // ---------------------------------------------------------------- WEST: ore inlet, hopper, crane
  b.box('port_in', [-24, 18, -6], [-23, 30, 6], funnelPort);
  // the funnel lips flare outwards so the inlet reads as a mouth, not a hatch
  b.box('funnel#1', [-23.6, 30, -7], [-20.5, 31.5, 7], funnelMat, { origin: [-20.5, 30, 0], rotation: [0, 0, -22.5] });
  b.box('funnel#2', [-23.6, 16.5, -7], [-20.5, 18, 7], funnelMat, { origin: [-20.5, 18, 0], rotation: [0, 0, 22.5] });
  b.box('funnel#3', [-24, 18, -7], [-22.5, 30, -6], funnelMat);
  b.box('funnel#4', [-24, 18, 6], [-22.5, 30, 7], funnelMat);
  b.box('hopper_leg#1', [-22.5, 3, -6], [-20.5, 16.5, -4], woodMat);
  b.box('hopper_leg#2', [-22.5, 3, 4], [-20.5, 16.5, 6], woodMat);
  b.box('hopper#1', [-23, 16.5, -6.5], [-16.2, 33, 6.5], hopperMat);
  b.box('hopper#2', [-23.4, 33, -7], [-15.8, 34, -6], ironMat);
  b.box('hopper#3', [-23.4, 33, 6], [-15.8, 34, 7], ironMat);
  b.box('hopper#4', [-23.4, 33, -6], [-22.4, 34, 6], ironMat);
  b.box('hopper#5', [-16.8, 33, -6], [-15.8, 34, 6], ironMat);
  b.box('ore#1', [-22.4, 33, -6], [-16.8, 35, 6], oreMat);
  b.box('ore#2', [-21.8, 35, -5], [-17.4, 37.5, 5], oreMat);
  b.box('ore#3', [-21, 37.5, -3.4], [-18.2, 39.5, 3], oreMat);
  b.box('charge_chute#1', [-16.5, 30.02, -2.5], [-10, 31, 2.5], ironMat);
  b.box('charge_chute#2', [-16.5, 31, -2.5], [-10.5, 32.5, -1.7], ironMat);
  b.box('charge_chute#3', [-16.5, 31, 1.7], [-10.5, 32.5, 2.5], ironMat);

  b.box('crane_post', [POST[0] - 2, 4, POST[1] - 2], [POST[0] + 2, 43, POST[1] + 2], woodMat);
  b.box('crane_foot#1', [POST[0] - 2, 4, POST[1] - 5], [POST[0] + 2, 8, POST[1] - 2], woodMat);
  b.box('crane_foot#2', [POST[0] - 2.5, 3, POST[1] - 5.5], [POST[0] + 2.5, 4, POST[1] + 2.5], ironMat, { hide: ['down'] });
  b.box('crane_cap', [POST[0] - 3, 43, POST[1] - 3], [POST[0] + 3, 44, POST[1] + 3], ironMat);
  const BX = POST[0] + JIB_R, BZ = POST[1]; // the bucket centre in the jib's unrotated frame (arm along +x)
  b.group('jib', [POST[0], 44, POST[1]], () => {
    b.box('jib#1', [POST[0] - 3, 44, POST[1] - 3], [POST[0] + 3, 47.5, POST[1] + 3], ironMat);
    b.box('jib#2', [POST[0] + 3, 44.5, POST[1] - 1.5], [POST[0] + 22.5, 47, POST[1] + 1.5], woodMat);
    b.box('jib#3', [BX - 1.5, 43.3, BZ - 1.5], [BX + 1.5, 44.5, BZ + 1.5], ironMat);
    b.box('jib#4', [BX - 0.5, 38.5, BZ - 0.5], [BX + 0.5, 43.31, BZ + 0.5], ironMat);
    b.group('bucket', [BX, 43, BZ], () => {
      b.box('bucket#1', [BX - 2.8, 37.1, BZ - 2.8], [BX + 2.8, 42, BZ + 2.8], plateMat);
      b.box('bucket#2', [BX - 1, 42, BZ - 1], [BX + 1, 43.3, BZ + 1], ironMat);
      b.group('bucket_ore', [BX, 42, BZ], () => b.box('bucket_ore', [BX - 2.3, 41.8, BZ - 2.3], [BX + 2.3, 43, BZ + 2.3], oreMat));
    });
  }, [0, AT_HOPPER, 0]);

  // ---------------------------------------------------------------- NORTH: power socket and bus into the heater
  b.box('port_energy', [-7, 17, -24], [7, 31, -23.2], socketPort);
  b.box('terminal_box', [-6, 18, -23.2], [6, 30, -16], boxMat);
  for (const [i, x] of [[0, -4.5], [1, 2.5]]) {
    b.box(`ins#${i * 3 + 1}`, [x, 30, -21], [x + 2, 31.2, -19], ceramicMat);
    b.box(`ins#${i * 3 + 2}`, [x + 0.3, 31.2, -20.7], [x + 1.7, 32.4, -19.3], ceramicMat);
    b.box(`ins#${i * 3 + 3}`, [x, 32.4, -21], [x + 2, 33.6, -19], ceramicMat);
    b.box(`stud#${i + 1}`, [x + 0.5, 33.6, -20.5], [x + 1.5, 35, -19.5], verdMat);
  }
  b.box('lamp_glass', [-1.5, 30, -23], [1.5, 32, -21.4], lampOff);
  b.group('lamp', [0, 30, -22.2], () => b.box('lamp', [-1.6, 30.01, -23.1], [1.6, 32.1, -21.3], lampMat));
  b.box('bus#1', [-1.5, 5, -18.5], [1.5, 18, -16], verdMat);
  // the power cable comes in along the plinth from outside and climbs into the socket
  const rubberMat = mat('rubber', { all(d) { d.fill((x, y) => ['rubber', y % 4 === 0 ? 3 : x === 0 ? 1 : 2]); } }, { clean: true });
  b.box('cable#1', [-1.75, 3, -24], [1.75, 6.5, -22], rubberMat);
  b.box('cable#2', [-1.75, 6.5, -23.15], [1.75, 17, -21.2], rubberMat);
  for (const [i, y] of [8, 12].entries()) b.box(`bus#${i + 2}`, [-2, y, -19], [2, y + 1, -16.2], ceramicMat);

  // ---------------------------------------------------------------- SOUTH: heat window onto the coils, dial
  // a thick porthole onto the heater coils: a sight glass, not a door
  b.box('window#1', [-5, 5, 15], [-3, 15, 17.4], plateMat);
  b.box('window#2', [3, 5, 15], [5, 15, 17.4], plateMat);
  b.box('window#3', [-5.5, 15, 15.6], [5.5, 19.5, 17.2], lintelMat);
  b.box('window#4', [-3, 5, 15.6], [3, 7, 17.4], ironMat);
  b.box('window#5', [-3, 13, 15.6], [3, 15, 17.4], ironMat);
  b.box('window_glass', [-3, 7, 15.8], [3, 13, 16.6], glassMat);
  b.group('coils', [0, 7, 16.6], () => b.box('coils', [-3, 7, 16.6], [3, 13, 16.75], coilMat));
  for (const [i, x] of [[1, -7], [2, 6]]) b.box(`heater_term#${i}`, [x, 6, 14.6], [x + 1, 9, 15.8], ironMat);
  b.prism('dial#1', [0, 22, 14.9], 2.6, 0.8, 'z', ironMat, 12);
  b.prism('dial#2', [0, 22, 15.4], 2.1, 0.2, 'z', dialFace, 12);
  b.group('needle', [0, 22, 15.55], () => b.box('needle', [-0.4, 22, 15.5], [0.4, 24, 15.65], needleMat), [0, 0, 60]);

  // ---------------------------------------------------------------- EAST: tap spout, mould, output rack and port
  b.box('tap#1', [11.5, 24.5, -3], [13.5, 27.99, 3], ironMat);
  b.box('tap#2', [12.5, 25.5, -1.5], [19.5, 27, 1.5], mat('gun', { up(d) { d.fill((x, y) => ['gun', y === 0 || y === d.h - 1 ? 3 : 0]); }, side(d) { d.fill((x, y) => ['gun', y === 0 ? 4 : 2]); } }));
  b.group('stream', [18.8, 25.5, 0], () => b.box('stream', [18.3, 24, -0.6], [19.3, 25.5, 0.6], amberMat));
  for (const [i, [x, z]] of [[17, -9], [17, 7.5], [21.5, -9], [21.5, 7.5]].entries()) b.box(`bench#${i + 1}`, [x, 3, z], [x + 2, 21, z + 1.5], woodMat);
  b.box('bench#5', [17.2, 9, -7.5], [18.8, 10.5, 7.5], woodMat);
  b.box('bench#6', [21.7, 9, -7.5], [23.3, 10.5, 7.5], woodMat);
  b.box('bench#7', [16.5, 21, -9.5], [23.6, 22, 10.5], ironMat);
  b.box('mould', [16.8, 22, -7.5], [20.6, 24, 7.5], mouldMat);
  b.group('ingot_hot', [18.7, 23.6, 0], () => b.box('ingot_hot', [17.5, 23.4, -1.6], [19.9, 24.5, 1.6], amberMat));
  // the finished ingots wait in a stack at the front end of the rack, beside the port, where the 3/4 view sees them
  b.box('rack_ingot#1', [20.8, 22, 4.6], [23.6, 24, 9.4], ingotMat);
  b.box('rack_ingot#2', [21, 24, 4.9], [23.4, 26, 9.1], ingotMat);
  b.box('rack_ingot#3', [21.2, 26, 5.2], [23.2, 27.6, 8.8], ingotMat);
  b.box('rack#1', [20.8, 22, -9], [22.4, 31.5, -7.5], woodMat);
  b.box('rack#2', [20.8, 22, 9.5], [23.6, 29, 10.5], woodMat);
  b.box('rack#3', [20.8, 30, -7.5], [22.4, 31.5, -4], woodMat);
  b.box('port_out', [23.2, 20, -4], [24, 28, 4], outPort);

  // ---------------------------------------------------------------- SOUTH-EAST: slag spout and pot
  // the pot stands in front of the drum, right of the porthole, where the front view sees it
  b.box('slag_spout', [9.5, 14.3, 12.6], [12, 15.8, 21], mat('gun', { up(d) { d.fill((x, y) => ['crust', x === 0 || x === d.w - 1 ? 2 : 0]); }, side(d) { d.fill((x, y) => ['gun', y === 0 ? 4 : 2]); } }));
  b.box('slag_pot', [7.5, 3, 17.5], [14, 9, 23.8], potMat);
  b.box('slag#1', [7.9, 9, 17.9], [13.6, 10.5, 23.4], crustMat);
  b.box('slag#2', [8.8, 10.5, 18.8], [12.6, 12, 22.6], crustMat);
  b.box('slag#3', [9.6, 12, 19.4], [12, 13.5, 21.8], crustMat);
  b.box('slag#4', [7.11, 4.5, 19.8], [7.49, 9, 21.6], crustMat);
  b.box('slag#5', [14.01, 5.5, 20.2], [14.39, 9, 22], crustMat);
  b.group('slag_drip', [10.75, 14.3, 20.6], () => b.box('slag_drip', [10.25, 13.5, 20.1], [11.25, 14.3, 21.1], crustMat));

  // ---------------------------------------------------------------- animation
  const L = 8; // divides the website hero's 8 s loop
  const hide = [0.02, 0.02, 0.02], show = [1, 1, 1];
  const steady = (n = 13) => ({ scale: [...Array(n).keys()].map((q) => [q * L / (n - 1), q === 0 || q === n - 1 ? show : [0.94 + 0.08 * hsh(q, 1, 5), 0.9 + 0.12 * hsh(q, 2, 5), 1]]) });
  const swing = AT_MOUTH - AT_HOPPER;
  const k = (t) => +(t * 4 / 3).toFixed(3);
  const T = (frames) => frames.map(([t, v]) => [k(t), v]);
  const jib = { rotation: T([[0, [0, 0, 0]], [1.3, [0, 0, 0]], [2.6, [0, swing, 0]], [3.5, [0, swing, 0]], [4.8, [0, 0, 0]], [6, [0, 0, 0]]]) };
  const bucket = { position: T([[0, [0, 0, 0]], [0.4, [0, 0, 0]], [0.8, [0, -3, 0]], [1.1, [0, -3, 0]], [1.4, [0, 0, 0]], [6, [0, 0, 0]]]) };
  const load = { scale: T([[0, hide], [0.75, hide], [1.0, show], [2.7, show], [3.2, hide], [6, hide]]) };
  const stream = { scale: T([[0, hide], [3.0, hide], [3.2, show], [4.2, [1, 1.08, 1]], [4.4, hide], [6, hide]]) };
  const ingot = { scale: T([[0, hide], [3.3, hide], [4.2, show], [5.6, show], [5.8, hide], [6, hide]]) };
  const drip = { scale: T([[0, hide], [3.2, hide], [3.5, show], [4.3, [1, 0.7, 1]], [4.6, hide], [6, hide]]) };
  const needle = { rotation: T([[0, [0, 0, -118]], [1.5, [0, 0, -122]], [3, [0, 0, -116]], [4.5, [0, 0, -121]], [6, [0, 0, -118]]]) };
  b.anim('working', L, { jib, bucket, bucket_ore: load, coils: steady(), melt: { scale: [[0, show], [L, show]] }, lamp: { scale: [[0, show], [L, show]] }, stream, ingot_hot: ingot, slag_drip: drip, needle });
  // idle in game: nothing glows, the crane is parked off the heap, the dial reads cold
  const off = { scale: [[0, hide], [1, hide]] };
  b.anim('idle', 1, {
    jib: { rotation: [[0, [0, PARKED - AT_HOPPER, 0]], [1, [0, PARKED - AT_HOPPER, 0]]] },
    coils: off, melt: off, lamp: off, stream: off, ingot_hot: off, slag_drip: off, bucket_ore: off,
  });
}
