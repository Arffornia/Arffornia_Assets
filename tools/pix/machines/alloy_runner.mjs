// Alloy Furnace, runner: one block of the open channel between a kiln and the pot, on its pier. Straight or with other arms.
// Process sheet: alloy_furnace.process.md
import { metal, rivets, HIDDEN, SHOWN } from '../kit.mjs';
import { hsh } from '../pix.mjs';
import { iron, JAM, L, melt, METALS, off, once, paint, RUN, WARM, upTo, wall } from './alloy_parts.mjs';

export const metaOf = (name, straight = true) => ({
  title: `Alloy Furnace, runner (${name})`, note: 'Carries one molten metal from its kiln to the pot. Tier 1.', footprint: [1, 1], height: 2, tier: 1, density: true,
  process: [{ name: 'channel', parts: ['trough#*', 'flow#*'] }],
  joints: { flow: { type: 'free', light: true, drawing: true, why: 'the level of the metal in the channel' }, ...(straight ? { wave: { type: 'free', light: true, drawing: true, why: 'a brighter wave that shows which way the metal runs' } } : {}) },
  lint: { allow: straight ? [{ a: 'wave', check: 'thin', why: 'metal, not a driving part' }] : [] },
});
const trough = metal('stone', 2.5, (s, f) => { if (f === 'up') { s.shr(0, 0, s.w, 1, -0.6); return; } if (f === 'down') return; for (let x = 5; x < s.w - 1; x += 6) s.shr(x, 0, 1, s.h, -1.6).shr(x + 1, 0, 1, s.h, 0.6); });
// arms: the sides the channel opens to, of north, east, south, west; no pier above the chute of the pot, where a conveyor stands
export function runner(b, name, arms = ['north', 'south'], { pier = true } = {}) {
  if (pier) { wall(b, 'pier', { from: [-3.5, 1.6, -3.5], to: [3.5, 24, 3.5], seed: 3 }); b.box('foot', [-5, 0, -5], [5, 1.6, 5], iron); }
  b.box('yoke', [-6, 24, -4.4], [6, 26, 4.4], metal('gm', 3.8, rivets(5)));
  const has = (s) => arms.includes(s), z0 = has('north') ? -8 : -5, z1 = has('south') ? 8 : 5, x0 = has('west') ? -8 : -5, x1 = has('east') ? 8 : 5, box = (n, f, t) => b.box(`trough#${n}`, f, t, trough);
  const straight = !has('east') && !has('west'); let n = 1;
  box(n++, [-5, 26, z0], [5, 28, z1]); if (!straight) box(n++, [x0 + 0.02, 26.02, -4.98], [x1, 27.98, 4.98]);
  if (straight) for (const s of [-1, 1]) box(n++, [Math.min(s * 3.4, s * 5), 28, z0], [Math.max(s * 3.4, s * 5), 29.1, z1]);
  else for (const [side, f, t] of [['west', [-5, 28, -3.4], [-3.4, 29.1, 3.4]], ['east', [3.4, 28, -3.4], [5, 29.1, 3.4]], ['north', [-3.4, 28, -5], [3.4, 29.1, -3.4]], ['south', [-3.4, 28, 3.4], [3.4, 29.1, 5]]]) if (!has(side)) box(n++, f, t);
  if (!straight) for (const x of [-1, 1]) for (const z of [-1, 1]) box(n++, [Math.min(x * 3.4, x * (x > 0 ? x1 : -x0)), 28, Math.min(z * 3.4, z * 5)], [Math.max(x * 3.4, x * (x > 0 ? x1 : -x0)), 29.09, Math.max(z * 3.4, z * 5)]);
  if (!straight) for (const [side, z] of [['north', -1], ['south', 1]]) if (has(side)) for (const x of [-1, 1]) box(n++, [Math.min(x * 3.4, x * 5), 28, Math.min(z * 5, z * 8)], [Math.max(x * 3.4, x * 5), 29.1, Math.max(z * 5, z * 8)]);
  b.group('flow', [0, 28, 0], () => {
    b.box('flow#1', [-3.4, 28, has('north') ? -8 : -3.4], [3.4, 29.8, has('south') ? 8 : 3.4], melt(name)); if (!straight) b.box('flow#2', [has('west') ? -8 : -3.38, 28.01, -3.38], [has('east') ? 8 : 3.38, 29.78, 3.38], melt(name, 'x'));
    if (straight) b.group('wave', [0, 29.8, 0], () => b.box('wave', [-2.6, 29.7, -2.4], [2.6, 30.2, 2.4], paint((x, y, c) => METALS[name][y === 0 || y === c.h - 1 || x === 0 || x === c.w - 1 ? 2 : 3])));
  });
  const flow = { scale: [[0, HIDDEN], [RUN[0] + 0.05, HIDDEN], [RUN[0] + 0.06, [1, 0.1, 1]], [RUN[0] + 0.45, SHOWN], ...Array.from({ length: 7 }, (_, i) => [1.2 + i * 0.45, [1, 0.88 + 0.12 * hsh(i, 6, 2), 1]]).filter(([t]) => t < RUN[1] - 0.35), [RUN[1] - 0.3, [1, 0.7, 1]], [RUN[1] + 0.2, [1, 0.08, 1]], [RUN[1] + 0.25, HIDDEN], [L, HIDDEN]] };
  // the wave crosses the block in half a second, so the next block takes it over
  const STEP = 0.5, wave = { position: [[0, [0, 0, 5.4]]], scale: [[0, HIDDEN]] };
  for (let t = 1; t < RUN[1] - 0.4; t += STEP) { wave.position.push([t, [0, 0, 5.4]], [t + STEP - 0.02, [0, 0, -5.4]], [t + STEP - 0.01, [0, 0, 5.4]]); wave.scale.push([t, [1, 1, 0.1]], [t + 0.08, SHOWN], [t + STEP - 0.1, SHOWN], [t + STEP - 0.02, [1, 1, 0.1]]); }
  wave.scale.push([wave.scale.at(-1)[0] + 0.02, HIDDEN], [L, HIDDEN]); wave.position.push([L, [0, 0, 5.4]]);
  const dry = straight ? { flow: off, wave: off } : { flow: off };
  b.anim('working', L, straight ? { flow, wave } : { flow });
  once(b, 'start', WARM, dry); once(b, 'stop', WARM, dry); once(b, 'jam', JAM, Object.fromEntries(Object.entries(straight ? { flow, wave } : { flow }).map(([bone, track]) => [bone, upTo(track, JAM)]))); b.anim('blocked', 1, dry); b.anim('idle', 1, dry);
}
export const meta = metaOf('copper');
export const build = (b) => runner(b, 'copper');
