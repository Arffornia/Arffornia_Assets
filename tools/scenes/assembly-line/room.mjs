#!/usr/bin/env node
// Builds the rooms the assembly line can stand in: scenes/assembly-line/room_<name>.bbmodel, 16 texels a block. Nothing here moves.
// Bricks follow the kit's rule (one fired colour in five shades, lit edge, body, shaded foot, mortar in its shadow).
// By day the same room is limewashed and paved in pale stone: the light theme writes dark text over it.
//   node tools/scenes/assembly-line/room.mjs [name]
import fs from 'node:fs';
import path from 'node:path';
import { Model } from '../../da/kit.mjs';
import { rgb } from '../../../concepts/hand-blocks/kit.mjs';
import { metal, plated, rivets } from '../../pix/kit.mjs';
import { facePoint } from '../../pix/blockpart.mjs';
import { hsh } from '../../pix/pix.mjs';
import { DECK } from './layout.js';
import { ROOM } from './rooms.js';

const OUT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../scenes/assembly-line');
const { x: WX, z: WZ, floor: FY, x1: X1, z1: Z1 } = ROOM, FL = Math.floor, mod = (v, m) => ((v % m) + m) % m;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
// a painter that knows where each texel is in the room, so a pattern runs on from cube to cube
const world = (fn) => (from, to) => ({ paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const p = facePoint[c.face]((x + 0.5) / c.w, (y + 0.5) / c.h, from, to), v = fn(p, c.face); c.put(x, y, typeof v === 'string' ? (v[0] === '#' ? hex(v) : rgb(v)) : v); } } });
const put = (b, name, from, to, mat, o) => b.box(name, from, to, typeof mat === 'function' ? mat(from, to) : mat, o);
const along = (p, face) => (face === 'east' || face === 'west' ? p[2] : p[0]);

