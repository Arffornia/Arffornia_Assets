// node --test tools/lint/: each rule of the kit passes on the example machine and catches its defect
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Model, png } from '../da/kit.mjs';
import { exitTracks, itemExit, keysOf, metal, pipe } from '../pix/kit.mjs';
import * as corner from '../pix/machines/kit_corner.mjs';
import { readPng } from '../pix/png.mjs';
import { lintKit } from './kit.mjs';

const rules = JSON.parse(fs.readFileSync(new URL('./rules.json', import.meta.url), 'utf8'));
const make = (id, meta, build) => { const b = new Model(id, { kind: 'machine', status: 'concept', texelsPerBlock: 16, ...meta }); build(b); return JSON.parse(JSON.stringify(b.build().bbmodel)); };
const example = () => make('kit_corner', structuredClone(corner.meta), corner.build);
const check = (json, name) => lintKit(json, rules, [name]).map((f) => f.msg);
const small = (build) => make('small', { footprint: [2, 2], height: 2 }, build);
const OUT = { face: 'south', cell: [1, 0], closing: 'curtain' };

test('the example machine follows every rule of the kit', () => {
  assert.deepEqual(lintKit(example(), rules).map((f) => f.msg), []);
});
test('a port drawn by hand is refused', () => {
  const json = example(); json.arffornia.ports.push({ id: 'mine', kind: 'item', face: 'west', cell: [1, 0] });

  assert.match(check(json, 'ports').join(), /port mine .* not from the kit/);
});
test('a part of the kit moved by hand is refused', () => {
  const json = example(); json.elements.find((e) => e.name === 'port_ore#22').to[1] += 1;

  assert.match(check(json, 'copy').join(), /ore says it comes from the kit, but port_ore#22 was moved/);
});
test('a brick with a second colour is refused', () => {
  const json = example(), tex = json.textures[0], img = readPng(Buffer.from(tex.source.slice(22), 'base64')), [x, y] = json.elements.find((e) => e.name === 'hearth#1').faces.south?.uv || [], data = new Uint8Array(img.data);
  data.set([9, 9, 9, 255], (y * img.w + x) * 4); tex.source = `data:image/png;base64,${png(img.w, img.h, data).toString('base64')}`;

  assert.match(check(json, 'brick').join(), /hearth: 1 of \d+ bricks have more than one colour/);
});
test('a machine without a floor of the kit is refused', () => {
  const json = small((b) => b.box('plinth', [-16, 0, -16], [16, 3, 16], metal()));

  assert.match(check(json, 'floor').join(), /no floor from the kit \(today: plinth\)/);
});
test('a pipe that says nothing is refused', () => {
  const json = small((b) => b.box('steam_pipe', [-2, 0, -2], [2, 20, 2], metal()));

  assert.match(check(json, 'pipes').join(), /steam_pipe: nothing says what goes through/);
});
test('a pipe that does not reach what it names is refused', () => {
  const json = small((b) => { b.box('tank', [-16, 0, -4], [-8, 8, 4], metal()); b.group('pump', [10, 0, 0], () => b.box('pump', [8, 0, -4], [16, 8, 4], metal())); pipe(b, 'line', { path: [[-8, 4, 0], [4, 4, 0]], carries: 'water', from: 'tank', to: 'pump', cause: 'pump' }); });

  assert.match(check(json, 'pipes').join(), /line does not touch pump, where it says it ends/);
});
test('a puff with nothing moving before it is refused', () => {
  const json = example(); json.arffornia.pipes.find((p) => p.name === 'spent').when = [[4, 4.4]];

  assert.match(check(json, 'pipes').join(), /spent lets go at 4\.00 s, but ram does not move/);
});
const arm = (contacts) => small((b) => {
  b.meta.contacts = contacts; b.box('bar', [-1, 0, -1], [1, 20, 1], metal()); b.group('arm', [-10, 10, 0], () => b.box('arm', [-12, 9, 4], [12, 12, 7], metal()));
  b.anim('working', 1, { arm: { position: [[0, [0, 0, 0]], [0.01, [0, 0, -12]], [0.02, [0, 0, 0]], [1, [0, 0, 0]]] } });
});
test('an arm that passes through a bar is refused, even between two samples', () => {
  assert.match(check(arm(), 'through').join(), /arm passes .* into bar/);
});
test('a contact that is declared is allowed', () => {
  assert.deepEqual(check(arm([{ a: 'arm', b: 'bar', why: 'a test' }]), 'through'), []);
});
const product = (tracks, joint = {}) => small((b) => {
  b.meta.joints = { ingot: { type: 'free', item: true, why: 'the product', ...joint } }; b.box('table', [-8, 0, -8], [8, 2, 8], metal());
  b.group('ingot', [0, 2, 0], () => b.box('ingot', [-2, 2, -2], [2, 4, 2], metal('st'))); b.anim('working', 2, { ingot: tracks });
});
test('an item that grows in view is refused', () => {
  assert.match(check(product({ scale: [[0, [0.02, 0.02, 0.02]], [1, [1, 1, 1]], [2, [1, 1, 1]]] }), 'item').join(), /ingot grows or shrinks in view/);
});
test('an item that pops up in the open is refused', () => {
  assert.match(check(product({ scale: [[0, [0.02, 0.02, 0.02]], [0.9875, [0.02, 0.02, 0.02]], [1, [1, 1, 1]], [2, [1, 1, 1]]] }), 'item').join(), /ingot appears in view/);
});
const down = (fn) => ({ position: keysOf((t) => [0, 14 - 14 * fn(t), 0], 0, 1).concat([[2, [0, 0, 0]]]) });
test('an item that falls at a constant speed is refused', () => {
  assert.match(check(product(down((t) => t)), 'item').join(), /without speeding up/);
});
test('an item that speeds up as it falls is accepted', () => {
  assert.deepEqual(check(product(down((t) => t * t)), 'item'), []);
});
test('an item lowered by the machine is accepted when the joint says so', () => {
  assert.deepEqual(check(product(down((t) => t), { carried: [[0, 1]] }), 'item'), []);
});
for (const closing of ['curtain', 'flap']) for (const face of ['south', 'east', 'north', 'west']) test(`the ${closing} exit facing ${face} makes its item out of sight and clears its own parts`, () => {
  const o = { ...OUT, face, cell: [0, 0], closing }, json = small((b) => { itemExit(b, 'out', o); b.anim('working', 6, exitTracks(b, 'out', o, { L: 6, t0: 1, gone: 5 })); });

  assert.deepEqual([...check(json, 'item'), ...check(json, 'through')], []);
});
