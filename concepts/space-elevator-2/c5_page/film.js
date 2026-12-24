// The guided camera, as a pure function of the moment: [eye, target, fov]. Whoever leaves it only leaves this; the launch never waits for a camera.
import { timing, ramp, mix, flight, FLIP, BOOST, UPRIGHT, WARM, SHIP_WARM } from '../c5_motion.mjs';
import { PAD, GRIP, BX } from '../c5_spec.mjs';
const blendShot = (a, b, u) => (u <= 0 ? a : u >= 1 ? b : [a[0].map((v, i) => mix(v, b[0][i], u)), a[1].map((v, i) => mix(v, b[1][i], u)), mix(a[2], b[2], u)]);
export function film(grade, t, level, bones, clock) {
  const G = timing(grade, level), { F, I, C, Ts, S, L, g, down, fuel, end } = G, b = (k) => (bones[k].p || [0, 0, 0]).map((v) => v / 16), sh = b('ship'), sway = Math.sin(clock * 0.35) * 0.6;
  const foot = PAD / 16, nose = (PAD + (L.tip || 508 + L.top)) / 16, mid = (foot + nose) / 2, up = L.lift / 16, ring = (PAD + 345 + L.top) / 16 + up, grip = (GRIP + L.top) / 16 + up, orbit = (a, r, y, ty, f) => [[Math.sin(a) * r, y, Math.cos(a) * r], [0, ty, 0], f];
  if (t < I - (g ? 2 : 0.9)) return [[-30 + t * 0.9, 9 + t * 0.35, 54 - t * 0.6], [0, mid - 4 + t * 0.3, 0], 60];
  if (t < I + (g ? 0.35 : 0.2)) return [[24, 23.5, 13 + sway], [0, 21.5, -1], 52];
  if (t < F + 1.7) return [[15 + sway, 1.62, 36 + (t - I) * 0.8], [0, 23 + sh[1] * 0.6, 0], 74];
  if (t < Ts - 0.5 || (!G.boosters && t < F + 7)) return [[-58, 6 + (t - F), 88], [sh[0] * 0.5, 30 + sh[1] * 0.93, sh[2] * 0.7], 50];
  // one shot from the separation to the hands of the tower: first both boosters, then the right one, square to the plane it turns in
  if (G.boosters && t < C + 4) {
    const r = b('booster_r'), f = flight(G, 'r'), v = t - Ts, far = Math.hypot(f.x.back, f.z.back), [nx, nz] = [f.x.back / far, f.z.back / far], heart = f.h / 16;
    const k = ramp(v, 0.8, 3.4), gap = 60 * Math.tanh((sh[1] - r[1]) / 60), cx = mix(0, r[0] + BX / 16, k), cy = r[1] + PAD / 16 + heart + gap * 0.3 * (1 - k), D = mix(mix(74, 96, ramp(v, 0, 0.8)), 46, k);
    const a = [[cx + nz * D * mix(0.9, 1, k), cy + mix(-6, 9, k), r[2] - nx * D], [cx, cy, r[2]], 56], down = f.burn;
    if (v < BOOST[1]) return [a[0], a[1], a[2]];
    // it swings to the front of the tower while the booster comes upright, then waits by the hands
    const w = ramp(v, UPRIGHT[0], down + 1.5), stay = ramp(t, C - 4, C), ox = (r[0] + BX / 16) * 0.8 * (1 - ramp(t, C - 10, C - 4)), q = [[mix(16, sway * 2, stay) + ox, mix(r[1] + PAD / 16 + heart + 2, grip + 2, stay), 48], [ox, mix(r[1] + PAD / 16 + heart - 1, grip - 5, stay), -4], 62];
    return blendShot(a, q, w);
  }
  // the empty tower gets ready: the carriage climbs, the jaws travel closed
  if (t < F + 17 || (!G.boosters && t < S - 18)) { const a = -0.55 + (t - F) * 0.012, y = 34 + 20 * ramp(t, F + 6, F + 15); if (t < F + 17) return orbit(a, 46, y + 3, y + 2, 56); const w = (t - F - 17) / Math.max(1, S - F - 35); return orbit(mix(-0.9, 0.7, w), 60, 15, 24, 56); }
  if (G.boosters && t < C + 11) { const k = ramp(t, C + 4, C + 9), a = 0.62 * k; return [[Math.sin(a) * mix(48, 34, k) + sway * 2 * (1 - k), grip + mix(2, 4, k), Math.cos(a) * mix(48, 34, k)], [5 * k, grip - mix(5, 3, k), -4], mix(62, 54, k)]; }
  if (G.boosters && t < S - 18) { const w = (t - C - 11) / (S - C - 29); return w < 0.5 ? orbit(mix(-0.8, 0.1, w * 2), 74, 14 + w * 12, 36, 58) : [[mix(-30, 30, w * 2 - 1), 7, 44], [mix(-9, 9, w * 2 - 1), 6.5, 9], 58]; }
  if (t < S - SHIP_WARM + 2.4) return [[34, sh[1] + 34, sh[2] + 40], [0, sh[1] + 35, sh[2]], 60];
  // no cut from here until the rocket stands on its pad: the ship comes down, the arms bring the boosters in, the clamps close, the hands let go, all goes down
  if (G.hug && t < down[1] + 2.5) {
    const tied = G.hug[1] + 1.8, low = sh[1] - up, near = ramp(t, G.hug[0] + 3, tied - 1), wide = ramp(t, down[0], down[0] + 14), pad = ramp(t, down[1] - 14, down[1] - 1), drop = Math.min(0, low);
    const come = [[34, sh[1] + 56, 46], [0, sh[1] + 34, -2], 64], tall = (nose - foot) / 45, front = [[sway * 2, ring - 3, 50 * Math.max(1, tall)], [0, (nose + foot) / 2 + up, 0], 58], hands = ramp(t, tied + 1.4, tied + 3), close = blendShot([[5 + sway, grip + 6 + drop, 25], [0.4, grip - 1.6 + drop, 0], 40], [[17 + sway, grip + 8 + drop, 17.5], [4.4, grip - 0.2 + drop, 0], 38], hands), far = [[-30, foot - 5, 60], [0, foot + 11 + sh[1] * 0.8, 0], 58], seat = [[21, foot + 4.5, 18 + sway], [2, foot + 1 + sh[1] * 0.7, 0], 54];
    return blendShot(blendShot(blendShot(blendShot(come, front, ramp(t, S - 5, S + 1)), close, near), far, wide), seat, pad);
  }
  // beside the ship all the way down: the tower and its open jaws climb into the picture from below
  if (t < S + 3) { const k = ramp(t, S - 4.5, S - 0.6); return [[mix(34, 25, k), mix(sh[1] + 56, ring + 7, k), mix(46, 17, k) - Math.max(0, t - S) * 0.5], [0, mix(sh[1] + 34, ring - 1, k), -2], mix(64, 58, k)]; }
  if (t < down[1] - 5) { const u = (t - S) * 0.012; return [[Math.sin(-0.6 + u) * 62, 13, Math.cos(-0.6 + u) * 62], [0, 38 + sh[1] * 0.6, 0], 60]; }
  if (t < down[1] + 2.5) return [[21, 25.5, 18 + sway], [2, 22 + sh[1] * 0.7, 0], 54];
  if (t < fuel[1] && g) { const w = (t - fuel[0]) / (fuel[1] - fuel[0]); return orbit(mix(-0.75, 0.15, w), 62, 24, mid - 6, 54); }
  const u = (t - end) * 0.02; return orbit(0.45 + u, 82, 30, mid - 2, 50);
}
