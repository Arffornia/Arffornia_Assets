// Concept 5: every pose and every signal as a pure function of (grade, t) or (fill). No state, so a flight can be joined midway.
// Positions in px relative to rest, rotations in degrees, world sense. The mod reads the same clips from the .bbmodel.
import { PAD, BX, GZ, HX, HZ, REACH, A_DOCK, A_OPEN, GRIP, LIFT, TOWER, BOOM_Y, CART_Z, HOLD_Y } from './c5_spec.mjs';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (u) => { const v = clamp(u); return v * v * (3 - 2 * v); };
export const ramp = (t, a, b) => smooth((t - a) / (b - a)), lin = (t, a, b) => clamp((t - a) / (b - a)), mix = (a, b, u) => a + (b - a) * u;
const RAD = Math.PI / 180, B = 16;

// F lift-off, I ignition, C boosters caught, S ship down, end ready again
export const GRADES = [
  { id: 'launch', F: 3.2, I: 2.0, S: 15.4, end: 19, boosters: false },
  { id: 'launch_goal', F: 6.5, I: 4.9, C: 26, S: 33.5, end: 41, boosters: true },
  { id: 'launch_stage', F: 10.5, I: 8.7, C: 31, S: 39.5, end: 48, boosters: true },
].map((g, i) => ({ ...g, g: i, Ts: g.F + 5 }));
const OFF = { r: 0, l: 0.35 };

const climb = (g, u) => (u <= 0 ? 0 : g ? 3 * u * u + 0.9 * u ** 3 : 3.8 * u * u + 1.5 * u ** 3) * B;
const drift = (u) => -0.35 * Math.max(0, u - 1.6) ** 2.6 * B;
const lean = (g, u) => { const e = 0.05, dy = climb(g, u + e) - climb(g, u), dz = drift(u + e) - drift(u); return u <= 0.1 ? 0 : (Math.atan2(dz, dy) / RAD) * ramp(u, 1.2, 2.4); };

// the point where an open arm holds a booster, relative to its docked place
export function onArm(k, ang, dy) {
  const s = k === 'r' ? 1 : -1, a = ang * RAD;
  return { p: [s * (HX + REACH * Math.sin(a) - BX), dy, HZ + REACH * Math.cos(a)], r: [0, s * (ang - A_DOCK), 0] };
}

const CATCH_UP = 6; // px the claws give when the weight lands
function carriage(G, t) {
  if (!G.boosters) return { dy: 0, ang: A_DOCK, claw: 0 };
  const { F, C, S } = G, up = ramp(t, F + 3, F + 8), down = ramp(t, S + 3.4, S + 6.4), sag = t > C ? CATCH_UP * Math.exp(-(t - C) * 1.6) * Math.cos((t - C) * 9) * -1 : 0;
  return { dy: LIFT * (up - down) + (down ? sag * (1 - down) : sag), ang: mix(A_DOCK, A_OPEN, ramp(t, F - 3, F - 1) - ramp(t, S + 0.8, S + 3.6)), claw: ramp(t, F - 3.6, F - 3) };
}
const claw = (G, k, t) => { if (!G.boosters) return 0; const c = G.C + OFF[k]; return 54 * (ramp(t, G.F - 3.7, G.F - 3) - ramp(t, c - 0.42, c - 0.02)); };

function boosterFlight(G, k, t) {
  const s = k === 'r' ? 1 : -1, C = G.C + OFF[k], hold = onArm(k, A_OPEN, LIFT);
  const u = t - G.F, us = G.Ts - G.F, v = t - G.Ts;
  if (t < G.Ts) return { p: [0, climb(G.g, u), drift(u)], r: [lean(G.g, u), 0, 0] };
  const y0 = climb(G.g, us), vy = (climb(G.g, us + 0.05) - y0) / 0.05, z0 = drift(us), top = y0 + 92 * B, ap = 2.6, burn = C - 4.3, low = 78 * B;
  let y; if (v < ap) { const q = v / ap; y = y0 + (top - y0) * (1 - (1 - q) ** (Math.min(2.6, (vy * ap) / (top - y0)))); } else if (t < burn) { const q = lin(t, G.Ts + ap, burn); y = mix(top, LIFT + low, q ** 1.55); } else { const q = lin(t, burn, C); y = LIFT + low * (1 - q) ** 2.05; }
  const out = s * (27 * B * ramp(v, 0, 4.2)), home = ramp(t, burn - 5, C - 0.9), late = Math.sin(clamp((t - burn) / 3.4) * Math.PI) * 14 * (1 - lin(t, C - 1.2, C - 0.5));
  const x = mix(out, hold.p[0] - 0, home) + s * late, z = mix(z0 * (1 + 0.6 * ramp(v, 0, 4)), hold.p[2], home);
  // tip over for the boost-back, come upright, then lean into the glide and straighten for the claw
  const tip = -s * (104 * (ramp(v, 0.35, 2.3) - ramp(v, 3, 5))) + s * 9 * (ramp(v, 5, 6.5) - ramp(t, burn + 0.2, C - 1.4));
  const sway = 2.2 * Math.sin(t * 2.1 + s) * (ramp(v, 5, 6) - ramp(t, C - 2, C - 0.7));
  return { p: [x, y, z], r: [lean(G.g, us) * (1 - ramp(v, 0.3, 2)) + sway, mix(0, hold.r[1], ramp(v, 4.5, 9)), tip + sway * 0.6] };
}

