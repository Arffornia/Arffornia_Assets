// Capsule Pup (pet, walker): a robot dog built from a Space Elevator capsule. A short orange hull with one teal
// band, gunmetal docking rings, a glass hatch, a big head (chibi proportions) on a collar with dark 2x2 eyes and a
// highlight, an ivory muzzle, triangle ears, a brass-tipped antenna tail and a thruster at the back. Legs are
// solved by IK (gait.mjs) so planted feet do not slide. Personality: it looks around, blinks, twitches an ear,
// wags; `happy` tilts its head with squinted eyes and a fast wag. Ability: soft landing, like a capsule coming down
// the tether. Fit sheet: capsule_pup.fit.md.
import { mat } from '../../wardrobe/paint.mjs';
import { gaitTracks, standAngles, waveTrack } from '../../wardrobe/gait.mjs';

const H = 5, L1 = 3, L2 = 3; // hip height, thigh, shin (px)
const SPEED = 16, CYCLE = 0.5; // nominal walk: 1 block/s, one trot cycle per 0.5 s; the mod scales playback by speed
const LEGS = [
  { id: 'fl', x: 1.5, z: -1.5, phase: 0 }, { id: 'br', x: -1.5, z: 3.5, phase: 0 },
  { id: 'fr', x: -1.5, z: -1.5, phase: 0.5 }, { id: 'bl', x: 1.5, z: 3.5, phase: 0.5 },
];

export const meta = {
  kind: 'pet', title: 'Capsule Pup', atlasMin: 64,
  note: 'A robot dog built from a Space Elevator capsule. Trots after you, looks around, wags its lamp tail.',
  earn: 'Stage 1 completed.',
  fr: { title: 'Chiot capsule', note: 'Un chien robot fait d\'une capsule d\'ascenseur spatial. Il trotte derrière toi, regarde autour de lui et remue sa queue-lampe.', earn: 'Étape 1 terminée.', ability: 'Atterrissage en douceur : annule les dégâts d\'une chute jusqu\'à 10 blocs, une fois toutes les 30 s.' },
  ability: { id: 'soft_landing', maxBlocks: 10, cooldownS: 30, fits: 'Capsules are built to come down the tether gently: the pup cancels the damage of one fall up to 10 blocks every 30 s.' },
  gait: { anim: 'walk', speed: SPEED, feet: LEGS.map((l) => `shin_${l.id}`) },
  joints: {
    neck: { type: 'revolute', axis: 'z', min: -18, max: 18 },
    head: { type: 'revolute', axis: 'y', min: -20, max: 20 },
    eyes: { type: 'free', why: 'blink and squint: the eye lights scale on y, like eyelids closing' },
    ear_left: { type: 'revolute', axis: 'z', min: -30, max: 30 },
    ear_right: { type: 'revolute', axis: 'z', min: -30, max: 30 },
    tail: { type: 'revolute', axis: 'y', min: -35, max: 35 },
    ...Object.fromEntries(LEGS.flatMap((l) => [[`thigh_${l.id}`, { type: 'revolute', axis: 'x', min: -60, max: 60 }], [`shin_${l.id}`, { type: 'revolute', axis: 'x', min: -70, max: 70 }]])),
  },
};

