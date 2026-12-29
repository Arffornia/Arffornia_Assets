import test from 'node:test';
import assert from 'node:assert/strict';
import { SIZE, tiles, TILES } from './brick-block.mjs';
import { BRICKS, shades } from './kit.mjs';

const { tones, mortar } = BRICKS.orange, family = (list) => new Set(list.flatMap(shades));

test('a brick tile only has the colours of the brick of the machines', () => {
  const allowed = family([...tones.flat(), mortar]);

  assert.deepEqual(tiles().flat().filter((c) => !allowed.has(c)), []);
});
test('any brick tile joins any other: the bricks their edge cuts are the same', () => {
  const cut = [3, 4, 9, 10]; // the rows of the two courses with a brick across the edge

  const edges = tiles().map((t) => cut.map((y) => [t[y * SIZE], t[y * SIZE + SIZE - 1]].join()).join(' '));

  assert.equal(new Set(edges).size, 1);
});
test('the tiles differ, and dark bricks are in some of them only', () => {
  const dark = family(tones[2]), all = tiles();

  assert.equal(new Set(all.map(String)).size, TILES);
  assert.equal(all.filter((t) => t.some((c) => dark.has(c))).length, 2);
});
