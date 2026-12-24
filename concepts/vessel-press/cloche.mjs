#!/usr/bin/env node
// Pictures of the settling vat, previous version (v1_bell_v3) next to the final one (tools/pix/machines/bell.mjs), same angles.
//   node concepts/vessel-press/render.mjs v1_bell_v3 quick && node tools/pix/build.mjs bell --no-render
//   node concepts/vessel-press/cloche.mjs [view ...]   -> out/cloche/<view>_{old,new}.png
import fs from 'node:fs';
import path from 'node:path';
import { openViewer } from '../../tools/view/driver.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..'), OUT = path.join(ROOT, 'out/cloche'); fs.mkdirSync(OUT, { recursive: true });
const load = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')), glow = `data:image/png;base64,${fs.readFileSync(path.join(ROOT, 'concepts/pix/bell/bell_glowmask.png')).toString('base64')}`;
const MODELS = { old: { model: load('out/vessel-press/v1_bell_v3/v1_bell_v3.bbmodel') }, new: { model: load('concepts/pix/bell/bell.bbmodel'), glowmask: glow } };
// the bell is up at 5.5 s, on its way down at 6.8 s (previous version: 7.5 s), under pressure at 1.8 s
const far = { target: [0.2, 1.2, 0], pitch: 22, dist: 8.6 }, eye = { target: [0, 1.3, 0], pitch: 4, dist: 6.4, fov: 38 }, UP = { old: 6.5, new: 5.5 }, DOWN = { old: 7.55, new: 6.9 }, REST = { old: 1.8, new: 1.8 };
const STEVE = [{ at: [2.45, -0.8], yaw: 25 }];
const VIEWS = {
  front: { ...far, yaw: 28, t: UP, players: STEVE }, right: { ...far, yaw: 80, t: DOWN }, back: { ...far, yaw: 208, t: UP }, left: { ...far, yaw: 280, t: REST }, top: { ...far, yaw: 20, pitch: 68, t: REST },
  eye_front: { ...eye, yaw: 8, t: REST }, eye_right: { ...eye, yaw: 88, t: DOWN }, eye_back: { ...eye, yaw: 184, t: DOWN }, eye_left: { ...eye, yaw: 268, t: UP },
  close_right: { target: [1.1, 1.3, -0.2], yaw: 72, pitch: 14, dist: 4.4, t: DOWN }, close_front: { target: [0.2, 1.1, 1.1], yaw: 20, pitch: 20, dist: 4.4, t: REST },
  night: { ...far, yaw: 28, t: DOWN, night: true }, idle: { ...far, yaw: 28, t: { old: 0, new: 0 }, clip: 'idle' },
  s1: { ...far, yaw: 50, t: { old: 1.8, new: 1.8 } }, s2: { ...far, yaw: 50, t: { old: 4.4, new: 4.4 } }, s3: { ...far, yaw: 50, t: UP }, s4: { ...far, yaw: 50, t: { old: 7.2, new: 6.5 } }, s5: { ...far, yaw: 50, t: { old: 7.6, new: 7.0 } },
};
const pick = process.argv.slice(2), v = await openViewer({ page: 'concepts/vessel-press/stage/stage.html' });
try {
  for (const [name, { t, clip, ...o }] of Object.entries(VIEWS).filter(([n]) => !pick.length || pick.includes(n))) for (const [k, m] of Object.entries(MODELS)) {
    const r = await v.render({ size: [1100, 850], sun: o.yaw - 50, floorOffset: [0.5, 0.5], ...o, items: [{ ...m, anim: clip || 'working' }] }, [t[k]]);
    fs.writeFileSync(path.join(OUT, `${name}_${k}.png`), r.frames[0]);
  }
} finally { await v.close(); }
