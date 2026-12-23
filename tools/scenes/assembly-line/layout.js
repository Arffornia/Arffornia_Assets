// Where everything stands, in px (16 = 1 block): x to the right along the line, z towards the viewer.
export const PLACE = {
  ore: [2, 42], arm1: [14, -4], smelter: [56, 0], press: [128, 0], arm2: [114, 48], former: [154, 75], arm3: [180, 38],
  s1: [210, 62], s2: [250, 62], s3: [313, 62], arm4: [248, 104], arm5: [276, 26], vat: [226, -24],
};
export const DECK = { x0: -14, x1: 344, z0: -50, z1: 118, h: 16, step: [88, 82], holes: [[PLACE.ore[0], PLACE.ore[1], 5], [PLACE.former[0], PLACE.former[1], 15], [PLACE.s1[0], PLACE.s1[1], 15], [PLACE.s3[0], PLACE.s3[1], 15]] };
