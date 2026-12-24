// Alloy Furnace, pot: stands where the player puts the crucible, on the output port. The heat that rises from the bath turns a
// wheel, the wheel turns the paddle. A bent siphon empties the pot by itself once the metal is above its elbow.
// Process sheet: alloy_furnace.process.md
import { exitTracks, HIDDEN, itemExit, keysOf, metal, plated, rivets, SHOWN } from '../kit.mjs';
import { hsh } from '../pix.mjs';
import { BLEND, brass, ease, held, iron, JAM, L, melt, METALS, off, once, paint, POUR, PUSH, RUN, steel, upTo, SPIN, SPIN_UP } from './alloy_parts.mjs';

export const OUT = { face: 'south', cell: [0, 0], closing: 'curtain', item: { size: [8, 2.4, 4.4], metal: ['br', 4.4] } };
// Which metal falls on which side in these pictures. In the mod the recipe decides: tint the spill bones, and the streaks
const FEED = { west: 'copper', east: 'tin', north: 'zinc', south: 'copper' };
const LOW = -5.6, SIDES = { north: ([x, y, z]) => [x, y, z], south: ([x, y, z]) => [-x, y, -z], west: ([x, y, z]) => [z, y, -x], east: ([x, y, z]) => [-z, y, x] };

export const metaOf = (today) => ({
  title: 'Alloy Furnace, pot', note: 'Mixes the metals of the kilns and casts the alloy. Tier 1.', footprint: [1, 1], height: 4, tier: 1, density: true,
  process: [{ name: 'pot', parts: ['bowl#*', 'bath#*'] }, { name: 'stirrer', parts: ['stirrer#*'] }, { name: 'siphon', parts: ['siphon#*', 'pour#*'] }, { name: 'output', parts: [today ? 'mould#*' : 'port_out#*'] }],
  sources: [{ bone: 'stir', why: 'a wheel of slanted vanes turned by the hot air that rises from the bath, like the smoke jack of an old kitchen' }],
  joints: {
    stir: { type: 'revolute', axis: 'y' }, bath: { type: 'free', light: true, drawing: true, why: 'the level of the metal' }, streaks: { type: 'free', light: true, drawing: true, why: 'the colours of the metals, drawn into each other by the paddle' },
    pour: { type: 'free', light: true, why: 'the alloy that leaves the siphon' }, ...Object.fromEntries(Object.keys(FEED).map((s) => [`spill_${s}`, { type: 'free', light: true, drawing: true, why: 'metal that falls from a runner into the pot' }])),
  },
  contacts: [{ a: 'stirrer#*', b: 'beam#*', why: 'the shaft turns in its bearing' }],
  lint: { allow: [
    { a: 'stirrer#*', b: 'beam#*', check: 'overlap', why: 'the shaft turns in its bearing' }, { a: 'stirrer#*', b: 'beam#*', check: 'clip', why: 'the shaft turns in its bearing' },
    ...['spill_*', 'streak#*', 'bath#*', 'pour#*'].map((a) => ({ a, check: 'thin', why: 'metal, not a driving part' })),
  ] },
});

// arms of the three metals wound round the shaft, over the gold of the alloy
const streaks = (turn) => paint((x, y, c) => {
  const u = x - (c.w - 1) / 2, v = y - (c.h - 1) / 2, r = Math.hypot(u, v), a = Math.atan2(v, u) + turn - r * 0.5, k = ((a / (2 * Math.PI)) * 6 + 60) % 6, arm = Math.floor(k / 2);
  return k % 2 < 1.25 ? METALS[['copper', 'tin', 'zinc'][arm % 3]][r > 3.4 ? 2 : 1 + (hsh(x, y, 4) < 0.4 ? 1 : 0)] : METALS.alloy[r < 2 ? 3 : 2];
});

