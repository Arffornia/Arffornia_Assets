// Shared parts for the Assembler round-2 concepts (asm2_c1..c4, brief concepts/spec028/v2/brief.md).
// Every candidate runs the same loop: load lip, hearth (brick muffle open onto the firebox), belly-helve tilt hammer,
// lever press with a magazine for the cold part, warm pots (tar, wax), out lip. Only the transport and layout differ.
// Footprint 48 x 32 px, front = +z. Cells: front row I K O, back row D F C. D (firebox) = x -24..-8, z -16..0.
// No glow (owner, 2026-12-15): fire and hot metal are painted ramps without the glow flag.
import { addRamp, hsh } from '../pix.mjs';
import { teeth } from '../parts.mjs';

addRamp('gun', ['#16130f', '#27221d', '#39332c', '#524a41', '#736a5c'], { clusters: 0.035, streaks: 0.05, chips: 0.1, grime: 0.5 });
addRamp('sig', ['#4f1c0b', '#a63d12', '#e0661c', '#f78c2f', '#ffbd5e'], { clusters: 0.03, chips: 0.12, grime: 0.5 });
addRamp('cu', ['#3a170e', '#78341c', '#b4592e', '#d9804a', '#f2b07a'], { clusters: 0.05, streaks: 0.04, chips: 0.1 });
addRamp('slag', ['#0c0b0c', '#1a1716', '#2a2421', '#3d322b', '#57463a'], { clusters: 0.1 });
addRamp('brickish', ['#24120c', '#4a2216', '#6e3220', '#8e472c', '#b0623e']);
addRamp('timber', ['#24160c', '#432a16', '#654022', '#865a32', '#a97a4a'], { streaks: 0.08 });
addRamp('ember', ['#2a0c04', '#6e1e06', '#b4400e', '#e0701e', '#f6a848']);
addRamp('hotm', ['#3c1206', '#86280a', '#c44a14', '#ec7a26', '#ffb04e']);
addRamp('bar', ['#1c1d20', '#33353a', '#4c4f55', '#6a6e75', '#90959c']);
addRamp('andesite', ['#34342f', '#55554e', '#7a7a71', '#9e9e94', '#c4c4ba']);
addRamp('tar', ['#060507', '#100c0e', '#1b1416', '#2c2120', '#4a382a']);
addRamp('wax', ['#5a4214', '#94701f', '#c89e38', '#e4c05c', '#f7e29c']);

export const L = 10, MOVE = 0.6;
export let STOPS = 6, SEG = L / STOPS, DW = SEG - MOVE;
// which stop is which (a candidate with a transfer stop, C4, has 7 stops); call before building
export const IDX = { hearth: 1, hammer: 2, press: 3 };
export function configure({ stops = 6, hearth = 1, hammer = 2, press = 3 } = {}) { STOPS = stops; SEG = L / STOPS; DW = SEG - MOVE; Object.assign(IDX, { hearth, hammer, press }); }
export const DECK = 6;
export const range = (n) => [...Array(n).keys()];
export const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const rotY = ([x, z], deg) => { const a = (deg * Math.PI) / 180; return [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)]; };
export const lerp = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);

