// Concept 5, the numbers the model, the motion, the particles and the page share. Px, 16 = 1 block, front = +z.
// LOOK picks the shape of the rocket (look_specs.mjs). Without it the fourth version is built. RS and RB are the radii the arms close on.
export const LOOK = process.env.LOOK ?? '';
// the shapes of the second round (r2_forms.mjs) are as wide as the fourth version; the five slim ones before them were narrower
// the third round (r3_forms.mjs) may stand its boosters further out and set its own heights
const ROUND3 = {
  enclume: { top: [-70, 0, 30, 150], tip: [470, 575, 660, 840], RB: 30 },
  marmite: { top: [-90, 0, 0, 90], tip: [400, 505, 575, 700], RB: 36, BX: 98 },
  ziggourat: { top: [-70, 20, 40, 150], tip: [470, 590, 685, 865], RB: 30 },
  cage: { top: [-70, 20, 40, 160], tip: [460, 580, 675, 855], RB: 30 },
  trident: { top: [-70, 10, 20, 130], tip: [450, 550, 555, 700], RB: 30, BX: 98 },
  arche: { top: [-70, 20, 40, 150], tip: [470, 590, 690, 870], RB: 30, BX: 98 },
}, MINE = ROUND3[LOOK];
export const FORM = !!MINE || /^(heritage|forge|navette|citerne)$/.test(LOOK), FORM3 = !!MINE, SLIM_LOOK = !!LOOK && !FORM;
// BASE picks what the rocket stands on (look_pad.mjs): the ground rises by UP, HILL is the height of the hill
export const BASE = process.env.BASE || '', UP = { fosse: 224, butte: 192 }[BASE] || 0, HILL = BASE === 'butte' ? 112 : 0;
// name of the built model, and of the files measured from it
export const MODEL = LOOK ? `look_${LOOK}${BASE ? `_${BASE}` : ''}` : process.env.ROCKET || 'c6';
// height in blocks where the fire leaves the trench, and how far out
export const VENT = { fosse: [11.5, 7.6], butte: [13.6, 12.6] }[BASE] || [17.7, 7.4];
export const PAD = 336, BX = MINE?.BX ?? 88, GZ = -142, GM = 36, RS = SLIM_LOOK ? 36 : 44, RB = MINE ? MINE.RB : !LOOK ? 26 : LOOK === 'ariane' || LOOK === 'carotte' ? 27 : 30, BAY = 126.75;
// two-link arms: shoulder, link length, then the hand in polar form round the shoulder (angle from +z outwards, distance)
export const HX = 38, HZ = -88, LINK = 70, DOCK = [Math.atan2(BX - HX, -HZ), Math.hypot(BX - HX, HZ)], WIDE = [(84 * Math.PI) / 180, 138];
export const GRIP = PAD + 234, CRADLE = PAD + 345, CTOP = GRIP + 135, TOWER = 1040, BOOM_Y = 1112, BOOM = 416, HOLD_Y = PAD + 244;
// the cradle: two jaws of two phalanges that close round the ship under its ledge
export const JAW = [14, -62], KNUCKLE = [54, -15];
export const HOSE_A = 24, HOSE_Y = PAD + 96, FROST = { ship: LOOK ? [PAD + 60, 330] : [PAD + 56, 256], boost: LOOK ? [PAD + 48, 390] : [PAD + 42, 306], tank: [24, 128] };
export const BELLS = [[0, 24], [-21, -12], [21, -12]];
// four stands squared to the block grid; the crane turns to each and its hook swivels back
// a side pallet stands turned by STAND_YAW: the hook turns it straight on the way to the hold
export const STANDS = [[-112, 240], [-240, 96], [240, 96], [112, 240]], STAND_YAW = [0, -90, 90, 0], DECK_Y = 6, UNIT = 19, PARK_Z = 200, INSIDE = -24;
export const STAND_A = STANDS.map(([x, z]) => (Math.atan2(x, z - GZ) * 180) / Math.PI), STAND_R = STANDS.map(([x, z]) => Math.hypot(x, z - GZ)), TROLLEY_Z = GZ + 400;
// The site grows by level. top: shift of the hold and nose, and of the booster collar, since one carriage holds both; tow: shift of the tower head; lift: how far above the pad the tower catches; frost: share of the shells in use
// the slim rockets stand almost as high as the crane, so the carriage has less rail left above them; tip is the height of the nose
const SLIM = [{ top: -70, lift: 140, ship: 92 / 330, tip: 470 }, { top: 30, lift: 174, ship: 170 / 330, tip: 600 }, { top: 90, lift: 240, ship: 230 / 330, boost: 250 / 390, tip: 725 }, { top: 230, lift: 350, ship: 1, boost: 1, tip: 900 }];
// the tower catches at the height it had for the fourth version; frost covers the tank and stops under the hold
const own = (i) => { const top = MINE.top[i]; return { top, tip: MINE.tip[i], lift: [70, 204, 325, 565][i] - top, ship: (170 + top) / 330, ...(i > 1 ? { boost: (165 + top) / 390 } : {}) }; };
export const LEVELS = [
  { id: 'start', name: 'Départ', top: -110, tow: -2 * BAY, lift: 180, boosters: false, bells: 1, stands: [0, 3], ship: 63 / 256, boost: 0, power: 0.5 },
  { id: 'stage2', name: 'Étape 2', top: 0, tow: -BAY, lift: 192, boosters: false, bells: 3, stands: [0, 3], ship: 126 / 256, boost: 0, power: 0.72 },
  { id: 'middle', name: 'Milieu', top: 0, tow: 0, lift: 320, boosters: true, bells: 3, stands: [0, 1, 2, 3], ship: 126 / 256, boost: 176 / 306, power: 1 },
  { id: 'end', name: 'Fin', top: 130, tow: 2 * BAY, lift: 432, boosters: true, bells: 3, stands: [0, 1, 2, 3], ship: 1, boost: 1, power: 1.35 },
].map((l, i) => ({ ...l, ...(LOOK ? SLIM[i] : {}), ...(MINE ? own(i) : {}), i }));
