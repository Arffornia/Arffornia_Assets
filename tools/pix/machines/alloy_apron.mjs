// Alloy Furnace, floor under the spout: a stone tray in the block in front of the cauldron, where the ingot lands and rests.
// Its own part: the mod leaves it out when the player puts a conveyor there. Process sheet: alloy_furnace.process.md
import { exitTracks, HIDDEN, keysOf, metal, rivets, SHOWN } from '../kit.mjs';
import { FOOT, JAM, L, off, once, PUSH, WARM } from './alloy_parts.mjs';
import { OUT } from './alloy_pot.mjs';

const TOP = 1.5, REST = -1.4, HOP = 0.35, GONE = 9.9, stone = metal('stone', 0.9);
const why = 'the ingot in the air, between the chute of the cauldron and this tray';
export const meta = {
  // three blocks long: the ingot is taken over at the foot of the chute, in the cauldron's block
  title: 'Alloy Furnace, floor under the spout', note: 'Where the ingot lands. Tier 1.', footprint: [1, 3], height: 1, tier: 1, density: true, process: [{ name: 'tray', parts: ['slab#*', 'kerb#*'] }],
  joints: { ingot: { type: 'free', item: true, respawn: true, why: 'the finished ingot: it jumps off the chute, rests, then is taken away' } },
  lint: { allow: [{ a: 'ingot#*', check: 'floating', why }, { a: 'ingot#*', check: 'thin', why: 'the item, not a driving part' }] },
};
export const build = (b) => {
  const kerb = metal('gm', 3.6, rivets(5)), [w, h, l] = OUT.item.size, skin = metal(...OUT.item.metal);
  b.box('slab#1', [-6.6, 0, -8], [-0.2, TOP, 6.6], stone); b.box('slab#2', [0.2, 0, -8], [6.6, TOP, 1.4], stone); b.box('slab#3', [0.2, 0, 1.8], [6.6, TOP, 6.6], stone); b.box('slab#4', [-6.58, 0, -7.98], [6.58, 1, 6.58], metal('gm', 0.6), { hide: ['down', 'north', 'south', 'east', 'west'] });
  b.box('kerb#1', [-7.9, 0, -8], [-6.6, 2.6, 7.9], kerb); b.box('kerb#2', [6.6, 0, -8], [7.9, 2.6, 7.9], kerb); b.box('kerb#3', [-6.6, 0, 6.6], [6.6, 2.59, 7.9], kerb);
  // the ingot of the kit's exit, where that exit leaves it: it grows inside that one, so the change of hands is not seen
  b.group('ingot', [0, TOP, REST], () => { b.box('ingot#1', [-w / 2, TOP, REST - l / 2], [w / 2, TOP + h * 0.6, REST + l / 2], skin); b.box('ingot#2', [-w / 2 + 0.6, TOP + h * 0.6, REST - l / 2 + 0.6], [w / 2 - 0.6, TOP + h, REST + l / 2 - 0.6], skin, { hide: ['down'] }); });
  const [, down, out] = exitTracks(b, 'out', OUT, { L, t0: PUSH, gone: FOOT, ready: 0.1 }).out_item.position.findLast(([t]) => t <= FOOT + 1e-6)[1], from = [9 + down - TOP, -2.6 + out - 16 - REST];
  const at = (t) => { const u = Math.min(1, (t - FOOT) / HOP); return [0, from[0] * (1 - u) + 9 * u * (1 - u), from[1] * (1 - u)]; };
  b.anim('working', L, { ingot: {
    position: [[0, at(FOOT)], ...keysOf(at, FOOT, FOOT + HOP), [GONE, [0, 0, 0]], [GONE + 0.0125, at(FOOT)], [L, at(FOOT)]],
    rotation: [[0, [45, 0, 0]], ...keysOf((t) => [45 * (1 - (t - FOOT) / HOP), 0, 0], FOOT, FOOT + HOP), [GONE, [0, 0, 0]], [GONE + 0.0125, [45, 0, 0]], [L, [45, 0, 0]]],
    scale: [[0, HIDDEN], [FOOT - 0.05, HIDDEN], [FOOT, SHOWN], [GONE - 0.0125, SHOWN], [GONE, HIDDEN], [L, HIDDEN]],
  } });
  // output full: the ingot stays on the chute of the cauldron, the tray is what is full
  for (const [clip, T] of [['start', WARM], ['stop', WARM], ['jam', JAM]]) once(b, clip, T, { ingot: off });
  for (const clip of ['blocked', 'idle']) b.anim(clip, 1, { ingot: off });
};
