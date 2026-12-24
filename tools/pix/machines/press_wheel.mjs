// Great wheel press (docs/KIT.md; process: press_wheel.process.md). The player's shaft turns a pinion, the pinion turns the
// weighted wheel, its crank pushes a rod, and the rod drives a slide held by a way on each side. A blank drops between the
// dies, is squeezed, drops out when the slide draws its ledge back, and leaves through the curtain.
// Drawn with the press shut: phi = 0, crank pin on the side of the dies.
import { brick, chimney, exhaust, exhaustTracks, exitTracks, fireTracks, floor, gauge, gaugeTracks, HIDDEN, itemExit, keysOf, metal, pipe, plated, port, rivets, SHOWN } from '../kit.mjs';
import { rgb } from '../../../concepts/hand-blocks/kit.mjs';
import { bolt } from '../../../concepts/hand-blocks/v3/material.mjs';

const L = 6, S = 9, CX = -12, CY = 24, CZ = 3.5, R = 5, ROD = 16, WZ = -5.5, PX = -24, PY = 8, DIE = 22.5, SILL = 18.7, DROP = 15.2, G = 90;
const RAD = Math.PI / 180, REST = 125, LOAD = 246, THICK = 4, THIN = 1.2, FLAT = [THIN / THICK, 1.42, 1.62], FREE = 122; // crank angles: clip start, a blank falls, the ledge is clear
const OUT = { sill: false, face: 'south', cell: [3, 0], closing: 'curtain', item: { size: [7, 1.6, 4.4], metal: ['cu', 5.3] } };
const SAFETY = { at: [22, -16], y0: 30.3, y1: 41, carries: 'steam', from: 'boiler', cause: 'fire', clip: 'blocked', when: [[0.2, 1.4]] };
const DIAL = { at: [27.9, 24.6, 10.4], face: 'south' };

// The only places where a moving part is inside another: a pin or a shaft in its hole. Everything else has to clear.
const PINS = [
  { a: 'shaft#*', b: 'bearing*', why: 'the shaft turns in its three bearings' }, { a: 'crankpin#*', b: 'rod#1', why: 'the crank pin turns in the big end of the rod' },
  { a: 'wrist#*', b: 'rod#6', why: 'the wrist pin turns in the small end of the rod' }, { a: 'pinion_shaft#*', b: 'pinion_block#1', why: 'the pinion shaft turns in its bearing' },
  { a: 'blank#1', b: 'port_ore*', why: 'the blank waits in the input port and drops out of it' }, { a: 'blank#1', b: 'slide#die', why: 'the dies squeeze the blank' },
];
const SOLID = [['shaft#*', 'flywheel#*'], ['shaft#*', 'crank#*'], ['wrist#*', 'slide#*'], ['pinion_shaft#*', 'cog#*']].map(([a, b]) => ({ a, b, check: 'overlap', why: 'keyed together: one moving part' }));

export const meta = {
  title: 'Great wheel press', footprint: [4, 3], height: 3, tier: 1, density: true, hero: { yaw: 30, pitch: 28 },
  joints: { wheel: { type: 'revolute', axis: 'z' }, pinion: { type: 'revolute', axis: 'z' }, slide: { type: 'prismatic', axis: 'x' }, rod: { type: 'free', why: 'connecting rod: solved from the crank and the slide' }, blank: { type: 'free', item: true, respawn: true, why: 'the blank: falls, is squeezed, drops out' } },
  gears: [{ a: 'cog', b: 'flywheel', ra: 4, rb: 16, ta: 6, tb: 24 }],
  drives: [{ a: 'in_gear', b: 'pinion', ratio: 1, via: 'one shaft through the kinetic port' }],
  contacts: PINS, lint: { allow: [...PINS.map((c) => ({ ...c, check: 'overlap' })), ...SOLID] },
};

