// Alloy Furnace, cauldron: stands where the player puts the crucible, on the output port. The metals fall into it, mix as they
// boil, set, and the ingot drops out below. Nothing is driven: heat and gravity do the work.
// Process sheet: alloy_furnace.process.md
import { exitTracks, HIDDEN, itemExit, keysOf, metal, plated, rivets, SHOWN } from '../kit.mjs';
import { hsh } from '../pix.mjs';
import { BLEND, brass, COOL, ease, FALL, FOOT, held, iron, JAM, L, melt, METALS, off, once, paint, PUSH, RUN, upTo, WARM } from './alloy_parts.mjs';

export const OUT = { face: 'south', cell: [0, 0], closing: 'curtain', item: { size: [8, 2.4, 4.4], metal: ['br', 4.6] } };
// Which metal falls on which side in these pictures. In the mod the recipe decides: tint the spill bones, and the streaks
const FEED = { west: 'copper', east: 'tin', north: 'zinc', south: 'copper' }, SIDE = Object.keys(FEED);
const TOP = 25.2, LOW = -6.4, R = 7.9, HALF = R * Math.tan(Math.PI / 8);
const SIDES = { north: ([x, y, z]) => [x, y, z], south: ([x, y, z]) => [-x, y, -z], west: ([x, y, z]) => [z, y, -x], east: ([x, y, z]) => [-z, y, x] };
const light = (why) => ({ type: 'free', light: true, drawing: true, why });

export const metaOf = (today) => ({
  title: 'Alloy Furnace, cauldron', note: 'The metals of the kilns fall in, mix, set, and drop out as an ingot. Tier 1.', footprint: [1, 1], height: 4, tier: 1, density: true,
  process: [{ name: 'cauldron', parts: ['bowl#*', 'sight#*', 'bath#*'] }, { name: 'hood', parts: ['hood#*'] }, { name: 'output', parts: [today ? 'mould#*' : 'port_out#*'] }],
  joints: {
    bath: light('the level of the metal'), streaks: light('the colours of the metals, drawn into each other as they boil'), crust: light('the skin of the alloy once it has set'),
    heat_1: light('the iron of the cauldron, dull red'), heat_2: light('the iron of the cauldron, orange'), ...Object.fromEntries(PANES.map((_, i) => [`pane_${i}`, light('the metal behind the window')])), shine: light('the light of the bath under the hood'),
    ...Object.fromEntries(SIDE.flatMap((s) => [[`spill_${s}`, light('metal that falls from a channel into the cauldron')], [`bubble_${s}`, light('the metal boils where it falls in')]])), bubble_mix: light('the alloy boils'),
  },
  lint: { allow: ['streak#*', 'bath#*', 'crust#*', 'heat_*', 'pane_*', 'shine', 'bubble_*'].flatMap((a) => [{ a, check: 'thin', why: 'light or metal, not a driving part' }]) },
});

