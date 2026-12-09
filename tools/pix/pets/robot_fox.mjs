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
const H = 2.8, L1 = 1.5, L2 = 1.5; // hip height, thigh, shin (px)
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
    ...Object.fromEntries(LEGS.flatMap((l) => [[`thigh_${l.id}`, { type: 'revolute', axis: 'x', min: -60, max: 60 }], [`shin_${l.id}`, { type: 'revolute', axis: 'x', min: -80, max: 80 }]])),
  },
  // physics (the machine lint's overlap and sweep, run by tools/pix/phase.mjs): joints seat one part in the other
  lint: {
    allow: [
      { a: 'thigh_*_box', b: 'torso#*', check: 'overlap', why: 'hip joint: the thigh root turns inside the body like a ball joint' },
    ],
  },
};

// Head variants on the same body, for Brian to pick one (2026-12-09: the big bulging lens eyes were "really ugly").
// FOX_HEAD=A|B|C|D picks one at build time; the others go once he has chosen.
export const HEAD_VARIANTS = {
  A: 'Renard, tête A : yeux perles et museau marqué',
  B: 'Renard, tête B : tout rond, style animé',
  C: 'Renard, tête C : visière robot à LED',
  D: 'Renard, tête D : face plate façon renard Minecraft',
};
const HEAD = process.env.FOX_HEAD || 'B';
if (!HEAD_VARIANTS[HEAD]) throw new Error(`FOX_HEAD must be one of ${Object.keys(HEAD_VARIANTS).join(', ')}`);

// cream cheek patches and a darker brow on the face, painted on the front of the head
const faceMat = (o = {}) => mat('sig', {
  north(d) {
    if (!d.name.startsWith('head_box#1')) return;
    const r = d.h - 1;
    for (const x of [0, 1, d.w - 2, d.w - 1]) d.px(x, r, 'ivory', 6);
    if (o.mask) for (const x of [0, d.w - 1]) d.px(x, r - 1, 'ivory', 6);
    if (o.brow) for (let x = 1; x < d.w - 1; x++) d.shift(x, 0, -1);
  },
}, { k: 4.6 });
const earMat = mat('sig', { north(d) { if (d.w >= 2) d.rect(1, d.h > 2 ? 1 : 0, d.w - 2, d.h - (d.h > 2 ? 1 : 0), 'ivory', 6); } }, { k: 4.6 });
const noseMat = (ramp, k, w = 2) => mat(ramp, { north(d) { d.hline((d.w - w) >> 1, 0, w, 'plum', 0); } }, { k });

function ears(b, m, shape) {
  for (const [side, s] of [['left', 1], ['right', -1]]) {
    const X = (a, c) => (s > 0 ? [a, c] : [-c, -a]);
    b.group(`ear_${side}`, [3 * s, 13.5, -3.5], () => {
      const box = (n, x0, x1, y0, y1, z0, z1, mm) => { const [a, c] = X(x0, x1); b.box(`ear_${side}_${n}`, [a, y0, z0], [c, y1, z1], mm); };
      if (shape === 'square') {
        box('fin#1', 1, 4, 13.5, 15.5, -4, -2, m.ear);
        box('fin#2', 1.5, 3.5, 15.5, 16.5, -3.5, -2.5, m.fur);
      } else {
        box('fin#1', 1, 4, 13.5, 15.5, -4, -2, m.ear);
        box('fin#2', 1.5, 3.5, 15.5, 17.5, -3.5, -2.5, m.ear);
        box('fin#3', 2, 3, 17.5, 18.5, -3.5, -2.5, shape === 'robot' ? m.brass : m.fur);
      }
    }, [0, 0, (shape === 'square' ? -5 : -10) * s]);
  }
}

function skull(b, fur, o = {}) {
  b.box('head_box#1', [-4, 10, -6], [4, 13, -0.5], fur);
  b.box('head_box#2', [-3.5, 9.5, -5.5], [3.5, 13.5, -1], fur);
  if (o.dome !== false) b.box('crown', [-2.5, 13.5, -4.5], [2.5, 14.5, -1.5], fur);
  b.box('nape', [-3, 10, -0.5], [3, 12.5, 0.5], fur);
}

function cheeks(b, cream, w = 1) {
  for (const [side, s] of [['left', 1], ['right', -1]]) {
    const X = (a, c) => (s > 0 ? [a, c] : [-c, -a]);
    const box = (n, x0, x1, y0, y1, z0, z1) => { const [a, c] = X(x0, x1); b.box(n, [a, y0, z0], [c, y1, z1], cream); };
    box(`cheek_${side}#1`, 4, 4 + w, 9.5, 11.5, -5, -2);
    box(`cheek_${side}#2`, 3, 3.5 + w, 8.5, 9.5, -4.5, -2.5);
  }
}

