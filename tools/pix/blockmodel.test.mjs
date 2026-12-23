import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toBlockModel } from './blockmodel.mjs';

const bb = (el) => ({ resolution: { width: 64, height: 32 }, elements: [el] });
const face = (uv) => ({ uv, texture: 0 });

test('turns the kit front (+z) to the vanilla front (north) and maps px to block coordinates', () => {
  const m = toBlockModel(bb({ name: 'a', from: [-8, 0, 4], to: [-6, 2, 8], faces: { south: face([0, 0, 2, 2]) } }), 'x:y');

  assert.deepEqual([m.elements[0].from, m.elements[0].to, Object.keys(m.elements[0].faces)], [[14, 0, 0], [16, 2, 4], ['north']]);
});

test('scales face uvs to the 0..16 range and turns top faces with the model', () => {
  const m = toBlockModel(bb({ name: 'a', from: [0, 0, 0], to: [1, 1, 1], faces: { up: face([32, 16, 48, 32]) } }), 'x:y');

  assert.deepEqual(m.elements[0].faces.up, { uv: [8, 8, 12, 16], texture: '#0', rotation: 180 });
});

test('turns the rotation origin with the model', () => {
  const m = toBlockModel(bb({ name: 'a', from: [0, 0, 0], to: [1, 1, 1], origin: [2, 5, -3], rotation: [22.5, 0, 0], faces: {} }), 'x:y');

  assert.deepEqual(m.elements[0].rotation.origin, [6, 5, 11]);
});

test('keeps face uvs on exact texel edges', () => {
  const m = toBlockModel({ resolution: { width: 256, height: 64 }, elements: [{ name: 'a', from: [0, 0, 0], to: [1, 1, 1], faces: { north: face([161, 0, 163, 4]) } }] }, 'x:y');

  assert.equal(m.elements[0].faces.south.uv[0], 10.0625);
});

test('refuses a part whose rotated corner leaves the block height', () => {
  const el = { name: 'knob', from: [0, 18, -8], to: [2, 19, 8], origin: [1, 6, 0], rotation: [22.5, 0, 0], faces: {} };

  assert.throws(() => toBlockModel(bb(el), 'x:y', { maxHeight: 20 }), /leaves the block/);
});

test('flips the sign of x rotations and keeps y rotations', () => {
  const rx = toBlockModel(bb({ name: 'a', from: [0, 0, 0], to: [1, 1, 1], origin: [0, 0, 0], rotation: [22.5, 0, 0], faces: {} }), 'x:y');
  const ry = toBlockModel(bb({ name: 'a', from: [0, 0, 0], to: [1, 1, 1], origin: [0, 0, 0], rotation: [0, 45, 0], faces: {} }), 'x:y');

  assert.deepEqual([rx.elements[0].rotation.angle, ry.elements[0].rotation.angle], [-22.5, 45]);
});

test('refuses rotations vanilla models cannot draw', () => {
  const el = { name: 'a', from: [0, 0, 0], to: [1, 1, 1], origin: [0, 0, 0], rotation: [30, 0, 0], faces: {} };

  assert.throws(() => toBlockModel(bb(el), 'x:y'), /22.5/);
});

test('keeps only the named parts, or drops them, so a moving part gets its own model', () => {
  const two = { resolution: { width: 64, height: 32 }, elements: ['body', 'lever'].map((name) => ({ name, from: [0, 0, 0], to: [1, 1, 1], faces: {} })) };

  const names = (o) => toBlockModel(two, 'x:y', o).elements.map((e) => e.name);

  assert.deepEqual([names({ only: ['lever'] }), names({ except: ['lever'] })], [['lever'], ['body']]);
});

test('refuses a part filter naming a part the model does not have', () => {
  const one = { resolution: { width: 64, height: 32 }, elements: [{ name: 'body', from: [0, 0, 0], to: [1, 1, 1], faces: {} }] };

  assert.throws(() => toBlockModel(one, 'x:y', { only: ['levr'] }), /no such part/);
});
