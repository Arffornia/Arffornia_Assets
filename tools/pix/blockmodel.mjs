#!/usr/bin/env node
// A one-block pixel model as a vanilla Minecraft block model (JSON + texture), for blocks the mod draws without
// GeckoLib (the Space Elevator console). The kit builds with the front towards +z; vanilla blockstates turn a
// model whose front is north, so the model is turned 180 degrees about the block's vertical axis.
//   node tools/pix/blockmodel.mjs <id> --texture <namespace:path> [--max-height <px>] [--only a,b | --except a,b]
//                                 [--name <file>] [--out <dir>]
// --max-height also checks that every corner, rotated, stays in x and z 0..16 and y 0..<px> (the block's collision).
// --only / --except keep or drop parts by name, so a moving part the mod draws with a renderer gets its own model.
// Writes <out>/<name>.json and <out>/<name>.png (name defaults to id, out to out/blockmodel/<id>/).
import fs from 'node:fs';
import path from 'node:path';
import { buildMachine } from './build.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const FLIP = { north: 'south', south: 'north', east: 'west', west: 'east', up: 'up', down: 'down' };
const ANGLES = new Set([-45, -22.5, 0, 22.5, 45]);

export function toBlockModel(bb, texture, o = {}) {
  const [W, H] = [bb.resolution.width, bb.resolution.height];
  // 4 decimals hold every texel edge of an atlas up to 256 px exactly (multiples of 1/16); 3 decimals shifted half of them
  const r = (v) => Math.round(v * 10000) / 10000;
  // kit px (origin at the footprint centre, front +z) to block px (0..16, front north)
  const at = ([x, y, z]) => [r(8 - x), r(y), r(8 - z)];
  const keep = (el) => (!o.only || o.only.includes(el.name)) && !(o.except || []).includes(el.name);
  const kept = bb.elements.filter(keep);
  for (const n of [...(o.only || []), ...(o.except || [])]) if (!bb.elements.some((el) => el.name === n)) throw new Error(`${n}: no such part`);
  const elements = kept.map((el) => {
    const a = at(el.from), b = at(el.to);
    const out = { name: el.name, from: a.map((v, i) => Math.min(v, b[i])), to: a.map((v, i) => Math.max(v, b[i])) };
    const rot = el.rotation || [0, 0, 0];
    const axes = [0, 1, 2].filter((i) => Math.abs(rot[i]) > 1e-6);
    if (axes.length > 1) throw new Error(`${el.name}: vanilla models rotate about one axis only`);
    if (axes.length) {
      const i = axes[0];
      // turning the model about y mirrors x and z, so x and z rotations change sign
      const angle = i === 1 ? rot[i] : -rot[i];
      if (!ANGLES.has(angle)) throw new Error(`${el.name}: vanilla models rotate by multiples of 22.5 degrees up to 45, not ${angle}`);
      out.rotation = { angle, axis: 'xyz'[i], origin: at(el.origin) };
    }
    out.faces = {};
    for (const [face, f] of Object.entries(el.faces || {})) {
      if (!f || f.texture === null || f.texture === undefined || !f.uv) continue;
      const uv = [f.uv[0] * 16 / W, f.uv[1] * 16 / H, f.uv[2] * 16 / W, f.uv[3] * 16 / H].map(r);
      const g = { uv, texture: '#0' };
      // a top or bottom face turns with the model
      const turn = ((f.rotation || 0) + (face === 'up' || face === 'down' ? 180 : 0)) % 360;
      if (turn) g.rotation = turn;
      out.faces[FLIP[face]] = g;
    }
    return out;
  });
  for (const e of elements) for (const v of [...e.from, ...e.to]) if (v < -16 || v > 32) throw new Error(`${e.name}: outside the -16..32 range of vanilla models`);
  if (o.maxHeight) for (const e of elements) for (const p of corners(e)) {
    if (p[0] < -1e-6 || p[0] > 16 + 1e-6 || p[2] < -1e-6 || p[2] > 16 + 1e-6 || p[1] < -1e-6 || p[1] > o.maxHeight + 1e-6) {
      throw new Error(`${e.name}: a corner at [${p.map((v) => v.toFixed(2))}] leaves the block (x and z 0..16, y 0..${o.maxHeight})`);
    }
  }
  return { credit: 'Arffornia_Assets tools/pix/blockmodel.mjs', texture_size: [W, H], textures: { 0: texture, particle: texture }, elements };
}

// the eight corners of an element after its rotation, in block px
function corners(e) {
  const out = [];
  for (const x of [e.from[0], e.to[0]]) for (const y of [e.from[1], e.to[1]]) for (const z of [e.from[2], e.to[2]]) {
    const p = [x, y, z];
    if (e.rotation) {
      const i = 'xyz'.indexOf(e.rotation.axis), a = (e.rotation.angle * Math.PI) / 180, c = e.rotation.origin;
      const [u, v] = [0, 1, 2].filter((k) => k !== i), du = p[u] - c[u], dv = p[v] - c[v];
      // the sense does not matter for the bounds: check both turns
      for (const sgn of [1, -1]) { const q = [...p]; q[u] = c[u] + du * Math.cos(a) - sgn * dv * Math.sin(a); q[v] = c[v] + sgn * du * Math.sin(a) + dv * Math.cos(a); out.push(q); }
    } else out.push(p);
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const args = process.argv.slice(2);
  const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const id = args.find((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--'));
  const texture = opt('--texture');
  if (!id || !texture) { console.error('usage: blockmodel.mjs <id> --texture <namespace:path> [--only a,b | --except a,b] [--name <file>] [--out <dir>]'); process.exit(2); }
  const list = (k) => (opt(k) ? opt(k).split(',') : undefined);
  const name = opt('--name', id);
  const { bbmodel, texPng, findings } = await buildMachine(id);
  const errors = findings.filter((f) => f.level === 'error');
  if (errors.length) { for (const f of errors) console.error(`error ${f.check}: ${f.msg}`); process.exit(1); }
  const out = opt('--out', path.join(ROOT, 'out/blockmodel', id)); fs.mkdirSync(out, { recursive: true });
  const model = toBlockModel(bbmodel, texture, { maxHeight: Number(opt('--max-height', 0)), only: list('--only'), except: list('--except') });
  fs.writeFileSync(path.join(out, `${name}.json`), JSON.stringify(model, null, 2) + '\n');
  fs.writeFileSync(path.join(out, `${name}.png`), texPng);
  console.log(`${name}: ${model.elements.length} elements -> ${path.relative(ROOT, out)}/${name}.json, ${name}.png`);
}
