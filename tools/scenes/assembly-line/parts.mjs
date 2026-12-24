#!/usr/bin/env node
// Builds the models the assembly line adds to our machines into scenes/assembly-line/: the arms, the feeders, the lifts, the
// pallet, the iron ingots, the crate, its lid and the deck. Metal and enamel are the kit's (docs/KIT.md).
//   node tools/scenes/assembly-line/parts.mjs
import fs from 'node:fs';
import path from 'node:path';
import { Model } from '../../da/kit.mjs';
import { dark, metal, plated, rivets } from '../../pix/kit.mjs';
import { rgb } from '../../../concepts/hand-blocks/kit.mjs';
import { hsh } from '../../pix/pix.mjs';
import { HEAVY, LIGHT, TOOL } from './arm.js';
import { DECK, PLACE, SCREWS } from './layout.js';

const OUT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../scenes/assembly-line');
const seam = (step) => (s) => { for (let x = step; x < s.w - 1; x += step) for (let y = 0; y < s.h; y++) s.sh(x, y, -1.4).sh(x + 1, y, 0.5); rivets(5)(s); };
const paint = (fn) => ({ paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const v = fn(x, y, c); if (v) c.put(x, y, v.startsWith('#') ? [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)) : rgb(v)); } } });
const steel = metal('st', 4, rivets(5)), bright = metal('st', 5), iron = metal('gm', 2.6, rivets(5)), frame = metal('gm', 3, plated(8)), orange = metal('or', 3.4, plated(9)), brass = metal('br', 3.5, rivets(4)), copper = metal('cu', 3.4, rivets(5));
const coil = paint((u, v) => (v % 2 ? 'cu:4.6' : 'cu:2.6'));
const pin = (b, name, [x, y], half, mat = bright, r = 2.2) => b.box(name, [x - r, y - r, -half], [x + r, y + r, half], mat);

