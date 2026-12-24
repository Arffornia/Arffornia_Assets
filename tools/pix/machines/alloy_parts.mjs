// What the three parts of the Alloy Furnace share: its brick, its metals, the time of one casting. Process sheet:
// alloy_furnace.process.md. The machine is a set of parts because the player chooses where the kilns stand.
import { addRamp, hsh } from '../pix.mjs';
import { brick, HIDDEN, metal, rivets, SHOWN } from '../kit.mjs';

// The one place that says which brick the furnace is made of: a palette of the kit's BRICKS. The kit draws the brick.
export const BRICK = 'orange';
export const wall = (b, name, o) => brick(b, name, { palette: BRICK, ...o });

addRamp('crust', ['#0d0908', '#1d1411', '#33241d', '#54402f', '#8a7a6c'], null);
// A melt keeps the colour of its metal: copper glows, tin and zinc melt far below red heat and stay silvery.
export const METALS = {
  copper: ['#a8340f', '#df5d18', '#f98f2e', '#ffc06a'], tin: ['#8b9a9f', '#b4c2c5', '#d6e0e0', '#f6faf8'], zinc: ['#5f7797', '#86a1c2', '#afc8e2', '#e2eefb'], alloy: ['#bd6416', '#e8952a', '#fbbf4c', '#ffe79c'],
};
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// how much light a melt gives in the dark: tin and zinc only shine by what falls on them
const LIGHT = Object.fromEntries(Object.entries(METALS).flatMap(([name, tones]) => tones.map((t) => [t, name === 'tin' || name === 'zinc' ? 0.42 : 1])));
// `lit` is the light of colours that are not a melt: hot iron gives its own, a skin of set metal gives none
export const paint = (pick, lit = 1) => ({ paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const tone = pick(x, y, c), col = rgb(tone); c.put(x, y, col); c.glow(x, y, col.map((v) => v * (LIGHT[tone] ?? lit))); } } });
// long streaks along the flow, a brighter core. `along` is the texel axis the metal runs on
export const melt = (name, along = 'y') => paint((x, y, c) => {
  const [u, v, W] = along === 'y' ? [x, y, c.w] : [y, x, c.h], edge = W > 3 && (u === 0 || u === W - 1), h = hsh(u, Math.floor((v + u * 3) / 4), c.seed);
  return METALS[name][edge ? 0 : h < 0.3 ? 1 : h < 0.78 ? 2 : 3];
});
export const iron = metal('gm', 3.5, rivets(6)), steel = metal('st', 4, rivets(6)), stone = metal('stone', 2.4), brass = metal('br', 4, rivets(6));

// ------------------------------------------------------------------ one casting, 10 s: the time of a craft (200 ticks)
export const L = 10;
export const RUN = [0.3, 3.5]; // the kilns give their metal
export const BLEND = [3.5, 4.7]; // the streaks boil into one colour
export const COOL = [4.8, 6.2]; // the alloy sets: glow, then dull red, then dark
export const FALL = [6.2, 6.5]; // the set alloy drops into the port
export const PUSH = 6.5, FOOT = 8.1; // the ingot goes out, and is at the foot of the chute: the tray takes it over
// How long the fire takes to light or die, and when the pusher is home again. All parts share these lengths and stay together
export const WARM = 2, JAM = 9.7;
export const off = { scale: [[0, HIDDEN], [1, HIDDEN]] }, on = { scale: [[0, SHOWN], [1, SHOWN]] };
export const ease = (t, a, z) => { const u = Math.max(0, Math.min(1, (t - a) / (z - a))); return u * u * (3 - 2 * u); };
export const once = (b, clip, D, tracks) => { b.anim(clip, D, tracks); b.anims.at(-1).loop = 'once'; };
// a track cut at t1, at the value it has there
export const upTo = (track, t1) => Object.fromEntries(Object.entries(track).map(([ch, keys]) => {
  const kept = keys.filter(([t]) => t <= t1), [t0, from] = kept.at(-1), next = keys[kept.length];
  return [ch, t0 === t1 ? kept : [...kept, [t1, next ? from.map((v, i) => v + ((next[1][i] - v) * (t1 - t0)) / (next[0] - t0)) : from]]];
}));
// and its last value, held
export const held = (track) => Object.fromEntries(Object.entries(track).map(([ch, keys]) => [ch, [[0, keys.at(-1)[1]], [1, keys.at(-1)[1]]]]));
