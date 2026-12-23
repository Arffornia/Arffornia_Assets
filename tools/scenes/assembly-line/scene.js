// The assembly line: every model placed and posed as a pure function of time, in the browser (stage.js) and in Node (check.mjs).
// One loop lasts T seconds. In `loop` mode every station works at once and the line has no seam; in `one` mode time runs from 0
// to END and follows a single rocket from the raw block to the launch, which is what a loading bar drives.
import * as THREE from 'three';
import { buildModel, pose } from '../../../render/bbmodel.js';
import { AXIS, HEAVY, LIGHT, TOOL, solve } from './arm.js';
import { DECK, PLACE } from './layout.js';

export const T = 8, END = 37;
const PX = 1 / 16, RAD = Math.PI / 180;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (u) => { const t = clamp(u); return t * t * t * (t * (6 * t - 15) + 10); }, mod = (v, m) => ((v % m) + m) % m;
const move = (t, t0, t1) => smooth((t - t0) / (t1 - t0));
const V = (a) => new THREE.Vector3(...a);

export const NAMES = ['machines/smelter', 'machines/press', 'machines/vat', 'arm_jaw', 'arm_magnet', 'arm_torch', 'arm_driver', 'arm_yoke', 'lower', 'upper', 'ore', 'pallet', 'table', 'plunger', 'former', 'magazine', 'pad', 'deck'];

// ------------------------------------------------------------------ timing, seconds of one loop
const RAIL = 2, SEAT = RAIL + 7, SEAM = SEAT + 34, OUT_Y = 18.6, ORE_Y = 12.6, STEP = 7.4;
const ORE = { grab: 0.9, drop: 3.1 }, INGOT = { grab: 0.35, drop: 2.05 }, PLATE = { grab: 3.6, drop: 5.0 }, HULL = { grab: 1.5, drop: 3.9 };
const SHIFT = [6.4, 7.7], WELD = [0.9, 5.4], BOLTS = [1.2, 2.7, 4.2], LAUNCH = 1.7;
const SMELT = 6.6, PRESS = 0.7; // where the machine's own clip is when the loop starts, seconds of T

// arm clips: tip of the tool, heading and tilt. `via` points are passed without stopping.
const at = (p, y) => [p[0], y, p[1]];
const seamPoint = (a, r, y) => { const n = Math.round(a / 45) * 45, q = r / Math.cos((a - n) * RAD); return [PLACE.s2[0] + q * Math.sin(a * RAD), y, PLACE.s2[1] + q * Math.cos(a * RAD)]; };
const weldKeys = () => { const out = [], y = SEAM, r = 12.1, A = [-44, 40]; const p = (a, d, dy) => seamPoint(a, r + d, y + dy);
  out.push({ t: 0.2, at: p(A[0], 16, 10), head: 90 + A[0], tilt: 50 }, { t: WELD[0], at: p(A[0], 0, 0), head: 90 + A[0], tilt: 62 });
  for (const [t0, t1, a, z] of [[WELD[0], 3.0, A[0], A[1]], [3.0, WELD[1], A[1], A[0]]]) for (let i = 1; i <= 8; i++) { const q = a + ((z - a) * i) / 8; out.push({ t: t0 + ((t1 - t0) * i) / 8, at: p(q, 0, 0), head: 90 + q, tilt: 62, via: i < 8 }); }
  out.push({ t: 6.1, at: p(A[0], 16, 10), head: 90 + A[0], tilt: 50 }); return out; };
const boltKeys = () => { const out = [], ang = [180, 135, 90]; const p = (a, d) => seamPoint(a, 11.5 + d, SEAM + 2);
  const home = { at: [242, 50, 18], head: 225, tilt: 10 }; out.push({ t: 0.3, ...home });
  BOLTS.forEach((t, i) => { const a = ang[i], h = { head: 90 + a, tilt: 90 }; out.push({ t: t - 0.4, at: p(a, 8), ...h }, { t, at: p(a, 0.05), ...h }, { t: t + 0.6, at: p(a, 0.05), ...h }, { t: t + 0.95, at: p(a, 8), ...h }); });
  out.push({ t: 5.5, at: p(130, 24), head: 225, tilt: 40, via: true }, { t: 6.1, ...home }); return out; };

