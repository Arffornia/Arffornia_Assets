// usage: OUT=<folder> SECOND=<concepts/hand-blocks of the commit 3684fe6> node v4/media.mjs: every picture and loop of the review page.
// old = v3, the blocks in the mod; second = the pass of 2026-12-23; new = this one
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { draw } from '../render.mjs';
import { Pack } from '../kit.mjs';
import { build } from './blocks.mjs';
import { build as buildR3 } from '../v3/blocks.mjs';
import { world, at, night, NIGHT_SKY } from './scene.mjs';
import { built, formed, VIEWS, LAMPS } from './machines.mjs';
import { LINKS, scene, camera } from './plugged.mjs';

const { OUT, SECOND } = process.env, M = path.join(OUT, 'media'), R = path.join(OUT, 'roots'), tmp = path.join(OUT, 'frames');
for (const d of [M, tmp]) { fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); }
const { build: buildSecond } = await import(path.join(SECOND, 'v4/blocks.mjs'));
const showcase = (pack, opt) => { const f = buildSecond(pack, opt, ['c']); for (const m of ['smelter', 'assembler']) f[`${m}_controller`] = f[`${m}_controller_c`]; return f; };
const blocks = (name, make, opt) => { const root = path.join(R, name); return { root, f: make(new Pack(root, 'arffornia'), opt) }; };
const IDLE = { level: 0 }, WORK = { working: true, open: true, level: 3 };
const old = blocks('old', buildR3, {}), second = blocks('second', showcase, IDLE), secondWork = blocks('second_work', showcase, WORK), idle = blocks('idle', build, IDLE), work = blocks('work', build, WORK);
const NEAR = { eye: [-0.55, 1.45, -1.6], at: [0.49, 0.47, 0.42], fov: 36, size: [480, 440] }, FLANK = { eye: [-1.7, 1.2, -0.6], at: [0.4, 0.5, 0.5], fov: 36, size: [480, 440] };
const TEN = 2 * Math.atan(400 / 1080 * Math.tan(35 * Math.PI / 180)) * 180 / Math.PI; // the pixels of a 1080p screen at the game's 70 degrees, cut to 400 rows
const shot = (cam, tick, dark) => ({ ...cam, frame: at(tick), ...(dark ? { sky: NIGHT_SKY } : {}) });
const jpg = (name, w, cam, tick = 0, dark = false) => draw(w, shot(cam, tick, dark), path.join(M, `${name}.png`));
function loop(name, frames, step) { // frames: list of [world, camera, tick, dark]
  const files = frames.map(([w, cam, tick, dark], i) => { const o = path.join(tmp, `${name}_${String(i).padStart(3, '0')}.png`); draw(w, shot(cam, tick, dark), o); return o; });
  execFileSync('magick', ['-delay', String(step * 5), '-loop', '0', ...files, '-define', 'webp:lossless=true', path.join(M, `${name}.webp`)]);
}
const ticks = (n, step) => Array.from({ length: n / step }, (_, i) => i * step);
function one({ root, f }, name, dark) { const w = world(root).set(0, 0, 0, { model: f[name], full: false }); w.bake(); return dark ? night(w, [[-0.6, 1.9, -0.9, 14]]) : w; }

