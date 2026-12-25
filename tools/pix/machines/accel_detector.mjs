// Particle detector, third version (spec 039, process sheet accel_detector.process.md): concept B of the owner's choice, in depth.
// The beam runs along x at y = 40, the front is south. `u` is the distance from the middle of the gap, `r` the distance from
// the beam. The east side is painted, the west side is its mirror image and shares its texels (`twin`).
import { bolt } from '../../../concepts/hand-blocks/v3/material.mjs';
import { rgb } from '../../../concepts/hand-blocks/kit.mjs';
import { hsh } from '../pix.mjs';
import { floor, metal, rivets } from '../kit.mjs';

const C = 40, SLIDE = 7, RISE = 8, TURNS = 4;

// every light that goes on and off. `say_*` is what the machine says: on the desk and on the four heads at the top
const LIGHTS = ['beam', 'wafer_lit', 'spark', 'burst', 'burst_big', 'hit_e', 'hit_w', 'say_run', 'say_weak', 'say_strong', 'say_gold'];

export const meta = {
  title: 'Particle detector', note: 'Two jaws close on a wafer. Gold contacts, crystals, coils, iron frame.', footprint: [7, 5], height: 5, tier: 8, density: true,
  sources: [{ bone: 'screw', why: 'the motor in the plinth' }, { bone: 'fan_e', why: 'electric fan in the frame' }, { bone: 'fan_w', why: 'electric fan in the frame' }],
  joints: {
    jaw_e: { type: 'prismatic', axis: 'x' }, jaw_w: { type: 'prismatic', axis: 'x' }, screw: { type: 'revolute', axis: 'x' }, lift: { type: 'prismatic', axis: 'y' },
    fan_e: { type: 'revolute', axis: 'z' }, fan_w: { type: 'revolute', axis: 'z' },
    ...Object.fromEntries(LIGHTS.map((n) => [n, { type: 'free', light: true, drawing: true, why: 'light, on or off' }])),
  },
  lint: { allow: [
    { a: 'rod_*', b: 'pole_*', check: 'clip', why: 'a guide rod in its bush in the pole' },
    ...['eye_*', 'hit_*', 'say_*'].map((a) => ({ a, check: 'thin', why: 'a plate or a light seated on its support: it carries nothing' })),
    { a: 'umbil_*', b: 'yoke_t_*', check: 'clip', why: 'the cable of the jaw slides in its sleeve in the frame' }, { a: 'umbil_*', b: 'sleeve_*', check: 'clip', why: 'the cable of the jaw slides in its sleeve' },
    { a: 'screw#*', b: 'nut_*', check: 'clip', why: 'the screw turns in its nut' }, { a: 'screw#*', b: 'bearing_*', check: 'clip', why: 'the screw turns in its bearing' }, { a: 'screw#*', b: 'plinth*', check: 'clip', why: 'the motor in the plinth holds the screw' },
    { a: 'fork#*', b: 'plinth*', check: 'clip', why: 'the lift comes out of the hollow plinth' },
  ] },
};
export const look = { glow: 0, bloom: 0 };

// ------------------------------------------------------------------ paint
const seedOf = (c, face) => (c?.seed || 0) + face.length * 7 + face.charCodeAt(0);
// rolled strokes, two rows high: no smooth patch, and no lone texel either
const rolled = (s, S, k = 0.45, tall = s.h > s.w) => { for (let v = 0; v < (tall ? s.w : s.h); v++) for (let u = 0; u < (tall ? s.h : s.w); u++) { const n = 5 + Math.floor(hsh(v >> 1, 3, S) * 5), q = hsh(Math.floor((u + (v >> 1) * 3) / n), v >> 1, S + 5), d = q < 0.3 ? -k : q > 0.72 ? k : 0; if (d) (tall ? s.sh(v, u, d) : s.sh(u, v, d)); } };
// a part that catches the light at its top and sits in shade at its foot
const lit = (s, face, k = 0.5) => { if (face === 'up' || face === 'down' || s.h < 6) return; for (let y = 0; y < s.h; y++) { const t = y / (s.h - 1); s.shr(0, y, s.w, 1, t < 0.22 ? k : t > 0.8 ? -k : 0); } };
// enamelled sheet: plates of unequal length with a deep joint, and on each plate one thing with a use
const KINDS = ['louvre', 'hatch', 'plain', 'label', 'ribs', 'louvre', 'plain', 'hatch'];
const plates = (mean = 13, o = {}) => (s, face, c) => {
  const S = seedOf(c, face); if (Math.min(s.w, s.h) < 4) { rolled(s, S, 0.4); return rivets(5)(s); }
  rolled(s, S, 0.3); lit(s, face, 0.4);
  const tall = s.h > s.w, L = tall ? s.h : s.w, T = tall ? s.w : s.h, set = (a, b, k) => (tall ? s.sh(b, a, k) : s.sh(a, b, k)), rows = T > 19 ? 2 : 1, H = T / rows;
  for (let q = 0; q < rows; q++) for (let a = 0, n = Math.floor(hsh(q, 1, S) * 8); a < L; n++) {
    let len = Math.round(mean * (0.75 + hsh(n, q, S + 1) * 0.55)); if (L - a - len < 7) len = L - a;
    const b0 = Math.round(q * H), b1 = Math.round((q + 1) * H), tone = (hsh(n, q, S + 2) - 0.5) * 0.9; for (let i = a; i < a + len; i++) for (let b = b0; b < b1; b++) set(i, b, tone);
    if (a) for (let b = b0; b < b1; b++) { set(a, b, 0.9); set(a - 1, b, -1.8); } if (q) for (let i = a; i < a + len; i++) { set(i, b0, 0.8); set(i, b0 - 1, -1.8); }
    const w = tall ? b1 - b0 : len, h = tall ? len : b1 - b0, x = tall ? b0 : a, y = tall ? a : b0, kind = (o.kinds || KINDS)[n % (o.kinds || KINDS).length];
    if (w >= 8 && h >= 8) {
      if (kind === 'louvre') { const k = Math.min(3, (h - 5) >> 1); for (let j = 0; j < k; j++) s.shr(x + 2, y + 3 + j * 2, w - 4, 1, -2.2).shr(x + 2, y + 4 + j * 2, w - 4, 1, 0.7); }
      else if (kind === 'hatch') { s.shr(x + 2, y + 2, w - 4, 1, -1.5).shr(x + 2, y + 3, 1, h - 6, -1.5).shr(x + 2, y + h - 3, w - 4, 1, 1).shr(x + w - 3, y + 3, 1, h - 6, 1).shr(x + 3, y + 3, w - 6, h - 6, -0.4); s.rect(x + w - 5, y + (h >> 1) - 1, 1, 3, 'st:4.5').sh(x + w - 5, y + (h >> 1) + 2, -1.5); }
      else if (kind === 'label') { const W = Math.min(w - 4, 7); s.rect(x + 2, y + 2, W, 5, 'iv:3').rect(x + 2, y + 2, W, 1, 'gm:1.4').rect(x + 3, y + 4, W - 2, 1, 'iv:1.4').rect(x + 2, y + 6, W, 1, 'iv:2'); }
      else if (kind === 'ribs') for (let i = 3; i < w - 3; i += 3) s.shr(x + i, y + 2, 1, h - 4, 0.9).shr(x + i + 1, y + 2, 1, h - 4, -1.1);
      for (const [i, j] of kind === 'plain' || kind === 'label' ? [[1, 1], [w - 2, 1], [1, h - 3], [w - 2, h - 3]] : [[1, 1], [w - 2, h - 3]]) bolt(s, x + i, y + j, `${s.at(0, s.h >> 1).split(':')[0]}`, 5);
    } else for (const i of len > 9 ? [1, len - 3] : [(len >> 1) - 1]) if (T > 2) tall ? bolt(s, (T - 1) >> 1, a + i, 'st', 4.4) : bolt(s, a + i, (T - 2) >> 1, 'st', 4.4);
    a += len;
  }
  // enamel worn off where the plates meet a tool: a run of bare steel with the paint's edge in shade under it
  if (o.wear !== 0) for (let i = 0; i < Math.max(1, L / 22); i++) { const a = 2 + Math.floor(hsh(i, 9, S) * (L - 7)), n = 2 + Math.floor(hsh(i, 8, S) * 3); for (let j = 0; j < n; j++) tall ? s.px(0, a + j, 'st:3.6') : s.px(a + j, s.h - 1, 'st:3'); }
};
const steelwork = (step = 9) => (s, face, c) => { rolled(s, seedOf(c, face), 0.5); lit(s, face, 0.4); if (Math.min(s.w, s.h) > 6 && Math.max(s.w, s.h) > 9) { s.shr(2, 2, s.w - 4, 1, -1.1).shr(2, s.h - 3, s.w - 4, 1, 0.8); } rivets(step)(s); };
const orange = (k = 3.6, mean, o) => metal('or', k, plates(mean, o)), frame = (k = 2.6, mean = 11, o) => metal('gm', k, plates(mean, o)), steel = (k = 3.8, step) => metal('st', k, steelwork(step)), brass = (k = 3.6) => metal('br', k, steelwork(9));
const paint = (fn) => ({ paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.put(x, y, rgb(fn(x, y, c))); } }), glowing = (fn) => ({ paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const v = rgb(fn(x, y, c)); c.put(x, y, v); c.glow(x, y, v); } } });

