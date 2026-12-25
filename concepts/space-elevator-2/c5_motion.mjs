// Concept 5: every pose and every signal as a pure function of (grade, t, level) or (fill, level). No state, so a flight can be joined midway.
// Positions in px relative to rest, rotations in degrees, world sense. The mod reads the same clips from the .bbmodel.
import { PAD, BX, RS, RB, GZ, HX, HZ, LINK, DOCK, WIDE, GRIP, CTOP, TOWER, BOOM_Y, HOLD_Y, STAND_R, STAND_A, STANDS, STAND_YAW, PARK_Z, INSIDE, TROLLEY_Z, LEVELS } from './c5_spec.mjs';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (u) => { const v = clamp(u); return v * v * (3 - 2 * v); };
export const ramp = (t, a, b) => smooth((t - a) / (b - a)), lin = (t, a, b) => clamp((t - a) / (b - a)), mix = (a, b, u) => a + (b - a) * u;
const RAD = Math.PI / 180, B = 16, HIDE = [0, 0, 0], show = (v) => ({ s: v ? [1, 1, 1] : HIDE });

// I ignition, F lift-off, Ts separation, C boosters caught, S ship caught (both in flight, `lift` px above the pad), hug: the arms bring the boosters against
// the ship up there, the clamps close, the hands let go, down: the tower lowers everything together, fuel: only once the rocket stands on its pad again.
export const GRADES = [{ id: 'launch', F: 3.2, I: 2.0, g: 0 }, { id: 'launch_goal', F: 6.5, I: 4.9, g: 1 }, { id: 'launch_stage', F: 10.5, I: 8.7, g: 2 }];
const memo = {};
export function timing(grade, level = 2) {
  const key = grade * 10 + level; if (memo[key]) return memo[key];
  const G = { ...GRADES[grade], level, L: LEVELS[level], Ts: GRADES[grade].F + 5 }, { F } = G; G.boosters = G.L.boosters && grade > 0;
  if (!grade) Object.assign(G, { W: F + 4, S: 46, hug: null, down: [49, 62], hoses: [63, 65.5], fuel: [65.5, 73], end: 76 });
  else if (!G.boosters) Object.assign(G, { W: F + 10, S: F + 80, hug: null, down: [F + 84, F + 108], hoses: [F + 110, F + 113], fuel: [F + 113, F + 146], end: F + 152 });
  else Object.assign(G, { W: F + 32, C: F + 32, S: F + 144, hug: [F + 147, F + 161], down: [F + 169, F + 213], hoses: [F + 217, F + 221], fuel: [F + 221, F + 312], end: F + 322 });
  return (memo[key] = G);
}
const OFF = { r: 0, l: 0.45 }, SIDE = { r: 1, l: -1 }, WARM = 11, SHIP_WARM = 10; // the engines burn this long before the catch
// Boosters, seconds after separation: one slow flip, the boost-back burn, then upright again. Same order as a real Falcon Heavy, about twelve times shorter:
// separation 2:27, flip 2:31, boost-back 2:42 to 3:47, landing burn 7:30, touchdown 7:47 (https://www.spacex.com/launches/nrol97)
export const FLIP = [1.5, 5.3], BOOST = [5.5, 8.5], UPRIGHT = [8.6, 14.6], DIVERT = [1.8, 8.8], PUSHED = [0, 1], PUSH = 9, LOW = 170;
const CLAMP = (BX - RS - RB) / 3, FREE = -18; // px a clamp slides back, px a hand slides back once it has let go

const climb = (g, u) => (u <= 0 ? 0 : g ? 3 * u * u + 0.9 * u ** 3 : 3.8 * u * u + 1.5 * u ** 3) * B;
// away from the tower and its raised crane
const drift = (u) => 0.35 * Math.max(0, u - 1.6) ** 2.6 * B;
const lean = (g, u) => { const e = 0.05, dy = climb(g, u + e) - climb(g, u), dz = drift(u + e) - drift(u); return u <= 0.1 ? 0 : (Math.atan2(dz, dy) / RAD) * ramp(u, 1.2, 2.4); };

