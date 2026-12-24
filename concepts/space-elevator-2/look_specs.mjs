// The five shapes, in px above the pad, for each of the four levels. A row is [y0, y1, r0, r1, skin]; the hold (234 to 334 above `top`) is left out of the rows.
import { LEVELS } from './c5_spec.mjs';
import { paint, steelSkin, shield, slots, ribs, flat, quarters, bySide } from './look_skins.mjs';
import { lattice } from './c6_skins.mjs';

const R = 36, white = paint('hul'), cream = paint('crm', { s: 40 }), steel = steelSkin(), black = ribs('crb', 2), dark = flat('crb', 2), orange = flat('bnd', 2);
const hot = bySide(steel, shield), pale = paint('tnk', { s: 40, k: 4 });
const tops = LEVELS.map((l) => l.top), tips = LEVELS.map((l) => l.tip), at = (fn) => [0, 1, 2, 3].map((i) => fn(tops[i], tips[i], i));
export const SPECS = {
  // one steel tube from foot to nose, dark tiles on the back, flaps; at level 1 the ship stands alone, without its first stage
  acier: { skin: steel, back: shield, belly: hot, flap: 'pod', flaps: true, foot: ribs('sst', 2),
    body: at((t, H, i) => { const c = i > 1 ? 386 + t : 178 + t; if (!i) return [[45, 234 + t, R, R, hot], [334 + t, H - 125, R, R, hot]]; return i > 1 ? [[45, 234 + t, R, R, steel], [334 + t, c, R, R, steel], [c, c + 16, R, R, slots('sst')], [c + 16, H - 125, R, R, hot]] : [[45, c, R, R, steel], [c, c + 16, R, R, slots('sst')], [c + 16, 234 + t, R, R, hot], [334 + t, H - 125, R, R, hot]]; }),
    nose: at((t, H) => [H - 125, H, R, hot, 1]), booster: { skin: steel, top: ribs('sst', 2), nose: [268, 346, 1], noseSkin: steel, foot: ribs('sst', 2), fins: 'sst' }, gridfins: (t, i) => (i > 1 ? 377 : 150) + t },
  // three equal white cores, black skirt between the stages, a fairing a little wider than the second stage
  trio: { skin: white, foot: ribs('crb', 2), flap: 'grid',
    body: at((t, H, i) => { const f = H - [128, 150, 185, 205][i], w = i > 1 ? 41 : 39; return [[45, 184 + t, R, R, white], [184 + t, 234 + t, R, R, black], [334 + t, f - 12, R, R, white], [f - 12, f, R, w, white], [f, H - 78, w, w, white]]; }),
    nose: at((t, H, i) => [H - 78, H, i > 1 ? 41 : 39, white, 0.72]), booster: { skin: white, top: ribs('crb', 2), nose: [262, 326, 0.9], noseSkin: white, foot: ribs('crb', 2), fins: 'gun' } },
  // the moon rocket: broad below, narrower above, black quarters, four fins, a capsule under its escape tower
  lune: { skin: white, foot: null, flap: 'pod', rBase: 44, fins: true,
    body: at((t, H, i) => { const c = 208 + t, W = [40, 44, 44, 44][i], m = Math.round(45 + (c - 45) * 0.56), rows = i ? [[45, 92, W, W, quarters('hul', 3)], [92, m - 22, W, W, white], [m - 22, m, W, W, i > 2 ? quarters('hul', 3, 1) : white], [m, c, W, W, white]] : [[45, 84, W, W, quarters('hul', 3)], [84, c, W, W, white]];
      return rows.concat([[c, 234 + t, W, R, dark], [334 + t, 372 + t, R, R, white]], H - (372 + t) > 200 ? [[372 + t, H - 226, R, R, white], [H - 226, H - 218, R, R, dark]] : []); }),
    capsule: at((t, H) => [Math.max(372 + t, H - 218), H]), booster: { skin: white, top: quarters('hul', 3), nose: [268, 336, 0.8], noseSkin: white, foot: quarters('hul', 3), fins: 'gun' } },
  // a plain ivory column with a long pointed fairing, two slimmer boosters with long cones
  ariane: { skin: cream, foot: ribs('crm', 2), flap: 'pod', pods: true,
    body: at((t, H, i) => { const n = [120, 135, 150, 165][i]; return [[45, 196 + t, R, R, cream], [196 + t, 214 + t, R, R, ribs('tnk', 2)], [214 + t, 234 + t, R, R, cream], [334 + t, H - n, R, R, cream]]; }),
    nose: at((t, H, i) => [H - [120, 135, 150, 165][i], H, R, cream, 0.78]), booster: { skin: cream, top: ribs('crm', 2), nose: [262, 376, 1.05], lean: 7, flare: 4, noseSkin: cream, foot: ribs('tnk', 2), fins: 'crm' } },
  // the old road to orbit: tapered boosters, wide at the foot and pointed at the top, a pale core with an open truss between the stages
  carotte: { skin: white, rBase: 31, foot: flat('bnd', 1), flap: 'pod',
    body: at((t, H, i) => { const n = [110, 120, 130, 140][i]; return [[45, 160 + t, 31, 31, pale], [160 + t, 190 + t, 31, 35, pale], [190 + t, 196 + t, R, R, flat('tnk', 2)], [196 + t, 222 + t, R - 3, R - 3, lattice], [222 + t, 234 + t, R, R, orange], [334 + t, H - n - 14, R, R, white], [H - n - 14, H - n - 8, R, R, orange], [H - n - 8, H - n, R, R, white]]; }),
    nose: at((t, H, i) => [H - [110, 120, 130, 140][i], H - 34, R, white, 0.8]), spire: 34, booster: { skin: pale, base: 38, top: pale, nose: [250, 372, 1.3], noseSkin: pale, foot: flat('bnd', 1), fins: 'gun', line: true } },
};

