// Smelter, tier 0, second finish (owner, 2026-12-23): the validated stepped kiln with cut corners, fine masonry on an
// iron deck, and the player's own blocks on it. Process sheet: smelter_beehive_s1.process.md, "Second finish".
// The Firebox block is the fire, in the middle of the front. The melt sits above it; the tap over the output side
// pours into a mould on the Item Output Port, and the ingot slides down that block's chute. The Item Input Port's blue
// mouth is the crown hopper. Smoke leaves by the chimney at the back.
import { addRamp, hsh } from '../pix.mjs';
import { blockPart, blockTexture, facePoint } from '../blockpart.mjs';
import { brick, CORNERS, cutBox, deck, iron, paintAt } from '../detail.mjs';

addRamp('amber', ['#5c1c04', '#b4460c', '#ff8a1e', '#ffc24e', '#fff2c4'], null, { glow: true });
// the Firebox block's own flame colours, lit in the dark
addRamp('flame', ['#c42e1a', '#d0661c', '#dd7b2a', '#f1a652', '#fad290'], null, { glow: true });
addRamp('crust', ['#0d0908', '#1d1411', '#33241d', '#54402f', '#8a7a6c'], null);
addRamp('ore', ['#3a2418', '#6e4532', '#a4704f', '#d0a07c', '#f0cfae'], null);
addRamp('ironbar', ['#2a2c30', '#474b51', '#6b7077', '#959ba2', '#c4c9ce'], null);

const R = 16, C = 6, TOP = 37;
// [half width, corner cut, y0, y1, soldier course]
const STEPS = [[14.5, 5.5, 20, 24, false], [12.5, 4.5, 24, 28, true], [10, 3.6, 28, 32, false], [7, 2.4, 32, 35, true], [5, 1.6, 35, TOP, false]];

export const meta = {
  title: 'Smelter (stepped kiln, second finish)', note: 'Ore to ingots in a coal-fired brick kiln. Tier 0.', footprint: [3, 3], height: 3, tier: 0,
  density: true,
  ports: [{ id: 'out', kind: 'item', face: 'east', cell: [1, 0], block: 'item_output_port' },
    { id: 'in', kind: 'item', face: 'up', cell: [1, 1], block: 'item_input_port' }, { id: 'firebox', kind: 'fuel', face: 'south', cell: [1, 0], block: 'firebox' }],
  process: [
    { name: 'ore mouth', parts: ['port_in#*', 'ore#*'] },
    { name: 'firebox', parts: ['port_firebox#*', 'fire_back'] },
    { name: 'stoke holes', parts: ['stoke_*'] },
    { name: 'tap and mould', parts: ['tap#*', 'mould#*'] },
    { name: 'output port', parts: ['port_out#*', 'port_out'] },
    { name: 'slag pot', parts: ['slag_pot#*', 'slag#*', 'slag_spout'] },
  ],
  joints: {
    flame_a: { type: 'free', light: true, drawing: true, why: 'first drawing of the flames' },
    flame_b: { type: 'free', light: true, drawing: true, why: 'second drawing of the flames' },
    flame_c: { type: 'free', light: true, drawing: true, why: 'third drawing of the flames' },
    embers: { type: 'free', light: true, why: 'the coal bed glows while it burns, and the slag stays red' },
    stream: { type: 'free', light: true, why: 'the metal stream from the tap' },
    melt: { type: 'free', light: true, why: 'fresh metal in the mould, until it sets' },
    ingot: { type: 'free', respawn: true, why: 'the cast ingot slides down the chute, then is taken away' },
    slag_drip: { type: 'free', why: 'slag runs off while the tap pours' },
  },
  lint: { allow: [
    { a: 'chimney#*', b: 'dome_*', check: 'overlap', why: 'the chimney is built into the courses' },
    { a: 'hoop_*', b: 'chimney#*', check: 'overlap', why: 'the band runs round the chimney foot' },
    { a: 'port_out#*', b: 'base#*', check: 'overlap', why: 'the player\'s port block is built into the wall' },
    { a: 'mould#*', b: 'port_out#*', check: 'overlap', why: 'the mould drops its ingot through the roof of the port' },
    { a: 'slag_spout', b: 'base#*', check: 'overlap', why: 'the slag notch runs through the wall' },
    ...['flame_*', 'ember#*', 'slag_hot', 'melt#*', 'stream', 'slag_drip'].map((a) => ({ a, b: a, check: 'thin', why: 'fire, metal or slag, not a driving part' })),
    { a: 'neck#*', b: 'port_in#*', check: 'overlap', why: 'the neck strap holds the mouth of the player\'s port' },
  ] },
};
meta.fx = [
  { id: 'chimney_smoke', kind: 'smoke', at: [6.5, 46.5, -12], anims: ['working'], rise: 72, spread: 5, drift: 10, size: 2.1, count: 16, life: 4 },
  { id: 'firebox_sparks', kind: 'ember', at: [0, 9, 20], anims: ['working'], rise: 7, spread: 6, life: 0.8, count: 4, size: 0.4 },
];
export const look = { glow: 1.2 };

