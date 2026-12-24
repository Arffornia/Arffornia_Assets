// Smelter, screen model: smelter_beehive_s3 as the machine screen draws it, its front wall taken away in front of
// z = 8, where the drum's sides end and its cut corners begin, so tap, mould and output port stay on a whole wall.
// Never placed in the world (the world model has no interior, owner 2026-12-17). Everything outside is the world model's
// own part, taken from its build; this file adds the hollow courses, the inside, and the locators where the mod draws
// the real items. Inside, from the bottom: a coal bed, flames that rise round a brick dish on posts, the bath in the dish
// at the height of the tap, the ore port over it, the flue at the back right.
import { addRamp, GLOW, hsh, RAMPS } from '../pix.mjs';
import { brickAt, HIDDEN, metal, rivets, SHOWN, texelWorld } from '../kit.mjs';
import { build as world, SOOT } from './smelter_beehive_s3.mjs';

addRamp('firebrick', ['#2c1d17', '#5a3c2e', '#8a6248', '#b48a66', '#d8b890'], null);
addRamp('coal', ['#08080a', '#141416', '#232326', '#36363b', '#55555c'], null);
addRamp('heat', ['#b8320f', '#ee6418', '#ff9c2a', '#ffd25e', '#fff0b0'], null);

export const meta = {
  title: 'Smelter, screen cutaway', note: 'The Smelter as its screen shows it, with its inside and item locators. Never placed in the world, so the lint reports on it and does not gate.',
  status: 'mock', footprint: [3, 3], height: 3, tier: 0, density: true, joints: {}, lint: { allow: [] },
};

// [name, y0, y1, half width, corner cut, half width of the hollow, seed], the courses of the world model
const COURSES = [['drum', 3, 21, 16, 8, 11, 2], ['dome_1', 21, 27, 15.4, 7.7, 10.5, 23], ['dome_2', 27, 33, 14.2, 7.1, 9.7, 24], ['dome_3', 33, 39, 12.4, 6, 8.4, 25]];
const HOOPS = [[19.2, 16, 8, 1.6], [31.3, 14.2, 7.1, 1.5]];
const REDRAWN = /^(plinth|drum|dome_\d|hoop_\d|arch_\w+)#/, FRONT = /^(port_fire|fire_|slag|hot_|heat[#_])/, MADE = /^(out_item|out_hot|out_warm|out_pusher)/;

const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const paint = (pick) => ({ paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const p = pick(x, y, c), colour = Array.isArray(p) && typeof p[0] === 'string' ? hexRgb(RAMPS[p[0]][Math.max(0, Math.min(4, p[1]))]) : p; c.put(x, y, colour); } } });

