#!/usr/bin/env node
// Builds the models the assembly line adds to our machines into scenes/assembly-line/: the arms, the hull former, the lifts,
// the pallet, the rocket in two halves, the raw block and the deck. Metal and enamel are the kit's (docs/KIT.md).
//   node tools/scenes/assembly-line/parts.mjs
import fs from 'node:fs';
import path from 'node:path';
import { Model } from '../../da/kit.mjs';
import { dark, metal, plated, rivets } from '../../pix/kit.mjs';
import { rgb } from '../../../concepts/hand-blocks/kit.mjs';
import { hsh } from '../../pix/pix.mjs';
import { HEAVY, LIGHT, TOOL } from './arm.js';
import { DECK, PLACE } from './layout.js';

const OUT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../scenes/assembly-line');
const seam = (step) => (s) => { for (let x = step; x < s.w - 1; x += step) for (let y = 0; y < s.h; y++) s.sh(x, y, -1.4).sh(x + 1, y, 0.5); rivets(5)(s); };
const paint = (fn) => ({ paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const v = fn(x, y, c); if (v) c.put(x, y, v.startsWith('#') ? [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)) : rgb(v)); } } });
const steel = metal('st', 4, rivets(5)), bright = metal('st', 5), iron = metal('gm', 2.6, rivets(5)), frame = metal('gm', 3, plated(8)), orange = metal('or', 3.4, plated(9)), brass = metal('br', 3.5, rivets(4)), copper = metal('cu', 3.4, rivets(5));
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
    b.box('tool#3', [x - 2.2, y - T + 2.6, -2.2], [x + 2.2, y - 8, 2.2], paint((u, v) => (v % 2 ? 'cu:4.6' : 'cu:2.6'))); b.box('tool#4', [x - 2.6, y - T, -2.6], [x + 2.6, y - T + 2.6, 2.6], metal('gm', 3, rivets(3)));
  },
  // a welding torch: grip, neck, copper nozzle and its wire
  torch(b, [x, y], T) {
    b.box('tool#1', [x - 1.8, y - 6, -1.9], [x + 1.8, y + 1.6, 1.9], steel); b.box('tool#2', [x - 2.6, y - 12, -2.6], [x + 2.6, y - 6, 2.6], metal('bl', 3, rivets(4)));
    b.box('tool#3', [x - 1.4, y - 16, -1.4], [x + 1.4, y - 12, 1.4], metal('cu', 4)); b.box('tool#4', [x - 0.8, y - T + 1, -0.8], [x + 0.8, y - 16, 0.8], bright); b.box('tool#5', [x - 4.2, y - 11, -1], [x - 2.6, y - 7, 1], brass);
  },
  // a nut runner: an air motor and a socket that turns
  driver(b, [x, y], T) {
    b.box('tool#1', [x - 1.8, y - 5, -1.9], [x + 1.8, y + 1.6, 1.9], steel); b.box('tool#2', [x - 2.9, y - 12, -2.9], [x + 2.9, y - 5, 2.9], metal('or', 3.4, plated(5))); b.box('tool#3', [x - 2.2, y - 13.4, -2.2], [x + 2.2, y - 12, 2.2], brass);
    b.group('bit', [x, y - 15, 0], () => { b.box('bit#1', [x - 1.2, y - 16, -1.2], [x + 1.2, y - 13.4, 1.2], bright); b.box('bit#2', [x - 1.9, y - T, -1.9], [x + 1.9, y - 16, 1.9], paint((u, v) => (u % 2 ? 'st:5.5' : 'st:2.5'))); });
  },
  // the yoke of the big arm: two long shoes that hold the hull by its collar
  yoke(b, [x, y], T) {
    b.box('tool#1', [x - 2, y - 4, -1.9], [x + 2, y + 1.6, 1.9], steel); b.box('tool#2', [x - 3.5, y - 7.5, -17], [x + 3.5, y - 4, 17], metal('or', 3.4, plated(8))); b.box('tool#3', [x - 2.5, y - 4, -9], [x + 2.5, y - 2.4, 9], iron);
    for (const [n, s] of [['jaw_l', -1], ['jaw_r', 1]]) b.group(n, [x, y - 8, s * 14], () => { b.box(`${n}#1`, [x - 3, y - 10, s * 12.4], [x + 3, y - 7.5, s * 17], metal('gm', 3.2, rivets(3))); b.box(`${n}#2`, [x - 2.4, y - T + 3, s * 14], [x + 2.4, y - 10, s * 16.6], metal('or', 3.4, plated(8))); b.box(`${n}#3`, [x - 4, y - T - 3, s * 11.2], [x + 4, y - T + 3, s * 14.4], metal('gm', 2, rivets(3))); });
  },
};

