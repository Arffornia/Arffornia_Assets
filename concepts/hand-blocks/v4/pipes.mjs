// The neighbours players plug in, from the real models of the pack: Create fluid pipe and shaft, AE2 glass cable with its
// buses, Mekanism universal cable, mechanical pipe and pressurized tube. Nothing is copied here: the files are read in MC_ASSETS.
import fs from 'node:fs';
import path from 'node:path';
import { DIRS, readPng } from '../render.mjs';
import { MC } from './scene.mjs';

const ALL = Object.keys(DIRS), SHADE = { north: 0.8, south: 0.8, west: 0.6, east: 0.6, up: 1, down: 0.5 };
// a Create pipe open to `dirs`; `rim`: sides that end on a block which is not a pipe
export function createPipe(w, x, y, z, dirs, rim = []) {
  const parts = JSON.parse(fs.readFileSync(path.join(MC, 'create/blockstates/fluid_pipe.json'))).multipart;
  const models = parts.filter((p) => Object.entries(p.when).every(([d, v]) => String(dirs.includes(d)) === v)).map((p) => p.apply.model);
  models.push(...dirs.map((d) => `create:block/fluid_pipe/connection/${d}`), ...rim.map((d) => `create:block/fluid_pipe/rim/${d}`));
  return w.set(x, y, z, { models, full: false });
}
export const createShaft = (w, x, y, z, axis) => w.set(x, y, z, { model: 'create:block/shaft', full: false, ...(axis === 'y' ? {} : { rx: 1, facing: axis === 'x' ? 1 : 0 }) });
// AE2 draws its cable in code (CableBuilder): a 4 px core, 4 px arms, texture laid by position
const BUS = { north: {}, east: { facing: 1 }, south: { facing: 2 }, west: { facing: 3 }, up: { rx: 3 }, down: { rx: 1 } };
export function aeCable(w, x, y, z, dirs, bus = {}, colour = 'transparent') {
  const el = (from, to, skip) => ({ from, to, faces: Object.fromEntries(ALL.filter((d) => !skip.includes(d)).map((d) => [d, { texture: '#0' }])) });
  const arm = (d, n = 0) => { const i = DIRS[d].findIndex(Boolean), a = [6, 6, 6], b = [10, 10, 10]; if (DIRS[d][i] < 0) { a[i] = n; b[i] = 6; } else { a[i] = 10; b[i] = 16 - n; } return el(a, b, [opposite(d)]); };
  const arms = [...dirs, ...Object.keys(bus)];
  const cable = { textures: { 0: `ae2:part/cable/glass/${colour}` }, elements: [el([6, 6, 6], [10, 10, 10], arms), ...dirs.map((d) => arm(d)), ...Object.keys(bus).map((d) => arm(d, 5))] };
  const models = [{ model: cable }];
  for (const [d, kind] of Object.entries(bus)) models.push({ model: `ae2:part/${kind}_bus_base`, ...BUS[d] }, { model: `ae2:part/${kind}_bus_has_channel`, ...BUS[d] });
  return w.set(x, y, z, { models, full: false });
}
const opposite = (d) => ({ north: 'south', south: 'north', east: 'west', west: 'east', up: 'down', down: 'up' })[d];
// Mekanism: one .obj holds every arm; the group is <side>NORMAL when connected, <side>NONE when not
const objs = new Map();
function obj(size) {
  if (!objs.has(size)) {
    const v = [], vt = [], groups = {}; let g;
    for (const l of fs.readFileSync(path.join(MC, `mekanism/models/block/transmitter_${size}.obj.mek`), 'utf8').split('\n')) {
      const [k, ...a] = l.trim().split(/\s+/);
      if (k === 'v') v.push(a.map(Number)); else if (k === 'vt') vt.push(a.map(Number)); else if (k === 'g' || k === 'o') g = groups[a[0]] ??= []; else if (k === 'usemtl') g.mtl = a[0];
      else if (k === 'f') g.push({ mtl: g.mtl, v: a.map((q) => { const [i, t] = q.split('/').map(Number); return { p: v[i - 1], t: vt[t - 1] }; }) });
    }
    objs.set(size, groups);
  }
  return objs.get(size);
}
const MEK = { cable: ['small', 'universal_cable'], tube: ['small', 'pressurized_tube'], pipe: ['large', 'mechanical_pipe'] };
// call after w.bake(): the quads go straight into the world
export function mek(w, x, y, z, kind, dirs, tier = 'basic') {
  const [size, name] = MEK[kind], groups = obj(size), dir = path.join(MC, 'mekanism/textures/block/models/multipart');
  const side = readPng(path.join(dir, `${tier}_${name}_vertical.png`)), centre = readPng(path.join(dir, `${tier}_${name}.png`));
  for (const d of ALL) for (const f of groups[`${d}${dirs.includes(d) ? 'NORMAL' : 'NONE'}`] || []) {
    const P = f.v.map((q) => q.p), a = P[1].map((c, i) => c - P[0][i]), b = P[2].map((c, i) => c - P[0][i]), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const i = [0, 1, 2].sort((p, q) => Math.abs(n[q]) - Math.abs(n[p]))[0], look = ALL.find((q) => DIRS[q][i] === Math.sign(n[i]));
    w.quads.push({ v: f.v.map((q) => ({ p: [x + q.p[0], y + q.p[1], z + q.p[2]], uv: [q.t[0], 1 - q.t[1]], ao: 1 })), tex: /centre/i.test(f.mtl) ? centre : side, k: SHADE[look], tint: null });
  }
  return w;
}
