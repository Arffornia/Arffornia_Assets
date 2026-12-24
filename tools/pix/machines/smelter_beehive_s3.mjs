// Smelter, tier 0, third finish (owner, 2026-12-23, M3 to M5), made of the shared kit (docs/KIT.md). Process sheet:
// smelter_beehive_s1.process.md, "Third finish".
// Ore goes in through the port sunk in the crown. The tap pours into a mould on rails, on the roof of the output port;
// the mould rolls under its hood, drops the ingot into the port, and it leaves through the curtain just below.
import { addRamp, GLOW, hsh, RAMPS } from '../pix.mjs';
import { blockTexture } from '../blockpart.mjs';
import { bolt } from '../../../concepts/hand-blocks/v3/material.mjs';
import { arch, beltTracks, brick, chimney, exitTracks, fallen, fireClips, fireTracks, floor, gauge, gaugeTracks, HIDDEN, itemExit, keysOf, metal, onBelt, port, rivets, SHOWN, SLAT_STEP, valve, valveTracks } from '../kit.mjs';

addRamp('amber', ['#5c1c04', '#b4460c', '#ff8a1e', '#ffc24e', '#fff2c4'], null, { glow: true });
addRamp('flame', ['#c42e1a', '#d0661c', '#dd7b2a', '#f1a652', '#fad290'], null, { glow: true });
addRamp('crust', ['#0d0908', '#1d1411', '#33241d', '#54402f', '#8a7a6c'], null);
addRamp('rock', ['#1f2023', '#3a3b3f', '#5a5b60', '#7d7e83', '#a6a7ab'], null);
addRamp('ore', ['#3a2418', '#6e4532', '#a4704f', '#d0a07c', '#f0cfae'], null);

const L = 6;
const OUT = { face: 'east', cell: [1, 0], closing: 'curtain', item: { size: [5.6, 2.2, 4.4], metal: ['st', 5], hot: true } };
const POUR = [0.3, 1.7], ROLL = [2.2, 2.95], DROP = 3.02, BACK = [3.45, 4.4], TRAVEL = 8;
// [name, y0, y1, half width, corner cut]
const COURSES = [['dome_1', 21, 27, 15.4, 7.7], ['dome_2', 27, 33, 14.2, 7.1], ['dome_3', 33, 39, 12.4, 6]];
const CROWN = { from: [-10.2, 39, -10.2], to: [10.2, 45, 10.2], cut: 4.2, palette: 'orange', seed: 9 };
const ORE = { kind: 'item_in', face: 'up', cell: [1, 1] };
const DIAL = { at: [0, 25.5, 15.4], face: 'south' }, TAP_VALVE = { at: [16.4, 29, 4.2], pipe: 'tap', face: 'east', r: 1, wheel: 3.4 };
const CORNERS = [[1, 1, 45], [1, -1, 135], [-1, -1, 225], [-1, 1, 315]];

