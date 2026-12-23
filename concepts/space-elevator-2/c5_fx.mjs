// Concept 5 particles: every puff is four vectors drawn once from a seed, then moved by age alone (see the vertex shader in c5_page/fx.js).
// birth = x y z t0 | vel = vx vy vz life | size = s0 s1 drag gravity | misc = seed kind floor roll.   Blocks and seconds.
import { PAD, BX, HZ, HX, REACH, A_OPEN, GRIP, LIFT, FROST, RS, RB, BELLS, HOSE_A } from './c5_spec.mjs';
import { GRADES, STEP, launchPose } from './c5_motion.mjs';

export const KIND = { smoke: 0, steam: 1, water: 2, ice: 3, fire: 4, spark: 5, trail: 6, dust: 7 };
const RAD = Math.PI / 180;
function random(seed) { let a = seed * 2654435761 | 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function bank() { const d = { birth: [], vel: [], size: [], misc: [] }; return { d, add(p, t, v, life, s0, s1, drag, grav, kind, floor, roll, r) { d.birth.push(p[0], p[1], p[2], t); d.vel.push(v[0], v[1], v[2], life); d.size.push(s0, s1, drag, grav); d.misc.push(r(), kind, floor, roll); } }; }
// world place (blocks) of a point given in rest px on a flying part
export function place(bone, tr, q) {
  const o = bone === 'ship' ? [0, PAD, 0] : [bone === 'booster_r' ? BX : -BX, PAD, 0], [rx, ry, rz] = (tr.r || [0, 0, 0]).map((v) => v * RAD); let [x, y, z] = q.map((v, i) => v - o[i]);
  [y, z] = [y * Math.cos(rx) - z * Math.sin(rx), y * Math.sin(rx) + z * Math.cos(rx)]; [x, z] = [x * Math.cos(ry) + z * Math.sin(ry), -x * Math.sin(ry) + z * Math.cos(ry)]; [x, y] = [x * Math.cos(rz) - y * Math.sin(rz), x * Math.sin(rz) + y * Math.cos(rz)];
  return [x, y, z].map((v, i) => (v + o[i] + tr.p[i]) / 16);
}

// q: quality, 0.15 to 1; fewer puffs are drawn larger
export function launchFx(grade, q = 1) {
  const G = GRADES[grade], { F, I, S, C, Ts, g } = G, r = random(11 + grade), B = bank(), pw = [0.55, 1, 1.45][g], big = q < 1 ? q ** -0.33 : 1, N = (n) => Math.round(n * q), R = (a, b) => a + (b - a) * r(), end = 17.7;
  const add = (p, t, v, life, s0, s1, drag, grav, kind, floor = 0, roll = 0) => B.add(p, t, v, life, s0 * big, s1 * big, drag, grav, kind, floor, roll, r), pose = (t) => launchPose(grade, t).bones;
  // fire thrown out of both ends of the trench
  for (let i = 0; i < N(520 * pw); i++) { const s = i % 2 ? 1 : -1; add([s * R(7.4, 8.4), end + R(-0.7, 0.9), R(-3.3, 3.3)], R(I, F + 1.3), [s * R(22, 42), R(-2, 7), R(-5, 5)], R(0.25, 0.7), R(1, 1.7), R(0.3, 0.9), 2.2, -4, KIND.fire); }
  // the two wings of smoke: thrown out, falling off the deck, rolling over the ground
  for (let i = 0; i < N(10500 * pw); i++) { const s = i % 2 ? 1 : -1, k = r(), wide = r() < 0.34, sp = R(12, 40) * (0.65 + 0.35 * pw), t = I + 0.3 + (F + 1.65 - I) * r() ** 0.85, vz = (wide ? R(-26, 26) : R(-11, 11)) * (0.7 + 0.3 * pw);
    add([s * R(7.6, 9.2), end + R(-1, 1.4), R(-3.4, 3.4)], t, [s * sp, R(-3, 5), vz], R(3.6, 7.5) * (0.75 + 0.25 * pw), R(0.35, 0.8), (0.55 + 2.4 * r() ** 2.6) * (0.85 + 0.15 * pw), R(0.75, 1.25), R(13, 26), KIND.smoke, k * k * 4.5, R(1.2, 4.6) * (0.6 + 0.4 * pw)); }
  // steam boiling over the walls of the trench, front and back
  for (let i = 0; i < N((g ? 170 : 130) * pw); i++) { const s = r() < 0.62 ? 1 : -1; add([R(-8, 8), 20.2, s * R(4.3, 5.4)], R(I, F + 1.4), [R(-4, 4), R(0, 4), s * R(7, 19)], R(1.8, 3.6), R(0.3, 0.6), R(0.6, 1.5), 1.1, R(9, 17), KIND.steam, 0, R(0.4, 2)); }
  if (g) {
    for (let i = 0; i < N(3600); i++) { const s = r() < 0.5 ? 1 : -1, out = r() < 0.4; out ? add([s * 8.6, 17.4, R(-3.4, 3.4)], R(I - 1.9, F + 2.4), [s * R(2.5, 5), R(-0.5, 0.5), 0], 1.6, 0.3, 0.26, 0.1, 22, KIND.water, 0) : add([R(-8, 8), 20, s * 3.7], R(I - 2.2, F + 1.6), [R(-0.6, 0.6), R(0, 2), -s * R(3, 7)], 0.75, 0.24, 0.16, 0.1, 20, KIND.water, 17); }
    for (let i = 0; i < N(420); i++) { const s = r() < 0.5 ? 1 : -1; add([s * R(8, 13), 0.2, R(-5, 5)], R(I - 1.2, F + 1), [s * R(1, 5), R(0.5, 3), R(-3, 3)], R(0.8, 1.8), 0.3, R(0.8, 1.6), 1.5, 0.5, KIND.steam); }
    // sparks that burn off stray fuel under the bells
    for (let i = 0; i < N(420); i++) { const s = r() < 0.5 ? 1 : -1, x = [0, 88, -88][i % 3] / 16; add([x + s * 2.2, 20.3, R(-0.4, 0.4)], R(I - 1.2, I + 0.25), [-s * R(5, 13), R(-1, 3), R(-3, 3)], R(0.25, 0.6), 0.13, 0.05, 0.5, 16, KIND.spark, 17.6); }
  }
  // frost breaks off in slabs when the engines light
  const slab = (bone, x, rad, y0, h, n) => { for (let i = 0; i < N(n); i++) { const a = r() * 6.283, y = y0 + h * r(); add([(x + Math.sin(a) * rad) / 16, y / 16, (Math.cos(a) * rad) / 16], I + 0.1 + r() ** 1.6 * 2.4, [Math.sin(a) * R(0.6, 2.4), R(-1, 0.4), Math.cos(a) * R(0.6, 2.4)], R(1.6, 3.2), R(0.25, 0.75), R(0.2, 0.5), 0.15, 21, KIND.ice, r() < 0.5 ? 0 : 0); } };
  slab('ship', 0, RS + 2, FROST.ship[0], FROST.ship[1], 170 * (0.6 + 0.4 * pw)); if (g) for (const s of [-1, 1]) slab('b', s * BX, RB + 2, FROST.boost[0], FROST.boost[1], 90);
  for (let i = 0; i < N(150 * pw); i++) { const a = r() * 6.283; add([(Math.sin(a) * (RS + 3)) / 16, R(24.6, 33), (Math.cos(a) * (RS + 3)) / 16], R(I + 0.05, I + 1), [Math.sin(a) * 3, R(-4, -1), Math.cos(a) * 3], R(0.8, 2), 0.5, R(1, 2), 1, 2, KIND.steam); }
  // hoses let go in a breath of cold gas
  const h0 = I - (g ? 2.6 : 1.2); for (let i = 0; i < N(130); i++) { const s = i % 2 ? 1 : -1; add([(s * 21) / 16, (PAD + 147) / 16, -2.9], h0 + r() * 0.8, [s * R(1, 6), R(-3, 2), R(-4, 3)], R(0.8, 1.8), 0.25, R(0.9, 1.9), 1.6, 2, KIND.steam); }
  // trail: equal steps of height, so it stays dense while the rocket speeds up
  const top = F + 9; let last = null, acc = 0; const step = (g ? 0.036 : 0.06) / q;
  for (let t = F; t < top; t += 0.01) {
    const o = pose(t), three = g && t < Ts, p = place('ship', o.ship, [0, PAD - 70 - 105 * Math.min(1, Math.max(0, o.ship.p[1] - 500) / 1500), 0]); if (last) { acc += Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2]); } last = p; const hi = (p[1] - 20) / 250, dens = step * (1 + hi * 3.2) * (t < Ts ? 1 : 1.8);
    while (acc > dens) { acc -= dens; const x = three ? [0, BX, -BX][Math.floor(r() * 3)] / 16 : 0, w = 0.8 + hi * 2; add([p[0] + x + R(-w, w), p[1] - R(0, 1.5), p[2] + R(-w, w)], t + R(0, 0.05), [R(-2, 2), R(-9, -2) * (1 - Math.min(1, hi)), R(-2, 2)], (g ? R(4, 7) + 15 * Math.min(1, hi) * r() : R(2.2, 4)), R(0.5, 1) * (1 + hi), R(1.1, 2.3) * (1 + hi * 1.5), 0.9, -0.03, KIND.trail, 0, 0); }
  }
  if (g) {
    // separation: a white burst and a wide thin bell of gas
    const sp = place('ship', pose(Ts).ship, [0, PAD, 0]); for (let i = 0; i < N(420 * pw); i++) { const a = r() * 6.283, v = R(10, 40); add([sp[0] + R(-3, 3), sp[1] + R(0, 14), sp[2] + R(-3, 3)], Ts + r() * 0.35, [Math.sin(a) * v, R(-14, 30), Math.cos(a) * v], R(0.9, 2.4), R(0.6, 1.2), R(1.2, 2.8), 1.2, 0, KIND.steam); }
    for (const k of ['l', 'r']) { const b = `booster_${k}`, s = k === 'r' ? 1 : -1, Ck = C + (k === 'r' ? 0 : 0.35), t1 = Ck - 4.3, x0 = (s * BX) / 16;
      const jet = (n, a, z, y, spd, life, s0, s1, kind, spread = 0.8) => { for (let i = 0; i < N(n); i++) { const t = R(a, z), tr = pose(t)[b], p = place(b, tr, [s * BX, y, 0]), p2 = place(b, tr, [s * BX, y - 16, 0]); add([p[0] + R(-spread, spread), p[1], p[2] + R(-spread, spread)], t, [0, 1, 2].map((j) => (p2[j] - p[j]) * spd * R(0.7, 1.2) + R(-2.5, 2.5)), R(life * 0.6, life * 1.3), s0, s1 * R(0.7, 1.3), 1.4, 0.2, kind, 0, 1.4); } };
      jet(150, Ts + 1.7, Ts + 3.1, PAD - 40, 26, 3.5, 1.1, 3.6, KIND.trail); jet(80, Ts + 0.4, Ts + 1.2, PAD + 320, -10, 1, 0.4, 1.6, KIND.steam); jet(60, Ts + 3.2, Ts + 4.4, PAD + 320, 10, 1, 0.4, 1.6, KIND.steam);
      jet(900, t1, Ck - 0.05, PAD - 90, 24, 2.4, 0.5, 1.5, KIND.trail, 1); jet(200, t1, Ck, PAD - 60, 30, 0.35, 0.9, 0.3, KIND.fire, 0.6);
      const hx = (s * (HX + REACH * Math.sin(A_OPEN * RAD))) / 16, hz = (HZ + REACH * Math.cos(A_OPEN * RAD)) / 16, hy = (GRIP + LIFT) / 16;
      for (let i = 0; i < N(230); i++) { const a = r() * 6.283, v = R(5, 17); add([hx + Math.sin(a) * 1.4, R(0.2, 1), hz + Math.cos(a) * 1.4], R(Ck - 1.9, Ck + 0.1), [Math.sin(a) * v, R(0, 3), Math.cos(a) * v], R(1.8, 4.2), 0.6, R(1.4, 3), 1.2, 0.4, KIND.dust, 0, 0.8); }
      for (let i = 0; i < N(90); i++) { const a = r() * 6.283; add([hx + Math.sin(a) * 1.9, hy + 0.2, hz + Math.cos(a) * 1.9], Ck - 0.04 + r() * 0.12, [Math.sin(a) * R(2, 9), R(1, 7), Math.cos(a) * R(2, 9)], R(0.4, 1.1), 0.14, 0.05, 0.4, 19, KIND.spark, 0); }
      for (let i = 0; i < N(70); i++) { const t = Ck + r() * 5, tr = pose(t)[b], p = place(b, tr, [s * BX, PAD - 10, 0]); add([p[0] + R(-1, 1), p[1], p[2] + R(-1, 1)], t, [R(-0.6, 0.6), R(-1.5, 0), R(-0.6, 0.6)], R(0.8, 1.7), 0.18, R(0.35, 0.8), 0.5, 5, KIND.steam); } void x0; }
  }
  if (g) {
    // the reassembly: seats take the weight, the trench is washed and steams, full boosters breathe
    const at = (k, u) => C + STEP[k][0] + (STEP[k][1] - STEP[k][0]) * u;
    for (let i = 0; i < N(160); i++) { const s = i % 2 ? 1 : -1, a = r() * 6.283; add([(s * BX) / 16 + Math.sin(a) * 1.6, 21.3, Math.cos(a) * 1.6], at('seat', 0.97) + r() * 0.2, [Math.sin(a) * R(2, 7), R(0, 2), Math.cos(a) * R(2, 7)], R(0.8, 1.9), 0.25, R(0.6, 1.2), 1.6, 3, KIND.dust, 17.6); }
    for (let i = 0; i < N(3400); i++) { const s = r() < 0.5 ? 1 : -1, t = at('wash', r() * 0.95); r() < 0.45 ? add([s * 8.6, 17.4, R(-3.4, 3.4)], t, [s * R(2, 4), R(-0.5, 0.3), 0], 1.6, 0.3, 0.24, 0.1, 22, KIND.water, 0) : add([R(-8, 8), 20, s * 3.7], t, [R(-0.6, 0.6), R(0, 2), -s * R(3, 7)], 0.75, 0.24, 0.16, 0.1, 20, KIND.water, 17); }
    // four jets from the corners of the table play up and down the boosters
    for (let i = 0; i < N(4200); i++) { const s = i % 2 ? 1 : -1, z = i % 4 < 2 ? 1 : -1, u = r(), h = 16 + 7 * Math.sin(u * 18 + (z > 0 ? 0 : 2)), T = 0.62; add([s * 8, 21.4, z * 4.8], at('wash', u), [(s * (5.5 - 8) + R(-0.25, 0.25)) / T, (h - 7.5 + 0.5 * 14 * T * T) / T + R(-0.6, 0.6), (z * (1.6 - 4.8) + R(-0.25, 0.25)) / T], T * R(0.94, 1.02), 0.34, 0.46, 0.02, 14, KIND.water, 0); }
    for (let i = 0; i < N(900); i++) { const s = i % 2 ? 1 : -1, a = r() * 6.283; add([(s * BX) / 16 + Math.sin(a) * 1.75, R(24, 37), Math.cos(a) * 1.75], at('wash', 0.06 + r() * 0.94), [Math.sin(a) * R(0.4, 2.4), R(-3, 0), Math.cos(a) * R(0.4, 2.4)], R(0.6, 1.3), 0.2, 0.12, 0.3, 18, KIND.water, 21); }
    for (let i = 0; i < N(1300); i++) { const s = r() < 0.5 ? 1 : -1; add([s * R(1, 9), 18.6, R(-3.4, 3.4)], at('wash', r() ** 1.3 * 1.05), [s * R(0, 4), R(1.5, 5), R(-1.5, 1.5)], R(2, 4.5), 0.25, R(0.4, 1.15), 0.8, -0.4, KIND.steam, 0, 0.6); }
    for (let i = 0; i < N(1500); i++) { const s = i % 2 ? 1 : -1; add([(s * (BX + RB)) / 16, (PAD + 208) / 16, 0.2], R(C + STEP.fuel[0] + 12, S + 4), [s * R(1.6, 3.8), R(-0.5, 0.5), R(-1, 1.6)], R(1.4, 3), 0.12, R(0.4, 0.95), 1.2, 2.4, KIND.steam); }
  }
  // the ship comes down on its flame: a small version of the launch
  const w = g ? 1 : 0.8; for (let i = 0; i < N(1500 * w); i++) { const s = i % 2 ? 1 : -1; add([s * R(7.6, 9), end + R(-1, 1), R(-3.2, 3.2)], R(S - 1.1, S + 0.15), [s * R(14, 34), R(-6, 0), R(-9, 9)], R(2.6, 5), 0.4, 0.5 + 1.8 * r() ** 2.4, 1, R(13, 24), KIND.smoke, r() * 1.6, R(1, 3.4)); }
  for (let i = 0; i < N(70); i++) { const t = R(S - (g ? 4 : 3), S - 1.6), p = place('ship', pose(t).ship, [0, PAD - 80, 0]); add([p[0] + R(-1.3, 1.3), p[1], p[2] + R(-1.3, 1.3)], t, [R(-2, 2), R(-22, -10), R(-2, 2)], R(1.6, 3.4), 1, R(2, 3.4), 1.3, 0.2, KIND.trail, 21, 1); }
  // the trench steams while it cools, a few embers rise
  for (const [a, b, n] of [[F + 2, F + (g ? 17 : 8), 300 * pw], [S + 0.3, S + 5, 110]]) for (let i = 0; i < N(n); i++) { const t = a + (b - a) * r() ** 1.5, s = r() < 0.5 ? 1 : -1; r() < 0.2 ? add([s * R(1, 8), 18.5, R(-3, 3)], t, [R(-1, 1), R(1.5, 4), R(-1, 1)], R(1, 2.8), 0.12, 0.05, 0.4, -0.5, KIND.spark, 0) : add([s * R(1, 9), 19, R(-3.4, 3.4)], t, [s * R(0, 1.5), R(0.8, 2.6), R(-0.8, 0.8)], R(1.6, 3.4), 0.25, R(0.5, 1.25), 0.5, -0.6, KIND.steam, 0); }
  void HOSE_A; void BELLS; return B.d;
}

