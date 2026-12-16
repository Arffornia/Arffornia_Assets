// Assembler, tier 1 (spec 028, owner pick C3 "walking beam", process sheet assembler.process.md).
// A small parts shop along the front, left to right: load rails under the input hopper, brick hearth tunnel open
// onto the firebox, belly-helve tilt hammer, orange lever-frame press with its closed magazine, tar tank in a pit,
// pusher into the out chute. One camshaft low along the back turns once per stop and carries every cam; a walking
// beam (one bar between split rails) steps the part. Footprint 3 x 2, front = +z.
import { addRamp, hsh } from '../pix.mjs';

// Lighter than L1's anthracite on purpose: the round-2 evaluator found the C3 renders too dark.
addRamp('ir', ['#231f1b', '#3d3730', '#5b534a', '#7f7567', '#a89c89'], { clusters: 0.035, streaks: 0.05, chips: 0.1, grime: 0.45 });
addRamp('stone', ['#35332f', '#55524c', '#77736b', '#9a958b', '#bfb9ad'], { clusters: 0.05 });
addRamp('sig', ['#5a200c', '#ad4314', '#e36a1e', '#f89034', '#ffc068'], { clusters: 0.03, chips: 0.12, grime: 0.45 });
addRamp('cu', ['#3e1a0f', '#7c381e', '#b85e31', '#dc854e', '#f4b47e'], { clusters: 0.05, streaks: 0.04, chips: 0.1 });
addRamp('soot', ['#100e0d', '#1f1b19', '#302926', '#443a33', '#5e4f43'], { clusters: 0.1 });
addRamp('brk', ['#3a1a10', '#68301d', '#904428', '#b25c36', '#d27e52']);
addRamp('wood', ['#3a2614', '#5e3f21', '#86602f', '#a87d41', '#cba062'], { streaks: 0.08 });
addRamp('ember', ['#3a1206', '#7e2608', '#c24c12', '#ea7e26', '#fbb860']);
addRamp('hotm', ['#4a1608', '#94300c', '#d25618', '#f28a2c', '#ffc05a']);
addRamp('bar', ['#2a2b2e', '#45474c', '#65686e', '#8a8e95', '#b4b8be']);
addRamp('ande', ['#3c3c37', '#5e5e57', '#84847a', '#a8a89e', '#cfcfc4']);
addRamp('slate', ['#14171b', '#252a31', '#3a414a', '#56606b', '#7d8792'], { clusters: 0.04 });
addRamp('tar', ['#0a0809', '#16100f', '#231916', '#382821', '#56402f']);

const DECK = 4, LZ = 8, WY = 12, XS = [-19, -10, -1, 8, 17], PITCH = 9;
const SY = 14, SZ = -6, L = 10, SEG = 2, DW = 1.4;
const BEAM_LIFT = 2.6, PART_LIFT = BEAM_LIFT - 0.6;
const HP = [18, -12.5], HELVE_UNDER = 16.5, HEAD = { x: [-4, 2], y: [13.8, 20.8], z: [5, 11] };
const TAPPET = { r: 4, w: 2.4, peaks: [4.62, 5.08] };
const T = { hot: 2.7, release: 4.15, latch: 5.12, ramDown: [6.5, 6.8], ramUp: [7.0, 7.3], gear: 7.15, tankUp: [8.5, 8.7], tankDown: [8.95, 9.1], push: [9.1, 9.35], pushBack: [9.4, 9.7], slide: [9.35, 9.7] };
const RAM_STROKE = 4.9, TANK_RISE = 7.6, PUSH_DEG = 35;

export const meta = {
  title: 'Assembler (walking beam)', note: 'Tier 1 parts shop: load, hearth, tilt hammer, press, tar dip, out. One camshaft, one part per 10 s.',
  footprint: [3, 2], height: 3, tier: 1,
  ports: [
    { id: 'in', kind: 'item', face: 'south', cell: [0, 1] },
    { id: 'out', kind: 'item', face: 'south', cell: [2, 0] },
    { id: 'fluid', kind: 'fluid', face: 'north', cell: [1, 0] },
    { id: 'fuel', kind: 'item', face: 'west', cell: [0, 0] },
  ],
  sources: [{ bone: 'line_shaft', why: 'turned by the drive cell D (the firebox engine of spec 028), back left' }],
  joints: {
    line_shaft: { type: 'revolute', axis: 'x' },
    helve: { type: 'revolute', axis: 'x' },
    press: { type: 'prismatic', axis: 'y' },
    pots: { type: 'prismatic', axis: 'y' },
    pusher: { type: 'revolute', axis: 'y' },
    beam: { type: 'free', why: 'walking beam: lift, step, lower, return, stepped by the drum groove' },
    piece: { type: 'free', respawn: true, why: 'the work piece: drops from the hopper, leaves by the out chute' },
    p_cold: { type: 'free', respawn: true, why: 'the cold bar billet, hidden once the hot state covers it' },
    p_hot: { type: 'free', respawn: true, why: 'the hot state of the work piece; flattens under the hammer' },
    p_gear: { type: 'free', respawn: true, why: 'the finished gear, appears when the press closes the ring on the cogwheel' },
  },
  lint: { allow: [
    { a: 'line_shaft#*', b: 'shaft_post*', check: 'overlap', why: 'the camshaft runs in its bearing posts' },
    { a: 'helve_pin*', b: 'helve*', check: 'overlap', why: 'the helve turns on its pin' },
    { a: 'press#*', b: 'press_guide*', check: 'overlap', why: 'the ram slides in the guide beam' },
    { a: 'pusher#*', b: 'pusher_pin*', check: 'overlap', why: 'the sweep arm turns on its vertical pin' },
    { a: 'pots#*', b: 'rail4*', check: 'overlap', why: 'the rails pass through slots and dip into the tar' },
    { a: 'piece*', b: 'pots#*', check: 'overlap', why: 'the part dips into the tar' },
    { a: 'p_*', b: 'pots#*', check: 'overlap', why: 'the part dips into the tar' },
    { a: 'p_*', b: 'piece*', check: 'overlap', why: 'states of the same work piece' },
    { a: 'p_*', b: 'p_*', check: 'overlap', why: 'states of the same work piece' },
    { a: 'piece*', b: 'rail4*', check: 'overlap', why: 'the pushed part tips over the rail edge onto the chute' },
    { a: 'p_*', b: 'rail4*', check: 'overlap', why: 'the pushed part tips over the rail edge onto the chute' },
    { a: 'piece*', b: 'out_chute*', check: 'overlap', why: 'the part tips onto the chute and slides into the port' },
    { a: 'p_*', b: 'out_chute*', check: 'overlap', why: 'the part tips onto the chute and slides into the port' },
  ] },
};
export const look = { glow: 0, bloom: 0 };
meta.fx = [{ id: 'chimney_smoke', kind: 'smoke', at: [-20, 42, -12.5], anims: ['working'], rise: 30, spread: 3, drift: 4, size: 1 }];

