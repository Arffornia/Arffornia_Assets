// Ember, the robot fox kit (pet, walker), from concept c1-wardrobe F1: a chibi fox with a big head, large teal lens
// eyes with a highlight, cream cheeks, muzzle and chest, tall ears with gunmetal tips, a fluffy tail with a cream
// tip, gunmetal socks and a brass collar with a teal tag. Fur is painted as short staggered strokes, not noise.
// Legs are solved by IK (gait.mjs) so planted feet do not slide. Personality: it looks around, blinks, flicks an
// ear and sways its tail; `happy` tilts its head with squinted eyes and wags hard. Ability: night vision, a fox's
// eyes in the dark. Fit sheet: robot_fox.fit.md.
import { mat } from '../../wardrobe/paint.mjs';
import { gaitTracks, spinTrack, standAngles, waveTrack } from '../../wardrobe/gait.mjs';

const H = 4, L1 = 2, L2 = 2.5; // hip height, thigh, shin (px)
const SPEED = 16, CYCLE = 0.4;
const LEGS = [
  { id: 'fl', x: 1.5, z: -1.5, phase: 0 }, { id: 'br', x: -1.5, z: 2.5, phase: 0 },
  { id: 'fr', x: -1.5, z: -1.5, phase: 0.5 }, { id: 'bl', x: 1.5, z: 2.5, phase: 0.5 },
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
    tail: { type: 'revolute', axis: 'y', min: -35, max: 35 },
    key: { type: 'free', why: 'a wind-up key turns round and round on its stem' },
    ...Object.fromEntries(LEGS.flatMap((l) => [[`thigh_${l.id}`, { type: 'revolute', axis: 'x', min: -60, max: 60 }], [`shin_${l.id}`, { type: 'revolute', axis: 'x', min: -70, max: 70 }]])),
  },
};

// Fur: a top-lit gradient in clean bands; no strokes or flecks, which read as spots at game distance
const fur = (ramp, lo, hi, o = {}) => (d) => {
  d.fill((x, y) => {
    const t = d.h > 1 ? y / (d.h - 1) : 0.5;
    const k = d.side ? Math.round(hi - (hi - lo) * t) : d.face === 'up' ? hi : lo;
    return [ramp, k];
  });
  // a clean lit rim on the top row and a shadow row at the bottom of side faces
  if (d.side && d.h >= 4) d.fill((x, y) => (y === 0 ? [ramp, hi + 1] : y === d.h - 1 ? [ramp, lo - 1] : null));
};

