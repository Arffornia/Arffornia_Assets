// usage: OUT=<folder> node v4/media.mjs: every picture and loop of the review page. today = v3, the blocks in the mod
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { draw } from '../render.mjs';
import { Pack } from '../kit.mjs';
import { build } from './blocks.mjs';
import { build as buildR3 } from '../v3/blocks.mjs';
import { world, at, night, NIGHT_SKY } from './scene.mjs';
import { machines, VIEWS, LAMPS } from './machines.mjs';
import { LINKS, scene, camera } from './plugged.mjs';

const { OUT } = process.env, M = path.join(OUT, 'media'), R = path.join(OUT, 'roots'), tmp = path.join(OUT, 'frames');
for (const d of [M, tmp]) { fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); }
const blocks = (name, make, opt) => { const root = path.join(R, name); return { root, f: make(new Pack(root, 'arffornia'), opt) }; };
const still = blocks('still', build, { level: 0 }), plugged = blocks('plugged', build, { working: true, open: true, level: 2, plugged: true }), work = blocks('work', build, { working: true, open: true, level: 3 }), old = blocks('old', buildR3, {});
const NEAR = { eye: [-0.6, 1.62, -1.75], at: [0.47, 0.5, 0.42], fov: 34, size: [480, 440] };
const jpg = (name, w, cam, tick = 0, dark = false) => draw(w, { ...cam, frame: at(tick), ...(dark ? { sky: NIGHT_SKY } : {}) }, path.join(M, `${name}.png`));
function loop(name, frames, step) { // frames: list of [world, camera, tick, dark]
  const files = frames.map(([w, cam, tick, dark], i) => { const o = path.join(tmp, `${name}_${String(i).padStart(3, '0')}.png`); draw(w, { ...cam, frame: at(tick), ...(dark ? { sky: NIGHT_SKY } : {}) }, o); return o; });
  execFileSync('magick', ['-delay', String(step * 5), '-loop', '0', ...files, '-define', 'webp:lossless=true', path.join(M, `${name}.webp`)]);
}
const ticks = (n, step) => Array.from({ length: n / step }, (_, i) => i * step);
function one({ root, f }, name, dark) { const w = world(root).set(0, 0, 0, { model: f[name], full: false }); w.bake(); return dark ? night(w, [[-0.8, 2.2, -1.2, 11], ...(dark === 'fire' ? [[0.5, 0.5, -0.2, 13]] : [])]) : w; }

for (const n of ['item_in', 'energy_in', 'fluid_in', 'fluid_out', 'firebox', 'smelter_controller', 'assembler_controller']) jpg(`old_${n}`, one(old, n), NEAR);
for (const n of ['item_in', 'energy_in', 'fluid_in', 'fluid_out', 'gas_in', 'gas_out', 'firebox', 'valve', 'gauge']) { jpg(`new_${n}`, one(still, n), NEAR); jpg(`night_${n}`, one(still, n, true), NEAR, 0, true); }
const oldFire = one(old, 'firebox'), oldBelt = one(old, 'item_in'), fire = one(work, 'firebox'), fireN = one(work, 'firebox', 'fire'), feed = one(work, 'item_in');
loop('old_firebox_work', ticks(50, 5).map((t) => [oldFire, NEAR, t]), 5);
loop('old_item_in_work', ticks(82, 2).map((t) => [oldBelt, NEAR, t]), 2);
loop('new_firebox_work', ticks(24, 3).map((t) => [fire, NEAR, t]), 3);
loop('night_firebox_work', ticks(24, 3).map((t) => [fireN, NEAR, t, true]), 3);
loop('new_item_in_work', ticks(12, 3).map((t) => [feed, NEAR, t]), 3);
loop('new_gauge_work', [0, 1, 2, 3, 4, 3, 2, 1].map((level) => { const b = blocks(`g${level}`, build, { level }); return [one(b, 'gauge'), NEAR, 0]; }), 10);
jpg('new_valve_open', one(work, 'valve'), NEAR);
for (const c of 'abcd') for (const m of ['smelter', 'assembler']) {
  const n = `${m}_controller_${c}`; jpg(`new_${n}`, one(still, n), NEAR); const w = one(work, n), d = one(work, n, true);
  loop(`new_${n}_work`, ticks(24, 3).map((t) => [w, NEAR, t]), 3); jpg(`night_${n}_work`, d, NEAR, 9, true);
}
for (const [m, cam] of Object.entries(VIEWS)) {
  const V = { ...cam, fov: 52, size: [640, 480] };
  jpg(`mach_${m}_today`, machines(old.root, old.f), V);
  for (const c of 'abcd') { const pick = (f) => (q) => f[`${q}_controller_${c}`];
    jpg(`mach_${m}_${c}_idle`, machines(still.root, still.f, pick(still.f)), V);
    jpg(`mach_${m}_${c}_night`, night(machines(work.root, work.f, pick(work.f)), LAMPS(true)), V, 9, true);
    if ('bc'.includes(c)) { const w = machines(work.root, work.f, pick(work.f)); loop(`mach_${m}_${c}_work`, ticks(24, 3).map((t) => [w, V, t]), 3); }
  }
}
for (const [n, put] of Object.entries(LINKS)) {
  jpg(`plug_${n}`, scene(plugged.root, plugged.f, put), camera(n), 6);
}