// ------------------------------------------------------------------ motion
const pin = (p) => [CX + R * Math.cos(p * RAD), CY - R * Math.sin(p * RAD)];
const gap = (p) => R + ROD - R * Math.cos(p * RAD) - Math.sqrt(ROD ** 2 - (R * Math.sin(p * RAD)) ** 2);
const lean = (p) => Math.asin((R * Math.sin(p * RAD)) / ROD) / RAD;
// The wheel gives its energy to the blank: it slows by a quarter while it squeezes and gets it back over the rest of the turn
const TURN = (() => { const n = 720, t = [0]; for (let i = 0; i < n; i++) { const a = REST + ((i + 0.5) * 360) / n; t.push(t[i] + 1 / (1 - 0.3 * Math.exp(-(((a - 352) / 26) ** 2)))); } return t.map((v) => (v * L) / t[n]); })();
const phi = (t) => { const k = Math.floor(t / L + 1e-9), u = Math.max(0, t - k * L); let i = 0; while (i < 719 && TURN[i + 1] < u) i++; return REST + 360 * k + ((i + (u - TURN[i]) / (TURN[i + 1] - TURN[i])) * 360) / 720; };
const spinUp = (t) => { const s = Math.min(1, t / S), m = S / L; return L * ((3 - m) * s * s + (m - 2) * s ** 3); };
const when = (angle, len, fn) => { for (let t = 0; t <= len; t += 0.005) if (fn(t) >= angle) return t; return null; };
// The blank of a clip: it falls by its own weight whatever the wheel does, and the dies thin it as they meet.
function blankTracks(len, fn, { here = true, load = true } = {}) {
  const out = here ? when(FREE, len, fn) : null, come = load ? when(LOAD, len, fn) : null, fall = (t, h) => Math.min(h, 0.5 * G * t * t), land = Math.sqrt((2 * DROP) / G);
  const squeeze = (t) => { if (come === null || t < come) return 1; let k = 0; for (let u = come; u <= t + 1e-9; u += 0.02) k = Math.max(k, Math.min(1, (THICK - THIN - gap(fn(u))) / (THICK - THIN))); return k; };
  const UP = 14, pos = (t) => [0, come !== null && t >= come ? UP - fall(t - come, UP) : out !== null && t < come + 99 && t < out + land ? -fall(t - out, DROP) : UP, 0];
  const size = (t) => { const k = come !== null && t < come && !here ? 0 : squeeze(t); return FLAT.map((v) => 1 + (v - 1) * k); };
  const seen = (t) => (come !== null && t >= come - 0.05) || (out !== null && t < out + land + 0.02);
  const scale = keysOf((t) => (come !== null && t >= come ? size(t) : FLAT), 0, len), cut = [[0, seen(0) ? scale[0][1] : HIDDEN]];
  if (out !== null) cut.push([+(out + land).toFixed(3), FLAT], [+(out + land + 0.0125).toFixed(4), HIDDEN]);
  if (come !== null) cut.push([+(come - 0.05).toFixed(3), HIDDEN], [+(come - 0.0375).toFixed(4), SHOWN], ...scale.filter(([t]) => t > come + 0.05)); else cut.push([len, HIDDEN]);
  // out of sight it is a speck at its own centre: it appears without moving
  const SPECK = [-0.49 * THICK, UP + 2.94, 0], jump = keysOf(pos, 0, len).filter(([t]) => !(out !== null && t > out + land - 0.001 && (come === null || t < come)) && !(come !== null && t < come + 0.01 && (out === null || t > out + land))), low = [-0.49 * THIN, 4.17 - DROP, 0];
  if (out !== null) jump.push([+(out + land).toFixed(3), [0, -DROP, 0]], [+(out + land + 0.0125).toFixed(4), low], [+(out + land + 0.0137).toFixed(4), SPECK]); else jump.push([0, SPECK]);
  if (come !== null) jump.push([+(come - 0.05).toFixed(3), SPECK], [+(come - 0.0375).toFixed(4), [0, UP, 0]], [+come.toFixed(3), [0, UP, 0]]);
  return { blank: { position: jump.sort((a, b) => a[0] - b[0]), scale: cut } };
}
const machine = (len, fn) => ({
  wheel: { rotation: keysOf((t) => [0, 0, -fn(t)], 0, len) }, pinion: { rotation: keysOf((t) => [0, 0, 4 * fn(t)], 0, len) }, in_gear: { rotation: keysOf((t) => [0, 0, 4 * fn(t)], 0, len) },
  rod: { position: keysOf((t) => { const [x, y] = pin(fn(t)); return [x - CX - R, y - CY, 0]; }, 0, len), rotation: keysOf((t) => [0, 0, lean(fn(t))], 0, len) },
  slide: { position: keysOf((t) => [-gap(fn(t)), 0, 0], 0, len) },
});
const force = (p) => 0.12 + 0.76 * Math.max(0, 1 - gap(p) / (THICK - THIN));

