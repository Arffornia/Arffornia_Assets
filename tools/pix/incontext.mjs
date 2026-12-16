#!/usr/bin/env node
// Renders a Space Elevator console candidate where the mod places it: the controller cell at the front middle of the
// 19 x 19 footprint (9 blocks in front of the mast axis), with the finished Elevator behind it.
//   node tools/pix/incontext.mjs <console-id> [--views yaw:pitch:dist:dz,...] [--out <dir>]
// dist is the camera distance in blocks; dz moves the aim from the console towards the tower (blocks).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { Model } from '../da/kit.mjs';
import * as P from './pix.mjs';
import { openViewer } from '../view/driver.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const id = args.find((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--'));
if (!id) { console.error('usage: incontext.mjs <console-id>'); process.exit(2); }

const AT = [0, 0, 144];
const elevator = await import(path.join(ROOT, 'tools/pix/machines/space_elevator.mjs'));
const consoleMod = await import(path.join(ROOT, 'tools/pix/machines', `${id}.mjs`));
const b = new Model(`${id}_ctx`, { kind: 'machine', status: 'concept', texelsPerBlock: 16, ...elevator.meta });
elevator.build(b, P);
consoleMod.build(b, P, { at: AT });
const { bbmodel, glowPng } = b.build();

const out = opt('--out', path.join(ROOT, 'out/pix', id)); fs.mkdirSync(out, { recursive: true });
const views = opt('--views', '28:20:4.5:0,-40:16:5:0,0:6:20:6').split(',').map((v) => v.split(':').map(Number));
const v = await openViewer();
const files = [];
try {
  for (const [i, [yaw, pitch, dist, dz]] of views.entries()) {
    const r = await v.render({ size: [1200, 800], mode: 'hero', model: bbmodel, glowmask: `data:image/png;base64,${glowPng.toString('base64')}`, t: 0, yaw, pitch, player: false, target: [AT[0] / 16, 0.7 + dz * 0.35, AT[2] / 16 - dz], dist, glow: 1.0, bloom: 0.12 });
    const f = path.join(out, `context${i + 1}.png`); fs.writeFileSync(f, r.frames[0]); files.push(f);
  }
} finally { await v.close(); }
execFileSync('magick', [...files, '-append', '-resize', '1200x', path.join(out, 'context.jpg')]);
console.log(`${id}: ${files.map((f) => path.relative(ROOT, f)).join(', ')}, context.jpg`);
