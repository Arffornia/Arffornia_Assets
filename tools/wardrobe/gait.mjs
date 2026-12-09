// Keyframes for legged pets, solved by two-link IK so planted feet do not slide (the lint's gait check).
// A leg is a thigh bone at the hip and a shin bone at the knee, both turning about x, modelled straight down;
// the bind pose bends them so the foot stands on the ground under the hip. The pet faces -z and walks to -z,
// so a planted foot moves to +z at the walking speed. Angles in three.js sense (x > 0 swings a leg forward).
const RAD = Math.PI / 180;

// absolute segment angles that put the foot at (fz, fy) relative to the hip, in the (z, y) plane
export function legIk(fz, fy, L1, L2, knee = 'front') {
  const d = Math.min(Math.hypot(fz, fy), L1 + L2 - 1e-6);
  const phi = Math.atan2(-fz, -fy);
  const alpha = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const a = knee === 'front' ? phi + alpha : phi - alpha;
  const kz = -L1 * Math.sin(a), ky = -L1 * Math.cos(a);
  const b = Math.atan2(-(fz - kz), -(fy - ky));
  return { thigh: a / RAD, shin: (b - a) / RAD };
}

// bind-pose rotations for a leg standing with its foot under the hip at hip height H
export const standAngles = (H, L1, L2, knee) => legIk(0, -H, L1, L2, knee);

// Foot path over one cycle, u in [0, 1): stance (duty share) slides from front to back at speed, swing lifts and returns
function footAt(u, stride, duty, lift) {
  if (u < duty) return [-stride / 2 + (stride * u) / duty, 0];
  const s = (u - duty) / (1 - duty);
  return [stride / 2 - (stride * (1 - Math.cos(Math.PI * s))) / 2, lift * Math.sin(Math.PI * s)];
}

// legs: [{ thigh, shin, H, L1, L2, phase (0..1), knee }]; returns tracks for kit Model.anim()
export function gaitTracks(legs, { speed, cycle, duty = 0.6, lift = 1.5, samples = 48 }) {
  const stride = speed * cycle * duty, tracks = {};
  for (const leg of legs) {
    const rest = standAngles(leg.H, leg.L1, leg.L2, leg.knee);
    const th = [], sh = [];
    for (let i = 0; i <= samples; i++) {
      const t = (cycle * i) / samples, u = (((i / samples) + leg.phase) % 1 + 1) % 1;
      const [fz, fy] = footAt(u, stride, duty, lift);
      const q = legIk(fz, -leg.H + fy, leg.L1, leg.L2, leg.knee);
      th.push([+t.toFixed(4), [+(q.thigh - rest.thigh).toFixed(3), 0, 0]]);
      sh.push([+t.toFixed(4), [+(q.shin - rest.shin).toFixed(3), 0, 0]]);
    }
    tracks[leg.thigh] = { rotation: th }; tracks[leg.shin] = { rotation: sh };
  }
  return tracks;
}

// a smooth closed loop for one channel: value(t) = amp * sin(2 pi (t / period + phase)), sampled; `length` repeats
// it over a longer animation (a whole number of periods, or the loop would not close)
export function waveTrack(axis, amp, period, { phase = 0, samples = 24, channel = 'rotation', offset = 0, length = period } = {}) {
  const k = { x: 0, y: 1, z: 2 }[axis], keys = [], n = Math.round((samples * length) / period);
  for (let i = 0; i <= n; i++) { const t = (period * i) / samples, v = [0, 0, 0]; v[k] = +(offset + amp * Math.sin(2 * Math.PI * (i / samples + phase))).toFixed(3); keys.push([+t.toFixed(4), v]); }
  return { [channel]: keys };
}

// whole turns about one axis over a period: linear keys every quarter turn (catmull or long linear spans cut corners)
export function spinTrack(axis, turns, period) {
  const k = { x: 0, y: 1, z: 2 }[axis], n = Math.abs(turns) * 4, keys = [];
  for (let i = 0; i <= n; i++) { const v = [0, 0, 0]; v[k] = (360 * turns * i) / n; keys.push([+((period * i) / n).toFixed(4), v]); }
  return { rotation: keys };
}
