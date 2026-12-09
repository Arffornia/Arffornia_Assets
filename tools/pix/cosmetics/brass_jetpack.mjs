// Twin-Tank Jetpack (back slot), from concept c1-wardrobe J3: two teal enamel fuel tanks with brass domed caps and
// valves, held by a brass band with a pressure gauge in the middle, gunmetal nozzles under brass collars, a teal pilot
// flame in each bell, on a leather back pad with chest straps. The pilot flames flicker and the gauge reads in the red. Fit sheet:
// brass_jetpack.fit.md.
import { mat } from '../../wardrobe/paint.mjs';

export const meta = {
  kind: 'cosmetic', slot: 'back', title: 'Twin-Tank Jetpack', atlasMin: 64, concept: 'c1-wardrobe/J3', replaces: 'cargo_frame',
  note: 'Two teal fuel tanks on a brass frame, a pressure gauge between them and little a pilot flame in each nozzle. It does not fly. Yet.',
  earn: 'Reach the Space Elevator stage.',
  fr: { title: 'Jetpack bi-réservoir', note: 'Deux réservoirs turquoise sur un cadre en laiton, un manomètre entre les deux et une veilleuse dans chaque tuyère. Il ne vole pas. Pas encore.', earn: 'Atteindre l\'étape de l\'ascenseur spatial.' },
  joints: {
    flame_left: { type: 'free', light: true, why: 'a flame flickers: it scales along its length' },
    flame_right: { type: 'free', light: true, why: 'a flame flickers: it scales along its length' },
  },
};

// a cylinder read on a box face: a highlight column a third in from the lit edge, dark where the side turns away
// tops and undersides: the base tone with a lit front edge, so no face is one flat colour
const cap = (d, ramp, k) => d.fill((x, y) => [ramp, y === 0 || x === 0 ? k + 1 : k]);
const cyl = (d, ramp, lo, hi) => d.fill((x, y) => {
  const u = d.w > 1 ? x / (d.w - 1) : 0.5;
  const k = d.w <= 2 ? hi - x : u < 0.2 ? lo : u < 0.5 ? hi : u < 0.8 ? hi - 1 : lo - 1;
  const fall = d.h > 3 && y >= d.h - 1 ? -1 : 0;
  return [ramp, k + fall];
});

