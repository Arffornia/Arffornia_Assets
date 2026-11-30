// Factory parts for the home hero, built with the Arffornia_Assets pixel kit (same Model + painter as the machines):
// a Create-style mechanical arm and conveyor segments (straight x/z, input end, output end, turntable corner).
// node parts.mjs <outdir>   -> <outdir>/<id>.bbmodel (+ png atlases embedded by the kit)
import fs from 'node:fs';
import path from 'node:path';
import { Model } from '../../da/kit.mjs';
import * as P from '../../pix/pix.mjs';
const { addRamp, hsh } = P;

addRamp('andesite', ['#24282a', '#3d4245', '#5b6164', '#7f8588', '#a7adaf'], { clusters: 0.05, grime: 0.4 });
addRamp('brass', ['#3d2508', '#7a4f14', '#b8822a', '#e0b04a', '#ffe08a'], { clusters: 0.03, streaks: 0.04 });
addRamp('rubber', ['#0c0b0c', '#161416', '#211e21', '#2d292d', '#3b363b'], { clusters: 0.04 });
addRamp('sig', ['#4f1c0b', '#a63d12', '#e0661c', '#f78c2f', '#ffbd5e'], { clusters: 0.03, chips: 0.12, grime: 0.5 });
addRamp('gun', ['#16130f', '#27221d', '#39332c', '#524a41', '#736a5c'], { clusters: 0.035, streaks: 0.05, chips: 0.1, grime: 0.5 });
addRamp('ingot', ['#4a4f55', '#7c858e', '#aeb7bf', '#d3dade', '#f4f7f8'], { clusters: 0.02 });
addRamp('amber', ['#5c1c04', '#b4460c', '#ff8a1e', '#ffc24e', '#fff2c4'], null, { glow: true });

const mk = (ramp, design, o = {}) => P.mat(ramp, design, { weather: 1, ...o });
const M = {
  andesite: mk('andesite', { side(d) { d.fill((x, y) => ['andesite', y === 0 ? 4 : y === d.h - 1 ? 1 : (hsh(x >> 1, y, 3) < 0.12 ? 1 : 2)]); for (let x = 3; x < d.w; x += 6) d.px(x, Math.max(0, d.h >> 1), 'brass', 3); }, top(d) { d.fill((x, y) => ['andesite', (x + y) % 6 === 0 ? 3 : 2]); d.rings(0, 0, d.w, d.h, [['andesite', 1]]); } }),
  brass: mk('brass', { all(d) { d.fill((x, y) => ['brass', y === 0 ? 4 : x % 4 === 0 ? 1 : (hsh(x, y, 7) < 0.2 ? 3 : 2)]); if (d.w > 4 && d.h > 3) { d.bolt(0, 0, 'brass'); d.bolt(d.w - 2, d.h - 2, 'brass'); } } }),
  rubber: mk('rubber', { all(d) { d.fill((x, y) => ['rubber', (x + y * 3) % 7 === 0 ? 3 : 2]); } }),
  slat: mk('rubber', { all(d) { d.fill((x, y) => ['rubber', y === 0 ? 4 : 3]); } }),
  roller: mk('gun', { all(d) { d.fill((x, y) => ['gun', x % 3 === 0 ? 1 : y === 0 ? 4 : 2]); } }),
  stone: mk('andesite', { side(d) { d.courses(0, 0, d.w, d.h, 'andesite', 4, 8); }, top(d) { d.courses(0, 0, d.w, d.h, 'andesite', 8, 8); d.fill((x, y) => (hsh(x, y, 4) < 0.05 ? ['andesite', 4] : null)); } }),
  paint: mk('sig', { side(d) { d.fill((x, y) => ['sig', y === 0 ? 4 : y === d.h - 1 ? 1 : 2]); for (let x = 1; x < d.w; x += 5) d.px(x, d.h - 2, 'gun', 1); if (d.w > 6) d.hexMark && d.w > 10 && d.h > 9 && d.hexMark(Math.floor(d.w / 2) - 4, Math.floor((d.h - 8) / 2)); }, top(d) { d.fill((x, y) => ['sig', (x * 3 + y) % 9 === 0 ? 4 : 3]); d.rings(0, 0, d.w, d.h, [['sig', 1]]); } }),
  gun: mk('gun', { all(d) { d.fill((x, y) => ['gun', y === 0 ? 4 : x % 5 === 0 ? 1 : 2]); } }),
  hazard: mk('gun', { all(d) { d.fill((x, y) => (((x + y) >> 1) % 2 ? ['brass', 3] : ['gun', 1])); } }),
  lamp: mk('amber', { all(d) { d.fill((x, y) => ['amber', x === 0 || y === 0 ? 4 : 3]); } }, { clean: true }),
  ingot: mk('ingot', { all(d) { d.fill((x, y) => ['ingot', y === 0 ? 4 : (x + y) % 5 === 0 ? 1 : 2]); } }),
};