// shoulder and elbow for a hand at polar [angle, distance]; the elbow points outwards
const solve = ([phi, d]) => { const b = Math.acos(Math.min(1, d / (2 * LINK))); return { up: phi + b, fore: phi - b }; };
const REST = solve(DOCK);
export const ARM_REST = { up: REST.up / RAD, fore: REST.fore / RAD };
const NEAR = [Math.atan2(BX + 30 - HX, -HZ), Math.hypot(BX + 30 - HX, HZ)]; // the last 30 px are straight towards the ship
const hand = (open) => { const a = open > 0.3 ? NEAR : DOCK, b = open > 0.3 ? WIDE : NEAR, u = open > 0.3 ? (open - 0.3) / 0.7 : open / 0.3; return [mix(a[0], b[0], u), mix(a[1], b[1], u)]; };
// where an arm holds a booster, relative to its docked place. The hand turns round the collar, a round track: the booster itself never turns
export function onArm(k, open, dy) {
  const s = SIDE[k], q = solve(hand(open)); return { p: [s * (HX + LINK * (Math.sin(q.up) + Math.sin(q.fore)) - BX), dy, HZ + LINK * (Math.cos(q.up) + Math.cos(q.fore))], r: [0, 0, 0] };
}

const sagging = (t, c, px) => (t > c ? -px * Math.exp(-(t - c) * 1.5) * Math.sin((t - c) * 7) * ramp(t, c, c + 0.4) : 0);
// height above the pad of whatever the carriage holds, and how far each arm is open (0 docked, 1 wide)
function carriage(G, t) {
  const { F, S, down, L } = G, dy = L.lift * (ramp(t, F + 5.5, F + 15) - ramp(t, ...down)) + (G.boosters ? sagging(t, G.C, 5) + sagging(t, G.C + OFF.l, 5) : 0) + sagging(t, S, 7);
  const open = ramp(t, F - 3, F - 0.8), shut = G.boosters ? (k) => ramp(t, G.hug[0] + OFF[k] * 4, G.hug[1] + OFF[k] * 4) : () => ramp(t, down[1] + 0.2, down[1] + 3);
  return { dy, r: open - shut('r'), l: open - shut('l') };
}
const caught = (G, k) => G.C + OFF[k], docked = (G, k) => G.hug[1] + OFF[k] * 4; // when the claw closes, when the arm has brought the booster against the ship
// 1 while a hand holds its booster: from the catch until the clamps of the ship have both. On the pad the hands stay open
const holds = (G, k, t, early, late) => (G.boosters ? ramp(t, caught(G, k) - early[0], caught(G, k) - early[1]) - ramp(t, docked(G, 'l') + late[0], docked(G, 'l') + late[1]) : 0);
const claw = (G, k, t) => 1 - holds(G, k, t, [0.3, 0], [2.4, 3.5]);
// the hand reaches out for the catch, and slides back along its arm once it has let go
const reach = (G, k, t) => 1 - holds(G, k, t, [1, 0.4], [3.6, 5.2]);
// the two clamps between a booster and the ship: 1 is open
const clamps = (G, k, t) => (G.boosters ? ramp(t, G.Ts - 0.45, G.Ts) - ramp(t, docked(G, k) + 0.3, docked(G, k) + 1.4) : 0);
// jaws of the cradle: 0 closed round the ship, 1 folded back beside the tower. They travel closed.
const jaws = (G, t) => ramp(t, G.F - 2, G.F - 0.7) - ramp(t, G.F + 8.6, G.F + 10.4) + ramp(t, G.S - 9, G.S - 7) - ramp(t, G.S - 1.1, G.S);
const cradle = (o, u) => { for (const k of ['l', 'r']) { const s = SIDE[k]; o[`jaw_${k}`] = { r: [0, s * 58 * ramp(u, 0, 0.85), 0] }; o[`finger_${k}`] = { r: [0, s * 52 * ramp(u, 0.15, 1), 0] }; } };