// a corner of the frame: cast iron, a deep square pocket with the head of the tie rod in it
const corner = metal('gm', 3.2, (s, face, c) => { rolled(s, seedOf(c, face), 0.35); lit(s, face, 0.6); const { w, h } = s; if (w < 9 || h < 9) return rivets(5)(s);
  s.shr(2, 2, w - 4, h - 4, -0.9).shr(2, 2, w - 4, 1, -1.4).shr(2, 3, 1, h - 6, -1).shr(3, h - 3, w - 5, 1, 1.4).shr(w - 3, 3, 1, h - 6, 1);
  const x = (w >> 1) - 2, y = (h >> 1) - 2; s.rect(x, y, 5, 5, 'st:3.4').rect(x, y, 5, 1, 'st:5').rect(x, y, 1, 4, 'st:4.4').rect(x + 1, y + 4, 4, 1, 'st:1.6').rect(x + 2, y + 2, 1, 1, 'st:1').rect(x, y + 5, 5, 1, 'gm:0.6'); for (const [i, j] of [[1, 0], [w - 2, 0], [1, h - 2], [w - 2, h - 2]]) bolt(s, i, j, 'st', 4); });
// copper winding: round wire laid turn against turn round the bar, the light runs over the bundle, a black tie now and then
const copper = paint((x, y, c) => { const long = c.w >= c.h, u = long ? x : y, v = long ? y : x, V = (long ? c.h : c.w) - 1, L = long ? c.w : c.h; if (L < 12) return ((x >> 1) + (y >> 1)) % 2 ? 'dk:1.4' : 'gm:1.6';
  if (u % 21 === 10 || u % 21 === 11) return `dk:${v < 2 ? 2.4 : 1.2}`; const w = (V + 1) / 4, round = [0.2, 0.9, 0.1, -1][Math.min(3, V < 5 ? (v >> 1) * 2 + 1 : Math.floor(v / w))]; return `cu:${Math.max(0.3, [4, 2.2][u % 2] + round)}`; });
// one crystal: cut faces, a bright corner, a vein
const CR = ['#0d3038', '#175058', '#217079', '#2f9298', '#54b8b6', '#93ddd2', '#dcfaf0'], cr = (k) => { const i = Math.max(0, Math.min(6, k)), a = Math.floor(i), f = i - a, p = (n) => [1, 3, 5].map((q) => parseInt(CR[Math.min(6, n)].slice(q, q + 2), 16)); return p(a).map((v, q) => Math.round(v + (p(a + 1)[q] - v) * f)); };
const crystal = (j) => ({ paint(c) { const { w, h } = c, tone = (hsh(j, 1, 5) - 0.5) * 1.1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
  let k = 2.8 + tone; if (w > 4 && h > 4) { const d = x + y, m = (w + h) / 2 - 1; k += d < m - 2 ? 0.9 : d > m + 2 ? -0.8 : 0; if (x === 0 || y === 0) k += 1; if (x === w - 1 || y === h - 1) k -= 1.3; if ((x === 1 && y < 3) || (y === 1 && x < 4)) k = 5.6; if (Math.abs(x - y * 0.5 - (j % 3) - 1.5) < 0.5 && y > 1) k += 0.8; } else k += (y === 0 ? 1.2 : 0) + (((x + (y >> 1)) >> 1) % 2 ? -0.5 : 0.3);
  c.put(x, y, cr(k)); } } });