export function build(b, P) {
  // ---------------------------------------------------------------- the world model's own parts
  const front = [], b2 = Object.create(b); let clips = {};
  b2.anims = [];
  b2.box = (name, ...rest) => { if (REDRAWN.test(name) || MADE.test(name)) return null; if (FRONT.test(name)) { front.push([name, rest]); return null; } return b.box(name, ...rest); };
  b2.group = (name, origin, fn, rotation) => (name === 'drive_firebox' || FRONT.test(name) || MADE.test(name) ? fn() : b.group(name === 'glow' ? 'fire' : name, origin, fn, rotation));
  b2.anim = (name, length, tracks) => { clips[name] = tracks; b2.anims.push({}); };
  world(b2, P);
  // what the kit wrote about its parts holds for the whole machine, not for this cut
  for (const k of ['kit', 'joints', 'process', 'sources', 'contacts', 'fx', 'ports']) delete b.meta[k];
  // the screen draws no glow (owner rule): fire and metal read from their colour
  b.elements.forEach((el) => { const { paint: draw } = el._mat; el._mat = { paint: (c) => draw({ ...c, glow() {} }) }; });

  // ---------------------------------------------------------------- hollow courses, cut in front of the side walls
  const lining = (x, y, c) => { const row = (y / 3) | 0, xx = (x + (row & 1 ? 3 : 0)) % 6; return ['firebrick', y % 3 === 2 || xx === 5 ? 0 : hsh(x >> 1, y >> 1, c.seed + 9) < 0.18 ? 1 : y % 3 === 0 ? 4 : 3]; };
  // a cut wall shows its bricks end on, and the firebrick lining on its inner edge
  const section = (x, y, c, inner) => { const d = inner === 'left' ? x : c.w - 1 - x; return d < 2 ? ['firebrick', y % 3 === 2 ? 0 : d ? 3 : 4] : hexRgb(y % 3 === 2 || (d + ((y / 3) | 0) * 2) % 5 === 0 ? '#2a1712' : ['#a34a2a', '#b85a33', '#8f3f25'][(hsh(d >> 2, (y / 3) | 0, 5) * 3) | 0]); };
  const wall = (course, el, faces = {}) => ({ paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    const kind = faces[c.face], q = kind === 'in' ? lining(x, y, c) : kind ? section(x, y, c, kind) : hexRgb(brickAt(course, ...texelWorld(c, x, y, el)).colour);
    c.put(x, y, typeof q[0] === 'string' ? hexRgb(RAMPS[q[0]][q[1]]) : q);
  } } });
  const course = ([name, y0, y1, r, cut, w, seed], part) => {
    const C = { name, from: [-r, y0, -r], to: [r, y1, r], cut, palette: 'orange', seed, soot: SOOT }, zc = r - cut, s = cut / Math.SQRT2, t = (r - w) / Math.SQRT2 + 0.05, m = r - cut / 2;
    const put = (n, from, to, faces, o = {}) => { const el = { from, to, ...o }; b.box(`${name}_${part}#${n}`, from, to, wall(C, el, { down: 'in', ...faces }), o); };
    const slab = (n, x, z, a) => put(n, [x - s, y0 + 0.01, z - t], [x + s, y1 - 0.02, z], { north: 'in' }, { origin: [x, y0, z], rotation: [0, a, 0], hide: ['east', 'west'] });
    if (part === 'back') {
      put(1, [-zc, y0, -r], [zc, y1, -w], { south: 'in' }, { hide: ['east', 'west'] });
      put(2, [-r, y0, -zc], [-w, y1, zc], { east: 'in', south: 'right' }, { hide: ['north'] });
      // a hair past the side of the output port, which ends on the cut
      put(3, [w, y0, -zc], [r, y1, zc + (name === 'drum' ? 0.06 : 0)], { west: 'in', south: 'left' }, { hide: ['north'] });
      slab(4, m, -m, 135); slab(5, -m, -m, 225);
    } else {
      // the firebox stands in the front of the drum
      const front = (n, x0, x1, ya) => put(n, [x0, ya, w], [x1, y1, r], { north: 'in' }, { hide: ['east', 'west'] });
      if (name === 'drum') front(1, -8, 8, 15); else front(1, -zc, zc, y0);
      slab(2, m, m, 45); slab(3, -m, m, 315);
    }
  };
  const hoop = ([y, r, cut, h], i, part) => {
    const strap = metal('gm', 3.5, rivets(7)), w = r + 0.5, s = cut / Math.SQRT2 + 0.3, m = r - cut / 2 + 0.36, zc = r - cut, put = (n, f, t, o) => b.box(`hoop_${i + 1}_${part}#${n}`, f, t, strap, o);
    const slab = (n, x, z, a) => put(n, [x - s, y + 0.01, z - 2], [x + s, y + h - 0.02, z], { origin: [x, y, z], rotation: [0, a, 0], hide: ['north', 'east', 'west'] });
    if (part === 'back') { put(1, [-zc - 0.1, y, -w], [zc + 0.1, y + h, -r], {}); put(2, [-w, y, -zc], [-r, y + h, zc], {}); put(3, [r, y, -zc], [w, y + h, zc], {}); slab(4, m, -m, 135); slab(5, -m, -m, 225); }
    else { put(1, [-zc - 0.1, y, r], [zc + 0.1, y + h, w], {}); slab(2, m, m, 45); slab(3, -m, m, 315); }
  };
  COURSES.forEach((c) => course(c, 'back')); course(COURSES.at(-1), 'front'); // the top course stays whole: it hides the underside of the ore port
  HOOPS.forEach((h, i) => hoop(h, i, 'back'));
  // drawn once more, see-through, while the screen opens
  b.group('shell_front', [0, 3, 8], () => {
    COURSES.slice(0, -1).forEach((c) => course(c, 'front')); HOOPS.forEach((h, i) => hoop(h, i, 'front'));
    for (const [name, rest] of front.filter(([n]) => !/^(fire_flame|hot_)/.test(n))) b.box(name, ...rest);
    b.group('fire_front', [0, 5.6, 14.6], () => { for (const [name, rest] of front.filter(([n]) => /^(fire_flame|hot_)/.test(n))) b.box(name, ...rest); });
  });

  // ---------------------------------------------------------------- the inside
  const lined = paint(lining), slabs = paint((x, y, c) => (c.face === 'up' ? ['firebrick', x % 6 === 5 || y % 6 === 5 ? 0 : hsh(x / 6 | 0, y / 6 | 0, c.seed) < 0.3 ? 2 : 3] : lining(x, y, c)));
  const ash = paint((x, y, c) => (c.face === 'up' ? ['coal', hsh(x >> 1, y >> 1, c.seed) < 0.25 ? 4 : 3] : ['coal', 2]));
  const coal = paint((x, y, c) => (hsh(x, y, c.seed + 11) < 0.1 ? ['heat', 0] : ['coal', [4, 2, 0, 1][(hsh(x >> 1, y >> 1, c.seed + 3) * 4) | 0]]));
  const ember = paint((x, y, c) => (hsh(x >> 1, y >> 1, c.seed + 1) < 0.45 ? ['coal', 1] : ['heat', 1 + ((hsh(x, y, c.seed + 2) * 2.4) | 0)]));
  const iron = metal('gm', 3.5, rivets(5)), soot = paint((x, y, c) => { const e = Math.min(x, y, c.w - 1 - x, c.h - 1 - y); return ['coal', e === 0 ? 3 : 0]; });
  b.box('hearth_floor#1', [-11.4, 2.9, -11.4], [11.4, 4, 7.9], slabs, { hide: ['down'] });
  b.box('hearth_floor#2', [-7.9, 0, 7.9], [7.9, 3, 23.9], ash);
  b.box('coal#1', [-11, 4, -8], [11, 5.6, 4], coal, { hide: ['down'] });
  b.box('coal#2', [-9, 5.6, -7], [-2.5, 6.8, 2.6], coal, { hide: ['down'] }); b.box('coal#3', [1, 5.6, -6], [8.6, 7, 1.6], coal, { hide: ['down'] });
  b.box('coal#4', [-4, 4, 4], [2, 5, 6.6], coal, { hide: ['down'] });
  b.box('post#1', [-8.4, 4, 4.4], [-5.6, 17.4, 7.2], lined); b.box('post#2', [5.6, 4, 4.4], [8.4, 17.4, 7.2], lined); b.box('post#3', [-4, 4, -11], [4, 17.4, -8.2], lined);
  b.box('dish#1', [-8.8, 17.4, -11], [8.8, 19.2, 7.4], slabs);
  b.box('dish#2', [-8.8, 19.2, 5.4], [8.8, 23.8, 7.4], lined); b.box('dish#3', [-8.8, 19.2, -11], [8.8, 23.8, -9], lined, { hide: ['north'] });
  b.box('dish#4', [-8.8, 19.2, -9], [-6.8, 23.8, 5.4], lined, { hide: ['north', 'south'] });
  b.box('dish#5', [6.8, 19.2, -9], [8.8, 23.8, 2.6], lined, { hide: ['north'] }); b.box('dish#6', [6.8, 19.2, 2.6], [8.8, 22.6, 5.4], lined, { hide: ['north', 'south'] });
  b.box('dish_band', [-9.1, 21, 7.4], [9.1, 22.4, 7.8], iron);
  b.box('runner', [8.8, 21.6, 2.4], [14.9, 22.6, 5.8], iron);
  b.box('flue_mouth', [4.6, 24.2, -10.5], [10.2, 29.8, -10.2], soot);
  const flameMat = (k) => paint((x, y, c) => ['heat', Math.min(4, k + (y > c.h / 2 ? 1 : 0) + (hsh(x, y, c.seed) < 0.2 ? 1 : 0))]);
  const flame = (n, x, y, z, w, h) => { const r = w / 2;
    b.box(`flame_${n}#1`, [x - r, y, z - r], [x + r, y + h * 0.45, z + r], flameMat(2), { hide: ['down'] }); b.box(`flame_${n}#2`, [x - r * 0.65, y + h * 0.45, z - r * 0.65], [x + r * 0.65, y + h * 0.78, z + r * 0.65], flameMat(1), { hide: ['down'] });
    b.box(`flame_${n}#3`, [x - r * 0.3, y + h * 0.78, z - r * 0.3], [x + r * 0.3, y + h, z + r * 0.3], flameMat(0), { hide: ['down'] }); };
  b.group('flames', [0, 5.4, 0], () => {
    b.box('embers#1', [-8.4, 6.8, -6.4], [-3.1, 7.1, 2], ember, { hide: ['down'] }); b.box('embers#2', [1.6, 7, -5.4], [8, 7.3, 1], ember, { hide: ['down'] }); b.box('embers#3', [-3.6, 5, 4.2], [1.6, 5.3, 6.2], ember, { hide: ['down'] });
    flame('a', -6.4, 6.8, -1.6, 3.2, 9); flame('b', 0, 5.6, -3, 3.4, 10.4); flame('c', 5, 7, -1, 3.2, 8.6); flame('d', -2.8, 6.4, 1.6, 2.4, 6); flame('e', 2.6, 6, 2.4, 2.2, 5.2);
    // up the side of the dish; the other side holds the back of the output port
    flame('l', -9.9, 5.6, -1, 1.8, 17);
  });
  const metalTop = paint((x, y, c) => ['amber', Math.min(x, y, c.w - 1 - x, c.h - 1 - y) === 0 ? 1 : hsh(x >> 1, y, c.seed + 4) < 0.14 ? 3 : 2]);
  b.group('bath', [0, 19.2, 0], () => {
    b.box('bath', [-6.8, 19.2, -9], [6.8, 23.2, 5.4], metalTop, { hide: ['down'] });
    b.group('crust', [0, 23.2, 0], () => b.box('crust', [-6.8, 23.2, -9], [6.8, 23.6, 5.4], paint((x, y, c) => (Math.min(x, y, c.w - 1 - x, c.h - 1 - y) === 0 ? ['crust', 1] : ['crust', hsh(x, y, c.seed + 5) < 0.1 ? 4 : 2])), { hide: ['down'] }));
  });
  b.group('run', [11.8, 22.6, 4.1], () => b.box('run', [6.8, 22.6, 2.8], [16.9, 22.95, 5.4], metalTop, { hide: ['down', 'east', 'west'] }));

  // ---------------------------------------------------------------- where the screen draws real items and pins its lines
  const LOC = { loc_input: [0, 49, 0], loc_melt_1: [-4, 23.2, -4], loc_melt_2: [1, 23.2, -7], loc_melt_3: [4, 23.2, -1], loc_fuel: [-1, 6, 5.4], loc_fire: [-6, 9, 0], loc_bath: [0, 23.2, 4], loc_flue: [7.4, 27, -10], loc_mould: [19.7, 20, 4.2], loc_output: [21.6, 5, 0] };
  for (const [name, at] of Object.entries(LOC)) b.group(name, at, () => {});

  // ---------------------------------------------------------------- clips the screen samples at its own clock
  const L = 6, kept = (tracks) => Object.fromEntries(Object.entries(tracks).filter(([n]) => ['stream', 'ingot_hot', 'mould', 'out_curtain', 'ore_belt', 'ore_ride', 'tap_valve_wheel'].includes(n)));
  const flicker = { scale: Array.from({ length: L * 4 + 1 }, (_, q) => [q / 4, [1, q % (L * 4) ? 0.8 + 0.32 * hsh(q, 3, 7) : 1, 1]]) };
  const pouring = { scale: [[0, SHOWN], [1.8, SHOWN], [2, HIDDEN], [L - 0.2, HIDDEN], [L, SHOWN]] };
  const off = { scale: [[0, HIDDEN], [1, HIDDEN]] }, still = { rotation: [[0, [0, 0, 0]], [1, [0, 0, 0]]] };
  b.anim('working', L, { ...kept(clips.working), flames: flicker, run: pouring, shell_front: { scale: [[0, HIDDEN], [L, HIDDEN]] }, crust: { scale: [[0, HIDDEN], [L, HIDDEN]] } });
  b.anim('idle', 1, { out_curtain: still, tap_valve_wheel: still, stream: off, ingot_hot: off, run: off, shell_front: off, mould: { position: [[0, [0, 0, 0]], [1, [0, 0, 0]]] } });
}
