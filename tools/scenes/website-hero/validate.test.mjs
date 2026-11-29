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

function validate(edit) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hero-'));
  const file = path.join(dir, 'factory.js');
  let src = SCENE;
  if (edit) { assert.ok(src.includes(edit[0]), `fixture text not found: ${edit[0]}`); src = src.replace(edit[0], edit[1]); }
  fs.writeFileSync(file, src);
  const r = spawnSync(process.execPath, [path.join(HERE, 'validate.mjs')], { env: { ...process.env, FACTORY: file }, encoding: 'utf8' });
  fs.rmSync(dir, { recursive: true });
  return { code: r.status, out: r.stdout + r.stderr };
}

test('validate passes the committed scenes', () => {
  const { code, out } = validate();

  assert.equal(code, 0, out);
});

test('validate fails when an arm drops where there is no container', () => {
  const { code, out } = validate(["{ at: [9, 6], icon: 'minecraft_chest' },", '']);

  assert.equal(code, 1);
  assert.match(out, /target: arm_out_n@9,7 drops onto nothing/);
});

test('validate fails when an arm picks from a block that is not a container', () => {
  const { code, out } = validate(["{ at: [13, 3], icon: 'minecraft_barrel' },", "{ at: [13, 3], icon: 'minecraft_coal_block' },"]);

  assert.equal(code, 1);
  assert.match(out, /target: arm_coal_x@12,3 picks from minecraft_coal_block@13,3 .* not a container/);
});

test('validate fails when a drop target falls outside what the website shows', () => {
  const { code, out } = validate(["u: 0.08, at: [9.2, 4.0, 1.1], to: [0.71, 0.47]", "u: 0.08, at: [9.2, 4.0, 1.1], to: [0.71, 0.75]"]);

  assert.equal(code, 1);
  assert.match(out, /framing: target block 9,6 is \d+ px past the bottom of the clear area at 1920x749/);
});

test('validate fails when smoke does not leave the chimney opening', () => {
  const { code, out } = validate(["smoke: [{ at: [6.75, 5.375, 2.65625]", "smoke: [{ at: [6.5, 5.6, 2.55]"]);

  assert.equal(code, 1);
  assert.match(out, /smoke: smoke leaves \(6\.50, 5\.60, 2\.55\), the top of flue_cap is at \(6\.75, 5\.38, 2\.66\)/);
});