// gold contacts on a dark board, the sheen runs across the whole target. Plate 5 was replaced and is paler
const goldPlate = (j, oy, oz) => paint((x, y, c) => { const { w, h } = c, b = j === 5 ? 4.1 : 3.3; if (w < 5 || h < 5) return `gd:${b - 1.2}`;
  // square pads of 3 texels like the contacts under a processor, the dark board shows between them
  const u = c.face === 'west' ? x : w - 1 - x, X = u + (oz + 1) * 8, Y = y + (1 - oy) * 8, sheen = [-0.1, 0.5, 1.1, 0.4, -0.2, -0.5][Math.floor(((X + Y) % 24) / 4)];
  return u % 4 === 3 || y % 4 === 3 ? 'dk:0.8' : `gd:${b + sheen + [0.9, 0, -0.9][y % 4]}`; });
const board = paint((x, y, c) => { const i = x % 9, j = y % 7, t = hsh(Math.floor(x / 9), Math.floor(y / 7), c.seed); if (i === 0) return 'br:2.6'; if (t < 0.45 && i > 2 && i < 7 && j > 1 && j < 5) return j === 2 ? 'gm:2.6' : 'gm:1.4'; if (j === 0 && t > 0.3) return 'br:3.4'; return (x + (y >> 1)) % 6 < 3 ? 'gm:0.5' : 'gm:0.9'; });
const violet = (k = 0) => paint((x, y, c) => { const long = c.w >= c.h, u = long ? x : y, v = long ? y : x; return u % 9 === 0 ? 'st:3.6' : u % 9 === 1 ? 'st:1.4' : `vi:${1.4 + k + (v === 0 ? 1.1 : v === (long ? c.h : c.w) - 1 ? -0.7 : 0) + (u % 4 === 2 ? 0.45 : 0)}`; });
const coolant = metal('bl', 1.9, (s, face, c) => { rolled(s, seedOf(c, face), 0.4); const tall = s.h > s.w; for (let a = 5; a < Math.max(s.w, s.h) - 3; a += 11) tall ? s.shr(0, a, s.w, 1, 1.4).shr(0, a + 1, s.w, 1, -1.6) : s.shr(a, 0, 1, s.h, 1.4).shr(a + 1, 0, 1, s.h, -1.6); });
const flange = metal('st', 4, (s) => { for (const [x, y] of [[0, 0], [s.w - 1, 0], [0, s.h - 1], [s.w - 1, s.h - 1]]) s.sh(x, y, 1.4); if (s.w > 4 && s.h > 4) s.shr(1, 1, s.w - 2, s.h - 2, -0.8); });
const hole = metal('st', 4, (s, face) => { if (face !== 'east' && face !== 'west') return steelwork(4)(s, face); const { w, h } = s, m = 3; s.rect(m, m, w - 2 * m, h - 2 * m, 'cu:2.4').rect(m, m, w - 2 * m, 1, 'cu:1').rect(m + 1, m + 1, w - 2 * m - 2, h - 2 * m - 2, 'dk:0.4').rect(m + 1, h - m - 2, w - 2 * m - 2, 1, 'dk:2'); for (const [x, y] of [[1, 1], [w - 2, 1], [1, h - 3], [w - 2, h - 3], [w >> 1, 0], [w >> 1, h - 2]]) bolt(s, x, y, 'st', 5.6); });
const dieGrid = (x, y, w, h) => x % 4 === 3 || y % 4 === 3;
const wafer = (on) => (on ? glowing : paint)((x, y, c) => { const { w, h } = c; if (w < 4 || h < 4) return on ? ((c.w >= c.h ? x : y) % 4 === 3 ? 'wl:1' : 'wl:4') : (c.w >= c.h ? x : y) % 4 === 3 ? 'si:1' : 'si:3.4'; const Y = c.y1 - y, d = x + Y * 0.7, X = Math.floor(x / 4), Q = Math.floor(Y / 4); if (x === 0 || x === w - 1) return on ? 'wl:5' : 'br:3.6'; if (dieGrid(x, y)) return on ? 'wl:0.6' : 'si:0.6'; const q = Math.floor(d / 5) % 4; return on ? `wl:${[2.4, 3.2, 4, 4.8][Math.floor(hsh(X, Q, 3) * 4)]}` : `si:${[2, 2.8, 3.8, 2.4][q] + (x % 4 === 0 ? 0.5 : 0)}`; });

import { RAMP } from '../../../concepts/hand-blocks/kit.mjs';
Object.assign(RAMP, { gd: ['#3a2406', '#80540f', '#c08a1e', '#eab53a', '#ffd766', '#fff0ae', '#fffbe2'], cy: ['#06242e', '#0e5468', '#1791ad', '#2fcdee', '#7be8ff', '#c9f7ff', '#ffffff'], al: ['#2e0508', '#6d0f14', '#b81f22', '#f23c30', '#ff7a5e', '#ffc2ab', '#ffffff'], vi: ['#1e0f38', '#36206a', '#52319a', '#7347c4', '#9d72e4', '#cdb1fa', '#f3eaff'], si: ['#14162a', '#262b52', '#3b4684', '#5a6ab4', '#6fa3cf', '#a9dcd9', '#f0fbef'], wl: ['#5a2fb0', '#7d4fdc', '#a67df6', '#c9acff', '#e6d6ff', '#fbf6ff', '#ffffff'] });