function shipFlight(G, t) {
  const u = t - G.F, gone = G.g ? 10 : 8;
  if (u <= 0) return { p: [0, 0, 0], r: [0, 0, 0], seen: true };
  if (u < gone) return { p: [0, climb(G.g, u), drift(u)], r: [lean(G.g, u), 0, 0], seen: true };
  const back = G.g ? 8.2 : 5.4, burn = G.S - (G.g ? 4 : 3), low = (G.g ? 66 : 50) * B, w = t - (G.S - back);
  if (w < 0) return { p: [0, 9000, 0], r: [0, 0, 0], seen: false };
  if (t >= G.S) return { p: [0, 0, 0], r: [0, 0, 0], seen: true };
  const y = t < burn ? mix(330 * B, low, lin(t, G.S - back, burn) ** 1.25) : low * (1 - lin(t, burn, G.S)) ** 2.1;
  const belly = 78 * (1 - ramp(t, burn - 1.1, burn + 0.35)) - 7 * (ramp(t, burn - 0.2, burn + 0.5) - ramp(t, burn + 0.6, burn + 1.7));
  return { p: [6 * Math.sin((t - burn) * 1.4) * (1 - lin(t, burn, G.S - 0.8)), y, -30 * B * (1 - ramp(t, G.S - back, burn + 1.2))], r: [belly, 0, 0], seen: true };
}

const HOOK_REST = BOOM_Y - 116, ROPE = 100, STOW = 46;
// crane: hookY is the height of the hook bar, z the trolley; up is the boom angle
function crane(o, { up = 0, hookY = HOOK_REST + STOW, z = CART_Z, swing = 0 }) {
  const d = hookY - HOOK_REST; o.boom = { r: [-82 * up, 0, 0] }; o.trolley = { p: [0, 0, z - CART_Z] }; o.hook = { p: [0, d, 0], r: [swing, 0, 0] }; o.rope = { s: [1, Math.max(0.05, (ROPE - d) / ROPE), 1], r: [swing * 0.2, 0, 0] };
}
const HIDE = [0, 0, 0], show = (v) => ({ s: v ? [1, 1, 1] : HIDE });
export const TRIPS = 4;

