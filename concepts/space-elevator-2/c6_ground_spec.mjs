// Where the ground modules stand: around the tower, squared to the block grid (every centre is a multiple of 16, every turn a quarter). Px, front = +z.
// STANDS and STAND_YAW replace those of c5_spec for the crane: a pallet hangs turned by STAND_YAW and is straight again over the hold.
export const STANDS = [[-112, 240], [-240, 96], [240, 96], [112, 240]], STAND_YAW = [0, -90, 90, 0], PORT_SIDE = [-1, 1, -1, 1];
export const SITES = { winch: { at: [-272, -176], yaw: -90 }, fuel: { at: [272, -176], yaw: 90 }, power: { at: [-96, -320], yaw: 180 }, reserve: { at: [96, -320], yaw: 180 } };
export const POST = [0, 154], DOCK_Y = 8.6, DECK_Y = 6, UNIT = 19, INSIDE = -24, TOWER_BACK = -186;
export const LEVEL_STANDS = [[1, 2], [1, 2], [0, 1, 2, 3], [0, 1, 2, 3]];
// quay: number of the stand it reports. from: first level that has it
export const LAMPS = [{ n: 'q0', at: [-176, 272], yaw: 0, quay: 0, from: 2 }, { n: 'q1', at: [-256, 176], yaw: -90, quay: 1, from: 0 }, { n: 'q2', at: [256, 176], yaw: 90, quay: 2, from: 0 }, { n: 'q3', at: [176, 272], yaw: 0, quay: 3, from: 2 }, { n: 'winch', at: [-304, -96], yaw: -90, from: 1 }, { n: 'fuel', at: [304, -96], yaw: 90, from: 2 }, { n: 'power', at: [-16, -352], yaw: 180, from: 3 }, { n: 'gate', at: [0, 304], yaw: 0, from: 0, h: 92 }];
// scale of each tank, bottom to top of the pointer's travel
export const TANKS = { a0: { y0: 3, y1: 104 }, a1: { y0: 3, y1: 104 }, rs: { y0: 3, y1: 168 }, fl: { y0: 9, y1: 154 }, fr: { y0: 9, y1: 154 } };
// winch: pitch radii and teeth. They mesh, six turns of the port make one of the drum
export const GEAR = { rp: 6.3, rw: 37.8, np: 6, nw: 36, p: [24, 8], w: [-8, 38.37], z: 20, rope: -22, drum: 13 };
// closes the way under the two flame outlets
export const BARRIERS = [{ n: 'bar_l', at: [-284, -24], yaw: -90 }, { n: 'bar_r', at: [284, -24], yaw: 90 }];