const heldAt = {}; // filled by create(): where the machines leave their items
function clips() {
  const down = { head: 0, tilt: 0 }, W = { head: -135, tilt: 0 }, EA = { head: -45, tilt: 0 }, I = heldAt.ingot, P = heldAt.plate, away = (q, d) => q.at.map((v, i) => v + q.n[i] * d);
  return {
    arm1: { spec: LIGHT, model: 'arm_jaw', len: TOOL.jaw, keys: [
      { t: 0.1, at: at(PLACE.ore, ORE_Y + 7 + 10), ...down }, { t: ORE.grab - 0.15, at: at(PLACE.ore, ORE_Y + 7), ...down }, { t: ORE.grab + 0.2, at: at(PLACE.ore, ORE_Y + 7), ...down },
      { t: 1.55, at: at(PLACE.ore, 44), ...down, via: true }, { t: 2.45, at: [44, 64, 8], ...down, via: true }, { t: ORE.drop - 0.1, at: at(PLACE.smelter, 53), ...down }, { t: ORE.drop + 0.3, at: at(PLACE.smelter, 53), ...down },
      { t: 4.4, at: [34, 58, 32], ...down, via: true }, { t: 6.6, at: at(PLACE.ore, 40), ...down }] },
    arm2: { spec: LIGHT, model: 'arm_magnet', len: TOOL.magnet, keys: [
      { t: INGOT.grab - 0.1, at: I.at, head: I.head, tilt: I.tilt }, { t: INGOT.grab + 0.12, at: I.at, head: I.head, tilt: I.tilt }, { t: 0.8, at: away(I, 13), head: I.head, tilt: I.tilt, via: true }, { t: 1.4, at: [126, 62, 8], head: 90, tilt: 8, via: true },
      { t: INGOT.drop - 0.08, at: [PLACE.press[0] + 24, 51, 0], head: 0, tilt: 0 }, { t: INGOT.drop + 0.12, at: [PLACE.press[0] + 24, 51, 0], head: 0, tilt: 0 }, { t: 2.65, at: [148, 58, 20], head: 45, tilt: 20, via: true }, { t: 3.2, at: away(P, 10), head: P.head, tilt: P.tilt, via: true },
      { t: PLATE.grab - 0.1, at: P.at, head: P.head, tilt: P.tilt }, { t: PLATE.grab + 0.12, at: P.at, head: P.head, tilt: P.tilt }, { t: 4.05, at: away(P, 9), head: P.head, tilt: P.tilt, via: true }, { t: 4.55, at: [PLACE.former[0], 19, PLACE.former[1] - 30], head: 90, tilt: 0, via: true },
      { t: PLATE.drop - 0.1, at: [PLACE.former[0], 9.2 + 1.6, PLACE.former[1] - 29.2], head: 90, tilt: 0 }, { t: PLATE.drop + 0.12, at: [PLACE.former[0], 9.2 + 1.6, PLACE.former[1] - 29.2], head: 90, tilt: 0 }, { t: 5.6, at: [138, 34, 40], head: 90, tilt: 0, via: true }, { t: 6.3, at: [112, 40, 22], head: 120, tilt: 10, via: true }, { t: 6.75, at: [96, 36, 16], head: 170, tilt: 30, via: true }, { t: 7.2, at: away(I, 10), head: I.head, tilt: I.tilt }] },
    arm3: { spec: HEAVY, model: 'arm_yoke', len: TOOL.yoke, keys: [
      { t: HULL.grab - 0.25, at: at(PLACE.former, OUT_Y + 2), ...W }, { t: HULL.grab + 0.15, at: at(PLACE.former, OUT_Y + 2), ...W }, { t: 2.0, at: at(PLACE.former, SEAM + 1), ...W, via: true }, { t: 3.2, at: at(PLACE.s1, SEAM + 8), ...EA },
      { t: HULL.drop - 0.15, at: at(PLACE.s1, SEAM + 2), ...EA }, { t: HULL.drop + 0.35, at: at(PLACE.s1, SEAM + 2), ...EA }, { t: 5.15, at: at(PLACE.s1, SEAM + 34), ...EA }, { t: 6.2, at: at(PLACE.former, 60), ...W, via: true }, { t: 7.0, at: at(PLACE.former, OUT_Y + 2), ...W }] },
    arm4: { spec: LIGHT, model: 'arm_torch', len: TOOL.torch, keys: weldKeys() },
    arm5: { spec: LIGHT, model: 'arm_driver', len: TOOL.driver, keys: boltKeys() },
  };
}
// Hermite through the keys: zero speed at a stop, the mean slope at a `via`. Channels turn about the arm's foot, not across it.
function prepare(clip, foot) {
  let last = null; const near = (v, ref) => (ref === null ? v : ref + mod(v - ref + 180, 360) - 180);
  clip.ch = clip.keys.map((k) => { const x = k.at[0] - foot[0], z = k.at[2] - foot[1], c = [Math.atan2(-z, x) / RAD, Math.hypot(x, z), k.at[1], k.head, k.tilt]; if (last) { c[0] = near(c[0], last[0]); c[3] = near(c[3], last[3]); } last = c; return c; });
  // the way back to the first key takes the same side
  const n = clip.keys.length, first = [...clip.ch[0]]; first[0] = near(first[0], last[0]); first[3] = near(first[3], last[3]);
  clip.turns = [first[0] - clip.ch[0][0], 0, 0, first[3] - clip.ch[0][3], 0]; clip.foot = foot;
  const key = (i) => { const q = Math.floor(i / n), j = mod(i, n); return { t: clip.keys[j].t + q * T, c: clip.ch[j].map((v, k) => v + q * clip.turns[k]) }; };
  clip.slope = clip.keys.map((k, i) => { if (!k.via) return [0, 0, 0, 0, 0]; const a = key(i - 1), b = key(i + 1); return a.c.map((v, q) => (b.c[q] - v) / (b.t - a.t)); }); clip.key = key;
  return clip;
}
export function tipAt(clip, t) {
  const n = clip.keys.length; t = mod(t, T); let i = clip.keys.findLastIndex((k) => k.t <= t); // -1: still on the way back from the last key of the loop before
  const a = clip.key(i), b = clip.key(i + 1), h = b.t - a.t, u = clamp((t - a.t) / h), m0 = clip.slope[mod(i, n)], m1 = clip.slope[mod(i + 1, n)];
  const stop = !clip.keys[mod(i, n)].via && !clip.keys[mod(i + 1, n)].via, s = smooth(u);
  const c = a.c.map((v, q) => (stop ? v + (b.c[q] - v) * s : (2 * u ** 3 - 3 * u * u + 1) * v + (u ** 3 - 2 * u * u + u) * h * m0[q] + (3 * u * u - 2 * u ** 3) * b.c[q] + (u ** 3 - u * u) * h * m1[q]));
  const g = c[0] * RAD; return { tip: [clip.foot[0] + c[1] * Math.cos(g), c[2], clip.foot[1] - c[1] * Math.sin(g)], head: c[3], tilt: c[4] };
}
const tipMatrix = ({ tip, head, tilt }) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, head * RAD, tilt * RAD, 'YXZ')).setPosition(V(tip).multiplyScalar(PX));