// the rocket on its pad, filled from 0 to 1; `time` only drives small life
export function idlePose(fill, time = 0) {
  const o = {}, f = clamp(fill), n = f * TRIPS, i = Math.min(TRIPS - 1, Math.floor(n + 1e-6)), u = f >= 0.9999 ? 1 : n - i;
  const top = BOOM_Y - 90, low = 48, row = HOLD_Y + i * 24 + 26, at = 74;
  const busy = f > 0.0005 && f < 0.9999, grab = u > 0.3 && u < 0.86;
  const y = !busy ? HOOK_REST + STOW : u < 0.3 ? mix(top, low, ramp(u, 0.08, 0.28)) : u < 0.86 ? mix(low, row, ramp(u, 0.33, 0.68)) : mix(row, top, ramp(u, 0.88, 1)), z = !busy ? CART_Z : u < 0.3 ? mix(at, CART_Z, ramp(u, 0, 0.1)) : mix(CART_Z, at, ramp(u, 0.68, 0.8));
  crane(o, { hookY: y, z, swing: busy ? 2.2 * Math.sin(time * 2.4) * (u > 0.33 ? 1 : 0.4) : Math.sin(time * 0.9) * 0.5 });
  o.pallet = show(busy && grab); o.cart_load = show(!busy ? f < 0.5 : u < 0.31 || (u > 0.88 && i < TRIPS - 1));
  o.cart = { p: [0, 0, busy ? 0 : 0] };
  for (let k = 0; k < 12; k++) { const r = Math.floor(k / 3), inn = r < i || f >= 0.9999 ? 1 : r === i ? ramp(u, 0.86, 0.97) : 0; o[`load${k}`] = { p: [0, 0, (1 - inn) * 50], s: r < i || f >= 0.9999 || (r === i && u >= 0.86) ? [1, 1, 1] : HIDE }; }
  const open = 1 - ramp(f, 0.988, 0.999); o.door_r = { r: [0, 112 * open, 0] }; o.door_l = { r: [0, -112 * open, 0] };
  rest(o); o.lever = { r: [-28, 0, 0] };
  return { bones: o, sig: { frost: f, cd: f >= 0.999 ? 10 : 0, ready: f >= 0.999 ? 1 : 0, vent: f, flames: [], heat: 0, flood: 0, siren: 0, holdLight: open, armLight: 0, blink: 0, arrive: 0 } };
}
function rest(o, c = { dy: 0, ang: A_DOCK }) {
  o.carriage = { p: [0, c.dy, 0] }; const L0 = TOWER + 12 - (GRIP + 34); for (const k of ['l', 'r']) { o[`cable_${k}`] = { s: [1, (L0 - c.dy) / L0, 1] }; o[`arm_${k}`] = { r: [0, (k === 'r' ? 1 : -1) * (c.ang - A_DOCK), 0] }; }
  o.counterweight = { p: [0, -c.dy, 0] }; o.winch = { r: [(c.dy / 10) / RAD, 0, 0] };
}