export function mats(plainMat) {
  const mat = (ramp, design, o = {}) => plainMat(ramp, design, { weather: 1, ...o });
  const near = (a, step, ph = 0) => { const m = (((a - ph) % step) + step) % step; return Math.min(m, step - m); };
  return {
    deck: mat('gun', {
      top(d) { d.fill((x, y) => { const i = x % 4, j = y % 4, off = ((x >> 2) + (y >> 2)) & 1; return (off ? i === j : i === 3 - j) ? ['gun', 3] : (off ? i === j + 1 : i === 2 - j) ? ['gun', 0] : null; }); for (let x = 15; x < d.w; x += 16) d.vline(x, 0, d.h, 'gun', 0); d.rings(0, 0, d.w, d.h, [['gun', 0], ['sig', 2]]); },
      side(d) { d.fill((x, y) => ['gun', y === 0 ? 4 : x % 6 === 5 ? 0 : 1]); for (let x = 9; x < d.w; x += 16) d.rect(x, 0, 3, 2, 'sig', 3); },
    }),
    frame: mat('gun', {
      side(d) { d.rings(0, 0, d.w, d.h, [['gun', 0], ['gun', 3]]); for (let y = 3; y < d.h - 2; y += 5) d.bolt(1, y, 'gun'); if (d.h > 12 && d.w >= 6) { d.plate(2, 3, d.w - 4, d.h - 8, 'sig'); d.stripes(1, d.h - 5, d.w - 2, 3, ['gun', 0], ['sig', 3]); } },
      top(d) { d.inset(0, 0, d.w, d.h, 'gun'); d.rivets(1, 1, d.w - 2, 'gun', { step: 3 }); },
    }),
    iron: mat('gun', { all(d) { d.rings(0, 0, d.w, d.h, [['gun', 0], ['gun', 3]]); d.fill((x, y) => (x > 0 && y > 0 && x < d.w - 1 && y < d.h - 1 ? ['gun', (x + y) % 5 === 0 ? 1 : 2] : null)); if (d.w > 5) d.rivets(1, 1, d.w - 2, 'gun', { step: 3 }); } }),
    disk: mat('gun', {
      top(d) { d.fill((x, y) => ['gun', y === 0 ? 4 : y === d.h - 1 ? 0 : (x % 6 === 0 ? 1 : 2)]); },
      side(d) { d.radial((r, a) => (r < 1.5 ? ['cu', 4] : r < 2.5 ? ['gun', 0] : r > 6 && near(a, 60, 30) < 5 ? ['sig', 2] : ['gun', (r | 0) % 3 === 0 ? 1 : 2])); },
    }),
    tooth: mat('gun', { all(d) { d.fill((x, y) => ['gun', x === 0 || y === 0 ? 4 : 2]); } }, { clean: true }),
    shaft: mat('gun', { top(d) { d.fill((x, y) => ['gun', x === 0 ? 4 : y % 4 === 0 ? 1 : 2]); }, side(d) { d.radial((r, a) => (r < 0.6 ? ['cu', 4] : near(a, 90) < 15 ? ['gun', 4] : ['gun', 2])); } }, { clean: true }),
    brick: mat('brickish', {
      all(d) { d.courses(0, 0, d.w, d.h, 'brickish', 3, 6); d.rect(0, 0, d.w, 1, 'gun', 3); d.fill((x, y) => { const row = (y / 3) | 0, xx = x + (row & 1 ? 3 : 0), h = hsh((xx / 6) | 0, row, d.seed); if (y % 3 === 2 || xx % 6 === 5) return null; return h < 0.12 ? ['slag', 2] : h > 0.9 ? ['brickish', 4] : null; }); },
      top(d) { d.inset(0, 0, d.w, d.h, 'gun'); d.stripes(1, d.h - 3, d.w - 2, 2, ['gun', 0], ['sig', 3]); },
    }),
    soot: mat('slag', { all(d) { d.fill((x, y) => ['slag', hsh(x, y, 5) < 0.2 ? 2 : 1]); } }),
    // the back wall of the muffle: embers seen through the mouth, painted, not lit
    embers: mat('ember', { all(d) { d.fill((x, y) => { const t = (d.h - 1 - y) / Math.max(1, d.h - 1), h = hsh(x, y >> 1, 3); return t < 0.35 ? ['ember', h < 0.5 ? 3 : 2] : t < 0.7 ? ['ember', h < 0.4 ? 2 : 1] : ['slag', h < 0.5 ? 1 : 0]; }); } }, { clean: true }),
    door: mat('gun', { all(d) { d.rings(0, 0, d.w, d.h, [['gun', 0], ['gun', 3]]); if (d.w > 4 && d.h > 4) { for (let x = 2; x < d.w - 2; x += 2) d.vline(x, 2, d.h - 4, 'ember', hsh(x, 1, 2) < 0.5 ? 2 : 3); d.rivets(1, d.h - 2, d.w - 2, 'gun', { step: 2 }); } } }),
    timber: mat('timber', { all(d) { d.fill((x, y) => ['timber', y % 5 === 0 ? 1 : (x * 7 + y) % 11 === 0 ? 3 : 2]); d.rings(0, 0, d.w, d.h, [['timber', 0]]); } }),
    sigBar: mat('sig', { all(d) { d.rings(0, 0, d.w, d.h, [['gun', 0], ['sig', 4]]); d.fill((x, y) => (x > 0 && y > 0 && x < d.w - 1 && y < d.h - 1 ? ['sig', (x + y) % 6 === 0 ? 1 : 2] : null)); if (d.w > 5) d.rivets(1, 1, d.w - 2, 'gun', { step: 3 }); } }),
    strap: mat('gun', { all(d) { d.fill((x, y) => ['gun', y === 0 ? 4 : 2]); d.rivets(0, 1, d.w, 'gun', { step: 2 }); } }),
    head: mat('gun', { all(d) { d.rings(0, 0, d.w, d.h, [['gun', 0], ['gun', 4]]); d.fill((x, y) => (x > 0 && y > 0 && x < d.w - 1 && y < d.h - 1 ? ['gun', y === d.h - 2 ? 4 : 2] : null)); if (d.h > 6 && d.w > 4) d.stripes(1, 1, d.w - 2, 2, ['gun', 0], ['sig', 3]); } }),
    anvil: mat('gun', { top(d) { d.fill((x, y) => ['gun', 4 - ((x + y) % 3 === 0 ? 1 : 0)]); d.rings(0, 0, d.w, d.h, [['gun', 2]]); }, side(d) { d.fill((x, y) => ['gun', y === 0 ? 4 : 1]); } }),
    cuPipe: mat('cu', { all(d) { d.fill((x, y) => ['cu', y === 0 || x === 0 ? 4 : y === d.h - 1 ? 1 : 2]); } }),
    port: (face) => mat('gun', {
      [face](d) { d.rings(0, 0, d.w, d.h, [['cu', 3], ['gun', 0]]); d.rect(2, 2, d.w - 4, d.h - 4, 'slag', 1); d.hline(2, 2, d.w - 4, 'slag', 0); },
      side(d) { d.fill((x, y) => ['cu', y === 0 ? 4 : y === d.h - 1 ? 1 : 2]); },
    }),
    panel: mat('gun', { south(d) { d.rings(0, 0, d.w, d.h, [['gun', 0], ['gun', 3]]); d.plate(2, 2, d.w - 4, d.h - 4, 'sig'); d.rect(d.w / 2 - 3, 4, 6, 4, 'slag', 1); d.rect(d.w / 2 - 2, 5, 4, 2, 'cu', 3); d.rivets(2, d.h - 3, d.w - 4, 'gun', { step: 3 }); }, side(d) { d.fill((x, y) => ['gun', y === 0 ? 4 : 1]); } }),
    tarTop: mat('tar', { up(d) { d.fill((x, y) => ['tar', hsh(x, y, 2) < 0.1 ? 4 : (x + y) % 7 === 0 ? 3 : 1]); }, side(d) { d.fill(() => ['tar', 1]); } }, { clean: true }),
    waxTop: mat('wax', { up(d) { d.fill((x, y) => ['wax', hsh(x, y, 3) < 0.15 ? 4 : 3]); }, side(d) { d.fill(() => ['wax', 2]); } }, { clean: true }),
    pot: mat('cu', { side(d) { d.fill((x, y) => ['cu', y === 0 ? 4 : y === 1 ? 0 : (x + y) % 5 === 0 ? 1 : 2]); d.hline(0, d.h - 2, d.w, 'gun', 1); }, top(d) { d.rings(0, 0, d.w, d.h, [['cu', 4], ['cu', 1]]); } }),
    bar: mat('bar', { all(d) { d.fill((x, y) => ['bar', y === 0 ? 4 : hsh(x, y, 8) < 0.3 ? 1 : 2]); } }, { clean: true }),
    hot: mat('hotm', { all(d) { d.fill((x, y) => ['hotm', y === 0 ? 4 : hsh(x, y, 9) < 0.3 ? 2 : 3]); } }, { clean: true }),
    steel: mat('bar', { all(d) { d.fill((x, y) => ['bar', y === 0 || x === 0 ? 4 : 3]); } }, { clean: true }),
    andesite: mat('andesite', { all(d) { d.fill((x, y) => ['andesite', y === 0 ? 4 : (x + y) % 3 === 0 ? 2 : 3]); } }, { clean: true }),
    cogWood: mat('timber', { all(d) { d.fill((x, y) => ['timber', y === 0 ? 4 : 3]); } }, { clean: true }),
  };
}