// ------------------------------------------------------------- conveyors (1 block, belt top at 4 px)
// axis 'x' runs west->east, 'z' runs north->south; items move toward + along the axis.
const SLAT = 4, PERIOD = 0.4; // one slat pitch per 0.4 s = 0.625 block/s, divides the 8 s loop
function conveyor(kind) {
  const b = new Model(`conv_${kind}`, { kind: 'part', texelsPerBlock: 16, footprint: [1, 1], height: 1 });
  const axis = kind.includes('z') ? 'z' : 'x'; const sg = kind.endsWith('n') ? -1 : 1; // 'n' kinds flow toward -axis
  // map local (u along the flow, v across, y) to model xyz
  const X = (u, y, v) => (axis === 'x' ? [sg * u, y, v] : [v, y, sg * u]);
  const box = (n, [u0, y0, v0], [u1, y1, v1], m, o) => b.box(n, X(u0, y0, v0), X(u1, y1, v1), m, o);
  if (kind === 'corner') {
    b.box('frame', [-8, 0, -8], [8, 2.5, 8], M.andesite);
    for (const [x, z] of [[-8, -8], [5, -8], [-8, 5], [5, 5]]) b.box(`post_${x}_${z}`, [x, 2.5, z], [x + 3, 4, z + 3], M.brass);
    b.group('disc', [0, 2.5, 0], () => { b.prism('disc', [0, 3.2, 0], 6.5, 1.4, 'y', M.rubber, 12); b.box('disc_hub', [-1.5, 3.9, -1.5], [1.5, 4.3, 1.5], M.brass); for (let k = 0; k < 3; k++) b.box(`disc_rib${k}`, [-6, 3.9, -0.5], [6, 4.1, 0.5], M.slat, { origin: [0, 3.9, 0], rotation: [0, k * 60 - 45, 0] }); });
    b.anim('working', PERIOD, { disc: { rotation: [[0, [0, 0, 0]], [PERIOD, [0, 60, 0]]] } }); // turns items from +z to +x; 60 deg = rib symmetry, so the 0.4 s loop has no jump
    return b;
  }
  const u0 = kind.startsWith('in') ? -6 : -8, u1 = kind.startsWith('out') ? 6 : 8;
  box('rail_a', [-8, 0, -8], [8, 4.5, -6], M.andesite); box('rail_b', [-8, 0, 6], [8, 4.5, 8], M.andesite);
  box('bed', [-8, 0, -6], [8, 2.5, 6], M.gun);
  box('belt', [u0, 2.5, -6], [u1, 3.4, 6], M.rubber);
  box('trim_a', [-8, 4.5, -8], [8, 5, -7], M.brass); box('trim_b', [-8, 4.5, 7], [8, 5, 8], M.brass);
  b.group('slats', [0, 3.4, 0], () => { for (let k = 0; k < 4; k++) { const s = u0 + k * SLAT; if (s + 1.5 > u1 + 0.01) continue; box(`slat${k}`, [s, 3.4, -5.5], [s + 1.5, 3.8, 5.5], M.slat); } });
  if (kind.startsWith('in')) { b.prism('roller_in', X(-6, 2.5, 0), 2, 12, axis === 'x' ? 'z' : 'x', M.roller, 8); box('cap_in', [-8, 0, -6], [-7, 5.5, 6], M.paint); box('lamp_in', [-8.2, 3, -1], [-7.8, 4.5, 1], M.lamp); }
  if (kind.startsWith('out')) { b.prism('roller_out', X(6, 2.5, 0), 2, 12, axis === 'x' ? 'z' : 'x', M.roller, 8); box('lip', [7, 2.5, -6], [8, 3.6, 6], M.brass); box('stop_a', [7, 3.6, -6.5], [8, 6.5, -5], M.hazard); box('stop_b', [7, 3.6, 5], [8, 6.5, 6.5], M.hazard); }
  const d = axis === 'x' ? [sg * SLAT, 0, 0] : [0, 0, sg * SLAT];
  b.anim('working', PERIOD, { slats: { position: [[0, [0, 0, 0]], [PERIOD, d]] } });
  return b;
}

