// Bip, the cargo drone (pet, flier): a station quadcopter with an orange shell and a teal eye, carrying a
// little crate on a short line that swings when Bip starts or stops. Rotor pairs turn in opposite directions.
// Ability: item magnet, a cargo drone fetching loose items. Fit sheet: bip_drone.fit.md.
import { registerHouse } from '../../wardrobe/palette.mjs';
import { spinTrack, waveTrack } from '../../wardrobe/gait.mjs';

const ROTORS = [
  { id: 'east', at: [4.5, 0], dir: 1 }, { id: 'west', at: [-4.5, 0], dir: 1 },
  { id: 'north', at: [0, -4.5], dir: -1 }, { id: 'south', at: [0, 4.5], dir: -1 },
];

export const meta = {
  kind: 'pet', title: 'Bip, the cargo drone', atlasMin: 64,
  note: 'A station quadcopter that hovers at your shoulder with a crate on a line.',
  earn: 'First Space Elevator delivery.',
  fr: { title: 'Bip, le drone cargo', note: 'Un quadricoptère de la station qui flotte à hauteur d\'épaule, une caisse au bout d\'un filin.', earn: 'Première livraison par l\'ascenseur spatial.', ability: 'Aimant : attire vers toi les objets au sol dans un rayon de 3 blocs, chaque seconde.' },
  ability: { id: 'magnet', radius: 3, intervalS: 1, fits: 'A cargo drone fetches loose cargo: Bip pulls dropped items within 3 blocks to you.' },
  gait: { flies: true },
  joints: {
    hover: { type: 'prismatic', axis: 'y', min: -1, max: 1 },
    ...Object.fromEntries(ROTORS.map((r) => [`rotor_${r.id}`, { type: 'revolute', axis: 'y', spin: true }])),
  },
  dangles: [{ bone: 'crate_line', axis: 'x', length: 2.5, stiffness: 30, damping: 8, min: -30, max: 30, restitution: 0.3 }],
};

export function build(b, P) {
  registerHouse(P);
  const { mat } = P;
  const core = mat('gun', { side(d) { d.plate(0, 0, d.w, d.h, 'gun'); }, top(d) { d.rings(0, 0, d.w, d.h, [['gun', 1]]); } });
  const shell = mat('sig', { north(d) { d.rect(0, 0, d.w, d.h, 'sig', 2); d.rect(0, 0, 2, 1, 'lamp', 4); }, side(d) { d.rect(0, 0, d.w, d.h, 'sig', 3); d.hline(0, d.h - 1, d.w, 'sig', 1); }, top(d) { d.plate(0, 0, d.w, d.h, 'sig'); } });
  const arm = mat('gun', { all(d) { d.fill((x, y) => ['gun', (x + y) % 3 ? 2 : 3]); } }, { clean: true });
  const hub = mat('gun', { all(d) { d.fill((x, y) => ['gun', y === 0 ? 4 : 3]); } }, { clean: true });
  const blade = mat('enamel', { all(d) { d.fill((x) => ['enamel', x === 0 || x === d.w - 1 ? 4 : 2]); } }, { clean: true });
  const line = mat('gun', { all(d) { d.fill(() => ['gun', 1]); } }, { clean: true });
  const crate = mat('plum', { side(d) { d.rings(0, 0, d.w, d.h, [['plum', 1]]); d.hline(0, d.h >> 1, d.w, 'sig', 3); }, top(d) { d.rings(0, 0, d.w, d.h, [['plum', 1]]); } });

  b.group('pet_root', [0, 0, 0], () => {
    b.group('hover', [0, 10, 0], () => {
      b.box('core', [-2, 9, -2], [2, 11, 2], core);
      b.box('shell', [-2, 11, -2], [2, 12, 2], shell);
      b.box('arm_x', [-4, 10, -0.5], [4, 11, 0.5], arm);
      b.box('arm_z', [-0.5, 10, -4], [0.5, 11, 4], arm);
      for (const r of ROTORS) {
        const [x, z] = r.at;
        b.box(`hub_${r.id}`, [x - 0.5, 10, z - 0.5], [x + 0.5, 12, z + 0.5], hub);
        b.group(`rotor_${r.id}`, [x, 12, z], () => {
          b.box(`blade_${r.id}`, [x - 2, 12, z - 0.5], [x + 2, 13, z + 0.5], blade);
        });
      }
      b.group('crate_line', [0, 9, 0], () => {
        b.box('line', [-0.5, 8, -0.5], [0.5, 9, 0.5], line);
        b.box('crate', [-1.5, 5, -1.5], [1.5, 8, 1.5], crate);
      });
    });
  });

  // 1 s loop: a gentle hover bob, rotors 4 turns a second, opposite pairs counter-rotating
  b.anim('idle', 1, {
    hover: waveTrack('y', 0.5, 1, { channel: 'position' }),
    ...Object.fromEntries(ROTORS.map((r) => [`rotor_${r.id}`, spinTrack('y', 4 * r.dir, 1)])),
  });
}