// arms of the three metals wound round the middle, over the gold of the alloy
const streaks = (turn) => paint((x, y, c) => {
  const u = x - (c.w - 1) / 2, v = y - (c.h - 1) / 2, r = Math.hypot(u, v), a = Math.atan2(v, u) + turn - r * 0.5, k = ((a / (2 * Math.PI)) * 6 + 60) % 6, arm = Math.floor(k / 2);
  return k % 2 < 1.25 ? METALS[['copper', 'tin', 'zinc'][arm % 3]][r > 3.4 ? 2 : 1 + (hsh(x, y, 4) < 0.4 ? 1 : 0)] : METALS.alloy[r < 2 ? 3 : 2];
});
const cast = metal('gm', 2.4, (s, f) => { if (f === 'up' || f === 'down') return; s.shr(0, 0, s.w, 1, 1.2).shr(0, s.h - 1, s.w, 1, -0.8); });
// iron that glows from its foot up: rows of colour, the join between two rows broken up
const hot = (tones) => paint((x, y, c) => { const v = ((c.h - 0.5 - y) / c.h) * (tones.length - 0.2) - 0.5, k = Math.floor(v), up = v - k > 0.25 + 0.5 * ((x + y) % 2); return tones[Math.max(0, Math.min(tones.length - 1, k + (up ? 1 : 0)))]; });
const HEAT = [['#a8381a', '#8a2f19', '#6a2719', '#4c211b', '#38201f'], ['#ffd070', '#ffb24a', '#f78f30', '#dd6520', '#b8431c']];
// What the window shows, one drawing after the other: copper and the pale metals turning round each other (0 to 3), gold where they
// meet (4, 5), the alloy (6), then it sets (7, 8). Two broad masses: at this size anything finer reads as bricks or as a letter
const curl = (turn, gold) => paint((x, y, c) => {
  const u = x - (c.w - 1) / 2, v = y - (c.h - 1) / 2, r = Math.hypot(u, v), k = Math.sin(Math.atan2(v, u) + turn - r * 0.45);
  return Math.abs(k) < gold || r < gold * 2 ? METALS.alloy[2] : k > 0 ? METALS.copper[r > 2.4 ? 1 : 2] : METALS[r > 2.4 ? 'zinc' : 'tin'][2];
});
const even = (tones, lit) => paint((x, y, c) => tones[y === 0 ? 2 : hsh(x, y, 5) < 0.3 ? 0 : 1], lit);
const PANES = [...[0, 1, 2, 3].map((i) => curl((i * Math.PI) / 2, 0)), curl(0.8, 0.45), curl(2.4, 0.8), even(['#fbbf4c', '#ffd873', '#ffe79c']), even(['#d9701f', '#ea8a2c', '#f5a646'], 0.8), even(['#a87a2c', '#b98a34', '#cfa143'], 0.2)];
const ring = (b, name, r, t, y0, y1, mat, hide = ['east', 'west']) => { const h = r * Math.tan(Math.PI / 8); for (let i = 0; i < 8; i++) b.box(`${name}${i + 1}`, [-h, y0 + (i % 2) * 0.01, r - t], [h, y1 - (i % 2) * 0.01, r], mat, { hide, ...(i ? { origin: [0, y0, 0], rotation: [0, i * 45, 0] } : {}) }); };
const disc = (b, name, r, y0, y1, mat, hide = []) => { const h = r * Math.tan(Math.PI / 8); [0, 45, 90, 135].forEach((a, i) => b.box(`${name}${i + 1}`, [-h, y0, -r], [h, y1 - i * 0.012, r], mat, { hide, ...(a ? { origin: [0, y0, 0], rotation: [0, a, 0] } : {}) })); };

