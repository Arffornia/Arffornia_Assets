// Cargo Frame (back slot): a courier's pack frame from the orbital station, gunmetal rails over the
// shoulders, two crates strapped on, a third hanging from the top rail that swings when you start, stop
// or turn, and an orange beacon turning on the right rail. Fit sheet: cargo_frame.fit.md.
import { registerHouse } from '../../wardrobe/palette.mjs';
import { spinTrack } from '../../wardrobe/gait.mjs';

export const meta = {
  kind: 'cosmetic', slot: 'back', title: 'Cargo Frame', atlasMin: 64,
  note: 'A courier frame with strapped crates; the top crate swings on its hook as you move.',
  earn: 'Courier title (10 Space Elevator deliveries).',
  fr: { title: 'Cadre de fret', note: 'Un cadre de coursier avec des caisses sanglées ; la caisse du haut se balance sur son crochet quand tu bouges.', earn: 'Titre Coursier (10 livraisons par l\'ascenseur spatial).' },
  joints: { beacon: { type: 'revolute', axis: 'y', spin: true } },
  // the hanging crate swings out backwards (negative x) up to 35°; forwards it meets the body's jacket at 6°
  dangles: [{ bone: 'crate_swing', axis: 'x', length: 3, stiffness: 0, damping: 5, min: -35, max: 6, restitution: 0.25 }],
};

export function build(b, P) {
  registerHouse(P);
  const { mat } = P;
  const rail = mat('gun', { side(d) { d.fill((x, y) => ['gun', x === 0 ? 3 : x === d.w - 1 ? 1 : 2]); d.rivets(0, 1, d.h - 2, 'gun', { dir: 'v', step: 4 }); } });
  // a buckle painted on the strap (a real buckle cube would stick out of the chest)
  const strap = mat('plum', { all(d) { d.fill((x, y) => ['plum', y % 4 === 0 ? 1 : x === 0 ? 3 : 2]); if (d.h >= 6) { d.px(0, 3, 'gun', 4); d.px(0, 4, 'gun', 3); } } }, { clean: true });
  const hookMat = mat('gun', { all(d) { d.rings(0, 0, d.w, d.h, [['gun', 4]]); } }, { clean: true });
  const crate = (ramp) => mat(ramp, {
    side(d) { d.rings(0, 0, d.w, d.h, [[ramp, 1]]); for (let i = 1; i < d.w - 1; i++) d.px(i, i * (d.h - 1) / (d.w - 1) | 0, ramp, 4); d.hline(0, d.h >> 1, d.w, 'gun', 2); },
    top(d) { d.rings(0, 0, d.w, d.h, [[ramp, 1]]); d.hline(0, d.h >> 1, d.w, 'gun', 2); },
  });
  const beaconMat = mat('hot', { side(d) { d.rect(0, 0, d.w, d.h, 'hot', 2); d.px(0, 0, 'hot', 4); d.vline(d.w - 1, 0, d.h, 'gun', 1); } }, { clean: true });

  // Everything stays under the shoulder line (y 22): above it the head sweeps the back when the player looks up.
  b.group('back_root', [0, 24, 0], () => {
    // two rails a hair behind the jacket layer, a top and a bottom cross rail
    b.box('rail_left', [2, 12, 2], [3, 22, 3], rail);
    b.box('rail_right', [-3, 12, 2], [-2, 22, 3], rail);
    b.box('cross_top', [-2, 21, 2], [2, 22, 3], rail);
    b.box('cross_low', [-2, 12, 2], [2, 13, 3], rail);
    // chest straps on the jacket layer (the head covers the top of the shoulders: nothing can pass there)
    b.box('strap_left', [2, 16, -3], [3, 24, -2], strap);
    b.box('strap_right', [-3, 16, -3], [-2, 24, -2], strap);
    // strapped crates, the beacon on the small one
    b.box('crate_low', [-3, 12, 3], [0, 15, 6], crate('sig'));
    b.box('crate_small', [0, 12, 3], [3, 14, 5], crate('enamel'));
    b.group('beacon', [2.5, 14, 4], () => {
      b.box('beacon_lamp', [1.5, 14, 3], [3.5, 16, 5], beaconMat);
    });
    // the top crate hangs from a hook under the top rail and swings out backwards
    b.box('hook', [-0.5, 20, 3], [0.5, 21, 4], hookMat);
    b.group('crate_swing', [0, 20.5, 3.5], () => {
      b.box('swing_strap', [-0.5, 19, 3], [0.5, 20, 4], strap);
      b.box('crate_top', [-1.5, 16, 3], [1.5, 19, 6], crate('plum'));
    });
  });

  b.anim('idle', 2, { beacon: spinTrack('y', 1, 2) });
}
