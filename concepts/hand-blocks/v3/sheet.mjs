// usage: node v3/sheet.mjs <shots>; MC_ASSETS and ELEVATOR_ASSETS as ../sheet.mjs, OUT = folder. Round 2 in <OUT>/r2, this one in <OUT>/r3
import path from 'node:path';
import { Assets, World, draw } from '../render.mjs';
import { Pack } from '../kit.mjs';
import { build } from './blocks.mjs';
import { stats } from './part.mjs';
import { build as buildR2 } from '../v2/final.mjs';
import { shots } from '../v2/sheet.mjs';
const { MC_ASSETS: MC, ELEVATOR_ASSETS: ELEV, OUT } = process.env;
const which = (process.argv[2] || 'near').split(','), only = process.argv[3]?.split(',');
export function big(id, f, root) { // 5 x 5 casing wall from the front, and the same wall from 20 blocks
  const w = new World(new Assets([root, ELEV, MC])); for (let x = -24; x < 30; x++) for (let z = -26; z < 14; z++) w.set(x, -1, z, { model: 'minecraft:block/grass_block', tint: [124, 189, 107] });
  for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) for (let z = 0; z < 2; z++) w.set(x, y, z, { connected: f.casing, group: 'w' }); w.bake();
  draw(w, { eye: [-0.8, 3.2, -6.2], at: [2.3, 2.4, 0], fov: 50, size: [950, 760] }, path.join(OUT, id, 'big.png'));
  draw(w, { eye: [-3, 1.62, -19.6], at: [2.5, 2.3, 0], fov: 35, size: [950, 540] }, path.join(OUT, id, 'far.png'));
}
for (const [id, make] of [['r2', buildR2], ['r3', build]]) {
  if (only && !only.includes(id)) continue;
  const root = path.join(OUT, id, 'assets'), pack = new Pack(root, 'arffornia'), f = make(pack);
  shots(id, f, root, which.filter((s) => s !== 'big')); if (which.includes('big')) big(id, f, root);
}
console.log(JSON.stringify(stats));
