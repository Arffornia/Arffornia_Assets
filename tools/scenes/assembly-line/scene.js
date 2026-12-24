// The assembly line: every model placed and posed as a pure function of time, in the browser (stage.js) and in Node (check.mjs).
// Two iron ingots go into the Smelter and come out as blister steel, the Assembler turns the steel into gears, two gears fill a
// crate, the crate is closed, screwed and taken down. Both recipes are the game's: arffornia:smelter/blister_steel and
// arffornia:assembler/steel_gear. One loop lasts T seconds, the machines turn twice in it, and there is no seam.
import * as THREE from 'three';
import { buildModel, pose } from '../../../render/bbmodel.js';
import { AXIS, HEAVY, LIGHT, TOOL, solve } from './arm.js';
import { DECK, PLACE, SCREWS } from './layout.js';

export const T = 10;
const BEAT = 5, PX = 1 / 16, RAD = Math.PI / 180;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (u) => { const t = clamp(u); return t * t * t * (t * (6 * t - 15) + 10); }, mod = (v, m) => ((v % m) + m) % m;
const move = (t, t0, t1) => smooth((t - t0) / (t1 - t0));
const V = (a) => new THREE.Vector3(...a);

// the two machines are the models themselves, never copies
export const FILES = {
  smelter: '../../concepts/pix/smelter_beehive_s3/smelter_beehive_s3', assembler: '../../concepts/pix/assembler/assembler',
  ...Object.fromEntries(['arm_jaw', 'arm_magnet', 'arm_beam', 'arm_driver', 'iron', 'pallet', 'table', 'crate', 'lid', 'store', 'feed_iron', 'feed_lid', 'deck', 'deck_day'].map((n) => [n, n])),
};
// where a machine hides an item for good reason, centre and half size in px: an item may come out of nothing only there
export const GATES = [
  { why: 'inside the Smelter, behind the curtain of its exit', at: [PLACE.smelter[0] + 12, 10, PLACE.smelter[1]], half: [3, 3, 3] },
  { why: 'in the closed throat under the hatch of the Assembler', at: [PLACE.assembler[0] - 32, 30, PLACE.assembler[1] + 6], half: [3, 2.5, 3] },
  { why: 'under the press, between its dies: the hot ingot becomes a gear', at: [PLACE.assembler[0] + 16, 18.5, PLACE.assembler[1] + 6], half: [1, 1, 1] },
];
// what an item is, for the check that nothing teleports
export const kindOf = (label) => {
  if (/^smelter:out_item$|^assembler:preview_item_slot_[01]$|^ingot\w*$/.test(label)) return 'ingot';
  if (/^assembler:preview_item_slot_2$|^gear\w*$/.test(label)) return 'gear';
  return { iron: 'iron', irons: 'iron', lid: 'lid', lids: 'lid', crate: 'crate', pallet: 'pallet', table: 'table' }[label.replace(/\d+$/, '')] || null;
};

// ------------------------------------------------------------------ timing, seconds of one loop
const BOX = 9, RIM = BOX + 13, STRAW = BOX + 6; // heights at a station: under the crate, its rim, its straw
const IRON = { grab: 0.9, drop: 3.1, y: 12.6, step: 7.4, n: 7 }, LID = { grab: 1.0, drop: 4.0, y: 8.4, step: 2.8, n: 11 };
const INGOT = { grab: 3.9, drop: 5.6 }; // twice a loop
const GEAR = [{ grab: 4.55, drop: 6.2, x: -4.8 }, { grab: 9.55, drop: 11.2, x: 4.8 }];
const SCREW = [5.9, 6.8, 7.7, 8.6], DRIVE = 0.55, UP = 1.8; // how far a screw stands out before it is driven
const SHIFT = [2.0, 3.2], RISE = [4.1, 5.7], SINK = [3.9, 5.3], DEEP = 44;
// the crate comes up in one loop, gets its gears, its lid in the next, and leaves in the third
const LIFE = { lid: T + LID.drop, out: 2 * T + SINK[1] };
// the Smelter's clip, 6 s, runs a little fast to fit one beat; at 5.68 s of it the ingot has cooled on the chute
export const smelt = (t) => mod(((t - INGOT.grab) / BEAT) * 6 + 5.68, 6);
const STRIKES = [1.375, 1.979]; // the tilt hammer, seconds of one beat
const MOUTH = { iron: 40.7, ingot: PLACE.assembler[1] + 9 };

