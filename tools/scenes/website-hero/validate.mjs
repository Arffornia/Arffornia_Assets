// Static physics check of the direction-6 hero, run before any rendering: node validate.mjs [variant ...]
// Reads the scene data and timing from factory.js and the built arm/conveyor .bbmodel files, poses the arms
// with the renderer's conventions (bbmodel.js: position x and rotation x/y negated, ZYX Euler), and checks
// everything in world coordinates (scene x east, scene y south, h up, in blocks). Exits 1 on any violation.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MODELS = process.env.MODELS || path.resolve(HERE, '../../../scenes/website-hero/parts');
const BLOCKS = process.env.BLOCKS || path.resolve(HERE, '../../../scenes/website-hero/blocks');
const ROOT = path.resolve(HERE, '../../..');
const FACTORY = process.env.FACTORY || path.join(HERE, 'factory.js');
const ctx = { window: {}, console, Math, Promise };
vm.runInNewContext(fs.readFileSync(FACTORY, 'utf8'), ctx);
const F = ctx.window.FACTORY6;
const C = F.C;

const MAX_YAW_SPEED = 360; // deg/s, turret slew limit
const POS_TOL = 0.07; // blocks (about 1 px) for hand-off and target positions
const YAW_TOL = 2; // deg
const PX = 1 / 16;
const DEG = Math.PI / 180;
const mod = (x, m) => ((x % m) + m) % m;
const wrap180 = (d) => { d = mod(d + 180, 360) - 180; return d === -180 ? 180 : d; };
const onGrid = (t) => Math.abs(t * C.FPS - Math.round(t * C.FPS)) < 1e-6;
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const dist2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const f3 = (p) => `(${p.map((v) => v.toFixed(2)).join(', ')})`;

// placed blocks and items are Blockbench models (blocks.mjs): their real extent, in px
const blockCache = new Map();
function blockModel(name) {
  if (!blockCache.has(name)) {
    const file = path.join(BLOCKS, `${name}.bbmodel`);
    if (!fs.existsSync(file)) { blockCache.set(name, null); return null; }
    const json = JSON.parse(fs.readFileSync(file, 'utf8')); const els = json.elements || [];
    const lo = [0, 1, 2].map((i) => Math.min(...els.map((e) => Math.min(e.from[i], e.to[i])))), hi = [0, 1, 2].map((i) => Math.max(...els.map((e) => Math.max(e.from[i], e.to[i]))));
    blockCache.set(name, { json, lo, hi, size: hi.map((v, i) => v - lo[i]), flat: json.arffornia?.item || Math.min(...hi.map((v, i) => v - lo[i])) < 2 });
  }
  return blockCache.get(name);
}
const blockTop = (name) => { const b = blockModel(name); return b ? b.hi[1] * PX : 1; };