// ------------------------------------------------------------------ the rocket: hull 11 px from axis to flat, eight sides
const R = 11, HULL = { sides: 8 };
const hull = (o = {}) => paint((x, y, c) => {
  const wy = Math.round(c.y1 - y) - 1, h = hsh(x >> 1, wy >> 1, c.seed); if (c.face === 'up' || c.face === 'down') return `st:${2.5 + (h > 0.7 ? 0.5 : 0)}`;
  const edge = x === 0 ? 0.9 : x === c.w - 1 ? -1 : 0, row = ((wy % 12) + 12) % 12, mark = o.mark?.(x, wy, c); if (mark) return mark;
  if (row === 0) return 'white:0.8'; if (row === 11) return 'white:4'; if (row === 2 && x % 3 === 1) return 'white:1.2';
  return `white:${2.9 + edge * 0.6 + (h < 0.12 ? -0.5 : h > 0.92 ? 0.4 : 0)}`;
});
const band = (ramp, k = 3.2) => paint((x, y, c) => `${ramp}:${k + (y === 0 ? 1.2 : y === c.h - 1 ? -1.2 : 0) + (x === 0 ? 0.6 : x === c.w - 1 ? -0.8 : 0) + (x % 4 === 2 && y === (c.h >> 1) ? 1.6 : 0)}`);
const slab = (b, name, y0, y1, r, mat, o = {}) => b.prism(name, [0, (y0 + y1) / 2, 0], r, y1 - y0, 'y', mat, 8, o);
export const ROCKET = { lower: 34, upper: 29, collar: 9 };
function lower(b) { // engine, skirt, fins and tank; y = 0 is where it stands on its pallet
  b.group('rocket', [0, 0, 0], () => {
    slab(b, 'bell', 0, 4, 5.6, metal('st', 2.4, rivets(3))); slab(b, 'throat', 4, 7, 3.6, copper); slab(b, 'skirt', 7, 12, R + 0.8, band('or'));
    slab(b, 'tank', 12, 30, R, hull({ mark: (x, wy, c) => (wy >= 15 && wy <= 25 && x > 2 && x < c.w - 3 && c.name === 'tank#1' && c.face === 'south' ? null : null) })); slab(b, 'joint', 30, 34, R + 0.5, metal('st', 3.4, rivets(3)));
    for (const [i, a] of [45, 135, 225, 315].entries()) {
      const o = { origin: [0, 0, 0], rotation: [0, a, 0] };
      b.box(`fin${i}#1`, [R - 0.5, 3, -1.4], [R + 7.6, 11, 1.4], metal('or', 3.4, rivets(4)), o); b.box(`fin${i}#2`, [R - 0.5, 11, -1.38], [R + 5, 16, 1.38], metal('or', 3.4), o); b.box(`fin${i}#4`, [R - 0.5, 16, -1.36], [R + 2.4, 21, 1.36], metal('or', 3.4), o); b.box(`fin${i}#3`, [R + 3.4, 0, -1.8], [R + 7.9, 3, 1.8], metal('gm', 2.6), o);
    }
  });
}
function upper(b) { // collar with bolts, cabin with a porthole on each side, nose; y = 0 is the seam
  b.group('hull', [0, 0, 0], () => {
    slab(b, 'collar', 0, 4, R + 0.5, metal('st', 3.4, rivets(3))); slab(b, 'body', 4, 12.6, R, hull());
    slab(b, 'stripe', 12.6, 15, R + 0.6, band('or')); slab(b, 'nose1', 15, 18.6, R - 1.4, hull()); slab(b, 'nose2', 18.6, 22, R - 3.6, hull()); slab(b, 'nose3', 22, 25, R - 5.9, band('or', 3.6)); slab(b, 'nose4', 25, 27.6, R - 8.2, band('or', 3.9)); b.box('tip', [-0.9, 27.6, -0.9], [0.9, 30, 0.9], bright);
    for (const [i, a] of [0, 90, 180, 270].entries()) { const o = { origin: [0, 0, 0], rotation: [0, a, 0] }; b.box(`port${i}#1`, [-3.4, 5.2, R], [3.4, 11.8, R + 0.9], brass, o); b.box(`port${i}#2`, [-2.2, 6.4, R + 0.9], [2.2, 10.6, R + 1.2], paint((x, y) => (x + y < 3 ? 'bl:5.6' : x + y > 5 ? 'bl:2.2' : 'bl:3.6')), o); }
  });
}

