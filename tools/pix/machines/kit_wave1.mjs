// The first parts of the kit on one stand: every port, the three bricks, both exits. Not a machine.
import { brick, exitTracks, fireTracks, itemExit, port } from '../kit.mjs';

export const meta = { title: 'Kit: ports, brick, item exit', footprint: [9, 3], height: 3, tier: 0, density: true, kind: 'scenery' };
const CURTAIN = { face: 'south', cell: [1, 0], closing: 'curtain' }, FLAP = { face: 'south', cell: [2, 0], closing: 'flap', item: { size: [5.6, 2.2, 4.4], metal: ['st', 6], hot: true } };
export function build(b) {
  port(b, 'in', { kind: 'item_in', face: 'south', cell: [0, 0] });
  itemExit(b, 'curtain', CURTAIN); itemExit(b, 'flap', FLAP);
  ['energy_in', 'fluid_in', 'fluid_out', 'kinetic_in', 'firebox'].forEach((kind, i) => port(b, kind, { kind, face: 'south', cell: [3 + i, 0] }));
  itemExit(b, 'tray', { face: 'south', cell: [8, 0], shallow: true });
  brick(b, 'pier', { from: [-60, 0, -12], to: [-52, 40, -4], palette: 'orange' });
  brick(b, 'wall', { from: [-44, 0, -20], to: [-16, 21, -4], palette: 'orange', seed: 5 });
  brick(b, 'kiln', { from: [-8, 0, -22], to: [16, 24, 2], cut: 6, palette: 'red', seed: 2, openings: [[[-4, 0, -8], [12, 16, 2]]] });
  brick(b, 'lining', { from: [28, 0, -20], to: [52, 18, -4], palette: 'fire', seed: 4 });
  const L = 6;
  b.anim('working', L, { ...exitTracks(b, 'curtain', CURTAIN, { L, t0: 1, gone: 4.5 }), ...exitTracks(b, 'flap', FLAP, { L, t0: 1.6, gone: 5 }), ...fireTracks('firebox', L), kinetic_in_gear: { rotation: [[0, [0, 0, 0]], [L, [0, 0, 360]]] } });
}