// ------------------------------------------------------------- mechanical arm (1 block)
// pick/drop: target points in px relative to the base centre (x, y up, z). The arm stands on a full-block
// andesite base and turns on a brass turret; a two-link boom reaches the point by inverse kinematics, the claw stays
// vertical and carries `item` (the Minecraft item model from blocks.mjs, lying flat between the jaws and kept
// square to the world, as on the belt) from PICK to DROP. The claw rests on each target for DWELL either side of the grab and the release, rises
// before it swings and lands vertically. Timings sit on the 15 fps grid so hand-offs land on rendered frames;
// scene/validate.mjs checks all of this against the scene layout.
export const ARM = { T: 2, PICK: 0.4, DROP: 1.4, DWELL: 0.1 };
// Heights in px: the arm base is a full block BASE_H tall; an item rests on the belt slats (3.8), a chest lid (14) or a
// barrel top (16) and hangs ITEM_HANG below the point the claw reaches (factory.js BELT_SURFACE, ITEM_HANG).
const BASE_H = 4, ITEM_HANG = 1.2, JAW = 5.5;
const BELT = 3.8 + ITEM_HANG, CHEST = 14 + ITEM_HANG, BARREL = 16 + ITEM_HANG;
function arm(id, pick, drop, item, { reach = 1, lift = 4 } = {}) {
  if (!ITEM_MODELS[item]) throw new Error(`${id}: no item model ${item} in ${BLOCKS_DIR}`);
  const b = new Model(id, { kind: 'part', texelsPerBlock: 16, footprint: [1, 1], height: 2 });
  const SH = 9, L1 = 13 * reach, L2 = 12 * reach; // shoulder height, link lengths (px)
  b.box('base', [-8, 0, -8], [8, BASE_H, 8], M.stone);
  b.box('base_ring', [-5.5, BASE_H, -5.5], [5.5, BASE_H + 1, 5.5], M.hazard);
  b.group('turret', [0, BASE_H + 1, 0], () => {
    b.prism('turret', [0, BASE_H + 2.5, 0], 4.5, 3, 'y', M.brass, 8);
    b.box('turret_cheek_a', [-2.5, 7, -3.5], [2.5, 11, -2], M.paint); b.box('turret_cheek_b', [-2.5, 7, 2], [2.5, 11, 3.5], M.paint);
    b.group('boom', [0, SH, 0], () => {
      b.box('boom', [-1.5, SH - 1.5, -1.6], [L1 + 1, SH + 1.5, 1.6], M.paint);
      b.box('boom_rib', [1, SH + 1.5, -0.6], [L1 - 1, SH + 2, 0.6], M.brass);
      b.prism('shoulder', [0, SH, 0], 2.2, 5, 'z', M.brass, 8);
      b.group('fore', [L1, SH, 0], () => {
        b.box('fore', [L1 - 1.2, SH - 1.2, -1.2], [L1 + L2, SH + 1.2, 1.2], M.andesite);
        b.prism('elbow', [L1, SH, 0], 1.8, 4, 'z', M.brass, 8);
        b.group('wrist', [L1 + L2, SH, 0], () => {
          b.box('wrist', [L1 + L2 - 1.5, SH - 3, -1.5], [L1 + L2 + 1.5, SH + 1, 1.5], M.gun);
          // the jaws close on the item's edges: it hangs ITEM_HANG px below the target point the IK reaches
          b.box('claw_bar', [L1 + L2 - 1.5, SH - 3.8, -JAW], [L1 + L2 + 1.5, SH - 3, JAW], M.brass);
          b.box('claw_a', [L1 + L2 - 1.5, SH - 7, -JAW], [L1 + L2 + 1.5, SH - 3.8, -JAW + 0.8], M.brass);
          b.box('claw_b', [L1 + L2 - 1.5, SH - 7, JAW - 0.8], [L1 + L2 + 1.5, SH - 3.8, JAW], M.brass);
          b.group('item', [L1 + L2, SH - 6, 0], () => b.box('item', [L1 + L2 - 1, SH - 6 - ITEM_HANG, -1], [L1 + L2 + 1, SH - 6 - ITEM_HANG + 1, 1], M.ingot));
        });
      });
    });
  });
  const { T, PICK, DROP, DWELL } = ARM; const N = 60; const SWING = T / 2 - 2 * DWELL;
  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const pose = (p) => { // p: target {x,y,z} -> boom pitch, fore pitch, wrist pitch; throws when IK has no solution
    const r = Math.hypot(p.x, p.z); const dy = p.y + 6 - SH; const D = Math.hypot(r, dy);
    if (D > L1 + L2 - 0.2 || D < Math.max(4, Math.abs(L1 - L2) + 0.2)) throw new Error(`${id}: no IK solution for ${JSON.stringify(p)} (D=${D.toFixed(1)}, links ${L1}+${L2})`);
    const a1 = Math.atan2(dy, r) + Math.acos((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D));
    const a2 = -Math.PI + Math.acos((L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2));
    const deg = (v) => v * 180 / Math.PI; return { b: deg(a1), f: deg(a2), w: -deg(a1 + a2) };
  };
  const yawA = Math.atan2(-pick.z, pick.x), yawB = Math.atan2(-drop.z, drop.x);
  let dyaw = yawB - yawA; while (dyaw > Math.PI + 1e-9) dyaw -= 2 * Math.PI; while (dyaw < -Math.PI - 1e-9) dyaw += 2 * Math.PI;
  if (Math.abs(Math.abs(dyaw) - Math.PI) < 1e-6) { // 180 deg tie: swing through the side facing the camera (+x +z) so the carry stays in view
    const toCam = (d) => { const m = yawA + d / 2; return Math.cos(m) - Math.sin(m); }; dyaw = toCam(Math.PI) >= toCam(-Math.PI) ? Math.PI : -Math.PI; }
  const rA = Math.hypot(pick.x, pick.z), rB = Math.hypot(drop.x, drop.z), top = Math.max(pick.y, drop.y) + lift;
  // u in [0,1] from pick to drop: horizontal motion eased at both ends, height leads it up and trails it down
  const at = (u) => { const k = ease(u); const yaw = yawA + dyaw * k, r = rA + (rB - rA) * k;
    const y = u < 0.5 ? pick.y + (top - pick.y) * ease(u / 0.4) : top + (drop.y - top) * ease((u - 0.6) / 0.4);
    return { yaw, x: Math.cos(yaw) * r, y, z: -Math.sin(yaw) * r }; };
  const progress = (t) => { // 0 at pick, 1 at drop, the return retraces the carry
    const g0 = PICK + DWELL, g1 = DROP - DWELL, b0 = DROP + DWELL, b1 = PICK - DWELL + T; const tt = t < PICK - DWELL ? t + T : t;
    if (tt <= g0) return 0; if (tt <= g1) return (tt - g0) / (g1 - g0); if (tt <= b0) return 1; return 1 - (tt - b0) / (b1 - b0); };
  if (Math.abs(DROP - PICK - DWELL * 2 - SWING) > 1e-9) throw new Error('arm timing: carry and return swings must match');
  const turret = [], boom = [], fore = [], wrist = [], keep = [];
  for (let i = 0; i <= N; i++) {
    const t = (i / N) * T; const p = at(progress(t)); const q = pose(p);
    turret.push([t, [0, p.yaw * 180 / Math.PI, 0]]); boom.push([t, [0, 0, q.b]]); fore.push([t, [0, 0, q.f]]); wrist.push([t, [0, 0, q.w]]);
    keep.push([t, [0, -p.yaw * 180 / Math.PI, 0]]); // the item turns against the turret: it stays square to the world, as it lies on the belt
  }
  // step keys just before the frame times so the rendered frame at PICK already holds the item and the one at DROP does not
  const itemS = [[0, [0.01, 0.01, 0.01], 'step'], [PICK - 0.01, [1, 1, 1], 'step'], [DROP - 0.01, [0.01, 0.01, 0.01], 'step'], [T, [0.01, 0.01, 0.01], 'step']];
  b.anim('working', T, { turret: { rotation: turret }, boom: { rotation: boom }, fore: { rotation: fore }, wrist: { rotation: wrist }, item: { scale: itemS, rotation: keep } });
  b.item = item;
  return b;
}

