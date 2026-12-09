// Pip, the puffball sparrow bot (pet, flier), from concept c1-wardrobe O4: an egg-shaped body widest at the belly
// (crossed boxes in two tiers and a two-step dome), an orange cap over a cream face and belly, two big dark eyes with a
// white highlight, a brass beak, little leather wings, a tail tab, a teal skirt, two legs on three-toed brass feet, a
// hip satchel with a teal jar, and a brass-tipped antenna. Personality: it bobs, blinks,
// flutters and sways its antenna; `twirl` spins once on the spot with fast wingbeats. Ability: slow falling, a
// bird's glide. Fit sheet: puff_sparrow.fit.md.
import { mat, hsh } from '../../wardrobe/paint.mjs';
import { spinTrack, waveTrack } from '../../wardrobe/gait.mjs';

export const meta = {
  kind: 'pet', title: 'Pip, the puffball sparrow', atlasMin: 64, concept: 'c1-wardrobe/O4', replaces: 'bip_drone',
  note: 'A round little sparrow bot with a brass beak. It flutters at your shoulder and does a twirl when it is happy.',
  earn: 'Deliver your first cargo by the Space Elevator.',
  fr: { title: 'Pip, le moineau boule', note: 'Un petit moineau robot tout rond au bec de laiton. Il voltige à ton épaule et fait une pirouette quand il est content.', earn: 'Livrer ta première cargaison par l\'ascenseur spatial.', ability: 'Chute lente : quand tu tombes, Pip te retient quelques secondes, une fois toutes les 20 s.' },
  ability: { id: 'slow_falling', amplifier: 0, cooldownS: 20, fits: 'A bird glides: when its owner falls, Pip holds on and slows the fall for a few seconds.' },
  gait: { flies: true },
  joints: {
    hover: { type: 'prismatic', axis: 'y', min: -1, max: 1 },
    twirl: { type: 'free', why: 'a flier has nothing holding it: the whole bird turns once in the air about its own vertical axis' },
    eyes: { type: 'free', why: 'blink: the eyes scale on y, like eyelids closing' },
    wing_left: { type: 'revolute', axis: 'z', min: -85, max: 85 },
    wing_right: { type: 'revolute', axis: 'z', min: -85, max: 85 },
    antenna: { type: 'revolute', axis: 'z', min: -20, max: 20 },
  },
};

// where the orange cap ends, in world y, per face: low at the back, at the eyes on the front
const CAP = { north: 13, east: 10, west: 10, south: 9 };

