// Alloy Furnace, round 1: four blocked concepts (2026-12-24). Each one is a set of parts placed as the player builds them: three
// kilns round a pot, one block of runner between them. Units px, a kiln's tap looks north (-z), item in east, item out west,
// fire south. Usage: node concepts/alloy-furnace/r1/render.mjs
import { Model } from '../../../tools/da/kit.mjs';
import { brick, chimney, dark, floor, itemExit, metal, port, rivets, plated } from '../../../tools/pix/kit.mjs';
import { hsh } from '../../../tools/pix/pix.mjs';

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const METALS = { copper: ['#c8481a', '#f07a24', '#ffb04a'], tin: ['#8fa0a8', '#c3d0d4', '#f2f7f6'], zinc: ['#6d86a8', '#9fb8d6', '#dbe9f7'], alloy: ['#c9761c', '#f2ac34', '#ffe08a'] };
export const molten = (name) => ({ paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const h = hsh(x >> 1, y >> 1, c.seed), q = rgb(METALS[name][h < 0.25 ? 0 : h < 0.8 ? 1 : 2]); c.put(x, y, q); c.glow(x, y, q); } } });
const iron = metal('gm', 3.5, rivets(5)), steel = metal('st', 4, rivets(4)), plate = metal('gm', 3, plated(8)), fired = metal('stone', 2.4);
const make = (id, footprint, height, fn) => { const b = new Model(id, { kind: 'machine', texelsPerBlock: 16, tier: 1, title: id, footprint, height }); fn(b); b.anim('working', 4, { still: { position: [[0, [0, 0, 0]], [4, [0, 0, 0]]] } }); const r = b.build(); return { model: r.bbmodel, glow: r.glowPng, cubes: b.elements.length }; };

const ports = (b) => { port(b, 'metal', { kind: 'item_in', face: 'east', cell: [1, 1] }); port(b, 'fire', { kind: 'firebox', face: 'south', cell: [1, 1] }); };
const base = (b, palette, r = 16, cut = 7) => {
  floor(b, 'floor', { variant: 'slabs', tone: 'dark', holes: [[1, 1], [2, 1], [1, 2], [1, 0]], seed: 3 });
  brick(b, 'base', { from: [-r, 0, -r], to: [r, 16, r], cut, palette, seed: 2 });
  brick(b, 'pier_e', { from: [r, 0, -8], to: [24, 16, 8], palette, seed: 5 }); brick(b, 'pier_s', { from: [-8, 0, r], to: [8, 16, 24], palette, seed: 7 });
};
const HOLES = [[[8, 16, -8], [24, 32, 8]], [[-8, 16, 8], [8, 32, 24]]];
const hoop = (b, id, y, r, cut, h = 1.6) => { const w = r + 0.5; b.box(`${id}#1`, [-(r - cut), y, -w], [r - cut, y + h, w], iron); b.box(`${id}#2`, [-w, y, -(r - cut)], [w, y + h, r - cut], iron); const s = cut / Math.SQRT2 + 0.3, m = r - cut / 2 + 0.3; [[1, 1, 45], [1, -1, 135], [-1, -1, 225], [-1, 1, 315]].forEach(([x, z, a], i) => b.box(`${id}#${3 + i}`, [x * m - s, y, z * m - 2], [x * m + s, y + h, z * m], iron, { origin: [x * m, y, z * m], rotation: [0, a, 0] })); };
const tap = (b, z, name) => { b.box('tap#1', [-6, 29, z - 1], [6, 40, z + 1], iron); b.box('tap_in', [-3.5, 31, z - 1.1], [3.5, 37.5, z - 0.9], molten(name)); b.box('tap#2', [-5, 29, -24], [5, 30, z], fired); for (const s of [-1, 1]) b.box(`tap#${s > 0 ? 4 : 3}`, [s * 3.5, 30, -24], [s * 5, 32.6, z], fired); b.box('tap_run', [-3.5, 30, -24], [3.5, 31, z], molten(name)); };