// fall with the engines off, then a long burn that ends almost still; h is the height over the catch point, in px
const brake = (t, c, warm, low) => low * B * (1 - lin(t, c - warm, c)) ** 2.25;
// a movement that gathers speed, holds it, and gives it back: how far it has gone (0 to 1), the sum of that since it began, and its speed
const EDGE = 0.35, eased = (u) => { if (u > 0.5) return 1 - eased(1 - u); const s = clamp(u / EDGE); return (EDGE * (s ** 3 - s ** 4 / 2) + Math.max(0, u - EDGE)) / (1 - EDGE); };
const summed = (u) => { if (u > 0.5) return u - 0.5 + summed(1 - u); const s = clamp(u / EDGE), w = Math.max(0, u - EDGE); return (EDGE * EDGE * (s ** 4 / 4 - s ** 5 / 10) + (EDGE * w + w * w) / 2) / (1 - EDGE); };
const turned = (t, [a, b]) => eased((t - a) / (b - a)), carried = (t, [a, b]) => (b - a) * summed((t - a) / (b - a)), push = (t, [a, b]) => smooth(Math.min(t - a, b - t) / (EDGE * (b - a)));
// blocks a second squared while a push that gives `gain` blocks a second is at its hardest
const hardest = (gain, [a, b]) => gain / ((1 - EDGE) * (b - a));
const middle = ([a, b]) => (a + b) / 2;
// height of the centre of mass of an almost empty booster over its foot, px
const weight = (L) => 0.6 * (GRIP - PAD + Math.max(0, L.top));
// The whole flight of one booster in blocks and seconds after separation. Up and down: gravity `g` and a drag in proportion to the speed, chosen so that it
// meets the landing burn at its height and speed. Sideways: pushed off the ship, thrown back by the boost-back, stopped over the open hand by the landing burn.
export function flight(G, k) {
  const known = (G.flights ||= {}); if (known[k]) return known[k]; const s = SIDE[k], us = G.Ts - G.F, h = weight(G.L), tilt = lean(G.g, us), rate = (f) => (f(us + 1e-4) - f(us - 1e-4)) / 2e-4 / B;
  const burn = G.C + OFF[k] - WARM - G.Ts, land = DIVERT.map((x) => x + burn), hold = onArm(k, 1, 0).p, y0 = (climb(G.g, us) + h * (Math.cos(tilt * RAD) - 1)) / B, v0 = rate((u) => climb(G.g, u)), speed = (2.25 * LOW) / WARM, rise = G.L.lift / B + LOW - y0;
  let lo = 0.05, hi = 1, drag = 0, end = 0; for (let i = 0; i < 50; i++) { drag = (lo + hi) / 2; const e = Math.exp(-drag * burn); end = (speed + v0 * e) / (1 - e); if (((v0 + end) * (1 - e)) / drag - end * burn > rise) lo = drag; else hi = drag; }
  const side = (from, first, own, to) => { const back = (to - from - first * middle(land) - own * (middle(land) - middle(PUSHED))) / (middle(land) - middle(BOOST)); return { from, first, own, back, home: first + own + back }; };
  const x = side(0, 0, s * PUSH, hold[0] / B), z = side((drift(us) + h * Math.sin(tilt * RAD)) / B, rate(drift), 0, hold[2] / B);
  return (known[k] = { burn, land, h, tilt, y0, v0, drag, end, g: drag * end, x, z });
}
const along = (a, v, land) => a.from + a.first * v + a.own * carried(v, PUSHED) + a.back * carried(v, BOOST) - a.home * carried(v, land);
// Worked out for the centre of mass; the foot follows from where the nose points. The nose moves in one upright plane, so the booster never rolls.
function boosterFlight(G, k, t) {
  const v = t - G.Ts; if (v < 0) return { p: [0, climb(G.g, t - G.F), drift(t - G.F)], r: [lean(G.g, t - G.F), 0, 0] };
  const f = flight(G, k), { burn, land, x, z } = f, e = Math.exp(-f.drag * v), q = lin(v, burn, burn + WARM), y = v < burn ? f.y0 + ((f.v0 + f.end) * (1 - e)) / f.drag - f.end * v : (G.L.lift + brake(t, G.C + OFF[k], WARM, LOW)) / B;
  // nose over to where the boost-back throws it, upright again, engines first along the fall, then straight for the landing burn
  const flip = 90 * (turned(v, FLIP) - turned(v, UPRIGHT)), far = Math.hypot(x.back, z.back), glide = (-(turned(v, UPRIGHT) - turned(v, [burn - 2.4, burn + 0.4])) / f.end) / RAD;
  // the landing burn leans only as much as it has to push sideways; small corrections all the way down
  const lift = f.g + ((2.25 * 1.25 * LOW) / (WARM * WARM)) * (1 - q) ** 0.25, steer = -push(v, land), slope = (a) => Math.atan((steer * hardest(a.home, land)) / lift) / RAD, sway = 0.7 * (ramp(v, 11, 13) - ramp(v, burn + 6, burn + 8.5));
  const tx = (flip * x.back) / far + glide * x.home + slope(x) + sway * Math.sin(v * 1.9 + k.charCodeAt(0)), tz = (flip * z.back) / far + glide * z.home + slope(z) + sway * Math.sin(v * 1.5) + f.tilt * (1 - turned(v, [0, 2.4]));
  const nose = point(tx, tz), c = [along(x, v, land), y, along(z, v, land)]; return { p: c.map((w, i) => w * B - f.h * (nose.d[i] - (i === 1 ? 1 : 0))), r: nose.r };
}
// the turn that brings an upright nose to a lean of (x, z) degrees, without any roll, as the z-y-x angles of a bone
function point(x, z) {
  const a = Math.hypot(x, z) * RAD, n = a < 1e-9 ? 0 : (Math.sin(a) / a) * RAD, d = [x * n, Math.cos(a), z * n], w = 1 / (1 + d[1]);
  return { d, r: [Math.atan2(d[2], 1 - w * d[2] * d[2]) / RAD, Math.asin(w * d[2] * d[0]) / RAD, Math.atan2(-d[0], 1 - w * d[0] * d[0]) / RAD] };
}

