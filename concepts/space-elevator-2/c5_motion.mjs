// Concept 5: every pose and every signal as a pure function of (grade, t) or (fill). No state, so a flight can be joined midway.
// Positions in px relative to rest, rotations in degrees, world sense. The mod reads the same clips from the .bbmodel.
import { PAD, BX, GZ, HX, HZ, REACH, A_DOCK, A_OPEN, GRIP, LIFT, TOWER, BOOM_Y, HOLD_Y, STAND_R, STAND_A, STANDS, PARK_Z, INSIDE } from './c5_spec.mjs';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (u) => { const v = clamp(u); return v * v * (3 - 2 * v); };
export const ramp = (t, a, b) => smooth((t - a) / (b - a)), lin = (t, a, b) => clamp((t - a) / (b - a)), mix = (a, b, u) => a + (b - a) * u;
const RAD = Math.PI / 180, B = 16;

// F lift-off, I ignition, C boosters caught, S ship down, end ready again. W: the wait starts, one tower lamp comes back every tenth of W..end.
// The boosters are put back first; the ship stays in space to deliver and lands between them last.
export const GRADES = [
  { id: 'launch', F: 3.2, I: 2.0, S: 50, end: 60, W: 6, boosters: false },
  { id: 'launch_goal', F: 6.5, I: 4.9, C: 26, S: 312, end: 326, W: 26, boosters: true },
  { id: 'launch_stage', F: 10.5, I: 8.7, C: 31, S: 317, end: 331, W: 31, boosters: true },
].map((g, i) => ({ ...g, g: i, Ts: g.F + 5 }));
const OFF = { r: 0, l: 0.35 };
// the reassembly, in seconds after the catch: [from, to] of every step
export const STEP = { lower: [8, 32], right: [35, 55], left: [59, 79], seat: [81, 87], wash: [93, 121], fuel: [127, 217], farm: [217, 251], guide: [251, 286] };
const step = (G, t, k) => ramp(t, G.C + STEP[k][0], G.C + STEP[k][1]);
const HOVER = 34; // px the boosters stay above their seats while the arms swing

const climb = (g, u) => (u <= 0 ? 0 : g ? 3 * u * u + 0.9 * u ** 3 : 3.8 * u * u + 1.5 * u ** 3) * B;
// away from the tower and its raised crane
const drift = (u) => 0.35 * Math.max(0, u - 1.6) ** 2.6 * B;
const lean = (g, u) => { const e = 0.05, dy = climb(g, u + e) - climb(g, u), dz = drift(u + e) - drift(u); return u <= 0.1 ? 0 : (Math.atan2(dz, dy) / RAD) * ramp(u, 1.2, 2.4); };

// the point where an open arm holds a booster, relative to its docked place
export function onArm(k, ang, dy) {
  const s = k === 'r' ? 1 : -1, a = ang * RAD;
  return { p: [s * (HX + REACH * Math.sin(a) - BX), dy, HZ + REACH * Math.cos(a)], r: [0, s * (ang - A_DOCK), 0] };
}

