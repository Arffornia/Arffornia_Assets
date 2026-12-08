// Space Elevator (r8-elevator A3, Brian 2026-12-08; process sheet space_elevator.process.md). A white and graphite
// lattice mast with eight violet coil rings stands on an octagonal hub carried by three splayed legs; the injection
// bay sits under the hub with its violet portal facing the controller. Each opened stage adds one floating field ring
// (halo_2..halo_5, the lit rings of C1, C3 and C4). The capsule launch rides the hollow core from the bay to the muzzle.
// Origin: the footprint centre on the ground; the front (controller, bay portal) faces +z (south).
import { addRamp, hsh } from '../pix.mjs';

addRamp('wht', ['#5f6368', '#9a9fa5', '#c9cdd1', '#e3e6e8', '#f7f8f9'], { clusters: 0.03, chips: 0.06 });
addRamp('gph', ['#0c0d10', '#181a1f', '#252830', '#353943', '#4b505b'], { clusters: 0.015, streaks: 0.02, chips: 0.04 });
addRamp('sig', ['#4f1c0b', '#a63d12', '#e0661c', '#f78c2f', '#ffbd5e'], { clusters: 0.03, chips: 0.1 });
addRamp('viod', ['#120819', '#201033', '#331a52', '#4a2873', '#653a96']);
addRamp('vio', ['#3a0e66', '#6a22b8', '#a24ef2', '#cf92ff', '#f3e2ff'], null, { glow: true });

const FOOT_R = 132, FOOT_TOP = 12, SHOULDER_R = 46, HUB_Y0 = 204, HUB_Y1 = 246;
const LEG_SPLAY = Math.atan2(FOOT_R - 2 - SHOULDER_R, HUB_Y0 + 4 - FOOT_TOP), LEG_LEN = Math.hypot(FOOT_R - 2 - SHOULDER_R, HUB_Y0 + 4 - FOOT_TOP);
const FRONT = 152, BAY_TOP = 88, FLOOR = 7, POD_Z = 20, CORE = 12, MAST_TOP = 606, SPIRE = [614, 636, 642];
// the mast lattice tapers evenly from a half-width of 30 px on the hub to 20 px under the crown
const MAST_Y0 = 246, MAST_M0 = 30, MAST_M1 = 20, mastHalf = (y) => MAST_M0 - ((MAST_M0 - MAST_M1) * (y - MAST_Y0)) / (MAST_TOP - MAST_Y0);
// coil rings on the mast: [height, inner radius], just clear of the lattice corners
export const RINGS = [272, 315, 358, 401, 444, 487, 530, 573].map((y) => [y, Math.round(mastHalf(y) * Math.SQRT2 + 1)]);
// the field rings step in as they rise (C1): [height, inner radius]
export const HALOS = { 2: [293, 60], 3: [379, 56], 4: [465, 52], 5: [551, 48] };
const RING_T = 6, RING_H = 7, HALO_T = 5, HALO_H = 7;
const deg = (r) => (r * 180) / Math.PI;
const range = (n) => [...Array(n).keys()];

export const meta = {
  title: 'Space Elevator', note: 'Milestone delivery tower: capsule launched up a lattice mast through coil rings; one floating field ring per opened stage.',
  concept: 'r8-elevator/A3', footprint: [19, 19], height: 41, tier: 1,
  ports: [{ id: 'in', kind: 'item', face: 'south', cell: [9, 0] }],
  joints: {
    ...Object.fromEntries(RINGS.map((_, k) => [`glow_${k + 1}`, { type: 'free', light: true, why: 'the lit band of a coil ring: it dims, breathes and flashes (scale only)' }])),
    ...Object.fromEntries(Object.keys(HALOS).map((n) => [`halo_${n}`, { type: 'free', why: 'a levitating field ring: it turns about the mast axis, bobs, and condenses into place when its stage opens' }])),
    ...Object.fromEntries(Object.keys(HALOS).map((n) => [`halo_${n}_lit`, { type: 'free', light: true, why: 'the lit band of a field ring' }])),
    pod: { type: 'free', respawn: true, why: 'the capsule slides into the bay, then rides the field up the hollow core; a new one is loaded on the cradle while hidden' },
    burst: { type: 'free', light: true, why: 'the pilot light of the muzzle, blown into a release flash' },
    portal: { type: 'free', light: true, why: 'the violet field in the bay door flares for the injection' },
  },
  lint: { allow: [
    { a: 'halo_*', check: 'floating', why: 'the field rings levitate around the mast (C1, C3, C4): the field holds them, nothing touches them' },
    { a: 'pod#*', check: 'floating', why: 'the capsule rides the magnetic field up the core (maglev): it touches nothing while it climbs' },
    { a: 'leg_*', b: 'hub#*', check: 'overlap', why: 'the leg shoulders are socketed into the hub skirt' },
  ] },
};
export const look = { glow: 1.2 };

