// usage: node v2/sheet.mjs <take,take> <shots>; same inputs as ../sheet.mjs
import path from 'node:path';
import { Assets, World, draw } from '../render.mjs';
import { Pack } from '../kit.mjs';
import { TAKES, buildTake } from './takes.mjs';
import { build as buildFinal } from './final.mjs';
import { bars } from '../sheet.mjs';
import { FAMILIES, buildFamily } from '../families.mjs';
const { MC_ASSETS: MC, ELEVATOR_ASSETS: ELEV, OUT = 'out/hand-blocks', SMELTER = 'concepts/pix/smelter_beehive_s1/smelter_beehive_s1.bbmodel' } = process.env, GRASS = [124, 189, 107];
const ground = (w) => { for (let x = -14; x < 22; x++) for (let z = -9; z < 20; z++) w.set(x, -1, z, { model: 'minecraft:block/grass_block', tint: GRASS }); };
const part = (model, o = {}) => ({ model, full: false, ...o }), stone = { model: 'minecraft:block/smooth_stone' };
export const HEROES = ['smelter_controller', 'fluid_in', 'item_out', 'item_in'];
export function shots(id, f, root, which) {
  const W = () => new World(new Assets([root, ELEV, MC])), cas = (g) => ({ connected: f.casing, group: g }), S = {
    close() { // the hero blocks as large as they get on screen
      const w = W(); ground(w); for (let x = -2; x < 12; x++) for (const z of [0, 1, 2]) w.set(x, 0, z, stone);
      HEROES.forEach((k, i) => w.set(i * 2, 1, 0, part(f[k]))); w.set(8, 1, 0, cas('solo')); w.bake();
      draw(w, { eye: [3.0, 3.2, -6.4], at: [4.45, 1.38, 0.5], fov: 24, size: [1900, 520] }, path.join(OUT, id, 'close.png'));
    },
    wall() { const w = W(); ground(w); for (let x = 0; x < 4; x++) for (let y = 0; y < 3; y++) for (let z = 0; z < 2; z++) w.set(x, y, z, cas('w')); w.set(1, 1, 0, part(f.item_in, id === 'silhouette' ? { rx: 1 } : {})); w.set(2, 1, 0, part(f.item_out)); w.bake(); draw(w, { eye: [-0.6, 2.7, -4.6], at: [1.9, 1.35, 0.4], fov: 46, size: [950, 640] }, path.join(OUT, id, 'wall.png')); },
    built() { // the unformed Assembler and Smelter; parts not drawn yet stand as casings
      const w = W(); ground(w); const c = cas('c'), B = { model: 'minecraft:block/bricks' }, P = (x, y, z, k, o) => w.set(x, y, z, f[k] ? part(f[k], o) : c);
      for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) { w.set(x, 0, z, c).set(x, 1, z, B).set(x, 2, z, B); }
      P(1, 0, 0, 'firebox'); P(0, 0, 1, 'item_out', { facing: 3 }); P(1, 1, 0, 'smelter_controller'); P(1, 2, 1, 'item_in', id === 'silhouette' ? {} : { rx: 3 }); P(2, 1, 0, 'fluid_out');
      for (let x = 5; x < 8; x++) for (let z = 0; z < 2; z++) w.set(x, 0, z, c).set(x, 1, z, c);
      P(5, 1, 0, 'item_out'); P(6, 1, 0, 'assembler_controller'); P(7, 1, 0, 'item_in'); P(7, 1, 1, 'energy_in', { facing: 1 }); P(5, 1, 1, 'fluid_in', { facing: 3 });
      w.player(3.9, 0.2, 0.2); w.bake(); draw(w, { eye: [-1.6, 4.3, -6.6], at: [3.6, 1.25, 0.9], fov: 29, size: [1900, 800] }, path.join(OUT, id, 'built.png'));
    },
    set(cvd = false) { // the nine demo blocks and a casing, in two rows
      const w = W(); ground(w); for (let x = -2; x < 12; x++) for (const z of [0, 1, 2, 3]) w.set(x, 0, z, stone).set(x, 1, 3, stone);
      ['smelter_controller', 'assembler_controller', 'firebox', 'kinetic_in', 'energy_in'].forEach((k, i) => w.set(i * 2, 2, 3, part(f[k])));
      ['item_in', 'item_out', 'fluid_in', 'fluid_out'].forEach((k, i) => w.set(i * 2, 1, 0, part(f[k], {}))); w.set(8, 1, 0, cas('solo')); w.bake();
      draw(w, { eye: [2.0, 4.6, -7.4], at: [4.4, 1.85, 1.5], fov: 33, size: [1900, 860], cvd }, path.join(OUT, id, cvd ? 'set_cvd.png' : 'set.png'));
    },
    near() { // each block alone, as large as a player ever sees it
      const all = ['item_in', 'item_out', 'fluid_in', 'fluid_out', 'energy_in', 'kinetic_in', 'firebox', 'smelter_controller', 'assembler_controller', 'casing'];
      for (const k of all) { const w = W(); ground(w); for (let x = -2; x < 3; x++) for (let z = -1; z < 3; z++) w.set(x, 0, z, stone); w.set(0, 1, 0, k === 'casing' ? cas('solo') : part(f[k])); w.bake(); draw(w, { eye: [-1.05, 2.45, -1.9], at: [0.47, 1.47, 0.42], fov: 34, size: [640, 600] }, path.join(OUT, id, 'near', `${k}.png`)); }
    },
    cvd() { S.set(true); },
    formed() { // the blocks beside the finished machines they turn into
      const w = W(); ground(w); const c = cas('c'), B = { model: 'minecraft:block/bricks' };
      for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) { w.set(x, 0, z, c).set(x, 1, z, B).set(x, 2, z, B); }
      w.set(1, 0, 0, part(f.firebox)).set(0, 0, 1, part(f.item_out, { facing: 3 })).set(1, 1, 0, part(f.smelter_controller)).set(1, 2, 1, part(f.item_in, { rx: 3 })); w.bake();
      w.bbmodel(SMELTER, 5.9, 1.5); draw(w, { eye: [1.6, 4.4, -9.5], at: [3.7, 1.35, 1], fov: 34, size: [1500, 760] }, path.join(OUT, id, 'formed.png'));
    },
    machines() { // both unformed machines as their templates on main, ports turned outwards
      const w = W(); ground(w); const c = cas('c'), B = { model: 'minecraft:block/bricks' }, P = (x, y, z, k, o) => w.set(x, y, z, part(f[k], o));
      for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) { w.set(x, 0, z, c).set(x, 1, z, B).set(x, 2, z, B); }
      P(1, 0, 0, 'firebox'); P(0, 0, 1, 'item_out', { facing: 3 }); P(1, 1, 0, 'smelter_controller'); P(1, 2, 1, 'item_in', { rx: 3 });
      for (let x = 5; x < 8; x++) for (let z = 0; z < 2; z++) { w.set(x, 0, z, c); w.set(x, 2, z, { bars: true, full: false }); }
      for (let x = 5; x < 8; x++) for (let z = 0; z < 2; z++) bars(w, x, 2, z);
      P(5, 1, 0, 'item_in'); P(6, 1, 0, 'assembler_controller'); P(7, 1, 0, 'item_out'); P(5, 1, 1, 'energy_in', { facing: 3 }); P(6, 1, 1, 'fluid_in', { facing: 2 }); w.set(7, 1, 1, c);
      w.player(3.9, 0.2, 0.2); w.bake(); draw(w, { eye: [-1.4, 4.4, -6.4], at: [3.9, 1.15, 0.9], fov: 34, size: [1900, 860] }, path.join(OUT, id, 'machines.png'));
    },
  };
  for (const s of which) S[s]();
}
if (process.argv[1] === new URL(import.meta.url).pathname) for (const id of (process.argv[2] || Object.keys(TAKES).join()).split(',')) {
  const root = path.join(OUT, id, 'assets'), pack = new Pack(root, 'arffornia'), old = FAMILIES[id] && buildFamily(id, pack), f = old && process.env.HERO_ONLY ? Object.fromEntries([...HEROES, 'assembler_controller', 'casing'].map((k) => [k, old[k]])) : old ? old : id === 'mecanique' ? buildFinal(pack) : buildTake(id, pack); shots(id, f, root, (process.argv[3] || 'close,wall,built').split(',')); console.log(id, JSON.stringify(Object.fromEntries(pack.models)));
}