const HEADS = {
  // A: small bead eyes and a long, strong muzzle with a dark nose tip
  A(b, m) {
    skull(b, faceMat({ brow: true }));
    cheeks(b, m.cream);
    b.box('chin', [-2, 8.5, -5], [2, 9.5, -3], m.cream);
    b.box('muzzle', [-1.5, 9, -8], [1.5, 11, -6], noseMat('ivory', 5.2, 1));
    b.box('bridge', [-1, 11, -7], [1, 12, -6], m.fur);
    b.group('eyes', [0, 11.5, -6], () => {
      const bead = mat('plum', { north(d) { d.fill(() => ['plum', 0]); d.px(0, 0, 'ivory', 7); } }, { noise: 0, rim: 'none' });
      b.box('eye_left', [1.5, 11.5, -6.01], [2.5, 13, -5.01], bead);
      b.box('eye_right', [-2.5, 11.5, -6.01], [-1.5, 13, -5.01], bead);
    });
    ears(b, m, 'fin');
  },
  // B: rounder, softer head (wider cheeks, fuller dome), medium 2x2 eyes with a highlight, a short button snout
  B(b, m) {
    skull(b, faceMat({ mask: true }));
    b.box('crown_top', [-1.5, 14.5, -3.5], [1.5, 15.5, -2.5], m.fur);
    cheeks(b, m.cream, 1.5);
    b.box('chin', [-2.5, 8.5, -5], [2.5, 9.5, -3], m.cream);
    b.box('muzzle', [-1, 9.5, -7], [1, 11, -6], noseMat('ivory', 5.2));
    const eye = () => mat('plum', { north(d) { d.fill((x, y) => ['plum', y === d.h - 1 ? 1 : 0]); d.px(0, 0, 'ivory', 7); } }, { noise: 0, rim: 'none' });
    b.group('eyes', [0, 11.5, -6], () => {
      b.box('eye_left', [1, 10.5, -6.01], [3, 12.5, -5.01], eye());
      b.box('eye_right', [-3, 10.5, -6.01], [-1, 12.5, -5.01], eye());
    });
    ears(b, m, 'fin');
  },
  // C: a gunmetal visor across the face with two teal LED slits, a brass muzzle, brass ear tips
  C(b, m) {
    skull(b, faceMat());
    cheeks(b, m.cream);
    b.box('chin', [-2, 8.5, -5], [2, 9.5, -3], m.cream);
    b.box('visor', [-3.5, 11.5, -6.5], [3.5, 12.5, -5.5], mat('gun', {}, { k: 2.6 }));
    b.box('muzzle', [-1.5, 9, -7.5], [1.5, 10.5, -6], noseMat('ivory', 5.2));
    const led = mat('lamp', { north(d) { d.fill(() => ['lamp', 2]); d.px(0, 0, 'lamp', 3); } }, { noise: 0, rim: 'none' });
    b.group('eyes', [0, 11.5, -6.5], () => {
      b.box('eye_left', [1, 11.5, -6.51], [3, 12.5, -5.51], led);
      b.box('eye_right', [-3, 11.5, -6.51], [-1, 12.5, -5.51], led);
    });
    ears(b, m, 'robot');
  },
  // D: the vanilla Minecraft fox read, cuter: flat face, no dome, a boxy low snout, square ears, 1x2 eyes
  D(b, m) {
    skull(b, faceMat(), { dome: false });
    b.box('crown', [-3, 13.5, -5], [3, 14.5, -1.5], m.fur);
    cheeks(b, m.cream, 1.5);
    b.box('chin', [-2, 8.5, -5], [2, 9.5, -3], m.cream);
    b.box('muzzle', [-2, 9, -8], [2, 11, -6], noseMat('ivory', 5.2));
    const eye = () => mat('plum', { north(d) { d.fill(() => ['plum', 0]); d.px(0, 0, 'ivory', 7); } }, { noise: 0, rim: 'none' });
    b.group('eyes', [0, 11.5, -6], () => {
      b.box('eye_left', [1.5, 11, -6.01], [2.5, 13, -5.01], eye());
      b.box('eye_right', [-2.5, 11, -6.01], [-1.5, 13, -5.01], eye());
    });
    ears(b, m, 'square');
  },
};

export function build(b) {
  const fur = mat('sig', {}, { k: 4.6 });
  const cream = mat('ivory', {}, { k: 5.2 });
  const brass = mat('brass', {}, { k: 4.6 });
  const boot = mat('gun', {}, { k: 3.4 });

  const legs = [];
  b.group('pet_root', [0, 0, 0], () => {
    b.group('body', [0, H, 0], () => {
      // a short pear from the side: an upright chest, a back sloping to a rounded rump, haunches over the hind feet
      b.box('torso#1', [-2.5, 4, -2.5], [2.5, 8, 0.5], fur);
      b.box('torso#2', [-3, 3, -1], [3, 7, 3], fur);
      b.box('torso#3', [-2.5, 2.5, 2.5], [2.5, 6, 4], fur);
      b.box('haunch_left', [2.5, 2.5, 0], [3.5, 5.5, 3.5], fur);
      b.box('haunch_right', [-3.5, 2.5, 0], [-2.5, 5.5, 3.5], fur);
      b.box('bib', [-1.5, 4.5, -3.5], [1.5, 7.5, -2.5], cream);
      b.box('collar', [-2.5, 8, -3], [2.5, 9.5, 0], brass);
      // the brush: a 2 px root, a plump middle, then shrinking up and forward to a cream tip at head height
      b.group('tail', [0, 7, 3.5], () => {
        b.box('tail#1', [-1.5, 6, 3.5], [1.5, 8.5, 5], fur);
        b.box('tail#2', [-1, 6.5, 4.5], [2.5, 10, 7.5], fur);
        b.box('tail#3', [0, 8.5, 5.5], [4.5, 12, 9], fur);
        b.box('tail#5', [0.5, 8, 6], [4, 12.5, 8.5], fur);
        b.box('tail#4', [1, 12, 4.5], [4.5, 14, 8], fur);
        b.box('tail_tip', [1.5, 13.5, 4], [4, 16, 6.5], cream);
      });
      b.group('neck', [0, 9, -1.5], () => b.group('head', [0, 9.5, -1.5], () => HEADS[HEAD](b, { fur, cream, brass, ear: earMat })));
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