// ------------------------------------------------------------------ the scene graph
// load(name) gives the .bbmodel; opts go to buildModel
export async function create(load, opts = {}) {
  const root = new THREE.Group(), lib = {}, all = []; root.name = 'line';
  for (const n of NAMES) lib[n] = await load(n);
  const add = async (label, name, pos, o = {}) => { const m = await buildModel(o.json || lib[name], { emissive: false, ...opts }); m.root.name = label; if (pos) m.root.position.set(pos[0] * PX, 0, pos[1] * PX); root.add(m.root); m.label = label; m.under = !!o.under; all.push(m); return m; };
  // a machine without the heap that fills its mouth: here the block falls in for real
  const bare = (name, drop) => { const j = structuredClone(lib[name]); for (const e of j.elements) if (drop.test(e.name)) e.visibility = false; return j; };
  const only = (name, bone) => { const j = structuredClone(lib[name]), find = (list) => { for (const n of list) { if (typeof n === 'string') continue; if (n.name === bone) return n; const q = find(n.children || []); if (q) return q; } return null; }; j.outliner = [find(j.outliner)]; j.animations = []; return j; };
  const M = {
    deck: await add('deck', 'deck'), smelter: await add('smelter', 'machines/smelter', PLACE.smelter, { json: bare('machines/smelter', /^ore#/) }), press: await add('press', 'machines/press', PLACE.press), vat: await add('vat', 'machines/vat', PLACE.vat),
    former: await add('former', 'former', PLACE.former), magazine: await add('magazine', 'magazine', PLACE.ore), pad: await add('pad', 'pad', PLACE.s3), plunger: await add('plunger', 'plunger', PLACE.former, { under: true }),
    table1: await add('table1', 'table', PLACE.s1, { under: true }), table3: await add('table3', 'table', PLACE.s3, { under: true }),
    ingot: await add('ingot', '', null, { json: only('machines/smelter', 'out_item') }), plate: await add('plate', '', null, { json: only('machines/press', 'out_item') }),
    oreHeld: await add('ore', 'ore'), ores: [], rockets: [],
  };
  for (let i = 0; i < 4; i++) M.ores.push(await add(`ores${i}`, 'ore', null, { under: true }));
  for (let i = 0; i < 3; i++) M.rockets.push({ pallet: await add(`pallet${i}`, 'pallet', null, { under: true }), lower: await add(`lower${i}`, 'lower', null, { under: true }), upper: await add(`upper${i}`, 'upper', null, { under: true }) });
  M.upperNew = await add('upper', 'upper', null, { under: true });

  const HIDE = (m) => { m.root.visible = false; }, put = (m, x, y, z) => { m.root.visible = true; m.root.position.set(x * PX, y * PX, z * PX); m.root.rotation.set(0, 0, 0); };
  const machineAt = (m, clip, t) => { const L = m.json.animations.find((a) => a.name === clip).length; pose(m, clip === 'working' ? (mod(t, T) / T) * L : mod(t, L), clip); };
  const rest = (m, t, bone) => { machineAt(m, 'working', t); m.root.updateMatrixWorld(true); return m.bones.get(bone).matrixWorld.clone(); };
  const contact = (mw, el) => { const p = V([(el.from[0] + el.to[0]) / 2, el.to[1], (el.from[2] + el.to[2]) / 2]); return p; };
  const itemOf = (m, t) => { const mw = rest(m, t, 'out_item'), org = findBone(m.json.outliner, 'out_item').origin, el = m.json.elements.find((e) => e.name === 'out_item#2'), p = contact(mw, el).sub(V(org)).multiplyScalar(PX).applyMatrix4(mw), n = new THREE.Vector3(0, 1, 0).transformDirection(mw); return { mw, at: p.divideScalar(PX).toArray(), n: n.toArray(), tilt: Math.acos(clamp(n.y)) / RAD, head: Math.atan2(n.z, -n.x) / RAD }; };
  heldAt.ingot = itemOf(M.smelter, INGOT.grab + SMELT); heldAt.plate = itemOf(M.press, PLATE.grab + PRESS);
  const C = clips(); for (const [k, c] of Object.entries(C)) { prepare(c, PLACE[k]); M[k] = await add(k, c.model, PLACE[k]); }

  const setArm = (k, t, grip, spin = 0) => {
    const c = C[k], q = tipAt(c, t), a = solve(c.spec, c.len, [q.tip[0] - c.foot[0], q.tip[1], q.tip[2] - c.foot[1]], q.head, q.tilt), B = M[k].bones;
    for (const [bone, axis] of Object.entries(AXIS)) B.get(bone).rotation[axis] = a[bone] * RAD;
    if (B.has('jaw_l')) { B.get('jaw_l').position.z = B.get('jaw_l').userData.rest.p.z - grip * PX; B.get('jaw_r').position.z = B.get('jaw_r').userData.rest.p.z + grip * PX; }
    if (B.has('bit')) B.get('bit').rotation.y = spin * RAD;
    return q;
  };
  const held = (m, clip, tg, mw, t) => { const off = tipMatrix(tipAt(clip, tg)).invert().multiply(mw), g = tipMatrix(tipAt(clip, t)).multiply(off); m.root.visible = true; place(m, g); };
  // the item's own bone sits at its pivot in the mini model: undo it
  const place = (m, g) => { const o = m.origin || [0, 0, 0]; const q = g.clone().multiply(new THREE.Matrix4().makeTranslation(-o[0] * PX, -o[1] * PX, -o[2] * PX)); q.decompose(m.root.position, m.root.quaternion, m.root.scale); };
  M.ingot.origin = findBone(M.smelter.json.outliner, 'out_item').origin; M.plate.origin = findBone(M.press.json.outliner, 'out_item').origin;
  const fall = (t, g = 420) => 0.5 * g * t * t;

  // state for the effects, read by the stage: { smoke: [...], sparks: [...] }
  const fx = {};
  // s: seconds. one: follow a single rocket from s = 0 to END
  function poseAll(s, one = false) {
    const t = one ? Math.max(0, s) : mod(s, T);
    const on = (a, z) => !one || (s >= a && s < z), run = (k, a, z) => (one ? clamp(s, a, z) : t);
    // raw blocks: the shaft lifts the pile by one block once the top one is gone
    { const c = one ? clamp(s, 0, T) : t, up = STEP * move(c, ORE.grab + 0.8, 4.6); M.ores.forEach((m, i) => { const y = ORE_Y - STEP * i + (i || c > ORE.grab ? up : 0) - 0; const top = i === 0; if (top && c >= ORE.grab) HIDE(m); else put(m, PLACE.ore[0], ORE_Y - STEP * i + (top ? 0 : up), PLACE.ore[1]); });
      if (!one || s < T) setArm('arm1', c, 3 * (1 - move(c, ORE.grab - 0.15, ORE.grab) + move(c, ORE.drop, ORE.drop + 0.2))); else setArm('arm1', 0, 3);
      if (c >= ORE.grab && c < ORE.drop) { const mw = new THREE.Matrix4().makeTranslation(PLACE.ore[0] * PX, ORE_Y * PX, PLACE.ore[1] * PX); held(M.oreHeld, C.arm1, ORE.grab, mw, c); M.oreHeld.clip = null; }
      else if (c >= ORE.drop && c < 5.4) { const y0 = tipAt(C.arm1, ORE.drop).tip[1] - 7, y = Math.max(y0 - fall(c - ORE.drop), 40.7) - 8 * move(c, 3.5, 5.3); put(M.oreHeld, PLACE.smelter[0], y, PLACE.smelter[1]); M.oreHeld.clip = 40.7; } else HIDE(M.oreHeld);
    }
    // machines
    const sm = on(ORE.drop, T + INGOT.grab + 0.6); machineAt(M.smelter, sm ? 'working' : 'idle', sm ? s + SMELT : 0); fx.smelter = sm;
    const pr = on(T + INGOT.drop - 0.4, T + PLATE.grab + 0.6); machineAt(M.press, pr ? 'working' : 'idle', pr ? s + PRESS : 0); fx.press = pr;
    machineAt(M.vat, one && s < T * 2 ? 'idle' : 'working', s); fx.vat = !one || s >= T * 2;
    const hideItem = (m, yes) => { if (yes) m.bones.get('out_item').scale.setScalar(1e-4); };
    // the one item of the smelter is out before the loop turns: show it only while it waits on the chute
    { const u = one ? s - T : t, wait = one ? s > 5 && u < INGOT.grab : t < INGOT.grab || t > 5; hideItem(M.smelter, !wait); if (u >= INGOT.grab && u < INGOT.drop) { held(M.ingot, C.arm2, INGOT.grab, heldAt.ingot.mw, u); M.ingot.clip = null; } else if (u >= INGOT.drop && u < 4) { const q = tipAt(C.arm2, INGOT.drop), y = Math.max(q.tip[1] - 2.2 - fall(u - INGOT.drop), 40.7) - 3 * move(u, 2.5, 3.6), g = tipMatrix({ ...q, tip: [q.tip[0], y + 2.2, q.tip[2]] }).multiply(tipMatrix(tipAt(C.arm2, INGOT.grab)).invert().multiply(heldAt.ingot.mw)); M.ingot.root.visible = true; place(M.ingot, g); M.ingot.clip = 40.7; } else HIDE(M.ingot); }
    const u2 = one ? clamp(s - T, 0, T) : t; setArm('arm2', u2, 0);
    { const w = PLATE, wait = u2 > 0.8 && u2 < w.grab; hideItem(M.press, !(wait && (!one || s > T))); const drop = tipAt(C.arm2, w.drop), off = tipMatrix(tipAt(C.arm2, w.grab)).invert().multiply(heldAt.plate.mw);
      const slide = 19 * clamp((u2 - w.drop - 0.45) / 1.3), sink = slide >= 19 ? fall(u2 - w.drop - 1.75, 160) : 0;
      if (u2 >= w.grab && u2 < w.drop) held(M.plate, C.arm2, w.grab, heldAt.plate.mw, u2); else if (u2 >= w.drop && u2 < 7.4) { M.plate.root.visible = true; place(M.plate, tipMatrix({ ...drop, tip: [drop.tip[0], drop.tip[1] - sink, drop.tip[2] + slide] }).multiply(off)); } else HIDE(M.plate);
      M.former.bones.get('push').position.z = M.former.bones.get('push').userData.rest.p.z + PX * (2.9 * move(u2, w.drop + 0.15, w.drop + 0.45) + 2.4 * clamp((u2 - w.drop - 0.45) / 0.4)) * (1 - move(u2, 6.4, 7)); const turn = (clamp((u2 - w.drop - 0.2) / 2.2) * 720) || 0; M.former.bones.get('roll').rotation.x = -turn * RAD; M.former.bones.get('roll2').rotation.x = turn * RAD; }
    // the hull rises out of the drum; the big arm takes it to the first station
    const h = one ? s - 2 * T : t, up = one ? (h < 4 ? move(h, -0.9, 0.9) : 0) : t < 4 ? move(t, -0.9, 0.9) : move(t, 7.1, 8.9), down = move(h, 2.6, 4), lift = -70 + 70 * (h > 4 ? up : Math.max(0, up - (h > 1.6 ? down : 0)));
    put(M.plunger, PLACE.former[0], OUT_Y + lift, PLACE.former[1]);
    const h3 = one ? clamp(h, 0, T) : t; setArm('arm3', h3, 4.3 - 4 * (move(h3, HULL.grab - 0.25, HULL.grab) - move(h3, HULL.drop, HULL.drop + 0.3)));
    if (h3 >= HULL.grab && h3 < HULL.drop) held(M.upperNew, C.arm3, HULL.grab, new THREE.Matrix4().makeTranslation(PLACE.former[0] * PX, OUT_Y * PX, PLACE.former[1] * PX), h3); else if (one ? h > -1 && h < HULL.grab : t < HULL.grab || t > 7) put(M.upperNew, PLACE.former[0], OUT_Y + lift, PLACE.former[1]); else HIDE(M.upperNew);
    // rockets: age 0 is the loop in which it comes up at station 1
    M.rockets.forEach((q, i) => {
      const age = one ? (i ? -1 : s - 2 * T) : t + i * T; if (age < 0 || age >= 3 * T) { HIDE(q.pallet); HIDE(q.lower); HIDE(q.upper); return; }
      const S = [PLACE.s1, PLACE.s2, PLACE.s3], x = S[0][0] + (S[1][0] - S[0][0]) * move(age, SHIFT[0], SHIFT[1]) + (S[2][0] - S[1][0]) * move(age, T + SHIFT[0], T + SHIFT[1]), z = S[0][1];
      const rise = -64 * (1 - move(age, 0.5, 2.6)), a3 = age - 2 * T, sink = -34 * move(a3, 4.2, 5.2), fly = a3 > LAUNCH ? 0.5 * 34 * (a3 - LAUNCH) ** 2 * (1 + 0.35 * (a3 - LAUNCH)) : 0;
      if (age < 0.5 || a3 > 5.2) HIDE(q.pallet); else put(q.pallet, x, RAIL + rise + sink, z);
      for (let w = 0; w < 4; w++) q.pallet.bones.get(`wheel${w}`).rotation.z = -(x - S[0][0]) / 2.75;
      if (age < 0.5 || fly > 420) HIDE(q.lower); else put(q.lower, x, SEAT + rise + fly, z); if (age < HULL.drop || fly > 420) HIDE(q.upper); else put(q.upper, x, SEAM + fly, z);
    });
    const t1 = one ? h : t; put(M.table1, PLACE.s1[0], one && h < 0 ? 0 : -64 * (1 - (t1 < 2.7 ? move(t1, 0.5, 2.6) : t1 > SHIFT[1] ? 1 - move(t1, 7.75, 8.45) : 1)) * 1, PLACE.s1[1]);
    if (!one && t < 0.45) M.table1.root.position.y = -64 * PX * move(t + T, 7.75, 8.45);
    const t3 = one ? s - 4 * T : t; put(M.table3, PLACE.s3[0], -34 * (move(t3, 4.2, 5.2) - move(t3, 5.4, 6.3)), PLACE.s3[1]);
    // welding and bolting
    const w = one ? clamp(s - 3 * T, 0, T) : t; const wt = setArm('arm4', w, 0); let spin = 0; for (const b of BOLTS) spin += 1080 * move(w, b, b + 0.6); setArm('arm5', w, 0, spin);
    fx.weld = w > WELD[0] && w < WELD[1] ? wt.tip : null; fx.weldTime = w; fx.launch = one ? s - 4 * T - LAUNCH : t - LAUNCH; fx.time = s; fx.one = one;
    root.updateMatrixWorld(true);
    return fx;
  }
  return { root, all, M, C, pose: poseAll, fx, deck: DECK, place: PLACE };
}
function findBone(list, name) { for (const n of list) { if (typeof n === 'string') continue; if (n.name === name) return n; const q = findBone(n.children || [], name); if (q) return q; } return null; }
