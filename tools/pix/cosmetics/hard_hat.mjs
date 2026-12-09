// Engineer's Hard Hat (head slot), from concept c1-wardrobe H1: a rounded signal-orange hard hat with a raised centre
// ridge and a short visor, a brass headlamp with a warm lens at the front, teal-lensed brass goggles resting on the
// brim either side of it, and the goggle strap running round the shell. The shell steps once (walls, a cap 1 px in)
// under the ridge. The lamp flickers on now and then. Fit sheet: hard_hat.fit.md.
import { mat } from '../../wardrobe/paint.mjs';

export const meta = {
  kind: 'cosmetic', slot: 'head', title: 'Engineer\'s Hard Hat', atlasMin: 64, concept: 'c1-wardrobe/H1', replaces: 'tether_crown',
  note: 'A signal-orange hard hat with a brass headlamp and teal goggles on the brim, for whoever keeps the line running.',
  earn: 'Build your first Smelter.',
  fit: { helmet: 'hide' },
  fr: { title: 'Casque d\'ingénieur', note: 'Un casque de chantier orange avec une lampe frontale en laiton et des lunettes turquoise posées sur la visière, pour qui fait tourner la ligne.', earn: 'Construire ton premier Smelter.' },
  joints: {
    goggles: { type: 'revolute', axis: 'x', min: -20, max: 20 },
  },
};

// The shell is painted in clean height bands, the same on every face so the stacked boxes read as one shell: a
// darker band above the strap, the base orange, a lighter band under the cap. Tops get a lit front-left edge.
// Roundness comes from the geometry (crossed boxes cut the corners), not from per-face shading.
const shellK = (wy) => (wy < 32 ? 4 : 5);
const shellSide = (d) => d.fill((x, y) => ['sig', shellK(d.y1 - ((y + 0.5) / d.h) * (d.y1 - d.y0))]);
const ridgeStrip = (d, rows = d.h) => { if ((d.face === 'north' || d.face === 'south') && d.w >= 6) { const c = (d.w >> 1) - 1; d.vline(c, 0, rows, 'sig', 5); d.vline(c + 1, 0, rows, 'sig', 3); } };
const shellTop = (d, k) => d.fill((x, y) => ['sig', x === 0 ? k + 1 : y === d.h - 1 ? k - 1 : k]);
// tops sit one tone under the walls' base: under entity light an up face is the brightest, and sig 6 and up read peach