// ------------------------------------------------------------------ shapes
const counter = (b, stem) => { let n = 0; return (from, to, mat, more) => b.box(`${stem}#${++n}`, from, to, mat, more); };
// eight-sided bar from three crossed boxes and two turned ones would double faces: four turned slabs, long inner faces hidden
function round(put, c, r, len, axis, [ramp, level, side]) {
  const mat = turned(ramp, level, axis, side);
  const k = 'xyz'.indexOf(axis), [u, v] = [0, 1, 2].filter((i) => i !== k), w = r * Math.tan(Math.PI / 8), hide = [['west', 'east'], ['down', 'up'], ['north', 'south']][v];
  for (let i = 0; i < 4; i++) { const e = [0, 0, 0], rot = [0, 0, 0]; e[k] = len / 2 - i * 0.012; e[u] = r; e[v] = w; rot[k] = i * 45; put(c.map((q, a) => q - e[a]), c.map((q, a) => q + e[a]), mat, { origin: c, ...(i ? { rotation: rot } : {}), hide }); }
}
// a cube on a wheel: r0..r1 from the axis, `w` wide, z from the wheel's middle, turned by `a` degrees
const spoke = (put, c, a, r0, r1, w, z0, z1, mat, hide = []) => put([c[0] + r0, c[1] - w / 2, c[2] + z0], [c[0] + r1, c[1] + w / 2, c[2] + z1], mat, { origin: c, rotation: [0, 0, a], hide });
// rivets of the machine's own iron: one tone over the plate, so that only bolts on moving steel shine
const studs = (step = 7) => (s) => { const tall = s.h > s.w, len = tall ? s.h : s.w, wide = tall ? s.w : s.h; if (wide < 2 || len < 6) return; for (let a = 2; a < len - 1; a += step) tall ? bolt(s, s.w >> 1, a, 'gm', 5) : bolt(s, a, (s.h - 1) >> 1, 'gm', 5); };
const cornerBolts = (s) => { if (s.w > 4 && s.h > 4) for (const x of [1, s.w - 2]) for (const y of [1, s.h - 3]) bolt(s, x, y); };
const iron = metal('gm', 3, plated(8)), frame = metal('gm', 3.5, studs()), foot = metal('gm', 4, studs(5)), cast = metal('gm', 2.5, plated(7)), sheet = metal('cu', 5.3), die = metal('st', 2.6, (s) => { if (s.w > 4 && s.h > 4) s.shr(2, 2, s.w - 4, 1, 0.8).shr(2, s.h - 3, s.w - 4, 1, -0.8); });
const livery = metal('or', 3.2, plated(7));
// the back plate of the head: its top band is the iron collar of the input port
const collared = { paint(c) { livery.paint(c); if (c.face !== 'down') frame.paint(new Proxy(c, { get: (o, k) => (k === 'put' ? (x, y, ...r) => (c.face === 'up' || y < 3) && o.put(x, y, ...r) : typeof o[k] === 'function' ? o[k].bind(o) : o[k]) })); } };
// the maker's plate: a wheel and a sheet, cast in brass
const MARK = ['..###..===.', '.#...#.....', '.#.#.#.===.', '.#...#.....', '..###..===.'];
const maker = metal('br', 2.6, (s, f) => { if (f === 'south') MARK.forEach((row, y) => [...row].forEach((c, x) => { if (c !== '.') s.px(x + 1, y + 1, c === '#' ? 'br:5' : 'st:5'); })); });
// the window of the magazine: two guides and the blanks that wait their turn between them
const sight = metal('gm', 4, (s, f) => { if (f !== 'south') return; cornerBolts(s); s.rect(2, 2, s.w - 4, s.h - 3, 'gm:0.4'); for (const x of [3, s.w - 4]) s.rect(x, 2, 1, s.h - 3, 'st:4.5'); for (const [x, k] of [[4, 4.6], [8, 5.2]]) { s.rect(x, 3, 4, s.h - 4, `cu:${k}`); s.rect(x, 3, 4, 1, `cu:${k + 0.8}`); s.rect(x + 3, 4, 1, s.h - 5, `cu:${k - 1.4}`); } });
const steel = metal('st', 4), bright = metal('st', 5), copper = metal('cu', 3, plated(7)), brass = metal('br', 3.5, rivets(6));
const enamel = metal('or', 3.5, (s) => { if (s.w > 5 && s.h > 5) { s.shr(1, s.h - 2, s.w - 2, 1, -1); cornerBolts(s); } });
// a turned part: its end is painted in rings round the axis, the same on every slab, so no seam shows
const turned = (ramp, level, axis, side = metal(ramp, level)) => ({ paint(c) {
  const end = { x: ['west', 'east'], y: ['up', 'down'], z: ['north', 'south'] }[axis].includes(c.face); if (!end) return side.paint(c);
  const R = Math.max(c.w, c.h) / 2; for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const q = Math.hypot(x + 0.5 - c.w / 2, y + 0.5 - c.h / 2); c.put(x, y, rgb(`${ramp}:${level + (q > R - 1.1 ? 0.6 : q > R - 2.3 ? -1 : q < 1.2 ? 1.2 : 0)}`)); }
} });
const timber = { paint(c) { const long = c.w >= c.h; for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const [a, k] = long ? [x, y] : [y, x]; c.put(x, y, rgb(`bronze:${2.6 + (k === 0 ? 0.7 : 0) - (a < 1 || a > Math.max(c.w, c.h) - 2 ? 0.9 : 0) - ((a + k * 5 + (c.seed % 7)) % 9 < 3 ? 0.6 : 0)}`)); } } };
const oiler = (put, x, y, z, h = 2.6) => { put([x - 1.1, y, z - 1.1], [x + 1.1, y + h - 0.7, z + 1.1], metal('br', 3.5)); put([x - 0.7, y + h - 0.7, z - 0.7], [x + 0.7, y + h, z + 0.7], metal('st', 5)); };

