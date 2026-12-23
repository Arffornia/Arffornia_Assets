// node --test tools/pix/
import test from 'node:test';
import assert from 'node:assert/strict';
import { Model } from '../da/kit.mjs';
import { blockPart, blockTexture } from './blockpart.mjs';
import fs from 'node:fs';
import { readPng } from './png.mjs';

const PACK = new URL('../../concepts/hand-blocks/ingame/pack/assets/arffornia/models/block/', import.meta.url);
const reader = (json) => { const img = readPng(Buffer.from(json.textures[0].source.slice(22), 'base64')); return (f, s, t) => { const at = (a, b, k) => Math.floor(Math.min(a, b) + k * Math.abs(b - a)), i = (at(f.uv[1], f.uv[3], t) * img.w + at(f.uv[0], f.uv[2], s)) * 4; return [...img.data.slice(i, i + 3)]; }; };

for (const block of ['firebox', 'item_input_port', 'item_output_port', 'fluid_output_port', 'fluid_input_port', 'energy_input_port', 'kinetic_input_port_gear']) {
  test(`blockPart shows every face of ${block} with the pixels of its own texture`, () => {
    const b = new Model('t', { kind: 'machine', status: 'concept', texelsPerBlock: 16, footprint: [3, 3], height: 3 });

    blockPart(b, 'port_x', block, 'north', [0, 8, 0]);

    const json = b.build().bbmodel, texel = reader(json), source = JSON.parse(fs.readFileSync(new URL(`${block}.json`, PACK), 'utf8')); let seen = 0;
    source.elements.forEach((el, i) => { const mine = json.elements.find((e) => e.name === `port_x#${i + 1}`); for (const [face, { uv, texture }] of Object.entries(el.faces)) {
      const t = blockTexture(source.textures[texture.slice(1)].split('/').pop()), u = (uv[0] + 0.5 * (uv[2] - uv[0]) + 0.01) / 16, v = (uv[1] + 0.5 * (uv[3] - uv[1]) + 0.01) / 16, k = (Math.floor(v * t.h) * t.w + Math.floor(u * t.w)) * 4;
      if (Number.isInteger(Math.abs(uv[2] - uv[0]) / 2) || Number.isInteger(Math.abs(uv[3] - uv[1]) / 2)) continue; // the middle falls between two pixels
      seen++; assert.deepEqual(texel(mine.faces[face], 0.5, 0.5), [...t.data.slice(k, k + 3)], `${mine.name} ${face}`);
    } });
    assert.ok(seen > 0);
  });
}