export function build(b, { mat }) {
  // ---------------------------------------------------------------- materials (A3: white ceramic and graphite, orange trims, violet field)
  // world-aligned helpers: texel row y on a side face is world height d.y1 - y (16 texels per block, 1 per px)
  const wy = (d, y) => Math.round(d.y1 - y);
  // paint one ramp per texel where fn returns a shade, leave the texel where it returns null
  const shadeFill = (d, ramp, fn) => d.fill((x, y) => { const k = fn(x, y); return k === null ? null : [ramp, k]; });
  // tier 8-9 finish (machine DA): clean ceramic and enamel, light grain on the graphite only
  const G0 = (ramp, design, o = {}) => mat(ramp, design, ramp === 'gph' ? o : { clean: true, ...o });
  // white panelled posts: a joint every 8 px of height (aligned across posts), bolts at the joints, an orange band
  // every 48 px, a violet conduit line down wide faces
  const W = G0('wht', {
    side(d) {
      for (let y = 0; y < d.h; y++) {
        const h = wy(d, y);
        if (h % 8 === 0) { d.hline(0, y, d.w, 'gph', 2); if (d.w >= 4) { d.px(1, y - 1, 'wht', 1); d.px(d.w - 2, y - 1, 'wht', 1); } }
        else if (h % 8 === 7) d.hline(0, y, d.w, 'wht', 4);
        if (h % 48 >= 22 && h % 48 < 25) d.hline(0, y, d.w, 'sig', h % 48 === 22 ? 3 : 2);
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
  // the lattice: girts with a lit top edge and rivets; braces with rivets and a dark core line
  const girt = G0('gph', { all(d) { d.fill((x, y) => ['gph', y === 0 ? 4 : y === d.h - 1 ? 0 : x % 4 === 1 ? 3 : 2]); for (let x = 2; x < d.w - 1; x += 8) d.px(x, Math.floor(d.h / 2), 'sig', 3); } });
  const brace = G0('gph', { all(d) { d.fill((x, y) => ['gph', x === 0 ? 3 : x === d.w - 1 ? 0 : y % 7 === 3 ? 4 : 2]); } }, { clean: true });
  const orangeGirt = G0('sig', { all(d) { d.fill((x, y) => ['sig', y === 0 ? 4 : y === d.h - 1 ? 1 : x % 6 === 0 ? 1 : 2]); } });
  // orange trims and collars: lit top, bolt row, dark joint every 10 px
  const S = G0('sig', {
    side(d) { shadeFill(d, 'sig', (x, y) => (y === 0 ? 4 : y === d.h - 1 ? 0 : x % 10 === 0 ? 1 : null)); if (d.h >= 4) for (let x = 3; x < d.w - 2; x += 5) d.bolt(x, Math.floor(d.h / 2) - 1, 'sig'); if (d.h >= 9) d.stripes(1, d.h - 4, d.w - 2, 2, ['gph', 1], ['sig', 3], { width: 2 }); },
    top(d) { shadeFill(d, 'sig', (x, y) => (x === 0 || y === 0 ? 4 : (x + y) % 7 === 0 ? 1 : null)); for (let x = 3; x < d.w - 2; x += 6) for (let y = 3; y < d.h - 2; y += 6) d.bolt(x, y, 'sig'); },
  });
  // the hub band: plates, a row of violet field windows, an orange line
  const hubMat = G0('gph', {
    side(d) {
      plates(d);
      if (d.h >= 14) { const y = Math.floor(d.h / 2) - 2; for (let x = 3; x + 3 < d.w; x += 7) { d.rect(x, y, 3, 4, 'gph', 0); d.rect(x + 1, y + 1, 1, 2, 'vio', 3); } d.hline(0, d.h - 3, d.w, 'sig', 2); d.hline(0, 1, d.w, 'gph', 4); }
    },
    top(d) { d.checker(0, 0, d.w, d.h, 'gph', 2, 1, 2); d.fill((x, y) => (x % 12 === 0 || y % 12 === 0 ? ['gph', 0] : null)); for (let x = 6; x < d.w; x += 12) for (let y = 6; y < d.h; y += 12) d.bolt(x, y, 'gph'); },
  });
  // white panels on the legs: framed, a vent, an orange stripe, numbered rivets
  const legPanel = G0('wht', {
    all(d) {
      d.rings(0, 0, d.w, d.h, [['wht', 1], ['wht', 4]]);
      for (let y = 10; y < d.h - 4; y += 10) { d.hline(2, y, d.w - 4, 'wht', 1); d.hline(2, y + 1, d.w - 4, 'wht', 4); }
      if (d.w >= 12 && d.h >= 24) { d.vent(3, 4, d.w - 6, 6, 'gph'); d.stripes(2, d.h - 8, d.w - 4, 4, ['sig', 2], ['gph', 1], { width: 2 }); }
      for (let y = 4; y < d.h - 2; y += 6) { d.px(1, y, 'wht', 0); d.px(d.w - 2, y, 'wht', 0); }
    },
  });
  // coil rings: dark violet bodies with a lit lip; the clamps are white
  const VD = G0('viod', { all(d) { d.fill((x, y) => ['viod', y === 0 ? 4 : y === d.h - 1 ? 0 : x % 6 === 0 ? 1 : (x + y) % 9 === 0 ? 3 : 2]); if (d.h >= 6) d.hline(0, 1, d.w, 'vio', 1); } }, { clean: true });
  const clamp = G0('wht', { all(d) { shadeFill(d, 'wht', (x, y) => (y === 0 ? 4 : y === d.h - 1 ? 1 : x === 0 ? 3 : null)); d.px(Math.floor(d.w / 2), Math.floor(d.h / 2), 'sig', 3); } });
  // lit bands (glow): a bright core line, dithered edges, sparks
  const V = mat('vio', { all(d) { d.fill((x, y) => { const mid = Math.abs(y - (d.h - 1) / 2); return ['vio', mid < 0.6 ? ((x % 5) ? 3 : 4) : mid < 1.6 ? 2 : (x + y) % 4 === 0 ? 2 : 1]; }); } }, { clean: true });
  // the field rings: white rims, graphite core, violet emitter dots
  const haloMat = G0('gph', {
    side(d) { d.fill((x, y) => (y === 0 || y === d.h - 1 ? ['wht', y === 0 ? 4 : 2] : y === 1 ? ['wht', 3] : x % 8 === 4 ? ['gph', 4] : null)); for (let x = 2; x < d.w; x += 8) d.px(x, Math.floor(d.h / 2), 'vio', 3); },
    top(d) { d.fill((x, y) => ['wht', y === 0 || y === d.h - 1 ? 1 : x % 10 === 0 ? 1 : (x + y) % 7 === 0 ? 4 : 3]); for (let x = 5; x < d.w; x += 10) d.px(x, Math.floor(d.h / 2), 'vio', 4); },
  });
  const node = G0('wht', { all(d) { d.rings(0, 0, d.w, d.h, [['wht', 1], ['wht', 4]]); d.rect(Math.max(1, Math.floor(d.w / 2) - 1), Math.max(1, Math.floor(d.h / 2) - 1), 2, 2, 'vio', 4); } });
  // the bay: graphite walls in plates with vents; white recess jambs with house warning stripes; the lintel carries the brand
  const bayWall = G0('gph', { side(d) { plates(d); if (d.w >= 20 && d.h >= 30) { d.vent(4, 6, d.w - 8, 8, 'gph'); d.inset(4, d.h - 18, d.w - 8, 10, 'gph'); d.rect(6, d.h - 15, d.w - 12, 1, 'vio', 2); } }, top(d) { d.checker(0, 0, d.w, d.h, 'gph', 2, 1, 2); } });
  const jamb = G0('wht', { all(d) { d.rings(0, 0, d.w, d.h, [['wht', 1], ['wht', 4]]); for (let y = 6; y < d.h - 6; y += 12) d.hline(1, y, d.w - 2, 'wht', 1); if (d.w >= 6) d.stripes(1, d.h - 8, d.w - 2, 6, ['sig', 2], ['gph', 1], { width: 2 }); for (let y = 3; y < d.h; y += 6) d.px(Math.floor(d.w / 2), y, 'wht', 0); } });
  const lintel = G0('sig', { all(d) { d.fill((x, y) => ['sig', y === 0 ? 4 : y === d.h - 1 ? 0 : 2]); if (d.face === 'south' && d.w >= 12) { d.rect(Math.floor(d.w / 2) - 6, 1, 12, d.h - 2, 'gph', 1); d.hexMark(Math.floor(d.w / 2) - 4, Math.max(1, Math.floor((d.h - 8) / 2)), { rim: ['sig', 3], faces: [['wht', 4], ['wht', 2], ['sig', 2]] }); } else for (let x = 2; x < d.w; x += 4) d.bolt(x, 2, 'sig'); } });
  // the portal: a violet field with a bright core and slow rings
  const portal = mat('vio', { all(d) { d.radial((r) => ['vio', r < 2 ? 3 : Math.floor(r) % 6 === 0 ? 3 : r > Math.min(d.w, d.h) / 2 ? 1 : 2]); } }, { clean: true });
  // the apron: checker plate, rails with ties, the console with a violet screen and the controller port
  const apron = G0('gph', { top(d) { d.checker(0, 0, d.w, d.h, 'gph', 2, 1, 3); d.fill((x, y) => (x < 2 || x > d.w - 3 ? ['sig', (y >> 2) % 2 ? 2 : 0] : null)); }, side(d) { d.stripes(0, 0, d.w, d.h, ['sig', 2], ['gph', 1], { width: 3 }); } });
  const rail = G0('sig', { top(d) { d.fill((x, y) => ['sig', y % 6 === 0 ? 0 : x === 0 ? 4 : 3]); }, side(d) { d.fill((x, y) => ['sig', y === 0 ? 4 : x % 6 === 0 ? 0 : 1]); } });
  const consoleMat = G0('gph', {
    side(d) { plates(d); },
    south(d) { d.rings(0, 0, d.w, d.h, [['gph', 0], ['wht', 3]]); d.rect(2, 1, d.w - 4, 6, 'gph', 0); for (let y = 2; y < 7; y += 2) d.rect(3, y, Math.max(2, ((y * 5) % (d.w - 6)) + 3), 1, 'vio', 3); d.px(d.w - 4, 2, 'vio', 4); },
  });
  const port = G0('sig', { south(d) { d.rings(0, 0, d.w, d.h, [['sig', 3], ['gph', 0]]); d.rect(2, 2, d.w - 4, d.h - 4, 'gph', 1); d.rect(4, 4, d.w - 8, d.h - 8, 'gph', 0); d.px(2, 2, 'vio', 3); }, side(d) { d.fill((x, y) => ['sig', y === 0 ? 4 : y === d.h - 1 ? 1 : 2]); } });
  const crate = G0('sig', { all(d) { d.rings(0, 0, d.w, d.h, [['gph', 1], ['gph', 3]]); d.fill((x, y) => (x === y || x === d.w - 1 - y ? ['sig', 1] : null)); d.rings(0, 0, d.w, d.h, [['gph', 1]]); } });
  const cells = G0('gph', { side(d) { d.rings(0, 0, d.w, d.h, [['gph', 0], ['gph', 3]]); for (let x = 2; x + 1 < d.w - 1; x += 3) { d.rect(x, 2, 2, d.h - 4, 'gph', 0); d.rect(x, 2 + Math.floor((d.h - 4) * 0.35), 2, Math.ceil((d.h - 4) * 0.65), 'vio', 2); d.px(x, 2 + Math.floor((d.h - 4) * 0.35), 'vio', 4); } }, top(d) { d.inset(0, 0, d.w, d.h, 'gph'); d.px(2, 2, 'sig', 3); } });
  // the capsule: white shell with panel lines, an orange band, a violet window facing out
  const podMat = mat('wht', { all(d) { shadeFill(d, 'wht', (x, y) => (y === 0 ? 4 : y === d.h - 1 ? 1 : x === 0 ? 3 : x === Math.floor(d.w / 2) ? 2 : null)); if (d.side) { d.rect(3, 6, d.w - 6, 3, 'gph', 0); d.rect(4, 7, d.w - 8, 1, 'vio', 4); } else d.rings(1, 1, d.w - 2, d.h - 2, [['wht', 1]]); } }, { clean: true });
  const podBand = mat('sig', { all(d) { d.fill((x, y) => ['sig', y === 0 ? 4 : x % 3 === 0 ? 1 : 2]); } }, { clean: true });

  const count = {};
  const next = (name) => `${name}#${(count[name] = (count[name] || 0) + 1)}`;
  // a hollow regular n-gon band around the y axis: one box per side, rotated about the axis
  const hoop = (name, y, rIn, t, h, n, m, spin = 0) => range(n).forEach((i) => {
    const half = (rIn + t) * Math.tan(Math.PI / n) + 0.1, e = i % 2 ? 0.01 : 0;
    b.box(next(name), [rIn, y - h / 2 + e, -half], [rIn + t, y + h / 2 - e, half], m, { origin: [0, y, 0], rotation: [0, spin + (i * 360) / n, 0] });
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
  // four corner posts of half-width M and section P
  const posts = (name, y0, y1, M, P, m) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(next(name), [sx > 0 ? M - P : -M, y0, sz > 0 ? M - P : -M], [sx > 0 ? M : -M + P, y1, sz > 0 ? M : -M + P], m); };
  // square lattice: corner posts, girts on each face at the given heights, X braces in the bays between
  const lattice = (name, y0, y1, girts, braced, m, M, P) => {
    const inner = M - P;
    posts(name, y0, y1, M, P, m.post);
    for (const y of girts) {
      b.box(next(name), [-inner, y, -M], [inner, y + 3, -M + 3], m.girt); b.box(next(name), [-inner, y, M - 3], [inner, y + 3, M], m.girt);
      b.box(next(name), [-M, y, -inner], [-M + 3, y + 3, inner], m.girt); b.box(next(name), [M - 3, y, -inner], [M, y + 3, inner], m.girt);
    }
    for (const [ya, yb] of braced) {
      const h = yb - ya - 3, ym = ya + 3 + h / 2, len = Math.hypot(2 * inner, h) - 2, a = deg(Math.atan2(2 * inner, h)), w = 1.25;
      for (const [s, dz] of [[1, 0], [-1, 0.02]]) {
        b.box(next(name), [-w, ym - len / 2, -M + 0.5 + dz], [w, ym + len / 2, -M + 2.5 + dz], m.brace, { origin: [0, ym, -M + 1.5], rotation: [0, 0, s * a] });
        b.box(next(name), [-w, ym - len / 2, M - 2.5 - dz], [w, ym + len / 2, M - 0.5 - dz], m.brace, { origin: [0, ym, M - 1.5], rotation: [0, 0, s * a] });
        b.box(next(name), [-M + 0.5 + dz, ym - len / 2, -w], [-M + 2.5 + dz, ym + len / 2, w], m.brace, { origin: [-M + 1.5, ym, 0], rotation: [s * a, 0, 0] });
        b.box(next(name), [M - 2.5 - dz, ym - len / 2, -w], [M - 0.5 - dz, ym + len / 2, w], m.brace, { origin: [M - 1.5, ym, 0], rotation: [s * a, 0, 0] });
      }
    }
  };
  // the tapered mast: corner posts lean in evenly, girts and braces follow the half-width at their height
  const taper = (name, y0, y1, girts, P, m) => {
    const d = mastHalf(y0) - mastHalf(y1), a = deg(Math.atan2(d, y1 - y0)), len = Math.hypot(y1 - y0, d * Math.SQRT2);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const M = mastHalf(y0), cx = sx * (M - P / 2), cz = sz * (M - P / 2);
      b.box(next(name), [cx - P / 2, y0, cz - P / 2], [cx + P / 2, y0 + len, cz + P / 2], m.post, { origin: [cx, y0, cz], rotation: [-sz * a, 0, sx * a] });
    }
    for (const y of girts) {
      const M = mastHalf(y + 1.5), inner = M - P;
      b.box(next(name), [-inner, y, -M], [inner, y + 3, -M + 3], m.girt); b.box(next(name), [-inner, y, M - 3], [inner, y + 3, M], m.girt);
      b.box(next(name), [-M, y, -inner], [-M + 3, y + 3, inner], m.girt); b.box(next(name), [M - 3, y, -inner], [M, y + 3, inner], m.girt);
    }
    girts.slice(0, -1).forEach((ya, i) => {
      const yb = girts[i + 1], h = yb - ya - 3, ym = ya + 3 + h / 2, M = mastHalf(ym), inner = M - P, bl = Math.hypot(2 * inner, h) - 2, ang = deg(Math.atan2(2 * inner, h)), w = 1.25;
      for (const [s, dz] of [[1, 0], [-1, 0.02]]) {
        b.box(next(name), [-w, ym - bl / 2, -M + 0.5 + dz], [w, ym + bl / 2, -M + 2.5 + dz], m.brace, { origin: [0, ym, -M + 1.5], rotation: [0, 0, s * ang] });
        b.box(next(name), [-w, ym - bl / 2, M - 2.5 - dz], [w, ym + bl / 2, M - 0.5 - dz], m.brace, { origin: [0, ym, M - 1.5], rotation: [0, 0, s * ang] });
        b.box(next(name), [-M + 0.5 + dz, ym - bl / 2, -w], [-M + 2.5 + dz, ym + bl / 2, w], m.brace, { origin: [-M + 1.5, ym, 0], rotation: [s * ang, 0, 0] });
        b.box(next(name), [M - 2.5 - dz, ym - bl / 2, -w], [M - 0.5 - dz, ym + bl / 2, w], m.brace, { origin: [M - 1.5, ym, 0], rotation: [s * ang, 0, 0] });
      }
    });
  };
  const bays = (girts) => girts.slice(0, -1).map((y, i) => [y, girts[i + 1]]);

  // ---------------------------------------------------------------- three legs: foot plate, plinth, splayed beam flared at the foot
  [['leg_back', 180], ['leg_left', -60], ['leg_right', 60]].forEach(([name, yaw]) => b.group(name, [0, 0, 0], () => {
    b.box(next(name), [-27, 0, FOOT_R - 18], [27, 6, FOOT_R + 18], G);
    b.box(next(name), [-25, 6, FOOT_R - 16], [25, FOOT_TOP, FOOT_R + 16], S);
    b.group(`${name}_beam`, [0, FOOT_TOP, FOOT_R - 2], () => {
      const y0 = FOOT_TOP - 1, y1 = FOOT_TOP + LEG_LEN + 5, zc = FOOT_R - 2, knee = y0 + LEG_LEN * 0.42;
      b.box(next(name), [-20, y0, zc - 16], [20, y1, zc + 16], G);
      b.box(next(name), [-20.5, knee, zc - 16.5], [20.5, knee + 4, zc + 16.5], S);
      b.box(next(name), [-14, y0 + 14, zc + 16], [14, knee - 6, zc + 17.5], legPanel);
      b.box(next(name), [-11, knee + 10, zc + 16], [11, y1 - 30, zc + 17.5], legPanel);
      b.box(next(name), [-21.5, y0 + 2, zc - 17.5], [21.5, y0 + 8, zc + 17.5], S);
    }, [-deg(LEG_SPLAY), 0, 0]);
  }, [0, yaw, 0]));

  // ---------------------------------------------------------------- the hub: skirt, octagonal deck, rim; open in the middle
  b.group('hub', [0, HUB_Y0, 0], () => {
    octHole('hub', HUB_Y0, HUB_Y0 + 4, 58, 19, 9, G);
    octHole('hub', HUB_Y0 + 4, HUB_Y1 - 10, 64, 21, 9, hubMat);
    octHole('hub', HUB_Y1 - 10, HUB_Y1 - 4, 66, 22, 9, S);
    octHole('hub', HUB_Y1 - 4, HUB_Y1, 58, 19, 9, hubMat);
  });

  // ---------------------------------------------------------------- the bay under the hub, the cradle and the controller
  b.group('bay', [0, 0, 0], () => {
    b.box(next('bay'), [-28, 0, -28], [28, FLOOR, 26], G);
    b.box(next('bay'), [-28, FLOOR, -28], [28, BAY_TOP - 10, -22], bayWall);
    b.box(next('bay'), [-28, FLOOR + 0.01, -22], [-22, BAY_TOP - 10, 26], bayWall);
    b.box(next('bay'), [22, FLOOR + 0.01, -22], [28, BAY_TOP - 10, 26], bayWall);
    // the portal sits at the back of a recess in the south face; the capsule waits in the recess
    b.box(next('bay'), [-22, FLOOR, 14], [-11, BAY_TOP - 10, 26], jamb);
    b.box(next('bay'), [11, FLOOR, 14], [22, BAY_TOP - 10, 26], jamb);
    b.box(next('bay'), [-11, 66, 14], [11, BAY_TOP - 10, 26], lintel);
    octHole('bay', BAY_TOP - 10, BAY_TOP - 4, 30, 8, 9, S);
    octHole('bay', BAY_TOP - 4, BAY_TOP, 24, 6, 9, G);
  });
  b.group('portal', [0, 36, 13.5], () => b.box('portal', [-11, FLOOR, 12.5], [11, 66, 14.5], portal));
  // one plinth from the bay to the front edge: the cradle rails, the controller console, the delivery crates and cells
  b.group('apron', [0, 0, 0], () => {
    b.box(next('apron'), [-22, 0, 26], [22, 4, FRONT - 1.5], apron);
    b.box(next('apron'), [-8, 4, 26], [-4, FLOOR, FRONT - 20], rail);
    b.box(next('apron'), [4, 4, 26], [8, FLOOR, FRONT - 20], rail);
    b.box(next('apron'), [-12, 4.02, FRONT - 36], [12, 5, FRONT - 32], clamp);
    b.box('crate_a', [12, 4, FRONT - 16], [22, 14, FRONT - 4], crate);
    b.box('crate_b', [13.5, 14, FRONT - 14.5], [20.5, 20, FRONT - 5.5], crate);
    b.box('cells', [-22, 4, FRONT - 16], [-12, 16, FRONT - 4], cells);
  });
  b.group('console', [0, 4, 0], () => {
    b.box(next('console'), [-10, 4, FRONT - 18], [10, 22, FRONT - 1.5], consoleMat);
    b.box(next('console'), [-11, 22, FRONT - 19], [11, 25, FRONT - 1], clamp);
    b.box('port_in', [-6, 2, FRONT - 1.5], [6, 14, FRONT], port);
  });

  // ---------------------------------------------------------------- the core under the hub, the mast (tapered at the waist), the spire
  b.group('core', [0, BAY_TOP, 0], () => lattice('core', BAY_TOP, HUB_Y0, [124, 160], bays([BAY_TOP, 124, 160, HUB_Y0 - 3]), { post: G, girt: orangeGirt, brace }, CORE, 4));
  b.group('mast', [0, HUB_Y1, 0], () => {
    octHole('mast', HUB_Y1, HUB_Y1 + 6, MAST_M0 + 8, 11, 9, S);
    taper('mast', HUB_Y1 + 0.05, MAST_TOP, [HUB_Y1 + 6, ...RINGS.map(([y]) => y), MAST_TOP - 4], 7, { post: W, girt, brace });
  });
  b.group('crown', [0, MAST_TOP, 0], () => {
    octHole('crown', MAST_TOP, SPIRE[0], MAST_M1 + 6, 8, 9, hubMat);
    octHole('crown', SPIRE[0], SPIRE[1], MAST_M1, 6, 9, W);
    octHole('crown', SPIRE[1], SPIRE[2], MAST_M1 + 3, 7, 9, S);
  });

  // ---------------------------------------------------------------- coil rings on the mast (A3), clamped to the corner posts, and their lit bands
  RINGS.forEach(([y, rIn], k) => {
    const face = mastHalf(y), post = face * Math.SQRT2;
    b.group(`ring_${k + 1}`, [0, y, 0], () => {
      hoop(`ring_${k + 1}`, y, rIn, RING_T, RING_H, 12, VD, 15);
      range(4).forEach((i) => b.box(next(`ring_${k + 1}`), [post - 0.7, y - 4, -3.5], [rIn + 0.8, y + 4, 3.5], clamp, { origin: [0, y, 0], rotation: [0, 45 + i * 90, 0] }));
      range(4).forEach((i) => b.box(next(`ring_${k + 1}`), [face - 0.85, y - 1, -2.5], [rIn + 0.8, y + 4, 2.5], clamp, { origin: [0, y, 0], rotation: [0, i * 90, 0] }));
    });
    b.group(`glow_${k + 1}`, [0, y, 0], () => hoop(`glow_${k + 1}`, y, rIn + RING_T, 1, RING_H - 1, 12, V, 15));
  });
  // ---------------------------------------------------------------- floating field rings, one per opened stage (C1, C3, C4)
  for (const [n, [y, rIn]] of Object.entries(HALOS)) b.group(`halo_${n}`, [0, y, 0], () => {
    hoop(`halo_${n}`, y, rIn, HALO_T, HALO_H, 16, haloMat, 0);
    range(4).forEach((i) => b.box(next(`halo_${n}`), [rIn - 0.5, y - 4.5, -4], [rIn + HALO_T + 0.5, y + 4.5, 4], node, { origin: [0, y, 0], rotation: [0, 45 + i * 90, 0] }));
    b.group(`halo_${n}_lit`, [0, y, 0], () => hoop(`halo_${n}_lit`, y, rIn + HALO_T, 1, HALO_H - 2, 16, V, 0));
  });

  // ---------------------------------------------------------------- the capsule (on the cradle) and the muzzle's pilot light
  b.group('pod', [0, FLOOR, POD_Z], () => {
    b.box(next('pod'), [-5, FLOOR, POD_Z - 5], [5, FLOOR + 12, POD_Z + 5], podMat);
    b.box(next('pod'), [-5.5, FLOOR + 3, POD_Z - 5.5], [5.5, FLOOR + 5, POD_Z + 5.5], podBand);
  });
  const PL = SPIRE[2] + 1;
  b.group('burst', [0, PL + 1, 0], () => {
    b.box(next('burst'), [-3.5, PL, -1], [3.5, PL + 2, 1], V);
    b.box(next('burst'), [-1, PL + 0.02, -3.5], [1, PL + 2.02, 3.5], V);
    b.box(next('burst'), [-1.2, PL - 1, -1.2], [1.2, PL + 3, 1.2], V);
  });

  // ---------------------------------------------------------------- animations (world sense)
  const DIM = [0.965, 0.2, 0.965], ON = [1, 1, 1], FLASH = [1.05, 2, 1.05];
  const lit = [...RINGS.map(([y], k) => ({ bone: `glow_${k + 1}`, y })), ...Object.entries(HALOS).map(([n, [y]]) => ({ bone: `halo_${n}_lit`, y }))].sort((p, q) => p.y - q.y);
  const sorted = (keys) => keys.filter((k, i, a) => a.findIndex((q) => Math.abs(q[0] - k[0]) < 1e-6) === i).sort((p, q) => p[0] - q[0]);
  const r3 = (v) => Math.round(v * 1000) / 1000, ease = (x) => x * x * (3 - 2 * x);
  const flash = (t, L, before = ON) => [[t - 0.12, before], [t + 0.05, FLASH], [t + 0.45, ON]].filter(([x]) => x > 0 && x < L);

  // idle: the lit bands breathe in a slow wave up the mast; the field rings turn and bob
  {
    const L = 10, tracks = {};
    for (const { bone, y } of lit) tracks[bone] = { scale: range(21).map((q) => { const t = q / 2; return [t, [1, r3(0.78 + 0.22 * Math.cos((2 * Math.PI * t) / 5 - y / 120)), 1]]; }) };
    for (const n of Object.keys(HALOS)) tracks[`halo_${n}`] = {
      rotation: range(11).map((q) => [q, [0, (n % 2 ? 1 : -1) * 36 * q, 0]]),
      position: range(11).map((q) => [q, [0, r3(1.5 * Math.sin((2 * Math.PI * q) / 10 + Number(n))), 0]]),
    };
    b.anim('idle', L, tracks);
  }
  // ring_sweep: powered and ready: every ring dims, then they light one after the other from the bottom to the top
  {
    const L = 4, tracks = {};
    lit.forEach(({ bone }, i) => { const t = 0.25 + i * 0.2; tracks[bone] = { scale: sorted([[0, DIM], [t - 0.01, DIM], [t + 0.15, FLASH], [t + 0.45, ON], [3.4, ON], [3.85, DIM], [L, DIM]]) }; });
    b.anim('ring_sweep', L, tracks);
  }
  // launch: the portal flares, the capsule slides into the bay, climbs the core (each ring flashes as it passes),
  // leaves through the muzzle with a burst; a new capsule is loaded on the cradle
  {
    const L = 10, T0 = 2.2, A = 1.5, V = 145, TOP = SPIRE[1] - FLOOR - 6;
    const climb = (t) => { const u = t - T0; if (u <= 0) return 0; if (u < A) return (V / (2 * A)) * u * u; return (V * A) / 2 + V * (u - A); };
    const tAt = (dy) => { for (let t = T0; t < L; t += 0.005) if (climb(t) >= dy) return t; return L; };
    const tTop = tAt(TOP);
    const pos = [[0, [0, 0, 0]], [0.8, [0, 0, 0]], ...range(10).map((q) => [r3(0.8 + (q + 1) / 10), [0, 0, r3(-POD_Z * ease((q + 1) / 10))]]), [T0, [0, 0, -POD_Z]]];
    for (let t = T0 + 0.1; t < tTop + 0.12; t += 0.1) pos.push([r3(t), [0, r3(climb(t)), -POD_Z]]);
    pos.push([r3(tTop + 0.12), [0, r3(climb(tTop + 0.12)), -POD_Z]], [r3(tTop + 0.17), [0, 0, 0]], [L, [0, 0, 0]]);
    const tracks = {
      pod: { position: sorted(pos), scale: sorted([[0, ON], [r3(tTop - 0.05), ON], [r3(tTop + 0.1), [0.04, 0.04, 0.04]], [8.8, [0.04, 0.04, 0.04]], [9.7, ON], [L, ON]]) },
      portal: { scale: [[0, ON], [0.6, [1.08, 1.05, 1]], [1.9, [1.08, 1.05, 1]], [2.5, ON], [L, ON]] },
      burst: { scale: [[0, ON], [r3(tTop), ON], [r3(tTop + 0.15), [6, 2.5, 6]], [r3(tTop + 0.6), [9, 1.2, 9]], [r3(tTop + 0.9), ON], [L, ON]] },
    };
    for (const { bone, y } of lit) tracks[bone] = { scale: sorted([[0, ON], [0.6, DIM], ...flash(r3(tAt(y - FLOOR - 6)), L, DIM), [L, ON]]) };
    b.anim('launch', L, tracks); b.anims.at(-1).loop = 'once';
  }
  // stage_up_<n>: the stage's field ring condenses from a wide, flat haze above its place, turns half a turn as it
  // settles, then lights; the coil rings answer with a quick sweep
  for (const n of Object.keys(HALOS)) {
    const L = 4, S = 2.8, tracks = {};
    tracks[`halo_${n}`] = {
      position: range(15).map((q) => [r3((S * q) / 14), [0, r3(24 * (1 - ease(q / 14))), 0]]),
      rotation: [[0, [0, -180, 0]], [S, [0, 0, 0]]],
      scale: range(15).map((q) => { const e = ease(q / 14); return [r3((S * q) / 14), [r3(1.3 - 0.3 * e), r3(0.05 + 0.95 * e), r3(1.3 - 0.3 * e)]]; }),
    };
    tracks[`halo_${n}_lit`] = { scale: [[0, DIM], [S, DIM], [S + 0.2, FLASH], [S + 0.7, ON], [L, ON]] };
    RINGS.forEach((_, k) => { tracks[`glow_${k + 1}`] = { scale: sorted([[0, ON], ...flash(r3(S + 0.15 + k * 0.08), L), [L, ON]]) }; });
    b.anim(`stage_up_${n}`, L, tracks); b.anims.at(-1).loop = 'once';
  }
}