// ------------------------------------------------------------------ what the machine says
// a texel that starts with * gives its own light. The same sign is on the desk and on the heads, and each sign has its own
// shape, so it reads without colour: dash = idle, ring = the beam runs, only the lower half lit = too weak, three bars = too strong, diamond = right
const lamp = (fn, other) => ({ paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const v = fn(x, y, c); if (v === undefined) return other.paint(c); const on = v[0] === '*', q = rgb(on ? v.slice(1) : v); c.put(x, y, q); if (on) c.glow(x, y, q); } } });
const SIGN = {
  idle: (x, y) => (y > 3 && y < 7 && x > 1 && x < 9 ? `*iv:${y === 4 ? 5 : 4}` : null),
  run: (x, y) => { const r = Math.max(Math.abs(x - 5), Math.abs(y - 5)); return r > 5 ? null : r === 5 ? '*vi:3.6' : r > 2 ? '*vi:4.6' : null; },
  weak: (x, y) => (y > 5 ? `*cy:${y === 6 ? 4.8 : y === 10 ? 3 : 3.8}` : null),
  strong: (x, y) => (y % 4 === 3 ? null : `*al:${y % 4 === 0 ? 4 : 3}`),
  gold: (x, y) => { const r = Math.abs(x - 5) + Math.abs(y - 5); return r > 6 ? null : r < 2 ? '*gd:6' : `*gd:${r > 5 ? 3 : 4}`; },
};
const slot = (x, y) => (y % 4 === 3 ? 'dk:0.4' : 'dk:1.8');
const head = (k, blind = []) => lamp((x, y, c) => { if (['up', 'down', ...blind].includes(c.face)) return undefined; if (!x || !y || x === c.w - 1 || y === c.h - 1) return y === 0 ? 'gm:3.6' : y === c.h - 1 ? 'gm:1' : 'gm:2.4'; return SIGN[k](x - 1, y - 1) || slot(x - 1, y - 1); }, frame(2.8, 9));
const TRACE = { idle: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], run: [0, 1, 2, 1, 0, -1, -2, -1, 0, 1, 2, 1], weak: [-4, -4, -3, -4, -4, -3, -2, -3, -4, -4, -3, -4], strong: [-4, 1, 4, 4, -2, 4, 4, 0, 4, 4, 2, -4], gold: [-4, -4, -3, -1, 2, 4, 4, 2, -1, -3, -4, -4] }, INK = { idle: 'iv:4', run: 'vi:4.6', weak: 'cy:3.8', strong: 'al:3.6', gold: 'gd:4' };
const desk = (k) => lamp((x, y, c) => { if (c.face !== 'south') return undefined; if (!x || !y || x === c.w - 1 || y === c.h - 1) return y === 0 ? 'gm:4' : 'gm:1.6'; const X = x - 1, Y = y - 1; if (X < 11) return SIGN[k](X, Y) || slot(X, Y); if (X === 11 || X === 12) return 'gm:1.4';
  const i = X - 13, v = 5 - Y; if (i < 0 || i > 11) return 'dk:1'; const h = TRACE[k][i]; if (v === h) return `*${INK[k]}`; if (k !== 'idle' && k !== 'run' && v < h) return `*${INK[k].split(':')[0]}:1.6`; return Y % 5 === 0 || i % 4 === 3 ? 'dk:2' : 'dk:0.8'; }, orange(3.8, 9));
// a small service screen: a curve and two levels
const service = lamp((x, y, c) => { if (c.face !== 'east') return undefined; const { w, h } = c; if (!x || !y || x === w - 1 || y === h - 1) return y ? 'st:2.4' : 'st:4.6'; if (x === 1 || y === 1 || x === w - 2 || y === h - 2) return 'dk:0.4'; const i = x - 2, j = y - 2; if (j < 5) return j === [3, 3, 2, 0, 1, 3, 2, 2][i % 8] ? '*cy:3.4' : j === 4 ? 'dk:2.4' : 'dk:1'; return j === 5 ? 'dk:1' : i < (j === 6 ? 6 : 4) ? '*cy:2.2' : 'dk:2.2'; }, frame(3));