// cold breath of the resting rocket, looped; misc.x is compared with the vent rate, so more of it shows as the tanks fill
export function idleFx(q = 1) {
  const r = random(5), B = bank(), R = (a, b) => a + (b - a) * r(), add = (p, v, life, s0, s1, drag, grav, floor = 0) => B.add(p, r() * 8, v, life, s0, s1, drag, grav, KIND.steam, floor, 0.3, r);
  const n = (k) => Math.round(k * q);
  for (const s of [-1, 1]) {
    for (let i = 0; i < n(170); i++) add([(s * RS * 0.76) / 16, (PAD + 194) / 16, (RS * 0.72) / 16], [s * R(1.6, 4), R(-0.6, 0.6), R(1, 3)], R(1.6, 3.2), 0.14, R(0.45, 1), 1.2, 2.2);
    for (let i = 0; i < n(130); i++) add([(s * (BX + RB)) / 16, (PAD + 208) / 16, 0.2], [s * R(1.6, 3.8), R(-0.5, 0.5), R(-1, 1.6)], R(1.4, 3), 0.12, R(0.4, 0.95), 1.2, 2.4);
    for (let i = 0; i < n(50); i++) add([(s * 92) / 16, 11.2, -9.4], [R(-0.5, 0.5), R(1, 2.4), R(-0.5, 0.5)], R(1.2, 2.4), 0.14, R(0.4, 0.8), 0.7, 0);
    for (let i = 0; i < n(60); i++) add([(s * 22) / 16, (PAD + 143) / 16, -2.8], [s * R(0.2, 1), R(-1.4, -0.4), R(-0.8, 0.4)], R(1, 2), 0.15, R(0.5, 0.9), 0.8, 1);
    // heavy mist spilling from the trench
    for (let i = 0; i < n(170); i++) add([s * R(7.8, 8.8), 17.4, R(-3.4, 3.4)], [s * R(0.8, 2.6), 0, R(-0.6, 0.6)], R(3, 6), 0.25, R(0.55, 1.2), 0.7, 1.5, r() * 0.4);
  }
  return B.d;
}