// The 3 x 2 plinth (deck top at DECK), firebox in D, the controller panel K, item ports I and O, the tar inlet F.
export function base(b, M, o = {}) {
  b.box('deck', [-24, 0, -16], [24, DECK, 16], M.deck);
  // D: the firebox, its own block of brick and iron; door on the west face, away from the tar side
  b.box('firebox#1', [-24, DECK, -16], [-9, 24, -1], M.brick);
  b.box('firebox#2', [-24.5, 24, -16.5], [-8.5, 26, -0.5], M.iron);
  b.box('firebox_door', [-24.6, 9, -12], [-24, 18, -5], M.door);
  b.box('chimney', [-23, 26, -15.5], [-18, o.chimney || 40, -10.5], M.brick);
  b.box('chimney_cap', [-23.5, (o.chimney || 40) - 1.5, -16], [-17.5, o.chimney || 40, -10], M.iron);
  // F: tar inlet flange on the back face, closed copper pipe low along the back wall toward the pots
  b.box('port_fluid', [-4, 8, -16.6], [4, 16, -16], M.port('north'));
  // K: controller face, front middle, low
  b.box('controller', [-6, DECK - 3, 15.6], [6, DECK + 0.01, 16.4], M.panel);
  // I and O: a low input hopper (front left) and the output box the chute ends on (front right)
  const [ix0, ix1] = o.inX || [-22, -13], [ox0, ox1] = o.outX || [13, 22];
  b.box('port_in', [ix0, DECK, 11], [ix1, 13, 16], M.frame);
  b.box('port_in#2', [ix0 + 0.5, 7, 15.6], [ix1 - 0.5, 12.5, 16.3], M.port('south'));
  b.box('port_in_coal', [ix0 + 1, 13, 12], [ix1 - 1, 13.4, 15], M.soot);
  b.box('port_out', [ox0, DECK, 11], [ox1, 12, 16], M.frame);
  b.box('port_out#2', [ox0 + 0.5, 7, 15.6], [ox1 - 0.5, 11.5, 16.3], M.port('south'));
}