export function pot(b, { today = false } = {}) {
  // ---------------------------------------------------------------- the foot: the output port, or a closed mould for the structure of today
  if (!today) itemExit(b, 'out', OUT);
  else {
    b.box('mould#1', [-8, 0, -8], [8, 2, 8], metal('gm', 3.5)); b.box('mould#2', [-7, 2, -7], [7, 14, 7], metal('gm', 2.5, plated(8)), { hide: ['up', 'down'] }); b.box('mould#3', [-8, 14, -8], [8, 16, 8], metal('gm', 3.5, rivets(5)));
    for (const [i, [x, z]] of [[-1, -1], [1, -1], [-1, 1], [1, 1]].entries()) b.box(`mould#${4 + i}`, [Math.min(x * 5.6, x * 8), 2, Math.min(z * 5.6, z * 8)], [Math.max(x * 5.6, x * 8), 14, Math.max(z * 5.6, z * 8)], metal('gm', 4), { hide: ['up', 'down'] });
  }
  // ---------------------------------------------------------------- the cauldron: a neck on the port, a belly, a thick rim, a real hollow
  b.box('bowl#17', [-4.4, 16, -4.4], [4.4, 18, 4.4], metal('gm', 3, rivets(4)), { hide: ['down'] });
  disc(b, 'bowl#2', 6.6, 17.6, 19, metal('gm', 1.4), ['down']);
  ring(b, 'bowl#', R - 0.5, 1.6, 18.6, 24.6, cast, ['east', 'west', 'down']);
  ring(b, 'bowl#3', R, 2, 24.2, 26, metal('gm', 4.4));
  const skin = (n, tones) => b.group(`heat_${n}`, [0, 18.4, 0], () => ring(b, `heat_${n}#`, R - 0.5 + 0.05 * n, 0.4, 18.4, 24.2, hot(tones), ['east', 'west', 'north', 'up', 'down']));
  skin(1, HEAT[0]); skin(2, HEAT[1]);
  // ---------------------------------------------------------------- a mica window in front: from the ground nobody sees the bath
  const W = [2.9, 18.6, 24.1], face = R - 0.5, brim = metal('br', 4.2);
  for (const [i, [x0, y0, x1, y1]] of [[-3.7, W[1] - 0.9, 3.7, W[1]], [-3.7, W[2], 3.7, W[2] + 0.09], [-3.7, W[1], -W[0], W[2]], [W[0], W[1], 3.7, W[2]]].entries()) b.box(`sight#${i + 1}`, [x0, y0, face - 0.4], [x1, y1, face + 0.6], brim);
  b.box('sight#5', [-W[0], W[1], face - 0.4], [W[0], W[2], face + 0.16], metal('gm', 0.8), { hide: ['north'] });
  PANES.forEach((pane, i) => b.group(`pane_${i}`, [0, W[1], face], () => b.box(`pane_${i}`, [-W[0], W[1], face - 0.3], [W[0], W[2], face + 0.2 + i * 0.012], pane, { hide: ['north', 'up', 'down', 'east', 'west'] })));
  // ---------------------------------------------------------------- the metal in it
  const flat = ['down', 'north', 'south', 'east', 'west'];
  b.group('bath', [0, TOP, 0], () => disc(b, 'bath#', 6.2, TOP - 1, TOP, paint((x, y, c) => METALS.alloy[hsh(x >> 1, y >> 1, c.seed) < 0.3 ? 1 : 2]), flat));
  b.group('crust', [0, TOP, 0], () => disc(b, 'crust#', 6.2, TOP - 1, TOP + 0.08, paint((x, y, c) => { const r = Math.hypot(x - (c.w - 1) / 2, y - (c.h - 1) / 2); return ['#cfa143', '#b98a34', '#a07028', '#85591d'][Math.min(3, Math.floor(r / 1.9))]; }, 0.15), flat));
  b.group('streaks', [0, TOP, 0], () => { b.box('streak#1', [-4.8, TOP + 0.02, -4.8], [4.8, TOP + 0.16, 4.8], streaks(0), { hide: flat }); b.box('streak#2', [-4.8, TOP, -4.8], [4.8, TOP + 0.14, 4.8], streaks(Math.PI / 4), { origin: [0, TOP, 0], rotation: [0, 45, 0], hide: flat }); });
  // ---------------------------------------------------------------- the hood that takes the heat away, on four posts
  for (const [i, [x, z]] of [[-1, -1], [1, -1], [-1, 1], [1, 1]].entries()) b.box(`hood#${10 + i}`, [Math.min(x * 5.7, x * 7.9), 16, Math.min(z * 5.7, z * 7.9)], [Math.max(x * 5.7, x * 7.9), 38, Math.max(z * 5.7, z * 7.9)], iron, { hide: ['down', 'up'] });
  for (const [i, [x, z]] of [[-1, -1], [1, -1], [-1, 1], [1, 1]].entries()) b.box(`hood#${14 + i}`, [Math.min(x * 3.6, x * 8), 16, Math.min(z * 3.6, z * 8)], [Math.max(x * 3.6, x * 8), 17.4, Math.max(z * 3.6, z * 8)], metal('gm', 4.4, rivets(3)), { hide: ['down'] });
  const sheet = metal('gm', 3.4, (s, f) => { if (f === 'down') return; if (f !== 'up') { s.shr(0, 0, s.w, 1, 1).shr(0, s.h - 1, s.w, 1, -1.2); s.shr(s.w >> 1, 0, 1, s.h, -1.6); } }), step = (n, r, y0, y1, m) => b.box(`hood#${n}`, [-r, y0, -r], [r, y1, r], m);
  for (const [i, [f, t]] of [[[-8, 37, 6.4], [8, 40, 8]], [[-8, 37, -8], [8, 40, -6.4]], [[-8, 37, -6.4], [-6.4, 40, 6.4]], [[6.4, 37, -6.4], [8, 40, 6.4]]].entries()) b.box(`hood#${i + 1}`, f, t, brass);
  step(5, 6.6, 39, 41.4, sheet); step(6, 4.4, 41.4, 44, sheet); step(7, 2.6, 44, 50.4, metal('gm', 3.4)); step(8, 3.4, 49, 51, brass);
  b.box('hood#9', [-2, 51, -2], [2, 51.1, 2], metal('gm', 0.2), { hide: ['down'] });
  b.group('shine', [0, 39, 0], () => b.box('shine', [-6.3, 38.8, -6.3], [6.3, 38.95, 6.3], paint((x, y, c) => { const q = Math.min(x, y, c.w - 1 - x, c.h - 1 - y); return ['#8a3a14', '#c65c1c', '#ef8f34', '#ffbd5a'][Math.min(3, q)]; }), { hide: ['up', 'north', 'south', 'east', 'west'] }));
  // ---------------------------------------------------------------- the metal that falls from each channel; the mod shows the sides that have one
  for (const [k, [side, name]] of Object.entries(FEED).entries()) {
    const T = SIDES[side], box = (n, f, t, more) => { const p = T(f), q = T(t); b.box(n, p.map((v, i) => Math.min(v, q[i])), p.map((v, i) => Math.max(v, q[i])), more?.mat || melt(name, side === 'east' || side === 'west' ? 'x' : 'y'), more?.o); };
    b.group(`spill_${side}`, T([0, 29.8, -7]), () => { box(`spill_${side}#1`, [-3, 28.1, -8], [3, 29.8, -5.6]); box(`spill_${side}#2`, [-2.6, 24.4, -5.6], [2.6, 29.4, -3.4], { mat: melt(name) }); });
    b.group(`bubble_${side}`, T([1, TOP, -1.6]), () => { box(`bubble_${side}#1`, [-0.6, TOP, -3], [2.2, TOP + 2.2 + k * 0.03, -0.2 + k * 0.03], { o: { hide: ['down'] } }); box(`bubble_${side}#2`, [-3.4, TOP, -2.6], [-1.6, TOP + 1.4 + k * 0.03, -0.8 + k * 0.03], { o: { hide: ['down'] } }); });
  }
  b.group('bubble_mix', [0, TOP, 0], () => [[-2, 1.6, 3], [2.4, 1.4, 2.4], [0.6, -2.6, 2.8], [-3.4, -2, 2], [0.4, 3.8, 1.8]].forEach(([x, z, s], i) => b.box(`bubble_mix#${i + 1}`, [x - s / 2, TOP, z - s / 2], [x + s / 2, TOP + s * 0.8, z + s / 2 + 0.05], melt('alloy'), { hide: ['down'] })));
  // the heat that leaves while the alloy sets, out of the cauldron and up the flue
  const cooling = { kind: 'steam', anims: ['working', 'jam'], when: [[COOL[0] - 0.1, COOL[1]]] };
  b.meta.fx = [...(b.meta.fx || []), { ...cooling, id: 'cool', at: [0, 26, 0], rise: 12, spread: 9, life: 0.9, count: 12, size: 0.8 }, { ...cooling, id: 'flue', at: [0, 51.5, 0], rise: 34, spread: 3, life: 1.8, count: 14, size: 1.3 }];
  clips(b, today);
}

