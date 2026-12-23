// usage: OUT=<folder> node v4/machines.mjs: the unformed Smelter and Assembler as the mod's templates lay them, seen by a player,
// with today's blocks (v3) and with each controller, day and night, idle and working
import path from 'node:path';
import { draw } from '../render.mjs';
import { Pack } from '../kit.mjs';
import { build } from './blocks.mjs';
import { build as buildR3 } from '../v3/blocks.mjs';
import { world, at, night, NIGHT_SKY } from './scene.mjs';
import { bars } from '../sheet.mjs';

export function machines(root, f, ctl = (m) => f[`${m}_controller`]) {
  const w = world(root, { x: [-2, 10], z: [-4, 5] }), c = { connected: f.casing, group: 'c' }, B = { model: 'minecraft:block/bricks' }, P = (x, y, z, model, o) => w.set(x, y, z, { model, full: false, ...o });
  for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) w.set(x, 0, z, c).set(x, 1, z, B).set(x, 2, z, B);
  P(1, 0, 0, f.firebox); P(0, 0, 1, f.item_out, { facing: 3 }); P(1, 1, 0, ctl('smelter')); P(1, 2, 1, f.item_in, { rx: 3 });
  for (let x = 5; x < 8; x++) for (let z = 0; z < 2; z++) w.set(x, 0, z, c).set(x, 1, z, c).set(x, 2, z, { bars: true, full: false });
  for (let x = 5; x < 8; x++) for (let z = 0; z < 2; z++) bars(w, x, 2, z);
  P(5, 1, 0, f.item_in); P(6, 1, 0, ctl('assembler')); P(7, 1, 0, f.item_out); P(5, 1, 1, f.energy_in, { facing: 3 });
  w.bake(); return w;
}
export const VIEWS = { smelter: { eye: [0.4, 1.62, -2.9], at: [1.5, 1.05, 0] }, assembler: { eye: [5.0, 1.62, -2.9], at: [6.4, 1.2, 0] } };
export const LAMPS = (working) => [[3.8, 2.6, -1.6, 14], ...(working ? [[1.5, 0.5, -0.2, 13]] : [])];
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const { OUT } = process.env, size = [640, 480];
  for (const working of [false, true]) {
    const s = working ? 'work' : 'idle', root = path.join(OUT, 'mach', s), f = build(new Pack(path.join(root, 'v4'), 'arffornia'), { working, open: working, level: 2 }), old = buildR3(new Pack(path.join(root, 'v3'), 'arffornia'));
    for (const c of ['today', 'a', 'b', 'c', 'd']) for (const [m, cam] of Object.entries(VIEWS)) for (const dark of [false, true]) {
      const w = c === 'today' ? machines(path.join(root, 'v3'), old) : machines(path.join(root, 'v4'), f, (q) => f[`${q}_controller_${c}`]); if (dark) night(w, LAMPS(working));
      draw(w, { ...cam, fov: 52, size, frame: at(9), ...(dark ? { sky: NIGHT_SKY } : {}) }, path.join(OUT, 'mach', `${m}_${c}_${s}_${dark ? 'night' : 'day'}.png`));
    }
  }
}
