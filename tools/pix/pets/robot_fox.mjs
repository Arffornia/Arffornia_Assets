// Ember, the robot fox kit (pet, walker), from concept c1-wardrobe F1, rebuilt through the model phases
// (docs/MODEL-PHASES.md, ledger robot_fox.phases.json). Shapes: a body stepped into an octagon from the side and the
// back, haunch pads, a wide shallow head with cream cheek ruffs and a short snout, ears as layered fins (an orange
// back fin, a cream inner fin, a brass edge), and a brush tail that sweeps back, rises beside the rump and hooks
// inwards to a cream tip. Legs are solved by IK (gait.mjs) so planted feet do not slide. Fit sheet: robot_fox.fit.md.
import { mat } from '../../wardrobe/paint.mjs';
import { gaitTracks, standAngles, waveTrack } from '../../wardrobe/gait.mjs';

// A high hip keeps the legs nearly straight; the short stride (0.3 s cycle) is what lets the stance leg reach.
const H = 4.25, L1 = 2, L2 = 2.5; // hip height, thigh, shin (px)
const SPEED = 16, CYCLE = 0.3;
const LEGS = [
  { id: 'fl', x: 2.5, z: -1, phase: 0 }, { id: 'br', x: -2.5, z: 2, phase: 0 },
  { id: 'fr', x: -2.5, z: -1, phase: 0.5 }, { id: 'bl', x: 2.5, z: 2, phase: 0.5 },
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
      { a: 'ear_*_fin#1', b: 'crown', check: 'overlap', why: 'ear hinge: the fin root turns inside the crown, around a pivot shared by both' },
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
      // the body: three crossed boxes, an octagon from the side and from the back, short; an upright chest under the
      // head, forward of the front legs, gives the alert sitting-up stance of the concept
      b.box('torso#1', [-3.5, 4.5, -1], [3.5, 8.5, 3], fur);
      b.box('torso#2', [-3, 5, -1.5], [3, 8, 3.5], fur);
      b.box('torso#3', [-2.5, 4, -0.5], [2.5, 10, 2.5], fur);
      b.box('chest', [-2.5, 5, -3.5], [2.5, 9, -0.5], cream);
      b.box('haunch_left', [3.5, 4.5, 0.5], [4.5, 7.5, 3.5], fur);
      b.box('haunch_right', [-4.5, 4.5, 0.5], [-3.5, 7.5, 3.5], fur);
      b.box('collar', [-3, 8.5, -2.5], [3, 9.5, -0.5], brass);
      b.box('shoulder_left', [3.5, 6, -1.5], [4.5, 8, 0.5], brass);
      b.box('shoulder_right', [-4.5, 6, -1.5], [-3.5, 8, 0.5], brass);
      // the brush, offset 2 px to one side so the head shows from the back, kept under the ears: a 3 px root, a 4 px
      // base leaning back, a 6 px middle, a 4 x 3 cream tip stepped out and back (pet envelope z 11: rules.json)
      b.group('tail', [0, 6.5, 3.5], () => {
        b.box('tail#1', [-1.5, 5, 3], [1.5, 8, 5], fur);
        b.box('tail#2', [-0.5, 5, 4.5], [3.5, 9, 7.5], fur);
        b.box('tail#3', [0.5, 7, 6], [6.5, 11, 9], fur);
        b.box('tail#4', [1, 6.5, 6.5], [6, 11.5, 8.5], fur);
        b.box('tail_tip', [2.5, 10.5, 7], [6.5, 13.5, 10], cream);
      });
      b.group('neck', [0, 9, -1.5], () => {
        b.group('head', [0, 10, -3.5], () => {
          // a wide head, 9 x 6 x 5, a narrower crown, a nape cap, a brow ridge over the lenses, a snout 2.5 px out
          b.box('head_box', [-4.5, 9, -6], [4.5, 15, -1], fur);
          b.box('crown', [-3.5, 15, -5.5], [3.5, 16, -1.5], fur);
          b.box('nape', [-3.5, 10, -1], [3.5, 14, 0], fur);
          b.box('brow', [-4.5, 13.5, -7], [4.5, 14.5, -6], fur);
          b.box('chin', [-3, 8, -5.5], [3, 9, -3.5], cream);
          b.box('muzzle', [-1.5, 9, -8.5], [1.5, 11, -6], cream);
          // cheek ruffs hug the jaw: a 2 px flare low on each side, one step in above it
          b.box('cheek_left#1', [4.5, 8, -5.5], [6.5, 10, -3.5], cream);
          b.box('cheek_left#2', [4.5, 10, -5], [5.5, 11, -4], cream);
          b.box('cheek_right#1', [-6.5, 8, -5.5], [-4.5, 10, -3.5], cream);
          b.box('cheek_right#2', [-5.5, 10, -5], [-4.5, 11, -4], cream);
          b.group('eyes', [0, 12, -6], () => {
            b.box('lens_left', [1, 10.5, -6.01], [4, 13.5, -5.01], lens);
            b.box('lens_right', [-4, 10.5, -6.01], [-1, 13.5, -5.01], lens);
          });
          // ears: solid fins in three tiers, narrower and thinner at each step (4, 3, 2 px wide; 3, 2, 1 px deep), tilted out a little; the cream inside is
          // painted on the front; a brass hinge plate behind the root
          for (const [side, s] of [['left', 1], ['right', -1]]) {
            const X = (a, c) => (s > 0 ? [a, c] : [-c, -a]);
            b.group(`ear_${side}`, [3 * s, 15, -4], () => {
              const box = (n, x0, x1, y0, y1, z0, z1, m) => { const [a, c] = X(x0, x1); b.box(`ear_${side}_${n}`, [a, y0, z0], [c, y1, z1], m); };
              box('fin#1', 1, 5, 14.5, 16.5, -5.5, -2.5, fur);
              box('fin#2', 1.5, 4.5, 16.5, 18.5, -5, -3, fur);
              box('fin#3', 2, 4, 18.5, 19.5, -4.5, -3.5, fur);
              box('hinge', 1.5, 4.5, 14.5, 16, -2.5, -1.5, brass);
            }, [0, 0, -6 * s]);
          }
        });
      });
      for (const l of LEGS) {
        const knee = 'back', rest = standAngles(H, L1, L2, knee);
        b.group(`thigh_${l.id}`, [l.x, H, l.z], () => {
          b.box(`thigh_${l.id}_box`, [l.x - 1.5, H - L1, l.z - 1], [l.x + 1.5, H + 1, l.z + 1], fur);
          b.group(`shin_${l.id}`, [l.x, H - L1, l.z], () => {
            b.box(`shin_${l.id}_box`, [l.x - 2, H - L1 - L2 + 1, l.z - 1], [l.x + 2, H - L1, l.z + 1], boot);
            b.box(`foot_${l.id}`, [l.x - 2, H - L1 - L2, l.z - 1.5], [l.x + 2, H - L1 - L2 + 1, l.z + 0.5], boot);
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