// ------------------------------------------------------------------ surfaces
const SHADES = [[0.52, 0.48, 0.55], [0.76, 0.72, 0.77], [1, 1, 1], [1.17, 1.17, 1.1], [1.33, 1.33, 1.18]], tint = (c, k) => c.map((v, i) => v * SHADES[Math.max(0, Math.min(4, k))][i]);
const TONES = [[30, '#b25c36'], [24, '#a04e2f'], [18, '#c26c42'], [12, '#8a4027'], [9, '#cd8259'], [7, '#6b3f33']], ARCH = [[34, '#ab774f'], [30, '#9b6844'], [20, '#b78660'], [16, '#87583a']];
const pick = (list, r) => { let q = r * list.reduce((s, [n]) => s + n, 0); for (const [n, c] of list) { if (q < n) return hex(c); q -= n; } return hex(list[0][1]); };
// `calm` pulls the bricks of a wide wall towards one colour: it has to stay behind the machines
function brickAt(u, y, { tones = TONES, mortar = '#6b4736', calm = 0.5, mean = '#93492e', soot = 0, pitch = 8, course = 4 }, seed = 0) {
  const X = FL(u) + 4080, Y = FL(y) + 4080, row = FL(Y / course), j = Y % course, i = X + (row & 1) * (pitch / 2), id = FL(i / pitch), k = i % pitch;
  if (!j) return tint(hex(mortar), 0); if (k === pitch - 1) return tint(hex(mortar), 1);
  const r = (n) => hsh(id, row, seed + n); let s = j === 1 ? 1 : j === course - 1 ? 3 : 2; if (k === pitch - 2 && s > 1) s--; if (s === 3 && r(1) < 0.4 && k < 2 + r(2) * 3) s = 4; if (r(5) < soot) s--;
  return tint(mixc(pick(tones, r(3)), hex(mean), calm), s);
}
const LIME = { tones: [[40, '#cbbcae'], [30, '#c2b1a2'], [20, '#d6c9bb'], [10, '#b8a08e']], mortar: '#b5a294', mean: '#cabbad', calm: 0.45 };
const sill = (y) => Math.max(0, 1 - (y - FY) / 40) * 0.5; // boots and carts blacken the foot of a wall
const brick = (o = {}) => world((p, f) => (f === 'up' ? brickAt(p[0], p[2], { ...o }, 5) : brickAt(along(p, f), p[1], { ...o, soot: sill(p[1]) }, f === 'east' || f === 'west' ? 9 : 2)));
// big dressed stones, `w` x `h` px
const blocks = (cols, w, h) => world((p, f) => {
  const u = FL(f === 'up' ? p[0] : along(p, f)) + 4000, y = FL(f === 'up' ? p[2] : p[1]) + 4000, row = FL(y / h), j = mod(y, h), i = u + (row & 1) * (w >> 1), id = FL(i / w), k = mod(i, w), c = mixc(hex(cols[1]), hex(cols[2]), hsh(id, row, 4));
  if (!j || k === w - 1) return hex(cols[0]); if (j === h - 1 || !k) return tint(c, 3); if (j === 1 || k === w - 2) return tint(c, 1); return hsh(u >> 1, y >> 1, 6) > 0.88 ? tint(c, 1).map((v, q) => (v + c[q] * 2) / 3) : c;
});
// floor slabs of `s` px. Wheels and boots polish the way round the deck, and oil drips where the machines stand
const slabs = (cols, s, o = {}) => world((p) => {
  const X = FL(p[0]) + 4000, Z = FL(p[2]) + 4000, a = FL(X / s), q = FL(Z / s), u = mod(X, s), v = mod(Z, s), c0 = mixc(hex(cols[1]), hex(cols[2]), hsh(a, q, 3)), way = Math.max(0, 1 - Math.abs(deckGap(p[0], p[2]) - 26) / 16), g = hsh(X >> 1, Z >> 1, 8);
  let c = mixc(c0, hex(cols[3] || cols[2]), way * 0.55); if (o.sun && sunny(o.sun, p)) c = mixc(c, [255, 246, 222], 0.5); if (!u || !v) return mixc(hex(cols[0]), c, 0.25); if (u === 1 || v === 1) return tint(c, 3); if (u === s - 1 || v === s - 1) return tint(c, 1);
  if (o.rivet && (u === 3 || u === s - 4) && (v === 3 || v === s - 4)) return tint(c, 4); if (o.grain && hsh(X >> 2, Z >> 1, 5) < o.grain) c = tint(c, 1).map((n, i) => (n + c[i]) / 2);
  return g < 0.06 ? c.map((n) => n * 0.93) : g > 0.95 ? c.map((n) => n * 1.06) : c;
});
// the sun through the windows of the side wall, with the shadow of their bars
const sunny = (wins, [x, , z]) => { const y = (x - WX) / 0.42, u = z + y * 0.2; return wins.some((h) => u > h[0] && u < h[1] && y > h[2] - FY && y < headOf(h, u) - FY && mod(u - h[0], 10) > 1.6 && mod(y + FY - h[2], 10) > 1.6); };
function deckGap(x, z) { const one = (a, b, c, d) => Math.hypot(Math.max(a - x, 0, x - b), Math.max(c - z, 0, z - d)); return Math.min(one(DECK.x0, DECK.step[0], DECK.z0, DECK.step[1]), one(DECK.step[0], DECK.x1, DECK.z0, DECK.z1)); }
const flat = (c) => world(() => c), frame = metal('gm', 3, plated(10)), bare = metal('st', 3, rivets(6)), copper = metal('cu', 2.7, rivets(8)), dull = metal('cu', 1.9, rivets(8)), enamel = metal('bl', 2.4, plated(8)), brass = metal('br', 3.5, rivets(4));
const WOOD = ['#4a2f1c', '#62402a', '#7d5434', '#966a42', '#ad8053'], staves = world((p, f) => { if (f === 'up') return WOOD[FL(p[0]) % 4 === 0 ? 0 : 3]; const u = mod(FL(along(p, f)), 4), h = mod(FL(p[1] - FY), 14); return h === 2 || h === 11 ? 'gm:3.4' : h === 3 || h === 12 ? 'gm:2.2' : WOOD[u === 3 ? 1 : 2 + (FL(along(p, f)) >> 2) % 2]; });

