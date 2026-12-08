// Tether Crown (head slot): a brass circlet with a tiny space elevator on top. A capsule climbs the
// cable from the ground station on the crown to the counterweight station, enters it, and a new one
// rises from the ground station. Fit sheet: tether_crown.fit.md.
import { registerHouse } from '../../wardrobe/palette.mjs';
import { spinTrack } from '../../wardrobe/gait.mjs';

export const meta = {
  kind: 'cosmetic', slot: 'head', title: 'Tether Crown', atlasMin: 32,
  note: 'A capsule climbs a tiny space elevator above your head and docks at the counterweight station.',
  earn: 'First Space Elevator delivery (achievement).',
  fit: { helmet: 'hide' },
  fr: { title: 'Couronne d\'ascenseur', note: 'Une capsule grimpe un minuscule ascenseur spatial au-dessus de ta tête et s\'amarre à la station de contrepoids.', earn: 'Première livraison par l\'ascenseur spatial (succès).' },
  joints: {
    station: { type: 'revolute', axis: 'y', spin: true },
    capsule: { type: 'free', respawn: true, why: 'the capsule climbs, docks inside the station, and a new one rises from the ground station while the first is hidden' },
  },
};

export function build(b, P) {
  registerHouse(P);
  const { mat } = P;
  const brass = mat('brass', { side(d) { d.hline(0, 0, d.w, 'brass', 4); d.hline(0, d.h - 1, d.w, 'brass', 1); for (let x = 1; x < d.w; x += 3) d.px(x, 1, 'brass', 3); } });
  const gem = mat('hot', {}, { flat: true });
  const base = mat('plum', { side(d) { d.plate(0, 0, d.w, d.h, 'plum'); d.px(d.w >> 1, 1, 'lamp', 3); }, top(d) { d.rings(0, 0, d.w, d.h, [['plum', 1], ['gun', 2]]); } });
  const cable = mat('gun', { all(d) { d.fill((x, y) => ['gun', y % 2 ? 3 : 1]); } }, { clean: true });
  const station = mat('sig', { side(d) { d.plate(0, 0, d.w, d.h, 'sig'); d.px(1, 1, 'lamp', 4); }, top(d) { d.plate(0, 0, d.w, d.h, 'sig'); d.px(d.w >> 1, d.h >> 1, 'gun', 1); } });
  const panel = mat('enamel', { all(d) { d.fill((x, y) => ['enamel', (x + y) % 2 ? 2 : 3]); d.rings(0, 0, d.w, d.h, [['gun', 1]]); } }, { clean: true });
  const capsuleMat = mat('sig', { side(d) { d.rect(0, 0, d.w, d.h, 'sig', 3); d.hline(0, 0, d.w, 'sig', 4); d.rect(0, 1, d.w, 1, 'lamp', 3); d.hline(0, d.h - 1, d.w, 'gun', 2); } }, { clean: true });

  b.group('head_root', [0, 24, 0], () => {
    // circlet: four bars just outside the head (the helmet is hidden while it is worn: fit.helmet "hide")
    b.box('circlet_front', [-5, 30, -5], [5, 32, -4], brass);
    b.box('circlet_back', [-5, 30, 4], [5, 32, 5], brass);
    b.box('circlet_left', [4, 30, -4], [5, 32, 4], brass);
    b.box('circlet_right', [-5, 30, -4], [-4, 32, 4], brass);
    b.box('gem', [-1, 30, -6], [1, 32, -5], gem);
    // ground station on the crown, the cable, the counterweight station
    b.box('ground_station', [-2, 32, -2], [2, 34, 2], base);
    b.box('cable', [-0.5, 34, -0.5], [0.5, 40, 0.5], cable);
    b.group('station', [0, 40, 0], () => {
      b.box('station_body', [-2, 40, -2], [2, 42, 2], station);
      b.box('panel_left', [2, 40.5, -1], [4, 41.5, 1], panel);
      b.box('panel_right', [-4, 40.5, -1], [-2, 41.5, 1], panel);
    });
    b.group('capsule', [0, 34, 0], () => {
      b.box('capsule_body', [-1, 34, -1], [1, 36, 1], capsuleMat);
    });
  });

  // 4 s loop: wait at the ground station, climb 0.4-3.3 s, dock inside the counterweight (hidden), respawn
  // under the ground station's lid while scaled to nothing, rise out of it 3.4-3.8 s
  b.anim('idle', 4, {
    station: spinTrack('y', 1, 4),
    capsule: {
      position: [[0, [0, 0, 0]], [0.4, [0, 0, 0]], [3.3, [0, 6, 0]], [3.32, [0, 6, 0]], [3.36, [0, 0, 0]], [4, [0, 0, 0]]],
      scale: [[0, [1, 1, 1]], [3.3, [1, 1, 1]], [3.32, [0.04, 0.04, 0.04]], [3.38, [0.04, 0.04, 0.04]], [3.8, [1, 1, 1]], [4, [1, 1, 1]]],
    },
  });
}
