#!/usr/bin/env node
// The Alloy Furnace as a player builds it, put together from its parts, in the clip and at the time asked for.
//   node tools/pix/alloy-scene.mjs <out dir> --views front,left --clip working --t 3 [--night] [--kilns 2|3|4] [--today] [--gif 40 --fps 12] [--size 1100x800] [--parts concepts/pix]
import fs from 'node:fs';
import path from 'node:path';
import { openViewer } from '../view/driver.mjs';

const out = process.argv[2], opt = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, flag = (k) => process.argv.includes(k);
const dir = opt('--parts', 'concepts/pix'), today = flag('--today'), count = Number(opt('--kilns', '3')), clip = opt('--clip', 'working'), times = opt('--t', '3').split(',').map(Number), size = opt('--size', '1100x800').split('x').map(Number), night = flag('--night');
const M = [0, 1.5, -0.7], VIEWS = {
  front: { yaw: 24, pitch: 28, dist: 17 }, left: { yaw: -66, pitch: 24, dist: 17 }, back: { yaw: 204, pitch: 26, dist: 17 }, right: { yaw: 114, pitch: 24, dist: 17 }, top: { yaw: 0.01, pitch: 80, dist: 19 },
  near: { yaw: 20, pitch: 26, dist: 7.6, target: [0, 1.8, 0] }, pot: { yaw: 34, pitch: 34, dist: 4.4, target: [0, 1.6, 0] }, exit: { yaw: 26, pitch: 14, dist: 4.4, target: [0, 1.1, 0.1] }, film: { yaw: 22, pitch: 13, dist: 7, target: [0, 1.5, 0.2] }, eye: { yaw: 16, pitch: 4, dist: 9, target: [0, 1.5, 0] }, kiln: { yaw: 66, pitch: 16, dist: 7.6, target: [3.1, 1.4, 0] }, ten: { yaw: 20, pitch: 6, dist: 12.5, target: [0, 1.4, 0], fov: 50 },
};
const load = (id) => { const f = path.join(dir, id, id); return { model: JSON.parse(fs.readFileSync(`${f}.bbmodel`, 'utf8')), glowmask: `data:image/png;base64,${fs.readFileSync(`${f}_glowmask.png`).toString('base64')}` }; };
// [metal, side of the pot, turn of the kiln]
const KILNS = [['', [-1, 0], -90, 'west'], ['_tin', [1, 0], 90, 'east'], ['_zinc', [0, -1], 180, 'north'], ['', [0, 1], 0, 'south']].slice(0, count);
const items = KILNS.flatMap(([m, [x, z], yaw]) => [{ ...load(`alloy_kiln${today ? '_today' : ''}${m}`), at: [x * 3, z * 3], yaw }, { ...load(z === 1 ? 'alloy_runner_exit' : `alloy_runner${m}`), at: [x, z], yaw }]);
const pot = load(today ? 'alloy_pot_today' : 'alloy_pot'), dry = ['west', 'east', 'north', 'south'].filter((s) => !KILNS.some((k) => k[3] === s)).flatMap((s) => [`spill_${s}`, `bubble_${s}`]);
for (const an of pot.model.animations) for (const a of Object.values(an.animators)) if (dry.includes(a.name)) for (const k of a.keyframes) if (k.channel === 'scale') Object.assign(k.data_points[0], { x: 0.02, y: 0.02, z: 0.02 });
items.push({ ...pot, at: [0, 0], yaw: 0 });
if (!today && fs.existsSync(path.join(dir, 'alloy_apron'))) items.push({ ...load('alloy_apron'), at: [0, 1], yaw: 0 });
fs.mkdirSync(out, { recursive: true });
const v = await openViewer({ page: 'concepts/vessel-press/stage/stage.html' }), frames = Number(opt('--gif', '0')), fps = Number(opt('--fps', '12')), list = frames ? Array.from({ length: frames }, (_, i) => times[0] + i / fps) : times;
try {
  for (const name of opt('--views', Object.keys(VIEWS).join(',')).split(',')) {
    const q = { target: M, ...VIEWS[name] }, r = await v.render({ size, items: items.map((i) => ({ ...i, anim: clip })), floorOffset: [0.5, 0.5], night, sun: q.yaw - 45, players: ['film', 'near', 'pot', 'exit', 'top', 'kiln', 'ten'].includes(name) ? [] : [{ at: name === 'back' || name === 'right' ? [1.6, -5.4] : [2, 3], yaw: 200 }], ...q }, list);
    r.frames.forEach((f, i) => fs.writeFileSync(path.join(out, `${name}${night ? '_night' : ''}${list.length > 1 ? `_${String(i).padStart(3, '0')}` : ''}.png`), f));
  }
} finally { await v.close(); }
