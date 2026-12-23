// node --test tools/pix/
import test from 'node:test';
import assert from 'node:assert/strict';
import { Model } from '../da/kit.mjs';
import { blockPart } from './blockpart.mjs';

for (const block of ['firebox', 'item_input_port', 'item_output_port', 'fluid_output_port', 'fluid_input_port', 'energy_input_port', 'kinetic_input_port_gear']) {
  test(`blockPart places the whole ${block}`, () => {
    const b = new Model('t', { kind: 'machine', status: 'concept', texelsPerBlock: 16, footprint: [3, 3], height: 3 });

    blockPart(b, 'port_x', block, 'east', [16, 8, 0]);

    assert.ok(b.build());
  });
}
