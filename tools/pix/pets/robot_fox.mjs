// Ember, the robot fox kit (pet, walker), from concept c1-wardrobe F1, rebuilt through the model phases
// (docs/MODEL-PHASES.md, ledger robot_fox.phases.json). Two masses read from every view: a wide chibi head and a
// narrower, lower pear-shaped body (narrow chest, plump hips, short back), split by an inset neck. A flat
// vanilla-fox face with square ears (head below), front legs close together under the chest, hind legs as haunch and boot,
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
  note: 'A clockwork fox kit with bright eyes. It trots at your heels and wags when you come back.',
  earn: 'Smelt 1000 ingots.',
  fr: { title: 'Braise, le renard mécanique', note: 'Un renardeau mécanique aux yeux brillants. Il trotte dans tes pas et remue la queue quand tu reviens.', earn: 'Fondre 1000 lingots.', ability: 'Vision nocturne : tant que Braise est sorti, tu vois dans le noir comme un renard.' },
  ability: { id: 'night_vision', amplifier: 0, fits: 'A fox hunts at dusk: while Ember is out, its owner sees in the dark.' },
  gait: { anim: 'walk', speed: SPEED, feet: LEGS.map((l) => `shin_${l.id}`) },
  joints: {
    neck: { type: 'revolute', axis: 'z', min: -18, max: 18 },
    head: { type: 'revolute', axis: 'y', min: -20, max: 20 },
    eyes: { type: 'free', why: 'blink and squint: the eyes scale on y, like eyelids closing' },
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

// The head Brian picked on 2026-12-09 out of four variants (the big lens eyes were "really ugly"): the vanilla
// Minecraft fox read, cuter. A flat face with no dome, a boxy low snout, square ears, 1x2 eyes with a highlight.
// cream cheek patches painted on the lower corners of the face
// fur: one lit row on top, a flat mid-tone, one dark row at the bottom; no row-by-row dither (it read as planks)
const FUR = { k: 4.1, grad: 0.5, dither: false, noise: 0.05 };
const faceMat = mat('sig', {
  north(d) {
    if (d.name !== 'head_box#1') return;
    for (const x of [0, 1, d.w - 2, d.w - 1]) d.px(x, d.h - 1, 'ivory', 6);
  },
}, FUR);
// the inner ear painted into the ear's front face, inside a fur rim
const earMat = mat('sig', { north(d) { if (d.w >= 2) d.rect(1, d.h > 2 ? 1 : 0, d.w - 2, d.h - (d.h > 2 ? 1 : 0), 'ivory', 6); } }, FUR);
const noseMat = mat('ivory', { north(d) { d.hline((d.w >> 1) - 1, 0, 2, 'plum', 2); d.px((d.w >> 1) - 1, 0, 'plum', 4); } }, { k: 5.2, grad: 0.4 });
const eyeMat = mat('plum', { north(d) { d.fill(() => ['plum', 0]); d.px(0, 0, 'ivory', 7); } }, { noise: 0, rim: 'none' });

function head(b, { fur, cream }) {
  b.box('head_box#1', [-4, 10, -6], [4, 13, -0.5], faceMat);
  b.box('head_box#2', [-3.5, 9.5, -5.5], [3.5, 13.5, -1], faceMat);
  b.box('nape', [-3, 10, -0.5], [3, 12.5, 0.5], fur);
  b.box('crown', [-3, 13.5, -5], [3, 14.5, -1.5], fur);
  b.box('chin', [-2, 8.5, -5], [2, 9.5, -3], cream);
  b.box('muzzle', [-2, 9, -8], [2, 11, -6], noseMat);
  for (const [side, s] of [['left', 1], ['right', -1]]) {
    const X = (a, c) => (s > 0 ? [a, c] : [-c, -a]);
    const box = (n, x0, x1, y0, y1, z0, z1, m) => { const [a, c] = X(x0, x1); b.box(n, [a, y0, z0], [c, y1, z1], m); };
    box(`cheek_${side}#1`, 4, 5.5, 9.5, 11.5, -5, -2, cream);
    box(`cheek_${side}#2`, 3, 5, 8.5, 9.5, -4.5, -2.5, cream);
  }
  b.group('eyes', [0, 11.5, -6], () => {
    b.box('eye_left', [1.5, 11, -6.01], [2.5, 13, -5.01], eyeMat);
    b.box('eye_right', [-2.5, 11, -6.01], [-1.5, 13, -5.01], eyeMat);
  });
  // square ears splayed 5°, the inner ear painted in
  for (const [side, s] of [['left', 1], ['right', -1]]) {
    const X = (a, c) => (s > 0 ? [a, c] : [-c, -a]);
    b.group(`ear_${side}`, [3 * s, 13.5, -3.5], () => {
      const box = (n, x0, x1, y0, y1, z0, z1, m) => { const [a, c] = X(x0, x1); b.box(`ear_${side}_${n}`, [a, y0, z0], [c, y1, z1], m); };
      box('fin#1', 1, 4, 13.5, 15.5, -4, -2, earMat);
      box('fin#2', 1.5, 3.5, 15.5, 16.5, -3.5, -2.5, fur);
    }, [0, 0, -5 * s]);
  }
}

export function build(b) {
  // the saturated orange sits at tone 5 of sig (6 and up read peach), so the base stays near 4
  const fur = mat('sig', {}, FUR);
  // a brass knee band at the bottom of each thigh, the clockwork part of the fox
  const leg = mat('sig', { side(d) { d.hline(0, d.h - 1, d.w, 'brass', 4); d.px(0, d.h - 1, 'brass', 6); } }, FUR);
  const cream = mat('ivory', {}, { k: 5.4, grad: 0.4, dither: false });
  // the collar: a brass ramp (lit top row, dark bottom row) with a teal enamel stud at the front
  const brass = mat('brass', {
    side(d) { d.fill((x, y) => ['brass', y === 0 ? 6 : y === d.h - 1 ? 2 : 4]); if (d.face === 'north') { d.px(d.w >> 1, 0, 'enamel', 6); d.px(d.w >> 1, d.h - 1, 'enamel', 4); } },
  }, { k: 4.6, noise: 0 });
  // the clockwork shows through: a gunmetal panel seam with brass rivets on the flanks, a keyhole on the rump
  const body = mat('sig', {
    side(d) {
      if ((d.face === 'east' || d.face === 'west') && d.name === 'torso#2') { const x = d.w >> 1; d.vline(x, 0, d.h, 'gun', 2); d.px(x, 0, 'brass', 6); d.px(x, d.h - 1, 'brass', 5); }
      if (d.face === 'south' && d.name === 'torso#3') { const x = d.w >> 1; d.px(x, 0, 'brass', 6); d.vline(x, 1, d.h - 2, 'gun', 1); }
    },
  }, FUR);
  const boot = mat('gun', {}, { k: 3.4 });

  const legs = [];
  b.group('pet_root', [0, 0, 0], () => {
    b.group('body', [0, H, 0], () => {
      // a short pear from the side: an upright chest, a back sloping to a rounded rump, haunches over the hind feet
      b.box('torso#1', [-2.5, 4, -2.5], [2.5, 8, 0.5], fur);
      b.box('torso#2', [-3, 3, -1], [3, 7, 3], body);
      b.box('torso#3', [-2.5, 2.5, 2.5], [2.5, 6, 4], body);
      b.box('haunch_left', [2.5, 2.5, 0], [3.51, 5.5, 3.5], fur);
      b.box('haunch_right', [-3.51, 2.5, 0], [-2.5, 5.5, 3.5], fur);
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
      b.group('neck', [0, 9, -1.5], () => b.group('head', [0, 9.5, -1.5], () => head(b, { fur, cream })));
      for (const l of LEGS) {
        const knee = 'back', rest = standAngles(H, L1, L2, knee);
        b.group(`thigh_${l.id}`, [l.x, H, l.z], () => {
          b.box(`thigh_${l.id}_box`, [l.x - 1, H - L1, l.z - 1], [l.x + 1, H + 1, l.z + 1], leg);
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