const at = (p, y) => [p[0], y, p[1]];
const heldAt = {}; // filled by create(): where the machines leave their items
function clips() {
  const down = { head: 0, tilt: 0 }, I = heldAt.ingot, G = heldAt.gear, away = (q, d) => q.at.map((v, i) => v + q.n[i] * d), hatch = (z) => ({ at: [PLACE.assembler[0] - 32, 40.5, PLACE.assembler[1] + z], head: 90, tilt: 90 });
  const over = (k, y) => ({ at: [PLACE.s1[0] + GEAR[k].x, y, PLACE.s1[1]], head: 90, tilt: 0 }), top = STRAW + 2.2, port = (d, up = 0) => ({ at: away(G, d).map((v, i) => v + (i === 1 ? up : 0)), head: G.head, tilt: G.tilt }), lidTop = 2.4;
  const X = { head: 90, tilt: 0 }, home = { at: [PLACE.arm5[0] - 30, 44, PLACE.arm5[1] - 6], ...down };
  return {
    arm1: { spec: LIGHT, model: 'arm_jaw', len: TOOL.jaw, period: T, keys: [
      { t: 0.1, at: at(PLACE.iron, IRON.y + 17), ...down }, { t: IRON.grab - 0.15, at: at(PLACE.iron, IRON.y + 7), ...down }, { t: IRON.grab + 0.2, at: at(PLACE.iron, IRON.y + 7), ...down },
      { t: 1.55, at: at(PLACE.iron, 44), ...down, via: true }, { t: 2.45, at: [44, 64, 8], ...down, via: true }, { t: IRON.drop - 0.1, at: at(PLACE.smelter, 53), ...down }, { t: IRON.drop + 0.3, at: at(PLACE.smelter, 53), ...down },
      { t: 4.6, at: [34, 58, 32], ...down, via: true }, { t: 7.4, at: at(PLACE.iron, 40), ...down }] },
    arm2: { spec: LIGHT, model: 'arm_magnet', len: TOOL.magnet, period: BEAT, keys: [
      { t: INGOT.drop - BEAT - 0.08, ...hatch(13.6) }, { t: INGOT.drop - BEAT + 0.15, ...hatch(13.6) }, { t: 1.15, ...hatch(27), via: true }, { t: 1.9, at: [90, 42, 32], head: 110, tilt: 55, via: true }, { t: 2.6, at: [90, 28, 16], head: 30, tilt: 45, via: true }, { t: 3.3, at: away(I, 9), head: I.head, tilt: I.tilt },
      { t: INGOT.grab - 0.12, at: I.at, head: I.head, tilt: I.tilt }, { t: INGOT.grab + 0.1, at: I.at, head: I.head, tilt: I.tilt }, { t: 4.3, at: away(I, 13), head: I.head, tilt: I.tilt, via: true }, { t: 4.7, at: [98, 40, 22], head: 70, tilt: 62, via: true }, { t: 5.0 - 0.02, at: [102, 41, 31], head: 90, tilt: 85, via: true }] },
    arm3: { spec: LIGHT, model: 'arm_magnet', len: TOOL.magnet, period: T, keys: [
      { t: 0.05, ...port(10, 2.5), via: true }, { t: 0.6, ...over(1, 38), via: true }, { t: GEAR[1].drop - T - 0.1, ...over(1, top) }, { t: GEAR[1].drop - T + 0.1, ...over(1, top) }, { t: 1.75, ...over(1, 38), via: true }, { t: 3.6, ...port(9) },
      { t: GEAR[0].grab - 0.12, ...port(0) }, { t: GEAR[0].grab + 0.08, ...port(0) }, { t: 5.05, ...port(10, 2.5), via: true }, { t: 5.6, ...over(0, 36), via: true }, { t: GEAR[0].drop - 0.1, ...over(0, top) }, { t: GEAR[0].drop + 0.1, ...over(0, top) }, { t: 6.75, ...over(0, 38), via: true }, { t: 8.6, ...port(9) },
      { t: GEAR[1].grab - 0.12, ...port(0) }, { t: GEAR[1].grab + 0.08, ...port(0) }] },
    arm4: { spec: HEAVY, model: 'arm_beam', len: TOOL.beam, period: T, keys: [
      { t: 0.2, at: at(PLACE.lids, LID.y + 14), ...X }, { t: LID.grab - 0.12, at: at(PLACE.lids, LID.y + lidTop), ...X }, { t: LID.grab + 0.12, at: at(PLACE.lids, LID.y + lidTop), ...X }, { t: 1.7, at: at(PLACE.lids, 40), ...X, via: true }, { t: 2.5, at: [244, 50, 14], ...X, via: true }, { t: 3.2, at: at(PLACE.s2, RIM + 20), ...X },
      { t: LID.drop - 0.12, at: at(PLACE.s2, RIM + lidTop), ...X }, { t: LID.drop + 0.12, at: at(PLACE.s2, RIM + lidTop), ...X }, { t: 4.8, at: at(PLACE.s2, RIM + 26), ...X, via: true }, { t: 5.7, at: [244, 52, 14], ...X, via: true }, { t: 6.6, at: at(PLACE.lids, 40), ...X }] },
    arm5: { spec: LIGHT, model: 'arm_driver', len: TOOL.driver, period: T, keys: [
      { t: 0.6, ...home }, { t: 4.9, ...home },
      ...SCREW.flatMap((t, i) => { const p = [PLACE.s2[0] + SCREWS[i][0], 0, PLACE.s2[1] + SCREWS[i][1]], y = RIM + 2.7, h = (k) => [p[0], k, p[2]]; return [{ t, at: h(y + UP), ...down }, { t: t + DRIVE, at: h(y), ...down }, { t: t + DRIVE + 0.18, at: h(y + 6), ...down, via: true }]; })] },
  };
}

