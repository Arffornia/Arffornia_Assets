// The guided camera, as a pure function of the moment: [eye, target, fov]. Whoever leaves it only leaves this; the launch never waits for a camera.
import { timing, ramp, mix, WARM, SHIP_WARM } from '../c5_motion.mjs';
import { PAD, GRIP } from '../c5_spec.mjs';
export function film(grade, t, level, bones, clock) {
  const G = timing(grade, level), { F, I, C, Ts, S, L, g, down, fuel, end } = G, b = (k) => (bones[k].p || [0, 0, 0]).map((v) => v / 16), sh = b('ship'), sway = Math.sin(clock * 0.35) * 0.6;
  const foot = 21, nose = (PAD + 508 + L.top) / 16, mid = (foot + nose) / 2, up = L.lift / 16, ring = (PAD + 345 + L.top) / 16 + up, grip = (GRIP + (level === 3 ? 65 : 0)) / 16 + up, orbit = (a, r, y, ty, f) => [[Math.sin(a) * r, y, Math.cos(a) * r], [0, ty, 0], f];
  if (t < I - (g ? 2 : 0.9)) return [[-30 + t * 0.9, 9 + t * 0.35, 54 - t * 0.6], [0, mid - 4 + t * 0.3, 0], 60];
  if (t < I + (g ? 0.35 : 0.2)) return [[24, 23.5, 13 + sway], [0, 21.5, -1], 52];
  if (t < F + 1.7) return [[15 + sway, 1.62, 36 + (t - I) * 0.8], [0, 23 + sh[1] * 0.6, 0], 74];
  if (t < Ts - 0.5 || (!G.boosters && t < F + 7)) return [[-58, 6 + (t - F), 88], [sh[0] * 0.5, 30 + sh[1] * 0.93, sh[2] * 0.7], 50];
  if (G.boosters && t < Ts + 5) { const by = b('booster_r')[1] + 30, k = ramp(t, Ts + 1.3, Ts + 2.8), gap = Math.abs(sh[1] + 45 - by), y = mix(by + Math.min(gap, 130) / 2, by, k), D = mix(Math.min(150, gap * 0.95 + 58), 88, k); return [[-D * 0.66, y - 16, D * 0.75], [0, y, -6], 62]; }
  // the empty tower gets ready: the carriage climbs, the jaws travel closed
  if (t < F + 17 || (!G.boosters && t < S - 18)) { const a = -0.55 + (t - F) * 0.012, y = 34 + 20 * ramp(t, F + 6, F + 15); if (t < F + 17) return orbit(a, 46, y + 3, y + 2, 56); const w = (t - F - 17) / Math.max(1, S - F - 35); return orbit(mix(-0.9, 0.7, w), 60, 15, 24, 56); }
  if (G.boosters && t < C + 11) {
    const r = b('booster_r');
    if (t < C - WARM + 2) return [[r[0] + 24, r[1] + 47, r[2] + 30], [r[0] - 4, r[1] + 30, r[2]], 62];
    if (t < C - 3.6) return [[13, r[1] + 33, 48], [0, r[1] + 29, -4], 64];
    if (t < C + 4) { const k = ramp(t, C - 3.6, C); return [[mix(13, sway * 2, k), mix(r[1] + 33, grip + 2, k), mix(48, 46, k) - Math.max(0, t - C) * 0.5], [0, mix(r[1] + 29, grip - 5, k), -4], mix(64, 62, k)]; }
    const a = 0.62 - (t - C - 4) * 0.02; return [[Math.sin(a) * 34, grip + 4, Math.cos(a) * 34], [5, grip - 3, -3], 54];
  }
  if (G.boosters && t < S - 18) { const w = (t - C - 11) / (S - C - 29); return w < 0.5 ? orbit(mix(-0.8, 0.1, w * 2), 74, 14 + w * 12, 36, 58) : [[mix(-30, 30, w * 2 - 1), 7, 44], [mix(-9, 9, w * 2 - 1), 6.5, 9], 58]; }
  if (t < S - SHIP_WARM + 2.4) return [[34, sh[1] + 34, sh[2] + 40], [0, sh[1] + 35, sh[2]], 60];
  // beside the ship all the way down: the tower and its open jaws climb into the picture from below
  if (t < S + 3) { const k = ramp(t, S - 4.5, S - 0.6); return [[mix(34, 25, k), mix(sh[1] + 56, ring + 7, k), mix(46, 17, k) - Math.max(0, t - S) * 0.5], [0, mix(sh[1] + 34, ring - 1, k), -2], mix(64, 58, k)]; }
  if (G.hug && t < down[0] - 1) return [[sway * 3, ring - 1, 47], [0, ring - 9, 0], 58];
  if (t < down[1] - 5) { const u = (t - S) * 0.012; return [[Math.sin(-0.6 + u) * 62, 13, Math.cos(-0.6 + u) * 62], [0, 38 + sh[1] * 0.6, 0], 60]; }
  if (t < down[1] + 2.5) return [[21, 25.5, 18 + sway], [2, 22 + sh[1] * 0.7, 0], 54];
  if (t < fuel[1] && g) { const w = (t - fuel[0]) / (fuel[1] - fuel[0]); return orbit(mix(-0.75, 0.15, w), 62, 24, mid - 6, 54); }
  const u = (t - end) * 0.02; return orbit(0.45 + u, 82, 30, mid - 2, 50);
}
