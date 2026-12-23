// Assembler, tier 1 (spec 028, owner pick C3 "walking beam", process sheet assembler.process.md), v5 (open frames).
// A small parts shop along the front, left to right, one block per stop: load rails under the input hopper, brick
// hearth heated by the firebox flue, belly-helve tilt hammer, press, tar tank in a pit, then the out port. The line
// runs on a closed lower body and works under one stepped roof carried by a few iron portal frames (columns, girders,
// knee braces), so the stations and the beam show from every side. A Scotch-yoke steam engine on the firebox turns a
// pinion on the big gear of one camshaft low along the back. Two bevel pairs
// take the camshaft round to two cross shafts whose cranks carry the walking beam in a circle: up under the parts,
// one block forward, down, back. Two or three parts ride the line at once. Footprint 5 x 2, front = +z.
// Item display: the parts are locator bones item_slot_0..2 and item_out with no geometry of their own; the mod's
// block entity renderer draws the recipe's real ItemStacks on them. The preview_* children are review stand-ins
// that the GeckoLib export drops (tools/pix/geckolib.mjs).
import { addRamp, hsh } from '../pix.mjs';
import { teeth } from '../parts.mjs';
import { brick, chimney, floor, metal, pipe, port, rivets } from '../kit.mjs';

addRamp('ir', ['#1a1715', '#2c2824', '#423c36', '#5e564d', '#80766a'], { clusters: 0.035, streaks: 0.05, chips: 0.1, grime: 0.45 });
addRamp('stone', ['#35332f', '#55524c', '#77736b', '#9a958b', '#bfb9ad'], { clusters: 0.05 });
addRamp('sig', ['#5a200c', '#ad4314', '#e36a1e', '#f89034', '#ffc068'], { clusters: 0.03, chips: 0.12, grime: 0.45 });
addRamp('cu', ['#3e1a0f', '#7c381e', '#b85e31', '#dc854e', '#f4b47e'], { clusters: 0.05, streaks: 0.04, chips: 0.1 });
addRamp('soot', ['#100e0d', '#1f1b19', '#302926', '#443a33', '#5e4f43'], { clusters: 0.1 });
addRamp('brk', ['#3a1a10', '#68301d', '#904428', '#b25c36', '#d27e52']);
addRamp('wood', ['#3a2614', '#5e3f21', '#86602f', '#a87d41', '#cba062'], { streaks: 0.08 });
addRamp('ember', ['#3a1206', '#7e2608', '#c24c12', '#ea7e26', '#fbb860']);
addRamp('bar', ['#2a2b2e', '#45474c', '#65686e', '#8a8e95', '#b4b8be']);
addRamp('slate', ['#14171b', '#252a31', '#3a414a', '#56606b', '#7d8792'], { clusters: 0.04 });
addRamp('tar', ['#0a0809', '#16100f', '#231916', '#382821', '#56402f']);
// highlights on wet tar: the cool sky reflected, so the bath reads glossy rather than as black paint
addRamp('gloss', ['#0c0b0d', '#1d1b20', '#3b3a42', '#80808c', '#d9dbe4']);
addRamp('brass', ['#3d2a0c', '#6e5018', '#a37a2a', '#c9a043', '#ead07a'], { clusters: 0.04 });
// cherry-red heat: crimson body, yellow-white scale, so the hot part never reads as the orange livery
addRamp('cherry', ['#3a0408', '#8c0a12', '#d4161c', '#ff4632', '#fff3b0'], null, { glow: true });

// ------------------------------------------------------------------ layout (px; 16 px = 1 block)
const DECK = 3, LZ = 6, XS = [-32, -16, 0, 16, 32];
const CY = 14.5, SZ = -7.2, CR = 8;                      // camshaft and crank centre height, camshaft z, crank radius
const RAIL_H = 2.3, RT = CY + 3, RAIL_Z = [[0, 2], [10, 12]];         // rail top; the beam top meets it when the cranks are level
const CRANK_Z = [2.1, 4.9], BEAM_Z = [5, 8.4], BEAM_X = [XS[0] - 3, XS[3] + 3];
const CRANKS = [{ id: 'crank_a', x: -22.5 }, { id: 'crank_b', x: 8 }];
const ITEM = { w: 8, d: 11, h: 2 };                     // preview ingot: x, z, y
const SEG = 2.5, L = 2 * SEG;                           // one crank turn per step, two steps per loop
const TANK = { x: [26, 38], z: [-1, 12.9], y: [0.2, 6.4], rise: 14.9 };
const GEAR = { pitch: 2.6, tg: 12, tp: 6 };               // camshaft gear and drive pinion
GEAR.rg = (GEAR.tg * GEAR.pitch) / (2 * Math.PI); GEAR.rp = (GEAR.tp * GEAR.pitch) / (2 * Math.PI);
const GEAR_X = [-18.9, -17.1], PINION_Y = CY + GEAR.rg + GEAR.rp;
const HP = [20.8, -14.2], HELVE_TILT = 7, HEAD = { x: [-4, 4], y: [RT + ITEM.h, RT + ITEM.h + 5.5], z: [LZ - 4, LZ + 4] };
const WIPER = { r: 5, w: 2.4, x: [-1.3, 1.3] };
const RAM = { x: [9.8, 22.2], z: [-0.2, 12.2], h: 3, skirt: 2 };
// 1:1 bevel pairs: camshaft and cranks turn once per step; every cam strokes its tool once per step, idle when its
// stop is empty (the hammer alone has a latch that holds it up through an empty step)
const BEV = { R1: 2.2, R2: 2.2 }; BEV.dx = BEV.R2 + 0.4; BEV.dz = BEV.R1 + 0.4;
// the steam engine on the firebox: a Scotch-yoke single cylinder (like the press) on a crank disk of the pinion shaft
const ENG = { x: -14.3, er: 1.8, cyl: [33, 39.5] };
// the out slot: the gear tips off the front rail edge upright and drops between the rail and the port plate
const SLOT = { z: 13.2, drop: 9.6, gone: 660 };

// timeline in crank degrees over the two-turn loop: turn B (0-360) then turn A (360-720); the beam carries every
// part one stop during 0-180 of each turn and they rest during 180-360
const T = {
  drop: [205, 220, 255], release: 186, peaks: [280, 348],
  tank: [277, 324, 358, 402], push: [403, 433], gone: [433, 505],
  press: [672, 700, 705], squash: [0.8, 0.65],
};
const sec = (deg) => (deg / 360) * SEG;

export const meta = {
  title: 'Assembler (walking beam)', note: 'Tier 1 parts shop: load, hearth, tilt hammer, press, tar dip, out. Camshaft and cranked walking beam; two or three parts in flight.',
  footprint: [5, 2], height: 4, tier: 1, density: true,
  // in, fuel and fluid are declared by the kit; the bath fills the cell behind the out plate, so the kit's exit (10 px deep at least, 3 px free) does not fit
  ports: [{ id: 'out', kind: 'item', face: 'south', cell: [4, 0], block: 'item_output_port' }],
  contacts: [
    { a: 'crank_*', b: 'beam#*', why: 'the crank pins turn in the beam eyes' },
    { a: 'tank#7', b: 'preview_item_slot_2*', why: 'the part dips into the tar' },
  ],
  sources: [{ bone: 'drive', why: 'turned by the steam engine over the firebox, back left' }],
  gears: [{ a: 'g_drive', b: 'g_shaft', ra: GEAR.rp, rb: GEAR.rg, ta: GEAR.tp, tb: GEAR.tg }],
  drives: CRANKS.map((c) => ({ a: 'line_shaft', b: c.id, ratio: -1, via: 'bevel pair' })),
  joints: {
    drive: { type: 'revolute', axis: 'x' },
    line_shaft: { type: 'revolute', axis: 'x' },
    crank_a: { type: 'revolute', axis: 'z' },
    crank_b: { type: 'revolute', axis: 'z' },
    beam: { type: 'free', why: 'walking beam: carried in a circle by the crank pins, it lifts every part, steps it one block and sets it down' },
    helve: { type: 'revolute', axis: 'x' },
    press: { type: 'prismatic', axis: 'y' },
    tank: { type: 'prismatic', axis: 'y' },
    tank_lever: { type: 'revolute', axis: 'x' },
    pusher: { type: 'revolute', axis: 'y' },
    piston: { type: 'prismatic', axis: 'y' },
    preview_item_slot_2_tar: { type: 'free', light: true, item: true, respawn: true, why: 'review stand-in: the tar coat appears on the gear when the bath covers it' },
    preview_item_slot_0_hot: { type: 'free', light: true, item: true, respawn: true, why: 'review stand-in: the glow of the hot part' },
    preview_item_slot_1_hot: { type: 'free', light: true, item: true, respawn: true, why: 'review stand-in: the glow of the hot part' },
    ...Object.fromEntries([0, 1].map((i) => [`item_slot_${i}`, { type: 'free', item: true, respawn: true, why: 'locator: an input stack, from the hopper to the press; the two take turns, one loop half apart' }])),
    item_slot_2: { type: 'free', item: true, respawn: true, why: 'locator: the result stack rides press -> tar tank, then the pusher sends it into the out port' },
  },
  lint: { allow: [
    // motion through a static part: only where the moving part really runs in a bore of the static one
    { a: 'line_shaft#*', b: 'shaft_post*', check: 'clip', why: 'the camshaft turns in its bearing pedestals' },
    { a: 'crank_*', b: 'rail_wall', check: 'clip', why: 'each cross shaft turns in a bearing bored through the rail wall' },
    { a: 'helve_pin', b: 'helve#*', check: 'clip', why: 'the helve turns on its pin' },
    { a: 'piston#4', b: 'engine_*', check: 'clip', why: 'the piston rod runs through the gland into the cylinder' },
    { a: 'tank#7', b: 'rail*', check: 'clip', why: 'the tar rises around the rails: the tank end walls are slotted full height where the rails pass' },
    // moving parts against each other
    { a: 'drive#*', b: 'g_drive#*', check: 'overlap', why: 'the pinion is keyed on its stub shaft' },
    { a: 'line_shaft#*', b: 'g_shaft#*', check: 'overlap', why: 'the big gear is keyed on the camshaft' },
    { a: 'crank_*', b: 'beam#*', check: 'overlap', why: 'the crank pins turn in the beam eyes' },
    { a: 'helve#*', b: 'line_shaft#*', check: 'overlap', why: 'bind pose only (head on the part, shaft at 0): in every animated frame the wiper lifts the cleat and the sweep is clean' },
    { a: 'pusher#*', b: 'line_shaft#*', check: 'sweep', why: 'face cam and follower: the cam swings the pusher tail' },
    { a: 'preview_*', b: 'tank#*', check: 'overlap', why: 'the part dips into the tar' },
    { a: 'preview_item_slot_0*', check: 'floating', why: 'gravity feed: the part falls from the hopper throat onto the load rails' },
    { a: 'preview_item_slot_1*', check: 'floating', why: 'gravity feed: the part falls from the hopper throat onto the load rails' },
    { a: 'preview_item_slot_2*', check: 'floating', why: 'the finished part tips off the rail edge and slides down the chute into the out port' },
  ] },
};
export const look = { glow: 0, bloom: 0 };

const range = (n) => [...Array(n).keys()];
const rad = (d) => (d * Math.PI) / 180;
const ease = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
const seg = (x, a, b) => ease((x - a) / (b - a));
const near = (a, step, ph = 0) => { const m = (((a - ph) % step) + step) % step; return Math.min(m, step - m); };

