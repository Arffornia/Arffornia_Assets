// Cargo Frame (back slot): a courier's pack frame from the orbital station. A riveted gunmetal back plate with two
// rails, a plank crate with brass corner brackets as the main mass, a centred ivory gas canister with an orange band
// and a turning beacon on top, and a courier tag hanging on the crate that swings when you start, stop or turn.
// Leather chest straps with brass buckles. Fit sheet: cargo_frame.fit.md.
import { mat } from '../../wardrobe/paint.mjs';
import { spinTrack } from '../../wardrobe/gait.mjs';

export const meta = {
  kind: 'cosmetic', slot: 'back', title: 'Cargo Frame', atlasMin: 64,
  note: 'A courier frame with a strapped crate, a gas canister and its beacon; the parcel on the boom swings as you move.',
  earn: 'Courier title (10 Space Elevator deliveries).',
  fr: { title: 'Cadre de fret', note: 'Un cadre de coursier avec une caisse sanglée, une bouteille de gaz et son gyrophare ; le colis au bout de la potence se balance quand tu bouges.', earn: 'Titre Coursier (10 livraisons par l\'ascenseur spatial).' },
  joints: { beacon: { type: 'revolute', axis: 'y', spin: true } },
  // the tag hangs 0.5 px off the crate's back face: it swings out backwards (negative x) and meets the crate at 10°
  dangles: [{ bone: 'tag_swing', axis: 'x', length: 2, stiffness: 0, damping: 7, min: -25, max: 10, restitution: 0.25 }],
};

export function build(b) {
  const plate = mat('gun', {
    south(d) { d.rivets(0, 0, d.h, { dir: 'v', step: 3, phase: 1 }); d.rivets(d.w - 1, 0, d.h, { dir: 'v', step: 3, phase: 1 }); d.seamH(1, 6, d.w - 2); },
  }, { k: 5, noise: 0.02 });
  const rail = mat('brass', { side(d) { d.fill((x, y) => ['brass', x === 0 ? 6 : 4]); d.px(0, 2, 'brass', 7); d.px(0, d.h - 3, 'brass', 7); }, top(d) { if (d.face === 'up') d.px(0, 0, 'brass', 7); } }, { k: 4.5, noise: 0 });
  const crate = mat('leather', {
    side(d) {
      d.fill((x, y) => (y % 2 === 1 ? ['leather', 2] : (x + y * 3) % 5 === 0 ? ['leather', 4] : null));
      for (const [x, y, dx] of [[0, 0, 1], [d.w - 1, 0, -1], [0, d.h - 1, 1], [d.w - 1, d.h - 1, -1]]) { d.px(x, y, 'brass', y ? 3 : 6); if (d.w >= 6) d.px(x + dx, y, 'brass', y ? 2 : 4); }
    },
    top(d) { d.fill((x, y) => (x % 2 === 1 ? ['leather', d.face === 'up' ? 4 : 1] : null)); d.px(0, 0, 'brass', 6); d.px(d.w - 1, 0, 'brass', 5); d.px(0, d.h - 1, 'brass', 4); d.px(d.w - 1, d.h - 1, 'brass', 3); },
  }, { k: 5, noise: 0.03, rim: 'none' });
  const canister = mat('ivory', {
    side(d) { d.hline(0, 1, d.w, 'sig', 5); d.hline(0, 2, d.w, 'sig', 3); d.vline(0, 0, d.h, 'ivory', 6); d.px(0, 1, 'sig', 6); },
    top(d) { if (d.face === 'up') d.px(0, 0, 'ivory', 7); },
  }, { k: 4.4, rim: 'none', noise: 0 });
  const beaconMat = mat('hot', { all(d) { d.px(0, 0, 'hot', 3); } }, { flat: true, k: 3 });
  const cap = mat('gun', { all(d) { d.fill((x) => ['gun', x ? 4 : 6]); } }, { k: 4, noise: 0, rim: 'none' });
  const tag = mat('ivory', {
    south(d) { d.hline(0, 0, d.w, 'sig', 5); d.px(0, 1, 'gun', 2); d.px(1, 1, 'gun', 3); },

  }, { k: 5, noise: 0, rim: 'none' });
  const strap = mat('leather', { side(d) { if (d.face === 'north') { d.rect(0, 3, d.w, 2, 'brass', 4); d.px(0, 3, 'brass', 7); } d.vline(0, 0, d.h, 'leather', 5); } }, { k: 3.4, rim: 'none' });

  // Everything stays under the shoulder line (y 22) and within x ±3: above it the head sweeps the back when the
  // player looks up, and sprinting arms swing behind the body at x 4 to 8.
  b.group('back_root', [0, 24, 0], () => {
    b.box('back_plate', [-3, 12, 2], [3, 22, 3], plate);
    b.box('rail_left', [2, 12, 3], [3, 22, 4], rail);
    b.box('rail_right', [-3, 12, 3], [-2, 22, 4], rail);
    b.box('crate', [-3, 12, 3.5], [3, 17, 7.5], crate);
    b.box('canister', [-1, 17, 4.5], [1, 20, 6.5], canister);
    b.box('canister_cap', [-1, 20, 4.5], [1, 21, 6.5], cap);
    b.group('beacon', [0, 21, 5.5], () => {
      b.box('beacon_lamp', [-0.5, 21, 5], [0.5, 22, 6], beaconMat);
    });
    b.box('strap_left', [2, 16, -3], [3, 24, -2], strap);
    b.box('strap_right', [-3, 16, -3], [-2, 24, -2], strap);
    b.group('tag_swing', [1.5, 16.5, 8], () => {
      b.box('tag', [0.5, 14, 8], [2.5, 16, 9], tag);
    });
  });

  b.anim('idle', 2, { beacon: spinTrack('y', 1, 2) });
}