const CATCH_UP = 6; // px the claws give when the weight lands
function carriage(G, t) {
  if (!G.boosters) return { dy: 0, l: A_DOCK, r: A_DOCK };
  const { F, C } = G, up = ramp(t, F + 3, F + 8), sag = t > C ? CATCH_UP * Math.exp(-(t - C) * 1.6) * Math.cos((t - C) * 9) * -1 : 0, open = ramp(t, F - 3, F - 1);
  return { dy: LIFT * up - (LIFT - HOVER) * step(G, t, 'lower') - HOVER * step(G, t, 'seat') + sag, r: mix(A_DOCK, A_OPEN, open - step(G, t, 'right')), l: mix(A_DOCK, A_OPEN, open - step(G, t, 'left')) };
}
const claw = (G, k, t) => { if (!G.boosters) return 0; const c = G.C + OFF[k]; return ramp(t, G.F - 4.4, G.F - 3.8) - ramp(t, c - 0.3, c); };
// the head slides back along its arm before the arm swings away, and reaches out for the catch
const reach = (G, k, t) => { if (!G.boosters) return 0; const c = G.C + OFF[k]; return -18 * (ramp(t, G.F - 3.8, G.F - 3) - ramp(t, c - 0.6, c - 0.2)); };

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
  const u = t - G.F, gone = 10;
  if (u <= 0) return { p: [0, 0, 0], r: [0, 0, 0], seen: true };
  if (u < gone) return { p: [0, climb(G.g, u), drift(u)], r: [lean(G.g, u), 0, 0], seen: true };
  const back = G.g ? 8.2 : 5.4, burn = G.S - (G.g ? 4 : 3), low = (G.g ? 66 : 50) * B, w = t - (G.S - back);
  if (w < 0) return { p: [0, 9000, 0], r: [0, 0, 0], seen: false };
  if (t >= G.S) return { p: [0, 0, 0], r: [0, 0, 0], seen: true };
  const y = t < burn ? mix(330 * B, low, lin(t, G.S - back, burn) ** 1.25) : low * (1 - lin(t, burn, G.S)) ** 2.1;
  const belly = -78 * (1 - ramp(t, burn - 1.1, burn + 0.35)) + 7 * (ramp(t, burn - 0.2, burn + 0.5) - ramp(t, burn + 0.6, burn + 1.7));
  // steady before the bells come between the two boosters
  return { p: [6 * Math.sin((t - burn) * 1.4) * (1 - ramp(t, burn, burn + (G.S - burn) * 0.36)), y, 30 * B * (1 - ramp(t, G.S - back, burn + 1.2))], r: [belly, 0, 0], seen: true };
}

const HOOK_REST = BOOM_Y - 116, ROPE = 100, HOOK_TOP = HOOK_REST + 46, SLING = 31, TROLLEY = GZ + STAND_R;
// crane: hookY is the height of the hook bar, z the reach of the trolley along the boom; up is the boom angle, slew its turn
function crane(o, { up = 0, hookY = HOOK_TOP, z = PARK_Z, slew = 0, swing = 0 }) {
  const d = hookY - HOOK_REST; o.slew = { r: [0, slew, 0] }; o.boom = { r: [-82 * up, 0, 0] }; o.trolley = { p: [0, 0, z - TROLLEY] }; o.hang = { r: [82 * up, 0, 0] }; o.hook = { p: [0, d, 0], r: [swing, 0, 0] }; o.rope = { s: [1, Math.max(0.05, (ROPE - d) / ROPE), 1], r: [swing * 0.2, 0, 0] };
}
const HIDE = [0, 0, 0], show = (v) => ({ s: v ? [1, 1, 1] : HIDE });
export const TRIPS = 4, UNITS = 12;
// Deliveries: one unit is a twelfth of the goal. Each slides out through its curtain and stands on the pallet of its kind; `taken` pallets are already gone.
function stands(o, share, taken = 0) {
  const n = clamp(share) * UNITS;
  for (let i = 0; i < 4; i++) { if (!o[`pal${i}`]) o[`pal${i}`] = show(i >= taken); for (let j = 0; j < 3; j++) { const d = n - (j * 4 + i), u = d >= 0.999 ? 1 : ramp(d, 0.05, 0.75); o[`unit${i}_${j}`] = { p: [0, 0, INSIDE * (1 - u)], s: d > 0.02 ? [1, 1, 1] : HIDE }; o[`cur${i}_${j}`] = { r: [-84 * (d >= 1 ? 0 : ramp(d, 0, 0.1) - ramp(d, 0.62, 0.8)), 0, 0] }; } }
}

