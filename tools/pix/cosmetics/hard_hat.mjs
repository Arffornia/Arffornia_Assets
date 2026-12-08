// Engineer's Hard Hat (head slot), from concept c1-wardrobe H1: a rounded signal-orange hard hat with a raised centre
// ridge and a short visor, a brass headlamp with a warm lens at the front, teal-lensed brass goggles resting on the
// brim either side of it, and the goggle strap running round the shell. The shell is stepped (walls, a cap 1 px in,
// a crown 1 px in again) so it reads round. The lamp flickers on now and then. Fit sheet: hard_hat.fit.md.
import { mat } from '../../wardrobe/paint.mjs';

export const meta = {
  kind: 'cosmetic', slot: 'head', title: 'Engineer\'s Hard Hat', atlasMin: 64, concept: 'c1-wardrobe/H1', replaces: 'tether_crown',
  note: 'A signal-orange hard hat with a brass headlamp and teal goggles on the brim, for whoever keeps the line running.',
  earn: 'Build your first Smelter.',
  fit: { helmet: 'hide' },
  fr: { title: 'Casque d\'ingénieur', note: 'Un casque de chantier orange avec une lampe frontale en laiton et des lunettes turquoise posées sur la visière, pour qui fait tourner la ligne.', earn: 'Construire ton premier Smelter.' },
  joints: {
    goggles: { type: 'revolute', axis: 'x', min: -14, max: 14 },
  },
};

// The shell is painted in clean height bands, the same on every face so the stacked boxes read as one shell: a
// darker band above the strap, the base orange, a lighter band under the cap. Tops get a lit front-left edge.
// Roundness comes from the geometry (crossed boxes cut the corners), not from per-face shading.
const shellK = (wy) => (wy < 34 ? 5 : 6);
const shellSide = (d) => d.fill((x, y) => ['sig', shellK(d.y1 - ((y + 0.5) / d.h) * (d.y1 - d.y0))]);
const shellTop = (d, k) => d.fill((x, y) => ['sig', x === 0 ? k + 1 : y === d.h - 1 ? k - 1 : k]);