export function build(b) {
  const wall = mat('sig', {
    side(d) {
      shellSide(d);
      if (d.face === 'south') ridgeStrip(d, d.h - 1);
      // the goggle strap: one gunmetal row low on the wall, pressed into the shell; a brass buckle at the back
      d.hline(0, d.h - 1, d.w, 'gun', 5);
      d.fill((x, y) => (y === d.h - 1 && x % 4 === 1 ? ['gun', 3] : y === d.h - 1 && x % 4 === 3 ? ['gun', 6] : null));
      if (d.face === 'south' && d.w >= 8) { const c = (d.w >> 1) - 1; d.px(c, d.h - 1, 'brass', 7); d.px(c + 1, d.h - 1, 'brass', 4); }
    },
  }, { noise: 0, rim: 'none' });
  const cap = mat('sig', { side(d) { d.fill((x) => ['sig', x === 0 ? 6 : x === d.w - 1 ? 3 : 5]); ridgeStrip(d); }, top(d) { if (d.face === 'up') shellTop(d, 4); } }, { noise: 0, rim: 'none' });
  const tier = mat('sig', { side(d) { shellSide(d); d.fill((x) => (x === 0 ? ['sig', 6] : x === d.w - 1 ? ['sig', 4] : null)); ridgeStrip(d); }, top(d) { if (d.face === 'up') shellTop(d, 4); } }, { noise: 0, rim: 'none' });
  const ridge = mat('sig', {
    side(d) { d.fill((x, y) => ['sig', y === 0 ? 6 : x === d.w - 1 ? 3 : 4]); },
    top(d) { if (d.face === 'up') d.fill((x, y) => ['sig', x === 0 ? 5 : y % 3 === 0 ? 3 : 4]); },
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
    side(d) { if (d.face !== 'north') d.fill((x, y) => ['brass', y === 0 ? 4 : x === 0 ? 3 : 2]); },
    top(d) { d.fill((x, y) => ['brass', d.face === 'up' ? (x === 0 && y === 0 ? 7 : x === 0 || y === 0 ? 5 : 4) : 1]); },
  }, { k: 4.5, noise: 0, rim: 'none' });
  const goggle = mat('brass', {
    north(d) {
      // a brass rim on the outer side, teal glass filling the rest: lit top row with a glint, darker bottom row
      const rim = d.name.includes('left') ? d.w - 1 : 0, glint = rim === 0 ? 1 : 0;
      d.fill((x, y) => (x === rim ? ['brass', y === 0 ? 6 : 4] : ['enamel', y === 0 ? (x === glint ? 6 : 4) : x === glint ? 3 : 2]));
    },
    side(d) { if (d.face !== 'north') d.fill((x, y) => ['brass', y === 0 ? 6 : x === 0 ? 5 : 3]); },
    top(d) { d.fill((x) => ['brass', d.face === 'up' ? (x === 0 ? 5 : 4) : 2]); },
  }, { k: 4.5, noise: 0, rim: 'none' });

  b.group('head_root', [0, 24, 0], () => {
    // brim at y 30: the face's eyes-to-chin zone (y 24 to 30) stays clear
    b.box('brim_front', [-6.5, 30, -7], [6.5, 31, -4], brim);
    b.box('brim_back', [-6.5, 30, 4], [6.5, 31, 6.5], brim);
    b.box('brim_left', [4, 30, -4], [6.5, 31, 4], brim);
    b.box('brim_right', [-6.5, 30, -4], [-4, 31, 4], brim);
    // the shell tapers in tiers so it reads as a dome: walls 1 px outside the head, a tier 1 px in, a cap 2 px in
    b.box('wall_front', [-5, 31, -5], [5, 33, -4], wall);
    b.box('wall_back', [-5, 31, 4], [5, 33, 5], wall);
    b.box('wall_left', [4, 31, -4], [5, 33, 4], wall);
    b.box('wall_right', [-5, 31, -4], [-4, 33, 4], wall);
    b.box('tier', [-4, 33, -4], [4, 35, 4], tier, { hide: ['down'] });
    b.box('cap', [-3, 35, -3], [3, 36, 3], cap, { hide: ['down'] });
    // the ridge crowns the dome, one step shorter than the cap so the side profile keeps stepping in (10, 8, 6, 4 px)
    b.box('ridge', [-1, 36, -2], [1, 37, 2], ridge, { hide: ['down'] });
    // headlamp centred on the front wall, the biggest front feature: 3x3, 1 px proud of the goggles, flush with the brim
    b.box('lamp', [-1.5, 31, -7], [1.5, 34, -5], lampBody);
    // goggles flat on the front either side of the lamp with a 1 px gap, within the brim's width, hinged on the strap line
    b.group('goggles', [3.5, 31, -5], () => {
      b.box('goggle_left', [2.5, 31, -6], [5.5, 33, -5], goggle);
      b.box('goggle_right', [-5.5, 31, -6], [-2.5, 33, -5], goggle);
    });
  });

  // the goggles get pushed up, hold, drop back with a small bounce on the brim, then rest
  b.anim('idle', 4, {
    goggles: { rotation: [[0, [0, 0, 0]], [0.35, [0, 0, 0]], [0.55, [-12, 0, 0]], [0.7, [-18, 0, 0]], [1.6, [-18, 0, 0]], [1.75, [-6, 0, 0]], [1.85, [3, 0, 0]], [2.0, [-1, 0, 0]], [2.2, [0, 0, 0]], [4, [0, 0, 0]]] },
  });
}