// ------------------------------------------------------------------ motion laws (degrees of crank, 0-720)
// beam translation from the bind pose (cranks level, pins at the back of their stroke)
const beamAt = (deg) => [CR - CR * Math.cos(rad(deg)), CR * Math.sin(rad(deg))];
// a part resting at stop k, carried while the beam top is above the rails (0-180 of each turn)
const carried = (k, deg) => { const u = ((deg % 360) + 360) % 360; if (u >= 180) return [XS[k + 1], RT]; const [dx, dy] = beamAt(u); return [XS[k] + dx, RT + dy]; };
const fall = (deg) => { const u = Math.min(1, Math.max(0, (deg - T.drop[1]) / (T.drop[2] - T.drop[1]))); return u * u; };
const THROAT = [27.6, 31.98], START_Y = 29.6;
// each locator: p = [x, y, z] of its bottom centre, s = scale, r = pitch (deg). A part is always drawn at its full size:
// it appears inside the hopper throat, becomes the finished part inside the closed press die, and leaves below the out lip
const HID = [0.02, 0.02, 0.02];
// the hammer flattens the bar: what it loses in height it gains in length
const spread = (q) => 1 + (1 - q) * 1.1;
const PUSH_Z = 5.1, SWAP = 692, LOOP = 1440, HOT = [560, SWAP + 720];
// an input part lives two loops of the machine (four beam steps): hopper, hearth, hammer, press
function inputAt(deg) {
  if (deg < T.drop[0]) return { p: [XS[0], START_Y, LZ], s: HID };
  if (deg < T.drop[1]) return { p: [XS[0], START_Y, LZ], s: [1, 1, 1] };
  if (deg < T.drop[2]) return { p: [XS[0], START_Y + (RT - START_Y) * fall(deg), LZ], s: [1, 1, 1] };
  if (deg < 360) return { p: [XS[0], RT, LZ], s: [1, 1, 1] };
  if (deg < 720) { const [x, y] = carried(0, deg); return { p: [x, y, LZ], s: [1, 1, 1] }; }
  const d = deg - 720, q = d < T.release + 2 ? 1 : d < T.peaks[0] + 2 ? T.squash[0] : T.squash[1];
  if (d < SWAP) { const [x, y] = carried(d < 360 ? 1 : 2, d); return { p: [x, y, LZ], s: [spread(q), q, 1] }; }
  return { p: d < SWAP + 6 ? [XS[3], RT, LZ] : [XS[0], START_Y, LZ], s: HID };
}
const partAt = (deg) => (deg < 720 ? inputAt(deg + 720) : inputAt(deg - 720));
function resultAt(deg) {
  if (deg < 360) { const [x, y] = carried(3, deg); return { p: [x, y, LZ], s: [1, 1, 1] }; }
  if (deg < T.push[0]) return { p: [XS[4], RT, LZ], s: [1, 1, 1] };
  if (deg < T.push[1]) return { p: [XS[4], RT, LZ + PUSH_Z * seg(deg, T.push[0], T.push[1])], s: [1, 1, 1] };
  const chute = (deg) => {
    // tips upright over the front rail edge, drops full size into the slot behind the port plate, and shrinks only
    // once it is below the plate's top edge
    const u = Math.min(1, Math.max(0, (deg - T.gone[0]) / (T.gone[1] - T.gone[0]))), tip = Math.min(1, u / 0.4), fall = Math.max(0, (u - 0.4) / 0.6);
    const a = rad(90 * ease(tip)), back = RAIL_Z[1][1] - (LZ + PUSH_Z);
    const y = RT + back * Math.sin(a) - SLOT.drop * fall * fall, z = RAIL_Z[1][1] - back * Math.cos(a) + (SLOT.z - RAIL_Z[1][1]) * tip;
    return { p: [XS[4], y, z], s: [1, 1, 1], r: 90 * ease(tip) };
  };
  if (deg < SLOT.gone) return chute(deg);
  if (deg < SLOT.gone + 6) return { ...chute(deg), s: HID };
  return { p: [XS[3], RT, LZ], s: deg < SWAP ? HID : [1, 1, 1] };
}
const itemTop = (deg) => RT + ITEM.h * partAt(deg).s[1];

// ------------------------------------------------------------------ the helve (belly helve lifted by two wipers)
// The helve is built tilted HELVE_TILT degrees, head level on the part; lift a (deg) raises the head end further.
const shaftDeg = (deg) => deg;                          // the camshaft turns with the cranks, one turn per step
// the wiper as the lift sees it: two sides and a worn, rounded end (radius w/2), sampled densely
const WIPER_PTS = (() => {
  const h = WIPER.w / 2, out = [];
  for (let q = 0; q <= 8; q++) out.push([2 + ((WIPER.r - h - 2) * q) / 8, -h], [2 + ((WIPER.r - h - 2) * q) / 8, h]);
  for (let q = 0; q <= 12; q++) { const a = -Math.PI / 2 + (Math.PI * q) / 12; out.push([WIPER.r - h + h * Math.cos(a), h * Math.sin(a)]); }
  return out;
})();
function wiperCorners(phi) {
  const a = rad(phi);
  return WIPER_PTS.map(([y, z]) => [CY + y * Math.cos(a) - z * Math.sin(a), SZ + y * Math.sin(a) + z * Math.cos(a)]);
}
// The helve's lower envelope in its own frame (before the tilt, relative to the pivot): a cleat under the belly, its
// face sloped down toward the head, and the beam underside elsewhere. A wiper point is clear when it lies under it.
const CLEAT = { h: 2.6, z: [SZ - 4.5, SZ - 1.6], slope: 0 };
CLEAT.c = [-1.5 - CLEAT.h / 2, (CLEAT.z[0] + CLEAT.z[1]) / 2 - HP[1]];
const HELVE_SPAN = [-15 - HP[1], HEAD.z[1] + 1 - HP[1]];
function underside(lz) {
  const s = rad(CLEAT.slope), d = lz - CLEAT.c[1], hl = (CLEAT.z[1] - CLEAT.z[0]) / 2;
  return Math.abs(d) <= hl * Math.cos(s) ? Math.min(-1.5, CLEAT.c[0] - CLEAT.h / 2 / Math.cos(s) - d * Math.tan(s)) : -1.5;
}
function clearOf([y, z], a) {
  const b = rad(HELVE_TILT + a), dy = y - HP[0], dz = z - HP[1];
  const ly = dy * Math.cos(b) - dz * Math.sin(b), lz = dy * Math.sin(b) + dz * Math.cos(b);
  return lz < HELVE_SPAN[0] || lz > HELVE_SPAN[1] || ly <= underside(lz);
}
function liftFor(q) {
  if (clearOf(q, -20)) return -20;
  let lo = -20, hi = 70; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (clearOf(q, m)) hi = m; else lo = m; }
  return hi;
}
const LOG_R = 2.2 / Math.cos(Math.PI / 8);
function camLift(deg, phis) {
  let a = -20; const th = shaftDeg(deg);
  for (const phi of phis) for (const c of wiperCorners(phi + th)) a = Math.max(a, liftFor(c));
  for (let q = 0; q < 16; q++) a = Math.max(a, liftFor([CY + LOG_R * Math.cos(rad(q * 22.5)), SZ + LOG_R * Math.sin(rad(q * 22.5))]));
  return a;
}
// the head's lowest bottom corner rests on the part (or on the anvil when no part is there)
function floorLift(top) {
  const low = (a) => Math.min(...HEAD.z.map((z) => HP[0] + (HEAD.y[0] - HP[0]) * Math.cos(rad(a)) + (z - HP[1]) * Math.sin(rad(a))));
  let lo = -20, hi = 50; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (low(m) < top) lo = m; else hi = m; }
  return hi;
}
// Wiper 1 is phased so it slips off the cleat (the blow) at T.peaks[0]; wiper 2 so its highest lift, where the latch
// catches the helve again, falls on T.peaks[1].
function solveWipers() {
  let max = -99, atMax = 0, drop = 0, atDrop = 0, prev = camLift(0, [0]);
  for (let q = 1; q <= 720; q++) {
    const d = q / 2, a = camLift(d, [0]);
    if (a > max) { max = a; atMax = d; }
    if (prev - a > drop) { drop = prev - a; atDrop = d; }
    prev = a;
  }
  return { phis: [shaftDeg(atDrop - T.peaks[0]), shaftDeg(atMax - T.peaks[1])], latch: max };
}
const { phis: PHIS, latch: LATCH } = solveWipers();
function helveAt(deg) {
  if (deg < T.release || deg > T.peaks[1] + 1) return LATCH;
  return Math.min(LATCH, Math.max(floorLift(itemTop(deg)), camLift(deg, PHIS)));
}