// Swaps the placeholder 'item' cube for the item model's cuboids, with its texture appended to the atlas.
function withItem(bbmodel, item) {
  const src = ITEM_MODELS[item]; const ph = bbmodel.elements.find((e) => e.name === 'item');
  const [ox, oy, oz] = [(ph.from[0] + ph.to[0]) / 2, ph.from[1], (ph.from[2] + ph.to[2]) / 2];
  const ti = bbmodel.textures.length; const kx = bbmodel.resolution.width / src.resolution.width, ky = bbmodel.resolution.height / src.resolution.height;
  bbmodel.textures.push({ ...src.textures[0], id: String(ti), uv_width: bbmodel.resolution.width, uv_height: bbmodel.resolution.height });
  const els = src.elements.map((e, i) => ({ ...e, name: `item_${i}`, uuid: `${ph.uuid.slice(0, 24)}${String(i).padStart(12, '0')}`, origin: [ox, oy, oz],
    from: [e.from[0] + ox, e.from[1] + oy, e.from[2] + oz], to: [e.to[0] + ox, e.to[1] + oy, e.to[2] + oz],
    faces: Object.fromEntries(Object.entries(e.faces).map(([d, f]) => [d, { uv: [f.uv[0] * kx, f.uv[1] * ky, f.uv[2] * kx, f.uv[3] * ky], texture: ti }])) }));
  bbmodel.elements = bbmodel.elements.filter((e) => e !== ph).concat(els);
  const swap = (nodes) => nodes.map((n) => (typeof n === 'string' ? n : n.name === 'item' ? { ...n, children: els.map((e) => e.uuid) } : { ...n, children: swap(n.children || []) }));
  bbmodel.outliner = swap(bbmodel.outliner);
  return bbmodel;
}