export function build(b) {
  const box = (name, from, to, fn, o) => b.box(name, from, to, paintAt(from, to, fn), o);
  const gun = iron('gun'), plain = iron('gun', { rivets: 0 }), sheet = iron('sheet', { rust: 0.15 }), strap = iron('gun', { plate: 99, rust: 0.12, rivets: 6 });

  // ---------------------------------------------------------------- iron deck, cut out where the player's blocks stand
  const near = (d, reach) => Math.max(0, 1 - d / reach);
  const wear = ([x, , z]) => Math.max(near(Math.hypot(Math.max(0, Math.abs(x) - 7), z - 24), 10) * 0.8, near(Math.max(Math.abs(x), Math.abs(z)) - R, 4) * 0.7, near(Math.hypot(x - 12, z - 21), 8) * 0.8);
  const deckFn = (g) => {
    if (g.face === 'up') return deck(g.p, 11, { wear });
    const u = Math.floor(g.face === 'north' || g.face === 'south' ? g.p[0] : g.p[2]) + 64;
    if (g.y === 0) return ['sheet', u % 11 === 0 ? 0 : hsh(u >> 1, 1, 3) < 0.2 ? 4 : 3];
    if (g.y === 2) return hsh(u >> 1, 2, 5) < 0.3 ? ['rust', 1] : ['sheet', 0];
    return u % 11 === 0 ? ['sheet', 0] : u % 11 === 5 ? ['sheet', 4] : u % 11 === 6 ? ['sheet', 1] : ['sheet', 2];
  };
  const slabs = [[-17, 8, -24, 8], [8, 17, -24, -8], [17, 24, -17, -8], [8, 17, 8, 24], [17, 24, 8, 17], [-17, -8, 8, 24], [-24, -17, -17, 17]];
  slabs.forEach(([x0, x1, z0, z1], i) => box(`plinth#${i + 1}`, [x0, 0, z0], [x1, 3, z1], deckFn));
  const e = 7 / Math.SQRT2;
  CORNERS.forEach(([sx, sz, a], i) => {
    const f = [sx * 17 - e, 0, sz * 17 - e], t = [sx * 17 + e, 2.99, sz * 17 + e], cos = Math.SQRT1_2;
    const turnBack = (p) => { const dx = p[0] - sx * 17, dz = p[2] - sz * 17, [c, s] = [[cos, cos], [-cos, cos], [-cos, -cos], [cos, -cos]][i]; return [sx * 17 + dx * c + dz * s, p[1], sz * 17 - dx * s + dz * c]; };
    box(`plinth#${8 + i}`, f, t, (g) => deckFn({ ...g, p: g.face === 'up' ? turnBack(g.p) : g.p }), { origin: [sx * 17, 0, sz * 17], rotation: [0, a, 0], hide: ['north', 'east', 'west', 'down'] });
  });

  // ---------------------------------------------------------------- the kiln: cut corners, fine bond, soot where heat leaves
  const soot = (face, u, y) => {
    const crown = Math.max(0, (y - 27) / 14);
    const over = face === 'south' ? near(Math.abs(u), 10) * near(Math.abs(y - 20), 7) : face === 'west' || face === 'north' ? near(Math.abs(u), 7) * near(Math.abs(y - 17), 6) : 0;
    return Math.min(0.8, crown * 0.8 + over * 0.75 + (y < 5 ? 0.2 : 0));
  };
  const wall = (y1, seed, soldier) => (from, to, n) => paintAt(from, to, (g) => {
    const [x, y, z] = g.p, across = g.face === 'south' || g.face === 'north' ? x : z;
    if (g.face === 'up') { const flat = Math.abs(x) > Math.abs(z) ? z : x, k = Math.floor(flat + 64); return k % 4 === 3 ? ['mortar', 1] : [hsh(k >> 2, 1, seed) < 0.08 ? 'clay' : hsh(k >> 2, 1, seed) > 0.9 ? 'burnt' : 'redbrick', hsh(k >> 2, 2, seed) < 0.35 ? 2 : 3]; }
    const v = Math.floor(y1 - y);
    if (soldier && v === 0) return ['mortar', hsh(g.x, 3, seed) < 0.3 ? 3 : 2];
    return brick(g.x + (g.face.length * 3), v, seed + g.face.charCodeAt(0) + n * 13, { soldier, soot: soot(g.face, across, y) });
  });
  cutBox(b, 'base', 3.01, 20, R, C, wall(20, 21, false));
  STEPS.forEach(([r, c, y0, y1, soldier], i) => cutBox(b, `dome_${i + 1}`, y0, y1, r, c, wall(y1, 31 + i * 7, soldier)));

  // iron bands, open where a block or the tap stands in the wall, and a buckstay on each corner of the drum
  const band = (id, y, r, c, h, gap = {}) => {
    const w = r + 0.5, k = r - c, m = c / Math.SQRT2 + 0.5; let n = 0;
    const put = (from, to, o) => box(`${id}#${++n}`, from, to, strap, o);
    for (const s of ['south', 'north', 'east', 'west']) {
      const out = s === 'south' || s === 'east' ? 1 : -1, runs = gap[s] ? [[-k - 0.2, -gap[s]], [gap[s], k + 0.2]] : [[-k - 0.2, k + 0.2]];
      for (const [p, q] of runs) { const d = [out * (r - 0.4), out * w].sort((i, j) => i - j); s === 'south' || s === 'north' ? put([p, y, d[0]], [q, y + h, d[1]]) : put([d[0], y, p], [d[1], y + h, q]); }
    }
    for (const [sx, sz, a] of CORNERS) put([sx * k - m, y + 0.01, sz * k + m - 0.9], [sx * k + m, y + h - 0.01, sz * k + m], { origin: [sx * k, y, sz * k], rotation: [0, a, 0] });
  };
  band('hoop_1', 8.6, R, C, 1.6, { south: 8, east: 8 });
  band('hoop_2', 17.2, R, C, 1.8, { east: 5.6 });
  band('hoop_3', 25.4, 12.5, 4.5, 1.4);
  band('hoop_4', 32.4, 7, 2.4, 1.2);
  const k = R - C, m = C / Math.SQRT2;
  CORNERS.forEach(([sx, sz, a], i) => {
    const o = { origin: [sx * k, 3, sz * k], rotation: [0, a, 0] }, X = sx * k, Z = sz * k + m;
    box(`stay_${i}#1`, [X - 1.6, 3, Z - 0.45], [X + 1.6, 21, Z + 1.3], iron('sheet', { rivets: 4, plate: 99, rust: 0.12 }), { ...o, hide: ['down', 'north'] });
    box(`stay_${i}#2`, [X - 2.4, 3, Z - 0.5], [X + 2.4, 5, Z + 2.2], sheet, o);
    box(`stay_${i}#3`, [X - 2.2, 16.6, Z - 0.5], [X + 2.2, 19.6, Z + 1.9], sheet, o);
  });

  // ---------------------------------------------------------------- chimney at the back: corbelled head, cleaning door
  const stack = (from, to, seed) => paintAt(from, to, (g) => (g.face === 'up' ? ['mortar', 2] : brick(g.x + g.face.length, Math.floor(to[1] - g.p[1]), seed + g.face.charCodeAt(0), { soot: Math.max(0.1, (g.p[1] - 34) / 14) })));
  const flue = (n, f, t, s) => b.box(`chimney#${n}`, f, t, stack(f, t, s));
  flue(1, [3, 19.9, -15.5], [10, 43.4, -8.5], 71); flue(2, [2.4, 41.4, -16.1], [10.6, 44, -8.02], 77);
  const mouth = (g) => { if (g.face !== 'up') return gun(g); const q = Math.min(g.x, g.y, g.w - 1 - g.x, g.h - 1 - g.y); return q < 1 ? ['gun', 4] : q < 2 ? ['gun', 2] : ['soot', q === 2 ? 1 : 0]; };
  box('chimney#3', [1.9, 43.8, -16.6], [11.1, 46.4, -8.01], mouth);
  box('chimney#4', [2.5, 30, -16], [10.5, 31.4, -8.2], gun);
  box('flue_door#1', [4, 22, -16.4], [9, 28, -15.3], (g) => { const q = Math.min(g.x, g.y, g.w - 1 - g.x, g.h - 1 - g.y); return g.face !== 'north' ? gun(g) : q === 0 ? ['gun', g.y === 0 ? 4 : 3] : g.y === 2 || g.y === 4 ? ['soot', 0] : ['gun', 2]; });
  box('flue_door#2', [4.6, 24.4, -17], [5.6, 26, -16.2], sheet);

  // ---------------------------------------------------------------- top: the Item Input Port's own mouth, ore inside
  box('neck#1', [-4, TOP - 0.5, -4], [4, 41, 4], gun); box('neck#2', [-5.2, 38, -5.2], [5.2, 39.2, 5.2], strap); box('neck#3', [-6.4, 40.2, -6.4], [6.4, 41.6, 6.4], strap);
  blockPart(b, 'port_in', 'item_input_port', 'up', [0, 40, 0], { keep: (el, i) => (i >= 5 && i <= 12) || (i >= 17 && i <= 24) });
  const oreFn = (g) => { const h = hsh(g.x >> 1, g.y >> 1, g.seed + 5), q = g.y === 0 || g.x === 0 ? 1 : 0; return h < 0.16 ? ['gun', 3] : h > 0.9 ? ['ironbar', 4] : ['ore', (h < 0.4 ? 1 : 2) + q]; };
  box('ore#1', [-5.4, 41.6, -5.4], [5.4, 45, 5.4], oreFn);
  [[-2.6, 45.4, -2.2, 2.4, 20], [2.4, 45.2, 1.6, 2.6, 50], [-1.8, 45, 2.8, 2, 70], [2.6, 44.9, -3, 1.9, 10], [0.2, 46, -0.2, 1.9, 35], [-4, 44.8, 0.6, 1.5, 60]].forEach(([x, y, z, s, a], i) => box(`ore#${i + 2}`, [x - s, y - s * 0.8, z - s], [x + s, y + s * 0.8, z + s], oreFn, { origin: [x, y, z], rotation: [0, a, 0] }));

  // ---------------------------------------------------------------- front: the Firebox block, its flames drawn frame by frame
  blockPart(b, 'port_firebox', 'firebox', 'south', [0, 8, 16], { keep: (el, i) => i > 0 && i !== 5, clip: [[-8, 0, 15.6], [8, 16, 24]] });
  const cold = (g) => { const h = hsh(g.x >> 1, g.y >> 1, g.seed); return g.y >= g.h - 2 ? ['soot', h < 0.4 ? 4 : 3] : ['soot', h < 0.25 ? 2 : (g.x + (g.y >> 2) * 3) % 6 === 5 ? 0 : 1]; };
  // the Firebox block's own flame texture: 12 x 9 texels per frame, frames 64 px apart
  // the tongues are stretched upwards, since the coals and the grate bars hide the lowest rows
  const ROWS = [2, 3, 4, 5, 6, 6, 7, 7, 8];
  const flames = (frame, dx = 0) => (g) => {
    const t = blockTexture('firebox_a'), row = ROWS[Math.min(8, g.y + 9 - g.h)], o = ((frame * 64 + 2 + row) * t.w + 2 + Math.min(11, g.x + dx)) * 4, [red, green] = [t.data[o], t.data[o + 1]];
    if (red < 60) return ['soot', row > 6 ? 2 : 0];
    return ['flame', green < 60 ? 0 : green < 110 ? 1 : green < 150 ? 2 : green < 200 ? 3 : 4];
  };
  box('fire_back', [-6, 4.6, 15.9], [6, 13.6, 16.1], cold);
  for (const [i, id] of ['flame_a', 'flame_b', 'flame_c'].entries()) b.group(id, [0, 5, 16], () => {
    const d = 0.06 * (i + 1);
    box(`${id}#1`, [-6, 4.6, 16.12], [6, 13.6, 16.12 + d], flames(i), { hide: ['north', 'up', 'down', 'east', 'west'] });
    box(`${id}#2`, [-16.72 - d, 5.6, -3], [-16.72, 12.6, 3], flames(i + 1, 3), { hide: ['east', 'up', 'down', 'north', 'south'] });
    box(`${id}#3`, [-3, 5.6, -16.72 - d], [3, 12.6, -16.72], flames(i + 2, 2), { hide: ['south', 'up', 'down', 'east', 'west'] });
  });
  const lump = (g) => { const h = hsh(g.x >> 1, g.y, g.seed + 3); return ['soot', g.y === 0 ? 4 : h < 0.3 ? 3 : 1]; };
  const hot = (g) => { const h = hsh(g.x, g.y, g.seed + 1); return h < 0.35 ? ['soot', 2] : ['amber', h < 0.6 ? 1 : h < 0.85 ? 2 : 3]; };
  const coals = [[-4.6, 16.9, 0.9], [-1.9, 17, 1.2], [1.2, 16.8, 0.9], [4.1, 17, 1.1]];
  coals.forEach(([x, z, s], i) => box(`coal#${i + 1}`, [x - s, 4.9, z - 0.6], [x + s, 4.9 + s, z + 0.9], lump));
  b.group('embers', [0, 5, 17], () => {
    coals.forEach(([x, z, s], i) => box(`ember#${i + 1}`, [x - s - 0.08, 4.95, z - 0.65], [x + s + 0.08, 4.98 + s, z + 0.98], hot)); 
    // while it works the slag in the pot is still red under its skin
    box('slag_hot', [8.98, 9.4, 17.78], [14.22, 10.64, 22.82], (g) => { const h = hsh(g.x >> 1, g.y >> 1, 77); return h < 0.45 ? ['crust', h < 0.2 ? 1 : 3] : ['amber', h < 0.75 ? 1 : 2]; }, { hide: ['down'] });
  });

  // ---------------------------------------------------------------- stoke holes on the two blind sides: brick arch, bars, the same fire
  const arch = (side) => (g) => {
    if (g.face !== side) return ['clay', 1];
    const cx = (g.w - 1) / 2, dx = Math.abs(g.x - cx), inside = dx < 3.1 && g.y > 2 && g.y < g.h - 2;
    if (inside) return ['soot', 0]; if (g.y >= g.h - 2) return ['gun', g.y === g.h - 2 ? 4 : 1];
    const joint = g.y <= 2 ? (g.x + 1) % 3 === 0 : g.y % 3 === 0; return joint ? ['mortar', 1] : ['clay', (g.y === 0 ? 3 : 2) + (hsh(g.x >> 1, g.y >> 1, 7) < 0.3 ? -1 : 0)];
  };
  box('stoke_w#1', [-16.7, 3.6, -5], [-15.7, 15.2, 5], arch('west')); box('stoke_n#1', [-5, 3.6, -16.7], [5, 15.2, -15.7], arch('north'));
  [-2, 0, 2].forEach((q, i) => { box(`stoke_w#${i + 2}`, [-17.7, 5, q - 0.5], [-16.95, 12.9, q + 0.5], plain); box(`stoke_n#${i + 2}`, [q - 0.5, 5, -17.7], [q + 0.5, 12.9, -16.95], plain); });
  box('stoke_w#5', [-18.4, 4, -4.2], [-16.5, 5.2, 4.2], sheet); box('stoke_n#5', [-4.2, 4, -18.4], [4.2, 5.2, -16.5], sheet);
  box('stoke_w#6', [-18, 12.7, -4], [-16.5, 13.8, 4], gun); box('stoke_n#6', [-4, 12.7, -18], [4, 13.8, -16.5], gun);

  // ---------------------------------------------------------------- output side: tap, mould on the Item Output Port, its chute
  blockPart(b, 'port_out', 'item_output_port', 'east', [14.95, 8, 0], { keep: (el, i) => i > 0 && i !== 9, clip: [[15.6, 0, -8], [24, 16, 8]] });
  box('port_out#40', [15.9, 2, -5], [16.1, 12.6, 5], cold);
  box('tap#1', [13.8, 19.4, -3.4], [16.8, 25, 3.4], gun); box('tap#2', [16.5, 20, -2.4], [17.8, 24, 2.4], (g) => (g.face === 'east' ? (Math.min(g.x, g.y, g.w - 1 - g.x, g.h - 1 - g.y) === 0 ? ['sheet', 3] : ['soot', 0]) : sheet(g)));
  const gutter = (g) => (g.face === 'up' ? (g.y === 0 || g.y === g.h - 1 ? ['gun', 4] : hsh(g.x, 1, 5) < 0.4 ? ['rust', 1] : ['soot', 1]) : plain(g));
  box('tap#3', [17.6, 20.4, -1.5], [21.4, 21.8, 1.5], gutter);
  box('mould#1', [16, 16.05, -5.4], [23.4, 17.2, 5.4], gun);
  box('mould#2', [16, 17.2, -5.4], [23.4, 18.8, -4], sheet); box('mould#3', [16, 17.2, 4], [23.4, 18.8, 5.4], sheet); box('mould#4', [22.2, 17.2, -4], [23.4, 18.8, 4], sheet); box('mould#5', [16, 17.2, -4], [17.6, 18.8, 4], sheet); box('mould#6', [17.6, 17.2, -0.6], [22.2, 18.2, 0.6], sheet);
  box('mould#7', [18.2, 12.6, -3.2], [21, 16.05, 3.2], sheet); // the throat that drops the set ingot into the port
  for (const s of [-1, 1]) box(`mould_strut${s}`, [17.6, 13.8, s * 6 - 0.8], [19.4, 16.3, s * 6 + 0.8], gun);
  const metal = (g) => { const h = hsh(g.x >> 1, g.y, g.seed + 4); return ['amber', h < 0.2 ? 2 : h > 0.75 ? 4 : 3]; };
  const setMetal = (g) => { const h = hsh(g.x >> 1, g.y >> 1, g.seed); return ['ironbar', (g.y === 0 || g.x === 0 ? 3 : 2) + (h < 0.2 ? -1 : h > 0.88 ? 1 : 0)]; };
  b.group('stream', [20.4, 20.6, 0], () => box('stream', [19.8, 17.6, -0.55], [21, 20.6, 0.55], metal));
  b.group('melt', [19.9, 17.2, 0], () => { box('melt#1', [17.7, 17.2, -3.9], [22.1, 18.1, -0.7], metal); box('melt#2', [17.7, 17.2, 0.7], [22.1, 18.1, 3.9], metal); });
  // the chute drops at 45 degrees from the port's mouth: the ingot lies on it and travels along it
  const S = Math.SQRT1_2, on = (d) => [22.15 - d * S + 1.3 * S, 1.6 + d * S + 1.3 * S, 0], q = on(3.4);
  b.group('ingot', on(3.4).map((v, i) => (i < 2 ? v - 0.75 * S : v)), () => { box('ingot#1', [q[0] - 1.7, q[1] - 0.75, -3], [q[0] + 1.7, q[1] + 0.2, 3], setMetal, { origin: q, rotation: [0, 0, -45] }); box('ingot#2', [q[0] - 1.2, q[1] + 0.2, -2.4], [q[0] + 1.2, q[1] + 0.75, 2.4], setMetal, { origin: q, rotation: [0, 0, -45] }); });
  [[18, 3, 9.6, 5.4, 2.6], [18.2, 3, 12.6, 5, 2.4], [18.4, 4.6, 11, 4.6, 2.4]].forEach(([x, y, z, w, d], i) => box(`stock#${i + 1}`, [x, y, z], [x + w - 0.6 * i, y + 1.6, z + d], setMetal));

  // ---------------------------------------------------------------- slag: notch, spout and pot, right of the firebox
  const slagTop = (g) => { const h = hsh(g.x >> 1, g.y >> 1, g.seed + 2); return ['crust', h < 0.18 ? 0 : h < 0.55 ? 1 : h < 0.85 ? 2 : 4]; };
  const runny = (g) => ['amber', hsh(g.x, g.y >> 1, g.seed) < 0.4 ? 1 : 2];
  box('slag_spout', [9.7, 13.6, 13.6], [12.7, 15, 20.6], gutter);
  box('slag_pot#1', [8.6, 3, 17.4], [14.6, 9, 23.2], gun); box('slag_pot#2', [8.15, 8, 16.9], [15.1, 9.6, 23.7], sheet); box('slag_pot#3', [8.15, 4.2, 16.95], [15.05, 5.4, 23.65], sheet);
  box('slag#1', [9, 9.4, 17.8], [14.2, 10.6, 22.8], slagTop); box('slag#2', [10, 10.6, 18.6], [13.2, 11.8, 21.8], slagTop, { origin: [11.6, 11, 20.2], rotation: [0, 25, 0] });
  b.group('slag_drip', [11.2, 13.7, 19.8], () => { box('slag_drip', [10.5, 11.5, 19.1], [11.9, 13.7, 20.5], runny); });

  // ---------------------------------------------------------------- animation
  const L = 8, hide = [0.02, 0.02, 0.02], show = [1, 1, 1], off = { scale: [[0, hide], [1, hide]] };
  // three drawings take turns, four times a second, in an order that does not repeat within a second
  const ORDER = [0, 1, 2, 1, 0, 2, 0, 1, 2, 0, 2, 1, 0, 1, 2, 1, 0, 2, 1, 2, 0, 2, 1, 0, 1, 2, 0, 1, 0, 2, 0, 1], T = L / ORDER.length;
  const turns = (n) => { const keys = []; ORDER.forEach((v, i) => { const s = v === n ? show : hide; keys.push([i * T + (i ? 0.01 : 0), s], [(i + 1) * T, s]); }); return { scale: keys }; };
  const pour = (a, z) => [[a, [1, 0.05, 1]], [a + 0.2, show], [z - 0.2, show], [z, hide]];
  const twice = (keys) => ({ scale: [[0, hide], ...keys, ...keys.map(([t, v]) => [t + 4, v]).filter(([t]) => t < L), [L, hide]] });
  const far = on(7.2).map((v, i) => v - q[i]), trip = [[0, far], [0.4, far], [1.3, [0, 0, 0]], [3.2, [0, 0, 0]], [3.4, far]];
  b.anim('working', L, {
    flame_a: turns(0), flame_b: turns(1), flame_c: turns(2), embers: { scale: [[0, show], [L, show]] },
    stream: twice([[0.99, hide], ...pour(1, 2.6)]), melt: twice([[1.2, [1, 0.02, 1]], [2.5, show], [3.5, show], [3.9, hide]]),
    ingot: { position: [...trip, ...trip.slice(1).map(([t, v]) => [t + 4, v]), [L, far]], scale: twice([[0.3, hide], [0.4, show], [3.1, show], [3.2, hide]]).scale },
    slag_drip: twice([[1.1, hide], [1.3, show], [2.4, [1, 0.8, 1]], [2.7, hide]]),
  });
  b.anim('idle', 1, Object.fromEntries(Object.keys(meta.joints).map((n) => [n, off])));
}
