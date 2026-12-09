import test from 'node:test';
import assert from 'node:assert/strict';
import { erode, groupStats, RULES } from './visibility.mjs';

const W = 40, H = 40;
const rgba = (fill) => { const b = new Uint8Array(W * H * 4); for (let i = 0; i < W * H; i++) b.set(fill(i % W, Math.floor(i / W)), i * 4); return b; };
const MAGENTA = [255, 0, 255, 255];
const rect = (x0, y0, x1, y1) => (x, y) => x >= x0 && x < x1 && y >= y0 && y < y1;

test('erode: a 1 px line disappears, a 5 px block keeps its centre', () => {
  const mask = new Uint8Array(W * H);
  for (let x = 5; x < 35; x++) mask[10 * W + x] = 1;
  for (let y = 20; y < 25; y++) for (let x = 20; x < 25; x++) mask[y * W + x] = 1;

  const out = erode(mask, W, H, 1);

  assert.deepEqual([...out.keys()].filter((i) => out[i]).map((i) => [i % W, Math.floor(i / W)]), [[21, 21], [22, 21], [23, 21], [21, 22], [22, 22], [23, 22], [21, 23], [22, 23], [23, 23]]);
});

test('groupStats: a thick part in contrast with the clay passes', () => {
  const inPart = rect(8, 8, 32, 32);
  const mark = rgba((x, y) => (inPart(x, y) ? MAGENTA : [120, 120, 120, 255]));
  const clay = rgba((x, y) => (inPart(x, y) ? [220, 220, 220, 255] : [60, 60, 60, 255]));

  assert.equal(groupStats(mark, clay, W, H, RULES).pass, true);
});

test('groupStats: a part the same shade as the clay around it fails on contrast', () => {
  const inPart = rect(8, 8, 32, 32);
  const mark = rgba((x, y) => (inPart(x, y) ? MAGENTA : [120, 120, 120, 255]));
  const clay = rgba(() => [120, 120, 120, 255]);

  assert.equal(groupStats(mark, clay, W, H, RULES).pass, false);
});

test('groupStats: a 2 px rail fails on thickness however long it is', () => {
  const inRail = rect(2, 18, 38, 20);
  const mark = rgba((x, y) => (inRail(x, y) ? MAGENTA : [120, 120, 120, 255]));
  const clay = rgba((x, y) => (inRail(x, y) ? [250, 250, 250, 255] : [20, 20, 20, 255]));

  assert.equal(groupStats(mark, clay, W, H, RULES).core, 0);
});
