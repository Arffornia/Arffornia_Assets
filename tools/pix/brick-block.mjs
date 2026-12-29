#!/usr/bin/env node
// The brick of the kit as a block of 16 x 16 texels, for the bricks a player lays before a machine forms.
//   node tools/pix/brick-block.mjs [<out dir>]        default: concepts/pix/brick_block
// Four tiles with the share of normal, light and dark bricks that MIX says. The bricks cut by the edge of a tile are the same
// in all four, so any tile joins any other. Sixteen texels do not divide by a course of 3: the last course is one texel higher.
import fs from 'node:fs';
import path from 'node:path';
import { png } from '../da/kit.mjs';
import { BRICKS, MIX, shadeOf, shades } from './kit.mjs';
import { hsh } from './pix.mjs';

export const SIZE = 16, TILES = 4;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// [first row, height without its joint, where its upright joints are]: no joint stands over another, from tile to tile either
const COURSES = [[0, 2, [5, 10, 15]], [3, 2, [2, 8, 13]], [6, 2, [5, 10, 15]], [9, 2, [2, 8, 13]], [12, 3, [0, 6, 11]]];
const BONDS = COURSES.flatMap(([y, h, joints], c) => joints.map((j, i) => {
  const start = j + 1, end = joints[i + 1] ?? joints[0] + SIZE;
  return { c, y, h, start: start % SIZE, len: end - start, crosses: start < SIZE && end > SIZE, i };
}));

/** The tiles: TILES arrays of SIZE x SIZE colours, '#rrggbb'. */
export function tiles(palette = 'orange') {
  const { tones, mortar } = BRICKS[palette], [, upright] = shades(mortar), [deep] = shades(mortar);
  // the light and dark bricks go to the tiles in turn, always to a brick that no edge cuts
  const share = MIX.map((m) => Math.round((m / 100) * TILES * BONDS.length)), kinds = Array.from({ length: TILES }, (_, t) => {
    const inner = BONDS.filter((b) => !b.crosses).sort((a, b) => hsh(a.c, a.i, t + 51) - hsh(b.c, b.i, t + 51)), count = (n, from) => Math.floor(n / TILES) + (((t + from) % TILES) < n % TILES ? 1 : 0);
    const light = count(share[1], 0), dark = count(share[2], 2);
    return new Map(inner.slice(0, light + dark).map((b, k) => [b, k < light ? 1 : 2]));
  });
  return kinds.map((kind, t) => {
    const out = Array.from({ length: SIZE * SIZE }, (_, i) => (hsh(Math.floor((i % SIZE) / 3), Math.floor(i / SIZE), 71 + t) < 0.3 ? upright : deep)), put = (x, y, c) => { out[y * SIZE + (x % SIZE)] = c; };
    for (const [y, h, joints] of COURSES) for (const j of joints) for (let q = 0; q < h; q++) put(j, y + q, upright);
    for (const b of BONDS) {
      const seed = b.crosses ? 7 : 252 + t, r = (q) => hsh(b.c * 9 + b.i, seed, 40 + q), list = tones[kind.get(b) || 0], tone = list[Math.floor(r(20) * list.length)];
      for (let q = 0; q < b.h; q++) for (let i = 0; i < b.len; i++) put(b.start + i, b.y + q, shadeOf(tone, r, 'side', i, b.len, q, 0, !b.crosses) || upright);
    }
    return out;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = process.argv[2] || path.resolve(import.meta.dirname, '../../concepts/pix/brick_block'); fs.mkdirSync(dir, { recursive: true });
  tiles().forEach((tile, t) => fs.writeFileSync(path.join(dir, `bricks${t ? `_${t}` : ''}.png`), png(SIZE, SIZE, Uint8Array.from(tile.flatMap((c) => [...rgb(c), 255])))));
}