// ------------------------------------------------------------------ arms
function arm(b, S, head, o = {}) {
  const w = o.wide || 0, { hs, L1, L2 } = S, E = hs + L1, T = TOOL[head], skin = o.skin || orange;
  // foot: a plate bolted to the deck, a pedestal with a slewing ring
  b.box('foot#1', [-11 - w, 0, -11 - w], [11 + w, 2.5, 11 + w], frame);
  b.box('foot#2', [-9 - w, 2.5, -9 - w], [9 + w, 5, 9 + w], metal('gm', 3.4, rivets(4)));
  b.prism('ring', [0, 6.4, 0], 8.5 + w, 2.8, 'y', metal('st', 3, rivets(3)), 8);
  b.group('turret', [0, 8, 0], () => {
    b.box('turret#1', [-10 - w, 7.8, -7 - w], [8 + w, 13, 7 + w], skin);
    b.box('turret#2', [-13 - w, 9, -5], [-10 - w, 16, 5], metal('gm', 2.6, rivets(4)));
    for (const s of [-1, 1]) {
      b.box(`turret#${s > 0 ? 4 : 3}`, [-4.5, 13, s * (6.6 + w)], [4.5, hs + 4, s * (9 + w)], skin);
      b.box(`turret#${s > 0 ? 6 : 5}`, [-12, 13, s * 2.6], [-7.6, hs - 2.6, s * 4.8], iron);
    }
    pin(b, 'turret#7', [S.b1[0], hs + S.b1[1]], 4.7, bright, 1.5);
    b.box('turret#8', [9 + w, 8.4, -4], [11 + w, 12.4, 4], metal('st', 3, rivets(3)));
    b.group('cyl1', [S.b1[0], hs + S.b1[1], 0], () => {
      const y = hs + S.b1[1]; b.box('cyl1#1', [S.b1[0] - 2.4, y - 2, -2.4], [S.b1[0] + 2.4, y + S.barrel1, 2.4], metal('gm', 3.4, rivets(4))); b.box('cyl1#2', [S.b1[0] - 2.9, y + S.barrel1 - 2, -2.55], [S.b1[0] + 2.9, y + S.barrel1 + 0.02, 2.55], brass);
    });
    b.group('upper', [0, hs, 0], () => {
      for (const s of [-1, 1]) {
        const z0 = s * (3 + w * 0.6), z1 = s * (6.5 + w), k = s > 0 ? 1 : 2;
        b.box(`upper#${k}`, [-4.6, hs - 4.6, z0], [4.6, hs + 6, z1], skin); b.box(`upper#${k + 2}`, [-3.4, hs + 6, z0], [3.4, E - 5, z1 - s * 0.3], skin); b.box(`upper#${k + 4}`, [-4.2, E - 5, z0], [4.2, E + 4.2, z1], skin);
        b.box(`upper#${k + 6}`, [-2.2, hs - 2.2, z1], [2.2, hs + 2.2, s * (9.6 + w)], bright); b.box(`upper#${k + 8}`, [-2.4, E - 2.4, z1], [2.4, E + 2.4, z1 + s * 1.2], bright);
      }
      b.box('upper#11', [2, hs + 8, -3 - w * 0.6], [4.4, E - 14, 3 + w * 0.6], metal('gm', 3, seam(7)));
      b.box('upper#12', [-1.4, hs + S.q1 - 1.4, -3 - w * 0.6], [1.4, hs + S.q1 + 1.4, 3 + w * 0.6], bright); b.box('upper#13', [-1.4, hs + S.q2 - 1.4, -3 - w * 0.6], [1.4, hs + S.q2 + 1.4, 3 + w * 0.6], bright);
      b.group('rod1', [0, hs + S.q1, 0], () => { b.box('rod1#1', [-1.3, hs + S.q1 - S.rod1, -1.3], [1.3, hs + S.q1, 1.3], bright); b.box('rod1#2', [-2, hs + S.q1 - 2, -2], [2, hs + S.q1 + 2, 2], metal('gm', 3.4)); });
      b.group('cyl2', [0, hs + S.q2, 0], () => { const y = hs + S.q2; b.box('cyl2#1', [-2.2, y - 2, -1.6], [1.9, y + S.barrel2, 1.6], metal('gm', 3.4, rivets(4))); b.box('cyl2#2', [-2.6, y + S.barrel2 - 2, -1.7], [1.95, y + S.barrel2 + 0.02, 1.7], brass); });
      b.group('fore', [0, E, 0], () => {
        const z = 2.7 + w * 0.5;
        b.box('fore#1', [-4, E - 4, -z], [13, E + 4, z], skin); b.box('fore#2', [13, E - 3.2, -z + 0.02], [L2 - 11, E + 3.2, z - 0.02], o.sleeve || metal('iv', 3.6, plated(9))); b.box('fore#3', [L2 - 11, E - 2.2, -z + 0.3], [L2 - 4.8, E + 2.6, z - 0.3], metal('gm', 3, rivets(4)));
        for (const s of [-1, 1]) { b.box(`fore#${s > 0 ? 5 : 4}`, [-S.tail - 2, E - 2, s * (z - 0.9)], [-4, E + 2.4, s * z], skin); b.box(`fore#${s > 0 ? 7 : 6}`, [L2 - 6, E - 2.2, s * (z - 0.3)], [L2 + 2, E + 2.2, s * (z + 1.5)], metal('gm', 3.4, rivets(3))); }
        b.box('fore#8', [-S.tail - 1.2, E - 1.2, -z + 0.9], [-S.tail + 1.2, E + 1.2, z - 0.9], bright);
        // the hose that feeds the head
        b.box('fore#9', [4, E + 4, -1.1], [6.2, E + 6, 1.1], brass); b.box('fore#10', [6.2, E + 4.4, -0.8], [L2 - 12, E + 5.8, 0.8], metal('gm', 1.6)); b.box('fore#11', [16, E + 3.2, -1.3], [18, E + 6.2, 1.3], brass); b.box('fore#12', [L2 - 13, E + 2.6, -1.1], [L2 - 10.8, E + 6, 1.1], brass);
        b.group('rod2', [-S.tail, E, 0], () => { b.box('rod2#1', [-S.tail - 1.2, E - S.rod2, -1.1], [-S.tail + 1.15, E, 1.1], bright); b.box('rod2#2', [-S.tail - 1.7, E - 1.8, -z + 1.1], [-S.tail + 1.7, E + 1.8, z - 1.1], metal('gm', 3.4)); });
        b.group('wrist', [L2, E, 0], () => {
          b.box('wrist#1', [L2 - 2, E - 2.4, -z + 0.4], [L2 + 2, E + 2, z - 0.4], steel); b.box('wrist#2', [L2 - 1, E - 1, -z - 1.9], [L2 + 1, E + 1, z + 1.9], bright);
          b.group('head', [L2, E - 3, 0], () => {
            b.box('head#1', [L2 - 1.2, E - S.drop + 4.4, -1.4], [L2 + 1.2, E - 2.4, 1.4], bright); b.box('head#4', [L2 - 2.4, E - S.drop + 3.2, -3.6], [L2 + 2.4, E - S.drop + 4.4, 3.6], brass);
            for (const s of [-1, 1]) b.box(`head#${s > 0 ? 3 : 2}`, [L2 - 2, E - S.drop - 2, s * 2], [L2 + 2, E - S.drop + 3.2, s * 3.6], metal('gm', 3.4, rivets(3)));
            b.group('tool', [L2, E - S.drop, 0], () => heads[head](b, [L2, E - S.drop, 0], T));
          });
        });
      });
    });
  });
}
const heads = {
  // two fingers that close on a block of 7 px
  jaw(b, [x, y], T) {
    b.box('tool#1', [x - 1.8, y - 4, -1.9], [x + 1.8, y + 1.6, 1.9], steel); b.box('tool#2', [x - 3, y - 7, -6.5], [x + 3, y - 4, 6.5], metal('or', 3.4, rivets(4)));
    for (const [n, s] of [['jaw_l', -1], ['jaw_r', 1]]) b.group(n, [x, y - 8, s * 4.6], () => { b.box(`${n}#1`, [x - 2.4, y - 9.6, s * 3.6], [x + 2.4, y - 7, s * 6.4], metal('gm', 3.2, rivets(3))); b.box(`${n}#2`, [x - 2, y - T - 4.5, s * 3.6], [x + 2, y - 9.6, s * 5.4], steel); });
  },
  // an electromagnet: a copper coil between two iron cheeks
  magnet(b, [x, y], T) {
    b.box('tool#1', [x - 1.8, y - 6, -1.9], [x + 1.8, y + 1.6, 1.9], steel); b.box('tool#2', [x - 2.6, y - 8, -2.6], [x + 2.6, y - 6, 2.6], metal('or', 3.4, rivets(3)));
    b.box('tool#3', [x - 2.2, y - T + 2.6, -2.2], [x + 2.2, y - 8, 2.2], coil); b.box('tool#4', [x - 2.6, y - T, -2.6], [x + 2.6, y - T + 2.6, 2.6], metal('gm', 3, rivets(3)));
  },
  // a nut runner: an air motor and a socket that turns
  driver(b, [x, y], T) {
    b.box('tool#1', [x - 1.8, y - 5, -1.9], [x + 1.8, y + 1.6, 1.9], steel); b.box('tool#2', [x - 2.9, y - 12, -2.9], [x + 2.9, y - 5, 2.9], metal('or', 3.4, plated(5))); b.box('tool#3', [x - 2.2, y - 13.4, -2.2], [x + 2.2, y - 12, 2.2], brass);
    b.group('bit', [x, y - 15, 0], () => { b.box('bit#1', [x - 1.2, y - 16, -1.2], [x + 1.2, y - 13.4, 1.2], bright); b.box('bit#2', [x - 1.9, y - T, -1.9], [x + 1.9, y - 16, 1.9], paint((u, v) => (u % 2 ? 'st:5.5' : 'st:2.5'))); });
  },
  // the lifting beam of the big arm: two magnets that hold a lid by its straps
  beam(b, [x, y], T) {
    b.box('tool#1', [x - 2, y - 4, -1.9], [x + 2, y + 1.6, 1.9], steel); b.box('tool#2', [x - 2.6, y - 7.5, -9.6], [x + 2.6, y - 4, 9.6], metal('or', 3.4, plated(8))); b.box('tool#3', [x - 1.8, y - 4, -5], [x + 1.8, y - 2.4, 5], iron);
    for (const s of [-1, 1]) { b.box(`tool#${s > 0 ? 6 : 4}`, [x - 1.8, y - T + 2.6, s * 7 - 1.8], [x + 1.8, y - 7.5, s * 7 + 1.8], coil); b.box(`tool#${s > 0 ? 7 : 5}`, [x - 2.4, y - T, s * 7 - 2.4], [x + 2.4, y - T + 2.6, s * 7 + 2.4], metal('gm', 3, rivets(3))); }
  },
};