export const meta = {
  title: 'Smelter (beehive kiln, third finish)', note: 'Ore to ingots in a coal-fired brick kiln. Tier 0.', footprint: [3, 3], height: 3, tier: 0,
  density: true,
  process: [
    { name: 'ore mouth', parts: ['port_ore#*', 'ore#*'] },
    { name: 'firebox', parts: ['port_fire#*', 'fire_*'] },
    { name: 'stoke holes', parts: ['stoke_*'] },
    { name: 'tap and mould', parts: ['tap#*', 'mould#*', 'hood#*', 'bench#*'] },
    { name: 'output port', parts: ['port_out#*'] },
    { name: 'slag pot', parts: ['slag_pot#*', 'slag#*', 'slag_spout'] },
  ],
  joints: {
    glow: { type: 'free', light: true, drawing: true, why: 'what the fire keeps red: stoke holes, slag' },
    stream: { type: 'free', light: true, why: 'the metal stream from the tap' },
    ingot_hot: { type: 'free', light: true, drawing: true, why: 'the metal rises in the mould, then sets there' },
    mould: { type: 'prismatic', axis: 'z' },
    ore_ride: { type: 'free', light: true, drawing: true, why: 'the ore on the belt of the port: alike on each slat, so it starts again with the belt' },
  },
  lint: { allow: [
    { a: 'dome_*', b: 'port_ore#*', check: 'overlap', why: 'the ore port is sunk in the crown' },
    { a: 'crown#*', b: 'port_ore#*', check: 'overlap', why: 'the ore port is sunk in the crown' },
    { a: 'tap_valve_wheel#*', check: 'thin', why: 'a hand wheel' },
    { a: 'port_out#*', b: 'drum*', check: 'overlap', why: 'the port stands in the wall' },
    ...['port_out#*', 'port_fire#*'].map((a) => ({ a, b: 'plinth#*', check: 'overlap', why: 'the foot of the kiln closes round the port' })),
    { a: 'port_out#*', b: 'bench#*', check: 'overlap', why: 'the bench lies on the roof of the port' },
    { a: 'slag_spout', b: 'drum*', check: 'overlap', why: 'the slag notch runs through the wall' },
    { a: 'flue#*', b: '*', check: 'overlap', why: 'the brick flue is built into the kiln and the chimney' },
    { a: 'head_band', b: 'chimney_*', check: 'overlap', why: 'an iron band under the head of the chimney' },
    { a: 'link_band#*', b: '*', check: 'overlap', why: 'an iron band round the flue' },
    { a: 'hoop_*', b: '*', check: 'overlap', why: 'an iron band round the brickwork' },
    { a: 'mould#*', check: 'thin', why: 'a cast tray on rails that carries one ingot' },
    ...['stoke_fire*', 'stream#*', 'hot_*'].map((a) => ({ a, check: 'thin', why: 'fire or metal, not a driving part' })),
  ] },
};
meta.fx = [{ id: 'hood_steam', kind: 'steam', at: [19.7, 22.6, -4], anims: ['working'], when: [[2.9, 3.6]], rise: 14, spread: 2.4, life: 0.8, count: 7, size: 0.9 }];
export const look = { glow: 1.2 };

const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const ramp = (pick) => ({ paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const [name, level] = pick(x, y, c), colour = hexRgb(RAMPS[name][Math.max(0, Math.min(4, level))]); c.put(x, y, colour); if (GLOW.has(name)) c.glow(x, y, colour); } } });

