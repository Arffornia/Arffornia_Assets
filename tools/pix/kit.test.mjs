// node --test tools/pix/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Model } from '../da/kit.mjs';
import { lintModel } from '../lint/checks.mjs';
import { brick, brickAt, BRICKS, chimney, exitTracks, fallen, fireTracks, floor, itemExit, port, PORTS } from './kit.mjs';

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

test('a brick turns every corner of a wall with cut corners', () => {
  const wall = { from: [0, 0, 0], to: [24, 30, 24], cut: 6 };

  for (let row = 0; row < 10; row++) { const y = 30 - row * 3 - 0.5; assert.deepEqual(brickAt(wall, [24, y, 6.2], [1, 0, 0]), brickAt(wall, [23.8, y, 5.8], [Math.SQRT1_2, 0, -Math.SQRT1_2])); }
});

test('cut corners that leave too short a side are refused', () => {
  assert.throws(() => brick(model(), 'wall', { from: [0, 0, 0], to: [20, 30, 14], cut: 6 }), /too short/);
});

const rules = JSON.parse(fs.readFileSync(new URL('../lint/rules.json', import.meta.url), 'utf8'));
const errors = (b) => lintModel(JSON.parse(JSON.stringify(b.build().bbmodel)), rules, { id: 't' }).findings.filter((f) => f.level === 'error' && f.check !== 'density').map((f) => f.msg);
for (const variant of ['slabs', 'deck', 'brick']) test(`the ${variant} floor passes the lint with a hole for a port and a grating`, () => {
  const b = model();

  floor(b, 'floor', { variant, holes: [[1, 2]], grates: [[2, 1]] });

  assert.deepEqual(errors(b), []);
});
for (const top of ['crown', 'cowl', 'pot']) test(`the ${top} chimney passes the lint above a fire that burns`, () => {
  const b = model(); floor(b, 'floor', { holes: [[1, 2]] }); port(b, 'fire', { kind: 'firebox', face: 'south', cell: [1, 0] });
  brick(b, 'hearth', { from: [-7, 3, -8], to: [7, 15, 7.9] });

  chimney(b, 'stack', { at: [0, -14], y0: 3, y1: 44, top, from: 'hearth', cause: 'fire' }); b.anim('working', 4, fireTracks('fire', 4));

  assert.deepEqual(errors(b), []);
});

test('an exit refuses a clip too short for its item to come out', () => {
  const b = model(), o = { face: 'south', cell: [1, 0] }; itemExit(b, 'out', o);

  assert.throws(() => exitTracks(b, 'out', o, { L: 4, t0: 3 }), /still on its way/);
});
test('an exit hides its item before a short clip starts again', () => {
  const b = model(), o = { face: 'south', cell: [1, 0] }; itemExit(b, 'out', o);

  assert.ok(exitTracks(b, 'out', o, { L: 4, t0: 1.5 }).out_item.scale.at(-1)[1][0] <= 0.05);
});
test('the largest item documented goes through the exit', () => {
  const b = model(), o = { face: 'south', cell: [1, 0], item: { size: [8, 2.4, 4.4] } }; floor(b, 'floor', { holes: [[1, 2]] }); itemExit(b, 'out', o);

  b.anim('working', 6, exitTracks(b, 'out', o, { L: 6, t0: 1 }));

  assert.deepEqual(errors(b), []);
});

for (const face of ['north', 'south', 'east', 'west']) for (const kind of ['fluid_in', 'energy_in']) test(`a ${kind} port cut to 7 px facing ${face} keeps the front of the block and is closed behind`, () => {
  const b = model(); port(b, 'p', { kind, face, cell: [1, 0], depth: 7 });

  const found = lintModel(JSON.parse(JSON.stringify(b.build().bbmodel)), rules).findings.filter((f) => f.check === 'kit-ports' || f.check === 'kit-copy');

  assert.deepEqual(found.map((f) => f.msg), []);
});
for (const depth of [0, 3, 6.9, 10.7, 12, 15.9, 17, NaN]) test(`a port cut to ${depth} px is refused`, () => {
  assert.throws(() => port(model(), 'p', { kind: 'fluid_in', face: 'south', cell: [1, 0], depth }), /is neither 16, the whole block, nor between 7 and 10.6/);
});
for (const kind of ['item_in', 'item_out', 'fluid_out', 'kinetic_in', 'firebox']) test(`a ${kind} port is only drawn whole`, () => {
  assert.throws(() => port(model(), 'p', { kind, face: 'south', cell: [1, 0], depth: 8 }), /only drawn whole/);
});
for (const kind of ['fluid_in', 'energy_in']) test(`${kind} builds at the deepest cut it accepts`, () => {
  const b = model(); port(b, 'p', { kind, face: 'south', cell: [1, 0], depth: 10.6 });
  assert.doesNotThrow(() => b.build());
});
test('a depth of 16 draws the same port as no depth', () => {
  const draw = (o) => { const b = model(); port(b, 'p', { kind: 'fluid_in', face: 'south', cell: [1, 0], ...o }); const { bbmodel, texPng } = b.build(); return [JSON.stringify(bbmodel.elements), texPng.toString('base64')]; };

  assert.deepEqual(draw({ depth: 16 }), draw({}));
});