export function build(b) {
  floor(b, 'floor', { variant: 'slabs', tone: 'dark', holes: [[0, 0], [3, 0], [3, 2]], seed: 5 });
  port(b, 'in', { kind: 'kinetic_in', face: 'north', cell: [0, 0] });
  port(b, 'ore', { kind: 'item_in', face: 'up', cell: [3, 1] });
  port(b, 'fire', { kind: 'firebox', face: 'east', cell: [0, 0] });
  itemExit(b, 'out', OUT);

  // ---- wheel, crank and shaft: one bone
  b.group('wheel', [CX, CY, -2], () => {
    const w = counter(b, 'flywheel'), c = [CX, CY, WZ];
    for (let i = 0; i < 12; i++) { const e = (i % 2) * 0.02; spoke(w, c, i * 30, 12.6, 14.8, 7.9, -1.8 + e, 1.8 - e, metal('gm', 2 + (i % 3) * 0.4), ['up', 'down']); spoke(w, c, i * 30, 10.6, 13.6, 7.26, -2.1 + e, 2.1 - e, metal('or', 3.4, (s) => { if (s.w < 5 && s.h > 5) { s.shr(0, 0, 1, s.h, -1.2); if (i % 2) bolt(s, 1, s.h >> 1); } }), ['up', 'down']); }
    for (let i = 0; i < 24; i++) spoke(w, c, 8.13 + i * 15, 13.6, 17.2, 1.76, -2.1 + (i % 3) * 0.02, 2.1 - (i % 3) * 0.02, metal('gm', 4), ['west']);
    for (const [i, a] of [30, 90, 150].entries()) spoke(w, c, a, -11, 11, 3.2, -1.3 + i * 0.05, 1.3 - i * 0.05, metal('or', 3, (q) => { if (Math.max(q.w, q.h) > 5 && Math.min(q.w, q.h) > 2) (q.w > q.h ? q.shr(1, 1, q.w - 2, 1, -1.6) : q.shr(1, 1, 1, q.h - 2, -1.6)); }), ['west', 'east']);
    for (const [i, a] of [167, 180, 193].entries()) spoke(w, c, a, 5.6, 10.9, i === 1 ? 5 : 4.4, -1.75 + i * 0.2, 1.75 - i * 0.2, metal('gm', 2.5, cornerBolts));
    round(w, c, 4.2, 5, 'z', ['br', 3.5]);
    const k = counter(b, 'crank'), sh = counter(b, 'shaft');
    round(sh, [CX, CY, -5.2], 2.6, 13.7, 'z', ['st', 4.5]); round(sh, [CX, CY, 9.7], 2.6, 7.2, 'z', ['st', 4.5]); sh([CX - 1.4, CY - 1.4, 13.2], [CX + 1.4, CY + 1.4, 14], metal('br', 4.5));
    for (const [z0, z1] of [[-0.4, 1.7], [5.3, 7.4]]) { k([CX - 3, CY - 3, z0], [CX + R + 3, CY + 3, z1], metal('st', 2.4, cornerBolts)); k([CX - 6, CY - 4, z0 + 0.02], [CX - 2.4, CY + 4, z1 - 0.02], metal('gm', 3, cornerBolts)); }
    b.box('crankpin#1', [CX + R - 2.15, CY - 2.15, 0.75], [CX + R + 2.15, CY + 2.15, 6.25], steel);
  });
  b.group('pinion', [PX, PY, -2], () => {
    const w = counter(b, 'cog'), c = [PX, PY, WZ]; round(w, c, 2.9, 3.4, 'z', ['br', 3]);
    for (let i = 0; i < 3; i++) spoke(w, c, 23.13 + i * 60, -5.2, 5.2, 1.76, -1.95 + i * 0.05, 1.95 - i * 0.05, metal('br', 4));
    const q = counter(b, 'pinion_shaft'); round(q, [PX, PY, -3.9], 1.7, 8.8, 'z', ['st', 4.5]);
  });
  b.box('pinion_block#1', [PX - 2.4, 4.6, -2.8], [PX + 2.4, 10.4, -0.3], frame); b.box('pinion_block#2', [PX - 5.4, 3, -3], [PX + 5.4, 4.6, 0.6], foot);

  // ---- bearings, ways and their feet
  brick(b, 'pier_out', { from: [-15.9, 3, -14], to: [-6.9, 15, -8.1], palette: 'red', seed: 5 }); b.box('bearing_out#2', [-15.95, 15, -14.4], [-6.5, 17, -8.05], frame);
  b.box('bearing_out#1', [CX - 3.5, 17, -11.4], [CX + 3.5, 28, -8.2], iron);
  for (const [i, z0, z1] of [[0, -3.2, -0.9], [1, 8, 10.4]]) {
    b.box(`way${i}`, [-19, 18, z0], [26, 20.6, z1], metal('st', 4, (s, f) => { if (s.w > 20) { if (f === 'up') s.shr(1, s.h >> 1, s.w - 2, 1, 1); else rivets(9)(s); } }));
    b.box(`bearing${i}#1`, [CX - 5.4, 20.6, z0 - (i ? 0 : 0)], [CX + 5.4, 22.6, z1 + i], frame);
    b.box(`bearing${i}#2`, [CX - 3.8, 22.6, z0 + 0.01], [CX + 3.8, 28, z1 + i * 0.8], iron); b.box(`bearing${i}#3`, [CX - 4.8, 25, z0 + 0.3], [CX + 4.8, 26.75, z1 - 0.25 + i * 0.6], metal('st', 4, rivets(3)));
    oiler(counter(b, `cup${i}`), CX, 28, (z0 + z1) / 2, 2.6);
  }
  round(counter(b, 'bearing1_shell'), [CX, CY, 11.4], 3.45, 0.8, 'z', ['br', 3.5]);
  b.box('pier0', [CX - 6, 3, -3.1], [CX + 6, 18, -1], iron);
  brick(b, 'pier', { from: [-20, 3, 7.7], to: [8, 15, 13.7], palette: 'red', seed: 3 }); b.box('pier_cap#1', [-20.8, 15, 7.6], [8.8, 16.2, 14.4], metal('gm', 4, plated(9))); b.box('pier_cap#2', [CX - 7, 16.2, 7.7], [CX + 7, 18, 12.6], frame); b.box('pier_cap#3', [-1, 16.2, 10.6], [6, 20.5, 13], foot);
  b.box('badge', [-17, 4.6, 13.7], [-4, 12.6, 14.7], maker);

  // ---- connecting rod, drawn from the crank pin to the wrist pin
  b.group('rod', [CX + R, CY, CZ], () => {
    const r = counter(b, 'rod'), x = CX + R, y = CY;
    r([x - 3.3, y - 3.3, 1.95], [x + 2.1, y + 3.3, 5.05], brass); r([x + 2.1, y - 3.6, 1.9], [x + 3.6, y + 3.6, 5.1], metal('or', 3.2));
    for (const s of [-1, 1]) r([x - 3.9, y + s * 2.76 - 0.6, 2.8], [x + 4.4, y + s * 2.76 + 0.6, 4.2], metal('st', 5.5));
    r([x + 3.6, y - 1.9, 2], [x + 12.4, y + 1.9, 5], metal('or', 3.6, (s) => { if (s.w > 6 && s.h > 2) s.shr(1, s.h >> 1, s.w - 2, 1, -1.8); }));
    r([x + 12.4, y - 2.8, 1.95], [x + 18.6, y + 2.8, 5.05], brass);
    oiler(r, x - 0.6, y + 3.3, CZ, 2.4);
  });

  // ---- slide: crosshead, shoes over both ways and their keepers, die and ledge
  b.group('slide', [9, CY, CZ], () => {
    const s = counter(b, 'slide');
    for (const [z0, z1] of [[0, 1.7], [5.3, 7]]) s([6.4, 21, z0], [13, 27, z1], metal('st', 3.5, cornerBolts));
    b.box('wrist#1', [6.9, CY - 2.1, -0.4], [11.1, CY + 2.1, 7.4], metal('br', 4.5));
    s([12.8, 20.8, -0.02], [17, 28.4, 7.02], enamel); s([13.6, 28.4, 1], [16.2, 28.8, 6], foot);
    s([8, 20.7, -3.1], [19, 22.6, 0], metal('br', 3, rivets(4))); s([8, 20.7, 7], [19, 22.6, 11], metal('br', 3, rivets(4)));
    s([8, 16.4, -0.62], [19, 20.7, -0.03], steel); s([8, 16.4, 7.03], [19, 20.7, 7.72], steel);
    s([8.01, 16.3, -2.9], [18.99, 17.8, -0.62], frame); s([8.01, 16.3, 7.72], [18.99, 17.8, 10.2], frame);
    s([17, 17, 0.4], [18.8, 28.6, 6.6], metal('gm', 4, cornerBolts)); b.box('slide#die', [18.8, SILL + 0.1, 0.4], [DIE - THIN, 28.2, 6.6], die);
    s([18.8, 17, 1], [28, 18.55, 6], metal('gm', 2.5));
    oiler(s, 10.4, 22.6, 9.2, 2.4);
  });

  // ---- press head, still die, magazine under the input port
  b.box('head#1', [26, 19, -3.2], [31.2, 32, 10.4], livery); b.box('head#2', [24.4, 20.8, -3.4], [26, 22.4, 10.6], frame, { hide: ['east'] }); b.box('head#3', [24.4, 27, -3.4], [26, 28.8, 10.6], frame, { hide: ['east'] }); b.box('head#4', [24.6, 19, -1.2], [26, 29.2, 8], cast, { hide: ['east'] });
  for (const [i, z] of [-1.6, 6.8].entries()) b.box(`head#${5 + i}`, [31.2, 19.4, z], [32, 31.6, z + 2], frame);
  b.box('head_leg0', [25, 3, -3.1], [31, 19, -1], frame); b.box('head_leg1', [20, 16, 8.2], [31, 18, 10.4], frame); b.box('head_leg1b', [26, 18, 8.1], [31, 19, 10.39], frame);
  b.box('still_die', [DIE, SILL + 0.1, 0.2], [24.4, 28.4, 6.8], die);
  gauge(b, 'dial', DIAL);
  b.box('post#1', [15.8, 4.4, -6.2], [18.6, 29.4, -3.4], frame); b.box('post#2', [14.8, 3, -7.2], [19.6, 4.4, -2.6], foot);
  b.box('beam', [15.4, 29.4, -7.6], [19, 32, 8.2], livery);
  b.box('magazine#1', [19, 29.4, -7.6], [26, 32, 0.8], cast); b.box('magazine#2', [19, 29.4, 6.2], [26, 32, 8.1], cast); b.box('magazine#3', [23, 29.4, 0.8], [26, 32, 6.2], cast);
  b.box('sight#1', [17.4, 32, 8], [30.6, 42, 9.2], sight); b.box('sight#2', [15.4, 29.4, 8.2], [26, 32, 10], livery); b.box('ear#2', [17.4, 32, -9.2], [30.6, 45.4, -8], collared);
  // an iron collar round the input port: it stands in the head of the press instead of on it
  for (const [i, [f, t]] of [[[15, 42, 8], [32, 45.4, 9.4]], [[14.6, 41.98, -8], [16, 45.38, 8]], [[31, 41.98, -8], [31.98, 45.38, 8]]].entries()) b.box(`collar#${i + 1}`, f, t, i > 1 ? iron : frame);
  b.group('blank', [DIE, SILL, CZ], () => { b.box('blank#1', [DIE - THICK, SILL, CZ - 2.2], [DIE, SILL + 6, CZ + 2.2], sheet); });

  // ---- chute box: takes the plate from under the dies to the exit
  for (const [n, f, t] of [[1, [17.4, 3, -0.8], [18.6, 14.8, 7.9]], [2, [25.4, 3, -0.8], [26.6, 14.8, 7.9]], [3, [18.6, 3, -0.8], [25.4, 14.8, 0]]]) b.box(`chute#${n}`, f, t, frame);

  // ---- what the fitter left on the deck: blanks on a timber pallet
  b.box('pallet#1', [-1, 3, 17], [11, 4.2, 21.6], timber); b.box('pallet#2', [-2, 4, 15.6], [12, 5.2, 23], timber);
  for (const [i, [x, y, z]] of [[-1, 5.2, 16.6], [5.6, 5.2, 16.8], [-0.4, 8.2, 17]].entries()) b.box(`stock#${i + 1}`, [x, y, z], [x + 5.6, y + 3, z + 5], metal('cu', 5.2 - i * 0.3, (s, f) => { if (f !== 'up' && s.w > 4) s.shr(1, 1, 2, 1, -1.5); }));
 

  // ---- boiler over the firebox: it heats the still die
  const boiler = counter(b, 'boiler'); round(boiler, [23, 23.4, -16], 7, 15.8, 'x', ['cu', 3, copper]);
  for (const x of [16.2, 29.7]) round(boiler, [x, 23.4, -16], 7.5, 1.4, 'x', ['br', 3.5, brass]);
  b.box('boiler#hatch', [30.9, 20.6, -18.8], [31.8, 26.2, -13.2], metal('br', 3, (q, f) => { if (f === 'east') { cornerBolts(q); q.shr(2, 2, 2, 1, -1.5); } }));
  chimney(b, 'stack', { at: [10.3, -16], y0: 3, y1: 47.8, w: 8, top: 'cowl', palette: 'red', from: 'fire', cause: 'fire', door: 'west', bands: 1, seed: 7 });
  pipe(b, 'heat', { path: [[28, 24, -9.4], [28, 24, -3.2]], r: 1.5, carries: 'steam', from: 'boiler', to: 'head', cause: 'fire' });
  exhaust(b, 'safety', SAFETY);

  const lit = (len, fn, more = {}) => ({ ...machine(len, fn), ...gaugeTracks(b, 'dial', DIAL, len, more.load || ((t) => force(fn(t)))), ...fireTracks('fire', len, more.fire), ...exhaustTracks(b, 'safety', { ...SAFETY, when: more.puff || [] }, len) });
  const noItem = { out_item: { scale: [[0, HIDDEN]] } }, clip = (name, len, tracks, once) => { b.anim(name, len, tracks); if (once) b.anims.at(-1).loop = 'hold'; };
  clip('working', L, { ...lit(L, phi), ...blankTracks(L, phi), ...exitTracks(b, 'out', OUT, { L, t0: 1.4, gone: 5.2 }) });
  clip('idle', 2, { ...lit(2, () => REST, { fire: () => false }), blank: { scale: [[0, HIDDEN]] }, ...noItem });
  const up = (t) => phi(spinUp(t)), down = (t) => phi(L - spinUp(S - t));
  clip('start', S, { ...lit(S, up, { fire: (t) => t > 0.6 }), ...blankTracks(S, up, { here: false }), ...noItem }, true);
  clip('stop', S, { ...lit(S, down, { fire: (t) => t < 6 }), ...blankTracks(S, down, { load: false }), ...exitTracks(b, 'out', OUT, { L: S, t0: 1.4, gone: 6 }) }, true);
  // a blank too hard to squeeze: the wheel rocks against it and the boiler blows off
  const stuck = (t) => 300 + 2.5 * Math.sin(2 * Math.PI * t);
  clip('blocked', 2, { ...lit(2, stuck, { puff: SAFETY.when, load: (t) => 0.95 + 0.04 * Math.sin(2 * Math.PI * t) }), blank: { scale: [[0, SHOWN]] }, ...noItem });
}