function shipFlight(G, t, held) {
  const u = t - G.F, gone = 10, low = 200, burn = G.S - SHIP_WARM, fall = 8, speed = (2.25 * low * B) / SHIP_WARM;
  if (u <= 0) return { p: [0, 0, 0], r: [0, 0, 0], seen: true };
  if (u < gone) return { p: [0, climb(G.g, u), drift(u)], r: [lean(G.g, u), 0, 0], seen: true };
  if (t < burn - fall) return { p: [0, 14000, 0], r: [0, 0, 0], seen: false };
  if (t >= G.S) return { p: [0, held, 0], r: [0, 0, 0], seen: true };
  const y = G.L.lift + (t < burn ? low * B + (burn - t) * speed : brake(t, G.S, SHIP_WARM, low));
  const belly = -76 * (1 - ramp(t, burn - 0.6, burn + 1.9)) + 6 * (ramp(t, burn + 1.2, burn + 2.3) - ramp(t, burn + 2.6, burn + 4.6));
  return { p: [9 * Math.sin((t - burn) * 1.1) * (1 - ramp(t, burn + 1, G.S - 4.5)), y, 46 * B * (1 - ramp(t, burn - fall, burn + 5))], r: [belly, 0, 0], seen: true };
}

const HOOK_REST = BOOM_Y - 116, ROPE = 100, SLING = 31;
// crane: hookY is the height of the hook bar, z the reach of the trolley along the boom; up is the boom angle, slew its turn, twist the swivel of the hook
function crane(o, L, { up = 0, hookY = HOOK_REST + 46 + L.tow, z = PARK_Z, slew = 0, twist = 0, swing = 0 }) {
  const d = hookY - HOOK_REST - L.tow; o.slew = { r: [0, slew, 0] }; o.boom = { r: [-82 * up, 0, 0] }; o.trolley = { p: [0, 0, z - TROLLEY_Z] }; o.hang = { r: [82 * up, 0, 0] }; o.hook = { p: [0, d, 0], r: [swing, twist, 0] }; o.rope = { s: [1, Math.max(0.05, (ROPE - d) / ROPE), 1], r: [swing * 0.2, 0, 0] };
}
export const tripsOf = (level) => LEVELS[level].stands.length, unitsOf = (level) => 3 * LEVELS[level].stands.length;
// Deliveries: each unit is an equal share of the goal. It slides out through its curtain and stands on the pallet of its kind; `taken` pallets are already gone.
function stands(o, L, share, taken = 0) {
  const list = L.stands, n = clamp(share) * list.length * 3;
  for (let i = 0; i < 4; i++) { const q = list.indexOf(i); if (q < 0) { o[`pal${i}`] = o[`stand${i}`] = show(false); continue; } if (!o[`pal${i}`]) o[`pal${i}`] = show(q >= taken); for (let j = 0; j < 3; j++) { const d = n - (j * list.length + q), u = d >= 0.999 ? 1 : ramp(d, 0.05, 0.75); o[`unit${i}_${j}`] = { p: [0, 0, INSIDE * (1 - u)], ...show(d > 0.02) }; o[`cur${i}_${j}`] = { r: [-84 * (d >= 1 ? 0 : ramp(d, 0, 0.1) - ramp(d, 0.62, 0.8)), 0, 0] }; } }
}
// what the level adds or moves: rocket segments, tower bays, installations beside the quay, and the staked plot of the next one
export function levelPose(o, L) {
  const i = L.i; o.sg_top = { p: [0, L.top, 0] }; const up = Math.max(0, L.top); o.sg_inter = { p: [0, up, 0], ...show(i > 0) }; o.sg_cap = show(i === 0); o.sg_pods = show(i === 1); o.sg_long = { p: [0, up, 0], ...show(i > 0) }; o.sg_mid = show(i === 2); o.sg_extra = show(i === 3); o.nm_long = show(i > 0); o.nm_short = show(i === 0);
  o.bell1 = show(L.bells === 1); o.bell3 = show(L.bells === 3); o.bst = show(L.boosters);
  for (const k of ['l', 'r']) { if (!L.boosters) o[`booster_${k}`] = show(false); o[`bt_${k}`] = { p: [0, up, 0] }; o[`bx_${k}`] = show(i === 3); }
  o.tw_top = { p: [0, L.tow, 0] }; for (let b = 6; b < 10; b++) o[`bay${b}`] = show(b < [6, 7, 8, 10][i]); o.arms = show(L.boosters);
  ['winch', 'fuel', 'power'].forEach((n, k) => { o[`in_${n}`] = show(i > k); o[`plot_${n}`] = show(i === k); }); o.yard3 = show(i > 1); o.yard4 = show(i > 2);
}
// open: claw, back: how far the hand is slid back, loose: clamps between booster and ship
function hands(o, L, open, back, loose, k) {
  if (!L.boosters) return; const s = SIDE[k]; for (const q of ['a', 'b']) o[`claw_${k}${q}`] = { r: [0, (q === 'a' ? 1 : -1) * 46 * open, 0] }; o[`head_${k}`] = { p: [0, 0, FREE * back] }; for (const i of [0, 1]) o[`clamp_${k}${i}`] = { p: [s * CLAMP * loose, 0, 0] };
}
function rest(o, L, c = { dy: 0, l: 0, r: 0 }) {
  const y = L.top + c.dy, len = TOWER + 12 - CTOP; o.carriage = { p: [0, y, 0] };
  for (const k of ['l', 'r']) { const s = SIDE[k], q = solve(hand(c[k])); o[`cable_${k}`] = { s: [1, (len + L.tow - y) / len, 1] }; o[`arm_${k}`] = { r: [0, (s * (q.up - REST.up)) / RAD, 0] }; o[`fore_${k}`] = { r: [0, (s * (q.fore - q.up - REST.fore + REST.up)) / RAD, 0] }; }
  o.counterweight = { p: [0, -c.dy, 0] }; o.winch = { r: [(c.dy / 10) / RAD, 0, 0] }; levelPose(o, L); hands(o, L, 1, 1, 0, 'r'); hands(o, L, 1, 1, 0, 'l');
}
const frostOf = (L, ship, boost, tank) => ({ ship: ship * L.ship, boost: boost * L.boost, tank });

