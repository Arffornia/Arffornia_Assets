// node --test tools/lint/: each rule of the kit passes on the example machine and catches its defect
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Model, png } from '../da/kit.mjs';
import { BRICKS, brick, chimney, exitTracks, fireTracks, floor, itemExit, keysOf, metal, pipe, port, shades } from '../pix/kit.mjs';
import * as corner from '../pix/machines/kit_corner.mjs';
import { readPng } from '../pix/png.mjs';
import { lintModel } from './checks.mjs';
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
test('a turned part of the kit whose pivot was moved is refused', () => {
  const json = example(), turned = json.elements.find((e) => e.name.startsWith('port_') && e.rotation?.some(Boolean)) || json.elements.find((e) => e.name.startsWith('chimney') && e.rotation?.some(Boolean)); turned.origin[0] += 2;

  assert.match(check(json, 'copy').join(), new RegExp(`but ${turned.name} was moved`));
});
test('a cube added by hand under the name of a kit part is refused', () => {
  const extra = (name) => { const json = example(), e = structuredClone(json.elements.find((q) => q.name === 'port_ore#22')); e.name = name; e.uuid = `extra-${name}`; e.from = [-2, 40, -2]; e.to = [2, 44, 2]; json.elements.unshift(e); json.outliner.push(e.uuid); return check(json, 'copy').join(); };

  for (const name of ['port_ore#99', 'port_ore#22', 'port_ore']) assert.match(extra(name), /port_ore.* is not a cube the kit makes/, name);
});
test('the ore that lies behind the port called ore, and a shelf beside it, are parts of the machine', () => {
  const json = small((b) => { port(b, 'ore', { kind: 'energy_in', face: 'south', cell: [0, 0] }); b.box('ore_shelf', [-8, 0, -8], [8, 3, -6], metal()); b.box('ore#1', [-2, 0, -2], [2, 3, 2], metal()); });

  assert.deepEqual(check(json, 'copy'), []);
});
test('a brick with the colour of another brick, or of the mortar, is refused', () => {
  const repaint = (colour) => {
    const json = example(), tex = json.textures[0], img = readPng(Buffer.from(tex.source.slice(22), 'base64')), [x, y] = json.elements.find((e) => e.name === 'hearth#1').faces.south.uv, data = new Uint8Array(img.data);
    data.set([1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16)), (y * img.w + x) * 4); tex.source = `data:image/png;base64,${png(img.w, img.h, data).toString('base64')}`;
    return check(json, 'brick').join();
  };
  const { palette = 'orange' } = example().arffornia.masonry.find((w) => w.name === 'hearth'), { tones, mortar } = BRICKS[palette];
  const all = tones.flat(), refused = all.filter((tone) => /hearth: 1 of \d+ bricks show a colour that is not theirs/.test(repaint(shades(tone)[2])));

  assert.equal(refused.length, all.length - 1);
  assert.match(repaint(shades(mortar)[1]), /hearth: 1 of \d+ bricks/);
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
test('a chimney that smokes with its fire out is refused', () => {
  const json = make('kit_corner', structuredClone(corner.meta), corner.build); for (const a of json.animations) for (const [id, bone] of Object.entries(a.animators)) if (/^fire_/.test(bone.name)) delete a.animators[id];

  assert.match(check(json, 'pipes').join(), /chimney smokes at .* the flames of fire stand still/);
});
for (const key of ['carries', 'from', 'to', 'cause']) test(`a pipe that does not say its ${key} is refused`, () => {
  const json = example(); delete json.arffornia.pipes.find((p) => p.name === 'main')[key];

  assert.match(check(json, 'pipes').join(), new RegExp(`pipe main does not say its ${key}`));
});
test('a cause that never moves is refused', () => {
  const json = example(); json.arffornia.pipes.find((p) => p.name === 'main').cause = 'deck';

  assert.match(check(json, 'pipes').join(), /its cause deck is not a moving part/);
});
test('an open end that lets nothing out is refused', () => {
  const json = example(); json.arffornia.fx = json.arffornia.fx.filter((f) => f.id !== 'spent_steam');

  assert.match(check(json, 'pipes').join(), /spent opens to the air but nothing ever comes out/);
});
test('brickwork painted by hand is refused', () => {
  const json = small((b) => b.box('stove', [-12, 0, -6], [12, 15, 6], { paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.put(x, y, y % 3 === 2 || (x + (Math.floor(y / 3) % 2) * 3) % 6 === 0 ? [50, 22, 14] : x % 4 ? [178, 92, 54] : [150, 70, 40]); } }));

  assert.match(check(json, 'brick').join(), /brick painted by hand on stove/);
});
test('a part of the kit repainted by hand is refused', () => {
  const json = example(), tex = json.textures[0], img = readPng(Buffer.from(tex.source.slice(22), 'base64')), [x, y] = json.elements.find((e) => e.name === 'dial#1').faces.up.uv, data = new Uint8Array(img.data);
  data.set([1, 2, 3, 255], (Math.min(y, img.h - 1) * img.w + x) * 4); tex.source = `data:image/png;base64,${png(img.w, img.h, data).toString('base64')}`;

  assert.match(check(json, 'copy').join(), /dial says it comes from the kit, but dial#1 was repainted/);
});
test('an item keeps the old respawn check on a model without the kit', () => {
  const json = small((b) => { b.meta.joints = { ingot: { type: 'free', item: true, respawn: true, why: 'the product' } }; b.box('table', [-8, 0, -8], [8, 2, 8], metal()); b.group('ingot', [0, 5, 0], () => b.box('ingot', [-6, 2, -6], [6, 8, 6], metal('st'))); b.anim('working', 2, { ingot: { scale: [[0, [0.02, 0.02, 0.02]], [0.9875, [0.02, 0.02, 0.02]], [1, [1, 1, 1]], [1.9, [1, 1, 1]], [2, [0.02, 0.02, 0.02]]] } }); });

  assert.match(lintModel(json, rules, { id: 'small' }).findings.map((f) => f.msg).join(), /respawns .* while visible/);
});
test('brickwork by hand is refused even when its name starts like a part of the kit', () => {
  const json = small((b) => { port(b, 'stove', { kind: 'firebox', face: 'south', cell: [0, 0] }); b.box('stove_wall', [0, 0, -12], [16, 15, -2], { paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.put(x, y, y % 3 === 2 || (x + (Math.floor(y / 3) % 2) * 3) % 6 === 0 ? [50, 22, 14] : [178, 92, 54]); } }); });

  assert.match(check(json, 'brick').join(), /by hand on stove_wall/);
});
test('a shaft is not a pipe, and a waiver with its reason silences the rule', () => {
  const json = small((b) => { b.box('main_shaft', [-8, 4, -1], [8, 6, 1], metal()); b.box('flue_rack', [-8, 0, 4], [8, 3, 6], metal()); b.meta.lint = { allow: [{ a: 'flue_rack', check: 'kit-pipes', why: 'a rack for flue brushes' }] }; });

  assert.deepEqual(check(json, 'pipes'), []);
});
test('a shaft that turns about any axis counts as a cause that moves', () => {
  for (const axis of [0, 1, 2]) {
    const json = small((b) => { b.group('shaft', [0, 4, 0], () => b.box('shaft', [-2, 2, -2], [2, 6, 2], metal())); pipe(b, 'line', { path: [[0, 6, 0], [0, 14, 0]], carries: 'steam', from: 'shaft', to: 'air', cause: 'shaft', when: [[1, 1.5]] }); b.meta.fx = [{ kind: 'steam', at: [0, 14, 0] }]; b.anim('working', 2, { shaft: { rotation: [[0, [0, 0, 0]], [2, [0, 1, 2].map((k) => (k === axis ? 360 : 0))]] } }); });

    assert.deepEqual(check(json, 'pipes'), []);
  }
});
test('a chimney over a fire lit part of the time passes when it says when', () => {
  const json = small((b) => { port(b, 'fire', { kind: 'firebox', face: 'south', cell: [0, 0] }); chimney(b, 'stack', { at: [-8, -5.5], y0: 0, y1: 40, from: 'fire', cause: 'fire', when: [[1.5, 3]] }); b.anim('working', 6, fireTracks('fire', 6, (t) => t > 1 && t < 3)); });

  assert.deepEqual(check(json, 'pipes'), []);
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
test('an item that pops up between two samples is refused', () => {
  assert.match(check(product({ scale: [[0, [0.02, 0.02, 0.02]], [0.996, [0.02, 0.02, 0.02]], [1.008, [1, 1, 1]], [2, [1, 1, 1]]] }), 'item').join(), /ingot (appears|grows or shrinks) in view/);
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
const vented = (turn) => small((b) => { b.group('shaft', [0, 4, 0], () => b.box('shaft', [-2, 2, -2], [2, 6, 2], metal())); pipe(b, 'line', { path: [[0, 6, 0], [0, 14, 0]], carries: 'steam', from: 'shaft', to: 'air', cause: 'shaft', when: [[1, 1.5]] }); b.meta.fx = [{ kind: 'steam', at: [0, 14, 0] }]; b.anim('working', 2, { shaft: { rotation: turn } }); });
test('a centred part that turns slowly counts as a cause that moves', () => {
  for (const axis of [0, 1, 2]) assert.deepEqual(check(vented([[0, [0, 0, 0]], [2, [0, 1, 2].map((k) => (k === axis ? 60 : 0))]]), 'pipes'), []);
});
test('a centred part that stands still is not a cause', () => {
  assert.match(check(vented([[0, [0, 30, 0]], [2, [0, 30, 0]]]), 'pipes').join(), /line lets go at 1\.00 s, but shaft does not move/);
});
test('a part that moved only long before the puff is not a cause', () => {
  const json = vented([[0, [0, 0, 0]], [0.4, [0, 60, 0]], [2, [0, 60, 0]]]); json.arffornia.pipes[0].when = [[1.6, 1.9]];

  assert.match(check(json, 'pipes').join(), /shaft does not move in the second before/);
});
const named = (name) => check(small((b) => b.box(name, [-8, 4, -1], [8, 6, 1], metal())), 'pipes').join();
for (const name of ['main', 'main#1', 'steam_main', 'outlet', 'steam_outlet', 'feed', 'feed2', 'water_feed', 'water_feed#3', 'branch', 'safety', 'ex', 'mains', 'steam_mains', 'outlets', 'feeds', 'branches', 'pipes', 'steam_pipes', 'vents', 'ducts', 'tubes', 'flues', 'chimneys', 'exhausts', 'stacks', 'risers', 'manifolds', 'main_run', 'safety_lip']) test(`a part called ${name} is taken for a pipe`, () => {
  assert.match(named(name), /nothing says what goes through/);
});
for (const name of ['main_shaft', 'mainframe', 'domain', 'feeder', 'feed_table', 'branch_shelf', 'safety_rail', 'exit', 'index', 'stacker']) test(`a part called ${name} is not taken for a pipe`, () => {
  assert.equal(named(name), '');
});
const waiverNotes = (allow, build = () => {}) => lintModel(small((b) => { port(b, 'ore', { kind: 'energy_in', face: 'south', cell: [0, 0] }); build(b); b.meta.lint = { allow: [...(b.meta.lint?.allow || []), ...allow] }; }), rules, { id: 'small' }).findings.map((f) => f.msg).filter((m) => /^waiver .* matches nothing/.test(m));
test('a waiver that silences the pipe rule is not reported as unused', () => {
  assert.deepEqual(waiverNotes([{ a: 'flue_rack', check: 'kit-pipes', why: 'a rack for flue brushes' }], (b) => b.box('flue_rack', [-8, 0, -4], [8, 3, -2], metal())), []);
});
test('a waiver of the pipe rule that silences nothing is still reported', () => {
  assert.deepEqual(waiverNotes([{ a: 'crate', check: 'kit-pipes', why: 'not needed' }], (b) => b.box('crate', [-8, 0, -4], [8, 3, -2], metal())), ['waiver crate / * matches nothing: remove it.']);
});
test('a waiver that lets a clip through is not reported as unused', () => {
  const swing = (b) => { b.box('bar', [-1, 0, -13], [1, 20, -11], metal()); b.group('arm', [-10, 10, -10], () => b.box('arm', [-12, 9, -8], [12, 12, -5], metal())); b.anim('working', 1, { arm: { position: [[0, [0, 0, 0]], [0.01, [0, 0, -12]], [0.02, [0, 0, 0]], [1, [0, 0, 0]]] } }); };

  assert.deepEqual(waiverNotes([{ a: 'arm', b: 'bar', check: 'clip', why: 'a test' }], swing), []);
});
test('an exhaust that names a clip the machine does not have is refused', () => {
  const json = example(); json.arffornia.pipes.find((p) => p.name === 'spent').clips = ['blocked'];

  assert.match(check(json, 'pipes').join(), /spent .* clip blocked/);
});
const cut = (more = () => {}) => small((b) => { port(b, 'tar', { kind: 'fluid_in', face: 'north', cell: [0, 0], depth: 7 }); more(b); });
test('a cut port of a kind the kit does not know is a finding, not a crash', () => {
  const json = cut(); json.arffornia.kit[0].o.kind = 'nope';

  assert.match(check(json, 'copy').join(), /the kit refuses port/);
});
test('a cut port whose depth was made too small by hand is refused', () => {
  const json = cut(); json.arffornia.kit[0].o.depth = 4;

  assert.match(check(json, 'copy').join(), /the kit refuses port tar: depth 4 is neither 16, the whole block, nor between 7 and 10.6/);
});
test('a cut port that lost the plate behind it is refused', () => {
  const json = cut(); json.elements = json.elements.filter((e) => e.name !== 'port_tar#0');

  const found = check(json, 'ports').join();

  assert.match(found, /tar: [\d.]+% of its front is not the block/); assert.match(found, /the player sees through it/);
});
test('a cube inside the drawn part of a cut port is refused, and one behind it is not', () => {
  const inside = cut((b) => b.box('rod', [-10, 6, -13], [-6, 10, -4], metal())), behind = cut((b) => b.box('rod', [-10, 6, -9], [-6, 10, -4], metal()));

  assert.match(check(inside, 'ports').join(), /rod goes 4\.0 px into the 7 px/); assert.deepEqual(check(behind, 'ports'), []);
});
test('a part that moves through the drawn part of a cut port is refused', () => {
  const json = cut((b) => { b.group('arm', [-8, 8, -4], () => b.box('arm#1', [-10, 6, -8], [-6, 10, -4], metal())); b.anim('working', 1, { arm: { position: [[0, [0, 0, 0]], [0.5, [0, 0, -5]], [1, [0, 0, 0]]] } }); });

  assert.match(check(json, 'ports').join(), /arm#1 goes [\d.]+ px into the 7 px that are drawn \(working/);
});

const smoking = (tracks, when) => { const b = new Model('small', { kind: 'machine', status: 'concept', footprint: [2, 2], height: 3, density: true }); floor(b, 'floor', { holes: [[1, 1]] }); port(b, 'fire', { kind: 'firebox', face: 'south', cell: [1, 0] }); brick(b, 'hearth', { from: [1, 3, -13], to: [15, 15, -0.1] }); chimney(b, 'stack', { at: [8, -8], y0: 15, y1: 44, w: 8, foot: false, from: 'hearth', cause: 'fire', when }); b.anim('working', 4, tracks); return JSON.parse(JSON.stringify(b.build().bbmodel)); };
test('smoke above a fire that burns is accepted although no mechanism moves', () => {
  assert.deepEqual(check(smoking(fireTracks('fire', 4)), 'pipes'), []);
});
test('smoke above flames that stand still is refused', () => {
  assert.match(check(smoking({ stub: { position: [[0, [0, 0, 0]], [4, [0, 0, 0]]] } }), 'pipes').join(), /flames of fire stand still/);
});
test('smoke that goes on long after the fire went out is refused, smoke that stops with it is not', () => {
  const lit = fireTracks('fire', 4, (t) => t < 1.5);

  assert.match(check(smoking(lit, [[0.5, 3.5]]), 'pipes').join(), /stack smokes at .* fire has not burned/); assert.deepEqual(check(smoking(lit, [[0.5, 2]]), 'pipes'), []);
});
const contactNotes = (contacts, build = () => {}) => lintModel(small((b) => { b.meta.contacts = contacts; port(b, 'ore', { kind: 'energy_in', face: 'south', cell: [0, 0] }); build(b); }), rules, { id: 'small' }).findings.filter((f) => f.check === 'meta' && /^contact/.test(f.msg)).map((f) => `${f.level} ${f.msg}`);
test('a declared contact that matches nothing is reported', () => {
  assert.deepEqual(contactNotes([{ a: 'arm', b: 'rod', why: 'a test' }]), ['warn contact arm / rod matches nothing: remove it.']);
});
test('a declared contact that lets a part through is not reported', () => {
  const swing = (b) => { b.box('bar', [-1, 0, -13], [1, 20, -11], metal()); b.group('arm', [-10, 10, -10], () => b.box('arm', [-12, 9, -8], [12, 12, -5], metal())); b.anim('working', 1, { arm: { position: [[0, [0, 0, 0]], [0.5, [0, 0, -5]], [1, [0, 0, 0]]] } }); };

  assert.deepEqual(contactNotes([{ a: 'arm', b: 'bar', why: 'a test' }], swing), []);
});
test('a contact that a part of the kit declares itself is never reported', () => {
  assert.deepEqual(contactNotes([], (b) => itemExit(b, 'out', { face: 'north', cell: [1, 0] })), []);
});
