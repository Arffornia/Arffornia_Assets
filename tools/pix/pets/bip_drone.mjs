// Bip, the cargo drone (pet, flier): a station quadcopter with a round orange body, one big camera eye under an
// orange visor, an ivory belly, a short antenna, and four thin gunmetal ducts with ivory blades on brass X arms. Opposite rotor pairs
// turn in opposite directions. Personality: it glances around and sways its antenna; `curious` raises the visor,
// turns the eye from side to side and bobs faster.
// Ability: item magnet, a cargo drone fetching loose items. Fit sheet: bip_drone.fit.md.
import { mat } from '../../wardrobe/paint.mjs';
import { spinTrack, waveTrack } from '../../wardrobe/gait.mjs';

const D = 5.5; // rotor centres at (±D, ±D)
const ROTORS = [
  { id: 'ne', at: [-D, -D], dir: 1 }, { id: 'sw', at: [D, D], dir: 1 },
  { id: 'nw', at: [D, -D], dir: -1 }, { id: 'se', at: [-D, D], dir: -1 },
];

export const meta = {
  kind: 'pet', title: 'Bip, the cargo drone', atlasMin: 64,
  note: 'A station quadcopter with one big curious eye; it hovers at your shoulder.',
  earn: 'First Space Elevator delivery.',
  fr: { title: 'Bip, le drone cargo', note: 'Un quadricoptère de la station avec un grand œil curieux ; il flotte à hauteur d\'épaule.', earn: 'Première livraison par l\'ascenseur spatial.', ability: 'Aimant : attire vers toi les objets au sol dans un rayon de 3 blocs, chaque seconde.' },
  ability: { id: 'magnet', radius: 3, intervalS: 1, fits: 'A cargo drone fetches loose cargo: Bip pulls dropped items within 3 blocks to you.' },
  gait: { flies: true },
  joints: {
    hover: { type: 'prismatic', axis: 'y', min: -1, max: 1 },
    eye: { type: 'revolute', axis: 'y', min: -25, max: 25 },
    brow: { type: 'revolute', axis: 'z', min: -15, max: 15 },
    antenna: { type: 'revolute', axis: 'z', min: -20, max: 20 },
    ...Object.fromEntries(ROTORS.map((r) => [`rotor_${r.id}`, { type: 'revolute', axis: 'y', spin: true }])),
  },
};