const range = (n) => [...Array(n).keys()];
const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
const seg = (t, a, b) => ease((t - a) / (b - a));
const near = (a, step, ph = 0) => { const m = (((a - ph) % step) + step) % step; return Math.min(m, step - m); };
const shaftDeg = (t) => (360 * t) / SEG;

// ------------------------------------------------------------------ motion laws (shared by geometry checks and keyframes)
// beam offset [dx, dy] at time t: return low during the first half second of each stop, lift-step-lower at its end
function beamAt(t) {
  const u = t - Math.floor(t / SEG) * SEG;
  if (u < 0.5) return [PITCH * (1 - seg(u, 0, 0.5)), 0];
  if (u < DW) return [0, 0];
  const v = u - DW;
  if (v < 0.1) return [0, BEAM_LIFT * seg(v, 0, 0.1)];
  if (v < 0.5) return [PITCH * seg(v, 0.1, 0.5), BEAM_LIFT];
  return [PITCH, BEAM_LIFT * (1 - seg(v, 0.5, 0.6))];
}
const PIECE_HOME = 9.716;
const squashAt = (t) => (t < T.release + 0.02 ? 1 : t < TAPPET.peaks[0] + 0.03 ? 0.7 : 0.45);
// work piece bottom-centre position (world) at time t
function pieceAt(t) {
  const k = Math.min(4, Math.floor(t / SEG)), u = t - k * SEG;
  // hidden, it waits flat on the load rail; it grows into the billet that drops from the hopper
  if (t >= PIECE_HOME) return [XS[0], WY, 5.4];
  if (t < 0.3) return [XS[0], WY, 5.4 + (LZ - 5.4) * seg(t, 0.04, 0.3)];
  if (k < 4 && u >= DW) { const [dx, dy] = beamAt(t); return [XS[k] + dx, WY + Math.max(0, dy - 0.6), LZ]; }
  if (k < 4) return [XS[k], WY, LZ];
  if (t < T.push[0]) return [XS[4], WY, LZ];
  if (t < T.push[1]) return [XS[4], WY, LZ + 3.5 * seg(t, ...T.push)];
  const v = seg(t, ...T.slide);
  return [XS[4] - v, WY - 3.8 * v, LZ + 3.5 + 2.6 * v];
}
const partTop = (t) => pieceAt(t)[1] + (t >= T.gear ? 2 : 1.8 * squashAt(t));

// Helve: lifted at its belly by two timber tappets on the camshaft, falling by its own weight. Lift angle a (deg, head
// up) is the smallest angle where the helve clears every tappet corner and the head rests on the work or the anvil.
const rad = (d) => (d * Math.PI) / 180;
function tappetCorners(phi) {
  const out = [];
  for (const [r, s] of [[TAPPET.r, -1], [TAPPET.r, 1], [TAPPET.r * 0.6, -1], [TAPPET.r * 0.6, 1]]) {
    const y = r, z = (s * TAPPET.w) / 2, a = rad(phi);
    out.push([y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)]);
  }
  return out;
}
// required lift so that the helve underside clears point (y, z) (world)
function liftFor([y, z]) {
  const g = (a) => (y - HP[0]) * Math.cos(rad(a)) - (z - HP[1]) * Math.sin(rad(a)) + (HP[0] - HELVE_UNDER);
  if (z <= HP[1] + 1 || g(-15) <= 0) return -15;
  let lo = -15, hi = 30; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (g(m) > 0) lo = m; else hi = m; }
  return hi;
}
const LOG_R = 2.2 / Math.cos(Math.PI / 8);
function camLift(t, phis) {
  let a = -15; const th = shaftDeg(t);
  for (const phi of phis) for (const [y, z] of tappetCorners(phi + th)) a = Math.max(a, liftFor([SY + y, SZ + z]));
  for (let q = 0; q < 16; q++) a = Math.max(a, liftFor([SY + LOG_R * Math.cos(rad(q * 22.5)), SZ + LOG_R * Math.sin(rad(q * 22.5))]));
  return a;
}
// head floor: the head's lowest bottom corner rests on the work (or the anvil jaws when there is no work)
function floorLift(top) {
  const low = (a) => Math.min(...HEAD.z.map((z) => HP[0] + (HEAD.y[0] - HP[0]) * Math.cos(rad(a)) + (z - HP[1]) * Math.sin(rad(a))));
  let lo = -15, hi = 30; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (low(m) < top) lo = m; else hi = m; }
  return hi;
}
// tappet angles such that each tappet lets go of the helve at its peak time
function solveTappets() {
  const peakOf = (phi) => { let best = -99, tb = 0; for (let q = 0; q <= 400; q++) { const t = (q / 400) * SEG; const a = camLift(t, [phi]); if (a > best) { best = a; tb = t; } } return { best, tb }; };
  const ref = peakOf(0);
  const phis = TAPPET.peaks.map((tp) => -shaftDeg(tp - ref.tb));
  return { phis, latch: ref.best };
}
const { phis: PHIS, latch: LATCH } = solveTappets();
function helveAt(t) {
  if (t < T.release || t > T.latch) return LATCH;
  const onAnvil = pieceAt(t)[0] > HEAD.x[0] - 2 && pieceAt(t)[0] < HEAD.x[1] + 2;
  return Math.min(LATCH, Math.max(floorLift(onAnvil ? partTop(t) : WY), camLift(t, PHIS)));
}

