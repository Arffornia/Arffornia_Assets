// Capsule Pup (pet, walker): a robot dog whose body is a little Space Elevator capsule, orange hull with a
// teal enamel window band, four two-segment robot legs, an antenna that wags. Legs are solved by IK (gait.mjs) so the
// planted feet do not slide. Ability: soft landing, like a capsule coming down the tether. Fit sheet:
// capsule_pup.fit.md.
import { registerHouse } from '../../wardrobe/palette.mjs';
import { gaitTracks, standAngles, waveTrack } from '../../wardrobe/gait.mjs';

const H = 5, L1 = 3, L2 = 3; // hip height, thigh, shin (px)
const SPEED = 16, CYCLE = 0.5; // nominal walk: 1 block/s, one trot cycle per 0.5 s; the mod scales playback by speed
const LEGS = [
  { id: 'fl', x: 1.5, z: -2.5, phase: 0 }, { id: 'br', x: -1.5, z: 2.5, phase: 0 },
  { id: 'fr', x: -1.5, z: -2.5, phase: 0.5 }, { id: 'bl', x: 1.5, z: 2.5, phase: 0.5 },
];

export const meta = {
  kind: 'pet', title: 'Capsule Pup', atlasMin: 64,
  note: 'A robot dog built from a Space Elevator capsule. Trots after you, wags its antenna.',
  earn: 'Stage 1 completed.',
  fr: { title: 'Chiot capsule', note: 'Un chien robot fait d\'une capsule d\'ascenseur spatial. Il trotte derrière toi et remue son antenne.', earn: 'Étape 1 terminée.', ability: 'Atterrissage en douceur : annule les dégâts d\'une chute jusqu\'à 10 blocs, une fois toutes les 30 s.' },
  ability: { id: 'soft_landing', maxBlocks: 10, cooldownS: 30, fits: 'Capsules are built to come down the tether gently: the pup cancels the damage of one fall up to 10 blocks every 30 s.' },
  gait: { anim: 'walk', speed: SPEED, feet: LEGS.map((l) => `shin_${l.id}`) },
  joints: {
    head: { type: 'revolute', axis: 'x', min: -10, max: 10 },
    antenna: { type: 'revolute', axis: 'z', min: -20, max: 20 },
    tail: { type: 'revolute', axis: 'y', min: -25, max: 25 },
    ...Object.fromEntries(LEGS.flatMap((l) => [[`thigh_${l.id}`, { type: 'revolute', axis: 'x', min: -60, max: 60 }], [`shin_${l.id}`, { type: 'revolute', axis: 'x', min: -70, max: 70 }]])),
  },
};

export function build(b, P) {
  registerHouse(P);
  const { mat } = P;
  const hull = mat('sig', {
    side(d) { d.rings(0, 0, d.w, d.h, [['sig', 1]]); d.rect(1, 1, d.w - 2, 1, 'enamel', 2); for (let x = 2; x < d.w - 1; x += 3) d.px(x, 1, 'enamel', 4); d.hline(1, d.h - 2, d.w - 2, 'plum', 2); },
    top(d) { d.rings(0, 0, d.w, d.h, [['sig', 1]]); d.px(d.w >> 1, d.h >> 1, 'gun', 1); },
  });
  const cap = mat('plum', { all(d) { d.plate(0, 0, d.w, d.h, 'plum'); } });
  const headMat = mat('sig', {
    north(d) { d.rect(0, 0, d.w, d.h, 'gun', 2); d.px(0, 1, 'lamp', 4); d.px(d.w - 1, 1, 'lamp', 4); d.hline(0, d.h - 1, d.w, 'gun', 1); },
    side(d) { d.rings(0, 0, d.w, d.h, [['sig', 1]]); },
  });
  const legMat = mat('gun', { side(d) { d.fill((x, y) => ['gun', x === 0 ? 3 : 2]); d.px(0, 0, 'gun', 4); } }, { clean: true });
  const footMat = mat('plum', { all(d) { d.fill((x, y) => ['plum', y === d.h - 1 ? 1 : 2]); } }, { clean: true });
  const antennaMat = mat('gun', { all(d) { d.fill((x, y) => ['gun', 3]); } }, { clean: true });
  const tipMat = mat('lamp', {}, { flat: true });

  const legs = [];
  b.group('pet_root', [0, 0, 0], () => {
    b.group('body', [0, H, 0], () => {
      b.box('hull', [-2, H, -4], [2, H + 4, 3], hull);
      b.box('hull_cap', [-1.5, H + 0.5, 3], [1.5, H + 3.5, 4], cap);
      b.group('head', [0, H + 3, -4], () => {
        b.box('head_box', [-1.5, H + 2, -7], [1.5, H + 5, -4], headMat);
        b.group('antenna', [0, H + 5, -5.5], () => {
          b.box('antenna_rod', [-0.5, H + 5, -6], [0.5, H + 8, -5], antennaMat);
          b.box('antenna_tip', [-0.5, H + 8, -6], [0.5, H + 9, -5], tipMat);
        });
      });
      b.group('tail', [0, H + 3, 4], () => {
        b.box('tail_rod', [-0.5, H + 2.5, 4], [0.5, H + 3.5, 7], antennaMat);
      });
      // legs: modelled straight down from the hip, bent in the bind pose so the foot stands under the hip
      for (const l of LEGS) {
        const knee = 'back', rest = standAngles(H, L1, L2, knee);
        b.group(`thigh_${l.id}`, [l.x, H, l.z], () => {
          b.box(`thigh_${l.id}_box`, [l.x - 0.5, H - L1, l.z - 0.5], [l.x + 0.5, H, l.z + 0.5], legMat);
          b.group(`shin_${l.id}`, [l.x, H - L1, l.z], () => {
            b.box(`shin_${l.id}_box`, [l.x - 0.5, H - L1 - L2 + 1, l.z - 0.5], [l.x + 0.5, H - L1, l.z + 0.5], legMat);
            b.box(`foot_${l.id}`, [l.x - 0.5, H - L1 - L2, l.z - 0.5], [l.x + 0.5, H - L1 - L2 + 1, l.z + 0.5], footMat);
          }, [rest.shin, 0, 0]);
        }, [rest.thigh, 0, 0]);
        legs.push({ thigh: `thigh_${l.id}`, shin: `shin_${l.id}`, H, L1, L2, phase: l.phase, knee });
      }
    });
  });

  b.anim('idle', 2, {
    head: waveTrack('x', 4, 2),
    antenna: waveTrack('z', 12, 1),
    tail: waveTrack('y', 15, 1, { phase: 0.25 }),
  });
  b.anim('walk', CYCLE, {
    ...gaitTracks(legs, { speed: SPEED, cycle: CYCLE, duty: 0.6, lift: 1.2 }),
    antenna: waveTrack('z', 10, CYCLE),
    tail: waveTrack('y', 20, CYCLE, { phase: 0.25 }),
  });
}