export function build(b, { mat: plainMat }) {
  const mat = (ramp, design, o = {}) => plainMat(ramp, design, { weather: 1, ...o });

  // ---------------------------------------------------------------- materials
  const stripes = (d, y) => d.fill((x, yy) => (yy >= y && yy < y + 2 ? ((x + yy) % 4 < 2 ? ['sig', 3] : ['ir', 0]) : null));
  // faces 3 texels or narrower: a lit edge, wear and a collar every 6 texels along the long side
  const narrow = (d, ramp) => {
    const long = d.h >= d.w;
    d.fill((x, y) => {
      const u = long ? y : x, v = long ? x : y, n = long ? d.w : d.h, h = hsh(x, y, d.seed + 31);
      if (u % 10 === 8) return [ramp, 0];
      if (h < 0.05) return [ramp === 'sig' ? 'ir' : ramp, 2];
      return [ramp, v === 0 ? 4 : v === n - 1 ? 1 : h > 0.85 ? 3 : 2];
    });
  };
  // flat signal-orange paint: a lit top edge, a shaded bottom edge and nothing dark inside, so no speckle reads as a face
  const paintFace = (d, bolts = true) => {
    d.fill((x, y) => ['sig', y === 0 ? 4 : y === d.h - 1 ? 1 : x === 0 ? 3 : x === d.w - 1 ? 1 : hsh(x >> 1, y, d.seed + 3) < 0.05 ? 3 : 2]);
    if (bolts && d.w >= 8 && d.h >= 8) for (const [x, y] of [[1, 1], [d.w - 2, 1], [1, d.h - 2], [d.w - 2, d.h - 2]]) { d.px(x, y, 'ir', 3); }
  };
  const paint = (design = {}) => plainMat('sig', { all(d) { if (d.w <= 3 || d.h <= 3) { d.fill((x, y) => ['sig', (d.h >= d.w ? x : y) === 0 ? 4 : 2]); return; } paintFace(d); }, ...design }, { clean: true });
  // the roof deck: dark riveted iron with an orange trim, so the orange beam and the press stand out below it. The trim
  // ring runs only on the edges named outer, so the plates split round the stack openings still read as one deck;
  // `open` lists the edges (n, s, e, w) that meet another plate
  const hoodMat = (open) => mat('ir', {
    side(d) {
      d.fill((x, y) => ['ir', y === 0 ? 4 : y === d.h - 1 ? 0 : (x + 2 * y) % 11 === 0 ? 3 : 2]);
      if (d.h < 3) return;
      d.hline(0, 1, d.w, 'sig', 3); d.hline(0, 2, d.w, 'sig', d.h > 4 ? 3 : 1);
      if (d.h > 5) d.hline(0, 3, d.w, 'sig', 1);
      for (let x = 0; x < d.w; x += 16) d.vline(x, 1, d.h - 2, 'ir', 0);
    },
    up(d) {
      d.fill((x, y) => ['ir', (x % 16 === 0 || y % 12 === 0) ? 1 : (x % 16 === 1 || y % 12 === 1) ? 3 : 2]);
      for (let y = 2; y < d.h; y += 12) d.rivets(3, y, d.w - 4, 'ir', { step: 4, phase: 1 });
      d.fill((x, y) => {
        const k = Math.min(...[[!open.includes('w'), x], [!open.includes('e'), d.w - 1 - x], [!open.includes('n'), y], [!open.includes('s'), d.h - 1 - y]].filter(([t]) => t).map(([, v]) => v));
        return k === 0 ? ['sig', 3] : k === 1 ? ['sig', 1] : null;
      });
      for (let x = 40; x < d.w - 12; x += 48) d.vent(x, 4, 10, 6, 'ir');
    },
    down(d) { d.fill((x, y) => ['ir', y % 4 === 0 || x % 16 === 0 ? 0 : 1]); },
  });
  const M = {
    deck: mat('slate', {
      top(d) { d.fill((x, y) => { const cx = x % 8, cy = (y + ((x >> 3) & 1) * 4) % 8; return cx === 7 || cy === 7 ? ['slate', 0] : hsh(x >> 1, y >> 1, 7) < 0.12 ? ['slate', 3] : null; }); d.rings(0, 0, d.w, d.h, [['slate', 0], ['cu', 2]]); },
      side(d) { d.fill((x, y) => ['slate', y === 0 ? 4 : x % 6 === 5 ? 0 : 1]); for (let x = 9; x < d.w; x += 16) d.rect(x, 0, 3, 2, 'cu', 3); },
    }),
    // embers on the back wall and under the crown of the hearth: bright at the bottom, sooty at the top
    embers: plainMat('soot', { all(d) { d.fill((x, y) => { const t = 1 - y / Math.max(1, d.h - 1), h = hsh(x >> 1, y >> 1, 3); return t < 0.25 ? ['hot', h < 0.5 ? 3 : 4] : t < 0.5 ? ['ember', h < 0.45 ? 3 : 2] : t < 0.75 ? ['ember', h < 0.5 ? 1 : 2] : ['soot', h < 0.3 ? 3 : 2]; }); } }, { clean: true }),
    iron: mat('ir', {
      all(d) {
        if (d.w <= 3 || d.h <= 3) { narrow(d, 'ir'); return; }
        d.rings(0, 0, d.w, d.h, [['ir', 1], ['ir', 3]]);
        d.fill((x, y) => { if (!(x > 0 && y > 0 && x < d.w - 1 && y < d.h - 1)) return null; const h = hsh(x, y, d.seed + 9); return h < 0.1 ? ['ir', 4] : h > 0.9 ? ['ir', 1] : ['ir', (x + 2 * y) % 7 === 0 ? 3 : 2]; });
        if (d.h > 2 * d.w) for (let y = 4; y < d.h - 2; y += 6) d.hline(0, y, d.w, 'ir', 0);
        if (d.w > 5) d.rivets(1, 1, d.w - 2, 'ir', { step: 3 });
      },
    }),
    band: mat('ir', { side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : hsh(x, y, 12) < 0.2 ? 3 : (x >> 1) % 3 === 0 ? 1 : 2]); d.rivets(1, (d.h / 2) | 0, d.w - 2, 'ir', { step: 3 }); }, top(d) { d.inset(0, 0, d.w, d.h, 'ir'); d.rivets(1, 1, d.w - 2, 'ir', { step: 3 }); } }),
    door: mat('ir', { all(d) { d.rings(0, 0, d.w, d.h, [['cu', 3], ['ir', 1]]); if (d.w > 4 && d.h > 4) { d.rect(2, 2, d.w - 4, d.h - 4, 'soot', 1); for (let x = 2; x < d.w - 2; x += 2) d.vline(x, d.h - 4, 2, 'ember', hsh(x, 1, 2) < 0.5 ? 2 : 3); d.hline(2, 2, d.w - 4, 'ir', 3); } } }),
    wood: mat('wood', { all(d) { d.fill((x, y) => { const k = hsh(x >> 1, y >> 2, d.seed + 1); return ['wood', k < 0.08 ? 0 : x % 3 === 0 ? 1 : (x * 7 + y) % 11 === 0 ? 3 : (x + y * 3) % 13 === 0 ? 4 : 2]; }); d.rings(0, 0, d.w, d.h, [['wood', 0]]); if (d.h > 8) for (let y = 3; y < d.h - 1; y += 8) d.hline(0, y, d.w, 'ir', 2); }, top(d) { d.radial((r) => ['wood', (r | 0) % 2 ? 3 : 2]); d.rings(0, 0, d.w, d.h, [['wood', 0]]); } }),
    helve: mat('wood', { all(d) { d.fill((x, y) => ['wood', (y * 5 + (x >> 2)) % 9 === 0 ? 1 : (x + y) % 7 === 0 ? 4 : 3]); d.rings(0, 0, d.w, d.h, [['wood', 1]]); for (let x = 6; x < d.w - 2; x += 9) d.vline(x, 0, d.h, 'ir', 2); } }),
    // the hammer head: bright forged steel with an orange band, so it reads against the line from every side
    head: mat('bar', {
      all(d) { d.fill((x, y) => (y === 0 || x === 0 ? ['bar', 4] : y >= d.h - 2 ? ['bar', y === d.h - 1 ? 4 : 3] : x === d.w - 1 ? ['ir', 1] : ['ir', (x + 2 * y) % 7 === 0 ? 4 : 3])); if (d.h >= 8) d.fill((x, y) => (y === 2 || y === 3 ? ['sig', y === 2 ? 4 : 2] : null)); },
      up(d) { d.fill((x, y) => (x === 0 || y === 0 ? ['bar', 4] : ['ir', (x + y) % 4 === 0 ? 2 : 3])); },
      down(d) { d.fill((x, y) => ['bar', (x + y) % 2 ? 4 : 3]); },
    }, { clean: true }),
    anvil: mat('ir', { top(d) { d.fill((x, y) => ['bar', (x + y) % 3 === 0 ? 3 : 4]); d.rings(0, 0, d.w, d.h, [['ir', 2]]); }, side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : y === d.h - 1 ? 1 : 2]); if (d.w > 5) d.rivets(1, 2, d.w - 2, 'ir', { step: 3 }); } }),
    sig: paint(),
    // the walking beam: bright house orange with iron caps, so the part's carrier reads from across the room
    beam: plainMat('sig', {
      side(d) { d.fill((x, y) => ['sig', y === 0 ? 4 : y === d.h - 1 ? 1 : 3]); for (let x = 3; x < d.w - 1; x += 8) d.vline(x, 0, d.h, 'ir', 1); d.rivets(1, d.h - 2, d.w - 2, 'ir', { step: 4 }); },
      top(d) { d.fill((x, y) => ['bar', x % 8 === 0 ? 2 : 4]); d.rings(0, 0, d.w, d.h, [['ir', 1]]); },
    }, { clean: true }),
    crank: mat('ir', { side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : y === d.h - 1 ? 1 : 3]); d.rivets(1, (d.h / 2) | 0, d.w - 2, 'ir', { step: 3 }); }, top(d) { d.fill((x, y) => ['sig', x % 4 === 0 ? 2 : 3]); d.rings(0, 0, d.w, d.h, [['ir', 1]]); } }),
    hub: mat('ir', { side(d) { d.radial((r, a) => (r < 1 ? ['cu', 4] : near(a, 90, 45) < 14 ? ['sig', 3] : ['ir', (r | 0) % 2 ? 2 : 3])); }, top(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : 2]); } }),
    bevel: mat('brass', { side(d) { d.radial((r, a) => (r < 1 ? ['ir', 1] : r > d.w / 2 - 1.2 ? ['brass', near(a, 30) < 8 ? 4 : 1] : ['brass', (r | 0) % 2 ? 2 : 3])); }, top(d) { d.fill((x) => ['brass', x % 2 ? 1 : 4]); } }),
    gearBody: mat('ir', { side(d) { d.radial((r, a) => (r < 1.2 ? ['cu', 4] : r < 2 ? ['ir', 0] : near(a, 60, 30) < 9 && r < d.w / 2 - 1.5 ? ['soot', 2] : ['ir', (r | 0) % 2 ? 2 : 3])); }, top(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : 2]); } }),
    tooth: mat('bar', { all(d) { d.fill((x, y) => ['bar', y === 0 ? 4 : (x + y) % 3 === 0 ? 2 : 3]); } }, { clean: true }),
    disk: mat('ir', {
      top(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : (x % 4 === 0 ? 1 : 2)]); },
      side(d) { d.radial((r, a) => (r < 1.6 ? ['cu', 4] : r < 2.4 ? ['ir', 0] : near(a, 60, 30) < 6 && r > 4 ? ['sig', 3] : ['ir', 2])); },
    }),
    cam: mat('ir', { top(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : 2]); }, side(d) { d.radial((r, a) => (r < 1 ? ['cu', 4] : near(a, 180, 0) < 25 ? ['bar', 4] : ['ir', (r | 0) % 2 ? 2 : 3])); } }),
    shaft: mat('ir', { top(d) { d.fill((x, y) => ['ir', x === 0 ? 4 : y % 4 === 0 ? 1 : 3]); for (let x = 7; x < d.w; x += 12) d.vline(x, 0, d.h, 'cu', 3); }, side(d) { d.radial((r, a) => (r < 0.7 ? ['cu', 4] : near(a, 90) < 15 ? ['ir', 4] : ['ir', 2])); } }, { clean: true }),
    rail: mat('ir', {
      top(d) { d.fill((x, y) => ['bar', hsh(x, y, 4) < 0.12 ? 2 : x % 3 === 0 ? 3 : 4]); },
      side(d) {
        d.fill((x, y) => ['ir', y === 0 ? 4 : hsh(x, y, d.seed + 5) < 0.14 ? 1 : (x >> 2) % 2 ? 2 : 3]);
        for (let x = 5; x < d.w - 3; x += 12) { d.rect(x, 0, 4, d.h, 'ir', 1); d.px(x + 1, (d.h / 2) | 0, 'ir', 4); d.px(x + 2, (d.h / 2) | 0, 'ir', 4); }
      },
      down(d) { d.fill((x, y) => ['ir', (x + y) % 4 === 0 ? 0 : 1]); },
    }),
    tank: mat('ir', { side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : y === 1 ? 3 : y === 2 ? 1 : (x + y) % 6 === 0 ? 2 : 3]); d.rivets(1, d.h - 2, d.w - 2, 'ir', { step: 3 }); d.fill((x, y) => (y > 1 && y < 4 && hsh(x, 0, 6) < 0.35 ? ['tar', 3] : null)); }, top(d) { d.fill((x) => ['ir', x % 3 ? 4 : 3]); } }),
    // wet tar: near black with a sharp reflected streak and a lit meniscus along the walls
    tar: plainMat('tar', {
      up(d) {
        const c = d.w * 0.42, c2 = d.w * 0.8;
        d.fill((x, y) => {
          const u = x + y * 0.5, e = Math.abs(u - c), e2 = Math.abs(u - c2);
          if (e < 0.8) return ['gloss', 4];
          if (e < 2) return ['gloss', 3];
          if (e2 < 0.6 && y > 1 && y < d.h - 2) return ['gloss', 3];
          if (x === 0 || y === 0) return ['tar', 3];
          if (e < 3.5) return ['gloss', 2];
          return ['tar', hsh(x >> 1, y >> 1, 2) < 0.12 ? 2 : 1];
        });
        for (const [x, y] of [[2, d.h - 3], [d.w - 4, 2], [(d.w / 2) | 0, d.h - 2]]) d.px(x, y, 'gloss', 4);
      },
      side(d) { d.fill((x, y) => ['tar', y === 0 ? 3 : 1]); },
    }, { clean: true }),
    cuPipe: mat('cu', { all(d) { d.fill((x, y) => ['cu', y === 0 || x === 0 ? 4 : y === d.h - 1 ? 1 : 2]); for (let x = 5; x < d.w; x += 8) d.vline(x, 0, d.h, 'cu', 0); } }),
    port: (face) => mat('ir', {
      [face](d) { d.rings(0, 0, d.w, d.h, [['cu', 3], ['ir', 1]]); d.rect(2, 2, d.w - 4, d.h - 4, 'soot', 1); d.hline(2, 2, d.w - 4, 'soot', 0); },
      side(d) { d.fill((x, y) => ['cu', y === 0 ? 4 : y === d.h - 1 ? 1 : 2]); },
    }),
    panel: mat('ir', { south(d) { d.rings(0, 0, d.w, d.h, [['ir', 1], ['ir', 3]]); d.rect(2, 1, d.w - 4, d.h - 2, 'sig', 2); d.rect(d.w / 2 - 2, 1, 4, 2, 'cu', 4); d.px(3, 1, 'cu', 4); d.px(d.w - 4, 1, 'cu', 4); }, side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : 1]); } }),
    hopper: plainMat('ir', {
      side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : y === d.h - 1 ? 0 : 2]); d.rings(0, 0, d.w, d.h, [['ir', 1], ['ir', 3]]); if (d.w > 6 && d.h > 6) { paintFace(d.sub(2, 2, d.w - 4, d.h - 4), false); d.hline(2, d.h - 3, d.w - 4, 'ir', 1); } },
      up(d) { d.rect(0, 0, d.w, d.h, 'soot', 1); for (let y = 2; y < d.h - 1; y += 3) d.fill((x, yy) => (yy === y && x > 0 && x < d.w - 1 ? ['bar', hsh(x >> 2, y, 1) < 0.5 ? 4 : 3] : yy === y + 1 && x > 0 && x < d.w - 1 ? ['bar', 1] : null)); d.rings(0, 0, d.w, d.h, [['ir', 3]]); },
    }, { clean: true }),    ram: mat('bar', { all(d) { d.rings(0, 0, d.w, d.h, [['bar', 1], ['bar', 4]]); d.rect(2, 2, d.w - 4, d.h - 4, 'bar', 3); for (let y = 3; y < d.h - 2; y += 4) d.hline(2, y, d.w - 4, 'bar', 2); }, down(d) { d.fill((x, y) => ['bar', (x + y) % 2 ? 4 : 3]); } }),
    shelf: mat('ir', { top(d) { d.fill((x, y) => ['bar', (x + y) % 4 === 0 ? 2 : 3]); d.rings(0, 0, d.w, d.h, [['ir', 1]]); }, side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : 2]); } }),
    // review stand-ins only (dropped from the GeckoLib export): a blister-steel bar and the finished steel gear
    ingot: mat('bar', { all(d) { d.fill((x, y) => ['bar', y === 0 ? 4 : hsh(x, y, 8) < 0.3 ? 3 : 4]); d.rings(0, 0, d.w, d.h, [['bar', 2]]); }, top(d) { d.fill((x, y) => ['bar', hsh(x, y, 5) < 0.15 ? 3 : 4]); d.hline(0, 0, d.w, 'cu', 4); d.rings(0, 0, d.w, d.h, [['bar', 2]]); } }, { clean: true }),
    // after the hearth the part is red hot until the press: the colour tracks it along the line
    hotIngot: mat('cherry', {
      all(d) { d.fill((x, y) => ['cherry', y === 0 ? 4 : hsh(x, y, 8) < 0.2 ? 1 : 2]); d.rings(0, 0, d.w, d.h, [['cherry', 0]]); },
      top(d) { d.fill((x, y) => { const h = hsh(x, y, 5); return ['cherry', h < 0.22 ? 4 : h < 0.4 ? 3 : h > 0.9 ? 0 : 2]; }); d.rings(0, 0, d.w, d.h, [['cherry', 1]]); },
    }, { clean: true }),
    engine: mat('brass', {
      side(d) { d.fill((x, y) => ['brass', y === 0 ? 4 : y === d.h - 1 ? 0 : y % 4 === 1 ? 1 : x === 0 ? 3 : 2]); for (let x = 1; x < d.w - 1; x += 3) { d.px(x, 1, 'ir', 1); d.px(x, d.h - 2, 'ir', 1); } },
      top(d) { d.fill((x, y) => ['ir', x === 0 || y === 0 || x === d.w - 1 || y === d.h - 1 ? 1 : 2]); d.rect(1, 1, 2, 2, 'brass', 4); },
    }),
    flywheel: mat('sig', { side(d) { d.radial((r, a) => (r < 0.8 ? ['cu', 4] : r > d.w / 2 - 0.9 ? ['ir', (a | 0) % 45 < 22 ? 1 : 2] : near(a, 90, 0) < 14 ? ['sig', 3] : ['soot', 1])); }, top(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : 2]); } }),
    tarGear: plainMat('tar', { all(d) { d.fill((x, y) => (y === 0 ? ['gloss', 3] : ['tar', hsh(x, y, 11) < 0.2 ? 3 : 1])); }, top(d) { d.radial((r, a) => (r < 1.2 ? ['tar', 0] : near(a, 90, 30) < 12 && r > 1.6 ? ['gloss', r > 2.6 ? 4 : 3] : ['tar', (r | 0) % 2 ? 2 : 1])); } }, { clean: true }),
    link: mat('brass', { all(d) { d.fill((x, y) => ['brass', y === 0 || x === 0 ? 4 : y === d.h - 1 ? 1 : (x + y) % 5 === 0 ? 3 : 2]); if (d.w > 4) d.rivets(1, 1, d.w - 2, 'ir', { step: 3 }); } }),
    tarSaddle: mat('ir', {
      top(d) { d.fill((x, y) => { const h = hsh(x, y, 13); return h < 0.45 ? ['tar', h < 0.12 ? 3 : 1] : ['bar', x % 3 === 0 ? 3 : 4]; }); },
      side(d) { d.fill((x, y) => { const h = hsh(x, 0, 6 + d.seed); return y < 1 + ((h * 4) | 0) && h < 0.6 ? ['tar', 1] : ['ir', y === 0 ? 4 : (x >> 2) % 2 ? 2 : 3]; }); },
      down(d) { d.fill((x, y) => ['ir', (x + y) % 4 === 0 ? 0 : 1]); },
    }),
    fireDoor: mat('ir', { south(d) { d.rings(0, 0, d.w, d.h, [['ir', 1], ['ir', 3]]); d.fill((x, y) => (x > 1 && y > 1 && x < d.w - 2 && y < d.h - 2 ? (x % 2 ? ['ir', 1] : ['hot', y > d.h / 2 ? 4 : hsh(x, y, 3) < 0.5 ? 3 : 2]) : null)); }, side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : 2]); } }),
    fireDoorW: mat('ir', { west(d) { d.rings(0, 0, d.w, d.h, [['cu', 3], ['ir', 1]]); d.fill((x, y) => (x > 1 && y > 1 && x < d.w - 2 && y < d.h - 2 ? (x % 2 ? ['ir', 1] : ['hot', y > d.h / 2 ? 4 : 3]) : null)); }, side(d) { d.fill((x, y) => ['cu', y === 0 ? 4 : 2]); } }),
    // casing: orange panels in iron frames, one panel per block (16 texels), each with its own service detail
    apron: mat('ir', {
      south(d) {
        d.fill((x, y) => ['ir', y === 0 ? 4 : y === d.h - 1 ? 0 : (x + 2 * y) % 11 === 0 ? 3 : 2]);
        d.rivets(1, 1, d.w - 2, 'ir', { step: 4 }); d.rivets(1, d.h - 2, d.w - 2, 'ir', { step: 4 });
      },
      up(d) { d.fill((x, y) => ['bar', (x + y) % 2 ? 2 : 3]); d.rings(0, 0, d.w, d.h, [['ir', 1]]); for (let x = 15; x < d.w; x += 16) d.vline(x, 0, d.h, 'ir', 0); },
      north(d) { d.fill((x, y) => ['ir', y === 0 ? 3 : (x >> 2) % 2 ? 1 : 2]); d.rivets(1, 2, d.w - 2, 'ir', { step: 4 }); },
    }),

    hood: hoodMat(''),
    hoodS: hoodMat('s'), hoodNE: hoodMat('ne'), hoodNW: hoodMat('nw'), hoodES: hoodMat('es'), hoodSW: hoodMat('sw'),
    crown: plainMat('sig', {
      side(d) {
        paintFace(d, false);
        d.rings(0, 0, d.w, d.h, [['ir', 1]]);
        for (let x = 3; x < d.w - 3; x += 4) { d.vline(x, 2, d.h - 4, 'sig', 4); d.vline(x + 1, 2, d.h - 4, 'sig', 1); }
      },
      up(d) { paintFace(d, false); d.rings(0, 0, d.w, d.h, [['ir', 1], ['sig', 4]]); d.bolt(2, 2, 'ir'); d.bolt(d.w - 4, 2, 'ir'); d.bolt(2, d.h - 4, 'ir'); d.bolt(d.w - 4, d.h - 4, 'ir'); },
    }, { clean: true }),    // girders: top and bottom flanges lit and riveted, a darker web with a stiffener every 8 texels
    girder: mat('ir', {
      side(d) {
        d.fill((x, y) => ['ir', y === 0 ? 4 : y === 1 ? 3 : y === d.h - 1 ? 0 : y === d.h - 2 ? 2 : (x + 2 * y) % 9 === 0 ? 2 : 1]);
        if (d.w > d.h) { for (let x = 4; x < d.w - 1; x += 8) { d.vline(x, 2, d.h - 4, 'ir', 3); d.vline(x + 1, 2, d.h - 4, 'ir', 0); } d.rivets(1, 1, d.w - 2, 'ir', { step: 3 }); d.rivets(1, d.h - 2, d.w - 2, 'ir', { step: 3 }); }
        else d.fill((x, y) => (x === 0 ? ['ir', 4] : x === d.w - 1 ? ['ir', 0] : y % 6 === 3 ? ['ir', 3] : null));
      },
      top(d) { d.fill((x, y) => ['ir', x === 0 || y === 0 ? 4 : (x + y) % 5 === 0 ? 3 : 2]); },
    }),
    // no trim ring on infill plates: a ring per plate would draw orange seams across the deck round each opening
    hoodFill: mat('ir', {
      side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : y === d.h - 1 ? 0 : (x + 2 * y) % 11 === 0 ? 3 : 2]); d.rect(0, 1, d.w, 2, 'sig', 3); d.hline(0, 3, d.w, 'sig', 1); },
      up(d) { d.fill((x, y) => ['ir', (x + y) % 5 === 0 ? 3 : 2]); },
      down(d) { d.fill((x, y) => ['ir', y % 4 === 0 ? 0 : 1]); },
    }),
    stackCap: mat('ir', {
      side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : y === d.h - 1 ? 1 : (x >> 1) % 3 === 0 ? 2 : 3]); },
      up(d) { d.fill((x, y) => (x === 0 || y === 0 ? ['ir', 4] : x === d.w - 1 || y === d.h - 1 ? ['ir', 2] : ['soot', (x + y) % 3 === 0 ? 1 : 0])); },
    }),
    // darker than the deck with a soot top, so the opening reads as a hole the stack passes through, not a box on the roof
    flashing: mat('ir', {
      side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : y === d.h - 1 ? 0 : (x >> 1) % 2 ? 1 : 2]); },
      up(d) { d.fill((x, y) => ['soot', (x + y) % 3 === 0 ? 2 : 1]); d.rings(0, 0, d.w, d.h, [['ir', 4], ['ir', 2]]); d.bolt(0, 0, 'ir'); d.bolt(d.w - 2, 0, 'ir'); d.bolt(0, d.h - 2, 'ir'); d.bolt(d.w - 2, d.h - 2, 'ir'); },
    }),
    // the raised roof: louvred sides (slat, shadow, slat) under an orange trim
    lantern: mat('ir', {
      side(d) { d.fill((x, y) => (y === 0 ? ['sig', 3] : (y % 2) ? ['ir', x % 8 === 0 ? 1 : 3] : ['soot', 1])); },
      up(d) { d.fill((x, y) => ['ir', (x % 12 === 0 || y % 8 === 0) ? 1 : (x % 12 === 1 || y % 8 === 1) ? 3 : 2]); d.rings(0, 0, d.w, d.h, [['sig', 3]]); },
    }),
    // raised service panels on the apron, one per stop
    panelLoad: paint({ south(d) { paintFace(d); d.vline(1, 2, 2, 'ir', 0); d.vline(1, d.h - 4, 2, 'ir', 0); d.vline(d.w - 3, (d.h / 2 | 0) - 2, 4, 'cu', 4); d.vline(d.w - 2, (d.h / 2 | 0) - 2, 4, 'cu', 1); } }),
    panelGrille: mat('ir', { south(d) { d.rings(0, 0, d.w, d.h, [['ir', 3], ['ir', 1]]); d.fill((x, y) => (x > 1 && y > 1 && x < d.w - 2 && y < d.h - 2 ? (y % 2 ? ['soot', 0] : ['ir', 3]) : null)); }, side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : 2]); } }),
    panelBrand: mat('ir', { south(d) { d.rings(0, 0, d.w, d.h, [['ir', 3], ['ir', 1]]); d.hexMark(((d.w - 9) / 2) | 0, ((d.h - 8) / 2) | 0); }, side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : 2]); } }),
    panelPress: paint({ south(d) { paintFace(d); for (const y of [(d.h / 3) | 0, ((2 * d.h) / 3) | 0]) { d.hline(1, y, d.w - 2, 'sig', 4); d.hline(1, y + 1, d.w - 2, 'sig', 1); } } }),
    // the tar feed box: riveted hoops round an iron box, the fluid port on its back
    feed: mat('ir', {
      side(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : y === d.h - 1 ? 0 : (x >> 2) % 2 ? 2 : 3]); for (let y = 3; y < d.h - 1; y += 5) { d.hline(0, y, d.w, 'ir', 4); d.hline(0, y + 1, d.w, 'ir', 0); } d.fill((x, y) => (y < 3 && hsh(x, 0, 6) < 0.4 ? ['tar', 2] : null)); },
      top(d) { d.fill((x, y) => ['ir', x === 0 || y === 0 ? 4 : 2]); d.rect(2, 1, 3, 2, 'tar', 1); },
    }),
    pressHead: mat('ir', {
      all(d) { d.rings(0, 0, d.w, d.h, [['ir', 0], ['ir', 3]]); d.fill((x, y) => (x > 1 && y > 1 && x < d.w - 2 && y < d.h - 2 ? ['ir', (x + y) % 6 === 0 ? 3 : 1] : null)); if (d.w > 6) { d.rivets(2, 2, d.w - 4, 'ir', { step: 3 }); d.rivets(2, d.h - 3, d.w - 4, 'ir', { step: 3 }); } },
      south(d) { d.fill((x, y) => ['ir', y === 0 ? 4 : y === d.h - 1 ? 0 : (x * 3 + y) % 7 === 0 ? 3 : 2]); d.rivets(1, 1, d.w - 2, 'ir', { step: 2 }); d.rivets(1, d.h - 3, d.w - 2, 'ir', { step: 2 }); for (const x of [3, d.w - 4]) d.vline(x, 1, d.h - 2, 'ir', 0); },
      down(d) { d.fill((x, y) => ['bar', (x + y) % 2 ? 3 : 2]); d.rings(0, 0, d.w, d.h, [['ir', 0]]); },
    }),
    gear: mat('bar', { all(d) { d.fill((x, y) => ['bar', y === 0 ? 4 : 3]); }, top(d) { d.radial((r) => (r < 1.4 ? ['soot', 2] : r < 2.4 ? ['cu', 3] : ['bar', (r | 0) % 2 ? 3 : 4])); } }, { clean: true }),
  };

  // ---------------------------------------------------------------- floor of the kit, with a brick-lined tar pit at stop 4
  floor(b, 'floor', { variant: 'slabs', holes: [[0, 0], [4, 0], [4, 1]], seed: 5 });
  const PIT = { x: [TANK.x[0] - 0.2, TANK.x[1] + 0.2], z: [TANK.z[0] - 0.2, TANK.z[1] + 0.2] };
  brick(b, 'pit_back', { from: [24, 0, -8.95], to: [40, DECK, PIT.z[0]], palette: 'red', seed: 2 });
  brick(b, 'pit_front', { from: [24, 0, PIT.z[1]], to: [40, DECK, 16], palette: 'red', seed: 3 });
  brick(b, 'pit_west', { from: [24, 0, PIT.z[0]], to: [PIT.x[0], DECK, PIT.z[1]], palette: 'red', seed: 4 });
  b.box('pit_floor', [PIT.x[0], 0, PIT.z[0]], [40, TANK.y[0], PIT.z[1]], M.tar);

  // ---------------------------------------------------------------- the player's own ports
  port(b, 'in', { kind: 'item_in', face: 'south', cell: [0, 2] });
  port(b, 'fuel', { kind: 'firebox', face: 'west', cell: [0, 0] });
  port(b, 'fluid', { kind: 'fluid_in', face: 'north', cell: [4, 0], depth: 7 });

  // ---------------------------------------------------------------- D: the boiler house on the firebox, its chimney, the flue to the hearth
  brick(b, 'firebox', { from: [-39.4, 16, -15.4], to: [-25, 31, -0.4], seed: 3 });
  b.box('firebox_band', [-40, 31, -16], [-24.4, 32, -0.01], metal('gm', 3.5, rivets(4)));
  // owner (2026-12-19): stacks go straight up through the roof, never elbowed round it
  const stack = (name, box, o) => {
    const at = [(box.x[0] + box.x[1]) / 2, (box.z[0] + box.z[1]) / 2];
    chimney(b, name, { at, y1: STACK_TOP, w: 6, top: 'crown', foot: false, bands: 0, cause: 'drive', ...o });
    const [x0, x1] = box.x, [z0, z1] = box.z, y = [HOOD.y[1], HOOD.y[1] + 1], collar = `${name === 'chimney' ? 'boiler' : 'hearth'}_flashing`;
    [[x0 - 1.6, z1, x1 + 1.6, z1 + 1.5], [x0 - 1.6, z0 - 1.6, x1 + 1.6, z0], [x0 - 1.6, z0, x0, z1], [x1, z0, x1 + 1.6, z1]].forEach(([a, c, d, e], i) => b.box(`${collar}#${i + 1}`, [a, y[0], c], [d, y[1], e], M.stackCap));
  };
  stack('chimney', CHIM, { y0: 32, from: 'firebox_band', seed: 4 });
  brick(b, 'hearth_neck', { from: [-25, 22, -3.4], to: [-21, 28, -0.4], hide: [], seed: 5 });

  // ---------------------------------------------------------------- the drive: pinion out of the drive cell on the camshaft's big gear
  // a single-cylinder steam engine on the firebox (its boiler) turns the pinion: the piston rod ends in a yoke whose
  // slot holds the crank pin of a disk on the pinion shaft
  const PIN = PINION_Y + ENG.er;
  b.group('drive', [GEAR_X[0], PINION_Y, SZ], () => {
    b.prism('drive', [-20.25, PINION_Y, SZ], 1.1, 9.9, 'x', M.shaft, 8);
    b.prism('g_drive', [(GEAR_X[0] + GEAR_X[1]) / 2, PINION_Y, SZ], GEAR.rp - 1, 1.8, 'x', M.gearBody, 8);
    teeth(b, 'g_drive', [(GEAR_X[0] + GEAR_X[1]) / 2, PINION_Y, SZ], 'x', GEAR.rp + 1, GEAR.tp / 2, 1.66, 1.4, M.tooth, { start: 5, phase: 30 });
    b.prism('drive', [ENG.x - 1.7, PINION_Y, SZ], 3.4, 1.4, 'x', M.flywheel, 8, { start: 5 });
    b.box('drive#9', [ENG.x - 1, PIN - 1, SZ - 1], [ENG.x + 1.2, PIN + 1, SZ + 1], M.iron);
  });
  b.group('piston', [ENG.x, PIN, SZ], () => {
    const X = [ENG.x - 1, ENG.x + 1];
    b.box('piston#1', [X[0], PIN + 1.5, SZ - 5.3], [X[1], PIN + 3.5, SZ + 3.3], M.link);
    b.box('piston#2', [X[0], PIN - 3.5, SZ - 5.3], [X[1], PIN - 1.5, SZ + 3.3], M.link);
    b.box('piston#3', [X[0], PIN - 1.5, SZ - 5.3], [X[1], PIN + 1.5, SZ - 3.3], M.iron);
    b.box('piston#4', [ENG.x - 1, PIN + 3.5, SZ - 1], [ENG.x + 1, ENG.cyl[0] + 3, SZ + 1], M.shaft);
  });
  b.box('engine_bracket', [-26, 32, SZ - 3], [-10.9, ENG.cyl[0], SZ + 3], M.iron);
  b.box('engine_cyl', [ENG.x - 2.2, ENG.cyl[0], SZ - 2.6], [ENG.x + 2.2, ENG.cyl[1], SZ + 2.6], M.engine);
  b.box('engine_cap', [ENG.x - 2.6, ENG.cyl[1], SZ - 3], [ENG.x + 2.6, ENG.cyl[1] + 1, SZ + 3], M.band);
  // through the open bay, so the steam leaves from a visible pipe rather than a gap in the roof
  pipe(b, 'exhaust', { path: [[ENG.x, ENG.cyl[1] + 1, SZ], [ENG.x, EXHAUST_TOP, SZ]], r: 1.1, carries: 'steam', from: 'engine_cap', to: 'air', cause: 'piston' });
  pipe(b, 'steam_pipe', { path: [[-28.4, 32, SZ], [-28.4, 35.8, SZ], [ENG.x - 2.2, 35.8, SZ]], r: 1.1, carries: 'steam', from: 'firebox_band', to: 'engine_cyl', cause: 'drive' });

  // ---------------------------------------------------------------- camshaft along the back: big gear, bevels, wipers, press disk, cams
  b.box('shaft_post_3', [36.4, DECK, SZ - 1.6], [37.9, CY + 2.2, SZ + 1.6], M.iron);
  b.box('shaft_post_cap', [36, CY + 2.2, SZ - 2], [38.3, CY + 3.2, SZ + 2], M.band);
  b.group('line_shaft', [-10.25, CY, SZ], () => {
    let n = 1; const next = (k) => { const s = n; n += k; return s; };
    b.prism('line_shaft', [7.9, CY, SZ], 1.3, 64.2, 'x', M.shaft, 8, { start: next(4) });
    b.prism('g_shaft', [(GEAR_X[0] + GEAR_X[1]) / 2, CY, SZ], GEAR.rg - 1, 1.8, 'x', M.gearBody, 12);
    teeth(b, 'g_shaft', [(GEAR_X[0] + GEAR_X[1]) / 2, CY, SZ], 'x', GEAR.rg + 1, GEAR.tg / 2, 1.7, 1.4, M.tooth, { start: 7 });
    for (const c of CRANKS) b.prism('line_shaft', [c.x + BEV.dx, CY, SZ], BEV.R1, 1.4, 'x', M.bevel, 8, { start: next(4) });
    // hammer: a timber log with two wipers
    b.prism('line_shaft', [(WIPER.x[0] + WIPER.x[1]) / 2, CY, SZ], 2.2, 4.6, 'x', M.wood, 8, { start: next(4) });
    PHIS.forEach((phi, i) => b.box(`line_shaft#${next(1)}`, [WIPER.x[0] + i * 0.01, CY + 1.5, SZ - WIPER.w / 2], [WIPER.x[1] - i * 0.01, CY + WIPER.r, SZ + WIPER.w / 2], M.link, { origin: [0, CY, SZ], rotation: [phi, 0, 0] }));
    // press: the Scotch-yoke disk and its crank pin
    b.prism('line_shaft', [18.6, CY, SZ], 5.4, 1.4, 'x', M.disk, 12, { start: next(6) });
    // pusher face cam and tank cam at the east end
    b.prism('line_shaft', [34.2, CY, SZ], 2.3, 1.4, 'x', M.cam, 8, { start: next(4) });
    b.box(`line_shaft#${next(1)}`, [34.9, CY - 2.5, SZ - 1], [35.3, CY - 0.8, SZ + 1], M.iron, { origin: [0, CY, SZ], rotation: [-shaftDeg(T.push[1]), 0, 0] });
    b.prism('line_shaft', [39.1, CY, SZ], 2, 1.6, 'x', M.cam, 8, { start: next(4) });
    b.box(`line_shaft#${next(1)}`, [38.3, CY - 2.6, SZ - 1], [39.9, CY - 1.5, SZ + 1], M.iron, { origin: [0, CY, SZ], rotation: [-shaftDeg((T.tank[1] + T.tank[2]) / 2), 0, 0] });
  });

  // ---------------------------------------------------------------- cross shafts and cranks: they carry the walking beam
  for (const c of CRANKS) {
    b.group(c.id, [c.x, CY, 0], () => {
      b.prism(c.id, [c.x, CY, (SZ + BEV.dz + CRANK_Z[0]) / 2 - 0.3], 1, CRANK_Z[0] - SZ - BEV.dz + 0.6, 'z', M.shaft, 8);
      b.prism(c.id, [c.x, CY, SZ + BEV.dz], BEV.R2, 1.4, 'z', M.bevel, 8, { start: 5 });
      b.prism(c.id, [c.x, CY, (CRANK_Z[0] + CRANK_Z[1]) / 2], 2.3, CRANK_Z[1] - CRANK_Z[0], 'z', M.hub, 8, { start: 9 });
      b.box(`${c.id}#13`, [c.x - CR, CY - 1.5, CRANK_Z[0]], [c.x, CY + 1.5, CRANK_Z[1]], M.crank);
      b.box(`${c.id}#14`, [c.x + 0.5, CY - 1.3, CRANK_Z[0] + 0.01], [c.x + 2.6, CY + 1.3, CRANK_Z[1] - 0.01], M.iron);
      b.prism(c.id, [c.x - CR, CY, (CRANK_Z[1] + BEAM_Z[1]) / 2], 1, BEAM_Z[1] - CRANK_Z[1] + 0.3, 'z', M.shaft, 8, { start: 15 });
    });
  }

  // ---------------------------------------------------------------- the line: a back rail on posts, open front: each stop has its
  // own front seat (load and hearth saddles, the anvil, the press bolster, the bath rail), the walking beam between
  const RAIL_X = [XS[0] - 5.5, TANK.x[1] - 0.5], FZ = RAIL_Z[1];
  b.box('rail#1', [RAIL_X[0], RT - RAIL_H, RAIL_Z[0][0]], [RAIL_X[1], RT, RAIL_Z[0][1]], M.rail);
  for (const k of [0, 1]) b.box(`saddle_${k}`, [XS[k] - 4.5, RT - RAIL_H, FZ[0]], [XS[k] + 4.5, RT, FZ[1]], M.rail);
  b.box('rail#2', [22.5, RT - RAIL_H, FZ[0]], [RAIL_X[1], RT, FZ[1]], M.tarSaddle);
  b.group('beam', [0, CY, (BEAM_Z[0] + BEAM_Z[1]) / 2], () => {
    b.box('beam#1', [BEAM_X[0], CY, BEAM_Z[0]], [BEAM_X[1], RT, BEAM_Z[1]], M.beam);
    CRANKS.forEach((c, i) => b.box(`beam#${2 + i}`, [c.x - CR - 2, CY - 2, BEAM_Z[0] + 0.05], [c.x - CR + 2, CY, BEAM_Z[1] - 0.05], M.iron));
  });

  // ---------------------------------------------------------------- 0 load: hopper with stock, the in port on its face, a throat over the rails
  // a closed throat under the input port: the part is hidden in it until it drops onto the load rails
  const TH = { x: [-37.4, -26.6], z: [-0.8, 12.8] };
  b.box('hopper_throat#1', [TH.x[0], THROAT[0], TH.z[1] - 1], [TH.x[1], THROAT[1], TH.z[1]], M.iron);
  b.box('hopper_throat#2', [TH.x[0], THROAT[0], TH.z[0]], [TH.x[1], THROAT[1], TH.z[0] + 1], M.iron);
  b.box('hopper_throat#3', [TH.x[0], THROAT[0], TH.z[0] + 1], [TH.x[0] + 1, THROAT[1], TH.z[1] - 1], M.iron);
  b.box('hopper_throat#4', [TH.x[1] - 1, THROAT[0], TH.z[0] + 1], [TH.x[1], THROAT[1], TH.z[1] - 1], M.iron);

  // ---------------------------------------------------------------- 1 hearth: brick tunnel the line runs through, embers at its back (painted)
  const H = [XS[1] - 5, XS[1] + 5];
  brick(b, 'hearth_back', { from: [H[0], DECK, -1.1], to: [H[1], 27.9, -0.1], seed: 7 });
  b.box('hearth_embers', [H[0] + 1, RT - 1, -0.1], [H[1] - 1, 27, 0], M.embers);
  // the crown stops below the roof so the stack reads as one vertical run from the hearth to its mouth
  brick(b, 'hearth_crown', { from: [H[0] - 0.5, 27.9, -1.6], to: [H[1] + 0.5, HSTACK.y0, 14.3], hide: [], seed: 8 });
  b.box('hearth_glow', [H[0] + 1, 27.7, 0.01], [H[1] - 1, 27.9, 12], M.embers);
  stack('hearth_stack', HSTACK, { y0: HSTACK.y0, from: 'hearth_crown', seed: 9 });

  const seat = (name, x) => b.box(name, [x - 5, RT - RAIL_H, RAIL_Z[1][0] - 0.5], [x + 5, RT, RAIL_Z[1][1] + 1.5], M.anvil);
  // ---------------------------------------------------------------- 2 hammer: anvil blocks under the rails, helve on two timber posts
  seat('anvil_front', XS[2]);
  for (const [i, x0] of [-8, 6].entries()) b.box(`helve_bracket#${i + 1}`, [x0, HP[0] - 2.8, -14], [x0 + 2, HP[0] + 3.2, -12], M.iron);
  b.box('helve_pin', [-6, HP[0] - 1.3, HP[1] - 1.3], [6, HP[0] + 1.3, HP[1] + 1.3], M.iron);
  b.group('helve', [0, HP[0], HP[1]], () => {
    const tilt = { origin: [0, HP[0], HP[1]], rotation: [-HELVE_TILT, 0, 0] };
    b.box('helve#1', [-1.5, HP[0] - 1.5, -15], [1.5, HP[0] + 1.5, HEAD.z[1] - 1], M.helve, tilt);
    b.box('helve#2', [-2.4, HP[0] - 1.6, HP[1] - 0.7], [2.4, HP[0] + 1.6, HP[1] + 0.7], M.band, tilt);
    {
      const t = rad(HELVE_TILT), c = CLEAT.c, cw = [HP[0] + c[0] * Math.cos(t) + c[1] * Math.sin(t), HP[1] - c[0] * Math.sin(t) + c[1] * Math.cos(t)];
      const hl = (CLEAT.z[1] - CLEAT.z[0]) / 2;
      b.box('helve#5', [-1.4, cw[0] - CLEAT.h / 2, cw[1] - hl], [1.4, cw[0] + CLEAT.h / 2, cw[1] + hl], M.band, { origin: [0, cw[0], cw[1]], rotation: [-HELVE_TILT + CLEAT.slope, 0, 0] });
    }
    b.box('helve#3', [HEAD.x[0], HEAD.y[0], HEAD.z[0]], [HEAD.x[1], HEAD.y[1], HEAD.z[1]], M.head);
    b.box('helve#4', [HEAD.x[0] + 1, HEAD.y[1], HEAD.z[0] + 1], [HEAD.x[1] - 1, HEAD.y[1] + 1.5, HEAD.z[1] - 1], M.band);
  });

  // ---------------------------------------------------------------- 3 press: orange four-post frame, steel ram on a Scotch yoke
  seat('bolster_front', XS[3]);
  // the press head hangs from the hood over the bolster; the ram is driven and guided from the back: its yoke slides
  // against a guide block in the bay, so nothing runs up through the head
  b.box('press_head', [RAM.x[0] + 0.7, RAM_UP + RAM.h + 0.1, 2.6], [RAM.x[1] - 0.7, HOOD.y[0] - 0.02, 15.4], M.pressHead);
  b.box('press_crown', [RAM.x[0] + 0.2, HOOD.y[0], HOOD.z], [RAM.x[1] - 0.2, HOOD.y[1] + 2, 15.4], M.crown);
  b.box('press_guide', [13.2, DECK, SZ + 1.4], [15.2, 21.4, SZ + 3.6], M.iron);
  b.group('press', [XS[3], RAM_UP, LZ], () => {
    b.box('press#1', [RAM.x[0], RAM_UP, RAM.z[0]], [RAM.x[1], RAM_UP + RAM.h, RAM.z[1]], M.sig);
    // the die closes round the part, so the bar becomes the finished part out of sight
    const Y = [RAM_UP - RAM.skirt, RAM_UP], w = 0.6;
    b.box('press#6', [RAM.x[0], Y[0], RAM.z[1] - w], [RAM.x[1], Y[1], RAM.z[1]], M.iron); b.box('press#7', [RAM.x[0], Y[0], RAM.z[0]], [RAM.x[1], Y[1], RAM.z[0] + w], M.iron);
    b.box('press#8', [RAM.x[0], Y[0], RAM.z[0] + w], [RAM.x[0] + w, Y[1], RAM.z[1] - w], M.iron); b.box('press#9', [RAM.x[1] - w, Y[0], RAM.z[0] + w], [RAM.x[1], Y[1], RAM.z[1] - w], M.iron);
    b.box('press#3', [14.6, RAM_UP + 2, SZ + 1.4], [17.2, RAM_UP + 4, RAM.z[0]], M.link);
    b.box('press#4', [15.2, CY + PRESS_E - 1.2, SZ + 1.4], [17.2, RAM_UP + 2, SZ + 3.6], M.link);
    b.box('press#5', [17.2, CY + PRESS_E - 1, SZ + 1.8], [17.9, CY + PRESS_E + 1, SZ + 3.2], M.link);
  });

  // ---------------------------------------------------------------- 4 bath: tar tank in its pit, lifted by a lever off the east cam
  b.group('tank', [XS[4], TANK.y[0], LZ], () => {
    const [x0, x1] = TANK.x, [z0, z1] = TANK.z, [y0, y1] = TANK.y;
    b.box('tank#1', [x0, y0, z0], [x1, y1, z0 + 1], M.tank);
    b.box('tank#2', [x0, y0, z1 - 1], [x1, y1, z1], M.tank);
    for (const [i, x] of [[x0, x0 + 1], [x1 - 1, x1]].entries()) {
      b.box(`tank#${3 + 2 * i}`, [x[0], y0, RAIL_Z[0][1]], [x[1], y1, RAIL_Z[1][0]], M.tank);
    }
    b.box('tank#7', [x0 + 1, y0, z0 + 1], [x1 - 1, y1 - 1.2, z1 - 1], M.tar);
    b.box('tank#8', [x1, y0 + 1, LZ - 1.6], [x1 + 0.6, y0 + 5, LZ + 1.6], M.iron);
  });
  for (const [i, z] of [[TANK.z[0] - 0.9, TANK.z[0]], [TANK.z[1], TANK.z[1] + 0.9]].entries()) b.box(`tank_guide_${i + 1}`, [TANK.x[0] - 1, DECK, z[0]], [TANK.x[0] + 0.6, RT - RAIL_H, z[1]], M.iron);
  b.box('lever_post', [36.6, DECK + 0.01, LEVER_P[1] - 1.5], [38.3, LEVER_P[0] + 1.5, LEVER_P[1] + 1.5], M.iron);
  b.group('tank_lever', [39.1, LEVER_P[0], LEVER_P[1]], () => {
    const ang = { origin: [39.1, LEVER_P[0], LEVER_P[1]], rotation: [-leverFor(0), 0, 0] };
    b.box('tank_lever#1', [38.4, LEVER_P[0] - 1.5, SZ - 0.5], [39.85, LEVER_P[0] + 1.5, LZ + 1.5], M.wood, ang);
    b.box('tank_lever#2', [38.3, LEVER_P[0] - 1, LEVER_P[1] - 1], [40, LEVER_P[0] + 1, LEVER_P[1] + 1], M.iron);
  });
  pipe(b, 'tar_pipe', { path: [[30, 5.5, -9.2], [30, 5.5, -3.4], [30, 2.6, -3.4]], r: 1.1, carries: 'tar', from: 'fluid', to: 'pit_back', cause: 'tank' });

  // ---------------------------------------------------------------- out: sweep arm on a vertical pin pushes the part into the out port
  b.box('pusher_bearing#1', [35, DECK, -3.6], [37.4, 8, -1.2], M.iron);
  b.group('pusher', [36.2, 7, -2.4], () => {
    b.box('pusher#1', [35.2, 7, -3.4], [37.2, RT + 2.4, -1.4], M.iron);
    b.box('pusher#2', [26.8, RT + 0.2, -3.4], [35.4, RT + 2.2, -1.4], M.sig);
    b.box('pusher#3', [35.4, 11.6, -8], [37.2, 13.6, -3.4], M.link);
  });
  // an open mouth: the part drops between the cheeks onto the tray and waits there in view, clear of the tank behind it
  const X = [XS[4] - 5.5, XS[4] + 5.5], enamel = metal('or', 3, rivets(4)), out = (n, f, t) => b.box(`port_out#${n}`, f, t, enamel);
  for (const [i, x] of [[X[0], XS[4] - 4.9], [XS[4] + 4.9, X[1]]].entries()) b.box(`out_cheek#${i + 1}`, [x[0], DECK, 13.95], [x[1], 15.2, 15.2], metal('gm', 2.5));
  b.box('out_back', [XS[4] - 4.9, 3.95, 12.95], [XS[4] + 4.9, 13, 13.2], metal('gm', 1));
  b.box('out_tray', [XS[4] - 5, DECK, 13.1], [XS[4] + 5, 3.95, 15.2], metal('st', 3, rivets(3)));
  out(1, [X[0], DECK, 15.2], [X[0] + 1.4, 13, 16]); out(2, [X[1] - 1.4, DECK, 15.2], [X[1], 13, 16]);
  out(3, [X[0] + 1.4, DECK, 15.2], [X[1] - 1.4, 4.6, 16]); out(4, [X[0] + 1.4, 11.6, 15.2], [X[1] - 1.4, 13, 16]);

  // ---------------------------------------------------------------- the casing: closed lower body, open frames, one stepped roof
  // The line runs along the top of the lower body; the walking beam rises out of the slot between the rail wall and
  // the front apron. The roof is carried by iron portal frames: columns along the back under one girder, a cross
  // frame at each bay and at each end, each with knee braces. Nothing above the lower body is a wall.
  b.box('apron', [-38, DECK, APRON_Z], [EAST.x[0] + 2.3, RT - RAIL_H, 15.4], M.apron);
  b.box('rail_wall', [-38, DECK, RAIL_Z[0][0]], [EAST.x[0] + 2.3, RT - RAIL_H, RAIL_Z[0][1]], M.iron);
  for (const x of [-24, -8, 8]) b.box(`apron_rib_${x < 0 ? 'w' : 'e'}${Math.abs(x)}`, [x - 1, DECK, 15.4], [x + 1, RT - RAIL_H - 0.8, 16], M.iron);
  b.box('apron_flange', [-38, RT - RAIL_H - 0.8, 15.4], [EAST.x[0] + 2.3, RT - RAIL_H, 16], M.band);
  [[-37, -25, M.panelLoad], [-23, -9, M.panelGrille], [-7, 7, M.panelBrand], [9, 25, M.panelPress]].forEach(([x0, x1, m], k) =>
    b.box(`apron_panel_${k}`, [x0 + 0.5, DECK + 1.5, 15.4], [x1 - 0.5, RT - RAIL_H - 1.8, 15.9], m));
  // the west end of the lower body: a low skirt with a raised panel, between the frame's columns

  const clampXZ = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const parts = (stem) => { let n = 0; return (from, to, m, o) => b.box(`${stem}#${++n}`, from, to, m, o); };
  const GY = [HOOD.y[0] - 4, HOOD.y[0]];
  // a column with a base plate and a cap, both 0.5 px proud on every side inside the footprint
  const column = (add, [x0, x1], [z0, z1], top = GY[0], foot = DECK) => {
    const g = (v, lo, hi) => [clampXZ(v[0], lo, hi), clampXZ(v[1], lo, hi)];
    const [bx0, bx1] = g([x0 - 0.5, x1 + 0.5], -40, 40), [bz0, bz1] = g([z0 - 0.5, z1 + 0.5], -16, 16);
    add([x0, foot + 1.5, z0], [x1, top - 1.5, z1], M.iron);
    add([bx0, foot, bz0], [bx1, foot + 1.5, bz1], M.band, { hide: ['down'] });
    add([bx0, top - 1.5, bz0], [bx1, top, bz1], M.band);
  };
  // a 45 degree knee brace from a column to the girder above: in the xy plane (axis 'z') or the yz plane (axis 'x')
  const brace = (add, axis, [u, y], dir, span) => {
    const L = 4 * Math.SQRT2 + 0.6, c = [u + 2 * dir, GY[0] - 2];
    if (axis === 'z') add([c[0] - L / 2, c[1] - 0.75, span[0]], [c[0] + L / 2, c[1] + 0.75, span[1]], M.iron, { origin: [c[0], c[1], (span[0] + span[1]) / 2], rotation: [0, 0, 45 * dir] });
    else add([span[0], c[1] - 0.75, c[0] - L / 2], [span[1], c[1] + 0.75, c[0] + L / 2], M.iron, { origin: [(span[0] + span[1]) / 2, c[1], c[0]], rotation: [-45 * dir, 0, 0] });
  };
  // back frame: five columns under one girder; stiffener ribs stand proud of the girder's outer face
  const BZ = [-15.5, -13.5], BCOL = [[-11, -8], [6.2, 9.2], [21, 24], [37, 40]];
  {
    const add = parts('frame_back');
    // the last one stands on the fluid port
    BCOL.forEach((xs, k) => column(add, xs, BZ, GY[0], k === 3 ? 16 : DECK));
    add([-20, GY[0], BZ[0]], [40, GY[1], BZ[1]], M.girder);
    for (let x = -17; x < 37; x += 9) add([x, GY[0] + 0.5, -16], [x + 1.2, GY[1], BZ[0]], M.iron);
    BCOL.forEach(([x0, x1], k) => {
      // braces only across bays wide enough for two of them
      if (k > 0 && x0 - BCOL[k - 1][1] >= 10) brace(add, 'z', [x0, 0], -1, [BZ[0] + 0.3, BZ[1] - 0.3]);
      if (k < BCOL.length - 1 && BCOL[k + 1][0] - x1 >= 10) brace(add, 'z', [x1, 0], 1, [BZ[0] + 0.3, BZ[1] - 0.3]);
    });
  }
  // bay frames: a cross girder from the back column to a front post on the rail wall, braced at both ends; the
  // camshaft turns in a pedestal bearing standing in the same plane
  for (const [k, xs] of [[1, BCOL[0]], [2, BCOL[2]]]) {
    const add = parts(`frame_bay${k}`), FP = [-2.5, 0], mid = (xs[0] + xs[1]) / 2;
    column(add, xs, FP);
    // bay 1's girder stops at the hearth, which carries the roof from there to the front
    add([xs[0], GY[0], BZ[1]], [xs[1], GY[1], k === 1 ? -1.6 : HOOD.z], M.girder);
    brace(add, 'x', [BZ[1], 0], 1, [mid - 0.75, mid + 0.75]);
    brace(add, 'x', [FP[0], 0], -1, [mid - 0.75, mid + 0.75]);
    b.box(`shaft_post_${k}`, [mid - 1, DECK, SZ - 1.6], [mid + 1, CY + 2.2, SZ + 1.6], M.iron);
    b.box(`shaft_post_cap_${k}`, [mid - 1.4, CY + 2.2, SZ - 2], [mid + 1.4, CY + 3.2, SZ + 2], M.band);
  }
  // end frames: a front corner column and a cross girder to the back (west: a column on the firebox corner)
  {
    const add = parts('frame_w'), xs = [-40, -37.5];
    // they carry the input port, which stands a little lower than the roof
    column(add, xs, [0.1, 3], 28.5); column(add, xs, [13, 16], 28.5);
    add([xs[0], 28.5, 0.1], [xs[1], 32, 16], M.girder);
    // guard rails between the columns close the lower body's end without hiding the beam slot
    for (const y of [DECK + 3, RT - RAIL_H - 2]) add([-39.8, y, 3], [-38.2, y + 1.6, 13], M.band);
  }
  {
    const add = parts('frame_e'), xs = [37.6, 40];
    column(add, xs, [13.4, 16]);
    add([xs[0], GY[0], BZ[1]], [xs[1], GY[1] - 0.01, 16], M.girder);
    brace(add, 'x', [BZ[1], 0], 1, [38, 39.5]); brace(add, 'x', [13.4, 0], -1, [38, 39.5]);
  }
  // the stepped roof: a low deck over the whole line, raised over the hammer and the press by a louvred lantern
  // the deck is split round the two stack openings: the lint's overlap check stays on, so a stack may not cross a plate
  {
    const Y = HOOD.y, R = (n, x0, z0, x1, z1, m) => b.box(`roof#${n}`, [x0, Y[0], z0], [x1, Y[1], z1], m);
    R(1, -11, -15.5, 40, -4, M.hoodS);
    R(2, -24, 0, HSTACK.x[0], HOOD.z, M.hoodNE);
    R(10, -40, -4, HSTACK.x[0], 0, M.hoodES);
    const F = (n, x0, z0, x1, z1) => b.box(`roof#${n}`, [x0, Y[0], z0], [x1, Y[1], z1], M.hoodFill);
    F(3, HSTACK.x[0], -4, HSTACK.x[1], HSTACK.z[0]);
    R(4, HSTACK.x[1], -4, 40, HOOD.z, M.hoodNW);
    F(5, HSTACK.x[0], HSTACK.z[1], HSTACK.x[1], HOOD.z);
    R(6, -40, -15.5, CHIM.x[0], -4, M.hoodES);
    R(7, CHIM.x[1], -15.5, -20, -4, M.hoodSW);
    F(8, CHIM.x[0], -15.5, CHIM.x[1], CHIM.z[0]);
    F(9, CHIM.x[0], CHIM.z[1], CHIM.x[1], -4);
  }
  {
    let n = 0; const corbel = (x, z) => b.box(`roof_rib#${++n}`, [x, HOOD.y[0] + 0.5, z[0]], [x + 1.5, HOOD.y[1] - 0.5, z[1]], M.iron);
    for (const x of [-10, -2, 6, 14, 22, 30, 37.5]) corbel(x, [-16, -15.5]);
    for (const x of [-9, -3, 3, 24, 30, 36]) corbel(x, [HOOD.z, HOOD.z + 0.5]);
  }
  const LAN = { x: [-8, 22], z: [-12, 6.5], y: [HOOD.y[1], HOOD.y[1] + 2.5] };
  b.box('lantern#1', [LAN.x[0], LAN.y[0], LAN.z[0]], [LAN.x[1], LAN.y[1], LAN.z[1]], M.lantern);
  b.box('lantern#2', [LAN.x[0] - 0.5, LAN.y[1], LAN.z[0] - 0.5], [LAN.x[1] + 0.5, LAN.y[1] + 1.2, LAN.z[1] + 0.5], M.hood);
  let lan = 3;
  for (const x of [LAN.x[0] + 1, 6.25, LAN.x[1] - 2.5]) for (const z of [[LAN.z[0] - 0.5, LAN.z[0]], [LAN.z[1], LAN.z[1] + 0.5]]) b.box(`lantern#${lan++}`, [x, LAN.y[0], z[0]], [x + 1.5, LAN.y[1], z[1]], M.iron);
  // ---------------------------------------------------------------- the item locators (empty for the mod) with their review stand-ins
  const ingot = (name, m) => {
    b.box(`${name}#1`, [-ITEM.w / 2, 0, -ITEM.d / 2], [ITEM.w / 2, ITEM.h * 0.7, ITEM.d / 2], m);
    b.box(`${name}#2`, [-ITEM.w / 2 + 0.8, ITEM.h * 0.7, -ITEM.d / 2 + 0.8], [ITEM.w / 2 - 0.8, ITEM.h, ITEM.d / 2 - 0.8], m);
  };
  const at = (p) => (fn) => { const off = (pt) => [pt[0] + p[0], pt[1] + p[1], pt[2] + p[2]]; const box = b.box.bind(b); b.box = (n, f, t, m, o) => box(n, off(f), off(t), m, o && o.origin ? { ...o, origin: off(o.origin) } : o); try { fn(); } finally { b.box = box; } };
  const P0 = [XS[0], START_Y, LZ], P2 = [XS[3], RT, LZ];
  const PI = [P0, P0.map((v) => v + 0.013)];
  for (const i of [0, 1]) b.group(`item_slot_${i}`, PI[i], () => b.group(`preview_item_slot_${i}`, PI[i], () => {
    at(PI[i])(() => ingot(`preview_item_slot_${i}`, M.ingot));
    b.group(`preview_item_slot_${i}_hot`, PI[i], () => at(PI[i])(() => b.box(`preview_item_slot_${i}_hot#1`, [-ITEM.w / 2 - 0.06, 0.02, -ITEM.d / 2 - 0.06], [ITEM.w / 2 + 0.06, ITEM.h + 0.06, ITEM.d / 2 + 0.06], M.hotIngot)));
  }));
  b.group('item_slot_2', P2, () => b.group('preview_item_slot_2', P2, () => {
    b.prism('preview_item_slot_2', [P2[0], RT + 1, LZ], 3, 2, 'y', M.gear, 8);
    teeth(b, 'preview_item_slot_2', [P2[0], RT + 1, LZ], 'y', 3.9, 4, 1.6, 1.4, M.gear, { start: 5, phase: 22.5 });
    b.group('preview_item_slot_2_tar', [P2[0], RT + 2, LZ], () => {
      b.prism('preview_item_slot_2_tar', [P2[0], RT + 1.9, LZ], 3.6, 0.3, 'y', M.tarGear, 8);
      b.box('preview_item_slot_2_tar#5', [P2[0] + 3.5, RT + 0.3, LZ - 0.6], [P2[0] + 4.1, RT + 2.3, LZ + 0.6], M.tarGear);
      b.box('preview_item_slot_2_tar#6', [P2[0] - 4.0, RT + 0.8, LZ + 1.0], [P2[0] - 3.4, RT + 2.3, LZ + 1.8], M.tarGear);
    });
  }));
  // in the out slot, on the lip above the port plate: the output stack stands there in view, drawn upright facing south
  b.group('item_out', [XS[4], 15.6, SLOT.z + 1], () => {});

  // ---------------------------------------------------------------- the working loop
  const D = range(720 + 1).map((q) => q);
  const tracks = {};
  tracks.line_shaft = { rotation: range(73).map((q) => [sec(q * 10), [shaftDeg(q * 10), 0, 0]]) };
  const driveDeg = (deg) => -shaftDeg(deg) * (GEAR.tg / GEAR.tp);
  tracks.drive = { rotation: range(73).map((q) => [sec(q * 10), [driveDeg(q * 10), 0, 0]]) };
  // engine: the yoke follows the crank pin's height, er cos a above the pinion axis
  const ek = range(145).map((q) => q * 5);
  tracks.piston = { position: ek.map((d) => [sec(d), [0, ENG.er * (Math.cos(rad(driveDeg(d))) - 1), 0]]) };
  // the tar coat is there from the moment the gear is under the tar until it has gone into the port
  const step = (on, off, end, rise = 0.01) => [[0, HID], [sec(on) - rise, HID], [sec(on), [1, 1, 1]], [sec(off) - 0.01, [1, 1, 1]], [sec(off), HID], [sec(end), HID]];
  tracks.preview_item_slot_2_tar = { scale: step(T.tank[1], SLOT.gone, 720, sec(T.tank[1] - T.tank[0] - 30)) };
  for (const c of CRANKS) tracks[c.id] = { rotation: range(73).map((q) => [sec(q * 10), [0, 0, -q * 10]]) };
  tracks.beam = { position: range(145).map((q) => { const d = q * 5; const [dx, dy] = beamAt(d); return [sec(d), [dx, dy, 0]]; }) };
  // the helve falls by its own weight: at most FALL degrees per 1/2 crank degree
  const FALL = 1.1, hk = [], ang = [];
  for (let q = 0; q <= 1440; q++) { const d = q / 2, a = helveAt(Math.min(d, 719.99)); ang.push(ang.length ? Math.max(a, ang[ang.length - 1] - FALL) : a); }
  ang.forEach((a, q) => { const keep = q === 0 || q === ang.length - 1 || Math.abs(a - ang[q - 1]) > 1e-4 || Math.abs(a - ang[q + 1]) > 1e-4; if (keep) hk.push([sec(q / 2), [-a, 0, 0]]); });
  tracks.helve = { rotation: hk };
  // the cam followers stroke once per camshaft turn: m is the crank angle since the stroke began
  const ramDown = -(RAM_UP - (RT + ITEM.h));
  const since = (deg, start) => ((((deg - start) % 360) + 360) % 360);
  const [pd0, pd1, pu] = T.press.map((d) => d - 360);
  const pressAt = (deg) => { const m = since(deg, pd0); return m < pd1 - pd0 ? ramDown * seg(m, 0, pd1 - pd0) : m < pu - pd0 ? ramDown : m < pu - pd0 + 30 ? ramDown * (1 - seg(m, pu - pd0, pu - pd0 + 30)) : 0; };
  const [tu0, tu1, td0, td1] = T.tank;
  const tankAt = (deg) => { const m = since(deg, tu0); return m < tu1 - tu0 ? TANK.rise * seg(m, 0, tu1 - tu0) : m < td0 - tu0 ? TANK.rise : m < td1 - tu0 ? TANK.rise * (1 - seg(m, td0 - tu0, td1 - tu0)) : 0; };
  const pushAt = (deg) => { const m = since(deg, T.push[0] - 4), a = T.push[1] - T.push[0] + 4; return m < a ? PUSH_DEG * seg(m, 0, a) : m < a + 8 ? PUSH_DEG : m < a + 50 ? PUSH_DEG * (1 - seg(m, a + 8, a + 50)) : 0; };
  const ck = range(289).map((q) => q * 2.5);
  tracks.press = { position: ck.map((d) => [sec(d), [0, pressAt(d), 0]]) };
  tracks.tank = { position: ck.map((d) => [sec(d), [0, tankAt(d), 0]]) };
  tracks.tank_lever = { rotation: ck.map((d) => [sec(d), [-(leverFor(tankAt(d)) - leverFor(0)), 0, 0]]) };
  tracks.pusher = { rotation: ck.map((d) => [sec(d), [0, pushAt(d), 0]]) };
  const times = (end, marks) => [...range(end / 3 + 1).map((k) => k * 3), ...marks, ...marks.map((d) => d - 0.5)].filter((d, k, a) => d >= 0 && d <= end && a.indexOf(d) === k).sort((a, z) => a - z);
  const locator = (keys, fn, p) => ({
    position: keys.map((d) => { const q = fn(d); return [sec(d), q.p.map((v, k) => v - p[k])]; }), scale: keys.map((d) => [sec(d), fn(d).s]), rotation: keys.map((d) => [sec(d), [fn(d).r || 0, 0, 0]]),
  });
  tracks.item_slot_2 = locator(times(720, [T.gone[0], T.gone[1], SLOT.gone, SLOT.gone + 6, SWAP]), (d) => resultAt(d >= 720 ? 0 : d), P2);
  // the machine repeats every two steps; the two input parts take turns, so the clip is two machine loops long
  const twice = Object.fromEntries(Object.entries(tracks).map(([bone, t]) => [bone, Object.fromEntries(Object.entries(t).map(([ch, keys]) => {
    const whole = keys.at(-1)[1].map((v, k) => (ch === 'rotation' && Math.abs(v - keys[0][1][k]) > 1 ? v - keys[0][1][k] : 0));
    return [ch, [...keys, ...keys.slice(1).map(([t0, v]) => [t0 + L, v.map((q, k) => q + whole[k])])]];
  }))]));
  const life = [T.drop[0], T.drop[1], T.drop[2], 720 + T.release + 2, 720 + T.peaks[0] + 2, SWAP + 720, SWAP + 726];
  const inputs = { item_slot_0: [life, inputAt, HOT], item_slot_1: [life.map((d) => (d + 720) % LOOP), partAt, null] };
  for (const [bone, [marks, fn]] of Object.entries(inputs)) { const { rotation, ...t } = locator(times(LOOP, marks), (d) => fn(d % LOOP), PI[+bone.at(-1)]); twice[bone] = t; }
  twice.preview_item_slot_0_hot = { scale: step(HOT[0], HOT[1], LOOP) };
  twice.preview_item_slot_1_hot = { scale: [[0, [1, 1, 1]], [sec(HOT[1] - 720) - 0.01, [1, 1, 1]], [sec(HOT[1] - 720), HID], [sec(HOT[0] + 720) - 0.01, HID], [sec(HOT[0] + 720), [1, 1, 1]], [sec(LOOP), [1, 1, 1]]] };
  b.anim('working', 2 * L, twice);
  // idle: no part, every follower latched, the camshaft still
  const OFF = HID;
  b.anim('idle', 1, {
    helve: { rotation: [[0, [-LATCH, 0, 0]]] },
    press: { position: [[0, [0, 0, 0]]] },
    item_slot_0: { scale: [[0, OFF]] }, item_slot_1: { scale: [[0, OFF]] }, item_slot_2: { scale: [[0, OFF]] },
  });
}

