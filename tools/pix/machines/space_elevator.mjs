// Space Elevator (r8-elevator A3, Brian 2026-12-08; process sheet space_elevator.process.md). A white and graphite
// lattice mast with eight violet coil hoops stands on a chamfered, banded deck carried by four clad legs splayed to the
// corners of the 19x19 grid. Under the deck an open bay holds the capsule, fed by the capsule port (west) and the
// Noyau port (east); a lift in the lattice core takes the capsule up through the deck to a climber that rides twin
// rails up the front of the mast. Each opened stage adds one floating field ring (halo_2..halo_5: C1, C3, C4).
// Origin: the footprint centre on the ground; the front (bay opening, climber) faces +z (south).
import { addRamp, hsh } from '../pix.mjs';

addRamp('wht', ['#5f6368', '#9a9fa5', '#c9cdd1', '#e3e6e8', '#f7f8f9'], { clusters: 0.03, chips: 0.06 });
// the leg panels face the key light: one step duller than the ceramic so they do not bloom
addRamp('whp', ['#5b5f64', '#8f949a', '#b8bcc1', '#d2d5d8', '#e4e6e8'], { clusters: 0.03, chips: 0.06 });
addRamp('gph', ['#0c0d10', '#181a1f', '#252830', '#353943', '#4b505b'], { clusters: 0.015, streaks: 0.02, chips: 0.04 });
addRamp('sig', ['#4f1c0b', '#a63d12', '#e0661c', '#f78c2f', '#ffbd5e'], { clusters: 0.03, chips: 0.1 });
addRamp('viod', ['#120819', '#201033', '#331a52', '#4a2873', '#653a96']);
addRamp('vio', ['#3a0e66', '#6a22b8', '#a24ef2', '#cf92ff', '#f3e2ff'], null, { glow: true });
// amber: warning beacons and hatch status lamps at the bay (warm light only where people work)
addRamp('amb', ['#4a1a04', '#9a3f08', '#f07a1c', '#ffb85a', '#fff0d0'], null, { glow: true });
addRamp('cyn', ['#062a3d', '#0b5f8a', '#1a9fe0', '#72d6ff', '#e2f7ff'], null, { glow: true });

// the base, traced from A3 (measured against it with tools/pix/concept-compare.mjs): foot pads in the four corners,
// legs splayed about 31 deg from vertical, a deck 2.25 blocks tall and under 7 wide whose top sits at 16 blocks
const range = (n) => [...Array(n).keys()];
const HALF = 152, PAD = 22, PAD_C = 127, PAD_TOP = 14;
const DECK_Y0 = 220, DECK_TOP = 256, DECK_H = 54, DECK_C = 17;
const FOOT_R = PAD_C * Math.SQRT2, LEG_TOP_R = 50, LEG_TOP_Y = DECK_Y0 + 6;
const LEG_SPLAY = Math.atan2(FOOT_R - LEG_TOP_R, LEG_TOP_Y - PAD_TOP), LEG_LEN = Math.hypot(FOOT_R - LEG_TOP_R, LEG_TOP_Y - PAD_TOP);
const BAY_W = 46, OPEN = 30, OPEN_TOP = 68, ROOF_Y = 86, BAY_TOP = 98, CORE = 24, LIFT = 12;
// the tower is 55 blocks: A3's proportions at this footprint (Brian, 2026-12-09: a third taller than the first 41)
const MAST_TOP = 828, TIP = MAST_TOP + 46;
// the mast lattice tapers evenly from a half-width of 28 px on the deck to 19 px under the crown
const MAST_Y0 = DECK_TOP, MAST_M0 = 28, MAST_M1 = 19, mastHalf = (y) => MAST_M0 - ((MAST_M0 - MAST_M1) * (y - MAST_Y0)) / (MAST_TOP - MAST_Y0);
// twelve slim hoops evenly spaced up the mast (A3's single rings): eight coil hoops, and in every third slot the
// floating field ring of a stage (C1, C3, C4), so stages light up bottom to top without bunching the rhythm
const SLOTS = range(12).map((k) => 350 + 40 * k);
// accent hoops (thicker, a flange in the house colour) open each section of three slots, so the mast is not one
// regular stack (Brian, 2026-12-09); the variant without them is kept for the side-by-side
export const VARIANT = { accents: true };
// coil hoops: [height, inner radius], 12 px outside the corner posts so the climber passes inside them
export const RINGS = SLOTS.filter((_, k) => k % 3 !== 2).map((y) => [y, Math.round(mastHalf(y) * Math.SQRT2 + 12.5)]);
// field rings: [height, inner radius], 4 px outside the coil hoops
export const HALOS = Object.fromEntries(SLOTS.filter((_, k) => k % 3 === 2).map((y, i) => [i + 2, [y, Math.round(mastHalf(y) * Math.SQRT2 + 18.5)]]));
const RING_T = 2, RING_H = 8, HALO_T = 2, HALO_H = 6;
// the second and fourth accent hoops from the bottom carry a wide rotor rim (Brian, 2026-12-09: the motif of the
// tower, repeated in its light and motion): SPOKE px of spokes from the flange out to the rim
const BIG = new Set([2, 6]), SPOKE = 10, RIM_T = 4, RIM_H = 22;
// the climber: twin rails (5 x 4 px) on the south face; it parks two blocks above the deck, the capsule rides inside it
const RAIL_X = 12, RAIL_W = 5, RAIL_D = 4, CL_Y = DECK_TOP + 32, CL_H = 50, CL_W = RAIL_X + RAIL_W + 3, CL_D = 14, CL_TOP_Y = MAST_TOP - 9 - CL_H;
const POD = { w: 11, h: 40, d: 5, y: 9, z: 20 };
const deg = (r) => (r * 180) / Math.PI;

export const meta = {
  title: 'Space Elevator', note: 'Milestone delivery tower: a capsule lifted from the bay through the deck and carried up the mast by a climber through slim coil hoops; one floating field ring per opened stage.',
  concept: 'r8-elevator/A3', conceptView: [-18, -12.5], footprint: [19, 19], height: 55, tier: 1,
  ports: [{ id: 'capsule', kind: 'item', face: 'west', cell: [9, 0] }, { id: 'noyau', kind: 'item', face: 'east', cell: [9, 0] }],
  // the parts that tell the process: they must read on the reviewer's sheet (tools/pix/visibility.mjs)
  process: [{ name: 'rails', parts: ['rail_south*'] }, { name: 'climber', parts: ['climber*'] }, { name: 'capsule', parts: ['pod#*'] }, { name: 'ports', parts: ['port_*', 'duct_*'] }],
  joints: {
    ...Object.fromEntries(RINGS.map((_, k) => [`glow_${k + 1}`, { type: 'free', light: true, why: 'the lit band of a coil hoop: it dims, breathes and flashes (scale only)' }])),
    ...Object.fromEntries(Object.keys(HALOS).map((n) => [`halo_${n}`, { type: 'free', why: 'a levitating field ring: it turns about the mast axis, bobs, and condenses into place when its stage opens' }])),
    pod: { type: 'free', respawn: true, why: 'the capsule: lifted up the core, handed to the climber, released into the field at the top of the rails; a new one is loaded in the bay while hidden' },
    climber: { type: 'free', why: 'the climber rides the twin rails up the tapered south face (it follows the face as it leans in) and comes back down' },
    ...Object.fromEntries(['rotor_cw', 'rotor_ccw'].map((r) => [r, { type: 'free', why: 'one set of slewing hoops: they turn about the mast axis on their bearing shoes (rotation about y only); the axis is the hollow mast, not a pin' }])),
    ...Object.fromEntries(RINGS.map((_, k) => [`arc_${k + 1}`, { type: 'free', light: true, why: 'launch lightning round a rotor rim: folded flat when it does not strike (scale only)' }]).filter((_, k) => VARIANT.accents && BIG.has(k))),
    burst: { type: 'free', light: true, why: 'the beacon on the spire tip, blown into a release flash' },
    portal: { type: 'free', light: true, why: 'the violet field at the back of the bay flares for the lift' },
  },
  lint: { allow: [
    { a: 'halo_*', check: 'floating', why: 'the field rings levitate around the mast (C1, C3, C4): the field holds them, nothing touches them' },
    { a: 'pod#*', check: 'floating', why: 'the capsule rides the lift field up the core (maglev): it touches nothing between the bay and the climber' },
    { a: 'leg_*', b: 'deck#*', check: 'overlap', why: 'the leg heads are socketed into the deck band' },
  ] },
};
export const look = { glow: 1.0 };