// A line shaft along x at (y, z), from x0 to x1, in bearing posts. cams(fn) adds cams inside the turning group.
export function lineShaft(b, M, x0, x1, y, z, posts, cams) {
  for (const x of posts) b.box(`shaft_post#${x}`, [x - 1.5, DECK, z - 1.5], [x + 1.5, y + 2, z + 1.5], M.iron);
  b.group('line_shaft', [0, y, z], () => {
    b.prism('line_shaft', [(x0 + x1) / 2, y, z], 1.2, x1 - x0, 'x', M.shaft, 8);
    if (cams) cams();
  });
}

// Two-lobe hammer cam on the shaft at x (inside the line_shaft group).
export function hammerCam(b, M, x, y, z) {
  b.box('hammer_cam#1', [x - 1.5, y - 1.5, z - 1.5], [x + 1.5, y + 1.5, z + 1.5], M.iron);
  for (const a of [0, 180]) b.box(`hammer_cam#${a ? 3 : 2}`, [x - 1.25, y - 1, z], [x + 1.25, y + 1, z + 4.2], M.iron, { origin: [x, y, z], rotation: [a + 20, 0, 0] });
}

// Eccentric for the press and a cam for the pots (inside the line_shaft group).
export function eccentric(b, M, name, x, y, z, r = 3) {
  b.prism(name, [x, y + 1, z], r, 2.5, 'x', M.disk, 8);
}

