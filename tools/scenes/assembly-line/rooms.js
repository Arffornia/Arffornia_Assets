// Where the walls stand, in px like layout.js, and how each room is lit. Lamps are [x, y, z] in px, colour, strength, reach in blocks.
import { DECK } from './layout.js';
export const ROOM = { x: -80, z: -72, floor: -DECK.h, x1: 640, z1: 760 };
const F = ROOM.floor, warm = '#ffb468', fire = '#ff7a2a';
const lantern = [[160, F + 12, 140], warm, 18, 9];
export const ROOMS = {
  atelier: {
    fade: [8, 12.5], stock: [], hearth: { x: 276, y: F + 4, z: ROOM.z - 14, w: 44, h: 48 },
    lamps: [...[-16, 112, 368].map((x) => [[x + 64, F + 40, ROOM.z + 16], warm, 20, 9]), ...[-8, 120].map((z) => [[ROOM.x + 16, F + 40, z + 64], warm, 12, 9]), ...[-16, 112, 240, 368].map((x) => [[x, F + 96, ROOM.z + 25], warm, 16, 9]), ...[-8, 120].map((z) => [[ROOM.x + 25, F + 96, z], warm, 10, 9]), [[276, F + 22, ROOM.z + 14], fire, 20, 8], lantern],
    night: { hemi: 1.2, keyI: 2.6, rimI: 0.9, room: '#cbbfc1', pane: '#22334f' }, day: { hemi: 2.1, keyI: 3.0, rimI: 0.6, room: '#ffffff', pane: '#ffffff', lamps: 0.25 },
  },
  halle: {
    fade: [8.5, 13], stock: [[372, -44]],
    lamps: [...[-16, 112, 240, 368].map((x) => [[x, F + 84, ROOM.z + 26], warm, 36, 13]), ...[-8, 120].map((z) => [[ROOM.x + 26, F + 84, z], warm, 18, 10]), lantern],
    night: { hemi: 1.2, keyI: 2.6, rimI: 0.9, room: '#d2c6c8', pane: '#2c4266' }, day: { hemi: 2.1, keyI: 3.1, rimI: 0.6, room: '#ffffff', pane: '#ffffff', lamps: 0.25 },
  },
  fonderie: {
    fade: [8.5, 13], stock: [[372, -44]],
    lamps: [...[-34, 102, 238, 374].map((x) => [[x, F + 34, ROOM.z - 58], fire, 45, 12]), ...[92, 228, 364].map((x) => [[x, F + 78, ROOM.z + 26], warm, 24, 11]), lantern],
    night: { hemi: 1.15, keyI: 2.6, rimI: 0.9, room: '#d2c6c8' }, day: { hemi: 2.0, keyI: 3.1, rimI: 0.6, room: '#ffffff', lamps: 0.45 },
  },
};