const out = process.argv[2];
const BLOCKS_DIR = path.join(path.dirname(path.resolve(out || '.')), 'blocks');
if (!out) { console.error('usage: parts.mjs <outdir>'); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
const ITEM_MODELS = Object.fromEntries(fs.readdirSync(BLOCKS_DIR).filter((f) => f.startsWith('item_')).map((f) => [f.slice(5, -8), JSON.parse(fs.readFileSync(path.join(BLOCKS_DIR, f), 'utf8'))]));
const parts = [
  ...['x', 'z', 'in_x', 'out_x', 'in_z', 'out_z', 'xn', 'in_xn', 'out_xn', 'zn', 'in_zn', 'out_zn', 'corner'].map(conveyor),
  // pick/drop relative to the arm base in px (x east, y up, z south): the item's resting surface + ITEM_HANG
  arm('arm_in', { x: 16, y: CHEST, z: 0 }, { x: -16, y: BELT, z: 0 }, 'raw_iron'),
  arm('arm_in_cu', { x: 16, y: CHEST, z: 0 }, { x: -16, y: BELT, z: 0 }, 'raw_copper'),
  arm('arm_loader_kiln', { x: 16, y: BELT, z: 0 }, { x: -32, y: 50, z: 0 }, 'raw_iron', { reach: 2.35, lift: 3 }),
  arm('arm_coal_x', { x: 16, y: BARREL, z: 0 }, { x: -16, y: BELT, z: 0 }, 'coal'),
  arm('arm_out', { x: -16, y: BELT, z: 0 }, { x: 16, y: CHEST, z: 0 }, 'copper_ingot'),
  arm('arm_out_n', { x: -16, y: BELT, z: 0 }, { x: 0, y: CHEST, z: -16 }, 'iron_ingot'),
  arm('arm_loader_bh', { x: 16, y: BELT, z: 0 }, { x: -32, y: 44, z: 32 }, 'raw_copper', { reach: 2.7, lift: 8 }),
  arm('arm_coal_en', { x: 16, y: BARREL, z: 0 }, { x: 0, y: BELT, z: -16 }, 'coal'),
];
for (const b of parts) {
  const { bbmodel } = b.build();
  fs.writeFileSync(path.join(out, `${b.id}.bbmodel`), JSON.stringify(b.item ? withItem(bbmodel, b.item) : bbmodel));
}
console.log(parts.map((b) => b.id).join(' '));