export function build(b) {
  const body = mat('sig', {
    side(d) {
      const capY = CAP[d.face];
      // one-texel grain: a few texels one tone off, so the big orange and cream areas are not flat
      const grain = (x, y) => { const h = hsh(x, y, d.seed); return h < 0.1 ? -1 : h > 0.93 ? 1 : 0; };
      d.fill((x, y) => {
        const wy = d.y1 - ((y + 0.5) / d.h) * (d.y1 - d.y0);
        const u = d.w > 1 ? x / (d.w - 1) : 0.5, edge = u < 0.13 || u > 0.87;
        const g = grain(x, y);
        // the cap line dips one texel in the middle of the front, like a hood
        const line = capY - (d.face === 'north' && !edge ? 0 : 0);
        if (wy > line && wy < line + 1) return ['sig', x % 2 ? 4 : 5];
        if (wy > line) {
          const t = (wy - line) / (16 - line);
          return ['sig', (t > 0.7 ? 6 : 5) - (edge ? 1 : 0) + g];
        }
        if (wy > line - 1 && d.face !== 'north') return ['sig', 3];
        const t = (line - wy) / (line - 7);
        return ['ivory', (t < 0.25 ? 7 : t < 0.75 ? 6 : 5) - (edge ? 1 : 0) + Math.min(0, g)];
      });
      if (d.face === 'east' || d.face === 'west') {
        // soft breast feathers on the flanks: short pairs one tone down, staggered
        d.fill((x, y) => {
          const wy = d.y1 - ((y + 0.5) / d.h) * (d.y1 - d.y0);
          if (wy > capY - 2 || wy < 8) return null;
          return (x + (y % 2) * 2) % 4 === 1 && y % 2 === 0 ? ['ivory', 5] : null;
        });
      }
      if (d.face === 'north') {
        // closed-eye lines behind the eyes: they show while Pip blinks
        if (d.name === 'body#2') for (const ex of [0, d.w - 2]) d.hline(ex, 2, 2, 'plum', 1);
        // dark goggle rings around the eyes: above them on the face, beside them on the core behind
        if (d.name === 'body#2') for (const x of [0, 1, d.w - 2, d.w - 1]) d.px(x, 0, 'plum', 2);
        if (d.name === 'body#1') for (const x of [0, d.w - 1]) d.vline(x, 1, d.h - 1, 'plum', 2);
        // little chevrons of breast feathers, and a gunmetal seam where the belly meets the skirt
        if (d.name === 'belly#2') {
          for (const cx of [(d.w >> 1) - 2, (d.w >> 1) + 1]) { d.px(cx, 0, 'ivory', 5); d.px(cx + 1, 1, 'ivory', 5); }
          d.hline(0, d.h - 1, d.w, 'plum', 3);
        }
      }
      if (d.face === 'south' && d.name === 'body#1') {
        // a riveted service panel on the back of the hood
        d.hline(1, 0, d.w - 2, 'sig', 3); d.hline(1, d.h - 1, d.w - 2, 'sig', 3);
        for (const [x, y] of [[1, 0], [d.w - 2, 0], [1, d.h - 1], [d.w - 2, d.h - 1]]) d.px(x, y, 'brass', 5);
      }
    },
    top(d) {
      if (d.face === 'up') d.fill((x, y) => ['sig', x === 0 || y === 0 ? 6 : 5]);
      else d.fill((x, y) => ['ivory', (x + y) % 2 ? 4 : 5]);
    },
  }, { noise: 0, rim: 'none' });
  const crown = mat('sig', {
    side(d) { d.fill((x) => ['sig', x === 0 ? 6 : 5]); },
    top(d) { d.fill((x, y) => ['sig', d.face === 'up' ? (x === 0 || y === 0 ? 6 : 5) : 4]); },
  }, { noise: 0, rim: 'none' });
  const base = mat('enamel', {
    side(d) { d.fill((x) => ['enamel', x === 0 ? 6 : x === d.w - 1 ? 3 : 4]); for (let x = 1; x < d.w - 1; x += 2) d.px(x, 0, 'brass', 6); },
    top(d) { d.fill((x, y) => ['enamel', d.face === 'down' ? (x === 0 || y === 0 ? 3 : 2) : 4]); },
  }, { noise: 0, rim: 'none' });
  const eye = mat('plum', {
    north(d) {
      // a big dark eye with a white highlight in its upper inner corner
      const left = d.name.includes('left');
      d.fill((x, y) => ['plum', y === 0 ? 1 : 0]);
      d.px(left ? 0 : d.w - 1, 0, 'ivory', 7);
    },
  }, { noise: 0, rim: 'none' });
  const beak = mat('brass', {
    north(d) { d.fill((x, y) => ['brass', y === 0 ? 6 : 4]); d.px(d.w - 1, d.h - 1, 'brass', 2); },
    side(d) { if (d.face !== 'north') d.fill((x, y) => ['brass', y === 0 ? 5 : 3]); },
    top(d) { d.fill((x) => ['brass', d.face === 'up' ? (x === 0 ? 6 : 5) : 2]); },
  }, { noise: 0, rim: 'none' });
  const wing = mat('leather', {
    side(d) {
      // three primaries: darker feather lines running back and down
      // two feather rows: covert feathers light on top, primaries one tone down, the tips darker at the back
      d.fill((x, y) => ['leather', y === 0 ? 6 : y < d.h >> 1 ? 5 : 4]);
      if (d.face === 'east' || d.face === 'west') { const back = d.face === 'east' ? 0 : d.w - 1; d.fill((x, y) => (x === back && y >= d.h >> 1 ? ['leather', 3] : null)); }
    },
    top(d) { d.fill((x, y) => ['leather', d.face === 'up' ? 6 : 3]); },
  }, { noise: 0, rim: 'none' });
  const foot = mat('brass', {
    side(d) { d.fill((x) => ['brass', d.face === 'north' ? (x === 0 ? 4 : 3) : 2]); if (d.face === 'north') d.px(0, 0, 'brass', 5); },
    top(d) { d.fill((x, y) => ['brass', d.face === 'up' ? 4 : 1 + ((x + y) & 1)]); },
  }, { noise: 0, rim: 'none' });
  const tailMat = mat('sig', {
    side(d) { d.fill((x, y) => ['sig', y === 0 ? 5 : 4]); if (d.face === 'south') d.vline(d.w >> 1, 1, d.h - 1, 'sig', 3); },
    top(d) { d.fill((x) => ['sig', d.face === 'up' ? 5 : 3]); },
  }, { noise: 0, rim: 'none' });
  const rod = mat('plum', { side(d) { d.fill((x) => ['plum', x === 0 ? 4 : 2]); } }, { noise: 0, rim: 'none' });
  const tip = mat('brass', {
    side(d) { d.fill((x, y) => ['brass', x === 0 || y === 0 ? 5 : 3]); d.px(d.w >> 1, 0, 'brass', 6); },
    top(d) { d.fill((x, y) => ['brass', d.face === 'up' ? 5 : 2]); },
  }, { noise: 0, rim: 'none' });

  b.group('pet_root', [0, 0, 0], () => {
    b.group('hover', [0, 10, 0], () => {
      b.group('twirl', [0, 10, 0], () => {
        // an egg, widest at the lower belly: two crossed-box tiers (octagonal sections, 9 then 8 px wide), a two-step
        // dome that keeps the depth on top, and the teal skirt set in 2 px a side underneath
        b.box('belly#1', [-4.5, 8, -3], [4.5, 11, 3], body);
        b.box('belly#2', [-3.5, 8, -4], [3.5, 11, 4], body, { hide: ['up', 'down'] });
        b.box('body#1', [-4, 11, -3], [4, 14, 3], body, { hide: ['down'] });
        b.box('body#2', [-3, 11, -4], [3, 14, 4], body, { hide: ['up', 'down'] });
        b.box('cap_tier', [-3, 14, -3], [3, 15, 3], body, { hide: ['down'] });
        b.box('crown', [-2, 15, -2], [2, 16, 2], crown, { hide: ['down'] });
        b.box('base_ring', [-2.5, 7, -2.5], [2.5, 8, 2.5], base, { hide: ['up'] });
        // the satchel on the right hip with its teal jar, as in the concept
        b.box('satchel', [-5.5, 8, 3], [-3.5, 10, 5], wing);
        b.box('jar', [-5.5, 6, 3.5], [-3.5, 8, 5], base);
        b.box('tail', [-1.5, 9, 3.5], [1.5, 12, 5], tailMat);
        // two thin legs, each on a three-toed foot that points forward, 4 px above the ground at the lowest hover
        for (const [side, s] of [['left', 1], ['right', -1]]) {
          const X = (a, c) => (s > 0 ? [a, c] : [-c, -a]);
          const box = (n, x0, x1, y0, y1, z0, z1) => { const [a, c] = X(x0, x1); b.box(n, [a, y0, z0], [c, y1, z1], foot); };
          box(`leg_${side}`, 1.5, 2.5, 5, 7, -0.5, 0.5);
          box(`foot_${side}#1`, 1, 3, 4, 5, -1.5, 1);
          box(`foot_${side}#2`, 0.5, 1.5, 4, 5, -3, -1.5);
          box(`foot_${side}#3`, 1.5, 2.5, 4, 5, -3.5, -1.5);
          box(`foot_${side}#4`, 2.5, 3.5, 4, 5, -3, -1.5);
        }
        b.box('beak', [-1, 9, -6], [1, 11, -4], beak);
        b.group('eyes', [0, 12, -4], () => {
          b.box('eye_left', [0.99, 11, -4.01], [2.99, 13, -3.01], eye);
          b.box('eye_right', [-2.99, 11, -4.01], [-0.99, 13, -3.01], eye);
        });
        // short wings hinged at the widest point of the belly, held out 40 degrees, the tip stepped in
        for (const [side, s] of [['left', 1], ['right', -1]]) {
          const X = (a, c) => (s > 0 ? [a, c] : [-c, -a]);
          b.group(`wing_${side}`, [4.5 * s, 10.5, 0.5], () => {
            const box = (n, x0, x1, y0, y1, z0, z1) => { const [a, c] = X(x0, x1); b.box(n, [a, y0, z0], [c, y1, z1], wing); };
            box(`wing_${side}#1`, 4.5, 6, 8.5, 10.5, -1, 2.5);
            box(`wing_${side}#2`, 4.5, 5.5, 7.5, 8.5, 0, 2);
          }, [0, 0, 40 * s]);
        }
        // a brass stalk leaning forward-left with a plus-shaped tip, as in the concept
        b.group('antenna', [0, 16, 0], () => {
          b.box('antenna_rod', [-0.5, 16, -0.5], [0.5, 17, 0.5], rod);
          b.box('antenna_tip#1', [-0.5, 17, -0.5], [0.5, 19, 0.5], tip);
          b.box('antenna_tip#2', [-1.5, 17.5, -0.5], [1.5, 18.5, 0.5], tip, { hide: ['north', 'south'] });
        }, [0, 0, 15]);
      });
    });
  });

  const blink = (at, len) => ({ scale: [[0, [1, 1, 1]], [at, [1, 1, 1]], [at + 0.06, [1, 0.15, 1]], [at + 0.14, [1, 0.15, 1]], [at + 0.2, [1, 1, 1]], [len, [1, 1, 1]]] });
  b.anim('idle', 2, {
    hover: { position: [[0, [0, 0, 0]], [1, [0, 0.8, 0]], [2, [0, 0, 0]]] },
    eyes: blink(1.3, 2),
    wing_left: waveTrack('z', 14, 0.25, { length: 2 }),
    wing_right: waveTrack('z', -14, 0.25, { length: 2 }),
    antenna: waveTrack('z', 8, 1, { length: 2, phase: 0.25 }),
  });
  b.anim('twirl', 1.5, {
    hover: { position: [[0, [0, 0, 0]], [0.3, [0, 0.6, 0]], [1.2, [0, 0.6, 0]], [1.5, [0, 0, 0]]] },
    twirl: spinTrack('y', 1, 1.5),
    wing_left: waveTrack('z', 35, 0.125, { length: 1.5 }),
    wing_right: waveTrack('z', -35, 0.125, { length: 1.5 }),
    antenna: waveTrack('z', 16, 0.375, { length: 1.5 }),
  });
}
