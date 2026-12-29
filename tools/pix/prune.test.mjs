import test from 'node:test';
import assert from 'node:assert/strict';
import { Model } from '../da/kit.mjs';
import { metal } from './kit.mjs';
import { prune } from './prune.mjs';

const model = (make) => { const b = new Model('t', { kind: 'machine', status: 'concept', texelsPerBlock: 16, footprint: [1, 1], height: 1 }); make(b); return b.build().bbmodel; };
const names = (json) => json.elements.map((e) => e.name);
const wall = (b) => b.box('wall', [-6, 0, -6], [6, 12, 6], metal());

test('prune drops a cube buried in another one', () => {
  const json = model((b) => { wall(b); b.box('buried', [-2, 2, -2], [2, 6, 2], metal()); });

  assert.deepEqual(names(prune(json).json), ['wall']);
});

test('prune keeps a cube of which only a little shows', () => {
  const json = model((b) => { wall(b); b.box('stud', [-2, 2, 2], [2, 6, 6.2], metal()); });

  assert.deepEqual(names(prune(json).json), ['wall', 'stud']);
});

test('prune drops only the face that stands against a wall', () => {
  const json = model((b) => { wall(b); b.box('plate', [-3, 3, 6], [3, 9, 7], metal()); });

  const plate = prune(json).json.elements.find((e) => e.name === 'plate');

  assert.deepEqual(Object.keys(plate.faces).filter((f) => plate.faces[f].texture === null), ['north']);
});

test('prune never drops a part that moves, even buried at rest', () => {
  const json = model((b) => { wall(b); b.group('ram', [0, 4, 0], () => b.box('ram', [-2, 2, -2], [2, 6, 2], metal())); b.anim('working', 1, { ram: { position: [[0, [0, 0, 0]], [0.5, [0, 0, 8]], [1, [0, 0, 0]]] } }); });

  assert.deepEqual(names(prune(json).json), ['wall', 'ram']);
});

test('prune does not count a moving part as a cover', () => {
  const json = model((b) => { b.box('inner', [-2, 2, -2], [2, 6, 2], metal()); b.group('lid', [0, 4, 0], () => b.box('lid', [-4, 1, -4], [4, 8, 4], metal())); b.anim('working', 1, { lid: { position: [[0, [0, 0, 0]], [0.5, [0, 6, 0]], [1, [0, 0, 0]]] } }); });

  assert.deepEqual(names(prune(json).json), ['inner', 'lid']);
});

test('prune keeps what stands behind glass', () => {
  const json = model((b) => { b.box('glass_case', [-6, 0, -6], [6, 12, 6], metal()); b.box('dial', [-2, 2, -2], [2, 6, 2], metal()); });

  assert.deepEqual(names(prune(json).json), ['glass_case', 'dial']);
});