// the rocket on its pad: `fill` is the share of the goal delivered, `load` the crane's work once everything is there (0 to 1); `time` only drives small life
export function idlePose(fill, time = 0, load = 0) {
  const o = {}, f = clamp(fill), L = clamp(load), n = L * TRIPS, i = Math.min(TRIPS - 1, Math.floor(n + 1e-6)), done = L >= 0.9999, busy = L > 0.0005 && !done, u = busy ? n - i : 0;
  const A = STAND_A[i], row = HOLD_Y + i * 24 + 26, at = 74, low = 6 + SLING;
  if (busy) {
    const y = u < 0.3 ? mix(HOOK_TOP, low, ramp(u, 0.08, 0.29)) : u < 0.9 ? mix(low, row, ramp(u, 0.33, 0.62)) : mix(row, HOOK_TOP, ramp(u, 0.95, 1));
    const z = u < 0.3 ? mix(i ? at : PARK_Z, TROLLEY, ramp(u, 0, 0.1)) : mix(TROLLEY, at, ramp(u, 0.64, 0.82)), slew = A * (ramp(u, 0, 0.1) - ramp(u, 0.46, 0.63));
    crane(o, { hookY: y, z, slew }); const grab = u >= 0.31 && u < 0.86; o.sling = show(grab);
    if (grab) { const q = slew * RAD, d = z - GZ; o[`pal${i}`] = { p: [d * Math.sin(q) - STANDS[i][0], y - low, GZ + d * Math.cos(q) - STANDS[i][1]], r: [0, slew - A, 0] }; }
  } else { crane(o, { swing: Math.sin(time * 0.9) * 0.5, z: done ? 74 : PARK_Z }); o.sling = show(false); }
  stands(o, f, done ? TRIPS : busy ? i + (u >= 0.86 ? 1 : 0) : 0);
  for (let k = 0; k < 12; k++) { const r = Math.floor(k / 3), here = done || r < i || (r === i && u >= 0.86); o[`load${k}`] = { p: [0, 0, here && r === i && !done ? 56.5 * (1 - ramp(u, 0.86, 0.94)) : 0], s: here ? [1, 1, 1] : HIDE }; }
  const open = 1 - ramp(L, 0.99, 0.9999); o.door_r = { r: [0, 112 * open, 0] }; o.door_l = { r: [0, -112 * open, 0] };
  rest(o); o.lever = { r: [-28, 0, 0] };
  return { bones: o, sig: { frost: { ship: lin(f, 0.02, 1), boost: 0.96, tank: 0.95 - 0.55 * f }, cd: 10, wait: 10, grime: 0, ready: done ? 1 : 0, vent: 0.25 + 0.75 * f, flames: [], heat: 0, flood: 0, siren: 0, holdLight: open, armLight: 0, guide: 0, scan: 0, water: 0 } };
}
function rest(o, c = { dy: 0, l: A_DOCK, r: A_DOCK }) {
  o.carriage = { p: [0, c.dy, 0] }; const L0 = TOWER + 12 - (GRIP + 34); for (const k of ['l', 'r']) { o[`cable_${k}`] = { s: [1, (L0 - c.dy) / L0, 1] }; o[`arm_${k}`] = { r: [0, (k === 'r' ? 1 : -1) * (c[k] - A_DOCK), 0] }; }
  o.counterweight = { p: [0, -c.dy, 0] }; o.winch = { r: [(c.dy / 10) / RAD, 0, 0] };
}