// ------------------------------------------------------------------ small things
const rock = paint((x, y, c) => { const k = c.face === 'up' ? 0.6 : 0, h = hsh(x >> 1, y >> 1, c.seed), g = hsh((x + 1) >> 1, y >> 1, c.seed + 5); return g > 0.76 ? `cu:${4.4 + k + (h > 0.5 ? 0.8 : 0)}` : `st:${2.7 + k + (h < 0.3 ? -0.8 : h > 0.8 ? 0.7 : 0)}`; });
const ore = (b) => b.group('ore', [0, 0, 0], () => b.box('ore', [-3.9, 0, -3.5], [3.9, 7, 3.5], rock));
function pallet(b) { // y = 0 is the top of the rails
  b.box('pallet#1', [-13, 4, -13], [13, 7, 13], metal('gm', 3, plated(7))); b.box('pallet#2', [-13.6, 4.6, -8], [13.6, 6.4, 8], metal('or', 3.2, rivets(4)));
  for (const [i, [x, z]] of [[-8, -10], [8, -10], [-8, 10], [8, 10]].entries()) b.group(`wheel${i}`, [x, 2.8, z], () => { b.prism(`wheel${i}`, [x, 2.8, z], 2.75, 2.2, 'z', metal('st', 3.6), 8); });
  for (const [i, x] of [-8, 8].entries()) b.box(`axle${i}`, [x - 1, 1.8, -8.9], [x + 1, 4, 8.9], iron);
  for (const s of [-1, 1]) b.box(`cradle${s}`, [s * 7, 7, -3.5], [s * 9.5, 9.6, 3.5], metal('st', 3, rivets(3)));
}
// a table of a lift: a slab with its piece of track, carried by a screw jack
function table(b) {
  b.box('table#1', [-14.5, -4, -14.5], [14.5, 0, 14.5], metal('gm', 2.8, plated(7)));
  for (const z of [-10, 10]) b.box(`track${z}`, [-14.5, 0, z - 1.2], [14.5, 2, z + 1.2], bright);
  b.box('jack', [-3, -40, -3], [3, -4, 3], paint((x, y) => `st:${y % 3 === 0 ? 5 : y % 3 === 1 ? 3.4 : 2}`));
}
// the hull former: the plate goes in between two rolls, the hull comes up out of the drum
function former(b) {
  for (const s of [-1, 1]) { b.box(`side${s}`, [s * 15, 0, -18], [s * 19, 14, 18], frame); b.box(`cap${s}`, [s * 14.6, 14, -18.4], [s * 19.4, 16, 18.4], orange); b.box(`wall${s}`, [-15, 0, s * 15], [15, s < 0 ? 8.6 : 12, s * 18], s < 0 ? frame : metal('gm', 3.3, plated(9))); }
  b.box('bridge', [-14.6, 13.6, -18.2], [14.6, 15.95, -15], orange);
  const roller = paint((x, y) => `st:${(x >> 1) % 4 === 0 ? 5.4 : 3.6}`);
  b.group('roll', [0, 13.2, -21.6], () => b.prism('roll', [0, 13.2, -21.6], 2.4, 24, 'x', roller, 8)); b.group('roll2', [0, 6.7, -21.6], () => b.prism('roll2', [0, 6.7, -21.6], 2.4, 24, 'x', roller, 8));
  b.box('tray#1', [-7, 7.4, -36], [7, 9.1, -24.6], steel); for (const s of [-1, 1]) b.box(`tray#${s > 0 ? 3 : 2}`, [s * 4.4, 0, -34], [s * 7, 7.4, -31], iron);
  b.group('push', [0, 9.2, -35], () => b.box('push', [-4, 9.2, -36], [4, 11.4, -34.4], brass));
  for (const s of [-1, 1]) { b.box(`cheek${s}`, [s * 12.4, 0, -24.6], [s * 15, 17, -18.4], iron); b.box(`shaft${s}`, [s * 15, 11, -23.2], [s * 16.6, 15.4, -20], brass); }
  b.box('dial', [19, 5, -4], [20.4, 12, 4], metal('iv', 4, (s) => { for (let i = 0; i < 4; i++) s.px(1 + i, 5 - i, 'rd:3'); }));
}
// what lifts the hull out of the drum
function plunger(b) { b.prism('plate', [0, -1, 0], 9, 2, 'y', metal('st', 3, rivets(4)), 8); b.box('jack', [-3, -40, -3], [3, -2, 3], paint((x, y) => `st:${y % 3 === 0 ? 5 : y % 3 === 1 ? 3.4 : 2}`)); }
// the shaft of the raw blocks: a lift in an iron frame
function magazine(b) {
  // the heap waiting in its crate tells what the line eats
  const heap = [[-9, 17, 9, 6], [0.5, 16.5, 8, 7.5], [-4, 24.5, 9, 7], [5.5, 25, 7, 5], [-3, 20.5, 8, 11]]; heap.forEach(([x, z, s, h], i) => b.box(`heap#${i}`, [x, 1 + i * 0.03, z], [x + s, h, z + s * 0.85], rock));
  b.box('crate#1', [-11, 0, 14], [14.5, 1, 34.5], iron); for (const [n, f, t] of [[2, [-12.5, 0, 12.4], [16, 4.4, 14]], [3, [-12.5, 0, 34.5], [16, 4.4, 36.1]], [4, [-12.5, 0, 14], [-11, 4.4, 34.5]], [5, [14.5, 0, 14], [16, 4.4, 34.5]]]) b.box(`crate#${n}`, f, t, frame);
  for (const [x, z] of [[-6.6, -6.6], [6.6, -6.6], [-6.6, 6.6], [6.6, 6.6]]) b.box(`post${x}${z}`, [x - 1.6, 0, z - 1.6], [x + 1.6, 12, z + 1.6], frame);
  for (const s of [-1, 1]) { b.box(`rail_x${s}`, [-5, 9, s * 6.6 - 1.2], [5, 11.6, s * 6.6 + 1.2], orange); b.box(`rail_z${s}`, [s * 6.6 - 1.2, 9, -5], [s * 6.6 + 1.2, 11.6, 5], orange); b.box(`low_x${s}`, [-5, 0, s * 6.6 - 1.2], [5, 2.4, s * 6.6 + 1.2], frame); b.box(`low_z${s}`, [s * 6.6 - 1.2, 0, -5], [s * 6.6 + 1.2, 2.4, 5], frame); }
}
// the launch pad's blast shields and lamp posts
function pad(b) {
  for (const s of [-1, 1]) { b.box(`shield${s}#1`, [-14, 0, s * 19], [14, 7, s * 22], brickish); b.box(`shield${s}#2`, [-14.4, 7, s * 18.6], [14.4, 9, s * 22.4], orange); }
  b.box('mast#1', [18, 0, -3], [23, 3, 3], frame); b.box('mast#2', [19, 3, -2], [22, 44, 2], metal('gm', 3, seam(6))); for (const y of [12, 24, 36]) b.box(`mast#${y}`, [18.4, y, -2.6], [22.6, y + 3, 2.6], orange); b.box('mast#9', [18.6, 44, -2.4], [22.4, 47, 2.4], metal('rd', 3.4));
}
const brickish = metal('gm', 2.6, plated(7));

