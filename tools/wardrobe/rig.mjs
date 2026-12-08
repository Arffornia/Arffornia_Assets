// The vanilla player model as boxes and poses, in Blockbench units (px, y up, feet at 0, the face looks
// towards -z). Plain data and pure functions, no imports: the lint (node) and the stage (browser) load this
// same file, so the poses the lint checks are the poses the renders show.
//
// Rotations are degrees in three.js sense, applied in ZYX order like render/bbmodel.js:
//   x > 0 swings a limb forward (towards the face) and tilts the head back (looking up).
// Poses follow vanilla HumanoidModel.setupAnim at its extremes (limbSwingAmount 1 = sprint).

export const VARIANTS = ['wide', 'slim'];

// base boxes (no overlay) and their pivots; overlay = the second skin layer's inflate
export function parts(variant = 'wide') {
  const arm = variant === 'slim' ? 3 : 4, armY = variant === 'slim' ? 21.5 : 22;
  return {
    head: { from: [-4, 24, -4], to: [4, 32, 4], pivot: [0, 24, 0], overlay: 0.5 },
    body: { from: [-4, 12, -2], to: [4, 24, 2], pivot: [0, 24, 0], overlay: 0.25 },
    right_arm: { from: [-4 - arm, 12, -2], to: [-4, 24, 2], pivot: [-5, armY, 0], overlay: 0.25 },
    left_arm: { from: [4, 12, -2], to: [4 + arm, 24, 2], pivot: [5, armY, 0], overlay: 0.25 },
    right_leg: { from: [-4, 0, -2], to: [0, 12, 2], pivot: [-1.9, 12, 0], overlay: 0.25 },
    left_leg: { from: [0, 0, -2], to: [4, 12, 2], pivot: [1.9, 12, 0], overlay: 0.25 },
  };
}

// slot -> the rig part a worn cosmetic follows (aura follows the whole player, from the feet)
export const ANCHORS = { head: 'head', back: 'body', aura: null };

const R2D = 180 / Math.PI;
const walk = (k, amount = 1) => {
  const phase = (k / 8) * 2 * Math.PI, arm = Math.cos(phase) * amount * R2D, leg = Math.cos(phase) * 1.4 * amount * R2D;
  return { right_arm: { rot: [arm, 0, 5] }, left_arm: { rot: [-arm, 0, -5] }, right_leg: { rot: [-leg, 0, 0] }, left_leg: { rot: [leg, 0, 0] } };
};
// sneaking moves the pivots (vanilla 1.21: body 3.2 px down, head 4.2, arms 5.2, legs 4 px back)
const SNEAK = {
  body: { rot: [-28.6, 0, 0], at: [0, 20.8, 0] }, head: { at: [0, 19.8, 0] },
  right_arm: { rot: [-22.9, 0, 0], dy: -3.2 }, left_arm: { rot: [-22.9, 0, 0], dy: -3.2 },
  right_leg: { at: [-1.9, 11.8, 4] }, left_leg: { at: [1.9, 11.8, 4] },
};
const merge = (...ps) => { const out = {}; for (const p of ps) for (const [k, v] of Object.entries(p)) out[k] = { ...(out[k] || {}), ...v }; return out; };

export const POSES = {
  idle: { right_arm: { rot: [0, 0, 5] }, left_arm: { rot: [0, 0, -5] } },
  ...Object.fromEntries([0, 1, 2, 3, 4, 5, 6, 7].map((k) => [`sprint_${k}`, walk(k)])),
  sneak: SNEAK,
  sneak_look_down: merge(SNEAK, { head: { rot: [-90, 0, 0] } }),
  look_up: { head: { rot: [90, 0, 0] } },
  look_up_45: { head: { rot: [45, 0, 0] } },
  look_down: { head: { rot: [-90, 0, 0] } },
  look_left: { head: { rot: [0, 60, 0] } },
  look_right: { head: { rot: [0, -60, 0] } },
  look_up_left: { head: { rot: [60, 60, 0] } },
  // bow: both arms follow the head's pitch
  aim: { right_arm: { rot: [90, -6, 0] }, left_arm: { rot: [90, 30, 0] } },
  aim_up: { head: { rot: [45, 0, 0] }, right_arm: { rot: [135, -6, 0] }, left_arm: { rot: [135, 30, 0] } },
  aim_down: { head: { rot: [-60, 0, 0] }, right_arm: { rot: [30, -6, 0] }, left_arm: { rot: [30, 30, 0] } },
  // attack swing: the body twists and the arms ride on it
  swing: { body: { rot: [0, 11, 0] }, right_arm: { rot: [120, 11, 0], orbit: 11 }, left_arm: { rot: [0, 11, 0], orbit: 11 } },
  // riding / sitting
  sit: { right_leg: { rot: [81, 18, 0] }, left_leg: { rot: [81, -18, 0] }, right_arm: { rot: [36, 0, 0] }, left_arm: { rot: [36, 0, 0] } },
  // emotes (playerAnimator / Emotecraft) can raise both arms: the worst case for hats and backpacks
  arms_up: { right_arm: { rot: [170, 0, 10] }, left_arm: { rot: [170, 0, -10] } },
  arms_back: { right_arm: { rot: [-60, 0, 8] }, left_arm: { rot: [-60, 0, -8] } },
};

// Resolve a pose: every part gets { pivot, rot } (pivot moved by the pose, rot in degrees)
export function posed(name = 'idle', variant = 'wide') {
  const P = POSES[name]; if (!P) throw new Error(`unknown pose ${name}`);
  const base = parts(variant), out = {};
  for (const [part, b] of Object.entries(base)) {
    const p = P[part] || {};
    let pivot = p.at ? [...p.at] : [...b.pivot];
    if (p.dy) pivot[1] += p.dy;
    if (p.orbit) { // arm pivots orbit the body's y axis when the body twists
      const a = (p.orbit * Math.PI) / 180, [x, , z] = pivot;
      pivot = [x * Math.cos(a) + z * Math.sin(a), pivot[1], -x * Math.sin(a) + z * Math.cos(a)];
    }
    out[part] = { ...b, pivot, rest: b.pivot, rot: p.rot || [0, 0, 0] };
  }
  return out;
}

export const POSE_NAMES = Object.keys(POSES);

// Extreme poses: vanilla's own parts clip each other there (the head sinks into the back looking straight up),
// players rarely hold them in third person. The fit lint reports clips there as warnings, not errors.
export const EXTREME = new Set(['look_up', 'look_up_left', 'arms_up']);
