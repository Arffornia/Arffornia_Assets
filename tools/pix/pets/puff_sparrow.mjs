// Pip, the puffball sparrow bot (pet, flier), from concept c1-wardrobe O4: one round body (two crossed boxes read as
// a ball), an orange cap over a cream face and belly, two big dark eyes with a white highlight, a brass beak, little
// leather wings, a tail tab, a teal base ring with brass feet, and a brass-tipped antenna. Personality: it bobs, blinks,
// flutters and sways its antenna; `twirl` spins once on the spot with fast wingbeats. Ability: slow falling, a
// bird's glide. Fit sheet: puff_sparrow.fit.md.
import { mat } from '../../wardrobe/paint.mjs';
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
    wing_left: { type: 'revolute', axis: 'z', min: -50, max: 50 },
    wing_right: { type: 'revolute', axis: 'z', min: -50, max: 50 },
    antenna: { type: 'revolute', axis: 'z', min: -20, max: 20 },
  },
};

// where the orange cap ends, in world y, per face: low at the back, at the eyes on the front
const CAP = { north: 13, east: 10, west: 10, south: 8 };

export function build(b) {
  const body = mat('sig', {
    side(d) {
      const capY = CAP[d.face];
      d.fill((x, y) => {
        const wy = d.y1 - ((y + 0.5) / d.h) * (d.y1 - d.y0);
        const u = d.w > 1 ? x / (d.w - 1) : 0.5, edge = u < 0.13 || u > 0.87;
        // the cap line dips one texel in the middle of the front, like a hood
        const line = capY - (d.face === 'north' && !edge ? 0 : 0);
        if (wy > line && wy < line + 1) return ['sig', x % 2 ? 4 : 5];
        if (wy > line) {
          const t = (wy - line) / (15 - line);
          return ['sig', (t > 0.7 ? 6 : 5) - (edge ? 1 : 0)];
        }
        if (wy > line - 1 && d.face !== 'north') return ['sig', 3];
        const t = (line - wy) / (line - 6);
        return ['ivory', (t < 0.25 ? 7 : t < 0.75 ? 6 : 5) - (edge ? 1 : 0)];
      });
      if (d.face === 'east' || d.face === 'west') {
        // soft breast feathers on the flanks: short pairs one tone down, staggered
        d.fill((x, y) => {
          const wy = d.y1 - ((y + 0.5) / d.h) * (d.y1 - d.y0);
          if (wy > capY - 2 || wy < 7) return null;
          return (x + (y % 2) * 2) % 4 === 1 && y % 2 === 0 ? ['ivory', 5] : null;
        });
      }
      if (d.face === 'north') {
        // closed-eye lines behind the eyes: they show while Pip blinks
        if (d.name === 'body#2') for (const ex of [0, d.w - 2]) d.hline(ex, 2, 2, 'plum', 1);
        if (d.name === 'body#2') { d.px(0, 5, 'sig', 6); d.px(d.w - 1, 5, 'sig', 6); }
          // three little chevrons of breast feathers
        for (const [cx, cy] of [[(d.w >> 1) - 2, 8], [(d.w >> 1) + 1, 8], [(d.w >> 1) - 1, 10]]) { d.px(cx, cy, 'ivory', 5); d.px(cx + 1, cy + 1, 'ivory', 5); }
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
    side(d) { d.fill((x) => ['brass', x === 0 ? 5 : 4]); if (d.face === 'north') for (let x = 0; x < d.w; x += 2) d.px(x, 0, 'brass', 6); },
    top(d) { d.fill((x, y) => ['brass', d.face === 'up' ? 5 : 2 + ((x + y) & 1)]); },
  }, { noise: 0, rim: 'none' });
  const tailMat = mat('sig', {
    side(d) { d.fill((x, y) => ['sig', y === 0 ? 5 : 4]); if (d.face === 'south') d.vline(d.w >> 1, 1, d.h - 1, 'sig', 3); },
    top(d) { d.fill((x) => ['sig', d.face === 'up' ? 5 : 3]); },
  }, { noise: 0, rim: 'none' });
  const rod = mat('enamel', { side(d) { d.fill((x, y) => ['enamel', x === 0 ? 5 : 3]); } }, { noise: 0, rim: 'none' });
  const tip = mat('brass', {
    side(d) { d.fill((x, y) => ['brass', x === 0 || y === 0 ? 6 : 4]); d.px(d.w >> 1, 0, 'brass', 7); },
    top(d) { d.fill((x, y) => ['brass', d.face === 'up' ? 6 : 3]); },
  }, { noise: 0, rim: 'none' });

  b.group('pet_root', [0, 0, 0], () => {
    b.group('hover', [0, 9, 0], () => {
      b.group('twirl', [0, 9, 0], () => {
        // the ball, stepped 4-6-8-6 px so it reads round from every side: a crossed-box core (octagonal section),
        // a tier and a crown above, the teal ring below as wide as the tier above, so the bottom stays full
        b.box('body#1', [-4, 7, -3], [4, 13, 3], body);
        b.box('body#2', [-3, 7, -4], [3, 13, 4], body, { hide: ['up', 'down'] });
        b.box('cap_tier', [-3, 13, -3], [3, 14, 3], body, { hide: ['down'] });
        b.box('crown', [-2, 14, -2], [2, 15, 2], crown, { hide: ['down'] });
        b.box('base_ring', [-3, 6, -3], [3, 7, 3], base, { hide: ['up'] });
        b.box('tail', [-1.5, 9, 4], [1.5, 12, 5], tailMat);
        // stubby legs on two forward toes each, the toes 4 px above the ground at the lowest hover
        for (const [side, s] of [['left', 1], ['right', -1]]) {
          const X = (a, c) => (s > 0 ? [a, c] : [-c, -a]);
          const [l0, l1] = X(1.5, 2.5), [i0, i1] = X(0.5, 1.5), [o0, o1] = X(2.5, 3.5);
          b.box(`leg_${side}`, [l0, 5, -0.5], [l1, 6, 0.5], foot);
          b.box(`toe_${side}_inner`, [i0, 4, -2.5], [i1, 5, 0.5], foot);
          b.box(`toe_${side}_outer`, [o0, 4, -2.5], [o1, 5, 0.5], foot);
        }
        b.box('beak', [-1, 8, -6], [1, 10, -4], beak);
        b.group('eyes', [0, 11, -4], () => {
          b.box('eye_left', [0.99, 10, -4.01], [2.99, 12, -3.01], eye);
          b.box('eye_right', [-2.99, 10, -4.01], [-0.99, 12, -3.01], eye);
        });
        // short wings hinged at the shoulder, held out 20 degrees so the tips stand off the flanks
        b.group('wing_left', [4, 11, 1], () => {
          b.box('wing_left_box', [4, 7, -0.5], [5, 11, 2.5], wing);
        }, [0, 0, 20]);
        b.group('wing_right', [-4, 11, 1], () => {
          b.box('wing_right_box', [-5, 7, -0.5], [-4, 11, 2.5], wing);
        }, [0, 0, -20]);
        // a brass stalk leaning forward-left with a plus-shaped tip, as in the concept
        b.group('antenna', [0, 15, 0], () => {
          b.box('antenna_rod', [-0.5, 15, -0.5], [0.5, 16, 0.5], rod);
          b.box('antenna_tip#1', [-0.5, 16, -0.5], [0.5, 19, 0.5], tip);
          b.box('antenna_tip#2', [-1.5, 17, -0.5], [1.5, 18, 0.5], tip);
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