// Belly-helve tilt hammer. Station (sx, sz) at work height wy. Helve along z from the pivot (pz) to the head over the
// station, lifted by the cam on the line shaft below it, falling by its own weight. The anvil post takes the blow.
export function helveHammer(b, M, sx, sz, wy, pz, o = {}) {
  const hy = o.hy ?? wy + 7.5, dir = Math.sign(sz - pz) || 1;
  const aw = o.anvilHalf ?? 3.2;
  b.box('anvil_post', [sx - 3.2, DECK, sz - aw], [sx + 3.2, o.anvilTop ?? wy - 1, sz + aw], M.anvil);
  for (const s of o.posts || [-1, 1]) b.box(`helve_post#${s > 0 ? 2 : 1}`, [sx + s * 3.4 - 1.2, DECK, pz - 1.5], [sx + s * 3.4 + 1.2, hy + 2.5, pz + 1.5], M.timber);
  b.box('helve_pin', [sx - 5, hy - 0.6, pz - 0.9], [sx + 5, hy + 1.2, pz + 0.9], M.iron);
  b.group('helve', [sx, hy, pz], () => {
    b.box('helve#1', [sx - 1.6, hy - 1.3, Math.min(pz, sz) - (dir < 0 ? 3 : 1.5)], [sx + 1.6, hy + 1.7, Math.max(pz, sz) + (dir > 0 ? 3 : 1.5)], M.timber);
    b.box('helve#2', [sx - 1.8, hy - 1.5, sz - dir * 5 - 1], [sx + 1.8, hy + 1.9, sz - dir * 5 + 1], M.strap);
    b.box('hammer_head', [sx - 3, wy + 1.6, sz - 3], [sx + 3, hy + 2.6, sz + 3], M.head);
  });
}

// Lever press: a column behind (cx, cz), a top beam over the station, the ram, and the magazine for the cold part.
export function leverPress(b, M, sx, sz, wy, cx, cz, o = {}) {
  const top = o.top ?? 30;
  const ch = o.colHalf ?? 3;
  b.box('press_column', [cx - ch, DECK, cz - ch], [cx + ch, top, cz + ch], M.frame);
  const bx0 = Math.min(cx, sx) - 2.2, bx1 = Math.max(cx, sx) + 2.2, bz0 = Math.min(cz, sz) - 2.2, bz1 = Math.max(cz, sz) + 2.2;
  b.box('press_beam', [bx0, top - 3, bz0], [bx1, top, bz1], M.frame);
  b.box('press_guide', [sx - 2.5, top - 9, sz - 2.5], [sx + 2.5, top - 3, sz + 2.5], M.iron);
  b.group('ram', [sx, top - 3, sz], () => b.box('ram', [sx - 2, wy + 6.5, sz - 2], [sx + 2, top - 6, sz + 2], M.head));
  if (o.magazine) { const [mx, mz] = o.magazine; b.box('magazine', [mx - 3, DECK, mz - 3], [mx + 3, wy - 0.5, mz + 3], M.iron); }
}

// Warm pots on a brick bench (flue duct inside): tar under the station, wax beside it. The pots lift together.
export function pots(b, M, sx, sz, wy, wax, o = {}) {
  const by = o.by ?? Math.max(DECK, wy - 6.5);
  if (by > DECK + 0.5) b.box('bench', [Math.min(sx, wax[0]) - 4, DECK, Math.min(sz, wax[1]) - 4], [Math.max(sx, wax[0]) + 4, by, Math.max(sz, wax[1]) + 4], M.brick);
  b.box('flue_duct', [Math.min(sx, wax[0]) - 4, DECK, Math.min(sz, wax[1]) - 4.5], [Math.max(sx, wax[0]) + 4, DECK + 1.5, Math.min(16, Math.max(sz, wax[1]) + 4)], M.brick);
  b.group('pots', [sx, by, sz], () => {
    b.prism('pot_tar', [sx, by + 3, sz], 3.2, 5, 'y', M.pot, 8);
    b.box('tar', [sx - 2.6, by + 5.45, sz - 2.6], [sx + 2.6, by + 5.75, sz + 2.6], M.tarTop);
    if (o.split) { b.box('wax', [sx + 0.2, by + 5.5, sz - 2.6], [sx + 2.6, by + 5.85, sz + 2.6], M.waxTop); b.box('pot_divider', [sx - 0.2, by + 5.4, sz - 3], [sx + 0.2, by + 6.2, sz + 3], M.iron); return; }
    b.prism('pot_wax', [wax[0], by + 3, wax[1]], 2.8, 5, 'y', M.pot, 8);
    b.box('wax', [wax[0] - 2.2, by + 5.45, wax[1] - 2.2], [wax[0] + 2.2, by + 5.75, wax[1] + 2.2], M.waxTop);
  });
}

