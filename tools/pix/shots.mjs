#!/usr/bin/env node
// Still frames of a built pix machine for reviews: a turntable and named moments of its working loop.
//   node tools/pix/shots.mjs <id> [--anim working] [--size 900] [--pitch 28]
//        [--turn 8] [--at name=t[@yaw],...] -> out/pix/<id>/shots/
// No glow and no bloom: the frames show the painted textures as the game does without shaders.
import fs from 'node:fs';
import path from 'node:path';
import { openViewer } from '../view/driver.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const args = process.argv.slice(2);
const id = args[0];
const opt = (k, d) => { const i = args.indexOf(`--${k}`); return i > 0 ? args[i + 1] : d; };
if (!id) { console.error('usage: shots.mjs <id> [--anim a] [--size px] [--pitch deg] [--turn n] [--at name=t[@yaw],...]'); process.exit(2); }
const dir = path.join(ROOT, 'concepts/pix', id);
const model = JSON.parse(fs.readFileSync(path.join(dir, `${id}.bbmodel`), 'utf8'));
const glowmask = `data:image/png;base64,${fs.readFileSync(path.join(dir, `${id}_glowmask.png`)).toString('base64')}`;
const anim = opt('anim', 'working'), size = Number(opt('size', 900)), pitch = Number(opt('pitch', 28)), turn = Number(opt('turn', 8));
const at = (opt('at', '') || '').split(',').filter(Boolean).map((s) => { const [name, rest] = s.split('='); const [t, yaw] = rest.split('@'); return { name, t: Number(t), yaw: yaw === undefined ? 22 : Number(yaw) }; });
const out = path.join(ROOT, 'out/pix', id, 'shots'); fs.mkdirSync(out, { recursive: true });
const base = { mode: 'hero', model, glowmask, anim, glow: 0, bloom: 0, player: false, size: [size, size], pitch };
const v = await openViewer();
try {
  for (let k = 0; k < turn; k++) {
    const yaw = (22 + (360 * k) / turn) % 360;
    const r = await v.render({ ...base, yaw, t: 4.05 });
    fs.writeFileSync(path.join(out, `turn_${String(k).padStart(2, '0')}_${Math.round(yaw)}.png`), r.frames[0]);
  }
  for (const s of at) {
    const r = await v.render({ ...base, yaw: s.yaw, t: s.t });
    fs.writeFileSync(path.join(out, `${s.name}.png`), r.frames[0]);
  }
} finally { await v.close(); }
console.log(path.relative(ROOT, out));
