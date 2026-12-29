// node --test tools/pix/
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import { Model } from '../da/kit.mjs';
import { blockPart, blockTexture } from './blockpart.mjs';
import { readPng } from './png.mjs';

const PACK = new URL('../../concepts/hand-blocks/ingame/pack/assets/arffornia/models/block/', import.meta.url);
const BLOCKS = ['firebox', 'item_input_port', 'item_output_port', 'fluid_output_port', 'fluid_input_port', 'energy_input_port', 'kinetic_input_port_gear'];

// The expected picture comes from three.js alone (a real rotation, and where BoxGeometry puts its texture), never from the
// turn tables of blockpart.mjs: a mirrored table would agree with itself.
const FACES = ['east', 'west', 'up', 'down', 'south', 'north'];
const layout = (() => {
  const g = new THREE.BoxGeometry(1, 1, 1), at = (i) => new THREE.Vector3().fromBufferAttribute(g.attributes.position, i);
  return Object.fromEntries(FACES.map((name, f) => { const k = f * 4; return [name, { n: new THREE.Vector3().fromBufferAttribute(g.attributes.normal, k), corner: at(k), right: at(k + 1).sub(at(k)), down: at(k + 2).sub(at(k)) }]; }));
})();
const TURNED = { north: ['y', 0], west: ['y', 90], south: ['y', 180], east: ['y', -90], up: ['x', 90] };
const rotation = (face) => { const [axis, deg] = TURNED[face]; return new THREE.Matrix4()[axis === 'y' ? 'makeRotationY' : 'makeRotationX'](THREE.MathUtils.degToRad(deg)); };
const boxOf = (from, to) => { const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to); return { mid: a.clone().add(b).multiplyScalar(0.5), size: b.sub(a) }; };
const pointAt = (face, s, t, { mid, size }) => { const L = layout[face]; return L.corner.clone().addScaledVector(L.right, s).addScaledVector(L.down, t).multiply(size).add(mid); };
const placeOf = (face, p, { mid, size }) => { const L = layout[face], q = p.clone().sub(mid).divide(size).sub(L.corner); return [q.dot(L.right), q.dot(L.down)]; };

for (const block of BLOCKS) for (const front of Object.keys(TURNED)) {
  test(`${block} facing ${front} shows on every face the pixels of its own texture, not mirrored`, () => {
    const b = new Model('t', { kind: 'machine', status: 'concept', texelsPerBlock: 16, footprint: [3, 3], height: 3 }), centre = new THREE.Vector3(0, 8, 0), turn = rotation(front), back = turn.clone().invert();

    blockPart(b, 'port_x', block, front, centre.toArray());

    const json = b.build().bbmodel, img = readPng(Buffer.from(json.textures[0].source.slice(22), 'base64')), k = json.textures[0].width / json.resolution.width, source = JSON.parse(fs.readFileSync(new URL(`${block}.json`, PACK), 'utf8')), wrong = new Set(); let seen = 0;
    source.elements.forEach((el, i) => {
      const mine = json.elements.find((e) => e.name === `port_x#${i + 1}`), box = boxOf(mine.from, mine.to), srcBox = boxOf(el.from, el.to);
      for (const [srcFace, { uv, texture }] of Object.entries(el.faces)) {
        const n = layout[srcFace].n.clone().transformDirection(turn), face = FACES.find((f) => layout[f].n.dot(n) > 0.99), f = mine.faces[face], t = blockTexture(source.textures[texture.slice(1)].split('/').pop());
        const w = Math.round((f.uv[2] - f.uv[0]) * k), h = Math.round((f.uv[3] - f.uv[1]) * k);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          const p = pointAt(face, (x + 0.5) / w, (y + 0.5) / h, box).sub(centre).applyMatrix4(back).addScalar(8), [s, e] = placeOf(srcFace, p, srcBox), u = ((uv[0] + s * (uv[2] - uv[0])) / 16) * t.w, v = ((uv[1] + e * (uv[3] - uv[1])) / 16) * t.h;
          if ([u, v].some((q) => Math.abs(q - Math.round(q)) < 0.02)) continue; // between two pixels
          const got = ((Math.round(f.uv[1] * k) + y) * img.w + Math.round(f.uv[0] * k) + x) * 4, want = (Math.floor(v) * t.w + Math.floor(u)) * 4; seen++;
          if ([0, 1, 2].some((c) => img.data[got + c] !== t.data[want + c])) wrong.add(`${mine.name} ${face}`);
        }
      }
    });

    assert.ok(seen > 0); assert.deepEqual([...wrong], []);
  });
}
