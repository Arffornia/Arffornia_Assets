// Where the ground modules stand, squared to the block grid (every centre is a multiple of 16, every turn a quarter). Px, front = +z.
// The tower keeps a walkable place all round it. What a level adds stands on the left or right flank, facing the way players arrive.
export { STANDS, STAND_YAW } from './c5_spec.mjs';
import { LEVELS } from './c5_spec.mjs';
export const PORT_SIDE = [-1, 1, -1, 1];
export const SITES = { winch: { at: [-400, 144], yaw: 0 }, fuel: { at: [400, 144], yaw: 0 }, power: { at: [-544, 144], yaw: 0 }, reserve: { at: [528, 144], yaw: 0 } };
export const POST = [0, 154], DOCK_Y = 8.6, DECK_Y = 6, UNIT = 19, INSIDE = -24, FARM_Z = -200;
export const LEVEL_STANDS = LEVELS.map((l) => l.stands);
// quay: number of the stand it reports. from: first level that has it
export const LAMPS = [{ n: 'q0', at: [-176, 272], yaw: 0, quay: 0, from: 0 }, { n: 'q1', at: [-256, 176], yaw: -90, quay: 1, from: 2 }, { n: 'q2', at: [256, 176], yaw: 90, quay: 2, from: 2 }, { n: 'q3', at: [176, 272], yaw: 0, quay: 3, from: 0 }, { n: 'gate', at: [-80, 304], yaw: 0, from: 0 }, { n: 'w1', at: [-320, 208], yaw: 0, from: 1 }, { n: 'w2', at: [320, 208], yaw: 0, from: 2 }, { n: 'w3', at: [-608, 208], yaw: 0, from: 3 }, { n: 'w4', at: [592, 208], yaw: 0, from: 3 }, { n: 'back', at: [-208, -160], yaw: 180, from: 2 }];
// scale of each tank, bottom to top of the pointer's travel
export const TANKS = { a0: { y0: 3, y1: 104 }, a1: { y0: 3, y1: 104 }, rs: { y0: 3, y1: 168 }, fl: { y0: 9, y1: 154 }, fr: { y0: 9, y1: 154 } };
// winch: pitch radii and teeth. They mesh, six turns of the port make one of the drum
export const GEAR = { rp: 6.3, rw: 37.8, np: 6, nw: 36, p: [24, 8], w: [-8, 38.37], z: 20, rope: -22, drum: 13 };
// the rope climbs from the drum over a head pulley and runs in one span to the tower, high over the walkway. In site coordinates
const A = [SITES.winch.at[0] - 21, SITES.winch.at[1] - 10], B = [-48, -176], D = Math.hypot(B[0] - A[0], B[1] - A[1]), U = [(B[0] - A[0]) / D, (B[1] - A[1]) / D];
export const ROPE = { foot: A, u: U, r: 8, head: [A[0] + 8 * U[0], 150, A[1] + 8 * U[1]], from: [A[0] + 8 * U[0], 158, A[1] + 8 * U[1]], to: [B[0], 208, B[1]], yaw: (Math.atan2(-U[1], U[0]) * 180) / Math.PI };
// closes the way under the two flame outlets
export const BARRIERS = [{ n: 'bar_l', at: [-216, -24], yaw: -90 }, { n: 'bar_r', at: [216, -24], yaw: 90 }];
export const PYLON = { at: [-448, -32], h: 206, from: [-544, 113, 122], to: [-54, 302, -142] };