// ------------------------------------------------------------------ the machine
export function build(b) {
  floor(b, 'floor', { variant: 'deck', tone: 'dark' });
  // rails with the bright track the shoes leave, stops at their ends, the screw between them
  for (const z of [-26, 26]) { b.box(`rail_${z > 0 ? 's' : 'n'}#1`, [-42.3, 3, z - 3.4], [42.3, 5, z + 3.4], metal('gm', 3.4, rivets(7)));
    b.box(`rail_${z > 0 ? 's' : 'n'}#2`, [-42.3, 5, z - 2], [42.3, 8, z + 2], metal('st', 3.4, (s, face, c) => { rolled(s, 7, 0.4); if (face === 'up') for (const [x0, x1] of [[10, 30], [s.w - 30, s.w - 10]]) { s.shr(x0, 1, x1 - x0, 1, 1.4).shr(x0 + 2, 2, x1 - x0 - 5, 1, 0.9); } }), { hide: ['down'] }); }
  b.group('screw', [0, 6, 0], () => b.prism('screw', [0, 6, 0], 2.3, 76, 'x', paint((x, y, c) => (c.face === 'east' || c.face === 'west' ? 'st:3' : `st:${[5, 3.6, 1.6, 1][((x < c.w / 2 ? x : c.w - x) + y * 1) % 4]}`)), 8));
  // the plinth: motor, slot of the lift, three steps as on concept B
  b.box('plinth#1', [-11, 3, -21], [11, 13, 21], frame(3, 11)); b.box('plinth#2', [-8.6, 13, -16], [8.6, 18, 16], orange(3.6, 11));
  for (const s of [-1, 1]) b.box(`plinth#${3 + (s > 0)}`, [s * 2.2, 18, -13], [s * 6.4, 22, 13], steel(3.2)); for (const s of [-1, 1]) b.box(`plinth#${5 + (s > 0)}`, [-6.39, 18, s * 13], [6.39, 21, s * 14.6], frame(3.4));
  b.box('motor#1', [-7, 8, -29.5], [7, 14, -21], steel(3, 4)); b.box('motor#2', [-5, 9, -31], [5, 13, -29.5], paint((x, y, c) => (c.face === 'north' ? (y % 2 ? 'gm:0.6' : 'gm:3.6') : 'gm:3')));
  b.group('lift', [0, 16, 0], () => {
    b.box('fork#1', [-1.6, 8, -3], [1.6, 19, 3], steel(4.4, 4)); b.box('fork#2', [-1.7, 19, -12.6], [1.7, 21.9, 12.6], steel(3.6, 4)); for (const s of [-1, 1]) { b.box(`fork#${s > 0 ? 3 : 4}`, [-1.71, 21.9, s * 10], [1.71, 35, s * 12.8], steel(3.8, 4)); b.box(`fork#${s > 0 ? 5 : 6}`, [-2.3, 32, s * 9.4], [2.3, 35.6, s * 13.2], orange(3.8)); }
    b.box('wafer#1', [-1.5, 25, -10], [1.5, 39, 10], wafer(0)); for (const s of [-1, 1]) b.box(`wafer#${s > 0 ? 2 : 3}`, [-1.5, s > 0 ? 39 : 22, -7], [1.5, s > 0 ? 42 : 25, 7], wafer(0));
    b.group('wafer_lit', [0, 32, 0], () => { b.box('wafer_lit#1', [-1.65, 24.9, -10.15], [1.65, 39.1, 10.15], wafer(1)); for (const s of [-1, 1]) b.box(`wafer_lit#${s > 0 ? 2 : 3}`, [-1.65, s > 0 ? 39.1 : 21.93, -7.15], [1.65, s > 0 ? 42.15 : 24.9, 7.15], wafer(1), { hide: [s > 0 ? 'down' : 'up'] }); });
  });
  // the collision, as on concept B: short tracks for any hit, coloured tracks for a good one, long hot ones when the beam is too strong.
  // The jaws leave 7 px on each side, so the tracks climb out of the gap instead of going sideways
  const band = (set) => glowing((x, y, c) => { const u = (c.h >= c.w ? y : x) >> 1; return u % 2 ? set[1] : set[0]; });
  const track = (n, [dx, dy, dz], L, t, m) => { const l = Math.hypot(dx, dy, dz), D = 180 / Math.PI; b.box(n, [-t, C + 2.5, -t], [t, C + L, t], m, { origin: [0, C, 0], rotation: [Math.asin(dz / l) * D, 0, Math.atan2(-dx, dy) * D], hide: ['down'] }); };
  const TR = { gd: band(['gd:3.4', 'gd:4.6']), cy: band(['cy:2.4', 'cy:3.4']), vi: band(['vi:3.2', 'vi:4.6']), al: band(['al:3', 'al:4.4']), hot: band(['gd:5', 'al:3.6']) };
  b.group('spark', [0, C, 0], () => { const m = glowing((x, y, c) => (x === 0 || y === 0 || x === c.w - 1 || y === c.h - 1 ? 'wl:2.6' : 'wl:5.4')); b.box('spark#1', [-3.4, C - 3.4, -3.4], [3.4, C + 3.4, 3.4], m); b.box('spark#2', [-6, C - 1.8, -1.8], [6, C + 1.8, 1.8], m);
    [[0.4, 1, 0.5], [-0.42, 0.8, 0.9], [-0.35, -0.6, 1], [0.35, 0.1, 1]].forEach((d, i) => track(`spark#${3 + i}`, d, 15, 1.1, TR.vi)); });
  b.group('burst', [0, C, 0], () => [[0.5, 1, 0.12, 25, 'gd'], [-0.46, 1, 0.3, 27, 'cy'], [0.05, 1, 0.5, 29, 'vi'], [0.44, 0.45, 1, 26, 'cy'], [-0.4, -0.25, 1, 25, 'gd'], [0.42, -0.9, 1, 22, 'vi'], [-0.1, 0.9, -0.9, 25, 'gd']].forEach(([x, y, z, L, m], i) => track(`burst#${i}`, [x, y, z], L, 1.25, TR[m])));
  b.group('burst_big', [0, C, 0], () => [[0.5, 1, 0.2, 36, 'hot'], [-0.5, 1, 0.2, 36, 'hot'], [0.12, 1, 0.1, 36, 'al'], [-0.16, 1, 0.75, 36, 'hot'], [0.46, 0.5, 1, 34, 'al'], [-0.46, 0.25, 1, 34, 'hot'], [-0.42, -0.8, 1, 26, 'al'], [0.42, -0.7, 1, 26, 'hot']].forEach(([x, y, z, L, m], i) => track(`burst_big#${i}`, [x, y, z], L, 1.7, TR[m])));
  b.group('beam', [0, C, 0], () => { for (const s of [-1, 1]) b.box(`beam#${s > 0 ? 1 : 2}`, [s * 6, C - 1.2, -1.2], [s * 24, C + 1.2, 1.2], glowing((x, y) => `vi:${y === 0 ? 5 : 4 + ((x >> 1) % 2) * 0.8}`)); });
  // the desk, on the south side: this is the front
  b.box('desk#1', [-9, 4.9, 32], [9, 12.4, 38], frame(3, 9, { kinds: ['louvre', 'ribs'] })); b.box('desk#2', [-11, 2.9, 31.4], [11, 5, 39], steel(3, 5));
  const lean = { origin: [0, 12, 37.4], rotation: [-24, 0, 0] };
  b.box('desk#3', [-14.6, 11.4, 34.2], [14.6, 25.4, 37], metal('or', 3.6, plates(10)), lean); b.box('desk#4', [-13.5, 11.9, 37], [13.5, 24.9, 37.6], desk('idle'), lean);
  b.box('desk#5', [-12, 11.2, 36.6], [12, 12.8, 39.6], metal('gm', 3, (s, face) => { if (face === 'up') for (let x = 2; x < s.w - 2; x += 3) s.rect(x, 1, 2, 1, x === 11 ? 'or:4.4' : 'st:4.4').rect(x, 2, 2, 1, 'dk:1'); }));

  for (const s of [1, -1]) {
    const S = s > 0 ? 'e' : 'w', names = {}, own = (n) => { const [stem, k] = n.split('#'); return `${stem}_${S}${k ? `#${k}` : ''}`; };
    const J = (n, [u0, y0, z0], [u1, y1, z1], m, o = {}) => { const hide = (o.hide || []).map((f) => (s > 0 ? f : { east: 'west', west: 'east' }[f] || f)); const e = b.box(own(n), [s * u0, C + y0, z0], [s * u1, C + y1, z1], m, { ...o, hide, twin: o.solo || s > 0 ? undefined : first[n] }); if (s > 0) first[n] = e; return e; };
    if (s > 0) b._first = {}; const first = b._first;

    // ---- iron frame: four cast corners, and between them beams with their web set back between two orange flanges
    let q = 0; for (const y of [-1, 1]) for (const z of [-1, 1]) { J(`yoke_c${q}#1`, [42.6, y * 23.9, z * 23.9], [55.4, y * 37, z * 37], y > 0 ? head('idle', ['west', z > 0 ? 'north' : 'south']) : corner); J(`yoke_c${q}#2`, y > 0 ? [42, 36.9, z * 24] : [44.6, -24, z * 27], y > 0 ? [55.95, 39, z * 38.6] : [53.4, -22.9, z * 35], y > 0 ? frame(3.2, 9) : steel(3.2, 4)); q++; }
    const F = [[43.4, 47.2], [51, 54.8]];
    F.forEach(([u0, u1], i) => { J(`yoke_t#${i}`, [u0, 25.6, -23.9], [u1, 36.2, 23.9], orange(3.7, 13)); J(`yoke_b#${i}`, [u0, -36.6, -23.9], [u1, -25.6, 23.9], orange(3.1, 13)); for (const z of [-1, 1]) J(`yoke_${z > 0 ? 's' : 'n'}#${i}`, [u0, -23.9, z * 25.6], [u1, 23.9, z * 36.2], orange(3.6 - i * 0.2, 14)); });
    J('yoke_t#2', [47.2, 26, -23.9], [51, 31.6, 23.9], frame(1.6, 9), { hide: ['east', 'west'] }); 
    for (const z of [-1, 1]) J(`yoke_${z > 0 ? 's' : 'n'}#2`, [47.2, -23.9, z * 26], [51, 23.9, z * 31.6], frame(1.7, 9), { hide: ['east', 'west'] });
    for (const a of [-13, 13]) J(`yoke_t#${a > 0 ? 3 : 4}`, [47.2, 31.6, a - 1.6], [51, 35.4, a + 1.6], steel(3.4, 4), { hide: ['east', 'west'] });
    for (const z of [-1, 1]) for (const a of z > 0 ? [4, 17] : [4]) J(`yoke_${z > 0 ? 's' : 'n'}#${a}`, [47.2, a - 1.6, z * 31.6], [51, a + 1.6, z * 35.4], steel(3.4, 4), { hide: ['east', 'west'] });
    J('trunk_t#1', [48, 31.6, -11.4], [50.2, 33.8, 11.4], violet()); 
    // the fan, in the web of the south beam: it turns while the machine works
    J('fan_box', [47.2, -20.6, 31.6], [51, -4.4, 32.6], metal('gm', 1, (d) => { for (let y = 0; y < d.h; y += 2) d.shr(0, y, d.w, 1, 1); }), { hide: ['east', 'west'] });
    b.group(`fan_${S}`, [s * 49.1, C - 12.5, 34], () => { J('fan#1', [47.4, -13.6, 32.5], [50.8, -11.4, 34.9], steel(4.6, 9)); J('fan#2', [48, -14.2, 32.9], [50.2, -10.8, 35], steel(4.8, 9)); });

    // ---- the end where the beam comes in: flange, vacuum pump, junction box, gauge
    J('back', [45.4, -24.8, -24.8], [47.2, 24.8, 24.8], frame(1.9, 12)); J('mouth#1', [47.2, -9, -9], [50, 9, 9], frame(3.4, 9)); J('mouth#2', [50, -6.4, -6.4], [51.8, 6.4, 6.4], metal('cu', 3.4, steelwork(4))); J('mouth#3', [51.8, -7.4, -7.4], [55.6, 7.4, 7.4], hole);
    J('pump#1', [47.2, -21.6, 10.6], [54, -9.4, 22.6], metal('st', 3.2, (d, face, c) => { rolled(d, 4, 0.3); if (face !== 'up') for (let y = 2; y < d.h - 2; y += 2) d.shr(1, y, d.w - 2, 1, -1.8); })); J('pump#2', [48.6, -9.4, 14.4], [52.6, -1.6, 18.4], steel(4.2, 4)); J('pump#3', [48.7, -5.4, 9], [52.5, -1.7, 14.4], steel(4.2, 4)); 
    J('jbox#1', [47.2, 9, -22.6], [52, 21, -11.4], metal('st', 2.4, (d, face, c) => { plates(12, { kinds: ['hatch'] })(d, face, c); if (face === 'east') for (const y of [3, 8]) d.rect(d.w - 2, y, 2, 2, 'or:4').rect(d.w - 2, y + 1, 2, 1, 'or:2'); })); J('tray', [47.2, -25.6, -22.4], [48.2, 9, -14], metal('gm', 3.2, (d, face) => { if (face === 'east') for (let y = 3; y < d.h; y += 4) d.shr(1, y, d.w - 2, 2, -1.8); }));
    J('jbox#2', [48.2, -25.6, -21.4], [50, 9, -18.6], violet()); J('jbox#3', [48.2, -25.6, -17.8], [50, 9, -15], violet(0.6)); for (const y of [-14, 0]) J(`jbox#${y}`, [50, y, -22], [51, y + 2.2, -14.4], steel(3.6, 5), { hide: ['west'] });
    J('service', [47.2, 9.6, 10], [50, 21.8, 22], service);

    // ---- magnet: two packs of copper round a dark pole, held by clamps, cream insulation at the corners
    J('pole', [34.6, -21.8, -21.8], [45.4, 21.8, 21.8], metal('gm', 1.7, (d, face, c) => { plates(11, { kinds: ['ribs', 'plain', 'hatch'] })(d, face, c); if (face === 'west') for (const x of [14, 1]) for (const y of [1, 14]) { const X = x > 9 ? d.w - 11 : 4, Y = y > 9 ? d.h - 11 : 4; d.rect(X, Y, 7, 7, 'st:3').rect(X, Y, 7, 1, 'st:4.6').rect(X, Y + 6, 7, 1, 'st:1').rect(X + 1, Y + 1, 5, 5, 'dk:0.5'); } }));
    [[33, 37.2], [38.4, 42.6]].forEach(([u0, u1], i) => { J(`coil#${i}t`, [u0, 22, -30], [u1, 30, 30], copper); J(`coil#${i}b`, [u0, -29.9, -30], [u1, -22, 30], copper); for (const z of [-1, 1]) J(`coil#${i}${z > 0 ? 's' : 'n'}`, [u0, -22, z * 22], [u1, 22, z * 30], copper, { hide: ['up', 'down'] }); });
    for (const a of [-12, 12]) { J(`coil#ct${a > 0 ? 's' : 'n'}`, [32, 21, a - 2.4], [43.4, 31.3, a + 2.4], steel(4, 4)); for (const z of [-1, 1]) J(`coil#c${z > 0 ? 's' : 'n'}${a > 0 ? 't' : 'b'}`, [32, a - 2.4, z * 21], [43.4, a + 2.4, z * 31.3], steel(4, 4)); }
    q = 0; for (const z of [-1, 1]) J(`coil#i${q++}`, [32.4, 24.4, z * 24.4], [43.2, 30.8, z * 30.8], metal('gm', 3.6, (d, face, c) => { rolled(d, 5, 0.4); if (d.w > 6) for (let x = 2; x < d.w - 1; x += 3) d.shr(x, 0, 1, d.h, -1.2); }));

    // ---- cooling: a blue pipe on each side, from the floor to the coil, with its flanges and a valve on the south side
    for (const z of [-1, 1]) { const Z = z > 0 ? 's' : 'n'; J(`cool_${Z}#1`, [39.4, -36, z * 32.4], [42.6, 6, z * 35.8], coolant); J(`cool_${Z}#2`, [39.2, 2.4, z * 29.4], [42.8, 6.2, z * 32.4], coolant); J(`cool_${Z}#3`, [38.6, -36.98, z * 31.6], [43.3, -35.4, z * 36.6], flange); if (z > 0) J(`cool_${Z}#4`, [38.6, -8, z * 31.6], [43.3, -6.2, z * 36.6], flange); J(`cool_${Z}#5`, [38.7, 5.2, z * 31.7], [43.3, 7, z * 36.5], flange); }
    b.box(`trunk_${S}#1`, [s * 10.9, 2.9, 17], [s * 27, 5, 19], violet(0.4)); 
    b.box(`trunk_${S}#2`, [s * 27, 2.9, 16.99], [s * 43.4, 5.01, 19.01], violet(0.4), { hide: [s > 0 ? 'west' : 'east'] }); for (const u of [18]) J(`trunk#k${u}`, [u - 1.2, 2.8 - C, 16], [u + 1.2, 5.8 - C, 20], steel(3.4));
    J('stop', [35.2, -32, 22.6], [38.6, -30, 29.4], metal('or', 3.8, (d, face) => { if (face === 'west') d.rect(0, 1, d.w, 2, 'st:3.6'); })); J('stopn', [35.2, -32, -29.4], [38.6, -30, -22.6], metal('or', 3.8)); J('bearing', [34.6, -37, -5], [38.4, -30.2, 5], frame(3.4));

    // ---- the jaw: carriage, crystals in a steel frame, gold plates in a brass frame
    b.group(`jaw_${S}`, [s * 28, C, 0], () => {
      J('cart#1', [20.6, -32, -29.8], [32.6, -28, 29.8], frame(3.4, 12)); for (const z of [-1, 1]) { J(`cart#${z > 0 ? 2 : 3}`, [20, -35, z * 28.2], [32.8, -27.4, z * 31.2], orange(3.8, 7)); J(`cart#${z > 0 ? 4 : 5}`, [22, -28, z * 13], [32, -23, z * 20], steel(3, 5)); }
      J('cart#6', [21.6, -28, -13], [32.4, -20.9, 13], frame(2.8, 13)); J('nut', [21.4, -36.6, -5.4], [31, -32, 5.4], steel(4.2, 4));
      // crystals
      const cb = steel(3.9, 5); q = 0; for (const y of [-1, 1]) for (const z of [-1, 1]) J(`crim#c${q++}`, [24.6, y * 12, z * 12], [32, y * 21.4, z * 21.4], metal('st', 3.6, (d, face, c) => { rolled(d, seedOf(c, face), 0.45); lit(d, face); if (face !== 'west') return rivets(4)(d); d.shr(2, 2, 5, 5, -1.1).shr(2, 2, 5, 1, -0.9).rect(3, 3, 3, 3, 'st:2.4').rect(3, 3, 3, 1, 'st:5.4').rect(3, 6, 3, 1, 'st:0.6'); }));
      J('crim#1', [27.6, 18.6, -12], [31.6, 21, 12], cb); J('crim#2', [27.6, -21, -12], [31.6, -18.6, 12], cb);
      for (const z of [-1, 1]) J(`crim#${z > 0 ? 3 : 4}`, [27.6, -12, z * 18.6], [31.6, 12, z * 21], metal('st', 3.9, (d, face, c) => { steelwork(5)(d, face, c); if (face === 'south' || face === 'north') { d.rect(0, 8, 4, 7, 'dk:1.2').rect(0, 8, 4, 1, 'dk:0').rect(1, 10, 2, 3, 'st:5').rect(2, 13, 1, 1, 'br:5').rect(0, 15, 4, 1, 'st:5'); d.rect(0, 18, 4, 4, 'iv:3.4').rect(0, 18, 4, 1, 'or:3.6').rect(1, 20, 2, 1, 'iv:1.4'); } }));
      q = 0; for (const [e, y, z] of [[0, 1, 0], [1, 0, 1], [2, -1, 0], [3, 0, -1]]) for (const a of [-1, 0, 1]) { const Y = y ? y * 15.2 : a * 7.9, Z = z ? z * 15.2 : a * 7.9, d = [0, 1.8, 0.8][(a + 1 + e) % 3]; J(`cry#${q}`, [22.6 + d, Y - (y ? 3.2 : 3.6), Z - (z ? 3.2 : 3.6)], [29, Y + (y ? 3.2 : 3.6), Z + (z ? 3.2 : 3.6)], crystal(q)); q++; }
      J('crim#b', [28.6, -18.5, -18.5], [31.4, 18.5, 18.5], board);
      J('neck', [19, -9, -9], [28.6, 9, 9], board); J('ribbon#1', [19, 9, -4], [28.6, 10.6, 4], violet()); J('ribbon#2', [19, -4, 9], [28.6, 4, 10.6], violet());
      // gold: a slim dark frame with contact fingers along its edge
      const rim = metal('gm', 2.6, (d, face) => { rolled(d, 6, 0.3); const tall = d.h > d.w; if (face !== 'east' && face !== 'west') for (let a = 2; a < Math.max(d.w, d.h) - 3; a += 4) if (Math.min(d.w, d.h) > 3) for (const [i, k] of [[0, 4.4], [1, 3.4]]) tall ? d.rect(1, a + i, d.w - 1, 1, `gd:${k}`) : d.rect(a + i, 1, 1, d.h - 1, `gd:${k}`); });
      J('gold_back', [17.6, -12, -12], [19.4, 12, 12], metal('dk', 1.4)); for (const y of [-1, 1]) { J(`grim#${y > 0 ? 1 : 2}`, [14.6, y * 11.4, -13.6], [19, y * 13.6, 13.6], rim); J(`grim#${y > 0 ? 3 : 4}`, [14.6, -11.4, y * 11.4], [19, 11.4, y * 13.6], rim); }
      q = 0; for (const y of [1, 0, -1]) for (const z of [-1, 0, 1]) if (y || z) { J(`plate#${q}`, [15.7, y * 7.5 - 3.5, z * 7.5 - 3.5], [17.6, y * 7.5 + 3.5, z * 7.5 + 3.5], goldPlate(q, y, z)); q++; }
      J('eye', [17, -3.6, -3.6], [17.6, 3.6, 3.6], metal('st', 3.6, (d, face) => { if (face !== 'west') return; for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) { const r = Math.max(Math.abs(x - 3), Math.abs(y - 3)); d.px(x, y, r === 3 ? 'st:4.6' : r === 2 ? ((x + y) % 2 ? 'gn:4.4' : 'bl:3') : 'dk:0'); } }));
      // what goes back into the frame: guide rods, and cables in their sleeves
      q = 0; for (const y of [-1, 1]) for (const z of [-1, 1]) J(`rod#${q++}`, [31.4, y * 14.4 - 2, z * 14.4 - 2], [44.5, y * 14.4 + 2, z * 14.4 + 2], metal('st', 5, (d) => rolled(d, 3, 0.4)));
      for (const z of [-7, 7]) { const n = z > 0 ? 1 : 2; J(`lug#${n}`, [26.4, 21, z - 2.6], [31.2, 35.4, z + 2.6], frame(3.4, 9)); J(`umbil#${n}`, [31.2, 31.6, z - 1.6], [45, 34.8, z + 1.6], violet(0.3)); }
      const tone = s > 0 ? 'al' : 'cy'; b.group(`hit_${S}`, [s * 17, C, 0], () => { J('hit#1', [15.2, -11.4, -11.4], [15.45, 11.4, 11.4], glowing((x, y, c) => { if (c.face !== 'west' && c.face !== 'east') return `${tone}:3.6`; const i = x % 8, j = y % 8, r = Math.max(Math.abs(x - 11), Math.abs(y - 11)); return r < 2 ? 'dk:1' : i === 7 || j === 7 ? `${tone}:2` : r < 5 ? `${tone}:4.6` : (i + j) % 5 === 0 ? `${tone}:4.6` : `${tone}:3.6`; }), { solo: true }); J('hit#2', [14.9, -13.8, -13.8], [18.7, 13.8, 13.8], glowing((x, y, c) => { const v = c.face === 'up' ? y : y, u = x, e = u === 0 || u === c.w - 1; return e ? `${tone}:1.8` : v % 5 === 4 ? `${tone}:1.6` : v % 5 === 0 ? `${tone}:4.6` : `${tone}:3.6`; }), { solo: true, hide: ['east', 'west', 'down'] }); });
    });
    for (const z of [-7, 7]) J(`sleeve#${z > 0 ? 1 : 2}`, [41, 31.3, z - 2.8], [43.4, 36, z + 2.8], steel(3.2, 4));
  }

  // ---- the signs, one bone per state. Each lies a hair in front of the dark screens
  ['run', 'weak', 'strong', 'gold'].forEach((k, i) => b.group(`say_${k}`, [0, C, 0], () => { const g = 0.1 + i * 0.04, H = head(k);
    b.box(`say_${k}#d`, [-13.5, 11.9, 37.3], [13.5, 24.9, 37.6 + g], desk(k), { ...lean, hide: ['east', 'west', 'north', 'up', 'down'] });
    for (const s of [1, -1]) for (const z of [1, -1]) { const o = { hide: ['up', 'down', s > 0 ? 'west' : 'east', z > 0 ? 'north' : 'south'] }; b.box(`say_${k}#${s > 0 ? 'e' : 'w'}${z > 0 ? 's' : 'n'}`, [s * 42.6, C + 23.9, z * (37 + g)], [s * (55.4 + g), C + 37, z * 23.9], H, o); }
  }));

  // ------------------------------------------------------------------ motion
  const OFF = [0.001, 0.001, 0.001], ON = [1, 1, 1], ez = (t) => t * t * (3 - 2 * t), steps = 12, mv = (t0, t1, a, z) => Array.from({ length: steps + 1 }, (_, i) => [+(t0 + ((t1 - t0) * i) / steps).toFixed(4), a.map((v, k) => v + (z[k] - v) * ez(i / steps))]);
  const light = (L, on) => { const at = (t) => on.some(([a, z]) => t >= a && t < z), keys = [[0, at(0) ? ON : OFF]]; for (const t of [...new Set(on.flat())].filter((t) => t > 0 && t < L).sort((x, y) => x - y)) keys.push([t - 0.0125, keys.at(-1)[1]], [t, at(t) ? ON : OFF]); keys.push([L, keys.at(-1)[1]]); return { scale: keys }; };
  // the tracks shoot out in a tenth of a second
  const grow = ({ scale }) => ({ scale: scale.flatMap(([t, v], i) => (t > 0 && v === ON && scale[i - 1][1] === OFF ? [[t, [0.5, 0.5, 0.5]], [t + 0.1, ON]] : [[t, v]])).sort((a, z) => a[0] - z[0]) });
  const turn = (L, n) => ({ rotation: Array.from({ length: n * 4 + 1 }, (_, i) => [(L * i) / (n * 4), [0, 0, 90 * i]]) });
  const close = (t0, t1, t2, t3, L) => { const Z = [0, 0, 0], path = (to) => [[0, Z], ...mv(t0, t1, Z, to), ...mv(t2, t3, to, Z), [L, Z]]; return { jaw_e: { position: path([-SLIDE, 0, 0]) }, jaw_w: { position: path([SLIDE, 0, 0]) }, lift: { position: path([0, RISE, 0]) }, screw: { rotation: path([360 * TURNS, 0, 0]) } }; };
  const lights = (L, o) => Object.fromEntries(LIGHTS.map((n) => [n, /^(spark|burst)/.test(n) ? grow(light(L, o[n] || [])) : light(L, o[n] || [])]));
  const L = 8, HITS = [[2.5, 3.1], [3.5, 4.1], [4.5, 5.1]], RUN = [[0.3, 2.5]], SAID = [[2.5, 7.3]], fans = (n) => ({ fan_e: turn(L, n), fan_w: turn(L, -n < 0 ? n : n) });
  b.anim('working', L, { ...close(0.3, 1.8, 5.8, 7.3, L), ...lights(L, { beam: [[2, 5.6]], wafer_lit: HITS, spark: HITS, burst: HITS, say_run: RUN, say_gold: SAID }), ...fans(8) });
  b.anim('idle', 4, { ...lights(4, {}) });
  // delivered with the jaws shut, it opens when the multiblock forms
  const shut = { jaw_e: [-SLIDE, 0, 0], jaw_w: [SLIDE, 0, 0] }, dark = (L, end) => Object.fromEntries(Object.entries(lights(L, {})).map(([n, k]) => [n, { scale: end ? [[0, OFF], [L - 0.0125, OFF], [L, ON]] : k.scale }]));
  b.anim('packaged', 1, { ...dark(1), ...Object.fromEntries(Object.entries(shut).map(([k, v]) => [k, { position: [[0, v], [1, v]] }])) });
  b.anim('deploy', 3, { ...dark(3, true), ...Object.fromEntries(Object.entries(shut).map(([k, v]) => [k, { position: [[0, v], ...mv(0.4, 2.4, v, [0, 0, 0]), [3, [0, 0, 0]]] }])), screw: { rotation: [[0, [0, 0, 0]], ...mv(0.4, 2.4, [0, 0, 0], [-360 * TURNS, 0, 0]), [3, [-360 * TURNS, 0, 0]]] } });
  b.anims.at(-1).loop = 'once';
  b.anim('too_weak', L, { ...close(0.3, 1.8, 5.8, 7.3, L), ...lights(L, { beam: [[2, 5.6]], spark: HITS, hit_w: HITS, say_run: RUN, say_weak: SAID }), ...fans(8) });
  b.anim('too_strong', L, { ...close(0.3, 1.8, 5.8, 7.3, L), ...lights(L, { beam: [[2, 5.6]], spark: HITS, burst_big: HITS, hit_e: HITS, say_run: RUN, say_strong: SAID }), ...fans(8) });
}
