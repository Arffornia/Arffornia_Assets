import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const PACK = path.join(import.meta.dirname, '../../concepts/hand-blocks/v4/pack/assets/arffornia/models/block');

// Minecraft refuses the whole model for one box without a face, and draws the purple checkerboard
test('every box of the hand blocks the mod copies has a face', () => {
  const faceless = fs.readdirSync(PACK).flatMap((f) => (JSON.parse(fs.readFileSync(path.join(PACK, f))).elements || [])
    .flatMap((e, i) => (Object.keys(e.faces).length ? [] : [`${f} box ${i}`])));
  assert.deepEqual(faceless, []);
});
