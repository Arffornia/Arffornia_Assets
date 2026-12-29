// Scenes for round 4: day or night light, animated textures at a given tick, and the neighbours of the pack plugged in
import fs from 'node:fs';
import { World, Assets } from '../render.mjs';

export const { MC_ASSETS: MC, ELEVATOR_ASSETS: ELEV } = process.env;
if (!MC || !ELEV) throw new Error('set MC_ASSETS (extracted <ns>/{models,textures} of minecraft, create, ae2, mekanism) and ELEVATOR_ASSETS (the mod\'s assets folder)');
const GRASS = [124, 189, 107];
export function world(root, { floor = 'minecraft:block/smooth_stone', x = [-2, 3], z = [-2, 3], far = 14 } = {}) {
  const w = new World(new Assets([root, ELEV, MC].filter(Boolean)));
  for (let i = -far; i < far + 6; i++) for (let j = -far; j < far; j++) w.set(i, -1, j, i >= x[0] && i <= x[1] && j >= z[0] && j <= z[1] ? { model: floor } : { model: 'minecraft:block/grass_block', tint: GRASS });
  return w;
}
// the drawing an animated texture shows at a tick, as the game reads its .mcmeta
const metas = new Map();
export const at = (tick) => (tex) => {
  if (!metas.has(tex.file)) { const a = JSON.parse(fs.readFileSync(`${tex.file}.mcmeta`)).animation, d = a.frametime || 1; metas.set(tex.file, (a.frames || Array.from({ length: tex.frames }, (_, i) => i)).map((q) => (typeof q === 'object' ? [q.index, q.time] : [q, d]))); }
  const list = metas.get(tex.file); let left = tick % list.reduce((n, q) => n + q[1], 0);
  for (const [i, n] of list) { if (left < n) return i; left -= n; } return 0;
};
// block light as the game spreads it (one level less per block), its curve, and a moonlit sky. lamps: [[x, y, z, level], ...] in block centres
export function night(w, lamps = []) {
  const curve = (l) => l / (4 - 3 * l);
  for (const q of w.quads) {
    let sum = 0;
    for (const v of q.v) {
      const l = q.light ? q.light / 15 : Math.max(0, ...lamps.map(([x, y, z, k]) => (k - Math.max(0, Math.abs(v.p[0] - x) + Math.abs(v.p[1] - y) + Math.abs(v.p[2] - z) - 0.5)) / 15));
      const b = curve(Math.min(1, l)); sum += b / 4; v.ao = (v.ao ?? 1) * Math.min(1, 0.17 + b);
    }
    const t = q.tint || [255, 255, 255], warm = Math.min(1, sum * 1.6), k = [0.78 + 0.22 * warm, 0.86 + 0.04 * warm, 1.1 - 0.4 * warm]; q.tint = t.map((c, i) => c * k[i]);
  }
  return w;
}
export const NIGHT_SKY = [[10, 12, 26], [22, 26, 46]];
