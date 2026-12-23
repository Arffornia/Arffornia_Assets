// node --test tools/pix/
import test from 'node:test';
import assert from 'node:assert/strict';
import { Model } from '../da/kit.mjs';
import { brickAt, BRICKS, exitTracks, fallen, itemExit, port, PORTS } from './kit.mjs';

const model = () => new Model('t', { kind: 'machine', status: 'concept', texelsPerBlock: 16, footprint: [3, 3], height: 3 });

for (const kind of Object.keys(PORTS)) for (const face of ['north', 'south', 'east', 'west']) test(`a ${kind} port facing ${face} is drawn and declared`, () => {
  const b = model();

  port(b, 'p', { kind, face, cell: [1, 0] });

  assert.ok(b.build().bbmodel.arffornia.ports.some((p) => p.block === PORTS[kind].block));
});

test('a brick keeps its colour from one face to the next around a corner', () => {
  const wall = { from: [0, 0, 0], to: [20, 30, 14] };

  for (let row = 0; row < 10; row++) {
    const y = 30 - row * 3 - 0.5, south = brickAt(wall, [19.5, y, 14], [0, 0, 1]), east = brickAt(wall, [20, y, 13.5], [1, 0, 0]);
    assert.deepEqual(south, east);
  }
});

test('a brick has one colour of its palette and nothing else', () => {
  const wall = { from: [0, 0, 0], to: [30, 30, 30], palette: 'red' }, colours = new Map();

  for (let x = 0.5; x < 30; x++) for (let y = 0.5; y < 30; y++) { const q = brickAt(wall, [x, y, 30], [0, 0, 1]); if (q.joint) continue; assert.equal(colours.get(q.id) ?? q.colour, q.colour); colours.set(q.id, q.colour); }

  assert.ok(new Set(colours.values()).size >= 4 && [...colours.values()].every((c) => BRICKS.red.tones.some(([, t]) => t === c)));
});

test('a part let go covers more ground in each new tenth of a second', () => {
  const steps = [1, 2, 3, 4].map((i) => fallen(i / 10) - fallen((i - 1) / 10));

  assert.ok(steps.every((v, i) => !i || v > steps[i - 1]));
});

test('the item of an exit is either hidden or at its full size', () => {
  const b = model(), o = { face: 'west', cell: [1, 0] }; itemExit(b, 'out', o);

  const { scale } = exitTracks(b, 'out', o, { L: 6, t0: 1 }).out_item;

  assert.ok(scale.every(([, v]) => v[0] === 1 || v[0] <= 0.05));
});