export const SOOT = [[0, 17, 17, 9], [0, 15, -17, 9], [-17, 15, 0, 9], [0, 46, 0, 12]]; // over the fire, the stoke holes and the mouth
export function build(b) {
  floor(b, 'floor', { variant: 'slabs', tone: 'dark', holes: [[1, 1], [1, 2], [2, 1]], seed: 4 });
  port(b, 'ore', ORE);
  // its own bone: the mod hides it when a Create port takes the firebox's place, and draws that port itself
  b.group('drive_firebox', [0, 8, 16], () => port(b, 'fire', { kind: 'firebox', face: 'south', cell: [1, 0] }));
  itemExit(b, 'out', OUT);

  // ---------------------------------------------------------------- the kiln
  // the walls go round the port blocks
  const HOLES = [[[-8, 0, 8], [8, 15, 24]], [[8, 0, -8], [24, 15, 8]]], palette = 'orange';
  // no brick stands out where the hoops, the iron at the back, the tap, the chimney and the arches are
  const FREE = [[[-25, 18.6, -25], [25, 21.2, 25]], [[-25, 30.8, -25], [25, 33.2, 25]], [[8, 3, -10], [25, 28, 11]], [[-9, 3, 15], [16, 20, 25]], [[-9.4, 3, -19], [9.4, 33.4, -13]], [[-19, 3, -6.4], [-15, 19, 6.4]], [[8, 3, -25], [25, 50, -8]]];
  brick(b, 'plinth', { from: [-16.9, 3, -16.9], to: [16.9, 6, 16.9], cut: 8.9, palette, seed: 14, openings: [...HOLES, [[-9, 0, -20], [9, 9, -12]], [[-20, 0, -5.4], [-12, 9, 5.4]]] });
  brick(b, 'drum', { from: [-16, 6, -16], to: [16, 21, 16], cut: 8, palette, seed: 2, openings: HOLES, soot: SOOT, proud: 4, clear: FREE });
  COURSES.forEach(([name, y0, y1, r, cut], i) => brick(b, name, { from: [-r, y0, -r], to: [r, y1, r], cut, palette, seed: 23 + i, soot: SOOT, proud: 2, clear: FREE }));
  brick(b, 'crown', { ...CROWN, openings: [[[-8, 0, -8], [8, 48, 8]]], soot: SOOT, proud: 4 });
  arch(b, 'arch_fire', { at: [0, 16, 16], face: 'south', w: 15.8, h: 2.98, seed: 2 }); arch(b, 'arch_n', { at: [0, 14.7, -16], face: 'north', w: 12, h: 3.4, seed: 3 }); arch(b, 'arch_w', { at: [-16, 14.7, 0], face: 'west', w: 12, h: 3.4, seed: 4 });
  const band = (id, y, r, q, h) => {
    const strap = metal('gm', 3.5, rivets(7)), w = r + 0.5, s = q / Math.SQRT2 + 0.3, m = r - q / 2 + 0.36;
    b.box(`${id}#1`, [-(r - q) - 0.1, y, -w], [r - q + 0.1, y + h, w], strap, { hide: ['east', 'west'] }); b.box(`${id}#2`, [-w, y + 0.01, -(r - q) - 0.1], [w, y + h - 0.01, r - q + 0.1], strap, { hide: ['north', 'south'] });
    CORNERS.forEach(([sx, sz, a], i) => { const o = [sx * m, y, sz * m]; b.box(`${id}#${3 + i}`, [o[0] - s, y + 0.01, o[2] - 2], [o[0] + s, y + h - 0.02, o[2]], strap, { origin: o, rotation: [0, a, 0], hide: ['north', 'east', 'west', 'down'] }); });
  };
  band('hoop_1', 19.2, 16, 8, 1.6);
  band('hoop_2', 31.3, 14.2, 7.1, 1.5);

  chimney(b, 'chimney', { at: [17, -17], y0: 3, y1: 47.8, w: 7, top: 'crown', from: 'drum', cause: 'fire', bands: 1, seed: 6, door: 'north' });
  b.box('head_band', [12.6, 38.8, -21.4], [21.4, 40.1, -12.6], metal('gm', 3.5, rivets(4)));
  b.box('link_band#1', [11.2, 23.5, -16.5], [12.7, 30.5, -8.5], metal('gm', 3.5, rivets(4)));
  b.box('link_band#2', [9.3, 23.5, -16.5], [10.4, 30.5, -8.5], metal('gm', 3.5, rivets(4)));
  brick(b, 'flue', { from: [8, 24, -16], to: [15, 30, -9], palette: 'orange', seed: 8 });

  // ---------------------------------------------------------------- the back: what the stoker works at
  const beam = metal('gm', 3.5, (q, f) => { if (f !== 'north') return; for (let y = 3; y < q.h - 2; y += 6) bolt(q, q.w >> 1, y); }), hatch = metal('gm', 4, rivets(3));
  // buckstays: the iron posts that keep hot brickwork from bulging, held by the two hoops
  for (const [i, x] of [-8.4, 6].entries()) { b.box(`stay${i}#1`, [x, 3, -17.8], [x + 2.4, 31.4, -16], beam); b.box(`stay${i}#2`, [x - 0.6, 3, -18.6], [x + 3, 5.4, -17.8], hatch); b.box(`stay${i}#3`, [x - 0.6, 31.4, -18.4], [x + 3, 33, -13.8], hatch); }
  // the soot door in the shoulder
  b.box('soot_door#1', [-4.4, 21, -17], [4.4, 27.3, -14.8], hatch);
  b.box('soot_door#2', [-3.2, 21.8, -17.9], [3.2, 26.5, -17], metal('gm', 2.6, (q, f) => { if (f === 'north') for (const y of [1, 3]) q.shr(1, y, q.w - 2, 1, -2); }));
  b.box('soot_door#3', [-4, 23.6, -18.6], [-1.8, 24.7, -17.9], metal('br', 5)); for (const [i, y] of [22, 25.2].entries()) b.box(`soot_door#${4 + i}`, [2.4, y, -18.2], [4.8, y + 1.1, -16.9], metal('st', 4));

  // ---------------------------------------------------------------- ore in the mouth
  const oreFace = (level) => ramp((x, y, c) => { const h = hsh(x >> 1, y >> 1, c.seed); return h < 0.3 ? ['rock', c.face === 'up' ? 3 : 2] : ['ore', level + (c.face === 'up' ? 1 : 0) + (h > 0.8 ? 1 : 0)]; });
  // the heap leaves the belt of the port free: from above, lumps ride down it into the kiln
  b.box('ore#1', [-5.4, 40.7, -5.4], [5.4, 43.4, -0.6], oreFace(1));
  [[-3, 44.2, -3.3, 2, 20, 2], [2.4, 43.6, -1.2, 1.6, 50, 1], [3, 43.8, -3.8, 1.7, 10, 2], [-0.4, 45.4, -3, 1.9, 35, 2]].forEach(([x, y, z, q, a, l], i) => b.box(`ore#${i + 2}`, [x - q, y - q * 0.9, z - q], [x + q, y + q * 0.9, z + q], oreFace(l), { origin: [x, y, z], rotation: [0, a, 0] }));
  b.group('ore_ride', [0, 44, 4], () => [0, 1, 2].forEach((i) => {
    const x = -2, q = 1.4, [y, z] = onBelt(i * SLAT_STEP + 0.5, q * 0.75); b.box(`ore_ride#${i + 1}`, [x - q, 40 + z - q * 0.8, -y - q * 0.8], [x + q, 40 + z + q * 0.8, -y + q * 0.8], oreFace(2));
  }));

  // ---------------------------------------------------------------- what the stoker reads and turns: the heat of the kiln, the tap
  gauge(b, 'heat', DIAL);
  valve(b, 'tap_valve', TAP_VALVE);

  // ---------------------------------------------------------------- stoke holes on the two blind sides
  const iron = metal('gm', 3.5, rivets(5)), bar = metal('st', 2.5), frame = metal('gm', 3.5, (s, f) => { if (f === 'west' || f === 'north') s.shr(2, 0, s.w - 4, s.h, -3); });
  const fire = (frame) => ramp((x, y, c) => {
    const t = blockTexture('firebox_a'), row = Math.max(0, Math.min(8, y + 9 - c.h)), o = ((frame * 64 + 2 + row) * t.w + 3 + Math.min(10, x)) * 4, [red, green] = [t.data[o], t.data[o + 1]];
    return red < 60 ? ['crust', 1] : ['flame', green < 60 ? 0 : green < 110 ? 1 : green < 150 ? 2 : green < 200 ? 3 : 4];
  });
  const stoke = (id, P) => {
    const put = (n, f, t, mat, o) => b.box(`stoke_${id}#${n}`, P(f), P(t), mat, o);
    put(1, [-5, 5.4, -0.4], [5, 13, 0.6], frame); put(2, [-5, 12.8, -0.38], [5, 14.6, 1.7], iron); put(3, [-5.4, 3.6, -0.4], [5.4, 5.4, 2.4], iron);
    put(4, [-1.7, 5.4, 0.6], [-0.6, 12.8, 1.5], bar); put(5, [0.7, 5.4, 0.6], [1.8, 12.8, 1.5], bar);
  };
  const W = ([u, y, d]) => [-16 - d, y, u], N = ([u, y, d]) => [u, y, -16 - d];
  stoke('w', W); stoke('n', N);
  const runny = ramp((x, y, c) => ['amber', hsh(x >> 1, y >> 1, c.seed) < 0.75 ? 1 : 2]);
  b.group('glow', [0, 5.4, 0], () => {
    b.box('hot_run#1', [10.5, 14.5, 12], [12.1, 14.75, 20.42], runny, { hide: ['down'] }); b.box('hot_run#2', [10.6, 10.2, 20.41], [12, 14.74, 21.2], runny);
    b.box('hot_slag', [9.8, 10.3, 18.1], [14.2, 10.6, 22.5], ramp((x, y) => (hsh(x >> 1, y >> 1, 77) < 0.4 ? ['crust', 2] : ['amber', hsh(x >> 1, y >> 1, 78) < 0.6 ? 1 : 2])), { hide: ['down'] });
    b.box('stoke_fire_w', W([-3, 5.4, 0.62]), W([3, 12.4, 0.68]), fire(1), { hide: ['east', 'up', 'down', 'north', 'south'] });
    b.box('stoke_fire_n', N([-3, 5.4, 0.62]), N([3, 12.4, 0.68]), fire(2), { hide: ['south', 'up', 'down', 'east', 'west'] });
  });

  // ---------------------------------------------------------------- tap, mould on rails, hood
  const hole = metal('gm', 3.5, (s, f) => { if (f !== 'east') return; s.shr(2, 1, s.w - 4, s.h - 2, -3); });
  b.box('tap#1', [14.8, 21.2, 1.2], [16.8, 27, 7.2], hole);
  b.box('tap#2', [16.7, 22.8, 2.6], [20.4, 23.6, 5.8], metal('gm', 2)); for (const [i, z] of [2.6, 5].entries()) b.box(`tap#${3 + i}`, [16.7, 23.6, z], [20.4, 24.6, z + 0.8], iron);
  for (const [i, x] of [17.2, 21].entries()) b.box(`bench#${i + 2}`, [x, 15.8, -7.9], [x + 1.2, 16.8, 8.4], bar);
  b.box('bench#1', [15.9, 14.4, -10.4], [23.4, 15.8, 10.4], metal('gm', 3.5, rivets(5)));
  b.box('bench#4', [16.6, 2.6, -10.4], [18.8, 14.4, -8.4], iron); b.box('bench#5', [14.4, 11, 8.4], [20, 14.4, 10.4], iron);
  // open bars: the hot ingot is seen inside, then it drops out of the mould into the port
  for (const [i, [x0, x1]] of [[15.9, 17.3], [22.3, 23.7]].entries()) b.box(`hood#${i + 1}`, [x0, 20.8, -8.6], [x1, 22.2, 0], iron);
  for (const [i, z] of [-8.59, -4.6].entries()) b.box(`hood#${i + 3}`, [17.3, 20.81, z], [22.3, 22.1, z + 1.4], bar);
  b.box('hood#6', [22.9, 15.7, -8.6], [23.69, 20.8, 0], metal('or', 3.5, (q, f) => { if (f === 'east') q.shr(0, 2, q.w, 1, -1.2); }));
  b.box('hood#7', [15.9, 15.7, -8.59], [22.9, 20.8, -7.95], metal('gm', 3));
  const tray = metal('gm', 4), lip = metal('st', 4);
  b.group('mould', [19.7, 17, 4.2], () => {
    b.box('mould#1', [16.6, 16.8, 0.2], [22.8, 17.6, 8.2], tray);
    b.box('mould#2', [16.6, 17.6, 0.2], [17.5, 19.9, 7], lip); b.box('mould#3', [21.9, 17.6, 0.2], [22.8, 19.9, 7], lip);
    b.box('mould#4', [17.5, 17.6, 0.2], [21.9, 19.9, 1.4], lip);
    b.box('mould#5', [16.2, 16.9, 7], [22.9, 20.6, 8.21], metal('gm', 4, rivets(4)));
    b.box('mould#6', [18.4, 18, 8.2], [21, 19, 9.4], metal('br', 4));
    b.group('ingot_hot', [19.7, 18.6, 4.2], () => b.box('ingot_hot', [17.5, 17.55, 1.4], [21.9, 19.7, 7], ramp((x, y, c) => { const q = Math.min(x, y, c.w - 1 - x, c.h - 1 - y); return ['amber', q === 0 ? 1 : (x >> 1) === 1 ? 3 : 2]; })));
  });
  b.group('stream', [20.9, 23.8, 4.2], () => { const flow = ramp((x) => ['amber', x ? 2 : 3]); b.box('stream#1', [20.4, 17.7, 3.6], [21.5, 24, 4.8], flow); b.box('stream#2', [16.9, 23.5, 3.5], [20.41, 23.99, 4.9], flow, { hide: ['down'] }); });

  // ---------------------------------------------------------------- slag: notch, spout and pot, right of the fire
  const slag = (l) => ramp((x, y, c) => ['crust', l + (c.face === 'up' ? 1 : 0) + (hsh(x >> 1, y >> 1, c.seed) < 0.3 ? 1 : 0)]);
  b.box('slag_spout', [9.7, 13.2, 11.5], [12.9, 14.6, 20.4], metal('gm', 3, (s, f) => { if (f === 'up') s.shr(1, 0, s.w - 2, s.h, -2); }));
  b.box('slag_pot#1', [9, 3, 17.4], [15, 9, 23.2], metal('gm', 3)); b.box('slag_pot#2', [8.5, 8, 16.9], [15.5, 9.6, 23.7], metal('gm', 4, rivets(3)));
  b.box('slag#1', [9.4, 9.5, 17.8], [14.6, 10.4, 22.8], slag(1));

  // ---------------------------------------------------------------- one motion: pour, set, roll under the hood, out through the curtain
  const ease = (t, [a, z]) => { const u = Math.max(0, Math.min(1, (t - a) / (z - a))); return u * u * (3 - 2 * u); };
  const roll = (t) => [0, 0, -TRAVEL * (t < BACK[0] ? ease(t, ROLL) : 1 - ease(t, BACK))];
  const rise = [POUR[0] + 0.2, POUR[1]];
  const off = { scale: [[0, HIDDEN], [1, HIDDEN]] };
  // the needle climbs when the machine starts, breathes with each pouring and falls when it stops
  const heat = (t) => 0.66 + 0.05 * Math.sin((2 * Math.PI * t) / 1.5) - 0.16 * (ease(t, POUR) - ease(t, [2, 4.6]));
  const needle = (D, value) => gaugeTracks(b, 'heat', DIAL, D, value);
  const feed = beltTracks(b, 'ore', ORE, L), ride = { ...feed, ore_ride: feed.ore_belt };
  const working = {
    ...ride, ...needle(L, heat), ...valveTracks(b, 'tap_valve', TAP_VALVE, L, [[POUR[0] + 0.1, POUR[1]]]),
    ...fireTracks('fire', L), ...exitTracks(b, 'out', OUT, { L, t0: 3.3, gone: 5.85, ready: 0.1 }),
    glow: { scale: Array.from({ length: L * 4 + 1 }, (_, i) => [i / 4, [1, i % (L * 4) ? 0.92 + 0.08 * hsh(i, 1, 3) : 1, 1]]) },
    stream: { scale: [[0, HIDDEN], [POUR[0], [1, 0.02, 1]], [POUR[0] + 0.2, SHOWN], [POUR[1], SHOWN], [POUR[1] + 0.1, [0.4, 1, 0.4]], [POUR[1] + 0.25, HIDDEN], [L, HIDDEN]] },
    ingot_hot: { position: [[0, [0, -2.4, 0]], [rise[0], [0, -2.4, 0]], [rise[1], [0, 0, 0]], ...keysOf((t) => [0, -Math.min(2.4, fallen(t - DROP)), 0], DROP, DROP + 0.25), [L, [0, -2.4, 0]]], scale: [[0, HIDDEN], [rise[0] - 0.01, HIDDEN], [rise[0], SHOWN], [DROP + 0.27, SHOWN], [DROP + 0.28, HIDDEN], [L, HIDDEN]] },
    mould: { position: keysOf(roll, 0, L) },
  };
  b.anim('working', L, working);
  // ---------------------------------------------------------------- the clips the mod plays round the loop
  // `start` and `stop` begin or end on the loop's first pose, so the machine never jumps between them
  const rest = { ingot_hot: off, stream: off, out_item: off, mould: { position: [[0, [0, 0, 0]], [1, [0, 0, 0]]] } };
  b.anim('start', 1.2, { ...needle(1.2, (t) => heat(0) * ease(t, [0, 1.2])), ingot_hot: off, out_item: off, mould: { position: keysOf((t) => [0, 0, -1.6 * Math.sin(Math.PI * ease(t, [0.1, 0.9]))], 0, 1.2) }, stream: off });
  b.anims.at(-1).loop = 'once';
  b.anim('stop', 1.2, { ...needle(1.2, (t) => heat(0) * (1 - ease(t, [0, 1.2]))), ingot_hot: off, out_item: off, mould: rest.mould, stream: { scale: [[0, HIDDEN], [0.1, [0.35, 0.02, 0.35]], [0.35, [0.35, 1, 0.35]], [0.5, [0.25, 1, 0.25]], [0.75, HIDDEN], [1.2, HIDDEN]] } });
  b.anims.at(-1).loop = 'once';
  // the output is full: the last ingot stays on the chute, the next one waits red in the mould under the tap
  const cast = exitTracks(b, 'out', OUT, { L, t0: 3.3, gone: 5.85, ready: 0.1 }), JAM = 5.4;
  const upTo = (track, t1) => Object.fromEntries(Object.entries(track).map(([ch, keys]) => { const kept = keys.filter(([t]) => t <= t1); return [ch, kept.at(-1)[0] < t1 ? [...kept, [t1, kept.at(-1)[1]]] : kept]; }));
  const last = (track) => Object.fromEntries(Object.entries(track).map(([ch, keys]) => [ch, [[0, keys.at(-1)[1]], [1, keys.at(-1)[1]]]]));
  const jam = { ...needle(JAM, (t) => heat(t) * (1 - ease(t, [3.6, JAM])) + 0.2 * ease(t, [3.6, JAM])), tap_valve_wheel: upTo(working.tap_valve_wheel, JAM), ...Object.fromEntries(Object.entries(cast).map(([bone, track]) => [bone, upTo(track, JAM)])), stream: upTo(working.stream, JAM), ingot_hot: upTo(working.ingot_hot, JAM), mould: upTo(working.mould, JAM) };
  b.anim('jam', JAM, jam); b.anims.at(-1).loop = 'once';
  b.anim('blocked', 1, Object.fromEntries(Object.entries(jam).map(([bone, track]) => [bone, last(track)])));
  // the fire has clips of its own: it burns as long as there is fuel, whether or not something melts
  const FIRE = 3, glows = {
    fire: { scale: Array.from({ length: FIRE * 4 + 1 }, (_, i) => [i / 4, [1, i % (FIRE * 4) ? 0.92 + 0.08 * hsh(i, 1, 3) : 1, 1]]) },
    light: { scale: [[0, HIDDEN], [0.5, HIDDEN], [0.51, SHOWN], [1, SHOWN]] }, die: { scale: [[0, SHOWN], [1.2, SHOWN], [1.21, HIDDEN], [1.5, HIDDEN]] }, cold: off,
  };
  fireClips(b, 'fire', (clip) => ({ glow: glows[clip] }));
  b.anim('idle', 1, { ...needle(1, () => 0), ...Object.fromEntries(['glow', 'stream', 'ingot_hot', 'out_item', 'fire_fire0', 'fire_fire1', 'fire_fire2'].map((n) => [n, off])) });
}