// Brick muffle hood over a station, open toward `face` ('south' or 'east'), fed by a flue from the firebox.
export function muffle(b, M, [x0, z0], [x1, z1], wy, face = 'south') {
  const top = wy + 10;
  b.box('muffle_roof', [x0, top, z0], [x1, top + 3, z1], M.brick);
  b.box('muffle_back', [x0, DECK, z0], [x1, top, z0 + 2], M.brick);
  if (face !== 'roof') b.box('muffle_side', [x0, DECK, z0], [x0 + 2, top, z1], M.brick);
  else for (const x of [x0, x1 - 2]) b.box(`muffle_pier#${x === x0 ? 1 : 2}`, [x, DECK, z0], [x + 2, top, z0 + 3], M.brick);
  if (face === 'south') b.box('muffle_side#2', [x1 - 2, wy + 3, z0], [x1, top, z1], M.brick);
  else if (face === 'east') b.box('muffle_side#2', [x0, wy + 3, z1 - 2], [x1, top, z1], M.brick);
  b.box('muffle_embers', [x0 + 2, wy + 1, z0 + 2], [x1 - 2, top, z0 + 2.2], M.embers);
  b.box('muffle_embers#2', [x0 + 2, top - 0.2, z0 + 2], [x1 - 2, top, z1 - 2], M.embers);
  b.box('muffle_lintel', [x0, top - 2.5, z1 - 1], [x1, top, z1], M.iron);
  if (face !== 'south') b.box('muffle_lintel#2', [x1 - 1, top - 2.5, z0], [x1, top, z1], M.iron);
}

// Work piece for the steel-gear strip: bars, hot bars, hot ring, finished gear; and the cold cogwheel in the magazine.
export function piece(b, M) {
  b.group('piece', [0, 0, 0], () => { const k = 1.35;
    b.group('p_bars', [0, 0, 0], () => { for (const i of [-1, 0, 1]) b.box(`p_bar#${i + 2}`, [k * (i * 2.2 - 0.9), 0, -2.8 * k], [k * (i * 2.2 + 0.9), 1.8, 2.8 * k], M.bar); });
    b.group('p_hot', [0, 0, 0], () => { for (const i of [-1, 0, 1]) b.box(`p_hot#${i + 2}`, [k * (i * 2.2 - 0.9), 0, -2.8 * k], [k * (i * 2.2 + 0.9), 1.8, 2.8 * k], M.hot); });
    b.group('p_ring', [0, 0, 0], () => { b.prism('p_ring', [0, 1, 0], 4.2, 2, 'y', M.hot, 8); teeth(b, 'p_ring_t', [0, 1, 0], 'y', 5.4, 4, 1.8, 1.5, M.hot); });
    b.group('p_gear', [0, 0, 0], () => { b.prism('p_gear', [0, 1, 0], 4.2, 2, 'y', M.steel, 8); teeth(b, 'p_gear_t', [0, 1, 0], 'y', 5.5, 4, 1.8, 1.6, M.steel); b.prism('p_gear_hub', [0, 1.5, 0], 2.6, 3, 'y', M.andesite, 8); });
  });
  b.group('cog', [0, 0, 0], () => { b.prism('cog', [0, 1, 0], 2.8, 2, 'y', M.andesite, 8); teeth(b, 'cog_t', [0, 1, 0], 'y', 3.6, 4, 1.8, 1.2, M.cogWood); });
}