const beehive = (name) => make(`a_${name}`, [3, 3], 3, (b) => {
  base(b, 'orange'); ports(b); brick(b, 'drum', { from: [-15, 16, -15], to: [15, 34, 15], cut: 7, seed: 4, openings: HOLES }); hoop(b, 'hoop', 32, 15, 7);
  brick(b, 'dome_1', { from: [-13.4, 34, -13.4], to: [13.4, 40, 13.4], cut: 6.2, seed: 6 }); brick(b, 'dome_2', { from: [-10.4, 40, -10.4], to: [10.4, 44, 10.4], cut: 4.8, seed: 8 }); brick(b, 'dome_3', { from: [-6.4, 44, -6.4], to: [6.4, 47, 6.4], cut: 2.6, seed: 9 });
  chimney(b, 'chimney', { at: [-16.6, 16.6], y0: 3, y1: 47.8, w: 6.5, top: 'crown', bands: 1, from: 'drum', cause: 'fire', seed: 6 }); tap(b, -15, name);
});
const bottle = (name) => make(`b_${name}`, [3, 3], 3, (b) => {
  base(b, 'red'); ports(b); brick(b, 'drum', { from: [-15, 16, -15], to: [15, 32, 15], cut: 7, palette: 'red', seed: 4, openings: HOLES });
  [[32, 37, 13], [37, 42, 10.6], [42, 47, 8.4], [47, 56, 6.4]].forEach(([y0, y1, r], i) => brick(b, `neck_${i}`, { from: [-r, y0, -r], to: [r, y1, r], cut: r * 0.45, palette: 'red', seed: 5 + i })); hoop(b, 'hoop', 36, 13, 5.85); hoop(b, 'lip', 54.6, 6.4, 2.9, 2); b.box('mouth', [-4, 55, -4], [4, 56.7, 4], dark);
  tap(b, -15, name);
});
const cupola = (name) => make(`c_${name}`, [3, 3], 4, (b) => {
  base(b, 'fire', 13, 5.5); ports(b); brick(b, 'arm_e', { from: [13, 0, -8], to: [16, 16, 8], palette: 'fire', seed: 5 });
  brick(b, 'drum', { from: [-11, 16, -11], to: [11, 34, 11], cut: 4.6, palette: 'fire', seed: 4, openings: HOLES });
  b.prism('shell', [0, 45, 0], 10, 22, 'y', plate, 8); [36, 44, 52].forEach((y, i) => hoop(b, `hoop${i}`, y, 10.2, 5.6)); brick(b, 'top', { from: [-8, 56, -8], to: [8, 62, 8], cut: 3.4, palette: 'fire', seed: 9 }); b.box('mouth', [-5, 61, -5], [5, 62.1, 5], dark); b.box('charge', [9.6, 40, -3.5], [11.6, 48, 3.5], steel);
  tap(b, -11, name);
});
const runner = (id, name, skin = fired) => make(`${id}_runner_${name}`, [1, 1], 2, (b) => {
  b.box('bed', [-5, 27, -8], [5, 28, 8], skin); for (const s of [-1, 1]) b.box(`wall#${s}`, [s * 3.5, 28, -8], [s * 5, 31, 8], skin); b.box('metal', [-3.5, 28, -8], [3.5, 29.6, 8], molten(name));
  b.box('yoke', [-6, 25.6, -1.5], [6, 27, 1.5], iron); b.box('leg', [-1.6, 1.4, -1.5], [1.6, 25.6, 1.5], iron); b.box('foot', [-4, 0, -4], [4, 1.4, 4], iron);
});
const exit = (b) => { itemExit(b, 'out', { face: 'south', cell: [0, 0], closing: 'curtain', item: { size: [5.6, 2.2, 4.4], metal: ['br', 5], hot: true } }); };
const bowl = (b, y0, y1, r, skin = metal('gm', 2.5, rivets(6))) => { b.prism('bowl', [0, (y0 + y1 - 2) / 2, 0], r - 1.2, y1 - 2 - y0, 'y', skin, 8); b.prism('rim', [0, y1 - 1, 0], r, 2, 'y', iron, 8); b.prism('bath', [0, y1 - 0.4, 0], r - 1.6, 1.2, 'y', molten('alloy'), 8); };
const posts = (b, y0, y1) => [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([x, z], i) => b.box(`post${i}`, [x * 6.4, y0, z * 6.4], [x * 8, y1, z * 8], iron));