export function build(b) {
  const body = mat('sig', {
    side(d) {
      fur('sig', 4, 5)(d);
      // the cream chest blaze on the front, and a darker saddle along the back seen from the sides
      if (d.face === 'north') d.fill((x, y) => (x > 0 && x < d.w - 1 && y >= 1 ? ['ivory', y === 1 ? 7 : 6 - (y > 3 ? 1 : 0)] : null));
      if (d.face === 'east' || d.face === 'west') {
        d.fill((x, y) => (y === d.h - 1 ? ['ivory', 5] : null));
        // a shoulder plate seam behind the front leg, with one brass rivet
        const sx = d.face === 'east' ? 2 : d.w - 3;
        d.vline(sx, 1, d.h - 3, 'sig', 3); d.px(sx, 1, 'brass', 6);
      }
    },
    top(d) {
      if (d.face === 'up') d.fill((x, y) => ['sig', x === 0 || x === d.w - 1 ? 4 : (y % 3 === 1 && x === (d.w >> 1)) ? 4 : 5]);
      else d.fill((x) => ['ivory', x % 2 ? 4 : 5]);
    },
  }, { noise: 0, rim: 'none' });
  const headMat = mat('sig', {
    north(d) {
      // forehead fur, a cream lower face (cheeks and muzzle base), dark eyelid lines under the lenses: when the
      // lenses scale down to blink, these show
      fur('sig', 4, 5)(d);
      d.fill((x, y) => (y >= d.h - 2 || (y === d.h - 3 && x % 2 === 0 && (x < 3 || x > d.w - 4)) ? ['ivory', y === d.h - 1 ? 5 : 6] : null));
      d.px(0, d.h - 3, 'ivory', 6); d.px(d.w - 1, d.h - 3, 'ivory', 6);
      d.px(d.w >> 1, 0, 'sig', 6); d.px((d.w >> 1) - 1, 0, 'sig', 6);
    },
    side(d) {
      if (d.face === 'north') return;
      fur('sig', 4, 5)(d);
      if (d.face === 'east' || d.face === 'west') d.fill((x, y) => (y >= d.h - 2 || (y === d.h - 3 && x % 2 === 1) ? ['ivory', 5 + (y === d.h - 1 ? 0 : 1)] : null));
      if (d.face === 'east') d.px(1, 2, 'brass', 6);
      if (d.face === 'west') d.px(d.w - 2, 2, 'brass', 6);
    },
    top(d) {
      if (d.face === 'up') d.fill((x, y) => ['sig', y === 0 || x === 0 ? 6 : 5]);
      else d.fill((x) => ['ivory', x % 2 ? 4 : 5]);
    },
  }, { noise: 0, rim: 'none' });
  const muzzle = mat('ivory', {
    north(d) { d.fill((x, y) => ['ivory', y === 0 ? 7 : 6]); d.rect((d.w >> 1) - 1, 0, 2, 1, 'plum', 0); d.px((d.w >> 1) - 1, 0, 'plum', 2); d.px(d.w >> 1, d.h - 1, 'ivory', 4); },
    side(d) { if (d.face !== 'north') d.fill((x, y) => ['ivory', y === 0 ? 6 : 4]); },
    top(d) { d.fill((x, y) => (d.face === 'up' ? ['sig', y === 0 ? 5 : 6] : ['ivory', 3])); },
  }, { noise: 0, rim: 'none' });
  const lens = mat('enamel', {
    north(d) {
      // a big teal lens: shadowed under the lid, bright in the middle, a dark pupil low on the inner side and a
      // white highlight high on the outer side
      const left = d.name.includes('left'), inner = left ? 0 : d.w - 1, outer = d.w - 1 - inner;
      d.fill((x, y) => ['enamel', y === d.h - 1 ? 5 : 6]);
      d.px(inner, d.h - 1, 'enamel', 1); d.px(inner, d.h - 2, 'enamel', 2); d.px(1, d.h - 1, 'enamel', 3);
      d.px(outer, 0, 'ivory', 7);
    },
  }, { noise: 0, rim: 'none' });
  // ears are stepped: a 3-wide base, a 2-wide middle and a 1-wide tip on the outside, plum inside
  const ear = mat('sig', {
    north(d) {
      const left = d.name.includes('left');
      d.fill((x, y) => { const outer = left ? d.w - 1 - x : x; return outer === 0 || d.w === 1 ? ['sig', 5] : ['plum', y === 0 ? 2 : 3]; });
      if (d.name.includes('tip')) d.fill(() => ['plum', 1]);
    },
    side(d) {
      if (d.face === 'north') return;
      d.fill((x, y) => ['sig', y === 0 ? 5 : 4]);
      if (d.name.includes('tip')) d.fill(() => ['plum', 1]);
    },
    top(d) { d.fill(() => (d.name.includes('tip') ? ['plum', 2] : ['sig', d.face === 'up' ? 5 : 3])); },
  }, { noise: 0, rim: 'none' });
  const bib = mat('ivory', {
    side(d) { d.fill((x, y) => ['ivory', y === 0 ? 7 : x === 0 ? 6 : y === d.h - 1 ? 4 : 5]); if (d.face === 'north') d.px(d.w >> 1, d.h - 1, 'ivory', 6); },
    top(d) { d.fill(() => ['ivory', d.face === 'up' ? 6 : 4]); },
  }, { noise: 0, rim: 'none' });
  const keyMat = mat('brass', {
    side(d) { d.fill((x, y) => ['brass', y === 0 ? 6 : x === 0 ? 5 : 3]); },
    top(d) { d.fill((x, y) => ['brass', d.face === 'up' ? (x === 0 || y === 0 ? 6 : 5) : 2]); },
  }, { noise: 0, rim: 'none' });
  // the key's bow: a brass loop with a hole, lit on top
  const keyBow = mat('brass', {
    side(d) {
      if (d.face === 'east' || d.face === 'west') { d.fill((x, y) => ['brass', y === 0 ? 6 : x === 0 ? 5 : y === d.h - 1 || x === d.w - 1 ? 3 : 4]); d.rect(1, 1, d.w - 2, 1, 'gun', 1); d.cut(0, 0); d.cut(d.w - 1, 0); }
      else d.fill((x, y) => ['brass', y === 0 ? 6 : 4]);
    },
    top(d) { d.fill((x) => ['brass', d.face === 'up' ? (x === 0 ? 7 : 6) : 3]); },
  }, { noise: 0, rim: 'none' });
  const collar = mat('brass', {
    side(d) { d.fill((x, y) => ['brass', y === 0 ? 6 : 4]); for (let x = 1; x < d.w; x += 3) d.px(x, d.h - 1, 'brass', 2); },
    top(d) { d.fill((x) => ['brass', d.face === 'up' ? 5 : 2]); },
  }, { noise: 0, rim: 'none' });
  const tag = mat('enamel', { all(d) { d.fill((x, y) => ['enamel', y === 0 ? 6 : 4]); d.px(0, 0, 'ivory', 7); } }, { noise: 0, rim: 'none' });
  const tailMat = mat('sig', {
    side(d) {
      fur('sig', 4, 5)(d);
      // the brush turns cream towards the tip in a ragged edge (the tip end is the last column on east/west faces)
      if (d.name === 'tail_brush' && (d.face === 'east' || d.face === 'west')) { const tx = d.face === 'east' ? 0 : d.w - 1; d.fill((x, y) => (x === tx && y % 2 === 0 ? ['ivory', 6] : null)); }
    },
    top(d) { fur('sig', 4, 5)(d); if (d.face === 'down') d.fill((x) => ['ivory', x % 2 ? 4 : 5]); },
  }, { noise: 0, rim: 'none' });
  const tailTip = mat('ivory', {
    side(d) { d.fill((x, y) => ['ivory', y === 0 ? 6 : y === d.h - 1 ? 4 : 5]); },
    top(d) { d.fill((x, y) => ['ivory', d.face === 'down' ? 4 : x === 0 || y === 0 ? 6 : 5]); },
  }, { noise: 0, rim: 'none' });
  const thigh = mat('sig', {
    side(d) { d.fill((x, y) => ['sig', y === 0 ? 6 : x === 0 ? 5 : 4]); d.px(d.w >> 1, d.h - 1, 'brass', 5); },
    top(d) { d.fill(() => ['sig', d.face === 'up' ? 6 : 3]); },
  }, { noise: 0, rim: 'none' });
  const sock = mat('gun', {
    side(d) { d.fill((x, y) => ['gun', y === 0 ? 5 : x === 0 ? 4 : 3]); },
    top(d) { d.fill((x, y) => ['gun', d.face === 'up' ? 5 : 1]); },
  }, { noise: 0, rim: 'none' });
  const paw = mat('gun', {
    side(d) { d.fill((x, y) => ['gun', x === 0 ? 4 : 2]); if (d.face === 'north') { d.px(0, 0, 'gun', 5); d.px(d.w - 1, 0, 'gun', 5); } },
    top(d) { d.fill((x, y) => ['gun', d.face === 'up' ? (y === 0 ? 5 : 4) : 1]); },
  }, { noise: 0, rim: 'none' });

  const legs = [];
  b.group('pet_root', [0, 0, 0], () => {
    b.group('body', [0, H, 0], () => {
      b.box('torso', [-2.5, H, -3], [2.5, H + 5, 4], body);
      b.box('bib', [-2, H + 1, -4], [2, H + 4, -3], bib);
      // a wind-up key on the back: it is a clockwork fox
      b.box('key_socket', [-1, H + 5, 0], [1, H + 6, 2], keyMat);
      b.group('key', [0, H + 6, 1], () => {
        b.box('key_stem', [-0.5, H + 6, 0.5], [0.5, H + 7, 1.5], keyMat);
        b.box('key_bow', [-0.5, H + 7, -1], [0.5, H + 10, 3], keyBow);
      });
      b.group('tail', [0, H + 4, 4], () => {
        b.box('tail_root', [-1, H + 3, 3.5], [1, H + 5, 5], tailMat);
        b.box('tail_brush', [-2, H + 2.5, 5], [2, H + 6.5, 9], tailMat);
        b.box('tail_tip', [-1.5, H + 3, 9], [1.5, H + 6, 11], tailTip);
      }, [-62, 0, 0]);
      b.group('neck', [0, H + 4, -3], () => {
        b.box('collar', [-2.5, H + 3, -4], [2.5, H + 4, -2.5], collar);
        b.box('collar_tag', [-0.5, H + 2, -4.5], [0.5, H + 3, -3.5], tag);
        b.group('head', [0, H + 4, -3.5], () => {
          b.box('head_box', [-4, H + 3, -7.5], [4, H + 9, -2.5], headMat);
          b.box('muzzle', [-1.5, H + 3, -8.5], [1.5, H + 5, -7.5], muzzle);
          b.group('eyes', [0, H + 5.5, -7.5], () => {
            b.box('lens_left', [1, H + 4, -7.51], [4, H + 7, -6.51], lens);
            b.box('lens_right', [-4, H + 4, -7.51], [-1, H + 7, -6.51], lens);
          });
          b.group('ear_left', [2.5, H + 9, -5], () => {
            b.box('ear_left_base', [1, H + 9, -6], [4, H + 11, -4], ear);
            b.box('ear_left_mid', [2, H + 11, -6], [4, H + 12, -4], ear);
            b.box('ear_left_tip', [3, H + 12, -5.5], [4, H + 13, -4.5], ear);
          }, [0, 0, -8]);
          b.group('ear_right', [-2.5, H + 9, -5], () => {
            b.box('ear_right_base', [-4, H + 9, -6], [-1, H + 11, -4], ear);
            b.box('ear_right_mid', [-4, H + 11, -6], [-2, H + 12, -4], ear);
            b.box('ear_right_tip', [-4, H + 12, -5.5], [-3, H + 13, -4.5], ear);
          }, [0, 0, 8]);
        });
      });
      for (const l of LEGS) {
        const knee = 'back', rest = standAngles(H, L1, L2, knee);
        b.group(`thigh_${l.id}`, [l.x, H, l.z], () => {
          b.box(`thigh_${l.id}_box`, [l.x - 1, H - L1, l.z - 1], [l.x + 1, H + 1, l.z + 1], thigh);
          b.group(`shin_${l.id}`, [l.x, H - L1, l.z], () => {
            b.box(`shin_${l.id}_box`, [l.x - 1, H - L1 - L2 + 1, l.z - 1], [l.x + 1, H - L1, l.z + 1], sock);
            b.box(`foot_${l.id}`, [l.x - 1, H - L1 - L2, l.z - 0.5], [l.x + 1, H - L1 - L2 + 1, l.z + 0.5], paw);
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
    key: spinTrack('y', 1, 4),
    ear_left: { rotation: [[0, [0, 0, 0]], [1.2, [0, 0, 0]], [1.28, [0, 0, -20]], [1.36, [0, 0, 6]], [1.46, [0, 0, -8]], [1.6, [0, 0, 0]], [4, [0, 0, 0]]] },
    ear_right: waveTrack('z', 3, 4),
    tail: waveTrack('y', 12, 2, { length: 4 }),
    neck: waveTrack('z', 3, 4, { phase: 0.25 }),
  });
  b.anim('walk', CYCLE, {
    ...gaitTracks(legs, { speed: SPEED, cycle: CYCLE, duty: 0.6, lift: 1 }),
    tail: waveTrack('y', 16, CYCLE, { phase: 0.25 }),
    ear_left: waveTrack('z', 6, CYCLE), ear_right: waveTrack('z', 6, CYCLE, { phase: 0.5 }),
    neck: waveTrack('z', 3, CYCLE),
  });
  b.anim('happy', 2, {
    neck: { rotation: [[0, [0, 0, 0]], [0.25, [0, 0, 15]], [1.6, [0, 0, 15]], [1.9, [0, 0, 0]], [2, [0, 0, 0]]] },
    eyes: { scale: [[0, [1, 1, 1]], [0.2, [1, 0.5, 1]], [1.7, [1, 0.5, 1]], [1.9, [1, 1, 1]], [2, [1, 1, 1]]] },
    ear_left: waveTrack('z', 12, 0.5, { length: 2 }), ear_right: waveTrack('z', 12, 0.5, { phase: 0.5, length: 2 }),
    tail: waveTrack('y', 30, 0.4, { length: 2 }),
  });
}
