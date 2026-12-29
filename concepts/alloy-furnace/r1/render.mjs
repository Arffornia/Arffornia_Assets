#!/usr/bin/env node
// Pictures of the four concepts, same cameras and light: node concepts/alloy-furnace/r1/render.mjs <out dir> [ids]
import fs from 'node:fs';
import path from 'node:path';
import { openViewer } from '../../../tools/view/driver.mjs';
import { CONCEPTS } from './concepts.mjs';

const [out, ids] = process.argv.slice(2), VIEWS = { hero: { yaw: 24, pitch: 30, dist: 17.5, target: [0, 1.3, -0.9] }, near: { yaw: 14, pitch: 32, dist: 7, target: [0, 1.5, 0] }, eye: { yaw: -32, pitch: 9, dist: 14, target: [0, 1.5, -0.6] } };
fs.mkdirSync(out, { recursive: true });
const v = await openViewer({ page: 'concepts/vessel-press/stage/stage.html' });
try {
  for (const id of (ids || Object.keys(CONCEPTS).join(',')).split(',')) {
    const parts = CONCEPTS[id](); console.log(id, 'cubes', parts.reduce((s, p) => s + p.cubes, 0), parts.map((p) => p.cubes).join('+'));
    const items = parts.map((p) => ({ model: p.model, at: p.at, yaw: p.yaw, anim: 'working', glowmask: `data:image/png;base64,${p.glow.toString('base64')}` }));
    for (const [name, q] of Object.entries(VIEWS)) { const r = await v.render({ size: [1100, 800], items, fx: false, floorOffset: [0.5, 0.5], sun: -30, players: name === 'near' ? [] : [{ at: [2.6, 3.2], yaw: 200 }], ...q }, [1]); fs.writeFileSync(path.join(out, `${id}_${name}.png`), r.frames[0]); }
  }
  if (!ids) for (const f of ['smelter_beehive_s3', 'assembler']) { // the accepted machines, same light, as the reference
    const model = JSON.parse(fs.readFileSync(`concepts/pix/${f}/${f}.bbmodel`, 'utf8')), mask = `data:image/png;base64,${fs.readFileSync(`concepts/pix/${f}/${f}_glowmask.png`).toString('base64')}`;
    for (const [name, dist] of [['hero', 11], ['near', 6.5]]) { const r = await v.render({ size: [1100, 800], items: [{ model, anim: 'working', glowmask: mask }], fx: false, sun: -30, players: name === 'near' ? [] : [{ at: [2.6, 2.9], yaw: 200 }], yaw: 24, pitch: 28, dist, target: [0, 1.2, 0] }, [1]); fs.writeFileSync(path.join(out, `ref_${f}_${name}.png`), r.frames[0]); }
  }
} finally { await v.close(); }
