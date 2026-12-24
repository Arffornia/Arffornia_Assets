// The Smelter and the Assembler as they are in the game: built by hand from the mod's templates (multiblock/smelter and assembler),
// and formed, from the accepted models. f: block name -> model id
import path from 'node:path';
import { world } from './scene.mjs';

const PIX = path.resolve(import.meta.dirname, '../../pix'), model = (n) => path.join(PIX, n, `${n}.bbmodel`), EAST = 1, WEST = 3, UP = { rx: 3 };
export function built(root, f, m) {
  const w = world(root, { x: [-3, 8], z: [-5, 5] }), casing = { connected: f.casing, group: 'c' }, brick = { model: 'minecraft:block/bricks' }, put = (x, y, z, name, o) => w.set(x, y, z, { model: f[name], full: false, ...o });
  const [W, H, D] = m === 'smelter' ? [3, 3, 3] : [5, 3, 2];
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) w.set(x, y, z, m === 'smelter' && y ? brick : casing);
  if (m === 'smelter') { put(1, 0, 0, 'firebox'); put(0, 0, 1, 'item_out', { facing: WEST }); put(1, 1, 0, 'smelter_controller'); put(1, 2, 1, 'item_in', UP); }
  else { put(0, 0, 0, 'item_out'); put(2, 0, 0, 'assembler_controller'); put(0, 0, 1, 'fluid_in', { facing: WEST }); put(4, 0, 1, 'energy_in', { facing: EAST }); put(4, 2, 0, 'item_in'); }
  w.bake(); return w;
}
// The Assembler on electricity: the game hides the model's firebox and draws the energy port the player placed
export function formed(root, f, m) {
  const w = world(root, { x: [-3, 8], z: [-5, 5] });
  if (m === 'assembler') w.set(4, 0, 1, { model: f.energy_in, full: false, facing: EAST });
  w.bake(); return m === 'smelter' ? w.bbmodel(model('smelter_beehive_s3'), 1.5, 1.5) : w.bbmodel(model('assembler'), 2.5, 1, /^(port_fuel|fuel_)/);
}
export const VIEWS = { smelter: { eye: [0.2, 1.62, -2.6], at: [1.5, 1.25, 0], fov: 58 }, assembler: { eye: [1.3, 1.62, -2.6], at: [2.55, 0.85, 0], fov: 58 }, energy: { eye: [7.4, 1.62, -0.5], at: [4.6, 0.95, 1], fov: 52 } };
export const LAMPS = { smelter: [[-0.2, 2.2, -1.2, 14], [1.5, 0.5, -0.2, 13]], assembler: [[1.2, 2.2, -1.2, 14]], energy: [[5.8, 2.2, 0, 14]] };