// ------------------------------------------------------------------ what the line eats and makes
// two iron ingots, as the Smelter's blister steel recipe asks for them
function iron2(b) {
  const side = paint((x, y, c) => `st:${(c.face === 'up' ? 5.6 : 4.5) + (y === 0 ? 0.5 : y === c.h - 1 ? -1.1 : 0) + (hsh(x >> 1, y >> 1, c.seed) > 0.85 ? 0.4 : 0)}`);
  b.group('iron', [0, 0, 0], () => { for (const [i, y] of [0, 3.5].entries()) { b.box(`iron${i}#1`, [-3.9, y, -3.5], [3.9, y + 2.4, 3.5], side); b.box(`iron${i}#2`, [-3.2, y + 2.4, -2.8], [3.2, y + 3.5, 2.8], side); } });
}
const WOOD = ['#4a2f1c', '#62402a', '#7d5434', '#966a42', '#ad8053', '#c39867'];
const wood = (level, o = {}) => paint((x, y, c) => {
  const mark = o.mark?.(x, y, c); if (mark) return mark; const along = c.w >= c.h ? [x, y] : [y, x], row = Math.floor(along[1] / 4), edge = along[1] % 4 === 3 || (along[0] + row * 9) % 17 === 16;
  const k = level + (hsh(row, 3, c.seed) - 0.5) * 0.9 + (hsh(along[0] >> 2, along[1], c.seed) > 0.82 ? -0.6 : 0) + (c.face === 'up' ? 0.5 : 0) - (edge ? 1.6 : 0); return WOOD[Math.max(0, Math.min(5, Math.round(k)))];
});
// a steel gear on the long sides tells what the crate holds
const emblem = (x, y, c) => { const u = x + 0.5 - c.w / 2, v = y + 0.5 - c.h / 2, r = Math.hypot(u, v), a = Math.atan2(v, u); if (Math.abs(u) > 6 || r > 5.4) return null; if (r < 1.6) return 'gm:1'; if (r < 3.9 || Math.cos(a * 8) > 0.1) return `st:${5.2 - (v > 1 ? 1.4 : 0) - (r < 2.6 ? 1 : 0)}`; return null; };
const CRATE = { x: 12, z: 7.5, h: 13, bed: 6, lid: 2 };
function crateAt(b, n, [x, y, z]) {
  const { x: X, z: Z, h, bed } = CRATE; b.box(`${n}floor`, [x - X + 1.5, y, z - Z + 1.5], [x + X - 1.5, y + 1.5, z + Z - 1.5], wood(2));
  for (const s of [-1, 1]) {
    b.box(`${n}long${s}`, [x - X + 0.8, y, Math.min(z + s * Z, z + s * (Z - 1.5))], [x + X - 0.8, y + h, Math.max(z + s * Z, z + s * (Z - 1.5))], wood(3, { mark: (u, v, c) => (c.face === 'south' || c.face === 'north' ? emblem(u, v, c) : null) }));
    b.box(`${n}short${s}`, [Math.min(x + s * X, x + s * (X - 1.5)), y, z - Z + 1.5], [Math.max(x + s * X, x + s * (X - 1.5)), y + h, z + Z - 1.5], wood(2.6));
    for (const q of [-1, 1]) b.box(`${n}post${s}${q}`, [x + s * (X - 0.9) - 1.3, y, z + q * (Z - 0.9) - 1.3], [x + s * (X - 0.9) + 1.3, y + h - 0.02, z + q * (Z - 0.9) + 1.3], metal('gm', 3.2, rivets(4)));
  }
  b.box(`${n}straw`, [x - X + 1.5, y + 1.5, z - Z + 1.5], [x + X - 1.5, y + bed, z + Z - 1.5], paint((u, v, c) => { const q = hsh(u, v >> 1, c.seed + 2); return q < 0.2 ? '#8d6f36' : q > 0.7 ? '#d9b968' : '#b8954c'; }));
}
const crate = (b) => b.group('crate', [0, 0, 0], () => crateAt(b, '', [0, 0, 0]));
// y = 0 is the rim of the crate. The four screws stand up until the driver has seen them
function lidAt(b, n, [x, y, z], screws) {
  const { x: X, z: Z, lid: t } = CRATE; b.box(`${n}lid`, [x - X - 0.6, y, z - Z - 0.6], [x + X + 0.6, y + t, z + Z + 0.6], wood(3.6)); for (const s of [-1, 1]) b.box(`${n}strap${s}`, [x + s * 7 - 1.9, y - 0.02, z - Z - 0.9], [x + s * 7 + 1.9, y + t + 0.4, z + Z + 0.9], metal('st', 3.6, rivets(4)));
  for (const [i, [u, v]] of SCREWS.entries()) { const make = () => b.box(`${n}screw${i}`, [x + u - 0.9, y + t - 1, z + v - 0.9], [x + u + 0.9, y + t + 0.7, z + v + 0.9], brass); if (screws) b.group(`screw${i}`, [x + u, y + t, z + v], make); else make(); }
}
const lid = (b) => b.group('lid', [0, 0, 0], () => lidAt(b, '', [0, 0, 0], true));
// full crates waiting to leave
function store(b) { for (const [i, at] of [[0, 1, -10], [0, 1, 8], [0, 16.8, -2]].entries()) { crateAt(b, `c${i}_`, at); lidAt(b, `c${i}_`, [at[0], at[1] + CRATE.h, at[2]]); } for (const x of [-9, 9]) b.box(`skid${x}`, [x - 1.6, 0, -19], [x + 1.6, 1, 17], iron); }

