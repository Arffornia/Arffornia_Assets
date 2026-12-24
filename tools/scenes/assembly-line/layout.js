// Where everything stands, in px (16 = 1 block): x to the right along the line, z towards the viewer.
export const PLACE = {
  iron: [2, 42], arm1: [14, -4], smelter: [56, 0], arm2: [107, 52], assembler: [146, 0], arm3: [208, 30],
  s1: [202, 62], s2: [238, 62], s3: [280, 62], lids: [257, -16], arm4: [268, 18], arm5: [280, 101], store: [304, 6],
};
// holes: x, z, half width, half depth
export const DECK = { x0: -14, x1: 324, z0: -34, z1: 118, h: 16, step: [174, 82], holes: [[...PLACE.iron, 5, 5], [...PLACE.lids, 13.5, 9], [...PLACE.s1, 15, 15], [...PLACE.s3, 15, 15]] };
// where the lid has its four screws, from its middle
export const SCREWS = [[-9.6, 5], [9.6, 5], [9.6, -5], [-9.6, -5]];