export function build(b) {
  const hull = mat('sig', {
    side(d) {
      if (d.face === 'east' || d.face === 'west') { d.hline(0, 1, d.w, 'enamel', 4); d.hline(0, 2, d.w, 'enamel', 2); d.px(1, 1, 'enamel', 6); }
    },
    top(d) { if (d.face === 'up') d.panel(0, 0, d.w, d.h, 1); },
  }, { k: 3.6, noise: 0.02 });
  const ring = mat('gun', { side(d) { d.hline(0, 0, d.w, 'gun', 6); d.rivets(1, d.h - 1, d.w - 1, { step: 2 }); } }, { k: 3.6, noise: 0 });
  const hatch = mat('brass', {
    top(d) { if (d.face === 'up') { d.panel(0, 0, d.w, d.h, 1); d.px(1, 1, 'brass', 7); } },
    side(d) { d.hline(0, 0, d.w, 'brass', 6); },
  }, { k: 4, noise: 0 });
  const nozzle = mat('gun', { south(d) { d.rect(1, 0, d.w - 2, d.h, 'gun', 0); d.px(1, 0, 'gun', 2); } }, { k: 4, noise: 0 });
  const headMat = mat('sig', {
    north(d) {
      d.hline(0, 0, d.w, 'sig', 6);
      d.rect(0, 1, d.w, 2, 'gun', 1); d.hline(0, 1, d.w, 'gun', 2);
      d.hline(0, d.h - 1, d.w, 'sig', 2);
    },
    side(d) {
      if (d.face === 'east' || d.face === 'west') { d.hline(0, d.h - 1, d.w, 'sig', 2); d.rivet(1, 2, 'brass'); d.hline(0, 0, d.w, 'sig', 5); }
      if (d.face === 'south') d.hline(0, d.h - 1, d.w, 'sig', 2);
    },
    top(d) { if (d.face === 'up') { d.hline(0, 0, d.w, 'sig', 6); d.seamV(d.w >> 1, 1, d.h - 1); } },
  }, { k: 3.8, noise: 0 });
  const snout = mat('ivory', { north(d) { d.px(d.w >> 1, 0, 'plum', 0); d.px((d.w >> 1) - 1, 0, 'plum', 1); } }, { k: 4.5, noise: 0 });
  const collar = mat('gun', {}, { k: 3, noise: 0, rim: 'none' });
  const ear = mat('sig', {
    north(d) { d.cut(d.name.includes('left') ? d.w - 1 : 0, 0); d.px(d.name.includes('left') ? 0 : 1, 1, 'sig', 1); d.px(d.name.includes('left') ? 0 : 1, 2, 'sig', 2); },
    south(d) { d.cut(d.name.includes('left') ? 0 : d.w - 1, 0); },
    top(d) { if (d.face === 'up') d.cut(d.name.includes('left') ? 1 : 0, 0); },
  }, { k: 4, rim: 'none', noise: 0 });
  const tip = mat('brass', { all(d) { d.px(0, 0, 'brass', 7); } }, { k: 4.5, rim: 'none', noise: 0 });
  const eye = mat('enamel', { north(d) { d.rect(0, 0, d.w, d.h, 'enamel', 4); d.px(d.name.includes('left') ? 1 : 0, 0, 'ivory', 7); d.px(d.name.includes('left') ? 0 : 1, 1, 'enamel', 2); d.px(d.name.includes('left') ? 1 : 0, 1, 'enamel', 3); } }, { k: 2, rim: 'none', noise: 0 });
  const rod = mat('gun', { side(d) { d.vline(0, 0, d.h, 'gun', 6); } }, { rim: 'none', noise: 0, k: 4 });
  const thigh = mat('sig', { side(d) { d.hline(0, 0, d.w, 'sig', 6); d.hline(0, d.h - 1, d.w, 'gun', 3); } }, { k: 3.6, noise: 0 });
  const shin = mat('gun', { side(d) { d.vline(0, 0, d.h, 'gun', 7); } }, { k: 5, rim: 'none', noise: 0 });
  const paw = mat('ivory', { side(d) { d.hline(0, d.h - 1, d.w, 'ivory', 2); }, top(d) { if (d.face === 'up') d.hline(0, 0, d.w, 'ivory', 7); } }, { k: 4.5, rim: 'none', noise: 0 });

  const legs = [];
  b.group('pet_root', [0, 0, 0], () => {
    b.group('body', [0, H, 0], () => {
      b.box('hull', [-2.5, H, -2.5], [2.5, H + 4, 4.5], hull);
      b.box('ring_front', [-3, H + 0.5, -2], [3, H + 3.5, -1], ring);
      b.box('ring_back', [-3, H + 0.5, 3], [3, H + 3.5, 4], ring);
      b.box('hatch', [-1.5, H + 4, -0.5], [1.5, H + 5, 2.5], hatch);
      b.box('nozzle', [-1.5, H + 1, 4.5], [1.5, H + 3, 5.5], nozzle);
      b.group('tail', [0, H + 4, 4], () => {
        b.box('tail_rod', [-0.5, H + 4, 3.5], [0.5, H + 7, 4.5], rod);
        b.box('tail_tip', [-0.5, H + 7, 3.5], [0.5, H + 8, 4.5], tip);
      }, [-25, 0, 0]);
      b.group('neck', [0, H + 3, -2.5], () => {
        b.box('collar', [-2, H + 1, -3.5], [2, H + 3, -2], collar);
        b.group('head', [0, H + 3, -4], () => {
          b.box('head_box', [-3, H + 2, -7.5], [3, H + 7, -2.5], headMat);
          b.box('snout', [-1.5, H + 2, -8.5], [1.5, H + 4, -7.5], snout);
          b.group('eyes', [0, H + 5, -7.5], () => {
            b.box('eye_left', [1, H + 4, -8.5], [3, H + 6, -7.5], eye);
            b.box('eye_right', [-3, H + 4, -8.5], [-1, H + 6, -7.5], eye);
          });
          b.group('ear_left', [2, H + 7, -5], () => {
            b.box('ear_left_fin', [1, H + 7, -5.5], [3, H + 10, -4.5], ear);
          }, [-10, 0, -20]);
          b.group('ear_right', [-2, H + 7, -5], () => {
            b.box('ear_right_fin', [-3, H + 7, -5.5], [-1, H + 10, -4.5], ear);
          }, [-10, 0, 20]);
        });
      });
      for (const l of LEGS) {
        const knee = 'back', rest = standAngles(H, L1, L2, knee);
        b.group(`thigh_${l.id}`, [l.x, H, l.z], () => {
          b.box(`thigh_${l.id}_box`, [l.x - 0.5, H - L1, l.z - 1], [l.x + 0.5, H + 1, l.z + 1], thigh);
          b.group(`shin_${l.id}`, [l.x, H - L1, l.z], () => {
            b.box(`shin_${l.id}_box`, [l.x - 0.5, H - L1 - L2 + 1, l.z - 0.5], [l.x + 0.5, H - L1, l.z + 0.5], shin);
            b.box(`foot_${l.id}`, [l.x - 1, H - L1 - L2, l.z - 0.5], [l.x + 1, H - L1 - L2 + 1, l.z + 0.5], paw);
          }, [rest.shin, 0, 0]);
        }, [rest.thigh, 0, 0]);
        legs.push({ thigh: `thigh_${l.id}`, shin: `shin_${l.id}`, H, L1, L2, phase: l.phase, knee });
      }
    });
  });

  const blink = (at, len) => ({ scale: [[0, [1, 1, 1]], [at, [1, 1, 1]], [at + 0.06, [1, 0.15, 1]], [at + 0.14, [1, 0.15, 1]], [at + 0.2, [1, 1, 1]], [len, [1, 1, 1]]] });
  b.anim('idle', 4, {
    head: { rotation: [[0, [0, 0, 0]], [0.6, [0, 0, 0]], [1.1, [0, 11, 0]], [1.9, [0, 11, 0]], [2.4, [0, -11, 0]], [3.2, [0, -11, 0]], [3.7, [0, 0, 0]], [4, [0, 0, 0]]] },
    eyes: blink(2.0, 4),
    ear_left: { rotation: [[0, [0, 0, 0]], [1.2, [0, 0, 0]], [1.28, [0, 0, -22]], [1.36, [0, 0, 6]], [1.46, [0, 0, -10]], [1.6, [0, 0, 0]], [4, [0, 0, 0]]] },
    ear_right: waveTrack('z', 3, 4),
    tail: waveTrack('y', 14, 2, { length: 4 }),
    neck: waveTrack('z', 3, 4, { phase: 0.25 }),
  });
  b.anim('walk', CYCLE, {
    ...gaitTracks(legs, { speed: SPEED, cycle: CYCLE, duty: 0.6, lift: 1.2 }),
    tail: waveTrack('y', 22, CYCLE, { phase: 0.25 }),
    ear_left: waveTrack('z', 8, CYCLE), ear_right: waveTrack('z', 8, CYCLE, { phase: 0.5 }),
    neck: waveTrack('z', 3, CYCLE),
  });
  b.anim('happy', 2, {
    neck: { rotation: [[0, [0, 0, 0]], [0.25, [0, 0, 16]], [1.6, [0, 0, 16]], [1.9, [0, 0, 0]], [2, [0, 0, 0]]] },
    eyes: { scale: [[0, [1, 1, 1]], [0.2, [1, 0.5, 1]], [1.7, [1, 0.5, 1]], [1.9, [1, 1, 1]], [2, [1, 1, 1]]] },
    ear_left: waveTrack('z', 14, 0.5, { length: 2 }), ear_right: waveTrack('z', 14, 0.5, { phase: 0.5, length: 2 }),
    tail: waveTrack('y', 30, 0.4, { length: 2 }),
  });
}