// ---------------------------------------------------------------- bbmodel posing, same maths as render/bbmodel.js
const modelCache = new Map();
function loadModel(id, file = path.join(MODELS, `${id}.bbmodel`)) {
  if (modelCache.has(file)) return modelCache.get(file);
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  const bones = new Map(); const owner = new Map(); // element uuid -> bone
  const walk = (node, parent, parentOrigin) => {
    if (typeof node === 'string') { owner.set(node, parent); return; }
    const o = node.origin || [0, 0, 0];
    const b = { name: node.name, parent, origin: o, rest: o.map((v, i) => (v - parentOrigin[i]) * PX), rot: (node.rotation || [0, 0, 0]).map((v) => v * DEG), children: [] };
    bones.set(node.name, b); if (parent) parent.children.push(b);
    for (const c of node.children || []) walk(c, b, o);
  };
  for (const n of json.outliner || []) walk(n, null, [0, 0, 0]);
  const an = json.animations.find((a) => a.name === 'working') || json.animations[0];
  const channels = {};
  for (const a of Object.values(an.animators || {})) {
    const ch = (c) => (a.keyframes || []).filter((k) => k.channel === c).sort((x, y) => x.time - y.time);
    channels[a.name] = { position: ch('position'), rotation: ch('rotation'), scale: ch('scale') };
  }
  const M = { id, json, bones, owner, length: an.length, channels, elements: json.elements };
  modelCache.set(file, M); return M;
}
const num = (v) => (typeof v === 'number' ? v : parseFloat(v) || 0);
function sampleChannel(kfs, t) {
  if (!kfs || !kfs.length) return null;
  const v = (k) => [num(k.data_points[0].x), num(k.data_points[0].y), num(k.data_points[0].z)];
  if (t <= kfs[0].time) return v(kfs[0]);
  if (t >= kfs[kfs.length - 1].time) return v(kfs[kfs.length - 1]);
  let i = 0; while (i < kfs.length - 1 && kfs[i + 1].time < t) i++;
  const a = kfs[i], b = kfs[i + 1]; const u = (t - a.time) / Math.max(1e-9, b.time - a.time);
  if (a.interpolation === 'step') return v(a);
  if (a.interpolation === 'catmullrom' || b.interpolation === 'catmullrom') throw new Error('catmullrom not supported by the validator');
  const A = v(a), B = v(b); return [0, 1, 2].map((k) => A[k] + (B[k] - A[k]) * u);
}
const mat = {
  I: () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  mul(a, b) { const r = new Array(16).fill(0); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[i * 4 + j] += a[i * 4 + k] * b[k * 4 + j]; return r; },
  trs([tx, ty, tz], [rx, ry, rz], [sx, sy, sz]) { // three.js Euler order 'ZYX': R = Rz * Ry * Rx
    const cx = Math.cos(rx), snx = Math.sin(rx), cy = Math.cos(ry), sny = Math.sin(ry), cz = Math.cos(rz), snz = Math.sin(rz);
    const Rx = [1, 0, 0, 0, 0, cx, -snx, 0, 0, snx, cx, 0, 0, 0, 0, 1], Ry = [cy, 0, sny, 0, 0, 1, 0, 0, -sny, 0, cy, 0, 0, 0, 0, 1], Rz = [cz, -snz, 0, 0, snz, cz, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    const T = [1, 0, 0, tx, 0, 1, 0, ty, 0, 0, 1, tz, 0, 0, 0, 1], S = [sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, 0, 0, 0, 1];
    return mat.mul(T, mat.mul(mat.mul(Rz, mat.mul(Ry, Rx)), S));
  },
  apply(m, [x, y, z], w = 1) { return [0, 1, 2].map((i) => m[i * 4] * x + m[i * 4 + 1] * y + m[i * 4 + 2] * z + m[i * 4 + 3] * w); },
};
function boneWorld(M, name, t) {
  const tt = mod(t, M.length);
  const chain = []; for (let b = M.bones.get(name); b; b = b.parent) chain.unshift(b);
  let m = mat.I(); let scale = 1;
  for (const b of chain) {
    const ch = M.channels[b.name] || {};
    const p = sampleChannel(ch.position, tt), r = sampleChannel(ch.rotation, tt), s = sampleChannel(ch.scale, tt);
    const pos = b.rest.slice(), rot = b.rot.slice(), sc = s || [1, 1, 1];
    if (p) { pos[0] -= p[0] * PX; pos[1] += p[1] * PX; pos[2] += p[2] * PX; }
    if (r) { rot[0] -= r[0] * DEG; rot[1] -= r[1] * DEG; rot[2] += r[2] * DEG; }
    scale *= Math.min(...sc.map(Math.abs));
    m = mat.mul(m, mat.trs(pos, rot, sc));
  }
  return { m, scale };
}

// every element corner of a model at time t, in model space (blocks, x east, y up, z south), with element names
function modelCorners(M, t) {
  const out = []; const boneM = new Map();
  for (const el of M.elements) {
    if (el.visibility === false || (el.type && el.type !== 'cube')) continue; // not drawn by render/bbmodel.js
    const bone = M.owner.get(el.uuid); const bo = bone ? bone.origin : [0, 0, 0];
    if (bone && !boneM.has(bone.name)) boneM.set(bone.name, boneWorld(M, bone.name, t).m);
    const o = el.origin || bo; const r = (el.rotation || [0, 0, 0]).map((v) => v * DEG);
    const m = mat.mul(bone ? boneM.get(bone.name) : mat.I(), mat.trs(o.map((v, i) => (v - bo[i]) * PX), r, [1, 1, 1]));
    for (let k = 0; k < 8; k++) { const v = [k & 1 ? el.to[0] : el.from[0], k & 2 ? el.to[1] : el.from[1], k & 4 ? el.to[2] : el.from[2]]; out.push(mat.apply(m, v.map((q, i) => (q - o[i]) * PX))); }
  }
  return out;
}

// ---------------------------------------------------------------- arm in the world
// model (x east, y up, z south) in blocks from the base centre; world = [sceneX, sceneY, h]
function armRig(spec, role) {
  const M = loadModel(spec.seq);
  const base = [spec.at[0] + 0.5, spec.at[1] + 0.5];
  const toWorld = ([x, y, z]) => [base[0] + x, base[1] + z, y];
  const claw = (t) => { const { m, scale } = boneWorld(M, 'item', t); return { pos: toWorld(mat.apply(m, [0, 0, 0])), carried: scale > 0.5 }; };
  const yaw = (t) => { const { m } = boneWorld(M, 'turret', t); const d = mat.apply(m, [1, 0, 0], 0); return Math.atan2(-d[2], d[0]) / DEG; };
  const o = (n) => M.bones.get(n).origin;
  const L1 = Math.hypot(o('fore')[0] - o('boom')[0], o('fore')[1] - o('boom')[1]);
  const L2 = Math.hypot(o('wrist')[0] - o('fore')[0], o('wrist')[1] - o('fore')[1]);
  const clawDrop = (o('wrist')[1] - o('item')[1]) * PX, shoulderH = o('boom')[1] * PX;
  const frameT = (i) => (i * M.length) / C.ARM_FRAMES;
  return { spec, role, M, base, claw, yaw, L1: L1 * PX, L2: L2 * PX, clawDrop, shoulderH, frameT, name: `${spec.seq}@${spec.at}` };
}
const azimuth = (base, p) => Math.atan2(-(p[1] - base[1]), p[0] - base[0]) / DEG; // boom yaw that points at p

// ---------------------------------------------------------------- checks
function validateScene(key) {
  const V6 = F.schedule(JSON.parse(JSON.stringify(F.SCENES[key])));
  V6.floor = F.SCENES[key].floor; V6.key = key; if (V6.day) V6.day.floor = F.SCENES[key].day.floor;
  const errs = []; const err = (rule, msg) => errs.push(`[${key}] ${rule}: ${msg}`);
  const topOf = (cell) => { const zs = V6.blocks.filter((b) => b.at[0] === cell[0] && b.at[1] === cell[1]).map((b) => (b.at[2] || 0) + blockTop(b.block)); return zs.length ? Math.max(...zs) : null; };
  const mb = V6.machine.box;
  const onMachineFace = (p) => p[0] >= mb[0] - 0.1 && p[0] <= mb[2] + 0.1 && p[1] >= mb[1] - 0.1 && p[1] <= mb[3] + 0.1 && (Math.abs(p[0] - mb[0]) < 0.1 || Math.abs(p[0] - mb[2]) < 0.1 || Math.abs(p[1] - mb[1]) < 0.1 || Math.abs(p[1] - mb[3]) < 0.1);

  // solids for the sweep test: [x0, y0, x1, y1, top]
  const solids = [];
  for (const b of V6.blocks) solids.push({ box: [b.at[0], b.at[1], b.at[0] + 1, b.at[1] + 1], top: (b.at[2] || 0) + blockTop(b.block), what: `${b.block}@${b.at}` });
  solids.push({ box: mb, top: V6.machine.height, what: 'machine' });
  for (const ln of V6.lines) for (const [x, y] of ln.belt) solids.push({ box: [x, y, x + 1, y + 1], top: C.BELT_TOP, what: `belt@${x},${y}` });
  for (const ln of V6.lines) for (const A of [ln.arm, ln.next]) if (A) solids.push({ box: [A.at[0], A.at[1], A.at[0] + 1, A.at[1] + 1], top: armBase(loadModel(A.seq)).top * PX, what: `arm base@${A.at}`, arm: A });
  solids.push({ box: [-99, -99, 99, 0], top: 99, what: 'back wall' }, { box: [-99, -99, 0, 99], top: 99, what: 'left wall' });

  const rigs = [];
  for (const ln of V6.lines) {
    const start = [...ln.path[0], C.BELT_TOP], end = [...ln.path[ln.path.length - 1], C.BELT_TOP];
    // pick and drop targets in world coordinates, from the scene layout only
    // an item rests on the container's lid and hangs ITEM_HANG under the point the claw reaches
    let srcPt = ln.src.block ? [ln.src.block[0] + 0.5, ln.src.block[1] + 0.5, topOf(ln.src.block) + C.ITEM_HANG] : null;
    let sinkPt = ln.sink.block ? [ln.sink.block[0] + 0.5, ln.sink.block[1] + 0.5, topOf(ln.sink.block) + C.ITEM_HANG] : ln.sink.inlet ? ln.sink.inlet : null;
    if (ln.src.block && srcPt[2] == null) { err('continuity', `source ${ln.src.block} has no block`); srcPt = null; }
    if (ln.sink.block && sinkPt[2] == null) { err('continuity', `sink ${ln.sink.block} has no block`); sinkPt = null; }
    if (ln.src.port && (!onMachineFace(ln.src.port) || dist2(ln.src.port, start) > POS_TOL)) err('continuity', `items of ${ln.item} appear at ${f3(start)}, not at a machine port`);
    if (ln.sink.port && (!onMachineFace(ln.sink.port) || dist2(ln.sink.port, end) > POS_TOL)) err('continuity', `${ln.item} belt ends at ${f3(end)}, not at a machine port`);
    if (ln.arm) rigs.push({ ln, rig: armRig(ln.arm, 'src'), pick: srcPt, drop: start, pickOn: ln.src.block, dropOn: ln.belt[0] });
    if (ln.next) rigs.push({ ln, rig: armRig(ln.next, 'next'), pick: end, drop: sinkPt, pickOn: ln.belt[ln.belt.length - 1], dropOn: ln.sink.block || 'machine' });
    if (!ln.arm && !ln.src.port) err('continuity', `${ln.item} line has no source`);
    if (!ln.next && !ln.sink.port) err('continuity', `${ln.item} line has no sink`);
    checkBelt(ln, err);
  }

  const Mm = loadModel(V6.machine.seq, path.join(ROOT, V6.machine.model));
  if (Math.abs(C.L / Mm.length - Math.round(C.L / Mm.length)) > 1e-9) err('timing', `machine ${V6.machine.seq} works in ${Mm.length}s, which does not divide the ${C.L}s loop: it jumps at the cut`);
  checkModels(V6, rigs, err);
  checkSupport(V6, err);
  // the day room (light theme) swaps the floor and wall blocks: they follow the same model and support rules
  if (V6.day) { const D = F.themed(V6, 'day'); const derr = (rule, msg) => err(rule, `day room: ${msg}`); checkModels(D, rigs, derr); checkSupport(D, derr); }
  for (const R of rigs) checkArm(R, solids, err);
  for (const R of rigs) if (R.tPick != null) checkTargets(V6, R, err);
  simulateItems(V6, rigs, err);
  checkSmoke(V6, err);
  const margins = checkFraming(V6, rigs, err);
  return { errs, margins };
}

function checkBelt(ln, err) {
  const tag = `${ln.item} belt`;
  const segs = []; for (let i = 1; i < ln.path.length; i++) segs.push([ln.path[i - 1], ln.path[i]]);
  const dirAt = (x, y) => { for (const [a, b] of segs) { const len = Math.hypot(b[0] - a[0], b[1] - a[1]); const u = ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (len * len); const px = a[0] + (b[0] - a[0]) * u, py = a[1] + (b[1] - a[1]) * u; if (u >= -1e-6 && u <= 1 + 1e-6 && Math.hypot(px - x, py - y) < 1e-6) return [(b[0] - a[0]) / len, (b[1] - a[1]) / len]; } return null; };
  for (const [a, b] of segs) if (a[0] !== b[0] && a[1] !== b[1]) err('belt', `${tag} path segment ${a}->${b} is diagonal`);
  ln.belt.forEach(([x, y, kind], i) => {
    if (i > 0) { const [px, py] = ln.belt[i - 1]; if (Math.abs(px - x) + Math.abs(py - y) !== 1) err('belt', `${tag} cells ${px},${py} and ${x},${y} are not adjacent`); }
    const M = loadModel(`conv_${kind}`);
    if (kind === 'corner') {
      const prev = ln.belt[i - 1], next = ln.belt[i + 1];
      const din = [x - prev[0], y - prev[1]], dout = [next[0] - x, next[1] - y];
      const heading = (d) => Math.atan2(d[0], d[1]) / DEG; // model (x, z) heading; R_y(+a) adds a
      const turn = wrap180(heading(dout) - heading(din));
      const kf = M.channels.disc.rotation; const spin = -(num(kf[kf.length - 1].data_points[0].y) - num(kf[0].data_points[0].y)); // world deg per period
      const ribs = M.elements.filter((e) => /^disc_rib/.test(e.name)).length; const sym = 180 / ribs;
      if (Math.sign(spin) !== Math.sign(turn)) err('belt', `${tag} turntable at ${x},${y} spins ${spin > 0 ? '+' : '-'} but items turn ${turn > 0 ? '+' : '-'}${Math.abs(turn)} deg`);
      if (Math.abs(mod(Math.abs(spin) + 1e-9, sym)) > 1e-6) err('belt', `${tag} turntable at ${x},${y} turns ${Math.abs(spin)} deg per loop, not a multiple of its ${sym} deg symmetry: it jumps every ${M.length}s`);
      return;
    }
    const d = dirAt(x + 0.5, y + 0.5);
    if (!d) { err('belt', `${tag} path does not run through the centre of cell ${x},${y}`); return; }
    const kf = M.channels.slats.position; const a = kf[0].data_points[0], b = kf[kf.length - 1].data_points[0];
    const v = [-(num(b.x) - num(a.x)) * PX / M.length, (num(b.z) - num(a.z)) * PX / M.length]; // renderer negates position x
    const speed = Math.hypot(v[0], v[1]);
    if (Math.abs(speed - C.V) > 1e-6) err('belt', `${tag} cell ${x},${y} (${kind}) runs at ${speed.toFixed(3)} b/s, items ride at ${C.V}`);
    if (Math.abs(v[0] / speed - d[0]) > 1e-6 || Math.abs(v[1] / speed - d[1]) > 1e-6) err('belt', `${tag} cell ${x},${y} (${kind}) moves toward (${v.map((q) => Math.sign(q))}), items move toward (${d.map(Math.round)})`);
    const first = i === 0, last = i === ln.belt.length - 1;
    if (first !== kind.startsWith('in_') || last !== kind.startsWith('out_')) err('belt', `${tag} cell ${x},${y} kind ${kind} does not match its place on the line`);
  });
  const p0 = ln.path[0], pn = ln.path[ln.path.length - 1], c0 = ln.belt[0], cn = ln.belt[ln.belt.length - 1];
  const inside = (p, c) => p[0] >= c[0] - 1e-6 && p[0] <= c[0] + 1 + 1e-6 && p[1] >= c[1] - 1e-6 && p[1] <= c[1] + 1 + 1e-6;
  if (!inside(p0, c0) || !inside(pn, cn)) err('belt', `${tag} path ends outside its end cells`);
  if (C.ARM_T * C.V < 0.5) err('belt', `${tag} items are spaced ${C.ARM_T * C.V} blocks: they overlap`);
}

function checkArm(R, solids, err) {
  const { rig, pick, drop } = R; const tag = rig.name;
  if (Math.abs(rig.M.length - C.ARM_T) > 1e-9) { err('timing', `${tag} cycle ${rig.M.length}s, scene assumes ${C.ARM_T}s`); return; }
  if (!onGrid(rig.spec.off)) err('timing', `${tag} phase offset ${rig.spec.off.toFixed(4)}s is not on the ${C.FPS} fps frame grid: rendered frames lag the item timing`);
  // carry window from the frames that are actually rendered
  const N = C.ARM_FRAMES; const vis = Array.from({ length: N }, (_, i) => rig.claw(rig.frameT(i)).carried);
  const rises = [], falls = []; for (let i = 0; i < N; i++) { const p = vis[(i + N - 1) % N], c = vis[i]; if (!p && c) rises.push(i); if (p && !c) falls.push(i); }
  if (rises.length !== 1 || falls.length !== 1) { err('attach', `${tag} carries ${rises.length} items per cycle (expected 1)`); return; }
  const iPick = rises[0], iDrop = falls[0];
  R.tPick = rig.frameT(iPick); R.tDrop = rig.frameT(iDrop);
  if (Math.abs(R.tPick - C.PICK) > 1e-9 || Math.abs(R.tDrop - C.DROP) > 1e-9) err('timing', `${tag} grabs at ${R.tPick.toFixed(3)}s and releases at ${R.tDrop.toFixed(3)}s, scene timing assumes ${C.PICK}s and ${C.DROP}s`);
  const tLastCarry = rig.frameT(iDrop - 1); R.tLast = tLastCarry;

  // R1: yaw at pick and drop points at the targets, in world XZ; the claw is on the target (IK reached it)
  for (const [what, t, target] of [['pick', R.tPick, pick], ['drop', tLastCarry, drop]]) {
    if (!target) continue;
    const want = azimuth(rig.base, target), got = rig.yaw(t);
    if (Math.abs(wrap180(got - want)) > YAW_TOL) err('yaw', `${tag} at ${what} (t=${t.toFixed(2)}s) faces ${got.toFixed(0)} deg, target ${f3(target)} is at ${want.toFixed(0)} deg`);
    const c = rig.claw(t).pos;
    if (dist3(c, target) > POS_TOL) err('reach', `${tag} claw at ${what} is at ${f3(c)}, target ${f3(target)} (off by ${dist3(c, target).toFixed(2)} blocks)`);
  }
  // the claw is at rest one frame before grabbing and one frame after releasing
  for (const [what, t0, t1] of [['pick', rig.frameT(iPick - 1), R.tPick], ['drop', tLastCarry, rig.frameT(iDrop)]]) {
    const a = rig.claw(t0).pos, b = rig.claw(t1).pos;
    if (dist3(a, b) > POS_TOL / 2) err('attach', `${tag} claw moves ${dist3(a, b).toFixed(2)} blocks across the ${what} instant: the item is snatched or flung, not handed over`);
  }
  // R4: IK solvable for both targets with the model's own link lengths
  for (const [what, target] of [['pick', pick], ['drop', drop]]) {
    if (!target) continue;
    const r = Math.hypot(target[0] - rig.base[0], target[1] - rig.base[1]), dy = target[2] + rig.clawDrop - rig.shoulderH;
    const D = Math.hypot(r, dy), max = rig.L1 + rig.L2, min = Math.abs(rig.L1 - rig.L2);
    if (D > max - 0.2 * PX || D < min + 0.2 * PX) err('reach', `${tag} ${what} target ${f3(target)} is ${D.toFixed(2)} blocks from the shoulder, links reach ${min.toFixed(2)}..${max.toFixed(2)}: no IK solution`);
  }
  // R2 + R3: swept yaw and slew speed, sampled finely over the cycle
  const dt = 1 / 240, n = Math.round(C.ARM_T / dt);
  const ys = []; let prev = rig.yaw(0), acc = prev; ys.push(acc);
  let maxW = 0, tMaxW = 0;
  for (let i = 1; i <= n; i++) { const y = rig.yaw(i * dt); const d = wrap180(y - prev); acc += d; ys.push(acc); prev = y; if (Math.abs(d) / dt > maxW) { maxW = Math.abs(d) / dt; tMaxW = i * dt; } }
  if (maxW > MAX_YAW_SPEED + 1e-6) err('speed', `${tag} turret slews at ${maxW.toFixed(0)} deg/s at t=${tMaxW.toFixed(2)}s, limit ${MAX_YAW_SPEED} deg/s`);
  if (Math.abs(ys[n] - ys[0]) > 1e-3) err('path', `${tag} turret ends the cycle ${(ys[n] - ys[0]).toFixed(0)} deg away from where it started`);
  if (pick && drop) {
    const Y = (i) => ys[mod(i, n)] + Math.floor(i / n) * (ys[n] - ys[0]);
    const sweep = (ta, tb) => { const ia = Math.round(ta / dt); let ib = Math.round(tb / dt); if (ib < ia) ib += n; let travel = 0; for (let i = ia; i < ib; i++) travel += Math.abs(Y(i + 1) - Y(i)); return { net: Y(ib) - Y(ia), travel }; };
    const shortest = wrap180(azimuth(rig.base, drop) - azimuth(rig.base, pick));
    for (const [what, ta, tb, want] of [['pick->drop', R.tPick, tLastCarry, shortest], ['drop->pick', rig.frameT(iDrop), R.tPick + C.ARM_T, -shortest]]) {
      const { net, travel } = sweep(ta, tb);
      const tie = Math.abs(Math.abs(shortest) - 180) < YAW_TOL;
      const longWay = rig.spec.longWay;
      const okNet = tie ? Math.abs(Math.abs(net) - 180) < YAW_TOL : longWay ? Math.abs(net - (want - Math.sign(want) * 360)) < YAW_TOL : Math.abs(net - want) < YAW_TOL;
      if (!okNet) err('path', `${tag} turns ${net.toFixed(0)} deg ${what}, shortest is ${want.toFixed(0)} deg${longWay ? ' (declared long way)' : ''}`);
      if (travel - Math.abs(net) > YAW_TOL) err('path', `${tag} sweeps ${travel.toFixed(0)} deg to make a ${Math.abs(net).toFixed(0)} deg turn ${what} (back-and-forth)`);
    }
    if (rig.spec.longWay && !rig.spec.obstacle) err('path', `${tag} declares the long way without naming the obstacle`);
  }
  // collisions: claw (and carried item) against everything solid, except the block it picks from or drops on
  const near = (p, target) => target && Math.hypot(p[0] - target[0], p[1] - target[1]) < 0.35 && p[2] >= target[2] - 0.05;
  const hits = new Map();
  for (let i = 0; i < n; i += 2) {
    const t = i * dt; const p = rig.claw(t).pos;
    if (near(p, pick) || near(p, drop)) continue;
    for (const s of solids) {
      if (s.arm === rig.spec) continue;
      const [x0, y0, x1, y1] = s.box; const r = 0.1;
      if (p[0] > x0 - r && p[0] < x1 + r && p[1] > y0 - r && p[1] < y1 + r && p[2] < s.top) { if (!hits.has(s.what)) hits.set(s.what, { t, p }); }
    }
  }
  for (const [what, { t, p }] of hits) err('collision', `${tag} claw passes through ${what} at t=${t.toFixed(2)}s, claw at ${f3(p)}`);
}

// R5 + continuity: replay the 120 rendered frames and account for every item between consecutive frames
function simulateItems(V6, rigs, err) {
  const dtF = 1 / C.FPS, nF = Math.round(C.L * C.FPS), step = C.V * dtF;
  const armAt = (R, T) => { const i = F.frameIndex(C.ARM_FRAMES, T + R.rig.spec.off, C.ARM_T); const c = R.rig.claw(R.rig.frameT(i)); return c; };
  const issues = new Map(); const note = (k, msg) => { if (!issues.has(k)) issues.set(k, msg); };
  for (const ln of V6.lines) {
    const A = rigs.find((R) => R.ln === ln && R.rig.role === 'src'), B = rigs.find((R) => R.ln === ln && R.rig.role === 'next');
    const start = [...ln.path[0], C.BELT_TOP], end = [...ln.path[ln.path.length - 1], C.BELT_TOP];
    const state = (n) => { const T = n * dtF; return { items: F.beltItems(ln, T), a: A && armAt(A, T), b: B && armAt(B, T) }; };
    for (let n = 1; n <= nF; n++) {
      const P = state(n - 1), Q = state(n); const T = (n * dtF).toFixed(3);
      const used = new Set(); const spawned = [], vanished = [];
      for (const q of Q.items) { const k = P.items.findIndex((p, j) => !used.has(j) && Math.abs(p.d + step - q.d) < 1e-6); if (k >= 0) used.add(k); else spawned.push(q); }
      P.items.forEach((p, j) => { if (!used.has(j)) vanished.push(p); });
      const aRel = A && P.a.carried && !Q.a.carried, aGrab = A && !P.a.carried && Q.a.carried, bGrab = B && !P.b.carried && Q.b.carried, bRel = B && P.b.carried && !Q.b.carried;
      for (const q of spawned) {
        if (q.d > 1e-6) { note(`tele-${ln.item}-${q.d.toFixed(2)}`, `${ln.item} appears mid-belt at d=${q.d.toFixed(2)} (t=${T}s)`); continue; }
        if (A) { if (!aRel) note(`spawn-${ln.item}`, `${ln.item} appears on the belt at t=${T}s while ${A.rig.name} is not releasing one (${P.a.carried ? 'still holds it' : 'claw empty'})`);
          else if (dist3(P.a.pos, start) > POS_TOL) note(`spawnpos-${ln.item}`, `${ln.item} released at ${f3(P.a.pos)} but lands at belt start ${f3(start)} (t=${T}s)`); }
      }
      if (aRel && !spawned.length) note(`lost-${ln.item}`, `${A.rig.name} releases ${ln.item} at t=${T}s and it is not on the belt`);
      for (const p of vanished) {
        const reach = p.d + step;
        if (B) {
          if (Math.abs(reach - ln.len) > 1e-6 && reach < ln.len) note(`vanish-${ln.item}`, `${ln.item} vanishes from the belt at d=${p.d.toFixed(2)} of ${ln.len.toFixed(2)} (t=${T}s)`);
          else if (!bGrab) note(`nograb-${ln.item}`, `${ln.item} leaves the belt end at t=${T}s but ${B.rig.name} does not take it (${Q.b.carried ? 'claw already full' : 'claw empty'})`);
          else if (dist3(Q.b.pos, end) > POS_TOL) note(`grabpos-${ln.item}`, `${B.rig.name} grabs ${ln.item} at ${f3(Q.b.pos)}, belt end is ${f3(end)} (t=${T}s)`);
        } else if (reach < ln.len - 1e-6) note(`vanish-${ln.item}`, `${ln.item} vanishes before the port at d=${p.d.toFixed(2)} (t=${T}s)`);
      }
      for (const q of Q.items) if (B && q.d >= ln.len - 1e-6 && Q.b.carried) note(`dup-${ln.item}`, `${ln.item} is both at the belt end and in ${B.rig.name}'s claw at t=${T}s`);
      if (bGrab && !vanished.length) note(`fromnowhere-${ln.item}`, `${B.rig.name} closes on an ${ln.item} at t=${T}s that is not at the belt end`);
      if (A && P.a.carried && Q.items.some((q) => q.d < 1e-6) && Q.a.carried) note(`dupA-${ln.item}`, `${ln.item} is both in ${A.rig.name}'s claw and on the belt at t=${T}s`);
      if (aGrab && A.pick && dist3(Q.a.pos, A.pick) > POS_TOL) note(`srcpos-${ln.item}`, `${A.rig.name} grabs at ${f3(Q.a.pos)}, the source is at ${f3(A.pick)} (t=${T}s)`);
      if (bRel && B.drop && dist3(P.b.pos, B.drop) > POS_TOL) note(`sinkpos-${ln.item}`, `${B.rig.name} releases ${ln.item} at ${f3(P.b.pos)}, the sink is at ${f3(B.drop)} (t=${T}s)`);
      const sorted = Q.items.map((q) => q.d).sort((x, y) => x - y); for (let i = 1; i < sorted.length; i++) { const gap = sorted[i] - sorted[i - 1]; if (gap < 1e-6) note(`twice-${ln.item}`, `${ln.item} item drawn twice at the same spot (t=${T}s): two belt items per real one`); else if (gap < 0.5) note(`overlap-${ln.item}`, `${ln.item} items overlap on the belt at t=${T}s`); }
    }
  }
  for (const msg of issues.values()) err('continuity', msg);
}

// model: everything placed is drawn from a 3D model with the scene's camera, never from a flat inventory icon or
// item sprite; arms hold the very item their line carries.
function checkModels(V6, rigs, err) {
  if (/"icon"\s*:/.test(JSON.stringify(F.SCENES[V6.key] || V6))) err('model', 'the scene still names inventory icons: placed blocks and items must be 3D models');
  const seen = new Set();
  for (const b of F.placed(V6)) {
    if (seen.has(b.block)) continue; seen.add(b.block);
    const m = blockModel(b.block);
    if (!m) err('model', `${b.block} (first at ${b.at}) has no block model in ${path.relative(ROOT, BLOCKS)}: it would be drawn flat`);
    else if (m.flat) err('model', `${b.block} (first at ${b.at}) is a flat item sprite (${m.size.map((v) => v.toFixed(1)).join(' x ')} px), not a block model`);
  }
  for (const ln of V6.lines) {
    if (!blockModel(`item_${ln.item}`)) err('model', `${ln.item} line has no item model item_${ln.item}`);
    for (const R of rigs.filter((r) => r.ln === ln)) {
      const tex = (R.rig.M.json.textures || []).map((t) => t.name);
      if (!tex.some((n) => n.endsWith(`item_${ln.item}.png`))) err('model', `${R.rig.name} carries ${tex.filter((n) => /_item_/.test(n)).join(', ') || 'no item model'}, its line carries ${ln.item}: the item changes at the hand-off`);
    }
  }
}

// The static base of an arm (elements outside the turret): its footprint and height in px
function armBase(M) {
  const turret = M.bones.get('turret'); const inTurret = (el) => { for (let b = M.owner.get(el.uuid); b; b = b.parent) if (b === turret) return true; return false; };
  const els = M.elements.filter((e) => !inTurret(e));
  const lo = [0, 1, 2].map((i) => Math.min(...els.map((e) => Math.min(e.from[i], e.to[i])))), hi = [0, 1, 2].map((i) => Math.max(...els.map((e) => Math.max(e.from[i], e.to[i]))));
  return { bottom: lo[1], top: hi[1], w: hi[0] - lo[0], d: hi[2] - lo[2] };
}

// support: everything stands on something. A block on the ground needs a floor block under it (the wall line counts as
// ground), a stacked block needs a full block under it, an arm's base starts at its model's y = 0, covers its tile
// and stands on a floor tile no other object takes, and no two objects share a cell.
function checkSupport(V6, err) {
  const all = F.placed(V6); const at = new Map(all.map((b) => [b.at.join(','), b]));
  const ground = (x, y) => at.get(`${x},${y},-1`) || (x === -1 || y === -1 ? { block: 'wall line' } : null);
  for (const b of all) {
    if (b.floor) continue; const [x, y, z] = b.at;
    if (z === 0) { if (!ground(x, y)) err('support', `${b.block}@${b.at} stands on no floor`); continue; }
    const below = at.get(`${x},${y},${z - 1}`);
    if (!below) err('support', `${b.block}@${b.at} floats: nothing under it at ${[x, y, z - 1]}`);
    else if (blockTop(below.block) < 1 - 1e-6) err('support', `${b.block}@${b.at} rests on ${below.block}, which is only ${(blockTop(below.block) * 16).toFixed(1)} px tall`);
  }
  const cells = new Map(); const take = (x, y, what) => { const k = `${x},${y}`; if (cells.has(k)) err('support', `${what} and ${cells.get(k)} share cell ${k}`); else cells.set(k, what); };
  for (const b of V6.blocks) if (!(b.at[2] > 0)) take(b.at[0], b.at[1], `${b.block}@${b.at}`);
  const [mx0, my0, mx1, my1] = V6.machine.box; for (let x = mx0; x < mx1; x++) for (let y = my0; y < my1; y++) take(x, y, `machine ${V6.machine.seq}`);
  for (const ln of V6.lines) for (const [x, y] of ln.belt) take(x, y, `${ln.item} belt@${x},${y}`);
  for (const ln of V6.lines) for (const A of [ln.arm, ln.next]) {
    if (!A) continue; const tag = `${A.seq}@${A.at}`; take(A.at[0], A.at[1], `arm ${tag}`);
    const base = armBase(loadModel(A.seq));
    if (Math.abs(base.bottom) > 1e-6) err('support', `${tag} base starts ${base.bottom.toFixed(1)} px above its model floor: it hovers`);
    if (base.w < 14 || base.d < 14) err('support', `${tag} base is ${base.w}x${base.d} px: it must cover its tile (at least 14x14 of 16x16)`);
    const fl = at.get(`${A.at[0]},${A.at[1]},-1`);
    if (!fl) err('support', `${tag} base stands on no floor: there is no block under it`);
    else if (blockTop(fl.block) < 1 - 1e-6) err('support', `${tag} base stands on ${fl.block}, ${(blockTop(fl.block) * 16).toFixed(1)} px tall: its top is below the floor`);
  }
}

// target: what is physically under the claw at the grab and the release, found from the claw's own position
// (not from the line's declared source and sink). An arm may only take from or put into a container's top face,
// the end cell of its belt, or the machine inlet; anything else is a drop onto nothing.
function checkTargets(V6, R, err) {
  const { rig, ln } = R; const tag = rig.name; const tol = POS_TOL;
  const stackTop = (x, y) => Math.max(...V6.blocks.filter((b) => b.at[0] === x && b.at[1] === y).map((b) => (b.at[2] || 0) + blockTop(b.block)));
  const under = (p) => {
    const found = [];
    for (const b of V6.blocks) {
      const [x, y] = b.at; if (p[0] < x + 0.15 || p[0] > x + 0.85 || p[1] < y + 0.15 || p[1] > y + 0.85) continue;
      if (Math.abs(stackTop(x, y) + C.ITEM_HANG - p[2]) < tol && (b.at[2] || 0) + blockTop(b.block) === stackTop(x, y)) found.push({ kind: F.CONTAINERS.includes(b.block) ? 'container' : 'block', cell: [x, y], what: `${b.block}@${x},${y}` });
    }
    for (const l of V6.lines) l.belt.forEach(([x, y], i) => {
      if (p[0] >= x + 0.1 && p[0] <= x + 0.9 && p[1] >= y + 0.1 && p[1] <= y + 0.9 && Math.abs(p[2] - C.BELT_TOP) < tol) found.push({ kind: 'belt', ln: l, i, what: `belt@${x},${y}` });
    });
    if (ln.sink.inlet && dist3(p, ln.sink.inlet) < tol) found.push({ kind: 'inlet', what: 'machine inlet' });
    return found;
  };
  const isSrc = rig.role === 'src';
  const want = { pick: isSrc ? { kind: 'container', cell: ln.src.block } : { kind: 'belt', ln, i: ln.belt.length - 1 },
    drop: isSrc ? { kind: 'belt', ln, i: 0 } : ln.sink.block ? { kind: 'container', cell: ln.sink.block } : { kind: 'inlet' } };
  for (const [what, t] of [['pick', R.tPick], ['drop', R.tLast]]) {
    const p = rig.claw(t).pos; const got = under(p); const w = want[what];
    const ok = got.find((g) => g.kind === w.kind && (w.kind === 'container' ? g.cell[0] === w.cell[0] && g.cell[1] === w.cell[1] : w.kind === 'belt' ? g.ln === w.ln && g.i === w.i : true));
    if (ok) continue;
    const verb = what === 'pick' ? 'picks from' : 'drops onto';
    if (!got.length) err('target', `${tag} ${verb} nothing at ${f3(p)}: no container top, belt end or machine inlet under the claw`);
    else if (got.some((g) => g.kind === 'block')) err('target', `${tag} ${verb} ${got.map((g) => g.what).join(', ')} at ${f3(p)}: not a container (${F.CONTAINERS.join(', ')})`);
    else err('target', `${tag} ${verb} ${got.map((g) => g.what).join(', ')} at ${f3(p)}, the line expects ${w.kind === 'belt' ? (w.i ? 'the end' : 'the start') + ' of its own belt' : w.kind}`);
  }
  // reach: both targets lie within the boom's horizontal reach from the base, measured on the model's own links
  for (const [what, t] of [['pick', R.tPick], ['drop', R.tLast]]) {
    const p = rig.claw(t).pos; const r = Math.hypot(p[0] - rig.base[0], p[1] - rig.base[1]);
    if (r > rig.L1 + rig.L2) err('reach', `${tag} ${what} is ${r.toFixed(2)} blocks from the base, its links are ${(rig.L1 + rig.L2).toFixed(2)} long`);
  }
  for (const b of ['turret', 'boom', 'fore', 'wrist', 'item']) if ((rig.M.channels[b] || {}).position?.length) err('reach', `${tag} moves bone ${b} by position keys: the claw must be driven by the joints only`);
}

// smoke: every emitter sits on the top face of a named chimney element of the machine model, no wider than it
const CHIMNEY = /flue|chimney|stack|vent/i;
function machineToWorld(m, [x, y, z]) { const c = Math.cos((m.yaw || 0) * DEG), s = Math.sin((m.yaw || 0) * DEG); return [m.center[0] + c * x - s * z, m.center[1] + s * x + c * z, y]; }
function checkSmoke(V6, err) {
  const m = V6.machine; if (!m.model) { if (m.smoke.length) err('smoke', `machine ${m.seq} names no model: smoke cannot be checked against its chimney`); return; }
  const Mm = loadModel(m.seq, path.join(ROOT, m.model));
  const tops = Mm.elements.filter((e) => CHIMNEY.test(e.name)).map((e) => ({ e, p: machineToWorld(m, [(e.from[0] + e.to[0]) / 32, Math.max(e.from[1], e.to[1]) / 16, (e.from[2] + e.to[2]) / 32]), w: Math.min(Math.abs(e.to[0] - e.from[0]), Math.abs(e.to[2] - e.from[2])) / 16 }));
  for (const em of m.smoke) {
    const named = tops.find((t) => t.e.name === em.chimney);
    const near = tops.slice().sort((a, b) => dist3(a.p, em.at) - dist3(b.p, em.at))[0];
    if (!named) { err('smoke', `smoke at ${f3(em.at)} names no chimney of ${m.seq}; the nearest is ${near ? `${near.e.name}, top at ${f3(near.p)} (off by ${dist3(near.p, em.at).toFixed(2)} blocks)` : 'none'}`); continue; }
    if (dist3(named.p, em.at) > 1 / 32) err('smoke', `smoke leaves ${f3(em.at)}, the top of ${named.e.name} is at ${f3(named.p)} (off by ${dist3(named.p, em.at).toFixed(2)} blocks)`);
    if (!(em.w <= named.w + 1e-6)) err('smoke', `smoke puffs start ${em.w} blocks wide, the ${named.e.name} opening is ${named.w}`);
    const cover = Mm.elements.find((e) => e !== named.e && Math.min(e.from[1], e.to[1]) >= Math.max(named.e.from[1], named.e.to[1]) - 1e-6 && (() => { const c = [(named.e.from[0] + named.e.to[0]) / 2, (named.e.from[2] + named.e.to[2]) / 2]; return c[0] > Math.min(e.from[0], e.to[0]) && c[0] < Math.max(e.from[0], e.to[0]) && c[1] > Math.min(e.from[2], e.to[2]) && c[1] < Math.max(e.from[2], e.to[2]); })());
    if (cover) err('smoke', `${named.e.name} is capped by ${cover.name}: smoke would come out of a closed top`);
  }
}

// framing: what the website crops. The hero <video>/<img> is object-fit: cover in a box of the given size
// (Arffornia_Website resources/views/pages/home.blade.php and public/css/pages/home.css). `clear` is the part of
// that box not hidden by the copy, its shade, the bottom fade or the scene switcher, as fractions [x0, y0, x1, y1].
// Desktop boxes: hero height clamp(600px, min(80vh, 740px)) below 1700 px wide, min(80vh, 39vw) above.
const TEXT = [0.47, 0.03, 0.985, 0.8], FRAME = [0.01, 0.02, 0.99, 0.82];
const CROPS = [
  { comp: 'wide', name: '1440x720', view: [1440, 720], pos: [0.7, 0.5], clear: TEXT },
  { comp: 'wide', name: '1920x749', view: [1920, 749], pos: [0.7, 0.5], clear: TEXT },
  { comp: 'wide', name: '2560x998', view: [2560, 998], pos: [0.7, 0.5], clear: TEXT },
  { comp: 'wide', name: '1280x600', view: [1280, 600], pos: [0.7, 0.5], clear: TEXT },
  { comp: 'wide', name: '1366x614', view: [1366, 614], pos: [0.7, 0.5], clear: TEXT },
  { comp: 'wide', name: '1024x614', view: [1024, 614], pos: [0.7, 0.5], clear: FRAME },
  { comp: 'wide', name: '3440x1152', view: [3440, 1152], pos: [0.7, 0.5], clear: FRAME },
  // mobile: the media box is 13:10 above the copy; the fade and the scene switcher cover its bottom 25 %
  { comp: 'tall', name: '390x300', view: [390, 300], pos: [0.5, 0.5], clear: [0.03, 0.04, 0.97, 0.75] },
];
function checkFraming(V6, rigs, err) {
  const groups = []; const add = (what, pts) => groups.push({ what, pts });
  const m = V6.machine;
  if (m.model) { const Mm = loadModel(m.seq, path.join(ROOT, m.model)); const pts = []; for (let i = 0; i < 8; i++) for (const c of modelCorners(Mm, (i / 8) * Mm.length)) pts.push(machineToWorld(m, c)); add(`machine ${m.seq}`, pts); }
  else { const [x0, y0, x1, y1] = m.box; const pts = []; for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [0, m.height]) pts.push([x, y, z]); add(`machine ${m.seq}`, pts); }
  for (const R of rigs) { const pts = []; for (let i = 0; i < C.ARM_FRAMES; i++) for (const c of modelCorners(R.rig.M, R.rig.frameT(i))) pts.push([R.rig.base[0] + c[0], R.rig.base[1] + c[2], c[1]]); add(`arm ${R.rig.name}`, pts); }
  const cube = (x, y, z0, z1) => { const pts = []; for (const dx of [0, 1]) for (const dy of [0, 1]) for (const z of [z0, z1]) pts.push([x + dx, y + dy, z]); return pts; };
  for (const ln of V6.lines) {
    for (const c of [ln.src.block, ln.sink.block]) if (c) add(`target block ${c}`, cube(c[0], c[1], 0, Math.max(...V6.blocks.filter((b) => b.at[0] === c[0] && b.at[1] === c[1]).map((b) => (b.at[2] || 0) + 1), 1)));
    for (const [x, y] of ln.belt) add(`belt ${x},${y}`, cube(x, y, 0, C.BELT_TOP));
  }
  const smokePts = (P, pr) => { const out = []; for (const em of m.smoke) for (let k = 0; k < Math.round(C.L / F.SMOKE.period); k++) for (let a = 0; a < F.SMOKE.life; a += 0.05) { const p = F.puff(em, k, a); if (F.smokeAlpha(p.q) < 0.05) continue; const [X, Y] = P(p.x, p.y, p.z); const h = p.size * pr.U / 2; out.push([X - h, Y - h], [X + h, Y + h]); } return out; };
  const margins = [];
  for (const comp of Object.keys(V6.frames)) {
    const pr = F.projector(V6, comp); const { W, H } = pr;
    const boxes = groups.map((g) => { const ps = g.pts.map((p) => pr.P(...p)); return { what: g.what, b: bbox(ps) }; });
    if (m.smoke.length) boxes.push({ what: 'smoke plume', b: bbox(smokePts(pr.P, pr)) });
    for (const crop of CROPS.filter((c) => c.comp === comp)) {
      const [vw, vh] = crop.view; const k = Math.max(vw / W, vh / H); const ox = (W * k - vw) * crop.pos[0], oy = (H * k - vh) * crop.pos[1];
      const [cx0, cy0, cx1, cy1] = crop.clear; const R = [cx0 * vw, cy0 * vh, cx1 * vw, cy1 * vh];
      const side = { left: Infinity, top: Infinity, right: Infinity, bottom: Infinity };
      for (const { what, b } of boxes) {
        const v = [b[0] * k - ox, b[1] * k - oy, b[2] * k - ox, b[3] * k - oy];
        const out = { left: R[0] - v[0], top: R[1] - v[1], right: v[2] - R[2], bottom: v[3] - R[3] };
        for (const [side, d] of Object.entries(out)) if (d > 0.5) err('framing', `${what} is ${d.toFixed(0)} px past the ${side} of the clear area at ${crop.name} (${comp})`);
        for (const sd of Object.keys(side)) side[sd] = Math.min(side[sd], -out[sd]);
      }
      margins.push(`${comp} ${crop.name} ${Object.values(side).map((d) => d.toFixed(0)).join('/')}`);
    }
  }
  return margins;
}
const bbox = (ps) => [Math.min(...ps.map((p) => p[0])), Math.min(...ps.map((p) => p[1])), Math.max(...ps.map((p) => p[0])), Math.max(...ps.map((p) => p[1]))];

const keys = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(F.SCENES);
let total = 0;
for (const k of keys) {
  const { errs, margins } = validateScene(k); total += errs.length;
  console.log(errs.length ? errs.join('\n') : `[${k}] ok: models, support, arms, targets, belts, item flow, smoke and framing are valid`);
  console.log(`[${k}] room left/top/right/bottom (px) inside the clear area: ${margins.join(', ')}`);
}
if (total) { console.error(`\n${total} violation(s): build stopped`); process.exit(1); }
