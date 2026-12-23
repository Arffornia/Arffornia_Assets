import path from 'node:path';
import fs from 'node:fs';
import { Assets, World, draw } from './render.mjs';
import { Pack } from './kit.mjs';
import { FAMILIES, buildFamily } from './families.mjs';

const MC = process.env.MC_ASSETS, ELEV = process.env.ELEVATOR_ASSETS, OUT = process.env.OUT || 'out/hand-blocks';
if (!MC) throw new Error('set MC_ASSETS to a folder of extracted <ns>/{models,textures}');
const MODELS = { smelter: process.env.SMELTER || 'concepts/pix/smelter_beehive_s1/smelter_beehive_s1.bbmodel', assembler: process.env.ASSEMBLER };
if (!ELEV || !MODELS.assembler) throw new Error('set ELEVATOR_ASSETS (the mod\'s assets folder) and ASSEMBLER (a .bbmodel): see brief.md');
const GRASS = [124, 189, 107];
function ground(w, x0, x1, z0, z1) { for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) w.set(x, -1, z, { model: 'minecraft:block/grass_block', tint: GRASS }); }
const block = (m, o = {}) => ({ model: m, ...o });
const cas = (fn, group) => ({ connected: fn, group });
const VANILLA = { bricks: block('minecraft:block/bricks'), stone: block('minecraft:block/smooth_stone') };
// today's blocks, from the mod's own models, for the before/after
const CURRENT = Object.fromEntries(Object.entries({ item_in: 'item_input_port', item_out: 'item_output_port', fluid_in: 'fluid_input_port', fluid_out: 'fluid_output_port', energy_in: 'energy_input_port', kinetic_in: 'kinetic_input_port', firebox: 'firebox', smelter_controller: 'smelter_controller', assembler_controller: 'assembler_controller' }).map(([k, m]) => [k, `arffornia:block/${m}`]));
CURRENT.casing = () => ['arffornia:block/machine_casing'];
export function bars(w, x, y, z) {
  const on = (dx, dz) => w.at(x + dx, y, z + dz)?.bars, models = [{ model: 'minecraft:block/iron_bars_post_ends' }];
  const s = [[0, -1, 'side', 0], [1, 0, 'side', 1], [0, 1, 'side_alt', 0], [-1, 0, 'side_alt', 1]].filter((_, i) => on([0, 1, 0, -1][i], [-1, 0, 1, 0][i]));
  if (!s.length) models.push({ model: 'minecraft:block/iron_bars_post' });
  for (const [, , k, f] of s) models.push({ model: `minecraft:block/iron_bars_${k}`, facing: f });
  w.at(x, y, z).models = models;
}
// both machines as their multiblock templates on main (front = north); the Smelter's hidden magma centre is a brick here
export function smelter(w, f, X, Z, drive = 'firebox') {
  const c = cas(f.casing, 'casing');
  for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) { w.set(X + x, 0, Z + z, c); w.set(X + x, 1, Z + z, VANILLA.bricks); w.set(X + x, 2, Z + z, VANILLA.bricks); }
  w.set(X + 1, 0, Z, block(f[drive])); w.set(X, 0, Z + 1, block(f.item_out)); w.set(X + 1, 1, Z, block(f.smelter_controller)); w.set(X + 1, 2, Z + 1, block(f.item_in));
}
export function assembler(w, f, X, Z) {
  for (let x = 0; x < 3; x++) for (let z = 0; z < 2; z++) { w.set(X + x, 0, Z + z, cas(f.casing, 'casing')); w.set(X + x, 2, Z + z, { bars: true, full: false }); }
  w.set(X, 1, Z, block(f.item_in)); w.set(X + 1, 1, Z, block(f.assembler_controller)); w.set(X + 2, 1, Z, block(f.item_out));
  w.set(X, 1, Z + 1, block(f.energy_in)); w.set(X + 1, 1, Z + 1, block(f.fluid_in)); w.set(X + 2, 1, Z + 1, cas(f.casing, 'casing'));
  for (let x = 0; x < 3; x++) for (let z = 0; z < 2; z++) bars(w, X + x, 2, Z + z);
}
// same-kind blocks of the reference mods, in the same light, for the judges
export function reference() {
  const w = new World(new Assets([MC])); ground(w, -14, 14, -9, 16);
  const cube = (t, side = t) => ({ models: [{ model: { textures: { t, s: side }, elements: [{ from: [0, 0, 0], to: [16, 16, 16], faces: Object.fromEntries(['north', 'south', 'east', 'west', 'up', 'down'].map((d) => [d, { texture: d === 'north' ? '#t' : '#s', cullface: d }])) }] } }] });
  [cube('create:block/andesite_casing'), cube('create:block/brass_casing'), cube('create:block/copper_casing'), cube('create:block/railway_casing'), cube('create:block/gearbox')].forEach((b, i) => w.set(4 - i * 2, 0, 0, b));
  [cube('oritech:block/machine_plating_block'), cube('oritech:block/iron_plating_block'), cube('immersiveengineering:block/stone_decoration/blastbrick'), cube('create:block/industrial_iron_block')].forEach((b, i) => w.set(3 - i * 2, 1, 2, b));
  for (let x = -5; x < 6; x++) w.set(x, 0, 2, VANILLA.stone); w.player(-5.4, 0.4, 0.3); w.bake();
  draw(w, { eye: [-4.4, 3.7, -9.6], at: [-0.2, 0.8, 0.7], fov: 36, size: [1600, 900] }, path.join(OUT, 'reference.png'));
}
export function run(id, shots) {
  const root = path.join(OUT, id, 'assets'), pack = new Pack(root, 'arffornia'), f = id === 'current' ? CURRENT : buildFamily(id, pack), W = () => new World(new Assets([root, ELEV, MC]));
  const S = {
    scene() { // both unformed machines, player, vanilla bricks and Create blocks
      const w = W(); ground(w, -14, 14, -9, 22); smelter(w, f, -4, 0); assembler(w, f, 1, 0);
      w.set(5, 0, 0, VANILLA.bricks).set(6, 0, 0, block('create:block/andesite_casing')).set(6, 1, 0, block('create:block/brass_casing')).set(5, 1, 0, VANILLA.stone);
      w.player(-5.2, 0.4, 0.35); w.bake(); draw(w, { eye: [-4.4, 3.7, -9.6], at: [0.45, 1.05, 0.7], fov: 36, size: [1600, 900] }, path.join(OUT, id, 'scene.png'));
    },
    set() { // every demo block, one by one, in two rows
      const w = W(); ground(w, -14, 24, -9, 14); for (let i = -2; i < 11; i++) for (const z of [0, 1, 2, 3]) w.set(i, 0, z, VANILLA.stone).set(i, 1, 3, VANILLA.stone);
      ['smelter_controller', 'assembler_controller', 'firebox', 'kinetic_in', 'energy_in'].forEach((k, i) => w.set(i * 2, 2, 3, block(f[k], k === 'kinetic_in' ? { rx: 1 } : {})));
      ['item_in', 'item_out', 'fluid_in', 'fluid_out'].forEach((k, i) => w.set(i * 2, 1, 1, block(f[k]))); w.set(8, 1, 1, cas(f.casing, 'solo')); w.bake();
      draw(w, { eye: [2.2, 5.2, -9.4], at: [4.4, 1.72, 1.8], fov: 27, size: [1900, 800], cvd: S.cvd }, path.join(OUT, id, S.cvd ? 'set_cvd.png' : 'set.png'));
    },
    front() { // what the player sees at eye height, 4 blocks away
      const w = W(); ground(w, -24, 24, -9, 30); smelter(w, f, -4, 0, 'kinetic_in'); assembler(w, f, 1, 0); for (const [k, b] of w.b) if (b.model === f.kinetic_in) b.rx = 1; w.bake();
      draw(w, { eye: [0.4, 1.62, -4.4], at: [0.2, 1.35, 0], fov: 70, size: [1600, 900] }, path.join(OUT, id, 'front.png'));
    },
    formed() { // before and after the click: the accepted Smelter and Assembler beside the blocks they are made of
      const w = W(); ground(w, -26, 28, -12, 30); smelter(w, f, 3, 0); assembler(w, f, -2, 0); w.bake();
      w.bbmodel(MODELS.smelter, 8.4, 1.5).bbmodel(MODELS.assembler, -5.4, 1.2); draw(w, { eye: [1.2, 5.2, -14.5], at: [1.05, 1.15, 0.9], fov: 24, size: [1900, 640] }, path.join(OUT, id, 'formed.png'));
    },
    wall() { // connected casings, material variants for the later machines, the Elevator console
      const w = W(); ground(w, -14, 24, -9, 14); const wall = (k, X) => { for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 2; z++) w.set(X + x, y, z, cas(f[k], k)); };
      wall('casing', 0); wall('tank_casing', 4); wall('kiln_casing', 8); w.set(5, 1, 0, block(f.tank_controller)); w.set(9, 1, 0, block(f.kiln_controller));
      w.set(12, 0, 0, { model: 'arffornia:block/space_elevator', full: false }); w.bake();
      draw(w, { eye: [2.4, 4.4, -9.5], at: [6.4, 1.2, 0.5], fov: 42, size: [1600, 760] }, path.join(OUT, id, 'wall.png'));
    },
  };
  for (const s of shots) { if (s === 'cvd') { S.cvd = true; S.set(); S.cvd = false; } else S[s](); }
  return pack;
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  reference();
  const [ids, shots] = [process.argv[2], process.argv[3]];
  const every = 'scene,set,cvd,front,formed,wall';
  for (const id of ids && ids !== 'all' ? ids.split(',') : [...Object.keys(FAMILIES), 'current']) { const p = run(id, (shots || every).split(',').filter((s) => id !== 'current' || ['scene', 'set', 'front'].includes(s))); console.log(id, Object.fromEntries(p.models)); }
}
