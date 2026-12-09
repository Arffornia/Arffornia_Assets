// Ember, the robot fox kit (pet, walker), from concept c1-wardrobe F1, rebuilt through the model phases
// (docs/MODEL-PHASES.md, ledger robot_fox.phases.json). Two masses read from every view: a wide chibi head and a
// narrower, lower pear-shaped body (narrow chest, plump hips, short back), split by an inset neck. A wedge snout,
// ears as splayed fins with an inner step, front legs close together under the chest, hind legs as haunch and boot,
// and a brush tail in three masses (growing, then shrinking) curling up to one side to a separate tip cube.
// Legs are solved by IK (gait.mjs) so planted feet do not slide. Fit sheet: robot_fox.fit.md.
import { mat } from '../../wardrobe/paint.mjs';
import { gaitTracks, standAngles, waveTrack } from '../../wardrobe/gait.mjs';

// Chibi legs: short (1.5 + 1.5 px) and nearly straight under a high hip; the short stride (0.2 s cycle) is what
// lets the stance leg reach.
const H = 2.75, L1 = 1.5, L2 = 1.5; // hip height, thigh, shin (px)
const SPEED = 16, CYCLE = 0.2;
const LEGS = [
  { id: 'fl', x: 1.5, z: -1.5, phase: 0 }, { id: 'br', x: -2.5, z: 1.5, phase: 0 },
  { id: 'fr', x: -1.5, z: -1.5, phase: 0.5 }, { id: 'bl', x: 2.5, z: 1.5, phase: 0.5 },
];

export const meta = {
  kind: 'pet', title: 'Ember, the robot fox', atlasMin: 64, concept: 'c1-wardrobe/F1', replaces: 'capsule_pup',
  note: 'A clockwork fox kit with big teal lens eyes. It trots at your heels and wags when you come back.',
  earn: 'Smelt 1000 ingots.',
  fr: { title: 'Braise, le renard mécanique', note: 'Un renardeau mécanique aux grands yeux-lentilles turquoise. Il trotte dans tes pas et remue la queue quand tu reviens.', earn: 'Fondre 1000 lingots.', ability: 'Vision nocturne : tant que Braise est sorti, tu vois dans le noir comme un renard.' },
  ability: { id: 'night_vision', amplifier: 0, fits: 'A fox hunts at dusk and Ember\'s lens eyes gather light: its owner sees in the dark.' },
  gait: { anim: 'walk', speed: SPEED, feet: LEGS.map((l) => `shin_${l.id}`) },
  joints: {
    neck: { type: 'revolute', axis: 'z', min: -18, max: 18 },
    head: { type: 'revolute', axis: 'y', min: -20, max: 20 },
    eyes: { type: 'free', why: 'blink and squint: the lenses scale on y, like eyelids closing' },
    ear_left: { type: 'revolute', axis: 'z', min: -30, max: 30 },
    ear_right: { type: 'revolute', axis: 'z', min: -30, max: 30 },
    tail: { type: 'revolute', axis: 'z', min: -35, max: 35 },
    ...Object.fromEntries(LEGS.flatMap((l) => [[`thigh_${l.id}`, { type: 'revolute', axis: 'x', min: -60, max: 60 }], [`shin_${l.id}`, { type: 'revolute', axis: 'x', min: -70, max: 70 }]])),
  },
  // physics (the machine lint's overlap and sweep, run by tools/pix/phase.mjs): joints seat one part in the other
  lint: {
    allow: [
      { a: 'thigh_*_box', b: 'torso#*', check: 'overlap', why: 'hip joint: the thigh root turns inside the body like a ball joint' },
      { a: 'ear_*', b: 'crown', check: 'overlap', why: 'ear hinge: the fin root turns inside the crown, around a pivot shared by both' },
    ],
  },
};