// ------------------------------------------------------------------ parts
// a wall along x (or z) with holes: [from, to, foot, top, round?], cut into columns of 4 px so that a round head steps like pixels
function wall(b, name, axis, a0, a1, y0, y1, mat, holes = [], thick = 16) {
  const box = (n, u, v, lo, hi) => { if (hi - lo < 0.1) return; const N = axis === 'x', f = N ? [u, lo, WZ - thick] : [WX - thick, lo, u], t = N ? [v, hi, WZ] : [WX, hi, v]; put(b, `${name}${n}`, f, t, mat, { hide: N ? ['north', 'down'] : ['west', 'down'] }); };
  const cuts = new Set([a0, a1]); for (const h of holes) for (let u = h[0]; u <= h[1]; u += h[4] ? 4 : h[1] - h[0]) cuts.add(u); const list = [...cuts].sort((p, q) => p - q);
  list.slice(1).forEach((v, i) => { const u = list[i], m = (u + v) / 2, h = holes.find((q) => m > q[0] && m < q[1]); if (!h) return box(`_${i}`, u, v, y0, y1); box(`_${i}a`, u, v, y0, h[2]); box(`_${i}b`, u, v, headOf(h, m), y1); });
}
function headOf(h, m) { if (!h[4]) return h[3]; const r = (h[1] - h[0]) / 2, d = m - (h[0] + h[1]) / 2; return h[3] - r + Math.round(Math.sqrt(Math.max(0, r * r - d * d)) / 4) * 4; }
// ring of standing bricks round a round-headed hole of the back wall
function ring(b, name, h) { for (let u = h[0]; u < h[1]; u += 4) { const y = headOf(h, u + 2); put(b, `${name}_${u}`, [u, y - 2, WZ - 3], [u + 4, y + 6, WZ + 1.5], world((p, f) => tint(pick(ARCH, hsh(u, 1, 7)), f === 'down' ? 0 : f === 'up' ? 4 : mod(FL(p[0]), 4) === 3 ? 0 : 2)), { hide: ['north'] }); } for (const [s, u] of [[-1, h[0]], [1, h[1]]]) put(b, `${name}_j${s}`, [u - (s < 0 ? 6 : 0), h[2], WZ - 3], [u + (s < 0 ? 0 : 6), headOf(h, u - s * 2) + 4, WZ + 1.5], blocks(['#4a3226', '#87583a', '#ab774f'], 8, 8), { hide: ['north'] }); }
// a tall factory window: iron bars before panes. The panes are lit by the sky, so stage.js draws them plain
function panes(b, name, axis, u0, u1, y0, y1) {
  const N = axis === 'x', at = (u, v, lo, hi, d0, d1) => (N ? [[u, lo, WZ + d0], [v, hi, WZ + d1]] : [[WX + d0, lo, u], [WX + d1, hi, v]]);
  put(b, `pane_${name}`, ...at(u0, u1, y0, y1, -9, -8), world((p) => { const u = FL((along(p, N ? 'south' : 'east') - u0) / 10), v = FL((p[1] - y0) / 10), h = hsh(u, v, 11); return h > 0.86 ? '#d9e2ea' : h < 0.2 ? '#aebccb' : '#c4d0dc'; }), { hide: N ? ['north'] : ['west'] });
  const bar = (n, ...q) => put(b, `${name}_${n}`, ...at(...q), bare); for (let u = u0; u <= u1 + 0.1; u += 10) bar(`v${u}`, u - 0.8, u + 0.8, y0, y1, -8, -6); for (let y = y0; y <= y1 + 0.1; y += 10) bar(`h${y}`, u0, u1, y - 0.8, y + 0.8, -8, -6.2);
}
// a pipe along an axis, with flanges every `step`
function pipe(b, name, from, to, mat, r = 2.5, step = 40) { const k = [0, 1, 2].find((q) => Math.abs(to[q] - from[q]) > 0.1), g = (a, z, e) => { const f = from.map((v, i) => (i === k ? a : v - e)), t = to.map((v, i) => (i === k ? z : v + e)); return [f, t]; }; const [a, z] = [Math.min(from[k], to[k]), Math.max(from[k], to[k])]; put(b, name, ...g(a, z, r), mat); for (let q = a + step / 2; q < z; q += step) put(b, `${name}_f${q}`, ...g(q - 1.2, q + 1.2, r + 1), frame); }
// a wall lamp: bracket, enamel shade, a bright bulb under it. at: the bulb
function lamp(b, name, [x, y, z], side) { const n = side === 'west' ? [1, 0] : [0, 1], back = 12; put(b, `${name}_arm`, [x - (n[0] ? back : 1), y + 5, z - (n[1] ? back : 1)], [x + 1, y + 7, z + 1], frame); put(b, `${name}_shade#1`, [x - 3, y + 3, z - 3], [x + 3, y + 5, z + 3], enamel); put(b, `${name}_shade#2`, [x - 5.5, y + 1, z - 5.5], [x + 5.5, y + 3, z + 5.5], enamel); put(b, `glow_${name}`, [x - 3, y - 7, z - 3], [x + 3, y + 1, z + 3], world((p) => (p[1] < y - 5 ? '#ffb850' : '#ffe0a0'))); put(b, `${name}_cap`, [x - 3.6, y - 8, z - 3.6], [x + 3.6, y - 7, z + 3.6], frame); }
// a lantern standing on the floor
const lantern = (b, n, x, z) => { put(b, `${n}#1`, [x - 5, FY, z - 5], [x + 5, FY + 2, z + 5], frame); put(b, `glow_${n}`, [x - 3.5, FY + 2, z - 3.5], [x + 3.5, FY + 9, z + 3.5], world((p) => (p[1] < FY + 4 ? '#ffb850' : '#ffe0a0'))); put(b, `${n}#2`, [x - 5, FY + 9, z - 5], [x + 5, FY + 11, z + 5], frame); for (const u of [-4, 4]) for (const v of [-4, 4]) put(b, `${n}_p${u}${v}`, [x + u - 0.8, FY + 2, z + v - 0.8], [x + u + 0.8, FY + 9, z + v + 0.8], frame); put(b, `${n}#3`, [x - 1.5, FY + 11, z - 1.5], [x + 1.5, FY + 13, z + 1.5], frame); };
const barrel = (b, n, x, z, y = FY) => { put(b, `${n}`, [x - 7, y, z - 7], [x + 7, y + 15, z + 7], staves); };
function heap(b, n, x, z, col, k = 1) { [[-10, -6, 12, 7], [0, -8, 11, 9], [-5, 1, 13, 6], [4, 2, 9, 5], [-3, -4, 9, 12]].forEach(([u, v, s, h], i) => put(b, `${n}#${i}`, [x + u * k, FY + i * 0.03, z + v * k], [x + (u + s) * k, FY + h * k, z + (v + s * 0.8) * k], world((p, f) => { const q = hsh(FL(p[0]) >> 1, FL(p[1] + p[2]) >> 1, i); return `${col}:${(f === 'up' ? 3.4 : 2.3) + (q < 0.3 ? -1 : q > 0.8 ? 1 : 0)}`; }))); }
const floor = (b, mat) => { const S = 256; for (let x = WX; x < X1; x += S) for (let z = WZ; z < Z1; z += S) put(b, `floor_${x}_${z}`, [x, FY - 2, z], [Math.min(x + S, X1), FY, Math.min(z + S, Z1)], mat, { hide: ['down', 'north', 'south', 'east', 'west'] }); };