export function pot(b, { today = false } = {}) {
  // ---------------------------------------------------------------- the foot: the output port, or a closed mould for the structure of today
  if (!today) itemExit(b, 'out', OUT);
  else {
    b.box('mould#1', [-8, 0, -8], [8, 2, 8], metal('gm', 3.5)); b.box('mould#2', [-7, 2, -7], [7, 14, 7], metal('gm', 2.5, plated(8)), { hide: ['up', 'down'] }); b.box('mould#3', [-8, 14, -8], [8, 16, 8], metal('gm', 3.5, rivets(5)));
    for (const [i, [x, z]] of [[-1, -1], [1, -1], [-1, 1], [1, 1]].entries()) b.box(`mould#${4 + i}`, [Math.min(x * 5.6, x * 8), 2, Math.min(z * 5.6, z * 8)], [Math.max(x * 5.6, x * 8), 14, Math.max(z * 5.6, z * 8)], metal('gm', 4), { hide: ['up', 'down'] });
  }
  // ---------------------------------------------------------------- the pot on its two posts and two short feet
  const X = 16;
  for (const [i, [x, z, y]] of [[1, -1, 43], [-1, 1, 43], [-1, -1, 21.4]].entries()) b.box(`post${i}`, [Math.min(x * 5, x * 7.8), X, Math.min(z * 5, z * 7.8)], [Math.max(x * 5, x * 7.8), y, Math.max(z * 5, z * 7.8)], iron, { hide: ['down'] });
  // a real hollow: the level of the metal is seen to rise and fall in it
  const R = 7.6, half = R * Math.tan(Math.PI / 8), iron2 = metal('gm', 2.4, (s, f) => { if (f === 'up') return; s.shr(0, 0, s.w, 2, 2).shr(0, 2, s.w, 1, -1).shr(0, s.h - 1, s.w, 1, -0.8); });
  for (let i = 0; i < 8; i++) b.box(`bowl#${i + 1}`, [-half, 20.4 + (i % 2) * 0.01, R - 1.6], [half, 27.6 - (i % 2) * 0.01, R], iron2, { hide: ['east', 'west', 'down'], ...(i ? { origin: [0, 20, 0], rotation: [0, i * 45, 0] } : {}) });
  for (const i of [0, 1]) b.box(`bowl#${9 + i}`, [-5, 20.2 + i * 0.01, -5], [5, 21.4 - i * 0.01, 5], metal('gm', 1.4), { origin: [0, 20, 0], ...(i ? { rotation: [0, 45, 0] } : {}) });
  // ---------------------------------------------------------------- the siphon, on the free corner in front
  const S = 6.3;
  const tube = metal('gm', 3.8);
  b.box('siphon#1', [S - 1, 22.6, S - 1], [S + 1, 27.8, S + 1], tube); b.box('siphon#4', [3, 23, 3], [4.4, 27.7, 4.4], tube); b.box('siphon#2', [2.99, 27.6, 2.99], [S + 0.99, 29, S + 0.99], tube); b.box('siphon#3', [S - 1.4, 21.8, S - 1.4], [S + 1.5, 23, S + 1.5], steel);
  b.box('funnel', [2.6, 16.02, 2.6], [8, 17.2, 8], metal('st', 3, (s, f) => { if (f === 'up') s.shr(1, 1, s.w - 2, s.h - 2, -3); }));
  b.group('pour', [S, 28.2, S], () => {
    b.box('pour#1', [S - 1.1, 17, S - 1.1], [S + 1.1, 21.8, S + 1.1], melt('alloy'));
    b.box('pour#2', [S - 0.5, 23, S - 0.5], [S + 1.06, 28.2, S + 0.5], melt('alloy'), { hide: ['west', 'north', 'south', 'up', 'down'] }); b.box('pour#3', [S - 0.5, 23, S - 0.5], [S + 0.5, 28.2, S + 1.06], melt('alloy'), { hide: ['west', 'north', 'east', 'up', 'down'] }); // seen through the slot of the tube
  });
  // ---------------------------------------------------------------- the bath, its level and its colours
  b.group('bath', [0, 26.4, 0], () => { for (const i of [0, 1]) b.box(`bath#${i + 1}`, [-5.2, 25.9, -5.2], [5.2, 26.9 - i * 0.02, 5.2], paint((x, y, c) => METALS.alloy[hsh(x >> 1, y >> 1, c.seed) < 0.3 ? 1 : 2]), { hide: ['down', 'north', 'south', 'east', 'west'], ...(i ? { origin: [0, 26, 0], rotation: [0, 45, 0] } : {}) }); });
  // ---------------------------------------------------------------- what turns: wheel, shaft, paddle
  b.box('beam#1', [-9.2, 43, -1.7], [9.2, 45.6, 1.7], metal('gm', 4, rivets(4)), { origin: [0, 43, 0], rotation: [0, 45, 0] }); b.box('beam#2', [-2.6, 42.4, -2.6], [2.6, 46.6, 2.6], metal('gm', 4.6));
  b.group('stir', [0, 44, 0], () => {
    b.box('stirrer#1', [-1.5, 22.4, -1.5], [1.5, 58, 1.5], steel); b.box('stirrer#2', [-3.8, 22.6, -1.1], [3.8, 28.6, 1.1], metal('gm', 4));
    b.box('stirrer#3', [-2.4, 48.4, -2.4], [2.4, 55.4, 2.4], brass);
    for (let i = 0; i < 6; i++) { const a = i * 60, t = (a * Math.PI) / 180, m = [Math.cos(t) * 4.5, 52, -Math.sin(t) * 4.5]; b.box(`stirrer#${4 + i}`, [m[0] - 2.7, 51.2, m[2] - 3], [m[0] + 2.5, 52.8, m[2] + 3], metal('br', 3.6), { origin: m, rotation: [42, a, 0] }); }
    b.group('streaks', [0, 26.5, 0], () => { b.box('streak#1', [-4, 26.92, -4], [4, 27.1, 4], streaks(0), { hide: ['down', 'north', 'south', 'east', 'west'] }); b.box('streak#2', [-4, 26.91, -4], [4, 27.08, 4], streaks(Math.PI / 4), { origin: [0, 26.4, 0], rotation: [0, 45, 0], hide: ['down', 'north', 'south', 'east', 'west'] }); });
  });
  // the hot air that turns the wheel, seen as it goes up
  b.meta.fx = [...(b.meta.fx || []), { id: 'heat', kind: 'steam', at: [0, 28, 0], anims: ['start', 'working', 'stop', 'jam', 'blocked'], color: '#e9e2d6', rise: 34, spread: 7, life: 1.8, count: 12, size: 0.75 }];
  // ---------------------------------------------------------------- the metal that falls from each runner; the mod shows the sides that have one
  for (const [side, name] of Object.entries(FEED)) {
    const T = SIDES[side], box = (n, f, t, more) => { const p = T(f), q = T(t); b.box(`spill_${side}#${n}`, p.map((v, i) => Math.min(v, q[i])), p.map((v, i) => Math.max(v, q[i])), melt(name, side === 'east' || side === 'west' ? 'x' : 'y'), more); };
    b.group(`spill_${side}`, T([0, 29.6, -7]), () => { box(1, [-2.4, 28.8, -8], [2.4, 29.7, -5]); box(2, [-2.2, 25.6, -5], [2.2, 29.69, -4]); });
  }
  clips(b, today);
}

