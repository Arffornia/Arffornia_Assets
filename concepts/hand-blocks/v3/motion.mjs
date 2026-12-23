// usage: node v3/motion.mjs: one looping GIF per moving part, 20 game ticks a second, drawn at one frame every 2 ticks. Same environment as v3/sheet.mjs
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { Assets, World, draw } from '../render.mjs';
import { Pack } from '../kit.mjs';
import { build } from './blocks.mjs';

const { MC_ASSETS: MC, ELEVATOR_ASSETS: ELEV, OUT } = process.env, STEP = 2;
const CLIPS = {
  item_in: { ticks: 82, from: 24 }, firebox: { ticks: 50 }, fluid_out: { ticks: 72, from: 36 },
  kinetic_in: { ticks: 30, opt: (t) => ({ cog: t * 3 }) }, // 90 degrees at 10 rpm: the gear looks the same every 45
  smelter_controller: { ticks: 60, opt: (t) => ({ needle: t < 20 ? -1 : t < 40 ? 0 : 1 }) },
};
for (const [name, clip] of Object.entries(CLIPS)) {
  const dir = path.join(OUT, 'motion', name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const shots = []; let world, key;
  for (let t = clip.from || 0; t < clip.ticks; t += STEP) {
    const opt = clip.opt?.(t) || {}, k = JSON.stringify(opt), root = path.join(dir, `assets${shots.length}`);
    if (k !== key) { const f = build(new Pack(root, 'arffornia'), opt), w = new World(new Assets([root, ELEV, MC])); key = k; world = w; for (let x = -9; x < 14; x++) for (let z = -5; z < 14; z++) w.set(x, -1, z, { model: 'minecraft:block/grass_block', tint: [124, 189, 107] }); for (let x = -2; x < 3; x++) for (let z = -1; z < 3; z++) w.set(x, 0, z, { model: 'minecraft:block/smooth_stone' }); w.set(0, 1, 0, { model: f[name], full: false }); w.bake(); world.meta = path.join(root, `arffornia/textures/block/${name}_a.png.mcmeta`); }
    let frame = 0; if (fs.existsSync(world.meta)) { const a = JSON.parse(fs.readFileSync(world.meta)).animation, list = a.frames.map((q) => (typeof q === 'object' ? [q.index, q.time] : [q, a.frametime])); let left = t % list.reduce((n, q) => n + q[1], 0); for (const [i, n] of list) { if (left < n) { frame = i; break; } left -= n; } }
    const out = path.join(dir, `${String(shots.length).padStart(3, '0')}.png`); draw(world, { eye: [-1.05, 2.45, -1.9], at: [0.47, 1.47, 0.42], fov: 34, size: [480, 450], frame }, out); shots.push(out);
  }
  execFileSync('magick', ['-delay', String(STEP * 5), '-loop', '0', ...shots, '-layers', 'Optimize', path.join(OUT, 'motion', `${name}.gif`)]);
  console.log(name, shots.length);
}