export function build(b) {
  const wall = mat('sig', {
    side(d) {
      shellSide(d);
      // the goggle strap: a 2-row gunmetal band, lit on top; a brass buckle at the back
      d.hline(0, d.h - 2, d.w, 'gun', 4);
      d.hline(0, d.h - 1, d.w, 'gun', 2);
      if (d.face === 'south' && d.w >= 8) { const c = (d.w >> 1) - 1; d.rect(c, d.h - 2, 2, 2, 'brass', 4); d.px(c, d.h - 2, 'brass', 6); d.px(c + 1, d.h - 1, 'brass', 3); }
    },
  }, { noise: 0, rim: 'none' });
  const cap = mat('sig', { side(d) { d.fill((x) => ['sig', x === 0 ? 6 : x === d.w - 1 ? 3 : 5]); }, top(d) { if (d.face === 'up') shellTop(d, 5); } }, { noise: 0, rim: 'none' });
  const crown = mat('sig', { side(d) { d.fill((x) => ['sig', x === 0 ? 6 : x === d.w - 1 ? 4 : 5]); }, top(d) { if (d.face === 'up') shellTop(d, 5); } }, { noise: 0, rim: 'none' });
  const ridge = mat('sig', {
    side(d) { d.fill((x, y) => ['sig', y === 0 ? 6 : x === d.w - 1 ? 3 : 4]); },
    top(d) { if (d.face === 'up') d.fill((x, y) => ['sig', x === 0 ? 6 : y % 3 === 0 ? 4 : 5]); },
  }, { noise: 0, rim: 'none' });
  const brim = mat('sig', {
    top(d) {
      if (d.face === 'up') d.fill((x, y) => ['sig', (d.name === 'brim_front' && y === 0) || x === 0 ? 5 : 4]);
      else d.fill((x, y) => ['sig', y === 0 || x === 0 ? 3 : (x >> 1) % 2 ? 2 : 1]);
    },
    side(d) { d.fill((x) => ['sig', x === 0 ? 5 : 4]); if (d.face === 'north' && d.w > 6) { d.px(3, 0, 'sig', 6); d.px(4, 0, 'sig', 6); d.px(d.w - 3, 0, 'sig', 3); } },
  }, { noise: 0, rim: 'none' });
  const lampBody = mat('gun', {
    north(d) {
      // a round brass bezel (corners cut) around a 2x2 warm lens with a glint
      d.fill((x, y) => {
        const edge = x === 0 || y === 0 || x === d.w - 1 || y === d.h - 1;
        if (edge) return ['brass', y === 0 || x === 0 ? 6 : y === d.h - 1 || x === d.w - 1 ? 3 : 5];
        return ['hot', x === 1 && y === 1 ? 4 : 3];
      });
      d.cut(0, 0); d.cut(d.w - 1, 0); d.cut(0, d.h - 1); d.cut(d.w - 1, d.h - 1);
    },
    side(d) { if (d.face !== 'north') { d.fill((x, y) => ['gun', y === 0 ? 6 : x === 0 ? 5 : 3]); d.px(d.w - 1, 0, 'brass', 5); } },
    top(d) { d.fill((x, y) => ['gun', d.face === 'up' ? (x === 0 || y === 0 ? 6 : 5) : 2]); },
  }, { k: 4.5, noise: 0, rim: 'none' });
  const goggle = mat('brass', {
    north(d) {
      // brass frame, teal glass darker at the bottom, a diagonal glint
      d.fill((x, y) => {
        const edge = x === 0 || y === 0 || x === d.w - 1 || y === d.h - 1;
        if (edge) return ['brass', y === 0 ? 5 : x === 0 ? 5 : y === d.h - 1 ? 3 : 4];
        return ['enamel', x === 1 ? 7 : 5];
      });
    },
    side(d) { if (d.face !== 'north') d.fill((x, y) => ['brass', y === 0 ? 6 : x === 0 ? 5 : 3]); },
    top(d) { d.fill((x) => ['brass', d.face === 'up' ? (x === 0 ? 5 : 4) : 2]); },
  }, { k: 4.5, noise: 0, rim: 'none' });
  const clip = mat('brass', { side(d) { d.fill((x, y) => ['brass', y === 0 ? 7 : x === 0 ? 5 : 3]); d.px(d.w >> 1, d.h - 1, 'gun', 2); } }, { k: 4.5, noise: 0, rim: 'none' });

  b.group('head_root', [0, 24, 0], () => {
    // brim at y 30: the face's eyes-to-chin zone (y 24 to 30) stays clear
    b.box('brim_front', [-5.5, 30, -7], [5.5, 31, -4], brim);
    b.box('brim_back', [-5.5, 30, 4], [5.5, 31, 5.5], brim);
    b.box('brim_left', [4, 30, -4], [5.5, 31, 4], brim);
    b.box('brim_right', [-5.5, 30, -4], [-4, 31, 4], brim);
    // shell walls on the hair rows, a cap and a crown stepping in, a ridge front to back
    b.box('wall_front', [-5, 31, -5], [5, 35, -4], wall);
    b.box('wall_back', [-5, 31, 4], [5, 35, 5], wall);
    b.box('wall_left', [4, 31, -4], [5, 35, 4], wall);
    b.box('wall_right', [-5, 31, -4], [-4, 35, 4], wall);
    // cap and crown are each two crossed boxes: the corners step in and the shell reads round
    b.box('cap#1', [-4, 35, -5], [4, 36, 5], cap, { hide: ['down'] });
    b.box('cap#2', [-5, 35, -4], [5, 36, 4], cap, { hide: ['down'] });
    b.box('crown#1', [-3, 36, -4], [3, 37, 4], crown, { hide: ['down'] });
    b.box('crown#2', [-4, 36, -3], [4, 37, 3], crown, { hide: ['down'] });
    b.box('ridge', [-1, 37, -4], [1, 38, 4], ridge, { hide: ['down'] });
    // headlamp on the front wall
    b.box('lamp', [-2, 31, -7], [2, 35, -5], lampBody);
    // goggles resting on the visor, hinged at the strap so they tip up a little
    b.group('goggles', [5, 32.5, -4], () => {
      b.box('goggle_left', [3, 31, -6], [6, 34, -5], goggle);
      b.box('goggle_right', [-6, 31, -6], [-3, 34, -5], goggle);
      b.box('goggle_clip_left', [5, 32, -5], [6, 33, -2], clip);
      b.box('goggle_clip_right', [-6, 32, -5], [-5, 33, -2], clip);
    });
  });

  // a slow nod of the goggles, as if they were just pushed up
  b.anim('idle', 6, {
    goggles: { rotation: [[0, [0, 0, 0]], [4.6, [0, 0, 0]], [4.8, [-10, 0, 0]], [5.1, [-6, 0, 0]], [5.4, [0, 0, 0]], [6, [0, 0, 0]]] },
  });
}
