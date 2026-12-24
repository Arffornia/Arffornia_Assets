// Alloy Furnace, floor under the spout: a shallow stone tray in the block in front of the cauldron, where the ingot lands.
// Its own part: the mod leaves it out when the player puts a conveyor there. Process sheet: alloy_furnace.process.md
import { metal, rivets } from '../kit.mjs';

const stone = metal('stone', 1.7);

export const meta = { title: 'Alloy Furnace, floor under the spout', note: 'Where the ingot lands. Tier 1.', footprint: [1, 1], height: 1, tier: 1, density: true, process: [{ name: 'tray', parts: ['slab#*', 'kerb#*'] }], joints: {} };
export const build = (b) => {
  const kerb = metal('gm', 3.6, rivets(5));
  b.box('slab#1', [-6.6, 0, -8], [-0.2, 1.5, 6.6], stone); b.box('slab#2', [0.2, 0, -8], [6.6, 1.5, 1.4], stone); b.box('slab#3', [0.2, 0, 1.8], [6.6, 1.5, 6.6], stone); b.box('slab#4', [-6.58, 0, -7.98], [6.58, 1, 6.58], metal('gm', 0.6), { hide: ['down', 'north', 'south', 'east', 'west'] });
  b.box('kerb#1', [-8, 0, -8], [-6.6, 2.6, 8], kerb); b.box('kerb#2', [6.6, 0, -8], [8, 2.6, 8], kerb); b.box('kerb#3', [-6.6, 0, 6.6], [6.6, 2.59, 8], kerb);
};