export function build(b, { mat: plainMat }) {
  const mat = (ramp, design, o = {}) => plainMat(ramp, design, { weather: 1, ...o });

  // ---------------------------------------------------------------- materials
  const stripes = (d, y) => d.fill((x, yy) => (yy >= y && yy < y + 2 ? ((x + yy) % 4 < 2 ? ['sig', 3] : ['ir', 0]) : null));
  const M = {
    // dark slate plinth with a copper edge, as on the L1 carousel, so the lighter machine reads on it
    deck: mat('slate', {
      top(d) { d.fill((x, y) => { const cx = x % 8, cy = (y + ((x >> 3) & 1) * 4) % 8; return cx === 7 || cy === 7 ? ['slate', 0] : hsh(x >> 1, y >> 1, 7) < 0.12 ? ['slate', 3] : null; }); d.rings(0, 0, d.w, d.h, [['slate', 0], ['cu', 2]]); },
      side(d) { d.fill((x, y) => ['slate', y === 0 ? 4 : x % 6 === 5 ? 0 : 1]); for (let x = 9; x < d.w; x += 16) d.rect(x, 0, 3, 2, 'cu', 3); },
    }),
    skirt: mat('slate', { side(d) { d.fill((x, y) => ['slate', y === 0 ? 4 : x % 6 === 5 ? 0 : 1]); for (let x = 9; x < d.w; x += 16) d.rect(x, 0, 3, 2, 'cu', 3); } }),
    pitFloor: mat('brk', { all(d) { d.courses(0, 0, d.w, d.h, 'brk', 3, 6); d.fill((x, y) => (hsh(x, y, 4) < 0.15 ? ['tar', 2] : null)); } }),
    brick: mat('brk', {
      all(d) { d.courses(0, 0, d.w, d.h, 'brk', 3, 6); d.fill((x, y) => { const row = (y / 3) | 0, xx = x + (row & 1 ? 3 : 0), h = hsh((xx / 6) | 0, row, d.seed); if (y % 3 === 2 || xx % 6 === 5) return null; return h < 0.1 ? ['soot', 3] : h > 0.88 ? ['brk', 4] : null; }); },
      top(d) { d.rect(0, 0, d.w, d.h, 'stone', 2); d.rings(0, 0, d.w, d.h, [['stone', 1]]); d.fill((x, y) => (hsh(x, y, 3) < 0.15 ? ['stone', 3] : null)); },
    }),
    // the hearth back wall: embers seen through the tunnel, painted only
    hearthBack: mat('brk', {
      all(d) { d.courses(0, 0, d.w, d.h, 'brk', 3, 6); },
      south(d) { d.fill((x, y) => { const t = (d.h - 1 - y) / Math.max(1, d.h - 1), h = hsh(x, y >> 1, 3); if (y < 2) return ['soot', 2]; return t < 0.45 ? ['ember', h < 0.45 ? 3 : h < 0.85 ? 2 : 4] : t < 0.75 ? ['ember', h < 0.4 ? 1 : 2] : ['soot', h < 0.5 ? 2 : 1]; }); for (let x = 1; x < d.w; x += 3) d.px(x, d.h - 1 - (x % 2), 'soot', 1); },
    }),
    roof: mat('brk', {
      all(d) { d.courses(0, 0, d.w, d.h, 'brk', 3, 6); },
      top(d) { d.rect(0, 0, d.w, d.h, 'stone', 2); d.rings(0, 0, d.w, d.h, [['stone', 1]]); stripes(d, d.h - 3); d.fill((x, y) => (y < d.h - 3 && hsh(x, y, 9) < 0.18 ? ['soot', 3] : null)); },
      down(d) { d.fill((x, y) => { const t = y / Math.max(1, d.h - 1), h = hsh(x, y, 2); return t < 0.45 ? ['ember', h < 0.5 ? 3 : 2] : t < 0.7 ? ['ember', h < 0.5 ? 2 : 1] : ['soot', h < 0.3 ? 3 : 2]; }); },
    }),
    ledge: mat('brk', { all(d) { d.courses(0, 0, d.w, d.h, 'brk', 3, 6); }, up(d) { d.fill((x, y) => (hsh(x, y, 5) < 0.45 ? ['ember', hsh(x, y, 6) < 0.5 ? 3 : 4] : ['soot', 2])); } }),
    iron: mat('ir', { all(d) { d.rings(0, 0, d.w, d.h, [['ir', 1], ['ir', 3]]); d.fill((x, y) => (x > 0 && y > 0 && x < d.w - 1 && y < d.h - 1 ? ['ir', (x + 2 * y) % 7 === 0 ? 3 : 2] : null)); if (d.w > 5) d.rivets(1, 1, d.w - 2, 'ir', { step: 3 }); } }),
    band: mat('ir', { side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : 2]); d.rivets(1, (d.h / 2) | 0, d.w - 2, 'ir', { step: 3 }); }, top(d) { d.inset(0, 0, d.w, d.h, 'ir'); d.rivets(1, 1, d.w - 2, 'ir', { step: 3 }); } }),
    door: mat('ir', { all(d) { d.rings(0, 0, d.w, d.h, [['cu', 3], ['ir', 1]]); if (d.w > 4 && d.h > 4) { d.rect(2, 2, d.w - 4, d.h - 4, 'soot', 1); for (let x = 2; x < d.w - 2; x += 2) d.vline(x, d.h - 4, 2, 'ember', hsh(x, 1, 2) < 0.5 ? 2 : 3); d.hline(2, 2, d.w - 4, 'ir', 3); } } }),
    wood: mat('wood', { all(d) { d.fill((x, y) => ['wood', y % 5 === 0 ? 1 : (x * 7 + y) % 11 === 0 ? 3 : (x + y * 3) % 13 === 0 ? 4 : 2]); d.rings(0, 0, d.w, d.h, [['wood', 0]]); }, top(d) { d.radial((r) => ['wood', (r | 0) % 2 ? 3 : 2]); d.rings(0, 0, d.w, d.h, [['wood', 0]]); } }),
    helve: mat('wood', { all(d) { d.fill((x, y) => ['wood', (y * 5 + (x >> 2)) % 9 === 0 ? 1 : (x + y) % 7 === 0 ? 4 : 3]); d.rings(0, 0, d.w, d.h, [['wood', 1]]); for (let x = 6; x < d.w - 2; x += 9) d.vline(x, 0, d.h, 'ir', 2); } }),
    head: mat('ir', { all(d) { d.rings(0, 0, d.w, d.h, [['ir', 0], ['ir', 4]]); d.fill((x, y) => (x > 0 && y > 0 && x < d.w - 1 && y < d.h - 1 ? ['ir', y === d.h - 2 ? 4 : (x + y) % 5 === 0 ? 1 : 0] : null)); }, down(d) { d.fill((x, y) => ['bar', (x + y) % 2 ? 4 : 3]); } }),
    anvil: mat('ir', { top(d) { d.fill((x, y) => ['bar', (x + y) % 3 === 0 ? 3 : 4]); d.rings(0, 0, d.w, d.h, [['ir', 2]]); }, side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : y === d.h - 1 ? 1 : 2]); if (d.w > 5) d.rivets(1, 2, d.w - 2, 'ir', { step: 3 }); } }),
    // the press: the house colour, so it never reads as part of the hammer
    sig: mat('sig', { all(d) { d.rings(0, 0, d.w, d.h, [['ir', 1], ['sig', 4]]); d.fill((x, y) => (x > 0 && y > 0 && x < d.w - 1 && y < d.h - 1 ? ['sig', (x + y) % 6 === 0 ? 1 : 2] : null)); if (d.w > 4) d.rivets(1, 1, d.w - 2, 'ir', { step: 3 }); } }, { grime: 0.15 }),
    magazine: mat('sig', {
      // a shut iron box with a sight slit: the cold cogwheels inside show as a steel edge
      side(d) { d.rings(0, 0, d.w, d.h, [['ir', 1], ['ir', 3]]); d.rect(1, 1, d.w - 2, d.h - 2, 'ir', 2); if (d.w > 4) { d.rect(2, 2, d.w - 4, 2, 'soot', 1); d.hline(2, 3, d.w - 4, 'bar', 4); } d.rivets(1, d.h - 2, d.w - 2, 'ir', { step: 2 }); },
      top(d) { d.rings(0, 0, d.w, d.h, [['ir', 1], ['ir', 3]]); d.rect(1, 1, d.w - 2, d.h - 2, 'ir', 2); d.px((d.w / 2) | 0, (d.h / 2) | 0, 'cu', 4); },
    }),
    drum: mat('ir', {
      top(d) { d.fill((x, y) => { const g = (x + 3 * y) % 14; return g === 0 || g === 1 ? ['soot', 2] : g === 2 ? ['ir', 4] : x % 12 === 11 ? ['ir', 1] : null; }); },
      side(d) { d.radial((r, a) => (r < 1.6 ? ['cu', 4] : r < 2.4 ? ['ir', 0] : near(a, 90, 45) < 8 ? ['sig', 3] : ['ir', (r | 0) % 2 ? 2 : 3])); },
    }),
    disk: mat('ir', {
      top(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : (x % 4 === 0 ? 1 : 2)]); },
      side(d) { d.radial((r, a) => (r < 1.6 ? ['cu', 4] : r < 2.4 ? ['ir', 0] : Math.abs(r - 3.2 - 0.6 * Math.sin(rad(a))) < 0.5 ? ['soot', 2] : near(a, 60, 30) < 6 && r > 4.5 ? ['sig', 3] : ['ir', 2])); },
    }),
    shaft: mat('ir', { top(d) { d.fill((x, y) => ['ir', x === 0 ? 4 : y % 4 === 0 ? 1 : 3]); }, side(d) { d.radial((r, a) => (r < 0.7 ? ['cu', 4] : near(a, 90) < 15 ? ['ir', 4] : ['ir', 2])); } }, { clean: true }),
    rail: mat('ir', { top(d) { d.fill((x, y) => ['bar', x % 3 === 0 ? 3 : 4]); }, side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : 2]); for (let x = 2; x < d.w - 1; x += 4) d.px(x, (d.h / 2) | 0, 'ir', 0); } }),
    beam: mat('ir', { side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : y === d.h - 1 ? 1 : 3]); for (let x = 4; x < d.w - 2; x += 9) d.vline(x, 1, d.h - 2, 'ir', 1); d.rivets(1, d.h - 2, d.w - 2, 'ir', { step: 4 }); }, top(d) { d.fill((x, y) => ['bar', x % 9 === 0 ? 2 : 4]); } }),
    tank: mat('ir', { side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : y === 1 ? 1 : (x + y) % 6 === 0 ? 2 : 3]); d.rivets(1, d.h - 2, d.w - 2, 'ir', { step: 3 }); d.fill((x, y) => (y > 1 && y < 4 && hsh(x, 0, 6) < 0.35 ? ['tar', 3] : null)); }, top(d) { d.fill(() => ['ir', 4]); } }),
    tar: mat('tar', { up(d) { d.fill((x, y) => ['tar', hsh(x, y, 2) < 0.08 ? 4 : (x + 2 * y) % 9 === 0 ? 3 : 1]); }, side(d) { d.fill(() => ['tar', 1]); } }, { clean: true }),
    cuPipe: mat('cu', { all(d) { d.fill((x, y) => ['cu', y === 0 || x === 0 ? 4 : y === d.h - 1 ? 1 : 2]); for (let x = 5; x < d.w; x += 8) d.vline(x, 0, d.h, 'cu', 0); } }),
    port: (face) => mat('ir', {
      [face](d) { d.rings(0, 0, d.w, d.h, [['cu', 3], ['ir', 1]]); d.rect(2, 2, d.w - 4, d.h - 4, 'soot', 1); d.hline(2, 2, d.w - 4, 'soot', 0); },
      side(d) { d.fill((x, y) => ['cu', y === 0 ? 4 : y === d.h - 1 ? 1 : 2]); },
    }),
    panel: mat('ir', { south(d) { d.rings(0, 0, d.w, d.h, [['ir', 1], ['ir', 3]]); d.rect(2, 1, d.w - 4, d.h - 2, 'sig', 2); d.rect(d.w / 2 - 2, 1, 4, 2, 'cu', 4); d.px(3, 1, 'cu', 4); d.px(d.w - 4, 1, 'cu', 4); }, side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : 1]); } }),
    hopper: mat('ir', {
      side(d) { d.rings(0, 0, d.w, d.h, [['ir', 1], ['ir', 3]]); if (d.w > 6 && d.h > 6) { d.plate(2, 2, d.w - 4, d.h - 4, 'sig'); d.rivets(3, d.h - 4, d.w - 6, 'ir', { step: 3 }); } },
      up(d) { d.rect(0, 0, d.w, d.h, 'soot', 1); for (let y = 2; y < d.h - 1; y += 3) d.fill((x, yy) => (yy === y && x > 0 && x < d.w - 1 ? ['bar', hsh(x >> 2, y, 1) < 0.5 ? 4 : 3] : yy === y + 1 && x > 0 && x < d.w - 1 ? ['bar', 1] : null)); d.rings(0, 0, d.w, d.h, [['ir', 3]]); },
    }),
    cold: mat('ir', { all(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : hsh(x, y, 8) < 0.3 ? 1 : 0]); d.hline(0, 0, d.w, 'bar', 4); } }, { clean: true }),
    bar: mat('bar', { all(d) { d.fill((x, y) => ['bar', y === 0 ? 4 : hsh(x, y, 8) < 0.3 ? 2 : 3]); } }, { clean: true }),
    hot: mat('hotm', { all(d) { d.fill((x, y) => ['hotm', y === 0 ? 4 : hsh(x, y, 9) < 0.3 ? 2 : 3]); } }, { clean: true }),
    steel: mat('bar', { all(d) { d.fill((x, y) => ['bar', y === 0 || x === 0 ? 4 : hsh(x, y, 4) < 0.25 ? 2 : 3]); d.rings(0, 0, d.w, d.h, [['bar', 1]]); }, top(d) { d.radial((r) => ['bar', r < 2 ? 1 : (r | 0) % 2 ? 2 : 4]); } }),
    ram: mat('bar', { all(d) { d.rings(0, 0, d.w, d.h, [['bar', 1], ['bar', 4]]); d.rect(2, 2, d.w - 4, d.h - 4, 'bar', 3); for (let y = 3; y < d.h - 2; y += 4) d.hline(2, y, d.w - 4, 'bar', 2); }, down(d) { d.fill((x, y) => ['bar', (x + y) % 2 ? 4 : 3]); } }),
    ande: mat('ande', { all(d) { d.fill((x, y) => ['ande', y === 0 ? 4 : (x + y) % 3 === 0 ? 2 : 3]); } }, { clean: true }),
  };

  // ---------------------------------------------------------------- plinth: stone deck with a brick-lined tar pit at stop 4
  const PIT = { x: [12.5, 22.3], z: [2.5, 13.5] };
  b.box('deck#1', [-24, 0, -16], [PIT.x[0], DECK, 15.4], M.deck);
  b.box('deck#2', [PIT.x[1], 0, -16], [24, DECK, 15.4], M.deck);
  b.box('deck#3', [PIT.x[0], 0, -16], [PIT.x[1], DECK, PIT.z[0]], M.deck);
  b.box('deck#4', [PIT.x[0], 0, PIT.z[1]], [PIT.x[1], DECK, 15.4], M.deck);
  b.box('pit_floor', [PIT.x[0], 0, PIT.z[0]], [PIT.x[1], 0.5, PIT.z[1]], M.pitFloor);
  b.box('skirt#1', [-24, 0, 15.4], [-6, DECK, 16], M.skirt);
  b.box('skirt#2', [6, 0, 15.4], [24, DECK, 16], M.skirt);
  b.box('controller', [-6, 0, 15.4], [6, DECK, 16], M.panel);

  // ---------------------------------------------------------------- D: firebox (drive cell), chimney stub, fire door = fuel port
  b.box('firebox', [-23.4, DECK, -16], [-8.5, 22, -1.5], M.brick);
  b.box('firebox_band', [-24, 22, -16], [-8, 23.5, -1], M.band);
  b.box('chimney', [-22.5, 23.5, -15], [-17.5, 40, -10], M.brick);
  b.box('chimney_cap', [-23, 40, -15.5], [-17, 42, -9.5], M.band);
  b.box('port_fuel', [-24, 5, -11], [-23.4, 11, -5], M.door);

  // ---------------------------------------------------------------- camshaft along the back, in three bearing posts
  for (const [x0, x1] of [[-7.5, -6], [1.5, 3], [23, 24]]) b.box(`shaft_post_${x0 < 0 ? 'w' : x0 < 10 ? 'm' : 'e'}`, [x0, DECK, SZ - 1.5], [x1, SY + 2, SZ + 1.5], M.iron);
  b.group('line_shaft', [0, SY, SZ], () => {
    b.prism('line_shaft', [7.7, SY, SZ], 1.4, 32.4, 'x', M.shaft, 8);
    // hammer: a timber log with two tappets
    b.prism('line_shaft', [-1, SY, SZ], 2.2, 2.4, 'x', M.wood, 8, { start: 5 });
    PHIS.forEach((phi, i) => b.box(`line_shaft#${9 + i}`, [-2.1, SY + 0.5, SZ - TAPPET.w / 2], [0.1, SY + TAPPET.r, SZ + TAPPET.w / 2], M.wood, { origin: [-1, SY, SZ], rotation: [phi, 0, 0] }));
    // press: grooved face disk; beam, tank and pusher: the program drum
    b.prism('line_shaft', [4.5, SY, SZ], 4, 1.5, 'x', M.disk, 12, { start: 11 });
    b.prism('line_shaft', [16.25, SY, SZ], 3.5, 13.5, 'x', M.drum, 12, { start: 17 });
  });

  // ---------------------------------------------------------------- the line: rails per stop, the walking beam between them
  const RZ = [[4.6, 6.2], [9.8, 11.4]];
  for (const [i, z] of RZ.entries()) b.box(`rail0#${i + 1}`, [XS[0] - 2.4, DECK, z[0]], [XS[0] + 2.4, WY, z[1]], M.rail);
  b.group('beam', [0, WY - 2, LZ], () => {
    b.box('beam#1', [-23, 8, 6.1], [12.1, 11.4, 9.9], M.beam);
    b.box('beam#2', [10.1, 6.4, -0.5], [12.1, 8.4, 6.1], M.iron);
    b.box('beam#3', [10.1, 6.4, -2.5], [12.1, 15, -0.5], M.iron);
  });

  // ---------------------------------------------------------------- 0 load: hopper on two legs, stock on top, a throat to the rails
  b.box('hopper', [-22, 18, 11], [-13.4, 27.5, 15.4], M.hopper);
  b.box('port_in', [-19.6, 21, 15.4], [-13.6, 27, 16], M.port('south'));
  b.box('hopper_throat', [-21, 15, 8], [-17, 18, 11.5], M.iron);
  b.box('hopper_leg', [-23.5, DECK, 12], [-22, 22, 15.4], M.iron);

  // ---------------------------------------------------------------- 1 hearth: brick tunnel, back wall open to the firebox (embers painted)
  const H0 = -13.5, H1 = -6.5;
  b.box('hearth_flue', [H0, DECK, -1.5], [-8.5, 23, 1], M.brick);
  b.box('hearth_back', [H0, DECK, 1], [H1, 21, 2.4], M.hearthBack);
  b.box('hearth_roof', [H0, 21, 1], [H1, 24, 13.5], M.roof);
  for (const [i, x0] of [H0, H1 - 1.2].entries()) b.box(`hearth_pier#${i + 1}`, [x0, DECK, 12.2], [x0 + 1.2, 21, 13.5], M.brick);
  b.box('hearth_lintel', [H0 - 0.3, 19.8, 13.5], [H1 + 0.3, 21.3, 14.1], M.band);
  for (const [i, z] of RZ.entries()) b.box(`hearth_ledge#${i + 1}`, [XS[1] - 2.4, DECK, z[0]], [XS[1] + 2.4, WY, z[1]], M.ledge);

  // ---------------------------------------------------------------- 2 hammer: anvil with a slot for the beam, helve between timber posts
  b.box('anvil_base', [-4.5, DECK, 3], [2.5, 7.5, 13], M.anvil);
  b.box('anvil#1', [-3.5, 7.5, 3.6], [1.5, WY, 6.2], M.anvil);
  b.box('anvil#2', [-3.5, 7.5, 9.8], [1.5, WY, 12.4], M.anvil);
  for (const [i, x0] of [-4.9, 0.7].entries()) b.box(`helve_post#${i + 1}`, [x0, 5.5, -14], [x0 + 2.2, 21, -11], M.wood);
  b.box('helve_sill', [-5.6, DECK, -14.8], [3.6, 5.5, -10.2], M.wood);
  b.box('helve_pin', [-5.2, HP[0] - 0.9, HP[1] - 0.9], [3.2, HP[0] + 0.9, HP[1] + 0.9], M.iron);
  b.group('helve', [-1, HP[0], HP[1]], () => {
    b.box('helve#1', [-2.6, HELVE_UNDER, -14.5], [0.6, HELVE_UNDER + 3, 10.5], M.helve);
    b.box('helve#2', [-2.8, HELVE_UNDER - 0.2, 2], [0.8, HELVE_UNDER + 3.2, 3.5], M.band);
    b.box('helve#4', [-2.75, HELVE_UNDER - 0.5, -14], [0.75, HELVE_UNDER + 3.5, -11], M.band);
    b.box('helve#3', [HEAD.x[0], HEAD.y[0], HEAD.z[0]], [HEAD.x[1], HEAD.y[1], HEAD.z[1]], M.head);
  });

  // ---------------------------------------------------------------- 3 press: orange frame, closed magazine as its front post, Scotch yoke
  for (const [i, z] of [[4, 6.2], [9.8, 12]].entries()) b.box(`bolster#${i + 1}`, [XS[3] - 2.5, DECK, z[0]], [XS[3] + 2.5, WY, z[1]], M.anvil);
  b.box('press_post', [6, DECK, -2.5], [10, 20, 1], M.sig);
  b.box('press_guide', [5.5, 20, -2.5], [10.5, 22.5, 10.5], M.sig);
  b.box('magazine', [5.5, DECK, 12.4], [10.5, 10.5, 15.4], M.magazine);
  b.group('press', [XS[3], 27.5, LZ], () => {
    b.box('press#1', [6, 18, 6], [10, 27.5, 10], M.ram);
    b.box('press#2', [6.5, 27.5, -9.5], [9.5, 30, 10.5], M.sig);
    b.box('press#3', [6.5, 17.5, -9.5], [8.5, 27.5, -8], M.iron);
    b.box('press#4', [5.3, 15.5, -9.5], [7.5, 17.5, -8], M.iron);
  });

  // ---------------------------------------------------------------- 4 bath: tar tank on a lifting yoke, rails through its wall, drum follower
  for (const [i, z] of RZ.entries()) {
    b.box(`rail4#${i + 1}`, [14, 11, z[0]], [22.5, WY, z[1]], M.rail);
    b.box(`rail4_post#${i + 1}`, [22.5, DECK, z[0]], [23.5, WY, z[1]], M.iron);
  }
  const TK = { x: [13, 21.8], z: [3, 13], y: [0.5, 6.9] };
  b.box('pot_guide', [21.8, DECK, -11.5], [23, 28, -9.6], M.iron);
  b.group('pots', [17, TK.y[0], LZ], () => {
    b.box('pots#1', [TK.x[0] + 0.8, TK.y[0], TK.z[0] + 0.8], [TK.x[1] - 0.8, 5.5, TK.z[1] - 0.8], M.tar);
    b.box('pots#2', [TK.x[0], TK.y[0], TK.z[0]], [TK.x[0] + 0.8, TK.y[1], TK.z[1]], M.tank);
    b.box('pots#3', [TK.x[0] + 0.8, TK.y[0], TK.z[0]], [TK.x[1] - 0.8, TK.y[1], TK.z[0] + 0.8], M.tank);
    b.box('pots#4', [TK.x[0] + 0.8, TK.y[0], TK.z[1] - 0.8], [TK.x[1] - 0.8, TK.y[1], TK.z[1]], M.tank);
    [[TK.z[0], RZ[0][0]], [RZ[0][1], RZ[1][0]], [RZ[1][1], TK.z[1]]].forEach(([z0, z1], i) => b.box(`pots#${5 + i}`, [TK.x[1] - 0.8, TK.y[0], z0], [TK.x[1], TK.y[1], z1], M.tank));
    b.box('pots#8', [21.8, 4.5, 6.4], [23, 19, 9.4], M.iron);
    b.box('pots#9', [21.8, 19, -9.7], [23, 21, 9.4], M.iron);
    b.box('pots#10', [21.8, 17.5, -9.7], [23, 19, -5], M.iron);
  });
  b.box('tar_pipe#1', [0, 9, -15.4], [13.2, 10.5, -13.9], M.cuPipe);
  b.box('tar_pipe#3', [13.2, DECK, -15.4], [14.7, 10.5, -13.9], M.cuPipe);
  b.box('tar_pipe#2', [13.2, DECK, -13.9], [14.7, DECK + 1.5, PIT.z[0]], M.cuPipe);
  b.box('port_fluid', [-3, 5, -16], [3, 11, -15.4], M.port('north'));

  // ---------------------------------------------------------------- out: sweep arm on a vertical pin, chute to O
  b.box('pusher_pin', [21.8, DECK, 0.8], [23.2, 15, 2.2], M.iron);
  b.group('pusher', [22.5, 13, 1.5], () => {
    b.box('pusher#1', [21.5, 12, 0.5], [23.5, 14.6, 2.5], M.iron);
    b.box('pusher#2', [13.5, 12.3, 1], [21.5, 14.3, 2.5], M.sig);
    b.box('pusher#3', [22, 13, -2.4], [23, 14.5, 0.5], M.iron);
  });
  b.box('out_chute', [12.5, 9, 12.8], [19.5, 10, 15.8], M.iron, { origin: [16, 9.5, 14.3], rotation: [30, 0, 0] });
  b.box('port_out', [13, 5, 15.4], [19, 11, 16], M.port('south'));
  b.box('out_chute_leg', [15.4, DECK, 13.8], [16.6, 9.1, 14.8], M.iron);

  // ---------------------------------------------------------------- the work piece (a steel gear): billet, hot billet, finished gear
  const P0 = [XS[0], WY, LZ];
  b.group('piece', P0, () => {
    b.group('p_cold', P0, () => b.box('p_cold#1', [P0[0] - 3.1, WY, LZ - 3.9], [P0[0] + 3.1, WY + 1.8, LZ + 3.9], M.cold));
    b.group('p_hot', P0, () => b.box('p_hot#1', [P0[0] - 3.15, WY, LZ - 3.95], [P0[0] + 3.15, WY + 1.85, LZ + 3.95], M.hot, { hide: ['down'] }));
    b.group('p_gear', P0, () => {
      b.prism('p_gear', [P0[0], WY + 1.04, LZ], 3.3, 2, 'y', M.steel, 8);
      for (let i = 0; i < 4; i++) b.box(`p_gear#${5 + i}`, [P0[0] - 4, WY + 0.12 + i * 0.01, LZ - 0.8], [P0[0] + 4, WY + 1.9 - i * 0.01, LZ + 0.8], M.steel, { origin: [P0[0], WY, LZ], rotation: [0, 22.5 + i * 45, 0] });
      b.prism('p_gear_hub', [P0[0], WY + 1.47, LZ], 1.8, 2.6, 'y', M.ande, 8);
    });
  });

  // ---------------------------------------------------------------- the working loop
  const S = range(L * 40 + 1).map((q) => q / 40);
  const tracks = {};
  tracks.line_shaft = { rotation: range(L * 8 + 1).map((q) => [q / 8, [shaftDeg(q / 8), 0, 0]]) };
  tracks.beam = { position: range(L * 20 + 1).map((q) => { const t = q / 20; const [dx, dy] = beamAt(t >= L ? 0 : t); return [t, [dx, dy, 0]]; }) };
  // keyframe only where the helve moves, plus the instant falls
  // the helve falls by its own weight: at most FALL degrees per 1/80 s (the head drops about 1.5 px a step)
  const FALL = 3.5, H80 = range(L * 80 + 1).map((q) => q / 80), ang = [];
  for (const t of H80) { const a = helveAt(Math.min(t, L - 1e-6)); ang.push(ang.length ? Math.max(a, ang[ang.length - 1] - FALL) : a); }
  const hk = [];
  ang.forEach((a, q) => { const keep = q === 0 || q === ang.length - 1 || Math.abs(a - ang[q - 1]) > 1e-4 || Math.abs(a - ang[q + 1]) > 1e-4; if (keep) hk.push([H80[q], [-a, 0, 0]]); });
  tracks.helve = { rotation: hk };
  tracks.press = { position: [[0, [0, 0, 0]], [T.ramDown[0], [0, 0, 0]], [T.ramDown[1], [0, -RAM_STROKE, 0]], [T.ramUp[0], [0, -RAM_STROKE, 0]], [T.ramUp[1], [0, 0, 0]], [L, [0, 0, 0]]] };
  tracks.pots = { position: [[0, [0, 0, 0]], [T.tankUp[0], [0, 0, 0]], [T.tankUp[1], [0, TANK_RISE, 0]], [T.tankDown[0], [0, TANK_RISE, 0]], [T.tankDown[1], [0, 0, 0]], [L, [0, 0, 0]]] };
  tracks.pusher = { rotation: [[0, [0, 0, 0]], [T.push[0], [0, 0, 0]], [T.push[1], [0, PUSH_DEG, 0]], [T.pushBack[0], [0, PUSH_DEG, 0]], [T.pushBack[1], [0, 0, 0]], [L, [0, 0, 0]]] };
  const ON = [1, 1, 1], OFF = [0.02, 0.02, 0.02], FLAT = [1, 0.05, 1], SLIM = [0.02, 0.02, 1];
  tracks.piece = {
    position: [...range(L * 20 + 1).map((q) => q / 20), PIECE_HOME - 0.004, PIECE_HOME].sort((a, z) => a - z).map((t) => { const p = pieceAt(Math.min(t, L - 1e-6)); return [t, [p[0] - P0[0], p[1] - P0[1], p[2] - P0[2]]]; }),
    scale: [[0, FLAT], [0.04, FLAT], [0.3, ON], [T.slide[0] + 0.05, ON], [T.slide[1], [0.3, 0.3, 0.3]], [T.slide[1] + 0.01, OFF], [PIECE_HOME + 0.01, OFF], [PIECE_HOME + 0.06, FLAT], [L, FLAT]],
  };
  const hotScale = (t) => [1 + (1 - squashAt(t)) * 0.5, squashAt(t), 1];
  tracks.p_hot = { scale: [[0, SLIM], [T.hot - 0.15, SLIM], [T.hot, ON], [T.release + 0.02, ON], [T.release + 0.03, hotScale(T.release + 0.1)], [TAPPET.peaks[0] + 0.03, hotScale(T.release + 0.1)], [TAPPET.peaks[0] + 0.04, hotScale(TAPPET.peaks[0] + 0.1)], [T.gear - 0.12, hotScale(TAPPET.peaks[0] + 0.1)], [T.gear, SLIM], [L, SLIM]] };
  tracks.p_cold = { scale: [[0, ON], [T.hot, ON], [T.hot + 0.1, SLIM], [PIECE_HOME - 0.02, SLIM], [PIECE_HOME + 0.08, ON], [L, ON]] };
  tracks.p_gear = { scale: [[0, SLIM], [T.gear - 0.12, SLIM], [T.gear, ON], [T.slide[0] + 0.1, ON], [T.slide[1] + 0.03, SLIM], [L, SLIM]] };
  b.anim('working', L, tracks);
  // idle: no work piece, every follower latched, the camshaft still
  b.anim('idle', 1, {
    helve: { rotation: [[0, [-LATCH, 0, 0]]] },
    piece: { position: [[0, [0, 0, 5.4 - LZ]]], scale: [[0, FLAT]] },
    p_hot: { scale: [[0, SLIM]] }, p_gear: { scale: [[0, SLIM]] },
  });
}