export function build(b) {
  const body = mat('sig', {
    side(d) { d.hline(0, d.h - 1, d.w, 'gun', 3); if (d.face !== 'north') { d.rect(2, 1, d.w - 4, 2, 'gun', 2); d.hline(2, 1, d.w - 4, 'gun', 1); d.px(2, 2, 'enamel', 3); } },
    top(d) { if (d.face === 'up') d.panel(1, 1, d.w - 2, d.h - 2, 1); },
  }, { k: 3.8 });
  const shell = mat('sig', { top(d) { if (d.face === 'up') d.px(0, 0, 'sig', 6); } }, { k: 3.4, noise: 0 });
  const belly = mat('ivory', { down(d) { d.panel(0, 0, d.w, d.h, 1); } }, { k: 4.5, noise: 0 });
  const lens = mat('brass', {
    north(d) {
      d.outline(0, 0, d.w, d.h, 'brass', 4); d.hline(0, 0, d.w, 'brass', 6); d.hline(0, d.h - 1, d.w, 'brass', 2); d.vline(d.w - 1, 1, d.h - 2, 'brass', 3);
      d.rect(1, 1, 3, 3, 'enamel', 4); d.px(2, 2, 'gun', 0); d.px(3, 3, 'enamel', 2); d.px(2, 3, 'enamel', 3); d.px(3, 2, 'enamel', 3); d.px(1, 1, 'ivory', 7);
    },
  }, { k: 4, noise: 0 });
  const visor = mat('sig', { side(d) { d.hline(0, 0, d.w, 'sig', 5); } }, { k: 3, noise: 0 });
  const rod = mat('gun', { side(d) { d.vline(0, 0, d.h, 'gun', 6); } }, { k: 4, rim: 'none', noise: 0 });
  const tip = mat('sig', { all(d) { d.px(0, 0, 'sig', 6); } }, { k: 5, rim: 'none', noise: 0 });
  const arm = mat('brass', { all(d) { d.fill((x) => ['brass', d.face === 'down' ? 2 + (x % 5 === 2) : x % 5 === 2 ? 6 : 4]); } }, { k: 4, noise: 0 });
  const duct = mat('gun', { all(d) { d.fill((x) => ['gun', d.face === 'down' ? 5 - Math.floor(2 * x / d.w) : d.face === 'up' ? 7 - Math.floor(3 * x / d.w) : 6 - Math.floor(2 * x / d.w)]); } }, { k: 5, noise: 0 });
  const hub = mat('brass', { top(d) { d.px(0, 0, 'brass', 7); } }, { k: 5, rim: 'none', noise: 0 });
  const blade = mat('ivory', { all(d) { d.px(0, 0, 'ivory', 7); d.px(d.w - 1, 0, 'ivory', 4); } }, { k: 5.5, rim: 'none', noise: 0 });

  b.group('pet_root', [0, 0, 0], () => {
    b.group('hover', [0, 13, 0], () => {
      b.box('body', [-3, 10, -3], [3, 15, 3], body);
      b.box('shell', [-2, 15, -2], [2, 16, 2], shell);
      b.box('belly', [-2, 9, -2], [2, 10, 2], belly);
      b.group('eye', [0, 12.5, -3], () => {
        b.box('eye_lens', [-2.5, 10, -4], [2.5, 15, -3], lens);
      });
      b.group('brow', [0, 15, -3.5], () => {
        b.box('visor', [-3, 15, -4.5], [3, 16, -2], visor);
      });
      b.group('antenna', [1, 16, 1], () => {
        b.box('antenna_rod', [0.5, 16, 0.5], [1.5, 18, 1.5], rod);
        b.box('antenna_tip', [0.5, 18, 0.5], [1.5, 19, 1.5], tip);
      });
      b.box('arm_a', [-7, 12, -0.5], [7, 13, 0.5], arm, { origin: [0, 12.5, 0], rotation: [0, 45, 0] });
      b.box('arm_b', [-7, 12, -0.5], [7, 13, 0.5], arm, { origin: [0, 12.5, 0], rotation: [0, -45, 0] });
      for (const r of ROTORS) {
        const [x, z] = r.at;
        b.box(`duct_${r.id}_n`, [x - 2.5, 13, z - 2.5], [x + 2.5, 14, z - 1.5], duct);
        b.box(`duct_${r.id}_s`, [x - 2.5, 13, z + 1.5], [x + 2.5, 14, z + 2.5], duct);
        b.box(`duct_${r.id}_e`, [x + 1.5, 13, z - 1.5], [x + 2.5, 14, z + 1.5], duct);
        b.box(`duct_${r.id}_w`, [x - 2.5, 13, z - 1.5], [x - 1.5, 14, z + 1.5], duct);
        b.box(`hub_${r.id}`, [x - 0.5, 12, z - 0.5], [x + 0.5, 13, z + 0.5], hub);
        b.group(`rotor_${r.id}`, [x, 13, z], () => {
          b.box(`blade_${r.id}_a`, [x - 1.5, 13, z - 0.5], [x + 1.5, 14, z + 0.5], blade);
          b.box(`blade_${r.id}_b`, [x - 0.5, 13, z - 1.5], [x + 0.5, 14, z + 1.5], blade);
        });
      }
    });
  });

  // 2 s loop: a gentle hover bob, rotors 4 turns a second, opposite pairs counter-rotating, the eye glances around
  const rotors = (len) => Object.fromEntries(ROTORS.map((r) => [`rotor_${r.id}`, spinTrack('y', 4 * len * r.dir, len)]));
  b.anim('idle', 2, {
    hover: waveTrack('y', 0.5, 2, { channel: 'position' }),
    eye: { rotation: [[0, [0, 0, 0]], [0.5, [0, 0, 0]], [0.7, [0, 20, 0]], [1.1, [0, 20, 0]], [1.3, [0, -15, 0]], [1.6, [0, -15, 0]], [1.8, [0, 0, 0]], [2, [0, 0, 0]]] },
    antenna: waveTrack('z', 8, 1, { length: 2 }),
    ...rotors(2),
  });
  b.anim('curious', 2, {
    hover: waveTrack('y', 0.7, 0.5, { channel: 'position', length: 2 }),
    brow: { rotation: [[0, [0, 0, 0]], [0.2, [0, 0, 12]], [1.6, [0, 0, 12]], [1.8, [0, 0, 0]], [2, [0, 0, 0]]] },
    eye: { rotation: [[0, [0, 0, 0]], [0.3, [0, -22, 0]], [0.8, [0, -22, 0]], [1.1, [0, 22, 0]], [1.6, [0, 22, 0]], [1.9, [0, 0, 0]], [2, [0, 0, 0]]] },
    antenna: waveTrack('z', 16, 0.25, { length: 2 }),
    ...rotors(2),
  });
}