// Hermite through the keys: zero speed at a stop, the mean slope at a `via`. Channels turn about the arm's foot, not across it.
function prepare(clip, foot) {
  let last = null; const near = (v, ref) => (ref === null ? v : ref + mod(v - ref + 180, 360) - 180);
  clip.ch = clip.keys.map((k) => { const x = k.at[0] - foot[0], z = k.at[2] - foot[1], c = [Math.atan2(-z, x) / RAD, Math.hypot(x, z), k.at[1], k.head, k.tilt]; if (last) { c[0] = near(c[0], last[0]); c[3] = near(c[3], last[3]); } last = c; return c; });
  // the way back to the first key takes the same side
  const n = clip.keys.length, first = [...clip.ch[0]]; first[0] = near(first[0], last[0]); first[3] = near(first[3], last[3]);
  clip.turns = [first[0] - clip.ch[0][0], 0, 0, first[3] - clip.ch[0][3], 0]; clip.foot = foot;
  const key = (i) => { const q = Math.floor(i / n), j = mod(i, n); return { t: clip.keys[j].t + q * clip.period, c: clip.ch[j].map((v, k) => v + q * clip.turns[k]) }; };
  clip.slope = clip.keys.map((k, i) => { if (!k.via) return [0, 0, 0, 0, 0]; const a = key(i - 1), b = key(i + 1); return a.c.map((v, q) => (b.c[q] - v) / (b.t - a.t)); }); clip.key = key;
  return clip;
}
export function tipAt(clip, t) {
  const n = clip.keys.length; t = mod(t, clip.period); let i = clip.keys.findLastIndex((k) => k.t <= t); // -1: still on the way back from the last key of the loop before
  const a = clip.key(i), b = clip.key(i + 1), h = b.t - a.t, u = clamp((t - a.t) / h), m0 = clip.slope[mod(i, n)], m1 = clip.slope[mod(i + 1, n)];
  const stop = !clip.keys[mod(i, n)].via && !clip.keys[mod(i + 1, n)].via, s = smooth(u);
  const c = a.c.map((v, q) => (stop ? v + (b.c[q] - v) * s : (2 * u ** 3 - 3 * u * u + 1) * v + (u ** 3 - 2 * u * u + u) * h * m0[q] + (3 * u * u - 2 * u ** 3) * b.c[q] + (u ** 3 - u * u) * h * m1[q]));
  const g = c[0] * RAD; return { tip: [clip.foot[0] + c[1] * Math.cos(g), c[2], clip.foot[1] - c[1] * Math.sin(g)], head: c[3], tilt: c[4] };
}
const tipMatrix = ({ tip, head, tilt }) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, head * RAD, tilt * RAD, 'YXZ')).setPosition(V(tip).multiplyScalar(PX));
const shiftMatrix = (x, y, z) => new THREE.Matrix4().makeTranslation(x * PX, y * PX, z * PX);

