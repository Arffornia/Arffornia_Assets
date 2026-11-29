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
const ctx = { window: {}, console, Math, Promise };
vm.runInNewContext(fs.readFileSync(path.join(HERE, 'factory.js'), 'utf8'), ctx);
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

// ---------------------------------------------------------------- bbmodel posing, same maths as render/bbmodel.js
function loadModel(id) {
  const json = JSON.parse(fs.readFileSync(path.join(MODELS, `${id}.bbmodel`), 'utf8'));
  const bones = new Map();
  const walk = (node, parent, parentOrigin) => {
    if (typeof node === 'string') return;
    const o = node.origin || [0, 0, 0];
    const b = { name: node.name, parent, origin: o, rest: o.map((v, i) => (v - parentOrigin[i]) * PX), rot: (node.rotation || [0, 0, 0]).map((v) => v * DEG), children: [] };
    bones.set(node.name, b); if (parent) parent.children.push(b);
    for (const c of node.children || []) walk(c, b, o);
  };
  for (const n of json.outliner || []) walk(n, null, [0, 0, 0]);
  const an = json.animations[0];
  const channels = {};
  for (const a of Object.values(an.animators || {})) {
    const ch = (c) => (a.keyframes || []).filter((k) => k.channel === c).sort((x, y) => x.time - y.time);
    channels[a.name] = { position: ch('position'), rotation: ch('rotation'), scale: ch('scale') };
  }
  return { id, json, bones, length: an.length, channels, elements: json.elements };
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
  V6.floor = F.SCENES[key].floor;
  const errs = []; const err = (rule, msg) => errs.push(`[${key}] ${rule}: ${msg}`);
  const topOf = (cell) => { const zs = V6.blocks.filter((b) => b.at[0] === cell[0] && b.at[1] === cell[1]).map((b) => (b.at[2] || 0) + 1); return zs.length ? Math.max(...zs) : null; };
  const mb = V6.machine.box;
  const onMachineFace = (p) => p[0] >= mb[0] - 0.1 && p[0] <= mb[2] + 0.1 && p[1] >= mb[1] - 0.1 && p[1] <= mb[3] + 0.1 && (Math.abs(p[0] - mb[0]) < 0.1 || Math.abs(p[0] - mb[2]) < 0.1 || Math.abs(p[1] - mb[1]) < 0.1 || Math.abs(p[1] - mb[3]) < 0.1);

  // solids for the sweep test: [x0, y0, x1, y1, top]
  const solids = [];
  for (const b of V6.blocks) solids.push({ box: [b.at[0], b.at[1], b.at[0] + 1, b.at[1] + 1], top: (b.at[2] || 0) + 1, what: `${b.icon}@${b.at}` });
  solids.push({ box: mb, top: V6.machine.height, what: 'machine' });
  for (const ln of V6.lines) for (const [x, y] of ln.belt) solids.push({ box: [x, y, x + 1, y + 1], top: C.BELT_TOP, what: `belt@${x},${y}` });
  for (const ln of V6.lines) for (const A of [ln.arm, ln.next]) if (A) solids.push({ box: [A.at[0] + 1 / 16, A.at[1] + 1 / 16, A.at[0] + 15 / 16, A.at[1] + 15 / 16], top: 4 / 16, what: `arm base@${A.at}`, arm: A });
  solids.push({ box: [-99, -99, 99, 0], top: 99, what: 'back wall' }, { box: [-99, -99, 0, 99], top: 99, what: 'left wall' });

  const rigs = [];
  for (const ln of V6.lines) {
    const start = [...ln.path[0], C.BELT_TOP], end = [...ln.path[ln.path.length - 1], C.BELT_TOP];
    // pick and drop targets in world coordinates, from the scene layout only
    const srcPt = ln.src.block ? [ln.src.block[0] + 0.5, ln.src.block[1] + 0.5, topOf(ln.src.block)] : null;
    const sinkPt = ln.sink.block ? [ln.sink.block[0] + 0.5, ln.sink.block[1] + 0.5, topOf(ln.sink.block)] : ln.sink.inlet ? ln.sink.inlet : null;
    if (ln.src.block && srcPt[2] == null) err('continuity', `source ${ln.src.block} is not a container block`);
    if (ln.sink.block && sinkPt[2] == null) err('continuity', `sink ${ln.sink.block} is not a container block`);
    if (ln.src.port && (!onMachineFace(ln.src.port) || dist2(ln.src.port, start) > POS_TOL)) err('continuity', `items of ${ln.icon} appear at ${f3(start)}, not at a machine port`);
    if (ln.sink.port && (!onMachineFace(ln.sink.port) || dist2(ln.sink.port, end) > POS_TOL)) err('continuity', `${ln.icon} belt ends at ${f3(end)}, not at a machine port`);
    if (ln.arm) rigs.push({ ln, rig: armRig(ln.arm, 'src'), pick: srcPt, drop: start, pickOn: ln.src.block, dropOn: ln.belt[0] });
    if (ln.next) rigs.push({ ln, rig: armRig(ln.next, 'next'), pick: end, drop: sinkPt, pickOn: ln.belt[ln.belt.length - 1], dropOn: ln.sink.block || 'machine' });
    if (!ln.arm && !ln.src.port) err('continuity', `${ln.icon} line has no source`);
    if (!ln.next && !ln.sink.port) err('continuity', `${ln.icon} line has no sink`);
    checkBelt(ln, err);
  }

  for (const R of rigs) checkArm(R, solids, err);
  simulateItems(V6, rigs, err);
  return errs;
}

