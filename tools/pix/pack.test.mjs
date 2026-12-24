import test from 'node:test';
import assert from 'node:assert/strict';
import { Model } from '../da/kit.mjs';
import { brick, floor, port } from './kit.mjs';
import { pack } from './pack.mjs';
import { readPng } from './png.mjs';

const built = () => { const b = new Model('t', { kind: 'machine', status: 'concept', texelsPerBlock: 16, footprint: [3, 3], height: 3 }); floor(b, 'floor'); brick(b, 'wall', { from: [-15, 3, -15], to: [15, 27, 15] }); port(b, 'fire', { kind: 'firebox', face: 'south', cell: [1, 0] }); return b.build(); };
const texels = (img, [u0, v0, u1, v1]) => { const w = Math.abs(u1 - u0), h = Math.abs(v1 - v0), out = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = ((v0 < v1 ? v0 + y : v0 - 1 - y) * img.w + (u0 < u1 ? u0 + x : u0 - 1 - x)) * 4; out.push(img.data.subarray(o, o + 4).join()); } return out; };

test('a packed model shows the same texels and the same glow on every face, in a smaller texture', () => {
  const { bbmodel, texPng, glowPng } = built();

  const r = pack(bbmodel, texPng, glowPng);

  assert.ok(r.after[0] * r.after[1] < r.before[0] * r.before[1], `${r.before} to ${r.after}`);
  for (const [was, is] of [[texPng, r.texture], [glowPng, r.glowmask]].map((p) => p.map(readPng))) for (const [i, el] of bbmodel.elements.entries()) for (const [face, f] of Object.entries(el.faces)) {
    if (f.texture === null) continue;
    assert.deepEqual(texels(is, r.json.elements[i].faces[face].uv), texels(was, f.uv), `${el.name}.${face}`);
  }
});
test('UVs made for another texture size are refused', () => {
  const { bbmodel, texPng, glowPng } = built(); bbmodel.resolution.width *= 2;

  assert.throws(() => pack(bbmodel, texPng, glowPng), /UVs are for/);
});
test('a glow mask of another size is refused', () => {
  const { bbmodel, texPng } = built(), small = new Model('s', { kind: 'machine', status: 'concept', texelsPerBlock: 16, footprint: [1, 1], height: 1, atlasMin: 16 }); floor(small, 'floor');

  assert.throws(() => pack(bbmodel, texPng, small.build().glowPng), /glow mask/);
});
