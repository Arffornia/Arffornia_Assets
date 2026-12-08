// Ember, the robot fox kit (pet, walker), from concept c1-wardrobe F1: a chibi fox whose head is as big as its body,
// large teal eyes with a white highlight and a dark lid line, a cream snout with the nose on its tip, cream cheek
// ruffs, stepped ears with cream insides and brass caps, a cream chest bib, a tail that swells and tapers to a cream
// tip, gunmetal boots with brass cuffs, brass shoulder plates and a brass collar. The face is a hand-drawn pixel grid.
// Every material uses two or three tones placed by form: lit top rows, darker edges and bottom rows. Legs are solved
// by IK (gait.mjs) so planted feet do not slide. Personality: it looks around, blinks, flicks an ear and sways its
// tail; `happy` tilts its head with squinted eyes and wags hard. Ability: night vision. Fit sheet: robot_fox.fit.md.
import { mat } from '../../wardrobe/paint.mjs';
import { gaitTracks, standAngles, waveTrack } from '../../wardrobe/gait.mjs';

const H = 4, L1 = 2, L2 = 2.5; // hip height, thigh, shin (px)
const SPEED = 16, CYCLE = 0.4;
const LEGS = [
  { id: 'fl', x: 2.5, z: -0.5, phase: 0 }, { id: 'br', x: -2.5, z: 3.5, phase: 0 },
  { id: 'fr', x: -2.5, z: -0.5, phase: 0.5 }, { id: 'bl', x: 2.5, z: 3.5, phase: 0.5 },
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
};

// one letter per texel, '_' cuts the texel out, '.' keeps what is under it
const PAL = {
  L: ['sig', 6], O: ['sig', 5], o: ['sig', 4], d: ['sig', 3], R: ['sig', 2], K: ['sig', 1], N: ['sig', 0],
  W: ['ivory', 7], C: ['ivory', 6], c: ['ivory', 5], s: ['ivory', 4],
  E: ['enamel', 6], T: ['enamel', 5], t: ['enamel', 3], P: ['enamel', 1],
  B: ['brass', 6], b: ['brass', 5], r: ['brass', 3],
  G: ['gun', 5], g: ['gun', 3], k: ['gun', 1],
};
const grid = (rows) => (d) => {
  for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) {
    const ch = rows[Math.min(y, rows.length - 1)][Math.min(x, rows[0].length - 1)];
    if (ch === '_') d.cut(x, y); else if (ch !== '.') d.px(x, y, ...PAL[ch]);
  }
};
const flat = { noise: 0, rim: 'none' };

// The face, 8 x 6, seen from the front, under a brow ridge that carries the dark lids. Under each lens a dark
// closed-lid line shows when the eyes blink; a darker blaze runs down the middle to the snout; the cream mask rises
// at the outer corners to meet the cheek ruffs.
const FACE = [
  'OOOooOOO',
  'OOOooOOO',
  'OOOooOOO',
  'KKKooKKK',
  'COOooOOC',
  'CCCooCCC',
];
// a lens, 3 x 4: highlight top left on both eyes (one light), a tall dark pupil, a bright lower rim
const LENS = ['WTT', 'TPT', 'TPT', 'EEE'];

// Fur in two clean tones placed by form: a lit top row, darker side edges and bottom row so each face reads rounded,
// and the lower rows of a tall face one tone down (the side in shade). No strokes or specks.
const fur = (ramp, k) => (d) => {
  d.fill((x, y) => {
    if (d.h >= 3 && y === 0) return [ramp, k + 1];
    if (d.h >= 2 && y === d.h - 1) return [ramp, k - 1];
    if (d.w >= 4 && (x === 0 || x === d.w - 1)) return [ramp, k - 1];
    return [ramp, d.side && d.h >= 6 && y >= d.h - 3 ? k - 1 : k];
  });
};
const furTop = (ramp, k) => (d) => { if (d.face === 'up') fur(ramp, k)(d); else d.fill((x, y) => [ramp, x === 0 || x === d.w - 1 || y === 0 || y === d.h - 1 ? k - 3 : k - 2]); };
const formTop = (ramp, k) => (d) => d.fill((x, y) => { const rim = d.w >= 2 && d.h >= 2 && (x === 0 || x === d.w - 1 || y === d.h - 1); return [ramp, d.face === 'up' ? (rim ? k : k + 1) : rim ? k - 3 : k - 2]; });