export function build(b) {
  // a 1 px brass band crosses each tank halfway up, with rivets; a dark seam under the dome
  const BAND = [17, 18];
  const tank = mat('enamel', {
    side(d) {
      cyl(d, 'enamel', 3, 5);
      const gx = Math.max(1, Math.round(d.w * 0.35));
      if (d.w >= 3 && d.h >= 5) { d.vline(gx, 1, d.h - 2, 'enamel', 7); d.px(gx, 1, 'ivory', 7); } else if (d.h >= 6) d.px(0, 1, 'enamel', 7);
      d.hline(0, 0, d.w, 'enamel', 2);
      if (d.h >= 4) d.hline(0, d.h - 1, d.w, 'enamel', 2);
      d.fill((x, y) => {
        const wy = d.y1 - ((y + 0.5) / d.h) * (d.y1 - d.y0);
        if (wy < BAND[0] || wy > BAND[1]) return null;
        return ['brass', x % 3 === 1 ? 7 : 4];
      });
    },
    top(d) { if (d.face === 'up') d.fill((x, y) => ['enamel', x + y < 2 ? 6 : 5]); else cap(d, 'enamel', 2); },
  }, { noise: 0, rim: 'none' });
  const dome = mat('brass', {
    side(d) { cyl(d, 'brass', 3, 5); if (d.h >= 2) d.hline(0, d.h - 1, d.w, 'brass', 2); },
    top(d) { cap(d, 'brass', d.face === 'up' ? 5 : 1); if (d.face === 'up') d.px(0, 0, 'brass', 7); },
  }, { noise: 0, rim: 'none' });
  const gauge = mat('brass', {
    south(d) {
      // a 3x3 ivory dial recessed in the bezel (darker top-left), a dark hub and a needle swung into the red
      d.fill((x, y) => ['ivory', x + y === 0 ? 4 : x + y >= 3 ? 6 : 5]);
      d.px(1, 1, 'plum', 2); d.px(2, 0, 'plum', 1);
    },
    side(d) { if (d.face !== 'south') d.fill((x, y) => ['brass', y === 0 ? 4 : 2]); },
    top(d) { cap(d, 'brass', d.face === 'up' ? 5 : 2); },
  }, { noise: 0, rim: 'none' });
  const nozzle = mat('gun', {
    side(d) { d.fill((x, y) => ['gun', (x === 0 ? 5 : x === d.w - 1 ? 2 : 4) - (y === d.h - 1 ? 1 : 0)]); d.px(0, 0, 'gun', 6); if (d.name.startsWith('nozzle')) d.fill((x) => ['lamp', x === 0 ? 4 : 3]); },
    // the bell's rim and mouth glow with the pilot flame (no geometry may hang below y 12); the throat stays dark
    top(d) { if (d.face === 'down' && d.name.startsWith('nozzle')) d.fill((x, y) => ['lamp', x === y ? 4 : 3]); else cap(d, 'gun', d.face === 'down' ? 1 : 5); },
  }, { noise: 0, rim: 'none' });
  const flame = mat('lamp', { all(d) { d.fill((x, y) => ['lamp', y === 0 ? 4 : y < d.h - 1 ? 3 : 2]); } }, { noise: 0, rim: 'none' });
  const pad = mat('leather', {
    side(d) {
      d.fill((x, y) => ['leather', y === 0 ? 6 : y === d.h - 1 ? 2 : (x === 0 || x === d.w - 1) ? 3 : 4 + ((y % 3 === 1) ? 1 : 0)]);
      // stitching along the rim, one texel in
      for (let x = 2; x < d.w - 2; x += 2) { d.px(x, 1, 'ivory', 4); d.px(x, d.h - 2, 'ivory', 4); }
    },
    top(d) { cap(d, 'leather', d.face === 'up' ? 4 : 2); },
  }, { noise: 0, rim: 'none' });
  const strap = mat('leather', {
    side(d) { d.fill((x, y) => ['leather', x === 0 ? 5 : 4]); if (d.face === 'north' && d.h > 6) { d.rect(0, 3, d.w, 2, 'brass', 4); d.px(0, 3, 'brass', 6); } },
    top(d) { cap(d, 'leather', 3); },
  }, { noise: 0, rim: 'none' });
  const chest = mat('leather', {
    side(d) { d.fill((x) => ['leather', x % 4 === 0 ? 3 : 4]); if (d.face === 'north' && d.w > 4) { d.rect((d.w >> 1) - 1, 0, 2, 1, 'brass', 5); d.px((d.w >> 1) - 1, 0, 'brass', 7); } },
    top(d) { cap(d, 'leather', 3); },
  }, { noise: 0, rim: 'none' });

  // Back items stay under y 22 and within x ±3 (the head sweeps the back above it, sprinting arms swing behind
  // the body at x 4 to 8). 
  b.group('back_root', [0, 24, 0], () => {
    // the pad sits behind each tank only, so the gap between the tanks stays open from the collars to the valves
    for (const [side, x0] of [['left', 0.5], ['right', -3.5]]) {
      b.box(`pad_${side}`, [x0, 15, 2], [x0 + 3, 20, 3], pad);
      // an octagonal tank from two crossed boxes, the classic way to read a cylinder in Minecraft; a 1 px air gap
      // between the two tanks keeps them a pair from behind
      b.box(`tank_${side}#1`, [x0, 15, 3], [x0 + 3, 20, 6], tank);
      b.box(`tank_${side}#2`, [x0 + 0.5, 15, 2.5], [x0 + 2.5, 20, 6.5], tank, { hide: ['up', 'down'] });
      // a brass band round the tank at mid height, 1 px proud on the back; it stays inside x ±3.5
      b.box(`tank_${side}#3`, [x0, 17, 3], [x0 + 3, 18, 7], dome, { hide: ['east', 'west', 'north'] });
      b.box(`dome_${side}`, [x0 + 0.5, 20, 3.5], [x0 + 2.5, 21, 5.5], dome);
      b.box(`valve_${side}`, [x0 + 1, 21, 4], [x0 + 2, 22, 5], dome);
      // under the tank, stepping in like the top: a collar, a narrow throat, then the bell flaring back out
      b.box(`collar_${side}`, [x0 + 0.5, 14, 3.5], [x0 + 2.5, 15, 5.5], dome);
      b.box(`throat_${side}`, [x0 + 1, 13, 4], [x0 + 2, 14, 5], nozzle);
      b.box(`nozzle_${side}`, [x0 + 0.5, 12, 3.5], [x0 + 2.5, 13, 5.5], nozzle);
      b.group(`flame_${side}`, [x0 + 1.5, 12, 4.5], () => {
        b.box(`flame_${side}_core`, [x0 + 1, 11, 4], [x0 + 2, 12, 5], flame);
      });
    }
    // a 2 px brass bridge joins the two bands and carries the gauge, 1 px behind the bands
    b.box('crossbar', [-0.5, 16.5, 4], [0.5, 18.5, 7], dome);
    b.box('gauge', [-1.5, 16, 7], [1.5, 19, 8], gauge);
    b.box('strap_left', [2, 14, -3], [3, 24, -2], strap);
    b.box('strap_right', [-3, 14, -3], [-2, 24, -2], strap);
    b.box('chest_strap', [-2, 18, -3], [2, 19, -2], chest);
  });

  const flick = (ph) => ({ scale: [0, 0.15, 0.3, 0.45, 0.6].map((t, i) => { const k = [1, 0.55, 0.9, 0.7, 0.8][(i + ph) % 5]; return [t, [1, k, 1]]; }).concat([[0.75, [1, 1, 1]]]) });
  b.anim('idle', 0.75, {
    flame_left: flick(0),
    flame_right: flick(2),
  });
}
