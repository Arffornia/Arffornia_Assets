// Concept 5, the numbers the model, the motion, the particles and the page share. Px, 16 = 1 block, front = +z.
export const PAD = 336, BX = 88, GZ = -142, GM = 36, RS = 44, RB = 26;
// arm hinge, arm length and angles: a booster held by the claw moves on the circle of radius REACH round the hinge
export const HX = 38, HZ = -88, REACH = Math.hypot(BX - HX, HZ), A_DOCK = (Math.atan2(BX - HX, -HZ) * 180) / Math.PI, A_OPEN = 84;
export const GRIP = PAD + 234, LIFT = 178, TOWER = 1040, BOOM_Y = 1112, BOOM = 416, HOLD_Y = PAD + 244;
export const HOSE_A = 24, FROST = { ship: [PAD + 56, 126], boost: [PAD + 42, 176], tank: [24, 128] };
export const BELLS = [[0, 24], [-21, -12], [21, -12]];
// the four stands where deliveries pile up, on a circle round the tower that the hook can follow; deck height, three units each
export const STAND_R = 400, STAND_A = [-27, -10, 10, 27], DECK_Y = 6, UNIT = 19, PARK_Z = 200, INSIDE = -24;
export const STANDS = STAND_A.map((a) => [STAND_R * Math.sin((a * Math.PI) / 180), GZ + STAND_R * Math.cos((a * Math.PI) / 180)]);