// ------------------------------------------------------------------ the deck: slabs, holes of the lifts, tracks
function deck(b) {
  const { x0, x1, z0, h, step } = DECK, holes = DECK.holes.map(([x, z, q]) => [x - q, z - q, x + q, z + q]);
  const top = paint((x, y, c) => {
    if (c.face !== 'up') { if (c.face === 'down') return 'gm:1'; const row = y; if (row < 3) return `or:${row === 0 ? 4 : row === 1 ? 3 : 1.8}`; const k = (x + (Math.floor((y - 3) / 6) % 2) * 8) % 16, r = (y - 3) % 6; return r === 5 || k === 15 ? 'gm:0.8' : `gm:${2.1 + (r === 0 ? 0.6 : 0) + (hsh(x >> 1, y >> 1, 3) > 0.8 ? 0.4 : 0)}`; }
    const X = Math.floor(c.fx + x) + 1600, Z = Math.floor(c.fz + y) + 1600, u = X % 16, v = Z % 16, tone = hsh(X >> 4, Z >> 4, 9), g = hsh(X >> 1, Z >> 1, 4);
    if (u === 0 || v === 0) return 'gm:1.6'; if (u === 1 || v === 1) return `gm:${3.7 + tone * 0.3}`; if (u === 15 || v === 15) return `gm:${2.5 + tone * 0.3}`; if ((u === 3 || u === 13) && (v === 3 || v === 13)) return 'gm:4.4';
    return `gm:${2.9 + tone * 0.5 + (g < 0.1 ? -0.3 : g > 0.93 ? 0.3 : 0)}`;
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
  arm_jaw: (b) => arm(b, LIGHT, 'jaw'), arm_magnet: (b) => arm(b, LIGHT, 'magnet'), arm_torch: (b) => arm(b, LIGHT, 'torch'), arm_driver: (b) => arm(b, LIGHT, 'driver'), arm_yoke: (b) => arm(b, HEAVY, 'yoke', { wide: 1.6, skin: metal('st', 3.1, plated(9)), sleeve: metal('gm', 3.4, plated(9)) }),
  lower, upper, ore, pallet, table, plunger, former, magazine, pad, deck,
};
fs.mkdirSync(OUT, { recursive: true });
for (const [name, make] of Object.entries(MODELS)) {
  if (id && id !== name) continue;
  const b = new Model(`line_${name}`, { kind: 'scenery', status: 'concept', texelsPerBlock: 16, title: `Assembly line: ${name}` }); make(b);
  const { bbmodel, atlas } = b.build(); fs.writeFileSync(path.join(OUT, `${name}.bbmodel`), JSON.stringify(bbmodel) + '\n'); console.log(name, bbmodel.elements.length, atlas.join('x'));
}

// each arm carries its own motion of the line as a `working` clip, so the file can be opened and played on its own
if (!id) {
  const { create, T } = await import('./scene.js'), load = async (n) => ({ ...JSON.parse(fs.readFileSync(path.join(OUT, `${n}.bbmodel`), 'utf8')), textures: [] }), L = await create(load), D = 180 / Math.PI, FPS = 20, r3 = (v) => Math.round(v * 1000) / 1000;
  const tracks = {}; for (let f = 0; f <= T * FPS; f++) { L.pose(f / FPS); for (const k of Object.keys(L.C)) for (const [bone, g] of L.M[k].bones) { const q = g.rotation, r = g.userData.rest, t = (tracks[k] ||= {}); (t[bone] ||= { rotation: [], position: [] }); t[bone].rotation.push([f / FPS, [q.x, q.y, q.z].map((v) => r3(v * D))]); t[bone].position.push([f / FPS, [g.position.x - r.p.x, g.position.y - r.p.y, g.position.z - r.p.z].map((v) => r3(v * 16))]); } }
  for (const [k, t] of Object.entries(tracks)) { const file = path.join(OUT, `${L.C[k].model}.bbmodel`), j = JSON.parse(fs.readFileSync(file, 'utf8')), b = new Model(`line_${k}`, {}); for (const [bone, c] of Object.entries(t)) for (const ch of ['rotation', 'position']) if (c[ch].every(([, v]) => v.every((x, i) => Math.abs(x - c[ch][0][1][i]) < 1e-3))) delete c[ch]; for (const bone of Object.keys(t)) if (!Object.keys(t[bone]).length) delete t[bone]; b.anim('working', T, t); j.animations = b.anims; fs.writeFileSync(file, JSON.stringify(j) + '\n'); }
}