const NEW = ['energy_in', 'smelter_controller', 'assembler_controller', 'valve', 'gauge'], LOOP = { smelter_controller: 32, assembler_controller: 32, valve: 16 };
for (const n of NEW) {
  if (old.f[n]) jpg(`old_${n}`, one(old, n), NEAR);
  jpg(`second_${n}`, one(second, n), NEAR); jpg(`new_${n}`, one(idle, n), NEAR); jpg(`night_${n}`, one(idle, n, true), NEAR, 0, true);
  if (n !== 'energy_in') jpg(`night_${n}_work`, one(work, n, true), NEAR, 6, true);
  if (LOOP[n]) { const w = one(work, n); loop(`new_${n}_work`, ticks(LOOP[n], 2).map((t) => [w, NEAR, t]), 2); }
}
for (const n of ['fluid_in', 'fluid_out', 'gas_in', 'gas_out']) jpg(`new_${n}`, one(idle, n), NEAR);
{ const s = one(secondWork, 'assembler_controller'); loop('second_assembler_controller_work', ticks(24, 3).map((t) => [s, NEAR, t]), 3); }
for (const [k, p] of Object.entries({ old, second, new: idle })) jpg(`${k}_energy_flank`, one(p, 'energy_in'), FLANK);
loop('new_gauge_work', [0, 1, 2, 3, 4, 3, 2, 1].map((level) => [one(blocks(`g${level}`, build, { level }), 'gauge'), NEAR, 0]), 10);

// ten blocks away: every block on a wall-high shelf, the energy port once from the front and once from the side
function shelf({ root, f }) {
  const w = world(root, { x: [-8, 9], z: [-12, 4], far: 24 }), row = ['fluid_in', 'fluid_out', 'energy_in', 'energy_in', 'valve', 'gauge', 'smelter_controller', 'assembler_controller'];
  row.forEach((n, i) => { const x = 7 - i * 2; w.set(x, 0, 0, { connected: f.casing, group: 'c' }).set(x, 1, 0, { model: f[n], full: false, facing: i === 3 ? 3 : 0 }); }); w.bake(); return w;
}
const FAR = { eye: [0.5, 1.62, -10], at: [0.5, 1.2, 0], fov: TEN, size: [1280, 400] };
jpg('far_idle', shelf(idle), FAR); jpg('far_work', shelf(work), FAR, 6); jpg('far_work_night', night(shelf(work), [[-6, 2.6, -1, 14], [-2, 2.6, -1, 14], [2, 2.6, -1, 14], [6, 2.6, -1, 14]]), FAR, 6, true);

// on the machines: as built by hand, then formed
for (const m of ['smelter', 'assembler']) {
  const V = { ...VIEWS[m], size: [720, 540] }, far = { eye: [VIEWS[m].at[0] - 3, 1.62, -9.5], at: [VIEWS[m].at[0], 1.2, 0], fov: TEN, size: [720, 400] };
  for (const [k, p] of Object.entries({ old, second, new: idle })) jpg(`mach_${m}_${k}`, built(p.root, p.f, m), V);
  const w = built(work.root, work.f, m); loop(`mach_${m}_work`, ticks(32, 2).map((t) => [w, V, t]), 2);
  jpg(`mach_${m}_far`, w, far, 6); jpg(`mach_${m}_night`, night(built(idle.root, idle.f, m), LAMPS.assembler), V, 0, true);
  const d = night(built(work.root, work.f, m), LAMPS[m]); jpg(`mach_${m}_work_night`, d, V, 6, true); jpg(`mach_${m}_far_night`, d, far, 6, true);
}
const E = { ...VIEWS.energy, size: [720, 540] }, eFar = { eye: [12.5, 1.62, -5], at: [3.6, 1.4, 1], fov: TEN, size: [720, 400] };
for (const [k, p] of Object.entries({ old, second, new: idle })) jpg(`formed_energy_${k}`, formed(p.root, p.f, 'assembler'), E);
jpg('formed_energy_far', formed(idle.root, idle.f, 'assembler'), eFar); jpg('formed_energy_night', night(formed(idle.root, idle.f, 'assembler'), LAMPS.energy), E, 0, true);
jpg('formed_smelter', formed(idle.root, idle.f, 'smelter'), { eye: [-1.6, 2.2, -3.6], at: [1.5, 1.4, 1.2], fov: 58, size: [720, 540] });
for (const n of ['energy_in', 'fluid_out', 'gas_in']) jpg(`plug_${n}`, scene(work.root, work.f, LINKS[n]), camera(n), 6);