export function build(b) {
  const fur = mat('sig', {}, { k: 4.6 });
  const cream = mat('ivory', {}, { k: 5.2 });
  const brass = mat('brass', {}, { k: 4.6 });
  const boot = mat('gun', {}, { k: 3.4 });
  const lens = mat('enamel', {}, { k: 4.4 });

  const legs = [];
  b.group('pet_root', [0, 0, 0], () => {
    b.group('body', [0, H, 0], () => {
      // a short pear: a narrow, high chest (5 wide), plump hips (7 wide), a rounded rump, haunches 1 px proud
      b.box('torso#1', [-3.5, 3, -0.5], [3.5, 7, 2.5], fur);
      b.box('torso#2', [-2.5, 3.5, -2.5], [2.5, 7.5, 0], fur);
      b.box('torso#3', [-3, 2.5, 0.5], [3, 6.5, 3], fur);
      b.box('haunch_left', [3, 2.5, 0], [4.5, 6.5, 3], fur);
      b.box('haunch_right', [-4.5, 2.5, 0], [-3, 6.5, 3], fur);
      b.box('bib', [-1.5, 4, -3.5], [1.5, 7, -2.5], cream);
      // the neck: 4 px wide and 2 px tall, inset under the head and above the chest, a notch from every view
      b.box('collar', [-2, 7.5, -3], [2, 9.5, -1], brass);
      // the brush in three masses, growing then shrinking, back and to one side, then up and forward to a separate
      // tip cube (pet envelope z 11: rules.json)
      b.group('tail', [0, 5, 2.5], () => {
        b.box('tail#1', [-1.5, 4, 2.5], [1.5, 7, 4.5], fur);
        b.box('tail#2', [-1, 3.5, 4], [3, 8, 7], fur);
        b.box('tail#3', [-0.5, 5, 6], [6.5, 11, 10.5], fur);
        b.box('tail#4', [1.5, 10.5, 4.5], [5.5, 13.5, 8.5], fur);
        b.box('tail_tip', [2, 13, 3], [5, 15.5, 6], cream);
      });
      b.group('neck', [0, 8.5, -2], () => {
        b.group('head', [0, 10.5, -3.5], () => {
          // the head, clearly wider than the body and about half the height: 10 x 6 x 4, a crown, a nape, a brow
          b.box('head_box', [-5, 9.5, -6], [5, 15.5, -2], fur);
          b.box('crown', [-4, 15.5, -5.5], [4, 16.5, -2.5], fur);
          b.box('nape', [-3.5, 10.5, -2], [3.5, 14.5, -1], fur);
          b.box('brow', [-5, 14, -7], [5, 15, -6], fur);
          b.box('chin', [-2, 8.5, -5.5], [2, 9.5, -3.5], cream);
          // a wedge snout: a 3 x 2 muzzle and a 2 x 1 nose further out
          b.box('muzzle', [-1.5, 10, -7.5], [1.5, 12, -6], cream);
          b.box('nose', [-1, 11, -8.5], [1, 12, -7.5], cream);
          // cheek ruffs flush with the jaw, one step in above
          b.box('cheek_left#1', [5, 9.5, -5.5], [7, 11.5, -3.5], cream);
          b.box('cheek_left#2', [5, 11.5, -5], [6, 12.5, -4], cream);
          b.box('cheek_right#1', [-7, 9.5, -5.5], [-5, 11.5, -3.5], cream);
          b.box('cheek_right#2', [-6, 11.5, -5], [-5, 12.5, -4], cream);
          b.group('eyes', [0, 12.5, -6], () => {
            b.box('lens_left', [1, 11, -6.01], [4, 14, -5.01], lens);
            b.box('lens_right', [-4, 11, -6.01], [-1, 14, -5.01], lens);
          });
          // ears: a tapered outer fin (4, 2, 1 px wide) and an inner fin 1 px in front of it, splayed out 10°
          for (const [side, s] of [['left', 1], ['right', -1]]) {
            const X = (a, c) => (s > 0 ? [a, c] : [-c, -a]);
            b.group(`ear_${side}`, [3.5 * s, 15.5, -4], () => {
              const box = (n, x0, x1, y0, y1, z0, z1, m) => { const [a, c] = X(x0, x1); b.box(`ear_${side}_${n}`, [a, y0, z0], [c, y1, z1], m); };
              box('fin#1', 1.5, 5.5, 15.5, 17.5, -5, -3, fur);
              box('fin#2', 2.5, 4.5, 17.5, 18.5, -4.5, -3.5, fur);
              box('fin#3', 3, 4, 18.5, 19.5, -4.5, -3.5, fur);
              box('inner', 2.5, 4.5, 16, 17.5, -6, -5, cream);
            }, [0, 0, -10 * s]);
          }
        });
      });
      for (const l of LEGS) {
        const knee = 'back', rest = standAngles(H, L1, L2, knee);
        b.group(`thigh_${l.id}`, [l.x, H, l.z], () => {
          b.box(`thigh_${l.id}_box`, [l.x - 1, H - L1, l.z - 1], [l.x + 1, H + 1, l.z + 1], fur);
          // a boot: the shin and the paw in one block, the paw reaching forward
          b.group(`shin_${l.id}`, [l.x, H - L1, l.z], () => {
            b.box(`foot_${l.id}`, [l.x - 1.25, H - L1 - L2, l.z - 1.5], [l.x + 1.25, H - L1, l.z + 0.5], boot);
          }, [rest.shin, 0, 0]);
        }, [rest.thigh, 0, 0]);
        legs.push({ thigh: `thigh_${l.id}`, shin: `shin_${l.id}`, H, L1, L2, phase: l.phase, knee });
      }
    });
  });

  const blink = (at, len) => ({ scale: [[0, [1, 1, 1]], [at, [1, 1, 1]], [at + 0.06, [1, 0.15, 1]], [at + 0.14, [1, 0.15, 1]], [at + 0.2, [1, 1, 1]], [len, [1, 1, 1]]] });
  b.anim('idle', 4, {
    head: { rotation: [[0, [0, 0, 0]], [0.6, [0, 0, 0]], [1.1, [0, 12, 0]], [1.9, [0, 12, 0]], [2.4, [0, -12, 0]], [3.2, [0, -12, 0]], [3.7, [0, 0, 0]], [4, [0, 0, 0]]] },
    eyes: blink(2.0, 4),
    ear_left: { rotation: [[0, [0, 0, 0]], [1.2, [0, 0, 0]], [1.28, [0, 0, -20]], [1.36, [0, 0, 6]], [1.46, [0, 0, -8]], [1.6, [0, 0, 0]], [4, [0, 0, 0]]] },
    ear_right: waveTrack('z', 3, 4),
    tail: waveTrack('z', 6, 2, { length: 4 }),
    neck: waveTrack('z', 3, 4, { phase: 0.25 }),
  });
  b.anim('walk', CYCLE, {
    ...gaitTracks(legs, { speed: SPEED, cycle: CYCLE, duty: 0.6, lift: 1 }),
    tail: waveTrack('z', 10, CYCLE, { phase: 0.25 }),
    ear_left: waveTrack('z', 6, CYCLE), ear_right: waveTrack('z', 6, CYCLE, { phase: 0.5 }),
    neck: waveTrack('z', 3, CYCLE),
  });
  b.anim('happy', 2, {
    neck: { rotation: [[0, [0, 0, 0]], [0.25, [0, 0, 8]], [1.6, [0, 0, 8]], [1.9, [0, 0, 0]], [2, [0, 0, 0]]] },
    eyes: { scale: [[0, [1, 1, 1]], [0.2, [1, 0.5, 1]], [1.7, [1, 0.5, 1]], [1.9, [1, 1, 1]], [2, [1, 1, 1]]] },
    ear_left: waveTrack('z', 3, 0.5, { length: 2 }), ear_right: waveTrack('z', 3, 0.5, { phase: 0.5, length: 2 }),
    tail: waveTrack('z', 14, 0.4, { length: 2 }),
  });
}