// the rocket on its pad: `fill` is the share of the goal delivered, `load` the crane's work once everything is there (0 to 1); `time` only drives small life
export function idlePose(fill, time = 0, load = 0, level = 2) {
  const L = LEVELS[level], o = {}, f = clamp(fill), K = clamp(load), trips = L.stands.length, n = K * trips, i = Math.min(trips - 1, Math.floor(n + 1e-6)), done = K >= 0.9999, busy = K > 0.0005 && !done, u = busy ? n - i : 0;
  const id = L.stands[i], A = STAND_A[id], zs = GZ + STAND_R[id], row = HOLD_Y + L.top + id * 24 + 26, at = 74, low = 6 + SLING, high = HOOK_REST + 46 + L.tow; rest(o, L); cradle(o, 0);
  if (busy) {
    const y = u < 0.3 ? mix(high, low, ramp(u, 0.08, 0.29)) : u < 0.9 ? mix(low, row, ramp(u, 0.33, 0.62)) : mix(row, high, ramp(u, 0.93, 1));
    const z = u < 0.3 ? mix(i ? at : PARK_Z, zs, ramp(u, 0, 0.1)) : mix(zs, at, ramp(u, 0.64, 0.82)), slew = A * (ramp(u, 0, 0.1) - ramp(u, 0.46, 0.63)), yaw = STAND_YAW[id] * (ramp(u, 0, 0.1) - ramp(u, 0.46, 0.63));
    crane(o, L, { hookY: y, z, slew, twist: yaw - slew }); const grab = u >= 0.31, gone = u >= 0.99; o.sling = show(grab && !gone);
    if (grab) { const q = slew * RAD, d = z - GZ; o[`pal${id}`] = { p: [d * Math.sin(q) - STANDS[id][0], y - low, GZ + d * Math.cos(q) - STANDS[id][1]], r: [0, yaw - STAND_YAW[id], 0], ...(gone ? show(false) : {}) }; }
  } else { crane(o, L, { swing: Math.sin(time * 0.9) * 0.5, z: done ? 74 : PARK_Z }); o.sling = show(false); }
  stands(o, L, f, done ? trips : busy ? i : 0);
  // at the door the goods slide off the pallet, which the crane then takes away empty
  if (busy && u >= 0.86) for (let j = 0; j < 3; j++) o[`unit${id}_${j}`] = { ...o[`unit${id}_${j}`], ...show(false) };
  for (let k = 0; k < 12; k++) { const r = L.stands.indexOf(Math.floor(k / 3)), here = r >= 0 && (done || r < i || (r === i && u >= 0.86)); o[`load${k}`] = { p: [0, 0, here && r === i && !done ? 56.5 * (1 - ramp(u, 0.86, 0.94)) : 0], ...show(here) }; }
  const open = 1 - ramp(K, 0.99, 0.9999); o.door_r = { r: [0, 112 * open, 0] }; o.door_l = { r: [0, -112 * open, 0] }; o.lever = { r: [-28, 0, 0] };
  return { bones: o, sig: { frost: frostOf(L, lin(f, 0.02, 1), 0.96, 0.95 - 0.55 * f), cd: 10, wait: 10, grime: 0, ready: done ? 1 : 0, vent: 0.25 + 0.75 * f, flames: [], heat: 0, flood: 0, siren: 0, holdLight: open, armLight: 0, guide: 0, work: busy ? 1 : 0.35, water: 0 } };
}