function clips(b, today) {
  const sides = Object.keys(FEED), LEAD = 0.25, a = RUN[0] + LEAD, z = RUN[1] + LEAD;
  const full = (t) => ease(t, a, z) - ease(t, ...POUR), level = (t) => [0, LOW * (1 - full(t)), 0];
  const spill = { scale: [[0, HIDDEN], [a - 0.15, HIDDEN], [a - 0.14, [0.6, 0.05, 1]], [a + 0.25, SHOWN], ...Array.from({ length: 7 }, (_, i) => [1.2 + i * 0.4, [0.9 + 0.1 * hsh(i, 3, 8), 1, 0.9 + 0.1 * hsh(i, 4, 8)]]), [z - 0.6, [0.8, 1, 1]], [z - 0.1, [0.3, 1, 0.6]], [z, HIDDEN], [L, HIDDEN]] };
  const swirl = { position: keysOf(level, 0, L), scale: [[0, HIDDEN], [a + 0.05, HIDDEN], [a + 0.06, SHOWN], [BLEND[0], SHOWN], [BLEND[1], [0.05, 1, 0.05]], [BLEND[1] + 0.01, HIDDEN], [L, HIDDEN]] };
  const turning = { rotation: [[0, [0, 0, 0]], [L, [0, SPIN * L, 0]]] };
  const pour = { scale: [[0, HIDDEN], [POUR[0], [1, 0.05, 1]], [POUR[0] + 0.12, SHOWN], [POUR[1] - 0.15, SHOWN], [POUR[1], [0.4, 1, 0.4]], [POUR[1] + 0.1, HIDDEN], [L, HIDDEN]] };
  const working = { stir: turning, bath: { position: keysOf(level, 0, L) }, streaks: swirl, pour, ...Object.fromEntries(sides.map((s) => [`spill_${s}`, spill])) };
  const cast = today ? {} : exitTracks(b, 'out', OUT, { L, t0: PUSH, gone: 9.85, ready: 0.1 });
  b.anim('working', L, { ...working, ...cast });
  const empty = { position: [[0, [0, LOW, 0]], [1, [0, LOW, 0]]] }, quiet = { streaks: { ...off }, pour: off, ...Object.fromEntries(sides.map((s) => [`spill_${s}`, off])), ...(today ? {} : { out_item: off }) };
  // the wheel gathers speed as the heat rises and joins the loop at its speed; it dies down the same way
  const W = SPIN, T = SPIN_UP, up = (t) => (W * t * t) / (2 * T), down = (t) => W * t - (W * t * t) / (2 * T);
  once(b, 'start', T, { ...quiet, bath: { position: [[0, [0, LOW, 0]], [T, [0, LOW, 0]]] }, stir: { rotation: keysOf((t) => [0, up(t) - up(T), 0], 0, T) } });
  once(b, 'stop', T, { ...quiet, bath: { position: [[0, [0, LOW, 0]], [T, [0, LOW, 0]]] }, stir: { rotation: keysOf((t) => [0, down(t), 0], 0, T) } });
  // output full: the last ingot stays on the chute, the pot is empty and the wheel goes on
  const jam = { ...Object.fromEntries(Object.entries({ ...working, ...cast }).map(([bone, track]) => [bone, upTo(track, JAM)])) };
  once(b, 'jam', JAM, jam);
  b.anim('blocked', L, { ...Object.fromEntries(Object.entries(jam).map(([bone, track]) => [bone, held(track)])), stir: { rotation: [[0, [0, SPIN * JAM, 0]], [L, [0, SPIN * (JAM + L), 0]]] } });
  b.anim('idle', 1, { ...quiet, bath: empty, stir: { rotation: [[0, [0, 0, 0]], [1, [0, 0, 0]]] } });
}

export const meta = metaOf(false);
export const build = (b) => pot(b);