export function build(b, { mat }) {
  // ---------------------------------------------------------------- materials (A3: white ceramic and graphite, orange trims, violet field)
  // world-aligned helpers: texel row y on a side face is world height d.y1 - y (16 texels per block, 1 per px)
  const wy = (d, y) => Math.round(d.y1 - y);
  // paint one ramp per texel where fn returns a shade, leave the texel where it returns null
  const shadeFill = (d, ramp, fn) => d.fill((x, y) => { const k = fn(x, y); return k === null ? null : [ramp, k]; });
  // tier 8-9 finish (machine DA): clean ceramic and enamel, light grain on the graphite only
  const G0 = (ramp, design, o = {}) => mat(ramp, design, ramp === 'gph' ? o : { clean: true, ...o });
  // white panelled posts: a joint every 8 px of height (aligned across posts), bolts at the joints, a graphite band
  // every 48 px, a violet conduit line down wide faces
  const W = G0('wht', {
    side(d) {
      for (let y = 0; y < d.h; y++) {
        const h = wy(d, y);
        if (h % 8 === 0) { d.hline(0, y, d.w, 'gph', 2); if (d.w >= 4) { d.px(1, y - 1, 'wht', 1); d.px(d.w - 2, y - 1, 'wht', 1); } }
        else if (h % 8 === 7) d.hline(0, y, d.w, 'wht', 4);
        if (h % 48 >= 22 && h % 48 < 25) d.hline(0, y, d.w, 'gph', h % 48 === 22 ? 3 : 2);
      }
      if (d.w >= 6) for (let y = 0; y < d.h; y++) if (wy(d, y) % 8 > 1 && wy(d, y) % 8 < 6) d.px(Math.floor(d.w / 2), y, 'wht', 1);
      if (d.w >= 14 && d.h >= 14) { d.rings(0, 0, d.w, d.h, [['wht', 1], ['wht', 4]]); d.rect(2, d.h - 4, d.w - 4, 2, 'sig', 2); d.vent(Math.floor(d.w / 2) - 3, 3, 6, Math.min(9, d.h - 9), 'gph'); }
    },
    top(d) { d.inset(0, 0, d.w, d.h, 'wht'); },
  });
  // graphite plate: staggered plates with a joint every 8 rows, rivets on the joints, an orange tick per plate
  // graphite panels: a seam every 16 px of height (world-aligned) and every 12 texels across, a lit edge under each
  // seam, rivets at the panel corners, an orange tick on one panel in four
  const plates = (d, ramp = 'gph') => {
    for (let y = 0; y < d.h; y++) {
      const h = wy(d, y);
      if (h % 16 === 0) d.hline(0, y, d.w, ramp, 0); else if (h % 16 === 15) d.hline(0, y, d.w, ramp, 3);
    }
    for (let x = 11; x < d.w - 1; x += 12) for (let y = 0; y < d.h; y++) if (wy(d, y) % 16) { d.px(x, y, ramp, 1); d.px(x + 1, y, ramp, 3); }
    for (let y = 0; y < d.h; y++) if (wy(d, y) % 16 === 14) for (let x = 2; x < d.w; x += 12) { d.px(x, y, ramp, 4); d.px(x + 7, y, ramp, 4); }
    for (let y = 0; y < d.h; y++) if (wy(d, y) % 16 === 4) for (let x = 4; x + 4 < d.w; x += 12) if (hsh(x, wy(d, y), d.seed) < 0.25) d.rect(x, y, 4, 1, 'sig', 2);
  };
  const G = G0('gph', { side(d) { if (d.w >= 8 && d.h >= 8) plates(d); else shadeFill(d, 'gph', (x, y) => ((x + y) % 5 === 0 ? 4 : y === 0 ? 3 : null)); }, top(d) { if (d.w >= 8 && d.h >= 8) d.checker(1, 1, d.w - 2, d.h - 2, 'gph', 2, 1, 2); } });
  // the lattice (A3: white posts over a dark core): graphite girts with a lit top edge and steel rivets; graphite
  // braces with a shaded edge and a lit rivet every 8 px
  const girt = G0('gph', { all(d) { d.fill((x, y) => ['gph', y === 0 ? 4 : y === d.h - 1 ? 0 : x % 4 === 1 ? 3 : 2]); for (let x = 2; x < d.w - 1; x += 8) d.px(x, Math.floor(d.h / 2), 'wht', 2); } });
  const brace = G0('gph', { all(d) { d.fill((x) => ['gph', x === 0 ? 3 : x === d.w - 1 ? 0 : 1]); for (let y = 3; y < d.h; y += 8) d.px(Math.floor(d.w / 2), y, 'gph', 4); } }, { clean: true });
  // accent flanges: an orange band on the rim, graphite on the flat faces, so the orange stays a line
  const orangeGirt = G0('sig', { side(d) { d.fill((x, y) => ['sig', y === 0 ? 4 : y === d.h - 1 ? 1 : x % 6 === 0 ? 1 : 2]); }, top(d) { d.fill((x, y) => ['gph', x % 6 === 0 ? 1 : (x + y) % 5 === 0 ? 3 : 2]); } });
  // orange trims and collars: lit top, bolt row, dark joint every 10 px
  const S = G0('sig', {
    side(d) { shadeFill(d, 'sig', (x, y) => (y === 0 ? 4 : y === d.h - 1 ? 0 : x % 10 === 0 ? 1 : null)); if (d.h >= 4) for (let x = 3; x < d.w - 2; x += 5) d.bolt(x, Math.floor(d.h / 2) - 1, 'sig'); if (d.h >= 9) d.stripes(1, d.h - 4, d.w - 2, 2, ['gph', 1], ['sig', 3], { width: 2 }); },
    top(d) { shadeFill(d, 'sig', (x, y) => (x === 0 || y === 0 ? 4 : (x + y) % 7 === 0 ? 1 : null)); for (let x = 3; x < d.w - 2; x += 6) for (let y = 3; y < d.h - 2; y += 6) d.bolt(x, y, 'sig'); },
  });
  // steel trims (A3 keeps orange to joints and feet): white steel with a lit top, a dark joint every 10 px and bolts
  const T = G0('wht', {
    side(d) { shadeFill(d, 'wht', (x, y) => (y === 0 ? 4 : y === d.h - 1 ? 0 : x % 10 === 0 ? 1 : (x + y) % 6 === 0 ? 3 : 2)); if (d.h >= 4) for (let x = 3; x < d.w - 2; x += 6) d.px(x, Math.floor(d.h / 2), 'gph', 2); },
    top(d) { shadeFill(d, 'wht', (x, y) => (x === 0 || y === 0 ? 4 : (x + y) % 7 === 0 ? 1 : 2)); for (let x = 3; x < d.w - 2; x += 6) for (let y = 3; y < d.h - 2; y += 6) d.px(x, y, 'gph', 2); },
  });
  // the hub band: plates, a row of violet field windows, an orange line
  const hubMat = G0('gph', {
    side(d) {
      plates(d);
      if (d.h >= 14) { const y = Math.floor(d.h / 2) - 2; for (let x = 3; x + 3 < d.w; x += 7) { d.rect(x, y, 3, 4, 'gph', 0); d.rect(x + 1, y + 1, 1, 2, 'vio', 3); } d.hline(0, d.h - 3, d.w, 'sig', 2); d.hline(0, 1, d.w, 'gph', 4); }
    },
    top(d) { d.checker(0, 0, d.w, d.h, 'gph', 2, 1, 2); d.fill((x, y) => (x % 12 === 0 || y % 12 === 0 ? ['gph', 0] : null)); for (let x = 6; x < d.w; x += 12) for (let y = 6; y < d.h; y += 12) d.bolt(x, y, 'gph'); },
  });
  // white panels on the legs (A3: graphite legs, big white panels, orange only at the joints and feet): framed, a
  // vent, a recessed service strip, rivets
  const legPanel = G0('whp', {
    all(d) {
      d.rings(0, 0, d.w, d.h, [['whp', 1], ['whp', 4]]);
      for (let y = 10; y < d.h - 4; y += 10) { d.hline(2, y, d.w - 4, 'whp', 1); d.hline(2, y + 1, d.w - 4, 'whp', 4); }
      if (d.w >= 12 && d.h >= 24) { d.vent(3, 4, d.w - 6, 6, 'gph'); d.inset(2, d.h - 8, d.w - 4, 4, 'whp'); d.hline(3, d.h - 6, d.w - 6, 'gph', 2); }
      for (let y = 4; y < d.h - 2; y += 6) { d.px(1, y, 'whp', 0); d.px(d.w - 2, y, 'whp', 0); }
    },
  });
  // coil rings: dark violet bodies with a lit lip; the clamps are white
  const VD = G0('viod', { all(d) { d.fill((x, y) => ['viod', y === 0 ? 4 : y === d.h - 1 ? 0 : x % 6 === 0 ? 1 : (x + y) % 9 === 0 ? 3 : 2]); if (d.h >= 6) d.hline(0, 1, d.w, 'viod', 4); } }, { clean: true });
  const clamp = G0('wht', { all(d) { shadeFill(d, 'wht', (x, y) => (y === 0 ? 4 : y === d.h - 1 ? 1 : x === 0 ? 3 : null)); d.px(Math.floor(d.w / 2), Math.floor(d.h / 2), 'sig', 3); } });
  // lit bands (glow): a bright core line, dithered edges, sparks
  const band = (ramp) => mat(ramp, { all(d) { d.fill((x, y) => { const mid = Math.abs(y - (d.h - 1) / 2); return [ramp, mid < 0.6 ? ((x % 5) ? 2 : 3) : mid < 1.6 ? 2 : (x + y) % 4 === 0 ? 1 : 0]; }); } }, { clean: true });
  const V = band('vio'), C = band('cyn');
  const ARC = mat('cyn', { all(d) { d.fill((x, y) => ['cyn', (x + y) % 3 ? 4 : 3]); } }, { clean: true });
  // the field rings: dark violet bodies, graphite rims, violet emitter dots (one ring family with the coil hoops)
  const haloMat = G0('gph', {
    side(d) { d.fill((x, y) => (y === 0 ? ['gph', 4] : y === d.h - 1 ? ['gph', 0] : x % 8 === 4 ? ['gph', 3] : ['viod', 3])); for (let x = 2; x < d.w; x += 8) d.px(x, Math.floor(d.h / 2), 'vio', 2); },
    top(d) { d.fill((x, y) => ['viod', y === 0 || y === d.h - 1 ? 1 : x % 10 === 0 ? 1 : (x + y) % 7 === 0 ? 4 : 3]); for (let x = 5; x < d.w; x += 10) d.px(x, Math.floor(d.h / 2), 'vio', 2); },
  });
  const node = G0('wht', { all(d) { d.rings(0, 0, d.w, d.h, [['wht', 1], ['wht', 4]]); d.rect(Math.max(1, Math.floor(d.w / 2) - 1), Math.max(1, Math.floor(d.h / 2) - 1), 2, 2, 'vio', 4); } });
  // the bay: graphite walls in plates with vents; white recess jambs with house warning stripes; the lintel carries the brand
  const bayWall = G0('gph', { side(d) { plates(d); if (d.w >= 20 && d.h >= 30) { d.vent(4, 6, d.w - 8, 8, 'gph'); d.inset(4, d.h - 18, d.w - 8, 10, 'gph'); d.rect(6, d.h - 15, d.w - 12, 1, 'vio', 2); } }, top(d) { d.checker(0, 0, d.w, d.h, 'gph', 2, 1, 2); } });
  const jamb = G0('wht', { all(d) { d.rings(0, 0, d.w, d.h, [['wht', 1], ['wht', 4]]); for (let y = 6; y < d.h - 6; y += 12) d.hline(1, y, d.w - 2, 'wht', 1); if (d.w >= 6) d.stripes(1, d.h - 8, d.w - 2, 6, ['sig', 2], ['gph', 1], { width: 2 }); for (let y = 3; y < d.h; y += 6) d.px(Math.floor(d.w / 2), y, 'wht', 0); } });
  const lintel = G0('sig', { all(d) { d.fill((x, y) => ['sig', y === 0 ? 4 : y === d.h - 1 ? 0 : 2]); if (d.face === 'south' && d.w >= 12) { d.rect(Math.floor(d.w / 2) - 6, 1, 12, d.h - 2, 'gph', 1); d.hexMark(Math.floor(d.w / 2) - 4, Math.max(1, Math.floor((d.h - 8) / 2)), { rim: ['sig', 3], faces: [['wht', 4], ['wht', 2], ['sig', 2]] }); } else for (let x = 2; x < d.w; x += 4) d.bolt(x, 2, 'sig'); } });
  // the portal: a violet field with a bright core and slow rings
  const portal = mat('vio', { all(d) { d.radial((r) => ['vio', r < 4 ? 4 : Math.floor(r) % 5 === 0 ? 3 : r > Math.min(d.w, d.h) / 2 + 2 ? 1 : 2]); } }, { clean: true });
  const portFace = (d) => { d.rings(0, 0, d.w, d.h, [['sig', 3], ['gph', 0]]); d.rect(2, 2, d.w - 4, d.h - 4, 'gph', 1); d.rect(4, 4, d.w - 8, d.h - 8, 'gph', 0); d.px(2, 2, 'vio', 3); };
  const port = G0('sig', { west: portFace, east: portFace, side(d) { d.fill((x, y) => ['sig', y === 0 ? 4 : y === d.h - 1 ? 1 : 2]); } });
  const crate = G0('sig', { all(d) { d.rings(0, 0, d.w, d.h, [['gph', 1], ['gph', 3]]); d.fill((x, y) => (x === y || x === d.w - 1 - y ? ['sig', 1] : null)); d.rings(0, 0, d.w, d.h, [['gph', 1]]); } });
  // the capsule: white shell with panel lines, a tall violet window on each side, an orange skid band
  const podMat = mat('wht', { all(d) { shadeFill(d, 'wht', (x, y) => (y === 0 ? 4 : y === d.h - 1 ? 1 : x === 0 ? 3 : x === Math.floor(d.w / 2) ? 2 : null)); if (d.side) { for (let y = 10; y < d.h - 2; y += 10) d.hline(1, y, d.w - 2, 'wht', 1); if (d.w >= 8 && d.h >= 20) { d.rect(Math.floor(d.w / 2) - 3, 3, 6, d.h - 12, 'gph', 0); d.rect(Math.floor(d.w / 2) - 2, 4, 4, d.h - 14, 'vio', 2); d.px(Math.floor(d.w / 2) - 1, 5, 'vio', 4); } d.rect(1, d.h - 4, d.w - 2, 2, 'sig', 2); } else d.rings(1, 1, d.w - 2, d.h - 2, [['wht', 1]]); } }, { clean: true });
  // the capsule shell itself: panel lines, rivet columns, the hatch round its window with amber status lights, a
  // serial stencil, and a framed cargo hatch on the lid
  const podShell = mat('wht', {
    all(d) {
      shadeFill(d, 'wht', (x, y) => (y === 0 ? 4 : y === d.h - 1 ? 1 : x === 0 ? 3 : null));
      if (d.side && d.h >= 20) {
        for (let y = 3; y < d.h - 3; y += 4) { d.px(1, y, 'wht', 1); d.px(d.w - 2, y, 'wht', 1); }
        for (const y of [8, 30]) d.hline(1, y, d.w - 2, 'wht', 1);
        if (d.w >= 14) {
          const c = Math.floor(d.w / 2);
          d.rings(c - 5, 2, 10, d.h - 9, [['wht', 1], ['wht', 4]]);
          d.rect(c - 3, 4, 6, d.h - 14, 'gph', 0); d.rect(c - 2, 5, 4, d.h - 16, 'vio', 2); d.px(c - 1, 6, 'vio', 4); d.vline(c + 1, 8, d.h - 22, 'vio', 3);
          d.px(c - 4, 3, 'amb', 3); d.px(c + 3, 3, 'amb', 3);
          for (let i = 0; i < 3; i++) d.rect(2 + i * 2, 12, 1, 3, 'gph', 2);
          d.hline(d.w - 6, 13, 4, 'gph', 2);
        } else { d.rect(Math.floor(d.w / 2) - 1, 10, 2, 12, 'gph', 1); d.px(Math.floor(d.w / 2), 12, 'cyn', 3); }
        warn(d, 1, d.h - 4, d.w - 2, 2, 2);
      } else if (!d.side) { d.rings(1, 1, d.w - 2, d.h - 2, [['wht', 1]]); d.rings(3, 2, d.w - 6, d.h - 4, [['sig', 2], ['gph', 1]]); d.rect(5, 4, d.w - 10, d.h - 8, 'gph', 0); d.hline(5, 4, d.w - 10, 'vio', 2); d.bolt(1, 1, 'wht'); d.bolt(d.w - 3, 1, 'wht'); }
    },
  }, { clean: true });
  const podBand = mat('sig', { all(d) { d.fill((x, y) => ['sig', y === 0 ? 4 : x % 3 === 0 ? 1 : 2]); } }, { clean: true });

  // ---------------------------------------------------------------- detail pass (Brian, 2026-12-15): a working loading bay, serviced legs
  // house warning stripes (orange and graphite, never yellow) on a diagonal
  const warn = (d, x, y, w, h, wd = 3) => d.stripes(x, y, w, h, ['gph', 1], ['sig', 2], { width: wd });
  // bay deck plate: tread plate, a warning border on three sides, drain pockets, and orange chevrons between the opening
  // and the lift pointing to the lift (-z)
  const floorMat = G0('gph', {
    top(d) {
      d.fill((x, y) => ['gph', (x + 2 * y) % 5 === 0 ? 3 : (x + 2 * y) % 5 === 1 ? 1 : 2]);
      warn(d, 0, 0, 3, d.h); warn(d, d.w - 3, 0, 3, d.h); warn(d, 0, 0, d.w, 3);
      const mid = Math.floor(d.w / 2);
      for (let y = 33; y < d.h - 4; y += 9) for (let i = 0; i < 4; i++) { d.px(mid - 4 + i, y + 3 - i, 'sig', 3); d.px(mid + 3 - i, y + 3 - i, 'sig', 3); }
      for (let y = 4; y < d.h - 2; y += 12) for (const x of [6, d.w - 9]) { d.rect(x, y, 3, 3, 'gph', 0); d.px(x + 1, y + 1, 'gph', 3); }
    },
    side(d) { d.fill((x, y) => ['gph', y === 0 ? 4 : x % 6 === 0 ? 1 : 2]); },
  });
  // the apron in front of the opening: a full warning field with a graphite walkway line
  const apronMat = G0('gph', { top(d) { warn(d, 0, 0, d.w, d.h, 4); d.rings(0, 0, d.w, d.h, [['gph', 0]]); }, side(d) { d.fill((x, y) => ['gph', y === 0 ? 4 : 1]); } });
  // floor track: dark steel with a polished running line and a bolt every 8 px
  const trackMat = G0('gph', { all(d) { d.fill((x, y) => ['gph', d.face === 'up' ? (x === 1 || y === 1 ? 4 : 2) : y === 0 ? 3 : 1]); if (d.face === 'up') for (let i = 3; i < Math.max(d.w, d.h); i += 8) d.px(d.w > d.h ? i : 0, d.w > d.h ? 0 : i, 'wht', 2); } }, { clean: true });
  // roller conveyor (troughs and sill, all running along x): rollers across the top, a steel rail on each long edge
  const rollerMat = G0('gph', {
    top(d) { d.fill((x, y) => (y === 0 || y === d.h - 1 ? ['wht', 2] : ['gph', x % 3 === 0 ? 4 : x % 3 === 1 ? 2 : 0])); },
    side(d) { d.fill((x, y) => ['wht', y === 0 ? 4 : y === d.h - 1 ? 1 : 2]); for (let x = 2; x < d.w - 1; x += 4) d.bolt(x, 2, 'wht'); },
  });
  // cargo crates: orange boards with graphite corner irons and a stencil stroke; Noyau cells: violet core in a graphite cage
  const cargo = G0('sig', { all(d) { d.fill((x, y) => ['sig', y % 3 === 0 ? 1 : (x + y) % 7 === 0 ? 3 : 2]); d.rings(0, 0, d.w, d.h, [['gph', 1]]); for (const [x, y] of [[0, 0], [d.w - 2, 0], [0, d.h - 2], [d.w - 2, d.h - 2]]) d.rect(x, y, 2, 2, 'gph', 3); if (d.w >= 5 && d.h >= 4) d.hline(2, Math.floor(d.h / 2), d.w - 4, 'wht', 4); } });
  const cell = G0('gph', { all(d) { d.fill((x, y) => (x === 0 || y === 0 || x === d.w - 1 || y === d.h - 1 || x % 3 === 0 ? ['gph', x % 3 === 0 ? 3 : 1] : ['vio', (x + y) % 4 ? 2 : 3])); } });
  // the Noyau hopper: graphite bin with ribs and a violet window, a glowing charge seen from above
  const hopperMat = G0('gph', {
    side(d) { plates(d); d.rings(0, 0, d.w, d.h, [['gph', 3]]); if (d.w >= 8) { d.rect(Math.floor(d.w / 2) - 2, 3, 4, d.h - 7, 'gph', 0); d.rect(Math.floor(d.w / 2) - 1, 4, 2, d.h - 9, 'vio', 2); } },
    top(d) { d.fill((x, y) => (x < 2 || y < 2 || x > d.w - 3 || y > d.h - 3 ? ['gph', 3] : ['vio', (x * 3 + y) % 5 ? 2 : 4])); },
  });
  // crane: orange bridge with warning ends and a bolt row, graphite trolley with a winch drum stroke
  const bridgeMat = G0('sig', {
    side(d) { d.fill((x, y) => ['sig', y === 0 ? 4 : y === d.h - 1 ? 0 : x % 8 === 0 ? 1 : 2]); warn(d, 0, 0, 6, d.h, 2); warn(d, d.w - 6, 0, 6, d.h, 2); for (let x = 9; x < d.w - 8; x += 6) d.px(x, 1, 'gph', 2); },
    top(d) { d.fill((x, y) => ['sig', x % 8 === 0 ? 1 : 3]); },
  });
  const trolleyMat = G0('gph', { all(d) { d.fill((x, y) => ['gph', y === 0 ? 4 : y === d.h - 1 ? 0 : 2]); if (d.w >= 6) { d.rect(1, 1, d.w - 2, 2, 'wht', 2); d.hline(1, 2, d.w - 2, 'gph', 1); d.px(d.w - 2, d.h - 2, 'amb', 3); } } });
  // cyan service lamps and amber beacons: a framed glowing core
  const lamp = (ramp) => mat(ramp, { all(d) { d.fill((x, y) => (x === 0 || y === 0 || x === d.w - 1 || y === d.h - 1 ? ['gph', 2] : [ramp, (x + y) % 3 ? 3 : 4])); } }, { clean: true });
  const CL = lamp('cyn'), AL = lamp('amb');
  // the fill gauge on the back wall: a graphite bezel, cyan bars filling up, a violet ready mark
  const gaugeMat = G0('gph', { all(d) { d.rings(0, 0, d.w, d.h, [['wht', 2], ['gph', 0]]); if (d.face === 'south' && d.w >= 8) { for (let y = 2; y < d.h - 2; y += 2) { const f = Math.round((d.w - 5) * Math.min(1, 0.25 + (d.h - y) / d.h)); d.rect(2, y, f, 1, 'cyn', y < 6 ? 1 : 3); } d.rect(d.w - 3, 2, 1, 2, 'vio', 4); } } });
  // a valve panel: white plate, an orange hand wheel, pipe stubs
  const valveMat = G0('wht', { all(d) { d.rings(0, 0, d.w, d.h, [['wht', 1], ['wht', 4]]); if (d.face === 'south' && d.w >= 8) { const cx = Math.floor(d.w / 2), cy = Math.floor(d.h / 2) - 1; d.fill((x, y) => { const r = Math.hypot(x - cx, y - cy); return r > 2.2 && r < 3.6 ? ['sig', 3] : r < 1 ? ['gph', 1] : null; }); d.rect(1, d.h - 3, d.w - 2, 1, 'gph', 2); } } });
  // the annex hatches (outer faces and inner walls): a dark mouth in a white frame, a lit status line, warning sill
  const hatchMat = G0('wht', { all(d) { d.rings(0, 0, d.w, d.h, [['wht', 1], ['wht', 4]]); if (d.side && d.w >= 10 && d.h >= 10) { d.rect(2, 2, d.w - 4, d.h - 7, 'gph', 0); d.hline(3, 3, d.w - 6, 'gph', 2); d.hline(2, d.h - 5, d.w - 4, 'cyn', 3); warn(d, 1, d.h - 4, d.w - 2, 3, 2); } } });
  // legs: a hazard-striped foot, a cable tray, a ladder, junction boxes and a maintenance hatch panel
  const footMat = G0('gph', { side(d) { plates(d); warn(d, 0, Math.max(0, d.h - 10), d.w, Math.min(8, d.h), 4); d.hline(0, Math.max(0, d.h - 11), d.w, 'gph', 4); }, top(d) { d.checker(0, 0, d.w, d.h, 'gph', 2, 1, 2); for (let x = 2; x < d.w; x += 6) d.bolt(x, 1, 'gph'); } });
  const flangeMat = G0('gph', { all(d) { d.fill((x, y) => ['gph', y === 0 ? 4 : y === d.h - 1 ? 0 : 2]); for (let x = 2; x < d.w - 1; x += 6) d.px(x, Math.max(0, Math.floor(d.h / 2) - 1), 'sig', 3); } });
  const trayMat = G0('gph', { all(d) { d.fill((x, y) => ['gph', x === 0 || x === d.w - 1 ? 3 : y % 12 === 0 ? 3 : (x + y) % 4 === 0 ? 1 : 0]); } });
  const cableMat = (ramp, k) => mat(ramp, { all(d) { d.fill((x, y) => [ramp, y % 9 === 0 ? k - 2 : y % 9 === 1 ? Math.min(4, k + 1) : (x + y) % 4 === 0 ? Math.min(4, k + 1) : x === 0 ? k - 1 : k]); for (let y = 5; y < d.h; y += 18) d.hline(0, y, d.w, 'wht', 4); } }, { clean: true });
  const cableV = cableMat('viod', 3), cableO = cableMat('sig', 2);
  const strapMat = G0('wht', { all(d) { d.fill((x, y) => ['wht', y === 0 ? 4 : 2]); d.px(1, 0, 'gph', 2); d.px(d.w - 2, 0, 'gph', 2); } });
  // painted stiles on both edges, so it reads as a ladder and not as teeth from a distance
  const ladderMat = G0('gph', { all(d) { d.fill((x, y) => (x === 0 || x === d.w - 1 ? ['wht', x === 0 ? 3 : 2] : y % 5 === 0 ? ['wht', 2] : ['gph', x % 4 === 0 ? 2 : 1])); } });
  const jboxMat = G0('wht', {
    all(d) {
      d.rings(0, 0, d.w, d.h, [['wht', 1], ['wht', 4]]);
      if (d.w >= 6 && d.h >= 10) { d.hline(1, 3, d.w - 2, 'wht', 1); d.px(2, 1, 'cyn', 4); d.rect(d.w - 3, Math.floor(d.h / 2), 1, 3, 'gph', 1); for (let i = 0; i < 3; i++) d.hline(Math.floor(d.w / 2) - i, d.h - 5 + i, 2 * i + 1, 'sig', 2); }
    },
  });
  const hatchPanel = G0('whp', {
    all(d) {
      d.rings(0, 0, d.w, d.h, [['whp', 1], ['whp', 4]]);
      if (d.w >= 12 && d.h >= 20) {
        d.rings(2, 2, d.w - 4, d.h - 4, [['gph', 2]]);
        for (const y of [4, d.h - 7]) d.rect(2, y, 2, 3, 'gph', 3);
        d.rect(Math.floor(d.w / 2) - 3, 5, 6, 4, 'gph', 0); d.rect(Math.floor(d.w / 2) - 2, 6, 4, 2, 'cyn', 2);
        warn(d, 3, d.h - 5, d.w - 6, 2, 2);
        d.hline(5, Math.floor(d.h / 2) + 2, d.w - 10, 'gph', 2); d.hline(5, Math.floor(d.h / 2) + 4, d.w - 12, 'gph', 2);
      }
    },
  });

  const count = {};
  const next = (name) => `${name}#${(count[name] = (count[name] || 0) + 1)}`;
  // a hollow regular n-gon band around the y axis: one box per side, rotated about the axis
  const hoop = (name, y, rIn, t, h, n, m, spin = 0) => range(n).forEach((i) => {
    const half = (rIn + t) * Math.tan(Math.PI / n) + 0.1, e = i % 2 ? 0.01 : 0;
    // the tangential ends sit inside the neighbouring slabs (each overlaps by 0.1 px): never seen, so not drawn
    b.box(next(name), [rIn, y - h / 2 + e, -half], [rIn + t, y + h / 2 - e, half], m, { origin: [0, y, 0], rotation: [0, spin + (i * 360) / n, 0], hide: ['north', 'south'] });
  });
  // an octagonal slab with a square opening in the middle (the capsule passes through)
  const octHole = (name, y0, y1, H, c, h, m) => {
    b.box(next(name), [-H + c, y0, -H], [H - c, y1, -h], m);
    b.box(next(name), [-H + c, y0, h], [H - c, y1, H], m);
    b.box(next(name), [-H, y0 + 0.01, -H + c], [-h, y1 - 0.01, H - c], m);
    b.box(next(name), [h, y0 + 0.01, -H + c], [H, y1 - 0.01, H - c], m);
    const s = c / Math.SQRT2;
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const cx = sx * (H - c), cz = sz * (H - c);
      b.box(next(name), [cx - s, y0 + 0.02, cz - s], [cx + s, y1 - 0.02, cz + s], m, { origin: [cx, y0, cz], rotation: [0, 45, 0] });
    }
  };
  // a square slab with a square opening in the middle
  const slabHole = (name, y0, y1, x0, x1, z0, z1, h, m) => {
    b.box(next(name), [x0, y0, z0], [x1, y1, -h], m);
    b.box(next(name), [x0, y0, h], [x1, y1, z1], m);
    b.box(next(name), [x0, y0 + 0.01, -h], [-h, y1 - 0.01, h], m);
    b.box(next(name), [h, y0 + 0.01, -h], [x1, y1 - 0.01, h], m);
  };
  // four corner posts of half-width M and section P
  const posts = (name, y0, y1, M, P, m) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(next(name), [sx > 0 ? M - P : -M, y0, sz > 0 ? M - P : -M], [sx > 0 ? M : -M + P, y1, sz > 0 ? M : -M + P], m); };
  // X braces on the four faces of a square bay of half-width M between two girts
  const xBraces = (name, ya, yb, M, P, m, skipSouth = false) => {
    const inner = M - P, h = yb - ya - 3, ym = ya + 3 + h / 2, len = Math.hypot(2 * inner, h) - 2, a = deg(Math.atan2(2 * inner, h)), w = 1.25;
    for (const [s, dz] of [[1, 0], [-1, 0.02]]) {
      b.box(next(name), [-w, ym - len / 2, -M + 0.5 + dz], [w, ym + len / 2, -M + 2.5 + dz], m, { origin: [0, ym, -M + 1.5], rotation: [0, 0, s * a] });
      if (!skipSouth) b.box(next(name), [-w, ym - len / 2, M - 2.5 - dz], [w, ym + len / 2, M - 0.5 - dz], m, { origin: [0, ym, M - 1.5], rotation: [0, 0, s * a] });
      b.box(next(name), [-M + 0.5 + dz, ym - len / 2, -w], [-M + 2.5 + dz, ym + len / 2, w], m, { origin: [-M + 1.5, ym, 0], rotation: [s * a, 0, 0] });
      b.box(next(name), [M - 2.5 - dz, ym - len / 2, -w], [M - 0.5 - dz, ym + len / 2, w], m, { origin: [M - 1.5, ym, 0], rotation: [s * a, 0, 0] });
    }
  };
  const girtRing = (name, y, M, P, m) => {
    const inner = M - P;
    b.box(next(name), [-inner, y, -M], [inner, y + 3, -M + 3], m); b.box(next(name), [-inner, y, M - 3], [inner, y + 3, M], m);
    b.box(next(name), [-M, y, -inner], [-M + 3, y + 3, inner], m); b.box(next(name), [M - 3, y, -inner], [M, y + 3, inner], m);
  };
  // the tapered mast: corner posts lean in evenly, girts and braces follow the half-width at their height. The south
  // face has no braces in the first and last bays: the capsule passes there between the core and the climber.
  const taper = (name, y0, y1, girts, P, m) => {
    const d = mastHalf(y0) - mastHalf(y1), a = deg(Math.atan2(d, y1 - y0)), len = Math.hypot(y1 - y0, d * Math.SQRT2);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const M = mastHalf(y0), cx = sx * (M - P / 2), cz = sz * (M - P / 2);
      b.box(next(name), [cx - P / 2, y0, cz - P / 2], [cx + P / 2, y0 + len, cz + P / 2], m.post, { origin: [cx, y0, cz], rotation: [-sz * a, 0, sx * a] });
    }
    for (const y of girts) girtRing(name, y, mastHalf(y + 1.5), P, m.girt);
    girts.slice(0, -1).forEach((ya, i) => xBraces(name, ya, girts[i + 1], mastHalf((ya + girts[i + 1] + 3) / 2), P, m.brace, i === 0 || i === girts.length - 2));
  };
  // a rail on one face of the tapered mast, leaning in with it: x across the face, from the girt above the deck to the crown
  const lean = deg(Math.atan2(MAST_M0 - MAST_M1, MAST_TOP - MAST_Y0));
  const faceRail = (name, yaw, x0, x1, depth, m) => {
    const y0 = MAST_Y0 + 6, y1 = MAST_TOP - 0.5, M = mastHalf(y0), len = Math.hypot(y1 - y0, mastHalf(y0) - mastHalf(y1));
    b.group(name, [0, y0, 0], () => b.box(next(name), [x0, y0, M], [x1, y0 + len, M + depth], m, { origin: [0, y0, M], rotation: [-lean, 0, 0] }), [0, yaw, 0]);
  };

  // ---------------------------------------------------------------- four legs: corner pad, stepped clad beam, white panels
  // one stepped section per [from, to, half width, half depth] along the beam, measured from the pad
  const SECTIONS = [[0, 22, 19, 17], [22, 54, 16, 14], [54, 86, 17, 15], [86, 94, 19, 17], [94, 124, 15, 13], [124, 154, 14, 12], [154, 184, 15, 13], [184, 190, 17, 15], [190, 220, 14, 12], [220, 226, 16, 14], [226, LEG_LEN + 8, 12, 10]];
  const PANELS = new Set([1, 2, 4, 5, 6, 8]);
  [['leg_se', 45, 1, 1], ['leg_ne', 135, 1, -1], ['leg_nw', -135, -1, -1], ['leg_sw', -45, -1, 1]].forEach(([name, yaw, sx, sz]) => {
    const cx = sx * PAD_C, cz = sz * PAD_C;
    b.group(`${name}_pad`, [cx, 0, cz], () => {
      b.chamfer(`${name}_plinth`, [cx - PAD - 3, 0, cz - PAD - 3], [cx + PAD + 3, 3, cz + PAD + 3], G, 6);
      b.box(next(name), [cx - PAD, 3, cz - PAD], [cx + PAD, 7, cz + PAD], hubMat);
      b.box(next(name), [cx - PAD + 3, 7, cz - PAD + 3], [cx + PAD - 3, PAD_TOP, cz + PAD - 3], S);
      for (const [ax, az] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) b.box(next(name), [cx + ax * (PAD - 2) - 1.5, 7, cz + az * (PAD - 2) - 1.5], [cx + ax * (PAD - 2) + 1.5, 10, cz + az * (PAD - 2) + 1.5], clamp);
      for (const s of [-1, 1]) {
        b.box(next(name), [cx + s * (PAD - 3), 7, cz - 2], [cx + s * (PAD - 1), PAD_TOP - 1, cz + 2], T);
        b.box(next(name), [cx - 2, 7, cz + s * (PAD - 3)], [cx + 2, PAD_TOP - 1, cz + s * (PAD - 1)], T);
      }
    });
    b.group(name, [0, 0, 0], () => b.group(`${name}_beam`, [0, PAD_TOP, FOOT_R], () => {
      const y0 = PAD_TOP - 1, zc = FOOT_R;
      SECTIONS.forEach(([a, e, hu, hw], k) => {
        b.box(next(name), [-hu, y0 + a, zc - hw], [hu, y0 + e, zc + hw], k === 0 ? footMat : k === 9 ? S : k === 3 || k === 7 ? hubMat : G);
        if (!PANELS.has(k)) return;
        // white cladding on the outer face and both sides of every panelled section; the middle one is a service hatch
        b.box(next(name), [-hu + 4, y0 + a + 4, zc + hw], [hu - 4, y0 + e - 4, zc + hw + 1], k === 5 ? hatchPanel : legPanel);
        if (k === 5) b.box(next(`${name}_handle`), [4, y0 + (a + e) / 2 - 2, zc + hw + 1], [6, y0 + (a + e) / 2 + 2, zc + hw + 2], T);
        for (const s of [-1, 1]) b.box(next(name), [s > 0 ? hu : -hu - 1, y0 + a + 5, zc - hw + 4], [s > 0 ? hu + 1 : -hu, y0 + e - 5, zc + hw - 4], legPanel);
      });
      // the hydraulic lines are seated on the two widest collars only: the sections between are narrower
      for (const s of [-1, 1]) {
        b.box(next(`${name}_line`), [s > 0 ? 18.5 : -21.5, y0 + 8, zc - 1.5], [s > 0 ? 21.5 : -18.5, y0 + 186, zc + 1.5], T);
        b.box(next(`${name}_line`), [s > 0 ? 16.5 : -19, y0 + 185, zc - 2.5], [s > 0 ? 19 : -16.5, y0 + 189, zc + 2.5], clamp);
        // a junction box on the knee collar, beside the line, and a cyan service lamp on the collar's outer face
        b.box(next(`${name}_jbox`), [s > 0 ? 19 : -23, y0 + 80, zc + 4], [s > 0 ? 23 : -19, y0 + 100, zc + 13], jboxMat);
      }
      for (const [a, e] of [[87, 93], [185, 189]]) b.box(next(`${name}_lamp`), [-2.5, y0 + a, zc + SECTIONS.find(([p, q]) => a >= p && a < q)[3]], [2.5, y0 + e, zc + SECTIONS.find(([p, q]) => a >= p && a < q)[3] + 2], CL);
      // a bolted base flange round the foot (one piece with the beam)
      b.box(next(name), [-19.5, y0 + 1, zc - 18], [19.5, y0 + 5, zc + 18], flangeMat);
      // on the outer (upper) face, so they read from tower distance (Brian, option 2 on Assets#29): a ladder over the
      // left edges of the white panels and a cable tray over the right edges, leaving the panel middles, the hatch
      // window and the lamps in view; seated into the knee collars, standing off the narrower sections, two cables
      // strapped in the tray every 48 px. One compound with the beam.
      const IN0 = 24, IN1 = 216, TB = zc + 15, TZ = zc + 19;
      b.box(next(name), [6, y0 + IN0, TB], [12.5, y0 + IN1, TZ], trayMat, { hide: ['north'] });
      b.box(next(name), [-12.5, y0 + IN0, TB], [-6, y0 + IN1, TZ], ladderMat, { hide: ['north'] });
      b.box(next(name), [6.5, y0 + IN0 + 2, TZ], [9, y0 + IN1 - 2, TZ + 1.5], cableV, { hide: ['north'] });
      b.box(next(name), [9.75, y0 + IN0 + 2, TZ], [12, y0 + IN1 - 2, TZ + 1.5], cableO, { hide: ['north'] });
      for (const a of [46, 94, 142, 190]) b.box(next(name), [6, y0 + a, TZ], [12.5, y0 + a + 2, TZ + 2], strapMat, { hide: ['north'] });
    }, [-deg(LEG_SPLAY), 0, 0]), [0, yaw, 0]);
  });

  // ---------------------------------------------------------------- the deck: skirt, band with ribs and pipe runs, trim, floor, railings
  b.group('deck', [0, DECK_Y0, 0], () => {
    octHole('deck', DECK_Y0, DECK_Y0 + 6, DECK_H - 10, DECK_C - 5, LIFT, G);
    octHole('deck', DECK_Y0 + 6, DECK_TOP - 10, DECK_H, DECK_C, LIFT, hubMat);
    octHole('deck', DECK_TOP - 10, DECK_TOP - 5, DECK_H + 2, DECK_C + 1, LIFT, S);
    octHole('deck', DECK_TOP - 5, DECK_TOP, DECK_H - 2, DECK_C - 1, LIFT, hubMat);
    // on each of the four main faces: two ribs and a pipe run on brackets, with flanges
    for (const yaw of [0, 90, 180, 270]) b.group(`deck_face_${yaw}`, [0, DECK_Y0, 0], () => {
      const span = DECK_H - DECK_C;
      for (const u of [-span + 8, span - 11]) b.box(next('deck_rib'), [u, DECK_Y0 + 6, DECK_H], [u + 3, DECK_TOP - 10, DECK_H + 2], T);
      b.box(next('deck_pipe'), [-span + 2, DECK_Y0 + 9, DECK_H + 2], [span - 2, DECK_Y0 + 13, DECK_H + 5], T);
      for (const u of [-span + 5, -12, 10, span - 7]) b.box(next('deck_pipe'), [u, DECK_Y0 + 8, DECK_H - 0.5], [u + 2, DECK_Y0 + 14, DECK_H + 5.5], T);
      // railing: posts along the deck edge and a top rail
      for (const u of [-span, -span / 2, 0, span / 2, span]) b.box(next('rail_post'), [u - 1, DECK_TOP, DECK_H - 5], [u + 1, DECK_TOP + 9, DECK_H - 3], T);
      b.box(next('rail_bar'), [-span - 1, DECK_TOP + 9, DECK_H - 5], [span + 1, DECK_TOP + 10.5, DECK_H - 3], T);
      // knee struts from the core under the deck: they read the deck as carried, not floating on the legs
      const a = deg(Math.atan2(DECK_H - 14 - CORE, DECK_Y0 - 198)), len = Math.hypot(DECK_H - 14 - CORE, DECK_Y0 - 198) - 1, zm = (CORE + DECK_H - 14) / 2;
      for (const u of [-18.5, 15.5]) b.box(next('deck_strut'), [u, 209 - len / 2, zm - 1.5], [u + 3, 209 + len / 2, zm + 1.5], T, { origin: [u + 1.5, 209, zm], rotation: [a, 0, 0] });
    }, [0, yaw, 0]);
  });

  // ---------------------------------------------------------------- the bay: pad, walls, a wide open front, roof, the two port lines
  b.group('bay', [0, 0, 0], () => {
    b.chamfer('bay_plinth', [-73, 0, -47], [73, 3, 53], G, 6);
    b.box(next('bay'), [-70, 3, -44], [70, 6, 50], hubMat);
    for (const s of [-1, 1]) b.box(next('bay_bollard'), [s * 64 - 2, 6, 44], [s * 64 + 2, 13, 48], S);
    b.box(next('bay'), [-BAY_W, 6, -36], [BAY_W, ROOF_Y, -30], bayWall);
    b.box(next('bay'), [-BAY_W, 6.01, -30], [-BAY_W + 6, ROOF_Y, 28], bayWall);
    b.box(next('bay'), [BAY_W - 6, 6.01, -30], [BAY_W, ROOF_Y, 28], bayWall);
    b.box(next('bay'), [-BAY_W, 6, 28], [-OPEN, ROOF_Y, 34], jamb);
    b.box(next('bay'), [OPEN, 6, 28], [BAY_W, ROOF_Y, 34], jamb);
    b.box(next('bay'), [-OPEN, OPEN_TOP, 28], [OPEN, ROOF_Y, 34], lintel);
    // the frame proud of the opening, and two pilasters on the back wall
    b.box(next('bay_frame'), [-OPEN - 3, 6, 34], [-OPEN, OPEN_TOP + 3, 36.5], T);
    b.box(next('bay_frame'), [OPEN, 6, 34], [OPEN + 3, OPEN_TOP + 3, 36.5], T);
    b.box('bay_frame_top', [-OPEN, OPEN_TOP, 34], [OPEN, OPEN_TOP + 3, 36.5], T);
    b.box(next('bay_trim'), [-OPEN + 2, OPEN_TOP + 4, 26.5], [OPEN - 2, OPEN_TOP + 7, 28], T);
    for (const x of [-18, 14]) b.box(next('bay_pilaster'), [x, 6, -39], [x + 4, ROOF_Y, -36], T);
    // the roof steps in to the core shaft; both slabs are open over the lift
    slabHole('roof', ROOF_Y, ROOF_Y + 6, -BAY_W - 3, BAY_W + 3, -39, 37, LIFT, T);
    slabHole('roof', ROOF_Y + 6, BAY_TOP, -CORE - 6, CORE + 6, -CORE - 6, CORE + 6, LIFT, G);
    // the lift guides beside the portal, a conduit and the inlet of each port line on the inner side walls, the cradle
    for (const s of [-1, 1]) b.box(next('bay_guide'), [s * 22, 6, -30], [s * 24, ROOF_Y, -28], T);
    for (const s of [-1, 1]) b.box(next('bay_conduit'), [s * (BAY_W - 6), 52, -28], [s * (BAY_W - 8), 56, 26], T);
    for (const s of [-1, 1]) b.box(next('bay_inlet'), [s * (BAY_W - 6), 10, -8], [s * (BAY_W - 10), 24, 8], hatchMat);
    // the loading line (storyboard docs/storyboards/space_elevator/1_bay_loading.png): crates from the capsule port
    // land on the west roller sill, the bridge crane lowers them into the capsule held by the cradle, and the capsule
    // glides back in the lift field between two guide tracks. Module items stop in the Noyau hopper on the east side.
    b.box('bay_floor', [-BAY_W + 6, 6.01, -29.99], [BAY_W - 6, 7, 33.99], floorMat);
    b.box('bay_apron', [-22, 6, 34], [22, 7, 44], apronMat);
    for (const s of [-1, 1]) b.box(next('bay_track'), [s * 14.5 - 1, 7.01, -26], [s * 14.5 + 1, 8, 26], trackMat);
    b.box('bay_cradle', [-13, 7, POD.z - 7], [13, POD.y, POD.z + 7], S);
    for (const s of [-1, 1]) b.box(next('bay_clamp'), [s > 0 ? POD.w + 0.51 : -POD.w - 3, POD.y, POD.z - 3], [s > 0 ? POD.w + 3 : -POD.w - 0.51, POD.y + 14, POD.z + 3], jboxMat);
    b.box('bay_sill', [-BAY_W + 10, 7, -7], [-BAY_W + 22, 13, 7], rollerMat);
    b.box(next('bay_crate'), [-BAY_W + 11, 13, -6], [-BAY_W + 17, 19, 0], cargo);
    b.box(next('bay_crate'), [-BAY_W + 12, 13, 1], [-BAY_W + 18, 18, 6], cargo);
    b.box('bay_hopper', [BAY_W - 22, 7, -7], [BAY_W - 10, 21, 7], hopperMat);
    b.box('bay_hopper_lip', [BAY_W - 23, 21, -7.9], [BAY_W - 9, 23, 7.9], S);
    // the bridge crane on two wall runways, parked over the capsule, a crate on its hook
    for (const s of [-1, 1]) b.box(next('bay_runway'), [s > 0 ? BAY_W - 9 : -BAY_W + 6, 57, -26], [s > 0 ? BAY_W - 6 : -BAY_W + 9, 60, 26], T);
    b.box('bay_bridge', [-BAY_W + 6.5, 60, POD.z - 3], [BAY_W - 6.5, 64, POD.z + 3], bridgeMat);
    b.box('bay_trolley', [-6, 56.5, POD.z - 4], [6, 60, POD.z + 4], trolleyMat);
    for (const s of [-1, 1]) b.box(next('bay_hoist'), [s * 3 - 0.5, 54.5, POD.z - 0.5], [s * 3 + 0.5, 56.5, POD.z + 0.5], T);
    b.box('bay_hook', [-5, 53.5, POD.z - 3], [5, 54.5, POD.z + 3], T);
    b.box(next('bay_crate'), [-4.5, 50, POD.z - 3.5], [4.5, 53.5, POD.z + 3.5], cargo);
    // the back wall: the capsule fill gauge (east of the portal) and a valve panel (west); service lamps under the lintel
    b.box('bay_gauge', [26, 28, -30], [38, 46, -29], gaugeMat);
    b.box('bay_valve', [-38, 28, -30], [-26, 40, -28], valveMat);
    b.box('bay_lamps', [-OPEN + 6, 66, 26], [OPEN - 6, 68.6, 28.5], CL);
    // amber beacons on the front corners of the roof, and a control pedestal beside the opening
    for (const s of [-1, 1]) {
      b.box(next('bay_beacon_base'), [s * 44 - 2.5, 92, 30], [s * 44 + 2.5, 94, 35], S);
      b.box(next('bay_beacon'), [s * 44 - 1.5, 94, 31], [s * 44 + 1.5, 97, 34], AL);
    }
    for (const s of [-1, 1]) b.box(next('bay_walllamp'), [s > 0 ? BAY_W - 7 : -BAY_W + 6, 40, 12], [s > 0 ? BAY_W - 6 : -BAY_W + 7, 44, 18], CL);
    // an amber lamp over each annex hatch
    for (const s of [-1, 1]) b.box(next('bay_annex_lamp'), [s > 0 ? BAY_W + 20 : -BAY_W - 21.5, s > 0 ? 26 : 36, -2], [s > 0 ? BAY_W + 21.5 : -BAY_W - 20, s > 0 ? 29 : 39, 2], AL);
    b.box('bay_console', [OPEN + 6, 6, 38], [OPEN + 14, 18, 43], hopperMat);
    b.box('bay_console_screen', [OPEN + 5, 18, 37], [OPEN + 15, 21, 44], gaugeMat);
  });
  b.group('portal', [0, 36, -29.5], () => b.box('portal', [-20, 10, -30], [20, 62, -29], portal));
  // the capsule port (west, yellow hatch) and the Noyau port (east, green hopper): a 16 px end block on the grid edge,
  // a ribbed trough on short legs to an annex on the bay wall
  for (const [side, s] of [['west', -1], ['east', 1]]) b.group(`line_${side}`, [0, 0, 0], () => {
    const id = side === 'west' ? 'capsule' : 'noyau', inner = 70, annex = BAY_W + 20, outer = HALF - 8;
    b.box(`port_${id}`, [s * HALF, 0, -8], [s * outer, 16, 8], port);
    b.box(next(`duct_${side}`), [s * outer, 4, -7], [s * inner, 14, 7], rollerMat);
    // lots riding the open roller trough towards the annex hatch: crates for the capsule, violet cells for the Noyau
    for (const x of [inner + 4, inner + 24]) b.box(next(`load_${side}`), [s * x, 14, -5], [s * (x + 8), 20, 4], side === 'west' ? cargo : cell);
    for (let x = outer - 10; x > inner + 6; x -= 22) {
      b.box(next(`duct_${side}`), [s * x, 3, -8], [s * (x - 2), 15, 8], T);
      b.box(next(`duct_${side}`), [s * (x - 9), 0, -5], [s * (x - 13), 4, 5], G);
    }
    b.box(next(`annex_${side}`), [s * BAY_W, 6, -18], [s * annex, side === 'west' ? 42 : 32, 18], bayWall);
    if (side === 'west') b.box(next('annex_west'), [-annex - 1.5, 12, -10], [-annex, 34, 10], hatchMat);
    else {
      b.box(next('annex_east'), [annex, 8, -8], [annex + 1.5, 24, 8], hatchMat);
      b.box(next('annex_east'), [BAY_W + 4, 32, -14], [annex - 2, 38, 14], crate);
      b.box(next('annex_east'), [BAY_W + 2, 38, -16], [annex, 46, 16], crate);
    }
  });

  // ---------------------------------------------------------------- the core: a solid shaft from the bay roof to the deck, banded and ribbed; the lift runs inside
  b.group('core', [0, BAY_TOP, 0], () => {
    const t = 5;
    b.box(next('core'), [-CORE, BAY_TOP, -CORE], [CORE, DECK_Y0, -CORE + t], G);
    b.box(next('core'), [-CORE, BAY_TOP, CORE - t], [CORE, DECK_Y0, CORE], G);
    b.box(next('core'), [-CORE, BAY_TOP + 0.01, -CORE + t], [-CORE + t, DECK_Y0 - 0.01, CORE - t], G);
    b.box(next('core'), [CORE - t, BAY_TOP + 0.01, -CORE + t], [CORE, DECK_Y0 - 0.01, CORE - t], G);
    // the lift guides inside the shaft
    for (const sx of [-1, 1]) b.box(next('core_guide'), [sx > 0 ? CORE - t - 2 : -CORE + t, BAY_TOP, -2], [sx > 0 ? CORE - t : -CORE + t + 2, DECK_Y0, 2], T);
    // corner ribs and three bands
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(next('core_rib'), [sx > 0 ? CORE : -CORE - 3, BAY_TOP, sz > 0 ? CORE - 3 : -CORE], [sx > 0 ? CORE + 3 : -CORE, DECK_Y0, sz > 0 ? CORE : -CORE + 3], T);
    for (const y of [128, 160, 192]) {
      b.box(next('core_band'), [-CORE, y, CORE], [CORE, y + 4, CORE + 2], T); b.box(next('core_band'), [-CORE, y, -CORE - 2], [CORE, y + 4, -CORE], T);
      b.box(next('core_band'), [CORE, y, -CORE + 3], [CORE + 2, y + 4, CORE - 3], T); b.box(next('core_band'), [-CORE - 2, y, -CORE + 3], [-CORE, y + 4, CORE - 3], T);
    }
    // two pipe runs down the south face, with flanges
    for (const x of [-14, 10]) {
      b.box(next('core_pipe'), [x, BAY_TOP, CORE + 2], [x + 4, DECK_Y0, CORE + 6], T);
      for (let y = BAY_TOP + 12; y < DECK_Y0 - 6; y += 32) b.box(next('core_pipe'), [x - 1, y, CORE + 1.99], [x + 5, y + 2, CORE + 7], T);
    }
  });

  // ---------------------------------------------------------------- the mast (tapered lattice), its rails, the crown
  b.group('mast', [0, DECK_TOP, 0], () => {
    octHole('mast', DECK_TOP, DECK_TOP + 6, MAST_M0 + 4, 10, LIFT, T);
    taper('mast', DECK_TOP + 0.05, MAST_TOP, [DECK_TOP + 6, ...SLOTS, MAST_TOP - 4], 7, { post: W, girt, brace });
  });
  faceRail('rail_south', 0, -RAIL_X - RAIL_W, -RAIL_X, RAIL_D, G);
  b.group('rail_south_b', [0, 0, 0], () => faceRail('rail_south_r', 0, RAIL_X, RAIL_X + RAIL_W, RAIL_D, G));
  for (const [nm, yaw] of [['rail_east', 90], ['rail_north', 180], ['rail_west', 270]]) faceRail(nm, yaw, -2, 2, 3, G);
  // the crown deck and a tapering spire, banded, up to the beacon
  b.group('crown', [0, MAST_TOP, 0], () => {
    b.chamfer('crown', [-MAST_M1 - 6, MAST_TOP, -MAST_M1 - 6], [MAST_M1 + 6, MAST_TOP + 8, MAST_M1 + 6], hubMat, 8);
    [[MAST_TOP + 8, TIP - 28, 15, 5, W], [TIP - 28, TIP - 25, 17, 5, S], [TIP - 25, TIP - 15, 11, 4, W], [TIP - 15, TIP - 6, 7, 2, W], [TIP - 6, TIP - 4, 8.5, 2, S], [TIP - 4, TIP, 3, 0, W]].forEach(([y0, y1, h, c, m], k) => b.chamfer(`spire_${k + 1}`, [-h, y0, -h], [h, y1, h], m, c));
  });

  // ---------------------------------------------------------------- coil hoops on the mast (A3): the clamps on the corner posts are fixed; each hoop is a
  // rotor held by its inner face (the clamps end on that face, so the turning 12-gon only ever slides past them).
  // The hoops turn in two sets on the one mast axis, neighbours in opposite senses: two rotor bones, not eight.
  const spin = [[], []];
  RINGS.forEach(([y, rIn], k) => {
    const post = mastHalf(y) * Math.SQRT2, accent = VARIANT.accents && k % 2 === 0, big = accent && BIG.has(k);
    const t = big ? RING_T + 4 : accent ? RING_T + 1 : RING_T, bh = big ? 22 : accent ? 14 : 5, bw = big ? 4 : 2.5, lamp = k % 2 ? C : V;
    const hh = big ? RING_H + 8 : accent ? RING_H + 4 : RING_H, fl = rIn + t + 2, rim = fl + SPOKE;
    // the clamps are welded to the corner posts (part of the mast) and carry a bearing shoe under the hoop: the
    // hoop sits on the four shoes and turns on them, clear of the clamp ends
    b.group(`ring_${k + 1}_clamps`, [0, y, 0], () => {
      range(4).forEach((i) => b.box(next('mast'), [post - 0.5, y - bh, -bw], [rIn, y + bh, bw], clamp, { origin: [0, y, 0], rotation: [0, 45 + i * 90, 0] }));
      range(4).forEach((i) => b.box(next('mast'), [rIn - 4, y - hh / 2 - 2, -bw - 2], [rIn + t, y - hh / 2, bw + 2], T, { origin: [0, y, 0], rotation: [0, 45 + i * 90, 0] }));
    });
    spin[k % 2].push(() => b.group(`ring_${k + 1}`, [0, y, 0], () => {
      hoop(`ring_${k + 1}`, y, rIn, t, hh, 12, VD, 15);
      // the accent flange steps out in two lips, so it reads in shape as well as in colour
      if (accent) hoop(`ring_${k + 1}_flange`, y, rIn + t, 2, 6, 12, orangeGirt, 15);
      if (accent && !big) hoop(`ring_${k + 1}_lip`, y, fl, 2, 3, 12, orangeGirt, 15);
      if (big) {
        range(12).forEach((i) => b.box(next(`ring_${k + 1}_spoke`), [fl, y - 3, -3], [rim, y + 3, 3], T, { origin: [0, y, 0], rotation: [0, 15 + i * 30, 0] }));
        hoop(`ring_${k + 1}_rim`, y, rim, RIM_T, RIM_H, 12, VD, 15);
        for (const dy of [-1, 1]) hoop(`ring_${k + 1}_rimlip`, y + dy * (RIM_H / 2 - 2), rim + RIM_T, 2, 4, 12, orangeGirt, 15);
      }
      b.group(`glow_${k + 1}`, [0, y, 0], () => {
        if (accent) for (const dy of [-4.5, 4.5]) hoop(`glow_${k + 1}`, y + dy, rIn + t, 1, 3, 12, lamp, 15);
        else hoop(`glow_${k + 1}`, y, rIn + t, 1, RING_H - 2, 12, lamp, 15);
        if (big) hoop(`glow_${k + 1}_rim`, y, rim + RIM_T, 1, RIM_H - 10, 12, C, 15);
      });
      // the launch arcs: lightning just outside the rim, full size at rest; every animation folds it flat (scale y)
      // unless it strikes, so the mod must always play one (Mods#209)
      if (big) b.group(`arc_${k + 1}`, [0, y, 0], () => {
        const rA = rim + RIM_T + 3, half = rA * Math.tan(Math.PI / 12), rV = rA / Math.cos(Math.PI / 12);
        range(12).forEach((i) => {
          const dy = i % 2 ? 7 : -7;
          b.box(next(`arc_${k + 1}`), [rA, y + dy - 0.5, -half], [rA + 1.5, y + dy + 0.5, half], ARC, { origin: [0, y, 0], rotation: [0, 15 + i * 30, 0] });
          b.box(next(`arc_${k + 1}`), [rV, y - 7.25, -0.75], [rV + 1.5, y + 7.25, 0.75], ARC, { origin: [0, y, 0], rotation: [0, i * 30, 0] });
        });
      });
    }));
  });
  spin.forEach((fs, i) => b.group(['rotor_cw', 'rotor_ccw'][i], [0, DECK_TOP, 0], () => fs.forEach((f) => f())));
  // ---------------------------------------------------------------- floating field rings, one per opened stage (C1, C3, C4)
  for (const [n, [y, rIn]] of Object.entries(HALOS)) b.group(`halo_${n}`, [0, y, 0], () => {
    hoop(`halo_${n}`, y, rIn, HALO_T, HALO_H, 16, haloMat, 0);
    range(4).forEach((i) => b.box(next(`halo_${n}`), [rIn - 0.5, y - 4, -2.5], [rIn + HALO_T + 0.5, y + 4, 2.5], node, { origin: [0, y, 0], rotation: [0, 45 + i * 90, 0] }));
    hoop(`halo_${n}_lit`, y, rIn + HALO_T, 1, HALO_H - 2, 16, V, 0);
  });

  // ---------------------------------------------------------------- the climber, parked on the twin rails two blocks above the deck: clamps on
  // the rails, an open back for the capsule, a framed window in front, a stepped cap and a beacon
  const CM = mastHalf(CL_Y), CT = CL_Y + CL_H, IN = RAIL_X;
  b.group('climber', [0, CL_Y, CM], () => {
    for (const s of [-1, 1]) b.box(next('climber'), [s * (RAIL_X + RAIL_W), CL_Y, CM + RAIL_D + 1], [s * CL_W, CT, CM + CL_D], podMat);
    // a drive housing on each cheek, on its front half so it clears the hoop clamps
    for (const s of [-1, 1]) b.box(next('climber_drive'), [s * CL_W, CL_Y + 20, CM + 9], [s * (CL_W + 1), CL_Y + 30, CM + CL_D - 1], podBand);
    b.box(next('climber'), [-IN, CL_Y, CM], [IN, CL_Y + 3, CM + CL_D - 0.02], podBand);
    b.box(next('climber'), [-CL_W + 3, CL_Y, CM + RAIL_D], [-IN, CL_Y + 3, CM + CL_D - 0.02], podBand);
    b.box(next('climber'), [IN, CL_Y, CM + RAIL_D], [CL_W - 3, CL_Y + 3, CM + CL_D - 0.02], podBand);
    b.box(next('climber'), [-CL_W + 3, CT - 4, CM + RAIL_D], [CL_W - 3, CT, CM + CL_D - 0.02], podBand);
    b.box(next('climber'), [-IN, CT - 4, CM], [IN, CT - 0.01, CM + RAIL_D], podBand);
    // the window frame: sill, head and two stiles in front, the window 24 x 30 px
    b.box(next('climber'), [-CL_W + 3, CL_Y + 3, CM + CL_D - 2], [CL_W - 3, CL_Y + 8, CM + CL_D - 0.02], podMat);
    b.box(next('climber'), [-CL_W + 3, CL_Y + 38, CM + CL_D - 2], [CL_W - 3, CT - 4, CM + CL_D - 0.02], podMat);
    for (const s of [-1, 1]) b.box(next('climber'), [s * IN, CL_Y + 8, CM + CL_D - 2], [s * (CL_W - 3), CL_Y + 38, CM + CL_D - 0.02], podMat);
    b.box(next('climber'), [-10, CT, CM + 3], [10, CT + 4, CM + CL_D - 2], podBand);
    b.box(next('climber'), [-3, CT + 4, CM + 6], [3, CT + 7, CM + 10], V);
  });
  // the capsule waits on the cradle at the bay opening
  b.group('pod', [0, POD.y, POD.z], () => {
    b.box(next('pod'), [-POD.w, POD.y, POD.z - POD.d], [POD.w, POD.y + POD.h, POD.z + POD.d], podShell);
    b.box(next('pod'), [-POD.w - 0.5, POD.y + 6, POD.z - POD.d - 0.5], [POD.w + 0.5, POD.y + 9, POD.z + POD.d + 0.5], podBand);
  });
  // the beacon on the spire tip
  b.group('burst', [0, TIP + 1, 0], () => {
    b.box(next('burst'), [-1.5, TIP, -1.5], [1.5, TIP + 2, 1.5], V);
  });

  // ---------------------------------------------------------------- animations (world sense)
  const DIM = [0.965, 0.2, 0.965], ON = [1, 1, 1], FLASH = [1.05, 2, 1.05], GONE = [0.04, 0.04, 0.04];
  const lit = RINGS.map(([y], k) => ({ bone: `glow_${k + 1}`, y }));
  const sorted = (keys) => keys.filter((k, i, a) => a.findIndex((q) => Math.abs(q[0] - k[0]) < 1e-6) === i).sort((p, q) => p[0] - q[0]);
  const r3 = (v) => Math.round(v * 1000) / 1000, ease = (x) => x * x * (3 - 2 * x);
  const flash = (t, L, before = ON) => [[t - 0.12, before], [t + 0.05, FLASH], [t + 0.45, ON]].filter(([x]) => x > 0 && x < L);
  const tween = (t0, t1, n, fn) => range(n + 1).map((q) => [r3(t0 + ((t1 - t0) * q) / n), fn(ease(q / n))]);

  const FOLD = [1, 0.02, 1];
  const arcs = RINGS.map(([y], k) => ({ bone: `arc_${k + 1}`, y, k })).filter(({ k }) => VARIANT.accents && BIG.has(k));
  const rotors = [{ bone: 'rotor_cw', dir: 1 }, { bone: 'rotor_ccw', dir: -1 }];
  // the lightning stays folded away unless an animation strikes it
  const quiet = (L) => Object.fromEntries(arcs.map(({ bone }) => [bone, { scale: [[0, FOLD], [L, FOLD]] }]));

  // unpowered: everything still, the hoop bands dimmed into their hoops; the halos, beacon, portal, capsule window
  // and climber lamp keep their glow texels, for the mod to hide by skipping the glow layer (proposed on Mods#209)
  {
    const L = 2, tracks = quiet(L);
    for (const { bone } of lit) tracks[bone] = { scale: [[0, DIM], [L, DIM]] };
    b.anim('unpowered', L, tracks);
  }
  // idle (powered): the hoops turn slowly, neighbours in opposite senses; violet and blue bands breathe in a wave that
  // travels up the mast; the field rings turn and bob
  {
    const L = 20, tracks = quiet(L);
    for (const { bone, y } of lit) tracks[bone] = { scale: range(41).map((q) => { const t = q / 2; return [t, [1, r3(0.78 + 0.22 * Math.cos((2 * Math.PI * t) / 5 - y / 120)), 1]]; }) };
    for (const { bone, dir } of rotors) tracks[bone] = { rotation: range(21).map((q) => [q, [0, dir * 18 * q, 0]]) };
    for (const n of Object.keys(HALOS)) tracks[`halo_${n}`] = {
      rotation: range(21).map((q) => [q, [0, (n % 2 ? 1 : -1) * 36 * q, 0]]),
      position: range(21).map((q) => [q, [0, r3(1.5 * Math.sin((2 * Math.PI * q) / 10 + Number(n))), 0]]),
    };
    b.anim('idle', L, tracks);
  }
  // ring_sweep: powered and ready: every ring dims, then they light one after the other from the bottom to the top
  {
    const L = 4, tracks = quiet(L);
    lit.forEach(({ bone }, i) => { const t = 0.25 + i * 0.2; tracks[bone] = { scale: sorted([[0, DIM], [t - 0.01, DIM], [t + 0.15, FLASH], [t + 0.45, ON], [3.4, ON], [3.85, DIM], [L, DIM]]) }; });
    b.anim('ring_sweep', L, tracks);
  }
  // launch: the portal flares, the capsule slides back under the lift and rises up the core shaft through the deck
  // into the mast, steps forward through the open bay into the climber, the climber carries it up the rails (each
  // hoop flashes as it passes) and releases it into the field under the crown with a flash of the beacon; the climber
  // comes back down and a new capsule is loaded in the bay
  {
    const L = 18, T = { back: [0.8, 1.4], lift: [1.5, 4.5], fwd: [4.6, 5.2], climb: [5.3, 11.3], down: [12, 17.2] };
    const yLift = CL_Y + 3.5 - POD.y, zIn = CM + POD.d + 0.5, dyClimb = CL_TOP_Y - CL_Y, dzClimb = mastHalf(CL_TOP_Y) - mastHalf(CL_Y), tR = T.climb[1];
    const climber = [[0, [0, 0, 0]], ...tween(...T.climb, 20, (e) => [0, r3(dyClimb * e), r3(dzClimb * e)]), ...tween(...T.down, 20, (e) => [0, r3(dyClimb * (1 - e)), r3(dzClimb * (1 - e))]), [L, [0, 0, 0]]];
    const top = [0, r3(yLift + dyClimb), r3(zIn - POD.z + dzClimb)];
    const pod = [[0, [0, 0, 0]], ...tween(...T.back, 4, (e) => [0, 0, r3(-POD.z * e)]), ...tween(...T.lift, 12, (e) => [0, r3(yLift * e), -POD.z]), ...tween(...T.fwd, 4, (e) => [0, yLift, r3(-POD.z + zIn * e)]),
      ...tween(...T.climb, 20, (e) => [0, r3(yLift + dyClimb * e), r3(zIn - POD.z + dzClimb * e)]), [r3(tR + 0.5), top], [r3(tR + 0.51), [0, top[1] + 8, top[2]]], [r3(tR + 0.52), [0, top[1] + 8, -POD.z]], [r3(tR + 0.54), [0, 0, -POD.z]], [r3(tR + 0.55), [0, 0, 0]], [L, [0, 0, 0]]];
    const climbAt = (y) => T.climb[0] + (T.climb[1] - T.climb[0]) * Math.min(1, Math.max(0, (y - CL_Y - CL_H / 2) / dyClimb));
    const tracks = {
      climber: { position: sorted(climber) },
      pod: { position: sorted(pod), scale: sorted([[0, ON], [r3(tR + 0.05), ON], [r3(tR + 0.45), GONE], [16.6, GONE], [17.3, ON], [L, ON]]) },
      portal: { scale: [[0, ON], [0.5, [1.08, 1.05, 1]], [4.3, [1.08, 1.05, 1]], [4.8, ON], [L, ON]] },
      burst: { scale: [[0, ON], [r3(tR + 0.1), ON], [r3(tR + 0.25), [4, 1.5, 4]], [r3(tR + 0.7), [6, 1, 6]], [r3(tR + 1), ON], [L, ON]] },
    };
    // each hoop flashes as the climber passes, then at the release a surge of light runs up the hoops from the deck
    // to the crown
    lit.forEach(({ bone, y }, i) => { tracks[bone] = { scale: sorted([[0, ON], [0.6, DIM], ...flash(r3(climbAt(y)), L, DIM), [r3(tR + 0.08 * i), ON], [r3(tR + 0.05 + 0.08 * i), DIM], ...flash(r3(tR + 0.2 + 0.08 * i), L, DIM).slice(1), [L, ON]]) }; });
    // the hoops spin up and wind down (two turns); lightning strikes round each rotor rim as the climber passes and
    // again at the release
    for (const { bone, dir } of rotors) tracks[bone] = { rotation: tween(0, L, 36, (e) => [0, r3(dir * 720 * e), 0]) };
    const strike = (t) => [[t - 0.2, FOLD], [t - 0.1, ON], [t, [1, 0.4, 1]], [t + 0.08, ON], [t + 0.2, [1, 0.6, 1]], [t + 0.3, ON], [t + 0.45, FOLD]].map(([x, v]) => [r3(x), v]);
    for (const { bone, y } of arcs) tracks[bone] = { scale: sorted([[0, FOLD], ...strike(climbAt(y)), ...strike(tR + 0.15), [L, FOLD]]) };
    b.anim('launch', L, tracks); b.anims.at(-1).loop = 'once';
  }
  // stage_up_<n>: the stage's field ring condenses from a wide, flat haze above its place, turns half a turn as it
  // settles (its lit band comes with it); the coil rings answer with a quick sweep
  for (const n of Object.keys(HALOS)) {
    const L = 4, S = 2.8, tracks = quiet(L);
    tracks[`halo_${n}`] = {
      position: range(15).map((q) => [r3((S * q) / 14), [0, r3(24 * (1 - ease(q / 14))), 0]]),
      rotation: [[0, [0, -180, 0]], [S, [0, 0, 0]]],
      scale: range(15).map((q) => { const e = ease(q / 14); return [r3((S * q) / 14), [r3(1.3 - 0.3 * e), r3(0.05 + 0.95 * e), r3(1.3 - 0.3 * e)]]; }),
    };
    RINGS.forEach((_, k) => { tracks[`glow_${k + 1}`] = { scale: sorted([[0, ON], ...flash(r3(S + 0.15 + k * 0.08), L), [L, ON]]) }; });
    b.anim(`stage_up_${n}`, L, tracks); b.anims.at(-1).loop = 'once';
  }
}