export function launchPose(grade, t) {
  const G = GRADES[grade], { F, I, S, end } = G, o = {}, c = carriage(G, t), late = grade === 0;
  rest(o, c);
  const up = late ? ramp(t, 0.25, 1.95) - ramp(t, S + 0.5, S + 2.8) : ramp(t, F - 6, F - 3.2) - ramp(t, S + 1.4, S + 4.6);
  crane(o, { up }); o.pallet = show(false); o.cart_load = show(true); for (let k = 0; k < 12; k++) o[`load${k}`] = { p: [0, 0, 0], s: t < S - 1 ? [1, 1, 1] : HIDE };
  const open = ramp(t, end - 1.3, end - 0.1); o.door_r = { r: [0, 112 * open, 0] }; o.door_l = { r: [0, -112 * open, 0] };
  const h0 = I - (late ? 1.2 : 2.6), hose = 70 * (ramp(t, h0, h0 + (late ? 0.9 : 1.5)) - ramp(t, S + (late ? 1.6 : 3), S + (late ? 3 : 5))); o.hose_ox = { r: [0, hose, 0] }; o.hose_fuel = { r: [0, -hose, 0] };
  o.lever = { r: [mix(-28, 34, ramp(t, 0, 0.25)) - 62 * ramp(t, end - 1, end - 0.3), 0, 0] };
  const thrust = lin(t, I, F), quake = t > I && t < F ? (0.35 + thrust * 0.7) * (grade ? 1 : 0.6) : 0, jx = quake * Math.sin(t * 71), jz = quake * Math.cos(t * 83);
  const sh = shipFlight(G, t); o.ship = { p: [sh.p[0] + jx, sh.p[1], sh.p[2] + jz], r: sh.r, ...(sh.seen ? {} : { s: HIDE }) };
  const test = late ? 0 : Math.sin(lin(t, F - 5.4, F - 4) * Math.PI * 4) * 16, bel = t > S - 7 && t < S - 3 ? 1 : 0; for (const k of ['l', 'r']) o[`flap_${k}`] = { r: [test * (k === 'r' ? 1 : -1) + bel * 14 * Math.sin(t * 5 + (k === 'r' ? 0 : 1.7)), 0, (k === 'r' ? 1 : -1) * (24 * ramp(t, S - 7, S - 6) - 24 * ramp(t, S - 4, S - 3))] };
  [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([sx, sz], i) => { const a = 40 * (ramp(t, F - 0.04, F + 0.22) - ramp(t, S + 0.2, S + 0.7)); o[`hold${i}`] = { r: [sz * a, 0, -sx * a] }; });
  const flames = [];
  for (const k of ['l', 'r']) {
    const C = (G.C || 0) + OFF[k]; for (const q of ['a', 'b']) o[`claw_${k}${q}`] = { r: [0, (q === 'a' ? 1 : -1) * claw(G, k, t), 0] };
    if (!G.boosters) { o[`booster_${k}`] = { p: [0, 0, 0], r: [0, 0, 0] }; continue; }
    const s = k === 'r' ? 1 : -1, held = t >= C, q = held ? onArm(k, c.ang, c.dy) : t >= F ? boosterFlight(G, k, t) : { p: [jx, 0, jz], r: [0, 0, 0] };
    o[`booster_${k}`] = q;
    const dep = ramp(t, G.Ts + 0.9, G.Ts + 1.9) - ramp(t, S + 2, S + 3.4), fly = ramp(t, G.Ts + 4, G.Ts + 5) * (1 - lin(t, C - 0.6, C - 0.2)); for (let i = 0; i < 4; i++) o[`gridfin_${k}${i}`] = { r: [88 * dep + (late ? 0 : 0), 0, fly * 16 * Math.sin(t * 3.7 + i * 1.6 + s)] };
    const v = t - G.Ts, burn = C - 4.3, pow = t < I + 0.25 ? 0 : v < 0 ? lin(t, I + 0.25, F) * 0.35 + 0.65 * ramp(t, F - 0.25, F) : v < 0.02 ? 0 : v > 1.7 && v < 3.1 ? 0.5 : t > burn && t < C + 0.06 ? 0.42 + 0.3 * (1 - lin(t, burn, C)) : 0;
    if (pow) flames.push({ on: k, k: pow, land: t > burn });
  }
  const burn = S - (grade ? 4 : 3), p = t < I ? 0 : t < F ? 0.3 + 0.5 * thrust + 0.2 * ramp(t, F - 0.3, F) : t - F < (grade ? 10 : 8) ? 1 : t > burn - 0.35 && t < S + 0.05 ? 0.5 + 0.25 * (1 - lin(t, burn, S)) : 0;
  if (p) flames.push({ on: 'ship', k: p, land: t > burn - 1, one: t > burn - 1 && t > S - 2 });
  const heat = t < I ? 0 : t < F + 1.4 ? lin(t, I, F) : Math.exp(-(t - F - 1.4) / 7), hot2 = t > S - 1.6 ? 0.55 * lin(t, S - 1.6, S) * (t < S ? 1 : Math.exp(-(t - S) / 5)) : 0;
  const n0 = late ? 0.1 : 0.4, cd = t < n0 ? 10 : Math.max(0, Math.ceil(10 * (1 - lin(t, n0, F))));
  return { bones: o, sig: { frost: t < I + 0.15 ? 1 : 0, cd, ready: 0, vent: t < I ? 1 : 0, flames, heat: Math.max(heat, hot2), flood: ramp(t, 0, 0.6) - ramp(t, end - 1, end), siren: t < F ? 1 : 0, holdLight: open, armLight: G.boosters && t > F + 3 && t < G.C + 1 ? 1 : 0, blink: 1, arrive: 0, water: G.boosters ? ramp(t, I - 2.2, I - 1.6) * (1 - ramp(t, F + 2, F + 3.4)) : 0 } };
}

// heights of the frost edge, by how full the rocket is: farm tanks empty while the rocket fills
export const frostLevels = (f) => ({ ship: lin(f, 0.02, 1), boost: lin(f, 0.02, 0.96), tank: 0.95 - 0.55 * f });

// what is happening, for a caption or for sounds: [time, key]
export function cues(grade) {
  const { F, I, C, S, Ts, end, g } = GRADES[grade], l = [[0, 'lever'], [0.25, 'boom'], [I - 1, 'hoses'], [I, 'ignition'], [F, 'liftoff']];
  if (g) l.push([F - 3.6, 'arms'], [I - 2.2, 'water'], [Ts, 'separation'], [Ts + 1.8, 'boostback'], [F + 9.5, 'gone'], [C - 6.2, 'boom2'], [C - 4.3, 'burn'], [C, 'catch'], [C + 0.35, 'catch2']); else l.push([F + 6.5, 'gone']);
  l.push([S - (g ? 6.4 : 4.4), 'shipback'], [S, 'touchdown'], [S + (g ? 0.8 : 0.5), 'restack'], [end - 0.4, 'done']);
  return l.sort((a, b) => a[0] - b[0]);
}
export { GZ, HZ, climb, drift };