// `next` is the share of the next goal delivered meanwhile: the stands never close, only the crane waits for the ship
export function launchPose(grade, t, next = 0, level = 2) {
  const G = timing(grade, level), { F, I, S, end, L } = G, o = {}, c = carriage(G, t), quick = grade === 0;
  rest(o, L, c); cradle(o, jaws(G, t));
  // the crane stands up, then turns its back so that nothing hangs over the way home
  const up = ramp(t, quick ? 0.25 : F - 6, quick ? 1.95 : F - 3.2) - ramp(t, G.down[1] + 3, G.down[1] + 7), turn = ramp(t, F + 6, F + 12) - ramp(t, G.down[1] - 6, G.down[1] + 1);
  crane(o, L, { up, slew: -180 * turn, z: mix(74, PARK_Z, ramp(t, S, S + 2)) }); o.sling = show(false); stands(o, L, next); for (let k = 0; k < 12; k++) o[`load${k}`] = { p: [0, 0, 0], ...show(t < F + 20 && L.stands.includes(Math.floor(k / 3))) };
  const open = ramp(t, end - 1.3, end - 0.1); o.door_r = { r: [0, 112 * open, 0] }; o.door_l = { r: [0, -112 * open, 0] };
  const h0 = I - (quick ? 1.2 : 2.6), hose = 70 * (ramp(t, h0, h0 + (quick ? 0.9 : 1.5)) - ramp(t, ...G.hoses)); o.hose_ox = { r: [0, hose, 0] }; o.hose_fuel = { r: [0, -hose, 0] };
  o.lever = { r: [mix(-28, 34, ramp(t, 0, 0.25)) - 62 * ramp(t, end - 1, end - 0.3), 0, 0] };
  const thrust = lin(t, I, F), quake = t > I && t < F ? (0.35 + thrust * 0.7) * (grade ? 1 : 0.6) : 0, jx = quake * Math.sin(t * 71), jz = quake * Math.cos(t * 83);
  const sh = shipFlight(G, t, c.dy); o.ship = { p: [sh.p[0] + jx, sh.p[1], sh.p[2] + jz], r: sh.r, ...(sh.seen ? {} : { s: HIDE }) };
  const test = quick ? 0 : Math.sin(ramp(t, F - 5.6, F - 3.8) * Math.PI * 4) * 16, glide = ramp(t, S - 18, S - 17) - ramp(t, S - 9, S - 7.5); for (const k of ['l', 'r']) o[`flap_${k}`] = { r: [test * SIDE[k] + glide * 14 * Math.sin(t * 5 + (k === 'r' ? 0 : 1.7)) + 24 * (ramp(t, S - 18, S - 17) - ramp(t, S - 9, S - 7)), 0, 0] };
  [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([sx, sz], i) => { const a = 9 * (ramp(t, F - 0.12, F + 0.04) - ramp(t, G.down[1] + 0.2, G.down[1] + 0.9)); o[`hold${i}`] = { p: [sx * a, 0, sz * a] }; });
  const flames = [];
  for (const k of ['l', 'r']) {
    hands(o, L, claw(G, k, t), reach(G, k, t), clamps(G, k, t), k);
    if (!L.boosters) { o[`booster_${k}`] = show(false); continue; } if (!G.boosters) { o[`booster_${k}`] = {}; continue; }
    const s = SIDE[k], C = G.C + OFF[k]; o[`booster_${k}`] = t >= C ? onArm(k, c[k], c.dy) : t >= F ? boosterFlight(G, k, t) : { p: [jx, 0, jz], r: [0, 0, 0] };
    const dep = ramp(t, G.Ts + UPRIGHT[0], G.Ts + UPRIGHT[0] + 1.8) - ramp(t, C + 4, C + 8), fly = ramp(t, G.Ts + UPRIGHT[0] + 2, G.Ts + UPRIGHT[0] + 4) * (1 - ramp(t, C - 3, C - 0.6)); for (let i = 0; i < 4; i++) o[`gridfin_${k}${i}`] = { r: [88 * dep, 0, fly * 9 * Math.sin(t * 2.3 + i * 1.6 + s)] };
    const v = t - G.Ts, burn = C - WARM, pow = t < I + 0.25 ? 0 : v < 0 ? lin(t, I + 0.25, F) * 0.35 + 0.65 * ramp(t, F - 0.25, F) : v < 0.02 ? 0 : v > BOOST[0] && v < BOOST[1] ? push(v, BOOST) : t > burn && t < C + 0.1 ? 0.85 - 0.4 * lin(t, burn, C - 2) : 0;
    if (pow) flames.push({ on: k, k: pow, land: t > burn });
  }
  const burn = S - SHIP_WARM, p = t < I ? 0 : t < F ? 0.3 + 0.5 * thrust + 0.2 * ramp(t, F - 0.3, F) : t - F < 10 ? 1 : t > burn - 0.4 && t < S + 0.1 ? 0.85 - 0.3 * lin(t, burn, S - 2) : 0;
  if (p) flames.push({ on: 'ship', k: p, land: t > burn - 1, one: t > S - 5 });
  const heat = t < I ? 0 : t < F + 1.4 ? lin(t, I, F) : Math.exp(-(t - F - 1.4) / 7);
  const n0 = quick ? 0.1 : 0.4, cd = t < n0 ? 10 : Math.max(0, Math.ceil(10 * (1 - lin(t, n0, F))));
  const cold = t < I + 0.15 ? 1 : 0, wait = t < I ? 10 : t < G.W ? 0 : Math.min(10, Math.floor((10 * (t - G.W)) / (end - 0.5 - G.W))), fuel = ramp(t, ...G.fuel);
  // no tank fills before the whole rocket stands on its pad; the ship then fills up to what was delivered meanwhile
  const away = G.boosters ? 1 : 0, low = Math.max(cold, away ? fuel : 1), ship = Math.max(cold, lin(next, 0.02, 1) * fuel);
  const frost = frostOf(L, ship, 0.96 * low, (quick ? 0.6 : 0.4) + (quick ? 0.35 : 0.55) * ramp(t, F + 14, S - 4) - 0.55 * next * fuel);
  const landed = t > S ? 1 : 0, guide = ramp(t, S - (quick ? 16 : 26), S - (quick ? 15 : 24)) - ramp(t, S + 0.4, S + 1.4);
  const water = grade ? ramp(t, I - 2.2, I - 1.6) * (1 - ramp(t, F + 2, F + 3.4)) : 0, moving = (t > F + 5 && t < F + 15) || (G.hug && t > G.hug[0] && t < G.hug[1] + 2) || (t > G.down[0] && t < G.down[1]);
  return { bones: o, sig: { frost, cd: t < F + 0.5 ? cd : wait, wait, grime: G.boosters && t > G.C ? 1 - ramp(t, G.fuel[0], G.fuel[1]) : 0, ready: 0, vent: t < I ? 1 : 0, flames, heat, flood: ramp(t, 0, 0.6) - ramp(t, end - 1, end), siren: t < F ? 1 : 0, holdLight: open, armLight: t > F + 5 && t < G.down[1] ? 1 : 0, guide, work: moving ? 1 : t > G.fuel[0] && t < G.fuel[1] ? 0.7 : 0.3, water, landed } };
}
// lamps and frost as bones, for the clips of the .bbmodel; the page draws a finer frost edge from sig.frost
export const lampBones = ({ frost, cd, wait }) => ({ ...Object.fromEntries([...Array(10).keys()].flatMap((i) => [[`cd_on${i}`, show(i < cd)], [`tl_on${i}`, show(i < wait)]])), frost_ship: { s: [1, frost.ship, 1] }, ...Object.fromEntries(['l', 'r'].flatMap((k) => [[`frost_${k}`, { s: [1, frost.boost, 1] }], [`frost_t${k}`, { s: [1, frost.tank, 1] }]])) });

