// usage: OUT=<folder> node v4/plugged.mjs [name,name] [day|night]: each port in a casing wall with its real neighbour, seen by a player
import path from 'node:path';
import { draw } from '../render.mjs';
import { Pack } from '../kit.mjs';
import { build } from './blocks.mjs';
import { world, at, night, NIGHT_SKY } from './scene.mjs';
import { createPipe, createShaft, aeCable, mek } from './pipes.mjs';

const { OUT } = process.env, N = ['north', 'south'];
const run = (put) => ({ before: put }), after = (put) => ({ after: put });
export const LINKS = {
  energy_in: ['energy_in', after((w) => { mek(w, 1, 1, -1, 'cable', ['north', 'south']); mek(w, 1, 1, -2, 'cable', ['south', 'down']); mek(w, 1, 0, -2, 'cable', ['up', 'east']); mek(w, 2, 0, -2, 'cable', ['east', 'west']); mek(w, 3, 0, -2, 'cable', ['east', 'west']); })],
  gas_in: ['gas_in', after((w) => { mek(w, 1, 1, -1, 'tube', ['north', 'south']); mek(w, 1, 1, -2, 'tube', ['south', 'down']); mek(w, 1, 0, -2, 'tube', ['up', 'east']); mek(w, 2, 0, -2, 'tube', ['east', 'west']); mek(w, 3, 0, -2, 'tube', ['east', 'west']); })],
  gas_out: ['gas_out', after((w) => { mek(w, 1, 1, -1, 'tube', ['north', 'south']); mek(w, 1, 1, -2, 'tube', ['south', 'up']); mek(w, 1, 2, -2, 'tube', ['down', 'up']); })],
  fluid_in: ['fluid_in', run((w) => { createPipe(w, 1, 1, -1, N, ['south']); createPipe(w, 1, 1, -2, ['south', 'down']); createPipe(w, 1, 0, -2, ['up', 'east']); createPipe(w, 2, 0, -2, ['east', 'west']); createPipe(w, 3, 0, -2, ['east', 'west']); })],
  fluid_in_mek: ['fluid_in', after((w) => { mek(w, 1, 1, -1, 'pipe', ['north', 'south']); mek(w, 1, 1, -2, 'pipe', ['south', 'down']); mek(w, 1, 0, -2, 'pipe', ['up', 'east']); mek(w, 2, 0, -2, 'pipe', ['east', 'west']); mek(w, 3, 0, -2, 'pipe', ['east', 'west']); })],
  // a line with the two new blocks: gauge, then valve
  fluid_out: ['fluid_out', run((w, f) => { createPipe(w, 1, 1, -1, N, N); w.set(1, 1, -2, { model: f.gauge, full: false, facing: 3 }); createPipe(w, 1, 1, -3, N, N); w.set(1, 1, -4, { model: f.valve, full: false, facing: 3 }); createPipe(w, 1, 1, -5, ['south', 'down'], ['south']); createPipe(w, 1, 0, -5, ['up', 'north']); })],
  item_in: ['item_in', run((w) => { aeCable(w, 1, 1, -1, ['north'], { south: 'export' }); aeCable(w, 1, 1, -2, ['south', 'down']); aeCable(w, 1, 0, -2, ['up', 'east']); aeCable(w, 2, 0, -2, ['east', 'west']); aeCable(w, 3, 0, -2, ['east', 'west']); })],
  item_out: ['item_out', run((w) => { aeCable(w, 1, 1, -1, ['north'], { south: 'import' }); aeCable(w, 1, 1, -2, ['south', 'down']); aeCable(w, 1, 0, -2, ['up', 'east']); aeCable(w, 2, 0, -2, ['east', 'west']); aeCable(w, 3, 0, -2, ['east', 'west']); })],
  kinetic_in: ['kinetic_in', run((w) => { for (const z of [-1, -2, -3]) createShaft(w, 1, 1, z, 'z'); })],
};
export const camera = (n) => (n === 'fluid_out' ? { eye: [-3, 1.62, -4.1], at: [1.3, 1.15, -1.7], fov: 56, size: [800, 560] } : { eye: [-0.75, 1.62, -3.3], at: [1.45, 1.15, -0.7], fov: 52, size: [800, 560] });
export function scene(root, f, [name, put]) {
  const w = world(root, { x: [-4, 7], z: [-5, 3] });
  for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 2; z++) w.set(x, y, z, { connected: f.casing, group: 'c' });
  w.set(1, 1, 0, { model: f[name], full: false }); put.before?.(w, f); w.bake(); put.after?.(w);
  return w;
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const which = (process.argv[2] || Object.keys(LINKS).join()).split(','), dark = process.argv[3] === 'night', root = path.join(OUT, 'plug/assets'), f = build(new Pack(root, 'arffornia'), { working: true, open: true, level: 2 }, []);
  for (const n of which) {
    const w = scene(root, f, LINKS[n]); if (dark) night(w, [[0, 2.6, -2.5, 14]]);
    draw(w, { ...camera(n), frame: at(6), ...(dark ? { sky: NIGHT_SKY } : {}) }, path.join(OUT, 'plug', `${n}${dark ? '_night' : ''}.png`));
  }
}