// ------------------------------------------------------------------ the rooms
const ROOMS = {
  // the menu's workshop made a building: dark stone, copper frames, light blocks and a beaten earth floor as in the menu, then
  // brick, iron pillars and factory windows above, and one hearth to the right of the machines
  atelier(b, day) {
    const top = FY + 256, mid = FY + 76, bays = [-16, 112, 240, 368, 496], zs = [-8, 120], win = (u) => [u + 38, u + 90, FY + 100, FY + 164, true], hearth = [254, 298, FY + 4, FY + 52, true];
    const stone = blocks(day ? ['#a0968e', '#c0b6ac', '#ccc3b9'] : ['#1d1b21', '#3a383f', '#47444a'], 16, 8), cap = blocks(day ? ['#948a82', '#b5aba1', '#bfb5ab'] : ['#17161a', '#322f36', '#3c3940'], 16, 8), upper = brick(day ? { ...LIME, pitch: 12, course: 6 } : { calm: 0.65, mean: '#6d3a2b', mortar: '#4a3129', pitch: 12, course: 6 });
    floor(b, slabs(day ? ['#a08e7d', '#bfad9b', '#c9b8a6', '#d3c5b4'] : ['#3d2a20', '#75543f', '#825f49', '#96705a'], 32, { grain: day ? 0.06 : 0.1, ...(day ? { sun: zs.map(win) } : {}) })); lantern(b, 'lantern', 160, 140);
    wall(b, 'back', 'x', WX, X1, FY, mid, stone, [hearth]); wall(b, 'side', 'z', WZ, Z1, FY, mid, stone); wall(b, 'backup', 'x', WX, X1, mid, top, upper, bays.map(win)); wall(b, 'sideup', 'z', WZ, Z1, mid, top, upper, zs.map(win));
    put(b, 'cap_x', [WX, mid - 2, WZ - 1], [X1, mid + 5, WZ + 4], cap); put(b, 'cap_z', [WX - 1, mid - 2, WZ + 4], [WX + 4, mid + 5, Z1], cap);
    const bay = (n, u, N) => {
      const f = (p, z, lo, hi, d, d0 = 0) => (N ? [[p, lo, WZ + d0], [z, hi, WZ + d]] : [[WX + d0, lo, p], [WX + d, hi, z]]), h = win(u);
      put(b, `pier_${n}`, ...f(u - 7, u + 7, FY, mid - 2, 3), brick({ calm: 0.4, mean: '#7c4230' })); for (const [i, p, z, lo, hi] of [[0, u - 9, u - 6, FY, mid - 2], [1, u + 6, u + 9, FY, mid - 2], [2, u - 9, u + 9, FY, FY + 5], [3, u - 9, u + 9, FY + 34, FY + 38], [4, u - 9, u + 9, mid - 6, mid - 2]]) put(b, `pier_${n}_f${i}`, ...f(p, z, lo, hi, 5), copper);
      put(b, `pillar_${n}`, ...f(u - 5, u + 5, mid + 5, top, 7), frame); if (N ? u < 400 : true) lamp(b, `lamp_${n}`, N ? [u, FY + 104, WZ + 19] : [WX + 19, FY + 104, u], N ? 'north' : 'west');
      if (!N || u !== 240) { put(b, `glow_${n}`, ...f(u + 56, u + 72, FY + 32, FY + 48, 0.6, -1), world((p) => { const v = FL(along(p, N ? 'south' : 'east')) >> 1, q = hsh(v, FL(p[1]) >> 1, 3); return q > 0.7 ? '#ffdf98' : q < 0.25 ? '#e8923c' : '#fbb858'; }), { hide: N ? ['north'] : ['west'] }); for (const [i, p, z, lo, hi] of [[0, u + 53, u + 56, FY + 29, FY + 51], [1, u + 72, u + 75, FY + 29, FY + 51], [2, u + 56, u + 72, FY + 29, FY + 32], [3, u + 56, u + 72, FY + 48, FY + 51]]) put(b, `pier_${n}_g${i}`, ...f(p, z, lo, hi, 2), frame); }
      panes(b, n, N ? 'x' : 'z', h[0], h[1], h[2], h[3]); put(b, `sill_${n}`, ...f(h[0] - 6, h[1] + 6, h[2] - 5, h[2] + 0.4, 3, -8), cap);
    };
    bays.forEach((u, i) => { bay(`x${i}`, u, true); ring(b, `ring${i}`, win(u)); }); zs.forEach((u, i) => bay(`z${i}`, u, false));
    ring(b, 'ring_h', hearth); put(b, 'hearth_in', [hearth[0], FY, WZ - 16], [hearth[1], FY + 4, WZ + 5], bare); put(b, 'glow_hearth', [hearth[0], FY + 4, WZ - 15], [hearth[1], FY + 52, WZ - 14], world((p) => { const u = FL((p[0] - 276) / 3), y = FL((p[1] - FY - 4) / 3), tip = 9 - Math.abs(u) * 1.1 + (hsh(u, 1, 5) - 0.5) * 6; return y < tip * 0.35 ? '#ffc65c' : y < tip * 0.7 ? '#ee8226' : y < tip ? '#a83c12' : y > 12 ? '#24100c' : '#3a160e'; }), { hide: ['north'] }); for (const u of [260, 268, 276, 284, 292]) put(b, `grate${u}`, [u - 0.8, FY + 4, WZ + 0.5], [u + 0.8, FY + 18, WZ + 2], frame);
    pipe(b, 'main', [WX + 6, FY + 88, WZ + 10], [X1, FY + 88, WZ + 10], dull, 2, 64); pipe(b, 'drop', [348, FY, WZ + 10], [348, FY + 86, WZ + 10], dull, 1.8, 30);
    barrel(b, 'barrel1', WX + 14, 44); barrel(b, 'barrel2', WX + 14, 61); heap(b, 'ore', WX + 20, 92, 'cu', 0.9);
  },
  // The side wall is bare past z = 230 in every room: titles and buttons sit over it.
  // a tall brick hall: iron pillars, factory windows, copper pipes, lamps on brackets, stone slabs
  halle(b, day) {
    const top = FY + 256, bays = [-16, 112, 240, 368, 496], win = (u) => [u + 34, u + 94, FY + 72, FY + 142, true], zs = [-8, 120];
    floor(b, slabs(day ? ['#9d9088', '#c9beb5', '#d3c9bf', '#ded5cb'] : ['#2a2427', '#544b4a', '#62574f', '#786a5c'], 32)); const lime = day ? LIME : { calm: 0.62, mean: '#7f4230' }; lantern(b, 'lantern', 160, 140); const holes = bays.map(win), zholes = zs.map(win);
    wall(b, 'back', 'x', WX, X1, FY + 20, top, brick(lime), holes); wall(b, 'side', 'z', WZ, Z1, FY + 20, top, brick(lime), zholes); const base = blocks(day ? ['#8d827b', '#aba098', '#b7ada4'] : ['#1f1c20', '#4a4446', '#585150'], 24, 10);
    put(b, 'foot_x', [WX, FY, WZ - 16], [X1, FY + 20, WZ + 3], base); put(b, 'foot_z', [WX - 16, FY, WZ], [WX + 3, FY + 20, Z1], base);
    for (const [i, u] of bays.entries()) { const h = holes[i]; panes(b, `wx${i}`, 'x', h[0], h[1], h[2], h[3]); ring(b, `ring${i}`, h); put(b, `sill${i}`, [h[0] - 8, h[2] - 5, WZ - 8], [h[1] + 8, h[2] + 0.4, WZ + 4], base); put(b, `pillar${i}`, [u - 6, FY, WZ], [u + 6, top, WZ + 9], frame); put(b, `pillar${i}_foot`, [u - 9, FY, WZ], [u + 9, FY + 9, WZ + 13], bare); lamp(b, `lamp_x${i}`, [u, FY + 92, WZ + 20], 'north'); }
    for (const [i, u] of zs.entries()) { if (zholes[i]) { const h = zholes[i]; panes(b, `wz${i}`, 'z', h[0], h[1], h[2], h[3]); put(b, `sillz${i}`, [WX - 8, h[2] - 5, h[0] - 8], [WX + 4, h[2] + 0.4, h[1] + 8], base); } put(b, `pillarz${i}`, [WX, FY, u - 6], [WX + 9, top, u + 6], frame); if (i < 2) lamp(b, `lamp_z${i}`, [WX + 20, FY + 92, u], 'west'); }
    pipe(b, 'main1', [WX + 6, FY + 54, WZ + 13], [X1, FY + 54, WZ + 13], copper, 3, 64); pipe(b, 'main2', [WX + 6, FY + 45, WZ + 13], [X1, FY + 45, WZ + 13], bare, 2, 64); for (const x of [86, 190, 318]) { pipe(b, `drop${x}`, [x, FY, WZ + 13], [x, FY + 52, WZ + 13], copper, 2.4, 30); put(b, `valve${x}`, [x - 4, FY + 24, WZ + 16], [x + 4, FY + 32, WZ + 18], metal('or', 3.4)); }
    barrel(b, 'barrel1', 150, WZ + 26); barrel(b, 'barrel2', WX + 26, 58); barrel(b, 'barrel3', WX + 25, 76); heap(b, 'coal', 24, WZ + 18, 'dk', 1);
  },
  // the casting hall: three great arches, and through them the furnaces of the next hall
  fonderie(b, day) {
    const top = FY + 256, arches = [[-24, 72, FY, FY + 116, true], [112, 208, FY, FY + 116, true], [248, 344, FY, FY + 116, true], [384, 480, FY, FY + 116, true]], back = WZ - 116, stone = blocks(day ? ['#a1968f', '#c8beb6', '#d4cac1'] : ['#1b191e', '#39353b', '#464147'], 24, 12); lantern(b, 'lantern', 160, 140);
    floor(b, slabs(day ? ['#958c88', '#bdb4b0', '#c8c0ba', '#d5cdc7'] : ['#1c1a20', '#39363c', '#454047', '#575057'], 32, { rivet: true })); put(b, 'floor_far', [WX - 80, FY - 2, back], [X1 + 80, FY, WZ], slabs(['#1c1a20', '#39363c', '#454047'], 32, { rivet: true }), { hide: ['down'] });
    wall(b, 'back', 'x', WX, X1, FY, top, brick(day ? LIME : { mean: '#6f3a2c', calm: 0.6 }), arches, 24); wall(b, 'side', 'z', WZ, Z1, FY, top, stone); for (const [i, h] of arches.entries()) ring(b, `ring${i}`, h);
    put(b, 'far', [WX - 80, FY, back - 8], [X1 + 80, FY + 200, back], brick({ mean: '#5e3329', calm: 0.7 }), { hide: ['north', 'down', 'up'] });
    for (const [i, x] of [-34, 102, 238, 374].entries()) { put(b, `oven${i}#1`, [x - 34, FY, back], [x + 34, FY + 84, back + 40], brick({ calm: 0.4 })); put(b, `oven${i}#2`, [x - 24, FY + 84, back], [x + 24, FY + 170, back + 28], brick({ calm: 0.4 })); for (const y of [FY + 10, FY + 60, FY + 82]) put(b, `oven${i}_band${y}`, [x - 35, y, back], [x + 35, y + 4, back + 41], bare); put(b, `glow_oven${i}`, [x - 15, FY + 16, back + 40], [x + 15, FY + 46, back + 41], world((p) => { const d = Math.hypot(p[0] - x, (p[1] - FY - 24) * 1.1); return d < 6 ? '#ffc860' : d < 12 ? '#f0913a' : '#b94a18'; })); for (const s of [-1, 1]) put(b, `oven${i}_door${s}`, [x + s * 15 - (s < 0 ? 5 : 0), FY + 12, back + 40], [x + s * 15 + (s < 0 ? 0 : 5), FY + 50, back + 44], frame); put(b, `oven${i}_lintel`, [x - 20, FY + 46, back + 40], [x + 20, FY + 52, back + 44], frame); }
    pipe(b, 'main1', [WX + 6, FY + 140, WZ + 7], [X1, FY + 140, WZ + 7], copper, 4, 68); for (const x of [92, 228, 364]) { put(b, `pillar${x}`, [x - 7, FY, WZ], [x + 7, top, WZ + 10], frame); lamp(b, `lamp_x${x}`, [x, FY + 84, WZ + 22], 'north'); } lamp(b, 'lamp_z', [WX + 12, FY + 84, 40], 'west');
    heap(b, 'coal', 92, WZ + 22, 'dk'); barrel(b, 'barrel1', WX + 14, 60); barrel(b, 'barrel2', WX + 14, 76);
  },
};
const id = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
for (const [name, make] of Object.entries(ROOMS)) {
  if (id && id !== name) continue;
  for (const theme of ['night', 'day']) {
  const b = new Model(`line_room_${name}_${theme}`, { kind: 'scenery', status: 'concept', texelsPerBlock: 16, title: `Assembly line: ${name}, ${theme}` }); make(b, theme === 'day');
  const { bbmodel, atlas } = b.build(); fs.writeFileSync(path.join(OUT, `room_${name}_${theme}.bbmodel`), JSON.stringify(bbmodel) + '\n'); console.log(name, bbmodel.elements.length, atlas.join('x'), `${Math.round(JSON.stringify(bbmodel).length / 1024)} KB`);
}
}