// ------------------------------------------------------------------ small things
function pallet(b) { // y = 0 is the top of the rails
  b.box('pallet#1', [-13, 4, -13], [13, 7, 13], metal('gm', 3, plated(7))); b.box('pallet#2', [-13.6, 4.6, -8], [13.6, 6.4, 8], metal('or', 3.2, rivets(4)));
  for (const [i, [x, z]] of [[-8, -10], [8, -10], [-8, 10], [8, 10]].entries()) b.group(`wheel${i}`, [x, 2.8, z], () => { b.prism(`wheel${i}`, [x, 2.8, z], 2.75, 2.2, 'z', metal('st', 3.6), 8); });
  for (const [i, x] of [-8, 8].entries()) b.box(`axle${i}`, [x - 1, 1.8, -8.9], [x + 1, 4, 8.9], iron);
}
// a table of a lift: a slab with its piece of track, carried by a screw jack
function table(b) {
  b.box('table#1', [-14.5, -4, -14.5], [14.5, 0, 14.5], metal('gm', 2.8, plated(7)));
  for (const z of [-10, 10]) b.box(`track${z}`, [-14.5, 0, z - 1.2], [14.5, 2, z + 1.2], bright);
  b.box('jack', [-3, -40, -3], [3, -4, 3], paint((x, y) => `st:${y % 3 === 0 ? 5 : y % 3 === 1 ? 3.4 : 2}`));
}
// the shaft of a feeder: a lift in an iron frame, `x` and `z` are the half sizes of what comes up
function feeder(b, x, z, h) {
  for (const u of [-1, 1]) for (const v of [-1, 1]) b.box(`post${u}${v}`, [u * (x + 2.7) - 1.6, 0, v * (z + 3.1) - 1.6], [u * (x + 2.7) + 1.6, h, v * (z + 3.1) + 1.6], frame);
  for (const s of [-1, 1]) for (const [n, lo, hi, m] of [['rail', h - 3, h - 0.4, orange], ['low', 0, 2.4, frame]]) { b.box(`${n}_x${s}`, [-x - 1.1, lo, s * (z + 3.1) - 1.2], [x + 1.1, hi, s * (z + 3.1) + 1.2], m); b.box(`${n}_z${s}`, [s * (x + 2.7) - 1.2, lo, -z - 1.5], [s * (x + 2.7) + 1.2, hi, z + 1.5], m); }
}
// the iron, and next to it the charcoal the recipe also takes
function feed_iron(b) {
  feeder(b, 3.9, 3.5, 12); const coal = paint((x, y, c) => { const h = hsh(x >> 1, y >> 1, c.seed); return `dk:${(c.face === 'up' ? 3.4 : 2.2) + (h < 0.3 ? -1 : h > 0.8 ? 1.2 : 0)}`; });
  [[-9, 17, 9, 6], [0.5, 16.5, 8, 7.5], [-4, 24.5, 9, 7], [5.5, 25, 7, 5], [-3, 20.5, 8, 11]].forEach(([x, z, s, h], i) => b.box(`coal#${i}`, [x, 1 + i * 0.03, z], [x + s, h, z + s * 0.85], coal));
  b.box('bin#1', [-11, 0, 14], [14.5, 1, 34.5], iron); for (const [n, f, t] of [[2, [-12.5, 0, 12.4], [16, 4.4, 14]], [3, [-12.5, 0, 34.5], [16, 4.4, 36.1]], [4, [-12.5, 0, 14], [-11, 4.4, 34.5]], [5, [14.5, 0, 14], [16, 4.4, 34.5]]]) b.box(`bin#${n}`, f, t, frame);
}
const feed_lid = (b) => feeder(b, CRATE.x + 0.9, CRATE.z + 0.6, 8);