function clips(b, today) {
  const LEAD = 0.25, a = RUN[0] + LEAD, z = RUN[1] + LEAD, shown = (t0, t1, from = SHOWN) => ({ scale: [[0, HIDDEN], [t0 - 0.0125, HIDDEN], [t0, from], [t1 - 0.0125, SHOWN], [t1, HIDDEN], [L, HIDDEN]] });
  const level = (t) => [0, LOW * (1 - ease(t, a, z) + ease(t, ...FALL)), 0], sunk = { position: keysOf(level, 0, L) };
  const spill = { scale: [[0, HIDDEN], [a - 0.15, HIDDEN], [a - 0.14, [0.6, 0.05, 1]], [a + 0.25, SHOWN], ...Array.from({ length: 6 }, (_, i) => [1.2 + i * 0.4, [0.9 + 0.1 * hsh(i, 3, 8), 1, 0.9 + 0.1 * hsh(i, 4, 8)]]).filter(([t]) => t < z - 0.55), [z - 0.5, [0.8, 1, 1]], [z - 0.1, [0.3, 1, 0.6]], [z, HIDDEN], [L, HIDDEN]] };
  // a bubble swells and bursts, again and again; n shifts it so the sides do not beat together
  const boil = (t0, t1, n, D = 0.62) => { const s = [[0, HIDDEN], [t0 - 0.0125, HIDDEN]]; for (let t = t0 + (n % 4) * 0.13; t + D <= t1; t += D) { const k = 0.75 + 0.35 * hsh(n, Math.round(t * 10), 6); s.push([t, [0.3, 0.05, 0.3]], [t + D * 0.7, [k, k, k]], [t + D * 0.85, [k * 1.15, 0.1, k * 1.15]], [t + D - 0.02, HIDDEN]); } s.push([L, HIDDEN]); return { position: keysOf(level, 0, L), scale: s }; };
  const working = {
    bath: sunk, spill, crust: { ...sunk, ...shown(COOL[0] + 0.6, FALL[1] + 0.1) },
    streaks: { position: sunk.position, rotation: [[0, [0, 0, 0]], [BLEND[1], [0, 300, 0]], [L, [0, 360, 0]]], scale: [[0, HIDDEN], [a + 0.05, HIDDEN], [a + 0.06, SHOWN], [BLEND[0], SHOWN], [BLEND[1], [0.05, 1, 0.05]], [BLEND[1] + 0.01, HIDDEN], [L, HIDDEN]] },
    heat_1: shown(a + 0.7, COOL[0] + 1.3), heat_2: shown(a + 1.7, COOL[0] + 0.5), shine: { scale: [[0, HIDDEN], [a, HIDDEN], [a + 0.01, [0.3, 1, 0.3]], [z, SHOWN], [COOL[0], SHOWN], [COOL[0] + 0.9, [0.3, 1, 0.3]], [COOL[0] + 0.91, HIDDEN], [L, HIDDEN]] },
    bubble_mix: boil(BLEND[0] - 0.5, COOL[0] + 0.2, 1, 0.5),
  };
  delete working.spill;
  SIDE.forEach((s, i) => { working[`spill_${s}`] = spill; working[`bubble_${s}`] = boil(a + 1.3, BLEND[0] + 0.6, i); });
  const flips = PANES.map(() => []), SWIRL = 0.3; let n = 0;
  for (let t = a + 0.5; t < BLEND[0] - 0.01; t += SWIRL) flips[n++ % 4].push([t, Math.min(t + SWIRL, BLEND[0])]);
  const HALFWAY = (BLEND[1] - BLEND[0]) / 4; for (let i = 0; i < 4; i++) flips[4 + (i > 1 ? 1 : 0)].push([BLEND[0] + i * HALFWAY, BLEND[0] + (i + 1) * HALFWAY]);
  flips[6].push([BLEND[1], COOL[0] + 0.3]); flips[7].push([COOL[0] + 0.3, COOL[0] + 0.85]); flips[8].push([COOL[0] + 0.85, FALL[0] + 0.15]);
  flips.forEach((spans, i) => { const k = [[0, HIDDEN]]; for (const [t0, t1] of spans) { if (k.at(-1)[0] >= t0 - 0.0125) k.pop(); else k.push([t0 - 0.0125, HIDDEN]); k.push([t0, SHOWN], ...(i === 8 ? [[FALL[0], SHOWN], [t1 - 0.0125, [1, 0.05, 1]]] : [[t1 - 0.0125, SHOWN]]), [t1, HIDDEN]); } k.push([L, HIDDEN]); working[`pane_${i}`] = { scale: k }; });
  const cast = (gone) => (today ? {} : exitTracks(b, 'out', OUT, { L, t0: PUSH, gone, ready: 0.1 }));
  b.anim('working', L, { ...working, ...cast(FOOT + 0.0125) });
  const dry = (T) => ({ ...Object.fromEntries(Object.keys(working).map((k) => [k, off])), ...(today ? {} : { out_item: off }), bath: { position: [[0, [0, LOW, 0]], [T, [0, LOW, 0]]] } });
  once(b, 'start', WARM, dry(WARM)); once(b, 'stop', WARM, dry(WARM));
  // output full: the last ingot stays on the chute, the cauldron is empty and cold
  const jam = Object.fromEntries(Object.entries({ ...working, ...cast(9.9) }).map(([bone, track]) => [bone, upTo(track, JAM)]));
  once(b, 'jam', JAM, jam); b.anim('blocked', 1, Object.fromEntries(Object.entries(jam).map(([bone, track]) => [bone, held(track)])));
  b.anim('idle', 1, dry(1));
}

export const meta = metaOf(false);
export const build = (b) => pot(b);
