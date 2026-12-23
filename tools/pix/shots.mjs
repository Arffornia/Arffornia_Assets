#!/usr/bin/env node
// Player views of a model on true ground: node tools/pix/shots.mjs <file.bbmodel> <outdir> [view,view] [--t s] [--clip name] [--night]
import fs from 'node:fs';
import path from 'node:path';
import { openViewer } from '../view/driver.mjs';

const [file, dir, list] = process.argv.slice(2), opt = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const model = JSON.parse(fs.readFileSync(file, 'utf8')), [w, d] = model.arffornia.footprint, H = model.arffornia.height, far = Math.max(w, d, H + 0.6) * 2.05 + 1.5, mid = H * 0.42;
const mask = file.replace('.bbmodel', '_glowmask.png'), glow = process.argv.includes('--night') && fs.existsSync(mask) ? `data:image/png;base64,${fs.readFileSync(mask).toString('base64')}` : undefined;
const VIEWS = {
  front: { yaw: 28, pitch: 24 }, left: { yaw: -42, pitch: 22 }, back: { yaw: 208, pitch: 24 }, right: { yaw: 118, pitch: 24 }, top: { yaw: 0.01, pitch: 84 }, face: { yaw: 0.01, pitch: 6 },
  eye: { yaw: 14, pitch: 7, dist: 5.6, target: [0, 1.25, 0] }, eyeback: { yaw: 196, pitch: 7, dist: 5.6, target: [0, 1.25, 0] },
  crank: { yaw: -18, pitch: 26, dist: 3.4, target: [-0.45, 1.5, 0.2] }, dies: { yaw: -22, pitch: 30, dist: 3.1, target: [1.1, 1.45, 0.3] }, exit: { yaw: 30, pitch: 18, dist: 3, target: [1.4, 0.7, 0.9] }, wheel: { yaw: 214, pitch: 12, dist: 3.6, target: [-0.9, 1.3, -0.4] }, mesh: { yaw: -30, pitch: 20, dist: 3, target: [-1.4, 0.75, -0.2] }, fire: { yaw: 105, pitch: 14, dist: 3.6, target: [1.7, 1, -0.9] },
  head: { yaw: 70, pitch: 16, dist: 3.4, target: [1.7, 1.4, 0.1] },
};
fs.mkdirSync(dir, { recursive: true });
const v = await openViewer({ page: 'concepts/vessel-press/stage/stage.html' }), times = opt('--t', '3.6').split(',').map(Number), clip = opt('--clip', 'working');
try {
  for (const name of list && !list.startsWith('--') ? list.split(',') : Object.keys(VIEWS)) {
    const q = VIEWS[name], r = await v.render({ size: [1100, 850], items: [{ model, anim: clip, glow }], floorOffset: [(w % 2) / 2, (d % 2) / 2], target: [0, mid, 0], dist: far, night: process.argv.includes('--night'), sun: q.yaw - 40, players: q.dist || name === 'top' ? [] : [{ at: name === 'back' || name === 'right' ? [w / 2 + 0.9, -d / 2 - 0.3] : [-w / 2 - 0.8, d / 2 + 0.2], yaw: q.yaw }], ...q }, times);
    r.frames.forEach((f, i) => fs.writeFileSync(path.join(dir, `${name}${times.length > 1 ? `_${i}` : ''}.png`), f));
  }
} finally { await v.close(); }