// ------------------------------------------------------------------ the deck: slabs, holes of the lifts, tracks
// By day the platform is laid in pale stone instead of gunmetal: the same slabs, a ramp from joint to lit edge
const PALE = ['#7d674c', '#a58c6c', '#c4ab88', '#d6c1a0', '#e6d6b9', '#f3e8d2'].map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)));
const pale = (v) => { const k = Math.max(0, Math.min(PALE.length - 1, v)), lo = Math.floor(k), hi = Math.min(PALE.length - 1, lo + 1); return `#${PALE[lo].map((c, i) => Math.round(c + (PALE[hi][i] - c) * (k - lo)).toString(16).padStart(2, '0')).join('')}`; };
function deck(b, day) {
  const G = (v) => (day ? pale(v) : `gm:${v}`);
  const { x0, x1, z0, h, step } = DECK, holes = DECK.holes.map(([x, z, q, r]) => [x - q, z - r, x + q, z + r]);
  const top = paint((x, y, c) => {
    if (c.face !== 'up') { if (c.face === 'down') return G(1); const row = y; if (row < 3) return `or:${row === 0 ? 4 : row === 1 ? 3 : 1.8}`; const k = (x + (Math.floor((y - 3) / 6) % 2) * 8) % 16, r = (y - 3) % 6; return r === 5 || k === 15 ? G(0.8) : G(2.1 + (r === 0 ? 0.6 : 0) + (hsh(x >> 1, y >> 1, 3) > 0.8 ? 0.4 : 0)); }
    const X = Math.floor(c.fx + x) + 1600, Z = Math.floor(c.fz + y) + 1600, u = X % 16, v = Z % 16, tone = hsh(X >> 4, Z >> 4, 9), g = hsh(X >> 1, Z >> 1, 4);
    if (u === 0 || v === 0) return G(1.6); if (u === 1 || v === 1) return G(3.7 + tone * 0.3); if (u === 15 || v === 15) return G(2.5 + tone * 0.3); if ((u === 3 || u === 13) && (v === 3 || v === 13)) return G(4.4);
    return G(2.9 + tone * 0.5 + (g < 0.1 ? -0.3 : g > 0.93 ? 0.3 : 0));
  });
  // rectangles round the holes
  const xs = [...new Set([x0, x1, step[0], ...holes.flatMap((q) => [q[0], q[2]])])].sort((p, q) => p - q); let n = 0;
  for (let i = 0; i + 1 < xs.length; i++) {
    const a = xs[i], z = xs[i + 1], z1 = z <= step[0] ? step[1] : DECK.z1, cut = holes.filter((q) => q[0] < z && q[2] > a).sort((p, q) => p[1] - q[1]); let from = z0;
    for (const [lo, hi] of [...cut.map((q) => [q[1], q[3]]), [z1, z1]]) { if (lo - from > 0.01) { const f = [a, -h, from], el = { paint: (c) => top.paint(Object.assign(Object.create(c), { fx: f[0], fz: f[2] })) }; b.box(`deck#${++n}`, f, [z, 0, lo], el, { hide: [...(a > x0 && a !== step[0] && !holes.some((q) => q[2] === a) ? ['west'] : []), ...(z < x1 && !holes.some((q) => q[0] === z) ? ['east'] : [])] }); } from = hi; }
  }
  holes.forEach((q, i) => b.box(`pit${i}`, [q[0], -h, q[1]], [q[2], -h + 0.5, q[3]], dark));
  const zr = PLACE.s1[1]; for (const [a, z] of [[PLACE.s1[0] + 16, PLACE.s3[0] - 16]]) for (const s of [-10, 10]) { b.box(`rail${s}`, [a, 0, zr + s - 1.2], [z, 2, zr + s + 1.2], bright); for (let x = a + 6; x < z - 4; x += 13) b.box(`tie${s}${x}`, [x, 0, zr + s - 3], [x + 3, 1, zr + s + 3], iron); }
}

const id = process.argv[2];
const MODELS = {
  arm_jaw: (b) => arm(b, LIGHT, 'jaw'), arm_magnet: (b) => arm(b, LIGHT, 'magnet'), arm_driver: (b) => arm(b, LIGHT, 'driver'), arm_beam: (b) => arm(b, HEAVY, 'beam', { wide: 1.6, skin: metal('st', 3.1, plated(9)), sleeve: metal('gm', 3.4, plated(9)) }),
  iron: iron2, pallet, table, crate, lid, store, feed_iron, feed_lid, deck, deck_day: (b) => deck(b, true),
};
fs.mkdirSync(OUT, { recursive: true });
for (const [name, make] of Object.entries(MODELS)) {
  if (id && id !== name) continue;
  const b = new Model(`line_${name}`, { kind: 'scenery', status: 'concept', texelsPerBlock: 16, title: `Assembly line: ${name}` }); make(b);
  const { bbmodel, atlas } = b.build(); fs.writeFileSync(path.join(OUT, `${name}.bbmodel`), JSON.stringify(bbmodel) + '\n'); console.log(name, bbmodel.elements.length, atlas.join('x'));
}