// what is happening, for the timeline and the sounds: [time, key]
export function cues(grade, level = 2) {
  const G = timing(grade, level), { F, I, C, S, Ts, end } = G, l = [[0, 'lever'], [0.25, 'boom'], [I - 1, 'hoses'], [I, 'ignition'], [F, 'liftoff']];
  if (grade) l.push([F - 3.6, 'arms'], [I - 2.2, 'water']);
  if (G.boosters) l.push([Ts, 'separation'], [Ts + FLIP[0], 'flip'], [Ts + BOOST[0], 'boostback'], [C - WARM - 0.6, 'boom2'], [C - WARM, 'burn'], [C, 'catch'], [C + OFF.l, 'catch2'], [G.hug[0], 'hug'], [G.hug[1] + OFF.l * 4 + 1.4, 'clamps']);
  l.push([F + 9.5, 'gone'], [S - SHIP_WARM - 8, 'shipback'], [S - SHIP_WARM - 0.4, 'shipburn'], [S, 'shipcatch'], [G.down[0], 'down'], [G.down[1], 'seat'], [G.fuel[0], 'fuel'], [end - 0.4, 'done']);
  return l.sort((a, b) => a[0] - b[0]);
}
// height over the pad (blocks) and speed (blocks a second) of what the show follows: the rocket, then the boosters, then the ship
export function telemetry(grade, t, level = 2) {
  const G = timing(grade, level), on = G.boosters && t > G.F + 9.5 && t < G.S - SHIP_WARM - 8 ? 'booster_r' : 'ship', at = (q) => launchPose(grade, q, 0, level).bones[on], a = at(t), far = on === 'ship' && t > G.F + 10 && t < G.S - SHIP_WARM - 8;
  if (far) return { on, far: true }; const b = at(t + 0.05), h = Math.max(0, a.p[1] / B); return { on, h, v: (b.p[1] - a.p[1]) / B / 0.05 };
}
export { GZ, HZ, climb, drift, PAD, WARM, SHIP_WARM };
void GRIP;
