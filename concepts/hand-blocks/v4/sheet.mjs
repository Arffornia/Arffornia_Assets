// usage: MC_ASSETS=... ELEVATOR_ASSETS=... OUT=<folder> node v4/sheet.mjs [names]: every block alone, idle and working, as a contact sheet
import path from 'node:path';
import { draw } from '../render.mjs';
import { Pack } from '../kit.mjs';
import { build } from './blocks.mjs';
import { stats } from '../v3/part.mjs';
import { world, at } from './scene.mjs';

const { OUT } = process.env, only = process.argv[2]?.split(',');
const { execFileSync } = await import('node:child_process');
for (const [state, opt] of [['idle', { level: 0 }], ['working', { working: true, open: true, level: 3 }]]) {
  const root = path.join(OUT, state, 'assets'), f = build(new Pack(root, 'arffornia'), opt), shots = [];
  for (const n of only || Object.keys(f).filter((k) => /item_in|fluid|energy|gas|firebox|valve|gauge|_controller$/.test(k))) {
    const w = world(root).set(0, 0, 0, { model: f[n], full: false }); w.bake();
    const out = path.join(OUT, state, `${n}.png`); draw(w, { eye: [-0.75, 1.62, -1.75], at: [0.47, 0.47, 0.42], fov: 34, size: [480, 440], frame: at(6) }, out); shots.push(out);
  }
  execFileSync('magick', ['montage', ...shots, '-tile', '4x', '-geometry', '+4+4', path.join(OUT, `${state}.jpg`)]);
}
console.log(JSON.stringify(stats));