// ------------------------------------------------------------------ derived geometry used above (hoisted function-style)
const RAM_UP = RT + ITEM.h + CR + 2;
const PRESS_E = (RAM_UP - RT - ITEM.h) / 2;
const PUSH_DEG = 52;
// owner (2026-12-19): the machine grows to 4 blocks only so the stacks clear the roof by about a block
const STACK_TOP = 58, EXHAUST_TOP = 47, HOOD = { y: [38, 42], z: 8 }, HSTACK = { x: [-19, -13], z: [0.5, 6.5], y0: 33.9 }, CHIM = { x: [-37, -31], z: [-13.3, -7.3] }, EAST = { x: [23.5], z: [-15.5, -12] }, APRON_Z = 8.7;
const LEVER_P = [10.4, -5];
// lever angle (deg, nose up) that holds the tank lug at height lift above its pit position
function leverFor(lift) { const arm = LZ - LEVER_P[1], y0 = TANK.y[0] + 3 - LEVER_P[0]; return (Math.asin(Math.max(-1, Math.min(1, (y0 + lift) / arm))) * 180) / Math.PI; }
// the fx sit on the stack mouths, so they are declared after the layout they read
meta.fx = [
  { id: 'engine_steam', kind: 'smoke', at: [ENG.x, EXHAUST_TOP + 0.5, SZ], anims: ['working'], rise: 14, spread: 2, drift: 2, size: 0.6, color: '#d6d2cc' },
  { id: 'hearth_embers', kind: 'ember', at: [XS[1], RT + 1, LZ - 3], anims: ['working'], rise: 5, spread: 4, life: 0.6, count: 5 },
];