function checkBelt(ln, err) {
  const tag = `${ln.icon} belt`;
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
  const tLastCarry = rig.frameT(iDrop - 1);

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
        if (q.d > 1e-6) { note(`tele-${ln.icon}-${q.d.toFixed(2)}`, `${ln.icon} appears mid-belt at d=${q.d.toFixed(2)} (t=${T}s)`); continue; }
        if (A) { if (!aRel) note(`spawn-${ln.icon}`, `${ln.icon} appears on the belt at t=${T}s while ${A.rig.name} is not releasing one (${P.a.carried ? 'still holds it' : 'claw empty'})`);
          else if (dist3(P.a.pos, start) > POS_TOL) note(`spawnpos-${ln.icon}`, `${ln.icon} released at ${f3(P.a.pos)} but lands at belt start ${f3(start)} (t=${T}s)`); }
      }
      if (aRel && !spawned.length) note(`lost-${ln.icon}`, `${A.rig.name} releases ${ln.icon} at t=${T}s and it is not on the belt`);
      for (const p of vanished) {
        const reach = p.d + step;
        if (B) {
          if (Math.abs(reach - ln.len) > 1e-6 && reach < ln.len) note(`vanish-${ln.icon}`, `${ln.icon} vanishes from the belt at d=${p.d.toFixed(2)} of ${ln.len.toFixed(2)} (t=${T}s)`);
          else if (!bGrab) note(`nograb-${ln.icon}`, `${ln.icon} leaves the belt end at t=${T}s but ${B.rig.name} does not take it (${Q.b.carried ? 'claw already full' : 'claw empty'})`);
          else if (dist3(Q.b.pos, end) > POS_TOL) note(`grabpos-${ln.icon}`, `${B.rig.name} grabs ${ln.icon} at ${f3(Q.b.pos)}, belt end is ${f3(end)} (t=${T}s)`);
        } else if (reach < ln.len - 1e-6) note(`vanish-${ln.icon}`, `${ln.icon} vanishes before the port at d=${p.d.toFixed(2)} (t=${T}s)`);
      }
      for (const q of Q.items) if (B && q.d >= ln.len - 1e-6 && Q.b.carried) note(`dup-${ln.icon}`, `${ln.icon} is both at the belt end and in ${B.rig.name}'s claw at t=${T}s`);
      if (bGrab && !vanished.length) note(`fromnowhere-${ln.icon}`, `${B.rig.name} closes on an ${ln.icon} at t=${T}s that is not at the belt end`);
      if (A && P.a.carried && Q.items.some((q) => q.d < 1e-6) && Q.a.carried) note(`dupA-${ln.icon}`, `${ln.icon} is both in ${A.rig.name}'s claw and on the belt at t=${T}s`);
      if (aGrab && A.pick && dist3(Q.a.pos, A.pick) > POS_TOL) note(`srcpos-${ln.icon}`, `${A.rig.name} grabs at ${f3(Q.a.pos)}, the source is at ${f3(A.pick)} (t=${T}s)`);
      if (bRel && B.drop && dist3(P.b.pos, B.drop) > POS_TOL) note(`sinkpos-${ln.icon}`, `${B.rig.name} releases ${ln.icon} at ${f3(P.b.pos)}, the sink is at ${f3(B.drop)} (t=${T}s)`);
      const sorted = Q.items.map((q) => q.d).sort((x, y) => x - y); for (let i = 1; i < sorted.length; i++) { const gap = sorted[i] - sorted[i - 1]; if (gap < 1e-6) note(`twice-${ln.icon}`, `${ln.icon} item drawn twice at the same spot (t=${T}s): two belt items per real one`); else if (gap < 0.5) note(`overlap-${ln.icon}`, `${ln.icon} items overlap on the belt at t=${T}s`); }
    }
  }
  for (const msg of issues.values()) err('continuity', msg);
}

const keys = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(F.SCENES);
let total = 0;
for (const k of keys) {
  const errs = validateScene(k); total += errs.length;
  console.log(errs.length ? errs.join('\n') : `[${k}] ok: arms, belts and item flow are physically valid`);
}
if (total) { console.error(`\n${total} violation(s): build stopped`); process.exit(1); }