// `next` is the share of the next goal delivered meanwhile: the stands never close, only the crane waits for the ship
export function launchPose(grade, t, next = 0) {
  const G = GRADES[grade], { F, I, S, end } = G, o = {}, c = carriage(G, t), late = grade === 0;
  rest(o, c);
  const up = late ? ramp(t, 0.25, 1.95) - ramp(t, S + 1.4, S + 5) : ramp(t, F - 6, F - 3.2) - ramp(t, S + 1.4, S + 5.6);
  crane(o, { up, z: mix(74, PARK_Z, ramp(t, S, S + 2)) }); o.sling = show(false); stands(o, next); for (let k = 0; k < 12; k++) o[`load${k}`] = { p: [0, 0, 0], s: t < F + 20 ? [1, 1, 1] : HIDE };
  const open = ramp(t, end - 1.3, end - 0.1); o.door_r = { r: [0, 112 * open, 0] }; o.door_l = { r: [0, -112 * open, 0] };
  const h0 = I - (late ? 1.2 : 2.6), hose = 70 * (ramp(t, h0, h0 + (late ? 0.9 : 1.5)) - ramp(t, S + 5.5, S + 8)); o.hose_ox = { r: [0, hose, 0] }; o.hose_fuel = { r: [0, -hose, 0] };
  o.lever = { r: [mix(-28, 34, ramp(t, 0, 0.25)) - 62 * ramp(t, end - 1, end - 0.3), 0, 0] };
  const thrust = lin(t, I, F), quake = t > I && t < F ? (0.35 + thrust * 0.7) * (grade ? 1 : 0.6) : 0, jx = quake * Math.sin(t * 71), jz = quake * Math.cos(t * 83);
  const sh = shipFlight(G, t); o.ship = { p: [sh.p[0] + jx, sh.p[1], sh.p[2] + jz], r: sh.r, ...(sh.seen ? {} : { s: HIDE }) };
  const test = late ? 0 : Math.sin(lin(t, F - 5.4, F - 4) * Math.PI * 4) * 16, bel = t > S - 7 && t < S - 3 ? 1 : 0; for (const k of ['l', 'r']) o[`flap_${k}`] = { r: [test * (k === 'r' ? 1 : -1) + bel * 14 * Math.sin(t * 5 + (k === 'r' ? 0 : 1.7)) + 24 * (ramp(t, S - 7, S - 6) - ramp(t, S - 4, S - 3)), 0, 0] };
  [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([sx, sz], i) => { const a = 9 * (ramp(t, F - 0.12, F + 0.04) - ramp(t, S + 0.2, S + 0.7)); o[`hold${i}`] = { p: [sx * a, 0, sz * a] }; });
  const flames = [];
  for (const k of ['l', 'r']) {
    const C = (G.C || 0) + OFF[k]; for (const q of ['a', 'b']) o[`claw_${k}${q}`] = { r: [0, (q === 'a' ? 1 : -1) * 46 * claw(G, k, t), 0] }; o[`head_${k}`] = { p: [0, 0, reach(G, k, t)] };
    if (!G.boosters) { o[`booster_${k}`] = { p: [0, 0, 0], r: [0, 0, 0] }; continue; }
    const s = k === 'r' ? 1 : -1, held = t >= C, q = held ? onArm(k, c[k], c.dy) : t >= F ? boosterFlight(G, k, t) : { p: [jx, 0, jz], r: [0, 0, 0] };
    o[`booster_${k}`] = q;
    const dep = ramp(t, G.Ts + 0.9, G.Ts + 1.9) - ramp(t, C + STEP.seat[1], C + STEP.seat[1] + 4), fly = ramp(t, G.Ts + 4, G.Ts + 5) * (1 - lin(t, C - 0.6, C - 0.2)); for (let i = 0; i < 4; i++) o[`gridfin_${k}${i}`] = { r: [88 * dep + (late ? 0 : 0), 0, fly * 16 * Math.sin(t * 3.7 + i * 1.6 + s)] };
    const v = t - G.Ts, burn = C - 4.3, pow = t < I + 0.25 ? 0 : v < 0 ? lin(t, I + 0.25, F) * 0.35 + 0.65 * ramp(t, F - 0.25, F) : v < 0.02 ? 0 : v > 1.7 && v < 3.1 ? 0.5 : t > burn && t < C + 0.06 ? 0.42 + 0.3 * (1 - lin(t, burn, C)) : 0;
    if (pow) flames.push({ on: k, k: pow, land: t > burn });
  }
  const burn = S - (grade ? 4 : 3), p = t < I ? 0 : t < F ? 0.3 + 0.5 * thrust + 0.2 * ramp(t, F - 0.3, F) : t - F < 10 ? 1 : t > burn - 0.35 && t < S + 0.05 ? 0.5 + 0.25 * (1 - lin(t, burn, S)) : 0;
  if (p) flames.push({ on: 'ship', k: p, land: t > burn - 1, one: t > burn - 1 && t > S - 2 });
  const heat = t < I ? 0 : t < F + 1.4 ? lin(t, I, F) : Math.exp(-(t - F - 1.4) / 7), hot2 = t > S - 1.6 ? 0.55 * lin(t, S - 1.6, S) * (t < S ? 1 : Math.exp(-(t - S) / 5)) : 0;
  const n0 = late ? 0.1 : 0.4, cd = t < n0 ? 10 : Math.max(0, Math.ceil(10 * (1 - lin(t, n0, F))));
  const cold = t < I + 0.15 ? 1 : 0, wait = t < I ? 10 : t < G.W ? 0 : Math.min(10, Math.floor((10 * (t - G.W)) / (end - 0.5 - G.W))), fuel = late ? 0 : step(G, t, 'fuel');
  const grime = late || t < G.C ? 0 : t < G.C + (STEP.wash[0] + STEP.wash[1]) / 2 ? 1 : 0;
  // once the hoses are back the ship fills up to what was delivered meanwhile
  const top = ramp(t, S + 7.5, end - 0.2), ship = Math.max(cold, lin(next, 0.02, 1) * top), down = 0.55 * next * top;
  const frost = late ? { ship, boost: 0.96, tank: 0.4 + 0.55 * ramp(t, F + 10, end - 4) - down } : { ship, boost: 0.96 * Math.max(cold, fuel), tank: 0.4 - 0.28 * fuel + 0.83 * step(G, t, 'farm') - down };
  const guide = ramp(t, S - (late ? 14 : 35), S - (late ? 13 : 33)) - ramp(t, S + 0.4, S + 1.4), scan = late ? 0 : ramp(t, G.C + STEP.fuel[0], G.C + STEP.fuel[0] + 3) - ramp(t, G.C + STEP.farm[0], G.C + STEP.farm[0] + 3);
  const water = G.boosters ? ramp(t, I - 2.2, I - 1.6) * (1 - ramp(t, F + 2, F + 3.4)) + ramp(t, G.C + STEP.wash[0], G.C + STEP.wash[0] + 1) - ramp(t, G.C + STEP.wash[1] - 2, G.C + STEP.wash[1]) : 0;
  return { bones: o, sig: { frost, cd: t < F + 0.5 ? cd : wait, wait, grime, ready: 0, vent: t < I ? 1 : fuel * 0.5, flames, heat: Math.max(heat, hot2), flood: ramp(t, 0, 0.6) - ramp(t, end - 1, end), siren: t < F ? 1 : 0, holdLight: open, armLight: G.boosters && t > F + 3 && t < G.C + STEP.seat[1] ? 1 : 0, guide, scan, water } };
}
// lamps and frost as bones, for the clips of the .bbmodel; the page draws a finer frost edge from sig.frost
export const lampBones = ({ frost, cd, wait }) => ({ ...Object.fromEntries([...Array(10).keys()].flatMap((i) => [[`cd_on${i}`, show(i < cd)], [`tl_on${i}`, show(i < wait)]])), frost_ship: { s: [1, frost.ship, 1] }, ...Object.fromEntries(['l', 'r'].flatMap((k) => [[`frost_${k}`, { s: [1, frost.boost, 1] }], [`frost_t${k}`, { s: [1, frost.tank, 1] }]])) });

// what is happening, for a caption or for sounds: [time, key]
export function cues(grade) {
  const { F, I, C, S, Ts, end, g } = GRADES[grade], l = [[0, 'lever'], [0.25, 'boom'], [I - 1, 'hoses'], [I, 'ignition'], [F, 'liftoff']];
  if (g) l.push([F - 3.6, 'arms'], [I - 2.2, 'water'], [Ts, 'separation'], [Ts + 1.8, 'boostback'], [F + 9.5, 'gone'], [C - 6.2, 'boom2'], [C - 4.3, 'burn'], [C, 'catch'], [C + 0.35, 'catch2']); else l.push([F + 6.5, 'gone']);
  if (g) l.push(...Object.entries(STEP).map(([k, [a]]) => [C + a, k])); else l.push([F + 10, 'away'], [S - 14, 'guide']);
  l.push([S - (g ? 6.4 : 4.4), 'shipback'], [S, 'touchdown'], [S + 1.4, 'restack'], [end - 0.4, 'done']);
  return l.sort((a, b) => a[0] - b[0]);
}
export { GZ, HZ, climb, drift };