export function build(b) {
  // the skull: lit top row, darker towards the back and the jaw, a darker fur stroke behind each eye on the sides
  const head = mat('sig', {
    north: grid(FACE),
    side(d) {
      if (d.face === 'north') return;
      fur('sig', 5)(d);
      if (d.face === 'south') { d.fill((x, y) => (y === d.h - 1 ? ['sig', 3] : null)); return; }
      const fx = (x) => (d.face === 'east' ? d.w - 1 - x : x);
      // a drawn fur stroke: a short dark chevron sweeping back from the eye corner
      d.fill((x, y) => { const f = fx(x); return (y === 2 && f === 1) || (y === 3 && f === 2) || (y === 2 && f === 3) ? ['sig', 3] : null; });
    },
    top(d) {
      if (d.face === 'up') { fur('sig', 5)(d); d.fill((x, y) => (x === (d.w >> 1) || x === (d.w >> 1) - 1 ? ['sig', 4] : null)); }
      else d.fill((x) => ['ivory', x === 0 || x === d.w - 1 ? 3 : 4]);
    },
  }, flat);
  // the crown: one step narrower than the skull, so the top reads rounded; the blaze continues over it
  const crown = mat('sig', {
    side(d) { d.fill((x, y) => ['sig', d.face === 'south' ? 4 : 5]); if (d.face === 'north') d.fill((x) => (x === (d.w >> 1) || x === (d.w >> 1) - 1 ? ['sig', 4] : null)); },
    top(d) { d.fill((x, y) => (d.face === 'up' ? ['sig', x === (d.w >> 1) || x === (d.w >> 1) - 1 ? 5 : x === 0 || x === d.w - 1 ? 5 : 6] : ['sig', 3])); },
  }, flat);
  // the brow ridge: carries the dark lids on its front, shades the eyes from its underside
  const brow = mat('sig', {
    north: grid(['oKKooKKo']),
    side(d) { if (d.face !== 'north') d.fill(() => ['sig', 4]); },
    top(d) { d.fill((x, y) => (d.face === 'up' ? ['sig', x === 3 || x === 4 || x === 0 || x === d.w - 1 ? 4 : 5] : ['sig', 1])); },
  }, flat);
  // the back of the skull: a 1-px inset cap so the back is stepped, not flat
  const nape = mat('sig', { side(d) { fur('sig', 5)(d); }, top(d) { d.fill(() => ['sig', d.face === 'up' ? 5 : 3]); } }, flat);
  // the jaw under the face: the cream mask, inset one step
  const chin = mat('ivory', {
    side(d) { d.fill((x, y) => ['ivory', d.face === 'north' ? (x === 0 || x === d.w - 1 ? 5 : 6) : 4]); },
    top(d) { d.fill((x) => ['ivory', d.face === 'up' ? 5 : x % 2 ? 4 : 3]); },
  }, flat);
  const lens = mat('enamel', { north: grid(LENS), side(d) { if (d.face !== 'north') d.fill((x, y) => ['enamel', y === 0 ? 4 : 3]); }, top(d) { d.fill(() => ['enamel', 3]); } }, flat);
  const muzzle = mat('ivory', {
    north: grid(['NN', 'CC']),
    side(d) {
      if (d.face === 'north') return;
      const front = (x) => (d.face === 'east' ? x === d.w - 1 : d.face === 'west' ? x === 0 : false);
      d.fill((x, y) => (front(x) && y === 0 ? ['sig', 0] : ['ivory', y === 0 ? 6 : 4]));
    },
    top(d) { d.fill((x, y) => (d.face === 'up' ? (y === 0 ? ['sig', 0] : ['ivory', 6]) : ['ivory', 3])); },
  }, flat);
  const cheek = mat('ivory', {
    // ruff tufts: lit tips on the top row, a shaded root below
    side(d) { d.fill((x, y) => ['ivory', y === 0 ? (x % 2 ? 6 : 7) : y === d.h - 1 ? 4 : 5]); },
    top: formTop('ivory', 6),
  }, flat);
  // ears: a 4 x 2 base and a 2 x 1 tip under a brass cap (the clockwork fox's ear hinge), cream fur inside
  const ear = mat('sig', {
    north(d) { grid(d.w >= 4 ? ['OccO', 'OCCO'] : ['OO'])(d); },
    side(d) { if (d.face !== 'north') d.fill((x, y) => ['sig', d.face === 'south' ? 4 : d.h >= 2 && y === d.h - 1 ? 4 : 5]); },
    top(d) { d.fill((x, y) => ['sig', d.face === 'up' ? (d.h >= 2 && y === d.h - 1 ? 4 : 5) : 3]); },
  }, flat);
  const earCap = mat('brass', { side(d) { d.fill((x) => ['brass', d.face === 'south' ? 4 : x === 0 ? 6 : 5]); }, top: formTop('brass', 5) }, flat);
  const torsoSide = (d) => {
    fur('sig', 5)(d);
    // the cream belly meets the orange flank in a ragged line of tufts
    d.fill((x, y) => (y === d.h - 1 || (y === d.h - 2 && x % 3 === 1) ? ['ivory', y === d.h - 1 ? 5 : 6] : null));
  };
  const torso = mat('sig', {
    side: torsoSide,
    top(d) {
      // a darker saddle down the spine
      if (d.face === 'up') { fur('sig', 5)(d); d.fill((x, y) => (x > 1 && x < d.w - 2 && y > 0 && y < d.h - 1 ? ['sig', x === d.w >> 1 ? 3 : 4] : null)); }
      else { fur('ivory', 5)(d); d.fill((x, y) => (y === 0 && x > 0 && x < d.w - 1 ? ['ivory', x % 2 ? 6 : 4] : null)); }
    },
  }, flat);
  const bib = mat('ivory', {
    north: grid(['cCWCc', 'CCCCC', 'cCCCc', '_cCc_']),
    side(d) { if (d.face !== 'north') { d.fill((x, y) => ['ivory', y === 0 ? 6 : 5]); d.cut(0, d.h - 1); } },
    top: formTop('ivory', 6),
  }, flat);
  const collar = mat('brass', {
    side(d) { d.fill((x) => ['brass', x % 3 === 1 ? 6 : 5]); },
    top: formTop('brass', 5),
  }, flat);
  const tag = mat('brass', { all(d) { d.fill(() => ['brass', 4]); }, north(d) { d.px(0, 0, 'brass', 7); } }, flat);
  // a brass shoulder plate on each side, two rivets: the robot hint on the body
  const shoulder = mat('brass', {
    side(d) { d.fill((x, y) => ['brass', y === 0 ? 6 : y === d.h - 1 ? 3 : 5]); if (d.face === 'east' || d.face === 'west') { d.px(0, 1, 'brass', 7); d.px(d.w - 1, 1, 'brass', 7); } },
    top: formTop('brass', 5),
  }, flat);
  // the brush: cream tufts from the tip spill over its top row
  const tailMat = mat('sig', {
    side(d) { fur('sig', 5)(d); if (d.name === 'tail_brush') d.fill((x, y) => (y === 0 && x % 2 === 1 ? ['ivory', 6] : null)); },
    top: furTop('sig', 5),
  }, flat);
  // the upper tail: orange low, turning cream, so brush and tip read as one tail
  const tailUpper = mat('ivory', {
    side(d) { d.fill((x, y) => (y === d.h - 1 ? ['sig', 5] : y === d.h - 2 ? (x % 2 ? ['ivory', 5] : ['sig', 6]) : ['ivory', y === 0 ? 7 : 6])); },
    top: formTop('ivory', 6),
  }, flat);
  const thigh = mat('sig', { side: fur('sig', 5), top: formTop('sig', 5) }, flat);
  const boot = mat('gun', {
    // a brass cuff on top and a bolt on each side of the boot
    side(d) { d.fill((x, y) => (y === 0 ? ['brass', x === 0 ? 6 : 5] : ['gun', x === 0 ? 5 : 4])); if ((d.face === 'east' || d.face === 'west') && d.h >= 2) d.px(d.w >> 1, 1, 'brass', 6); },
    top(d) { d.fill((x) => (d.face === 'up' ? ['brass', x === 0 || x === d.w - 1 ? 4 : 5] : ['gun', x === 0 || x === d.w - 1 ? 0 : 1])); },
  }, flat);
  // the paw's front shows two toes split by a dark line
  const paw = mat('gun', { side(d) { d.fill((x) => ['gun', d.face === 'north' ? (x === d.w >> 1 ? 1 : 4) : 3]); }, top: formTop('gun', 4) }, flat);

  const legs = [];
  b.group('pet_root', [0, 0, 0], () => {
    b.group('body', [0, H, 0], () => {
      b.box('torso', [-3.5, H, -2], [3.5, H + 5, 5], torso);
      b.box('bib', [-2.5, H - 0.5, -4], [2.5, H + 3.5, -2], bib);
      b.box('collar', [-4, H + 2, -2.5], [4, H + 3, 0.5], collar);
      b.box('collar_tag', [-0.5, H + 1, -4.5], [0.5, H + 2, -3.5], tag);
      b.box('shoulder_left', [3.5, H + 2, -1.5], [4.5, H + 5, 1.5], shoulder);
      b.box('shoulder_right', [-4.5, H + 2, -1.5], [-3.5, H + 5, 1.5], shoulder);
      // the tail swells then tapers (2, 3, 4 then 3 px wide), each segment stepping out to one side and up, so it
      // sweeps and curls as in the concept's back view; the cream tip caps the last segment
      b.group('tail', [0, H + 3, 5], () => {
        b.box('tail_root', [-1, H + 2, 4.5], [1, H + 4, 6.5], tailMat);
        b.box('tail_mid', [-1, H + 3, 5.5], [2, H + 6, 8.5], tailMat);
        b.box('tail_brush', [0, H + 5, 5], [4, H + 9, 9], tailMat);
        b.box('tail_tip', [1, H + 9, 5.5], [4, H + 11, 8.5], tailUpper);
      }, [0, 0, -10]);
      b.group('neck', [0, H + 3, -2], () => {
        b.group('head', [0, H + 3, -3], () => {
          // stepped skull: an 8 x 6 x 4 core, a narrower crown, an inset jaw and nape, a brow ridge over the eyes
          b.box('head_box', [-4, H + 4, -6], [4, H + 10, -2], head);
          b.box('crown', [-3, H + 10, -5], [3, H + 11, -2.5], crown);
          b.box('brow', [-4, H + 9, -7], [4, H + 10, -6], brow);
          b.box('nape', [-3, H + 5, -2], [3, H + 9, -1], nape);
          b.box('chin', [-3, H + 3, -6], [3, H + 4, -2.5], chin);
          // a snout that sticks out 2 px with the nose on its tip
          b.box('muzzle', [-1, H + 3, -8], [1, H + 5, -6], muzzle);
          // cheek ruffs widen the lower head in two steps
          b.box('cheek_left', [4, H + 3, -6], [6, H + 6, -3], cheek);
          b.box('cheek_right', [-6, H + 3, -6], [-4, H + 6, -3], cheek);
          b.box('cheek_tuft_left', [6, H + 3, -5.5], [7, H + 5, -3.5], cheek);
          b.box('cheek_tuft_right', [-7, H + 3, -5.5], [-6, H + 5, -3.5], cheek);
          b.group('eyes', [0, H + 7, -6], () => {
            b.box('lens_left', [1, H + 5, -6.01], [4, H + 9, -5.01], lens);
            b.box('lens_right', [-4, H + 5, -6.01], [-1, H + 9, -5.01], lens);
          });
          b.group('ear_left', [2.5, H + 10, -4], () => {
            b.box('ear_left_base', [0.5, H + 10, -5], [4.5, H + 12, -3], ear);
            b.box('ear_left_tip', [1.5, H + 12, -5], [3.5, H + 13, -3], ear);
            b.box('ear_left_cap', [1.5, H + 13, -4.5], [3.5, H + 14, -3.5], earCap);
          }, [0, 0, -6]);
          b.group('ear_right', [-2.5, H + 10, -4], () => {
            b.box('ear_right_base', [-4.5, H + 10, -5], [-0.5, H + 12, -3], ear);
            b.box('ear_right_tip', [-3.5, H + 12, -5], [-1.5, H + 13, -3], ear);
            b.box('ear_right_cap', [-3.5, H + 13, -4.5], [-1.5, H + 14, -3.5], earCap);
          }, [0, 0, 6]);
        });
      });
      for (const l of LEGS) {
        const knee = 'back', rest = standAngles(H, L1, L2, knee);
        b.group(`thigh_${l.id}`, [l.x, H, l.z], () => {
          b.box(`thigh_${l.id}_box`, [l.x - 1.5, H - L1, l.z - 1], [l.x + 1.5, H + 1, l.z + 1], thigh);
          b.group(`shin_${l.id}`, [l.x, H - L1, l.z], () => {
            b.box(`shin_${l.id}_box`, [l.x - 2, H - L1 - L2 + 1, l.z - 1], [l.x + 2, H - L1, l.z + 1], boot);
            b.box(`foot_${l.id}`, [l.x - 2, H - L1 - L2, l.z - 0.5], [l.x + 2, H - L1 - L2 + 1, l.z + 0.5], paw);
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