// A: a wheel in the rising heat turns the paddle in the pot
const stirred = () => make('a_pot', [1, 1], 3, (b) => {
  exit(b); bowl(b, 20, 28, 7.6); b.box('pour', [-1, 16, -1], [1, 20, 1], molten('alloy')); posts(b, 16, 42);
  b.box('beam#1', [-8, 42, -1.4], [8, 44, 1.4], iron); b.box('beam#2', [-8, 42, -8], [-6.4, 44, 8], iron); b.box('beam#3', [6.4, 42, -8], [8, 44, 8], iron); b.box('shaft', [-0.9, 24, -0.9], [0.9, 46, 0.9], steel);
  for (let i = 0; i < 6; i++) { const a = i * 60, t = (a * Math.PI) / 180, m = [Math.cos(t) * 4.2, 38, -Math.sin(t) * 4.2]; b.box(`blade${i}`, [m[0] - 3.2, 37.4, m[2] - 1.7], [m[0] + 3.2, 38.4, m[2] + 1.7], metal('br', 4), { origin: m, rotation: [0, a, 0] }); }
  b.box('paddle', [-5, 26, -0.8], [5, 30, 0.8], steel);
});
// B: the pot hangs on two pins; full, it tips by its own weight and a counterweight brings it back
const tipping = () => make('b_pot', [1, 1], 3, (b) => {
  exit(b); for (const s of [-1, 1]) { b.box(`stand#${s}`, [s * 6.6, 16, -2], [s * 8, 36, 2], iron); b.box(`arm#${s}`, [s * 5.2, 22, -8], [s * 6.5, 24, 6], steel); }
  b.prism('bowl', [0, 23.5, 0], 5, 8, 'y', metal('gm', 2.5, rivets(5)), 8, {}); b.prism('bath', [0, 27.6, 0], 4, 0.6, 'y', molten('alloy'), 8); b.box('lip', [-2, 26, 4.6], [2, 27.5, 7.6], iron); b.box('pour', [-1, 17, 6], [1, 26.8, 7.6], molten('alloy')); b.box('beam', [-8, 36, -2], [8, 38.5, 2], iron);
  b.box('weight', [-6.4, 18, -8], [6.4, 24, -5], metal('or', 3, rivets(4)));
});
// C: no moving part: the metals fall from basin to basin and mix on the way
const cascade = () => make('c_pot', [1, 1], 3, (b) => {
  exit(b); posts(b, 16, 30); const basin = (id, y, z0, z1) => { b.box(`${id}#1`, [-6.3, y, z0], [6.3, y + 1, z1], fired); b.box(`${id}#2`, [-6.3, y + 1, z0], [-5, y + 3.4, z1], fired); b.box(`${id}#3`, [5, y + 1, z0], [6.3, y + 3.4, z1], fired); b.box(`${id}#4`, [-5, y + 1, z0], [5, y + 3, z1], molten('alloy')); };
  basin('top', 25, -8, 5); basin('mid', 20.5, -3, 8); basin('low', 16.2, -8, 4); b.box('fall1', [-3, 23, 5], [3, 28, 6], molten('alloy')); b.box('fall2', [-3, 18, -4], [3, 23, -3], molten('alloy'));
});
// D: one mass of brick under a common hood. Not the structure of today
const mass = () => make('d_mass', [9, 9], 5, (b) => {
  floor(b, 'floor', { variant: 'slabs', tone: 'dark', seed: 5, holes: [...[0, 1, 2, 6, 7, 8].flatMap((i) => [0, 1, 2, 6, 7, 8].map((j) => [i, j])), ...[3, 4, 5].flatMap((i) => [6, 7, 8].map((j) => [i, j]))] });
  brick(b, 'heart', { from: [-20, 3, -20], to: [20, 16, 20], cut: 6, seed: 3 }); b.prism('bath_rim', [0, 17, 0], 13, 3, 'y', iron, 12); b.prism('bath', [0, 18.2, 0], 11.4, 1.6, 'y', molten('alloy'), 12);
  [[1, 1], [-1, 1], [1, -1], [-1, -1]].forEach(([x, z], i) => brick(b, `pillar${i}`, { from: [Math.min(x * 12, x * 19), 16, Math.min(z * 12, z * 19)], to: [Math.max(x * 12, x * 19), 40, Math.max(z * 12, z * 19)], seed: 6 + i }));
  b.box('lintel', [-20, 40, -20], [20, 43, 20], iron); [[43, 50, 18], [50, 57, 14], [57, 64, 10.5], [64, 80, 7.5]].forEach(([y0, y1, r], i) => brick(b, `hood${i}`, { from: [-r, y0, -r], to: [r, y1, r], cut: r * 0.4, seed: 10 + i })); hoop(b, 'lip', 78, 7.5, 3, 2); b.box('mouth', [-5, 79, -5], [5, 80.2, 5], dark);
  const kiln = (n, at, dir, name) => { const P = (u, y, v) => (dir === 'x' ? [at[0] + Math.sign(at[0]) * v, y, u] : [u, y, at[1] + Math.sign(at[1]) * v]); const bx = (id, a, z, mat) => { const p = P(...a), q = P(...z); return mat === 'brick' ? brick(b, `${id}${n}`, { from: p.map((v, i) => Math.min(v, q[i])), to: p.map((v, i) => Math.max(v, q[i])), seed: 20 + n }) : b.box(`${id}${n}`, p, q, mat); };
    bx('vault', [-20, 3, -20], [20, 22, 20], 'brick'); bx('vault_b', [-16, 22, -19], [16, 29, 19], 'brick'); bx('vault_c', [-10, 29, -18], [10, 34, 18], 'brick'); bx('band_a', [-20.5, 20, -12], [20.5, 22, -9], iron); bx('band_b', [-20.5, 20, 9], [20.5, 22, 12], iron); bx('spout', [-4, 22, -34], [4, 24, -19], fired); bx('flow', [-2.5, 24, -34], [2.5, 25, -19.2], molten(name)); };
  kiln(0, [-48, 0], 'x', 'copper'); kiln(1, [48, 0], 'x', 'tin'); kiln(2, [0, -48], 'z', 'zinc');
  port(b, 'in_w', { kind: 'firebox', face: 'west', cell: [4, 0] }); port(b, 'in_e', { kind: 'firebox', face: 'east', cell: [4, 0] }); b.box('tap#1', [-3, 9, 19.5], [3, 15, 21], iron); b.box('tap_in', [-1.5, 10.5, 21], [1.5, 13.5, 21.2], molten('alloy'));
});
const PLACES = [['copper', [-3, 0], -90], ['tin', [3, 0], 90], ['zinc', [0, -3], 180]];
const laid = (kiln, id, pot) => [...PLACES.flatMap(([name, [x, z], yaw]) => [{ ...kiln(name), at: [x, z], yaw }, { ...runner(id, name), at: [x / 3, z / 3], yaw }]), { ...pot(), at: [0, 0], yaw: 0 }];
export const CONCEPTS = { a: () => laid(beehive, 'a', stirred), b: () => laid(bottle, 'b', tipping), c: () => laid(cupola, 'c', cascade), d: () => [{ ...mass(), at: [0, 0], yaw: 0 }, { ...make('d_exit', [1, 1], 1, (b) => { exit(b); b.box('gutter', [-2, 16, -8], [2, 17, 2], fired); b.box('flow', [-1.2, 17, -8], [1.2, 17.6, 1], molten('alloy')); }), at: [0, 1.8], yaw: 0 }] };
