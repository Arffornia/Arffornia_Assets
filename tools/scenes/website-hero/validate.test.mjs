// The hero gate fails on each class of bug the owner reported, and passes on the committed scene.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCENE = fs.readFileSync(path.join(HERE, 'factory.js'), 'utf8');
const PARTS = path.resolve(HERE, '../../../scenes/website-hero/parts');

function validate(edit, { part } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hero-'));
  const file = path.join(dir, 'factory.js');
  let src = SCENE;
  if (edit) { assert.ok(src.includes(edit[0]), `fixture text not found: ${edit[0]}`); src = src.replace(edit[0], edit[1]); }
  fs.writeFileSync(file, src);
  const env = { ...process.env, FACTORY: file };
  if (part) { // a modified copy of one arm model
    const models = path.join(dir, 'parts'); fs.cpSync(PARTS, models, { recursive: true });
    const p = path.join(models, `${part.id}.bbmodel`); fs.writeFileSync(p, JSON.stringify(part.edit(JSON.parse(fs.readFileSync(p, 'utf8')))));
    env.MODELS = models;
  }
  const r = spawnSync(process.execPath, [path.join(HERE, 'validate.mjs')], { env, encoding: 'utf8' });
  fs.rmSync(dir, { recursive: true });
  return { code: r.status, out: r.stdout + r.stderr };
}

test('validate passes the committed scenes', () => {
  const { code, out } = validate();

  assert.equal(code, 0, out);
});

test('validate fails when an arm drops where there is no container', () => {
  const { code, out } = validate(["{ at: [9, 6], block: 'minecraft_chest' },", '']);

  assert.equal(code, 1);
  assert.match(out, /target: arm_out_n@9,7 drops onto nothing/);
});

test('validate fails when an arm picks from a block that is not a container', () => {
  const { code, out } = validate(["{ at: [12, 3], block: 'minecraft_barrel' },", "{ at: [12, 3], block: 'minecraft_crafting_table' },"]);

  assert.equal(code, 1);
  assert.match(out, /target: arm_coal_x@11,3 picks from minecraft_crafting_table@12,3 .* not a container/);
});

test('validate fails when a drop target falls outside what the website shows', () => {
  const { code, out } = validate(['u: 0.092, at: [9.2, 4.0, 1.1], to: [0.71, 0.499]', 'u: 0.092, at: [9.2, 4.0, 1.1], to: [0.71, 0.75]']);

  assert.equal(code, 1);
  assert.match(out, /framing: target block 9,6 is \d+ px past the bottom of the clear area at 1920x749/);
});

test('validate fails when smoke does not leave the chimney opening', () => {
  const { code, out } = validate(['smoke: [{ at: [6.75, 5.375, 2.65625]', 'smoke: [{ at: [6.5, 5.6, 2.55]']);

  assert.equal(code, 1);
  assert.match(out, /smoke: smoke leaves \(6\.50, 5\.60, 2\.55\), the top of flue_cap is at \(6\.75, 5\.38, 2\.66\)/);
});

test('validate fails when an arm base has no floor tile under it', () => {
  const { code, out } = validate(["floor: (x, y) => ((x + y) % 5 === 0 ? 'minecraft_mud_bricks' : 'minecraft_packed_mud'),", "floor: (x, y) => (x === 11 && y === 3 ? null : (x + y) % 5 === 0 ? 'minecraft_mud_bricks' : 'minecraft_packed_mud'),"]);

  assert.equal(code, 1);
  assert.match(out, /support: arm_coal_x@11,3 base stands on no floor/);
});

test('validate fails when an arm base hovers above its model floor', () => {
  const lift = (m) => { const base = m.elements.find((e) => e.name === 'base'); base.from[1] += 2; base.to[1] += 2; return m; };

  const { code, out } = validate(null, { part: { id: 'arm_coal_x', edit: lift } });

  assert.equal(code, 1);
  assert.match(out, /support: arm_coal_x@11,3 base starts 2\.0 px above its model floor: it hovers/);
});

test('validate fails when an arm shares its cell with a block', () => {
  const { code, out } = validate(["{ at: [12, 3], block: 'minecraft_barrel' },", "{ at: [12, 3], block: 'minecraft_barrel' }, { at: [11, 3], block: 'minecraft_barrel' },"]);

  assert.equal(code, 1);
  assert.match(out, /support: arm arm_coal_x@11,3 and minecraft_barrel@11,3 share cell 11,3/);
});

test('validate fails when a stacked block has nothing under it', () => {
  const { code, out } = validate(["{ at: [1, 0, 1], block: 'create_fluid_tank_top' }", "{ at: [3, 0, 1], block: 'create_fluid_tank_top' }"]);

  assert.equal(code, 1);
  assert.match(out, /support: create_fluid_tank_top@3,0,1 floats: nothing under it/);
});

test('validate fails when a flat item sprite is placed as a block', () => {
  const { code, out } = validate(["{ at: [5, 7], block: 'minecraft_lantern' },", "{ at: [5, 7], block: 'item_coal' },"]);

  assert.equal(code, 1);
  assert.match(out, /model: item_coal \(first at 5,7,0\) is a flat item sprite/);
});

test('validate fails when the scene draws an inventory icon', () => {
  const { code, out } = validate(["{ at: [5, 7], block: 'minecraft_lantern' },", "{ at: [5, 7], block: 'minecraft_lantern', icon: 'minecraft_lantern' },"]);

  assert.equal(code, 1);
  assert.match(out, /model: the scene still names inventory icons/);
});

test('validate fails when an arm carries another item than its belt', () => {
  const { code, out } = validate(["item: 'raw_iron', next: { seq: 'arm_loader_kiln'", "item: 'raw_copper', next: { seq: 'arm_loader_kiln'"]);

  assert.equal(code, 1);
  assert.match(out, /model: arm_in@11,1 carries .*item_raw_iron.*, its line carries raw_copper/);
});

test('validate fails when the day room places a flat item sprite as a block', () => {
  const { code, out } = validate(["pillar: 'minecraft_stripped_birch_log', lamp: 'minecraft_glass'", "pillar: 'minecraft_stripped_birch_log', lamp: 'item_coal'"]);

  assert.equal(code, 1);
  assert.match(out, /model: day room: item_coal \(first at \d+,-1,2\) is a flat item sprite/);
});

test('validate fails when an arm base has no floor tile under it in the day room', () => {
  const { code, out } = validate(["day: { floor: (x, y) => ((x * 3 + y) % 7 === 0 ? 'minecraft_smooth_stone' : 'minecraft_smooth_sandstone'),", "day: { floor: (x, y) => (x === 11 && y === 3 ? null : (x * 3 + y) % 7 === 0 ? 'minecraft_smooth_stone' : 'minecraft_smooth_sandstone'),"]);

  assert.equal(code, 1);
  assert.match(out, /support: day room: arm_coal_x@11,3 base stands on no floor/);
});
