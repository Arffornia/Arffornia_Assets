#!/usr/bin/env node
// A built model as the game lights it (tools/view/game.js), from fixed places a player stands at.
//   node tools/pix/game-views.mjs <out dir> <file.bbmodel>[,<file.bbmodel>...] [--views near,far] [--t s] [--clip name] [--night] [--size 900x700]
// Writes <out dir>/<file name>_<view>[_night].png. The glow mask <file>_glowmask.png next to the model is used if it exists.
import fs from 'node:fs';
import path from 'node:path';
import { openViewer } from '../view/driver.mjs';

const [out, files] = process.argv.slice(2), opt = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, night = process.argv.includes('--night');
const size = opt('--size', '900x700').split('x').map(Number);
// yaw 0 looks at the south face, 90 at the east one, 180 at the back
const VIEWS = { front: { yaw: 28 }, right: { yaw: 118 }, back: { yaw: 206 }, left: { yaw: 298 }, near: { yaw: 325, pitch: 12, close: true }, nearback: { yaw: 206, pitch: 12, close: true }, far: { yaw: 325, pitch: 6, dist: 10 }, farback: { yaw: 206, pitch: 6, dist: 10 } };
fs.mkdirSync(out, { recursive: true });
const v = await openViewer({ page: 'tools/view/game.html' });
try {
  for (const file of files.split(',')) {
    const model = JSON.parse(fs.readFileSync(file, 'utf8')), mask = file.replace('.bbmodel', '_glowmask.png'), [w, d] = model.arffornia.footprint, h = model.arffornia.height, wide = Math.max(w, d, h);
    for (const name of opt('--views', Object.keys(VIEWS).join(',')).split(',')) {
      const q = VIEWS[name], place = q.close ? { dist: wide * 0.62 + 1.6, target: [0, h * 0.42, 0] } : q.dist ? { dist: q.dist + wide / 2, target: [0, h * 0.5, 0], fov: 40 } : { dist: wide * 1.25 + 1, target: [0, h * 0.47, 0], pitch: 16 };
      const r = await v.render({ size, model, glowmask: fs.existsSync(mask) ? `data:image/png;base64,${fs.readFileSync(mask).toString('base64')}` : undefined, anim: opt('--clip', 'working'), night, ...place, ...q, ...(q.dist ? { dist: place.dist } : {}) }, [Number(opt('--t', '1'))]);
      fs.writeFileSync(path.join(out, `${path.basename(file, '.bbmodel')}_${name}${night ? '_night' : ''}.png`), r.frames[0]);
    }
  }
} finally { await v.close(); }
