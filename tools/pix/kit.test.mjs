// node --test tools/pix/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Model } from '../da/kit.mjs';
import { lintModel } from '../lint/checks.mjs';
import { arch, beltTracks, brick, brickAt, BRICKS, chimney, exitTracks, fallen, fireTracks, floor, itemExit, MIX, port, PORTS, shades, valveTracks } from './kit.mjs';

const fired = ({ id, tone }) => ({ id, tone });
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
    assert.deepEqual(fired(south), fired(east));
  }
});

test('a brick has the five shades of one fired colour and mortar where it is chipped', () => {
  const wall = { from: [0, 0, 0], to: [30, 30, 30], palette: 'red' }, tones = new Map(), mortar = shades(BRICKS.red.mortar);

  for (let x = 0.5; x < 30; x++) for (let y = 0.5; y < 30; y++) { const q = brickAt(wall, [x, y, 30], [0, 0, 1]); if (q.joint) continue; assert.equal(tones.get(q.id) ?? q.tone, q.tone); tones.set(q.id, q.tone); assert.ok([...shades(q.tone), ...mortar].includes(q.colour)); }

  assert.ok(new Set(tones.values()).size >= 4 && [...tones.values()].every((c) => BRICKS.red.tones.flat().includes(c)));
});
const luminance = (c) => [1, 3, 5].reduce((sum, i) => sum + parseInt(c.slice(i, i + 2), 16), 0);
test('a wall is lit on the upper row of its bricks and shaded on the lower one', () => {
  const wall = { from: [0, 0, 0], to: [30, 30, 30] }, sum = [0, 0];

  for (let x = 0.5; x < 30; x++) for (let row = 0; row < 10; row++) for (let j = 0; j < 2; j++) sum[j] += luminance(brickAt(wall, [x, 29.5 - row * 3 - j, 30], [0, 0, 1]).colour);

  assert.ok(sum[0] > sum[1]);
});
test('a big wall has the share of normal, light and dark bricks that MIX says', () => {
  const wall = { from: [0, 0, 0], to: [600, 300, 600] }, kinds = new Map();

  for (let y = 1.5; y < 300; y += 3) for (let x = 0.5; x < 600; x++) { const q = brickAt(wall, [x, y, 600], [0, 0, 1]); if (!q.joint) kinds.set(q.id, BRICKS.orange.tones.findIndex((list) => list.includes(q.tone))); }
  const share = [0, 1, 2].map((k) => ([...kinds.values()].filter((v) => v === k).length / kinds.size) * 100);

  assert.ok(share.every((v, k) => Math.abs(v - MIX[k]) < 1.5), share.join(' / '));
});
test('a dark brick stays darker than every other brick, whatever its light or its flaw', () => {
  for (const { tones: [normal, light, dark] } of Object.values(BRICKS)) for (const d of dark) for (const t of [...normal, ...light]) assert.ok(luminance(shades(d)[4]) < luminance(shades(t)[3]));
});
test('some bricks are flawed, most are not, and no flaw is a single texel', () => {
  const wall = { from: [0, 0, 0], to: [600, 300, 600] }; let chipped = 0, bricks = 0;

  for (let y = 299.5; y > 1; y -= 3) for (let x = 0.5, run = 0, id; x < 600; x++) { const q = brickAt(wall, [x, y, 600], [0, 0, 1]); if (q.id !== id) { if (run) { chipped++; assert.equal(run, 2, id); } run = 0; id = q.id; if (!q.joint) bricks++; } if (q.chip) run++; }

  assert.ok(chipped > bricks * 0.03 && chipped < bricks * 0.2, `${chipped} of ${bricks}`);
});
test('smoke darkens a brick as a whole, never a part of it', () => {
  const box = { from: [0, 0, 0], to: [30, 40, 30] }, smoky = { ...box, soot: [[15, 24, 30, 12]] }, level = (w, x, y) => { const k = brickAt(w, [x, y, 30], [0, 0, 1]); return k.joint ? null : [k.id, shades(k.tone).indexOf(k.colour)]; }, drops = new Map();

  for (let x = 0.5; x < 30; x++) for (let y = 14.5; y < 38; y++) { const [a, z] = [level(box, x, y), level(smoky, x, y)]; if (a && a[1] > 0) drops.set(a[0], new Set([...(drops.get(a[0]) || []), a[1] - z[1]])); }

  assert.ok([...drops.values()].some((d) => d.has(1)), 'some bricks are smoked');
  assert.deepEqual([...drops].filter(([, d]) => d.size > 1), []);
});
test('a wall without room for the bricks asked to stand out, and an arch too narrow, are refused', () => {
  const b = model();

  assert.throws(() => brick(b, 'low', { from: [-5, 3, -5], to: [5, 7, 5], proud: 4 }), /low: room for \d bricks that stand out, not 4/);
  assert.throws(() => arch(b, 'slit', { at: [0, 14, 15], face: 'south', w: 4 }), /slit: an arch 4 px wide/);
});
test('bricks that stand out keep clear of openings, bands and corners', () => {
  const b = model(), hole = [[-8, 3, 0], [8, 16, 20]], band = [[-20, 18, -20], [20, 21, 20]]; floor(b, 'floor'); brick(b, 'wall', { from: [-15, 3, -15], to: [15, 27, 15], openings: [hole], clear: [band], proud: 12 });
  const out = b.build().bbmodel.elements.filter((e) => e.name.startsWith('wall#p')), meets = (e, [f, t]) => [0, 1, 2].every((k) => e.from[k] < t[k] && e.to[k] > f[k]);

  assert.ok(out.length > 4 && out.length <= 12); assert.ok(out.every((e) => !meets(e, hole) && !meets(e, band)));
  assert.deepEqual(errors(b), []);
});
test('an arch over an opening passes the lint', () => {
  const b = model(); floor(b, 'floor'); brick(b, 'wall', { from: [-15, 3, -15], to: [15, 27, 15] }); arch(b, 'over', { at: [0, 14, 15], face: 'south', w: 12 });

  assert.deepEqual(errors(b), []);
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

  for (let row = 0; row < 10; row++) { const y = 30 - row * 3 - 0.5; assert.deepEqual(fired(brickAt(wall, [24, y, 6.2], [1, 0, 0])), fired(brickAt(wall, [23.8, y, 5.8], [Math.SQRT1_2, 0, -Math.SQRT1_2]))); }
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

test('an exit refuses a clip that ends before its pusher is back', () => {
  const b = model(), o = { face: 'south', cell: [1, 0] }; itemExit(b, 'out', o);

  assert.throws(() => exitTracks(b, 'out', o, { L: 4, t0: 1.9 }), /pusher/);
});
test('an exit accepts a clip that ends as its pusher comes back', () => {
  const b = model(), o = { face: 'south', cell: [1, 0] }; itemExit(b, 'out', o);

  assert.deepEqual(exitTracks(b, 'out', o, { L: 4, t0: 1.85 }).out_pusher.position.at(-1), [4, [0, 0, 0]]);
});
for (const closing of ['curtain', 'flap']) test(`the smallest item documented goes through the ${closing}`, () => {
  const b = model(), o = { face: 'south', cell: [1, 0], closing, item: { size: [2, 0.5, 2] } }; floor(b, 'floor', { holes: [[1, 2]] }); itemExit(b, 'out', o);

  b.anim('working', 6, exitTracks(b, 'out', o, { L: 6, t0: 1 }));

  assert.deepEqual(errors(b), []);
});
for (const size of [[1.9, 1, 3], [3, 0.4, 3], [3, 1, 1.9], [1, 1, 1]]) test(`an item of ${size.join(' x ')} is too small for the exit`, () => {
  assert.throws(() => itemExit(model(), 'out', { face: 'south', cell: [1, 0], item: { size } }), /too small/);
});

const wallOf = (x, z, more = {}) => () => brick(model(), 'wall', { from: [0, 0, 0], to: [x, 30, z], ...more });
for (const [x, z] of [[2, 14], [14, 2], [2.9, 14], [1, 1]]) test(`a wall of ${x} x ${z} px is too thin for a brick to turn its corners`, () => {
  assert.throws(wallOf(x, z), /too thin/);
});
test('a brick turns every corner of the thinnest walls accepted', () => {
  for (const [x, z] of [[3, 14], [14, 3], [3, 3], [3.4, 9]]) {
    const wall = { from: [0, 0, 0], to: [x, 30, z] }; wallOf(x, z)();
    for (let row = 0; row < 10; row++) for (const [X, Z, nx, nz] of [[x, z, 1, 1], [0, z, -1, 1], [x, 0, 1, -1], [0, 0, -1, -1]]) {
      const y = 30 - row * 3 - 0.5; assert.deepEqual(fired(brickAt(wall, [X - nx * 0.1, y, Z], [0, 0, nz])), fired(brickAt(wall, [X, y, Z - nz * 0.1], [nx, 0, 0])));
    }
  }
});

// two cubes that show the same plane, facing the same way, over a common area: the picture flickers there
function sharedPlanes(els, isA) {
  const out = [], over = (p, q, k) => Math.min(p.to[k], q.to[k]) - Math.max(p.from[k], q.from[k]) > 1e-3;
  for (const p of els.filter(isA)) for (const q of els) if (q !== p && !(isA(q) && q.name < p.name)) for (const k of [0, 1, 2]) for (const side of ['from', 'to'])
    if (Math.abs(p[side][k] - q[side][k]) < 1e-3 && [0, 1, 2].every((i) => i === k || over(p, q, i))) out.push(`${p.name} / ${q.name} on ${side} ${'xyz'[k]}`);
  return out;
}
const stackOf = (o) => { const b = model(); chimney(b, 'c', { at: [0, 0], y0: 3, from: 'hearth', cause: 'fire', ...o }); return b.build().bbmodel; };
for (const top of ['crown', 'cowl', 'pot']) for (const door of ['north', 'south', 'east', 'west']) test(`the ${door} door of a ${top} chimney shares no plane with a band at any height`, () => {
  const bad = new Set(); let drawn = 0;

  for (const foot of [true, false]) for (const bands of [undefined, 4]) for (let y1 = 18; y1 <= 64; y1++) {
    let json; try { json = stackOf({ top, door, foot, bands, y1 }); } catch (e) { assert.match(e.message, /too short for a door/); continue; }
    drawn++; const boxes = json.elements.filter((e) => !e.rotation?.some(Boolean));
    if (sharedPlanes(boxes, (e) => e.name.startsWith('c_door')).length) bad.add(y1);
    const doorTop = Math.max(...boxes.filter((e) => e.name.startsWith('c_door')).map((e) => e.to[1])); if (boxes.some((e) => e.name.startsWith('c_band') && e.from[1] < doorTop)) bad.add(y1);
  }

  assert.ok(drawn > 150); assert.deepEqual([...bad], []);
});
test('a chimney too short for its door is refused', () => {
  assert.throws(() => stackOf({ y1: 20, door: 'south' }), /too short for a door/);
});
test('a chimney without room for a band above its door has no band and no waiver for one', () => {
  const json = stackOf({ y1: 26, door: 'south' });

  assert.ok(!json.elements.some((e) => e.name.startsWith('c_band')) && !(json.arffornia.lint?.allow || []).some((w) => w.a === 'c_band*'));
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

test('a wall with an opening leaves the cell of the port empty and keeps one colour per brick', () => {
  for (const cut of [0, 6]) {
    const b = model(), hole = [[-8, 3, 0], [8, 16, 20]]; floor(b, 'floor'); brick(b, 'wall', { from: [-15, 3, -15], to: [15, 21, 15], cut, openings: [hole] });
    const parts = b.build().bbmodel.elements.filter((e) => e.name.startsWith('wall#') && !e.rotation?.some(Boolean));

    assert.ok(parts.length > 1); assert.ok(parts.every((e) => [0, 1, 2].some((k) => e.to[k] <= hole[0][k] + 1e-6 || e.from[k] >= hole[1][k] - 1e-6)));
    assert.deepEqual(errors(b), []);
  }
});
for (const face of ['north', 'south', 'east', 'west']) test(`a shallow exit facing ${face} stays in the front 3 px of its cell`, () => {
  const b = model(); itemExit(b, 'out', { face, cell: [1, 0], shallow: true });
  const els = b.build().bbmodel.elements, k = face === 'east' || face === 'west' ? 0 : 2, s = face === 'east' || face === 'south' ? 1 : -1;

  assert.ok(els.every((e) => Math.min(e.from[k] * s, e.to[k] * s) >= 21 - 1e-6 && Math.max(e.from[k] * s, e.to[k] * s) <= 24 + 1e-6));
});
test('a shallow exit has no item of its own', () => {
  assert.throws(() => itemExit(model(), 'out', { face: 'south', cell: [1, 0], shallow: true, item: { size: [4, 2, 4] } }), /drops its product/);
});
test('a hot item cools after it has come to rest, and is hot again for the next loop', () => {
  const b = model(), o = { face: 'south', cell: [1, 0], item: { hot: true } }; itemExit(b, 'out', o);
  const T = exitTracks(b, 'out', o, { L: 6, t0: 1, gone: 5 }), at = (k, t) => T[k].scale.findLast(([q]) => q <= t)[1][0];

  assert.deepEqual([at('out_hot', 1.2), at('out_hot', 4), at('out_warm', 2.6), at('out_warm', 4.9), at('out_hot', 5.9)], [1, 0.02, 1, 0.02, 1]);
});
test('a deck of three by three blocks takes at most 32 cubes', () => {
  const b = model(); floor(b, 'floor', { variant: 'deck' });

  assert.ok(b.build().bbmodel.elements.length <= 32);
});

test('the belt of an item port starts and ends each run on the same pose, and rests outside its runs', () => {
  const { in_belt } = beltTracks(model(), 'in', { face: 'south' }, 10, [[2, 4], [6, 7]]), at = (t) => in_belt.position.find(([k]) => k === t)[1];

  for (const t of [0, 2, 4, 6, 7, 10]) assert.deepEqual(at(t), [0, 0, 0]);
});
test('the belt of an item port moves inwards and up', () => {
  const { in_belt } = beltTracks(model(), 'in', { face: 'east' }, 1), [x, y] = in_belt.position[1][1];

  assert.ok(x < 0 && y > 0);
});
test('a valve is open while the liquid runs and closed at both ends of the clip', () => {
  const { tap_wheel } = valveTracks(model(), 'tap', { face: 'south' }, 4, [[1, 2]]), turn = (t) => tap_wheel.rotation.findLast(([k]) => k <= t)[1][2];

  assert.deepEqual([0, 1.5, 4].map(turn), [0, 270, 0]);
});