// Timeline shared by every candidate. at(k): cradle-top position at stop k; move(k, u): position between stops.
// mag: magazine top position of the cold cogwheel. out: [lip, chute end].
export function pieceTracks({ at, move, mag, out }) {
  const ON = [1, 1, 1], OFF = [0.02, 0.02, 0.02];
  const pos = (t) => {
    const k = Math.min(STOPS - 1, Math.floor(t / SEG)), u = t - k * SEG;
    if (k === STOPS - 1 && u > 0.15) { const v = Math.min(1, (u - 0.15) / 0.8); return v < 0.4 ? lerp(at(k), out[0], v / 0.4) : lerp(out[0], out[1], (v - 0.4) / 0.6); }
    if (u <= DW || k === STOPS - 1) return at(k);
    return move(k, ease((u - DW) / MOVE));
  };
  const samples = range(L * 20 + 1).map((q) => q / 20);
  const position = samples.map((t) => [t, pos(Math.min(t, L - 1e-6))]);
  const k1 = IDX.hearth * SEG + 0.45, k2 = IDX.hammer * SEG + strikeTimes()[0] + 0.01, k3 = IDX.press * SEG + 0.7;
  const vis = (from, to) => ({ scale: [[0, OFF], [from - 0.01, OFF], [from, ON], [to - 0.01, ON], [to, OFF], [L, OFF]] });
  const tracks = {
    piece: { position, scale: [[0, OFF], [0.05, OFF], [0.25, ON], [L - 0.12, ON], [L - 0.05, OFF], [L, OFF]] },
    p_bars: { scale: [[0, ON], [k1 - 0.01, ON], [k1, OFF], [L - 0.02, OFF], [L, ON]] },
    p_hot: vis(k1, k2), p_ring: vis(k2, k3), p_gear: vis(k3, L - 0.03),
  };
  // the cogwheel waits in the magazine, slides onto the cradle at the press, and becomes the gear's hub
  const pk = at(IDX.press);
  tracks.cog = { position: [[0, mag], [IDX.press * SEG + 0.1, mag], [IDX.press * SEG + 0.35, [pk[0], pk[1] + 2, pk[2]]], [L, mag]], scale: [[0, ON], [k3 - 0.01, ON], [k3, OFF], [L - 0.3, OFF], [L - 0.29, ON], [L, ON]] };
  return tracks;
}

// Hammer blows happen at the stop of station 2. Shaft 1 rev/s, two lobes: the helve drops at phase 0.7 of each lobe.
export const strikeTimes = () => { const t0 = IDX.hammer * SEG; const out = []; for (let n = 0; n < 40; n++) { const t = n / 2 + 0.35; if (t > t0 && t < t0 + DW) out.push(t - t0); } return out; };
export function machineTracks(o = {}) {
  const lift = o.lift ?? 10, samples = range(L * 40 + 1).map((q) => q / 40);
  const t0 = IDX.hammer * SEG, t1 = t0 + DW;
  const helveAt = (t) => { if (t < t0 - 0.2 || t > t1 + 0.1) return lift; const ph = (2 * t) % 1; return ph < 0.7 ? (ph / 0.7) * lift : 0; };
  const sgn = o.helveSign ?? -1;
  const helve = { rotation: samples.map((t) => [t, [sgn * helveAt(t), 0, 0]]) };
  const shaft = { rotation: range(L * 4 + 1).map((q) => [q / 4, [-(360 * q) / 4, 0, 0]]) };
  const p0 = IDX.press * SEG; const RAM = o.ram ?? -3.4;
  const ram = { position: [[0, [0, 0, 0]], [p0 + 0.35, [0, 0, 0]], [p0 + 0.65, [0, RAM, 0]], [p0 + 0.8, [0, RAM, 0]], [p0 + 1.0, [0, 0, 0]], [L, [0, 0, 0]]] };
  return { line_shaft: shaft, helve, ram, pots: { position: [[0, [0, 0, 0]], [L, [0, 0, 0]]] } };
}

// Strip frames: load, hearth, hammer raised, struck, press, out.
export function stripTimes() {
  const s = strikeTimes()[0] + IDX.hammer * SEG;
  return [0.6, IDX.hearth * SEG + 0.8, s - 0.08, s + 0.03, IDX.press * SEG + 0.7, (STOPS - 1) * SEG + 0.55];
}
