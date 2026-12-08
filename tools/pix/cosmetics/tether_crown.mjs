// Tether Crown (head slot): a brass crown with teal enamel gems, pylon points and an orange-gem crest at the front,
// and a small space elevator on top: a terminal on the crown's floor, a light tether, and the counterweight station
// turning slowly. A capsule climbs the tether, docks inside the station, and
// a new one rises from the terminal while the first is hidden. Fit sheet: tether_crown.fit.md.
import { mat } from '../../wardrobe/paint.mjs';
import { spinTrack } from '../../wardrobe/gait.mjs';

export const meta = {
  kind: 'cosmetic', slot: 'head', title: 'Tether Crown', atlasMin: 64,
  note: 'A brass crown with pylon points; a capsule climbs a tiny space elevator above your head and docks at the counterweight station.',
  earn: 'First Space Elevator delivery (achievement).',
  fit: { helmet: 'hide' },
  fr: { title: 'Couronne d\'ascenseur', note: 'Une couronne de laiton aux pointes en pylônes ; une capsule grimpe un minuscule ascenseur spatial au-dessus de ta tête et s\'amarre à la station de contrepoids.', earn: 'Première livraison par l\'ascenseur spatial (succès).' },
  joints: {
    station: { type: 'revolute', axis: 'y', spin: true },
    capsule: { type: 'free', respawn: true, why: 'the capsule climbs, docks inside the station, and a new one rises from the terminal while the first is hidden' },
  },
};

export function build(b) {
  const band = mat('brass', {
    side(d) {
      d.fill((x, y) => (y === 0 ? ['brass', x % 4 === 1 ? 7 : 6] : y === 1 ? ['enamel', x % 3 === 0 ? 5 : 4] : ['brass', x % 4 === 3 ? 2 : 3]));
    },
    top(d) { d.fill((x, y) => ['brass', d.face === 'up' ? ((x + y) % 3 ? 5 : 6) : ((x + y) % 3 ? 1 : 2)]); },
  }, { k: 4, noise: 0, rim: 'none' });
  const inner = mat('brass', { top(d) { d.fill((x, y) => ['brass', (x * 3 + y * 5) % 7 ? 2 : 3]); d.outline(0, 0, d.w, d.h, 'brass', 1); } }, { rim: 'none', noise: 0 });
  const point = mat('brass', { side(d) { d.fill((x, y) => ['brass', y === 0 ? 6 : y === d.h - 1 ? 3 : x === 0 ? 5 : 4]); }, top(d) { d.px(0, 0, 'brass', d.face === 'up' ? 7 : 3); } }, { k: 5, rim: 'none', noise: 0 });
  const crest = mat('brass', {
    north(d) { d.outline(0, 0, d.w, d.h, 'brass', 3); d.hline(0, 0, d.w, 'brass', 6); d.px(1, 0, 'brass', 7); d.rect(1, 1, 2, 2, 'hot', 1); d.px(1, 1, 'hot', 2); },
  }, { k: 4, noise: 0 });
  const terminal = mat('gun', {
    side(d) { d.hline(0, 0, d.w, 'gun', 6); if (d.face === 'north') d.vline(d.w >> 1, 1, d.h - 1, 'gun', 0); },
    top(d) { d.fill((x, y) => ['ivory', d.face === 'up' ? 6 - ((x + y) % 2) : 3]); },
  }, { k: 4, noise: 0 });
  const cable = mat('ivory', { side(d) { d.fill((x, y) => ['ivory', y % 3 ? 5 : 7]); } }, { rim: 'none', noise: 0 });
  const station = mat('ivory', {
    side(d) { d.fill((x) => ['ivory', x === 0 ? 5 : x === d.w - 1 ? 2 : 4]); d.px(d.w >> 1, 0, 'sig', 5); },
    top(d) { if (d.face === 'up') { d.fill((x, y) => ['ivory', (x === 0 || y === 0) ? 5 : 4]); d.px(d.w >> 1, d.h >> 1, 'sig', 5); } else d.fill(() => ['gun', 2]); },
  }, { k: 4.6, noise: 0 });
  const capsuleMat = mat('enamel', { side(d) { d.hline(0, 0, d.w, 'enamel', 6); d.px(0, 0, 'ivory', 7); } }, { k: 4, rim: 'none', noise: 0 });

  b.group('head_root', [0, 24, 0], () => {
    // the band sits 1 px outside the head, where a helmet's shell is (fit.helmet "hide")
    b.box('band_front', [-5, 30, -5], [5, 33, -4], band);
    b.box('band_back', [-5, 30, 4], [5, 33, 5], band);
    b.box('band_left', [4, 30, -4], [5, 33, 4], band);
    b.box('band_right', [-5, 30, -4], [-4, 33, 4], band);
    for (const [x, z] of [[-5, -5], [4, -5], [-5, 4], [4, 4]]) b.box(`point_${x < 0 ? 'r' : 'l'}${z < 0 ? 'f' : 'b'}`, [x, 33, z], [x + 1, 37, z + 1], point);
    b.box('point_back', [-0.5, 33, 4], [0.5, 35, 5], point);
    b.box('point_left', [4, 33, -0.5], [5, 35, 0.5], point);
    b.box('point_right', [-5, 33, -0.5], [-4, 35, 0.5], point);
    b.box('crest', [-2, 31, -6], [2, 35, -5], crest);
    // the crown's floor hides the hair; the elevator stands on it
    b.box('floor', [-4, 32, -4], [4, 33, 4], inner, { hide: ['north', 'south', 'east', 'west', 'down'] });
    b.box('terminal', [-1, 33, -1], [1, 35, 1], terminal);
    b.box('cable', [-0.5, 35, -0.5], [0.5, 41, 0.5], cable);
    b.group('station', [0, 41, 0], () => {
      b.box('station_body', [-2, 41, -2], [2, 42, 2], station);
    });
    b.group('capsule', [0, 35, 0], () => {
      b.box('capsule_body', [-1, 35, -1], [1, 36, 1], capsuleMat);
    });
  });

  // 4 s loop: wait at the terminal, climb 0.4-3.3 s, dock inside the station (hidden), respawn inside the terminal
  // while scaled to nothing, rise out of it 3.4-3.8 s
  b.anim('idle', 4, {
    station: spinTrack('y', 1, 4),
    capsule: {
      position: [[0, [0, 0, 0]], [0.4, [0, 0, 0]], [3.3, [0, 5, 0]], [3.32, [0, 5, 0]], [3.36, [0, -1, 0]], [3.4, [0, -1, 0]], [3.8, [0, 0, 0]], [4, [0, 0, 0]]],
      scale: [[0, [1, 1, 1]], [3.3, [1, 1, 1]], [3.32, [0.04, 0.04, 0.04]], [3.38, [0.04, 0.04, 0.04]], [3.8, [1, 1, 1]], [4, [1, 1, 1]]],
    },
  });
}
