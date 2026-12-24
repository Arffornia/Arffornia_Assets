// Concept 5, the numbers the model, the motion, the particles and the page share. Px, 16 = 1 block, front = +z.
// RS and RB are the radii of the ship and of a booster, which the arms close on; RocketMotion.java holds them too (SHIP_RADIUS, BOOSTER_RADIUS).
export const MODEL = 'c6';
export const PAD = 336, BX = 88, GZ = -142, GM = 36, RS = 44, RB = 26, BAY = 126.75;
// two-link arms: shoulder, link length, then the hand in polar form round the shoulder (angle from +z outwards, distance)
export const HX = 38, HZ = -88, LINK = 70, DOCK = [Math.atan2(BX - HX, -HZ), Math.hypot(BX - HX, HZ)], WIDE = [(84 * Math.PI) / 180, 138];
export const GRIP = PAD + 234, CRADLE = PAD + 345, CTOP = GRIP + 135, TOWER = 1040, BOOM_Y = 1112, BOOM = 416, HOLD_Y = PAD + 244;
// the cradle: two jaws of two phalanges that close round the ship under its ledge
export const JAW = [14, -62], KNUCKLE = [54, -15];
export const HOSE_A = 24, HOSE_Y = PAD + 96, FROST = { ship: [PAD + 60, 330], boost: [PAD + 48, 390], tank: [24, 128] };
export const BELLS = [[0, 24], [-21, -12], [21, -12]];
// four stands squared to the block grid; the crane turns to each and its hook swivels back
// a side pallet stands turned by STAND_YAW: the hook turns it straight on the way to the hold
export const STANDS = [[-112, 240], [-240, 96], [240, 96], [112, 240]], STAND_YAW = [0, -90, 90, 0], DECK_Y = 6, UNIT = 19, PARK_Z = 200, INSIDE = -24;
export const STAND_A = STANDS.map(([x, z]) => (Math.atan2(x, z - GZ) * 180) / Math.PI), STAND_R = STANDS.map(([x, z]) => Math.hypot(x, z - GZ)), TROLLEY_Z = GZ + 400;
// The site grows by level. top: shift of the hold and nose, and of the booster collar, since one carriage holds both; tow: shift of the tower head; lift: how far above the pad the tower catches; frost: share of the shells in use
// NOSE picks the nose of the ship: 1 short cone, 2 stepped curve, 3 bullet with four blades, 4 four-sided point, 5 steel point, 6 petals. NOSE=3 node c5_build.mjs tries another one.
export const NOSE = +(process.env.NOSE || 1);
// height of each nose in px at level 3, foot of the nose above the carriage and size, by level
export const NOSE_H = [0, 97, 96, 87, 95, 104, 98][NOSE], NOSE_Y = [415, 431, 434, 460], NOSE_K = [0.74, 0.88, 1, 1.14];
// tip: height of the nose above the pad
export const LEVELS = [
  { id: 'start', name: 'Départ', top: -70, tow: -2 * BAY, lift: 140, boosters: false, bells: 1, stands: [0, 3], ship: 88 / 330, boost: 0, power: 0.5 },
  { id: 'stage2', name: 'Étape 2', top: 30, tow: -BAY, lift: 174, boosters: false, bells: 3, stands: [0, 3], ship: 150 / 330, boost: 0, power: 0.72 },
  { id: 'middle', name: 'Milieu', top: 90, tow: 0, lift: 240, boosters: true, bells: 3, stands: [0, 1, 2, 3], ship: 208 / 330, boost: 250 / 390, power: 1 },
  { id: 'end', name: 'Fin', top: 230, tow: 2 * BAY, lift: 350, boosters: true, bells: 3, stands: [0, 1, 2, 3], ship: 1, boost: 1, power: 1.35 },
].map((l, i) => ({ ...l, i, tip: Math.round(l.top + NOSE_Y[i] + NOSE_H * NOSE_K[i]) }));