// ------------------------------------------------------------------ the scene graph
// load(file) gives the .bbmodel, from scenes/assembly-line/; opts go to buildModel
export async function create(load, opts = {}) {
  const root = new THREE.Group(), lib = {}, all = []; root.name = 'line';
  for (const [n, file] of Object.entries(FILES)) lib[n] = await load(file);
  const add = async (label, name, pos, o = {}) => { const m = await buildModel(o.json || lib[name], { emissive: false, ...opts }); m.root.name = label; if (pos) m.root.position.set(pos[0] * PX, 0, pos[1] * PX); root.add(m.root); m.label = label; m.under = !!o.under; all.push(m); return m; };
  const several = async (label, name, n) => { const out = []; for (let i = 0; i < n; i++) out.push(await add(`${label}${i}`, name, null, { under: true })); return out; };
  // a machine without what fills its mouth, heap and belt: here the items fall in for real, and are cut at a flat level that a sloping belt would cross
  const bare = (name, drop) => { const j = structuredClone(lib[name]); for (const e of j.elements) if (drop.test(e.name)) e.visibility = false; return j; };
  const only = (name, bone, without = /^$/) => { const j = structuredClone(lib[name]), item = findBone(j.outliner, bone); item.name = 'item'; item.children = item.children.filter((c) => !without.test(c.name)); j.outliner = [item]; j.animations = []; return j; };
  const M = {
    deck: await add('deck', opts.day ? 'deck_day' : 'deck'), smelter: await add('smelter', 'smelter', PLACE.smelter, { json: bare('smelter', /^ore(_ride)?#|^port_ore(#3[12]$|_slat#)/) }), assembler: await add('assembler', 'assembler', PLACE.assembler, { json: bare('assembler', /^port_in(#3[12]$|_slat#)/) }),
    feed_iron: await add('feed_iron', 'feed_iron', PLACE.iron), feed_lid: await add('feed_lid', 'feed_lid', PLACE.lids), store: await add('store', 'store', PLACE.store),
    table1: await add('table1', 'table', PLACE.s1, { under: true }), table3: await add('table3', 'table', PLACE.s3, { under: true }),
    iron: await add('iron', 'iron'), irons: await several('irons', 'iron', IRON.n), lids: await several('lids', 'lid', LID.n), ingot: await add('ingot', '', null, { json: only('smelter', 'out_item', /^out_(hot|warm)$/) }), crates: [],
  };
  const gear = only('assembler', 'preview_item_slot_2');
  for (let i = 0; i < 3; i++) M.crates.push({ pallet: await add(`pallet${i}`, 'pallet', null, { under: true }), crate: await add(`crate${i}`, 'crate', null, { under: true }), lid: await add(`lid${i}`, 'lid', null, { under: true }), gears: [await add(`gear${i}a`, '', null, { json: gear, under: true }), await add(`gear${i}b`, '', null, { json: gear, under: true })] });

  const HIDE = (m) => { m.root.visible = false; }, put = (m, x, y, z) => { m.root.visible = true; m.root.position.set(x * PX, y * PX, z * PX); m.root.rotation.set(0, 0, 0); };
  const machines = (t) => { pose(M.smelter, smelt(t), 'working'); pose(M.assembler, mod(t, T), 'working'); };
  // where an item lies when the arm comes: its matrix, the middle of its free face and the way out of it
  const itemOf = (m, bone, t, el) => {
    machines(t); m.root.updateMatrixWorld(true); const mw = m.bones.get(bone).matrixWorld.clone(), org = findBone(m.json.outliner, bone).origin, e = m.json.elements.find((q) => q.name === el);
    const p = V([(e.from[0] + e.to[0]) / 2, e.to[1], (e.from[2] + e.to[2]) / 2]).sub(V(org)).multiplyScalar(PX).applyMatrix4(mw), n = new THREE.Vector3(0, 1, 0).transformDirection(mw);
    return { mw, org, at: p.divideScalar(PX).toArray(), n: n.toArray(), tilt: Math.acos(clamp(n.y, -1)) / RAD, head: Math.atan2(n.z, -n.x) / RAD };
  };
  heldAt.ingot = itemOf(M.smelter, 'out_item', INGOT.grab, 'out_item#2'); heldAt.gear = itemOf(M.assembler, 'preview_item_slot_2', GEAR[0].grab, 'preview_item_slot_2_tar#9');
  M.ingot.origin = heldAt.ingot.org; for (const q of M.crates) for (const g of q.gears) g.origin = heldAt.gear.org;
  const C = clips(); for (const [k, c] of Object.entries(C)) { prepare(c, PLACE[k]); M[k] = await add(k, c.model, PLACE[k]); }

  const setArm = (k, t, grip = 0, spin = 0) => {
    const c = C[k], q = tipAt(c, t), a = solve(c.spec, c.len, [q.tip[0] - c.foot[0], q.tip[1], q.tip[2] - c.foot[1]], q.head, q.tilt), B = M[k].bones;
    for (const [bone, axis] of Object.entries(AXIS)) B.get(bone).rotation[axis] = a[bone] * RAD;
    if (B.has('jaw_l')) { B.get('jaw_l').position.z = B.get('jaw_l').userData.rest.p.z - grip * PX; B.get('jaw_r').position.z = B.get('jaw_r').userData.rest.p.z + grip * PX; }
    if (B.has('bit')) B.get('bit').rotation.y = spin * RAD;
  };
  // an item model built from one bone of a machine keeps that bone's pivot: undo it
  const place = (m, g) => { const o = m.origin || [0, 0, 0]; m.root.visible = true; g.clone().multiply(shiftMatrix(-o[0], -o[1], -o[2])).decompose(m.root.position, m.root.quaternion, m.root.scale); };
  const carried = (clip, grab, mw, t) => tipMatrix(tipAt(clip, t)).multiply(tipMatrix(tipAt(clip, grab)).invert()).multiply(mw);
  const fall = (t, g = 420) => 0.5 * g * t * t;
  const inBox = GEAR.map((g) => shiftMatrix(-PLACE.s1[0], -BOX, -PLACE.s1[1]).multiply(carried(C.arm3, g.grab, heldAt.gear.mw, g.drop))); // the gears, seen from their crate
  const hideItem = (m, bone, yes) => { if (yes) m.bones.get(bone).scale.setScalar(1e-4); };

  // read by the stage: the hammer's blow, seconds ago
  const fx = {};
  function poseAll(s) {
    const t = mod(s, T), b = mod(t, BEAT);
    // a feeder lifts its pile by one once the top one is gone; the last of the pile stays out of sight under the deck
    const pile = (list, F, p, up) => list.forEach((m, i) => { if (!i && t >= F.grab) HIDE(m); else put(m, p[0], F.y - F.step * i + (i ? F.step * up : 0), p[1]); });
    pile(M.irons, IRON, PLACE.iron, move(t, IRON.grab + 0.8, 5)); pile(M.lids, LID, PLACE.lids, move(t, LID.grab + 0.7, 4.5));
    setArm('arm1', t, 3 * (1 - move(t, IRON.grab - 0.15, IRON.grab) + move(t, IRON.drop, IRON.drop + 0.2)));
    M.iron.clip = null; if (t >= IRON.grab && t < IRON.drop) place(M.iron, carried(C.arm1, IRON.grab, shiftMatrix(PLACE.iron[0], IRON.y, PLACE.iron[1]), t));
    else if (t >= IRON.drop && t < 5.4) { const y0 = tipAt(C.arm1, IRON.drop).tip[1] - 7; put(M.iron, PLACE.smelter[0], Math.max(y0 - fall(t - IRON.drop), MOUTH.iron) - 8 * move(t, 3.5, 5.3), PLACE.smelter[1]); M.iron.clip = [1, MOUTH.iron]; } else HIDE(M.iron);

    machines(t); hideItem(M.smelter, 'out_item', b >= INGOT.grab && b < 4.6);
    setArm('arm2', b); const u = b < INGOT.grab ? b + BEAT : b; M.ingot.clip = null; // seconds since the ingot's own beat began
    if (u < INGOT.drop) place(M.ingot, carried(C.arm2, INGOT.grab, heldAt.ingot.mw, u));
    else if (u < INGOT.drop + 0.3) { const d = u - INGOT.drop; place(M.ingot, shiftMatrix(0, -fall(d, 160), -60 * d * Math.min(1, d / 0.1)).multiply(carried(C.arm2, INGOT.grab, heldAt.ingot.mw, INGOT.drop))); M.ingot.clip = [2, MOUTH.ingot]; } else HIDE(M.ingot);

    hideItem(M.assembler, 'preview_item_slot_2', b >= GEAR[0].grab); setArm('arm3', t); setArm('arm4', t);
    let spin = 0; for (const q of SCREW) spin += 1080 * move(t, q, q + DRIVE); setArm('arm5', t, 0, spin);
    // crates: age 0 is the start of the loop in which one comes up
    M.crates.forEach((q, i) => {
      const age = t + i * T, x = PLACE.s1[0] + (PLACE.s2[0] - PLACE.s1[0]) * move(age, T + SHIFT[0], T + SHIFT[1]) + (PLACE.s3[0] - PLACE.s2[0]) * move(age, 2 * T + SHIFT[0], 2 * T + SHIFT[1]), z = PLACE.s1[1], y = -DEEP * (1 - move(age, ...RISE)) - DEEP * move(age, 2 * T + SINK[0], LIFE.out);
      const here = age >= RISE[0] && age < LIFE.out;
      if (here) { put(q.pallet, x, 2 + y, z); put(q.crate, x, BOX + y, z); } else { HIDE(q.pallet); HIDE(q.crate); }
      for (let w = 0; w < 4; w++) q.pallet.bones.get(`wheel${w}`).rotation.z = -(x - PLACE.s1[0]) / 2.75;
      GEAR.forEach((g, k) => { if (age < g.grab || !here) HIDE(q.gears[k]); else if (age < g.drop) place(q.gears[k], carried(C.arm3, g.grab, heldAt.gear.mw, age)); else place(q.gears[k], shiftMatrix(x, BOX + y, z).multiply(inBox[k])); });
      if (age < T + LID.grab || !here) HIDE(q.lid); else if (age < LIFE.lid) place(q.lid, carried(C.arm4, LID.grab, shiftMatrix(PLACE.lids[0], LID.y, PLACE.lids[1]), age)); else put(q.lid, x, RIM + y, z);
      SCREW.forEach((g, k) => { q.lid.bones.get(`screw${k}`).position.y = q.lid.bones.get(`screw${k}`).userData.rest.p.y + UP * PX * (1 - move(age, T + g, T + g + DRIVE)); });
    });
    for (const m of M.lids) SCREW.forEach((_, k) => { m.bones.get(`screw${k}`).position.y = m.bones.get(`screw${k}`).userData.rest.p.y + UP * PX * (m === M.lids[0] ? 1 : m === M.lids[1] ? move(t, 1.5, 2.3) : 0); });
    put(M.table1, PLACE.s1[0], -DEEP * (move(t, SHIFT[1] + 0.02, RISE[0]) - move(t, ...RISE)), PLACE.s1[1]); put(M.table3, PLACE.s3[0], -DEEP * (move(t, ...SINK) - move(t, 5.5, 6.9)), PLACE.s3[1]);
    const blow = STRIKES.map((q) => b - q).filter((d) => d >= 0); fx.blow = blow.length ? Math.min(...blow) : 9; fx.beat = Math.floor(t / BEAT) * 2 + blow.length;
    root.updateMatrixWorld(true); return fx;
  }
  return { root, all, M, C, pose: poseAll, fx, deck: DECK, place: PLACE };
}
function findBone(list, name) { for (const n of list) { if (typeof n === 'string') continue; if (n.name === name) return n; const q = findBone(n.children || [], name); if (q) return q; } return null; }
