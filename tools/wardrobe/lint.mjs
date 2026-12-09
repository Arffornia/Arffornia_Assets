#!/usr/bin/env node
// Lint for cosmetics and pets (arffornia.kind "cosmetic" or "pet"). What a worn or following model must prove
// headless, before anyone looks at it: GeckoLib-safe bones and pivots, 16 px/block texels, the house palette,
// closed loops, fit on the player rig in every pose, the slot envelope, budgets, dangles, gait, ability caps.
// Reasons and sources: docs/COSMETICS-PIPELINE.md section 3. Thresholds: tools/wardrobe/rules.json.
//
//   node tools/wardrobe/lint.mjs [filter]     every concepts/wardrobe/<id>/<id>.bbmodel
//
// tools/lint/lint.mjs routes wearables here too, so `npm run lint` and CI gate them with the machines.
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { PX, skeleton, poseAt, obbs, aabb, sat, corners } from '../lint/geom.mjs';
import { checkKinematics } from '../lint/mechanics.mjs';
import { toGeckoLib } from '../pix/geckolib.mjs';
import { parts as rigParts, posed, ANCHORS, VARIANTS, POSE_NAMES, EXTREME } from './rig.mjs';
import { HOUSE, GLOW_RAMPS, hexRgb } from './palette.mjs';
import { decodePng } from './png.mjs';
import { textureStats } from './texstats.mjs';
import { checkDangle } from './dangle.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
export const RULES = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/wardrobe/rules.json'), 'utf8'));
const deg = THREE.MathUtils.degToRad;
const px = (blocks) => +(blocks / PX).toFixed(2);
const SLOTS = ['head', 'back', 'aura'];
const ROOT_PIVOT = { head: [0, 24, 0], back: [0, 24, 0], aura: [0, 0, 0], pet: [0, 0, 0] };

export const isWearable = (json) => ['cosmetic', 'pet'].includes((json.arffornia || {}).kind);

// world matrix of a rig part in a pose: T(pivot) * R(rot, ZYX) * T(-restPivot), in blocks
function partMatrix(p) {
  const m = new THREE.Matrix4().makeTranslation(p.pivot[0] * PX, p.pivot[1] * PX, p.pivot[2] * PX);
  m.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(deg(p.rot[0]), deg(p.rot[1]), deg(p.rot[2]), 'ZYX')));
  m.multiply(new THREE.Matrix4().makeTranslation(-p.rest[0] * PX, -p.rest[1] * PX, -p.rest[2] * PX));
  return m;
}
function boxObb(from, to, m, name, inflate = 0) {
  const c = new THREE.Vector3(...from.map((v, i) => ((v + to[i]) / 2) * PX)).applyMatrix4(m);
  const cols = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]; m.extractBasis(...cols);
  const e = [0, 1, 2].map((k) => ((Math.abs(to[k] - from[k]) / 2 + inflate) * PX) * cols[k].length());
  return { name, c, u: cols.map((v) => v.clone().normalize()), e };
}
const inside = (B, A, tol = 1e-6) => corners(A).every((p) => { const d = p.clone().sub(B.c); return [0, 1, 2].every((k) => Math.abs(d.dot(B.u[k])) <= B.e[k] + tol); });

// ray (origin o, direction d) against an OBB: true when it hits in front of the origin
function rayHits(o, d, B) {
  let t0 = 0, t1 = Infinity; const p = B.c.clone().sub(o);
  for (let k = 0; k < 3; k++) {
    const e = B.u[k].dot(p), f = B.u[k].dot(d);
    if (Math.abs(f) > 1e-9) { let a = (e + B.e[k]) / f, b = (e - B.e[k]) / f; if (a > b) [a, b] = [b, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, b); if (t0 > t1) return false; }
    else if (Math.abs(e) > B.e[k]) return false;
  }
  return t1 > 1e-6;
}

const restPose = (sk) => { for (const g of sk.bones.values()) { const r = g.userData.rest; g.position.copy(r.p); g.rotation.copy(r.r); g.scale.copy(r.s); } };
function placeRoot(sk, m) { sk.root.matrixAutoUpdate = false; sk.root.matrix.copy(m); sk.root.updateMatrixWorld(true); }
function setDangle(sk, d, value) { const g = sk.bones.get(d.bone); if (!g) return; g.rotation[d.axis || 'x'] = g.userData.rest.r[d.axis || 'x'] + deg(value); }

// every configuration of the item's own motion: rest, samples of each animation, dangles at their stops
function configurations(sk, anims, meta, n) {
  const out = [{ label: 'rest', set: () => { restPose(sk); } }];
  for (const an of anims) for (let i = 0; i < n; i++) {
    const t = ((an.length || 1) * i) / n;
    out.push({ label: `${an.name} ${t.toFixed(2)} s`, set: () => { restPose(sk); poseAt(sk, t, an.name); } });
  }
  for (const d of meta.dangles || []) for (const v of [d.min ?? 0, d.max ?? 0]) out.push({ label: `${d.bone} at ${v}°`, set: () => { restPose(sk); setDangle(sk, d, v); } });
  return out;
}

export function lintWearable(json, rules = RULES, { id = json.name, glowPng } = {}) {
  const meta = json.arffornia || {};
  const findings = [];
  const add = (check, level, msg, parts = [], extra = {}) => findings.push({ check, level, msg, parts, ...extra });
  const kind = meta.kind, slot = kind === 'pet' ? 'pet' : meta.slot;
  const anims = json.animations || [];
  const sk = skeleton(json);

  // ---------------------------------------------------------------- meta
  if (kind === 'cosmetic' && !SLOTS.includes(slot)) add('meta', 'error', `arffornia.slot must be one of ${SLOTS.join(', ')} (got ${slot}).`);
  if (!meta.title) add('meta', 'warn', 'arffornia.title is missing: the gallery and the catalogue show the id.');
  if (kind === 'pet' && !anims.some((a) => a.name === 'idle')) add('meta', 'error', 'a pet needs an `idle` animation (the follower plays it when the owner stands still).');
  for (const a of anims) if (/^(idle|walk|fly|hover)$/.test(a.name) && a.loop !== 'loop') add('loop', 'error', `${a.name} must loop (loop mode "loop", not ${a.loop}).`);

  // ---------------------------------------------------------------- bones (GeckoLib keys bones by name; one root per slot)
  const top = json.outliner || [];
  const groups = top.filter((n) => typeof n === 'object');
  const want = `${slot}_root`;
  if (top.some((n) => typeof n === 'string')) add('bones', 'error', 'cubes outside any group: GeckoLib animates groups only, and the exporter would invent a `body` bone. Put every cube under the root group.');
  if (groups.length !== 1 || groups[0].name !== want) add('bones', 'error', `one root group named \`${want}\` is required (found ${groups.map((g) => g.name).join(', ') || 'none'}): the render layer attaches it to the player.`);
  else {
    const o = groups[0].origin || [0, 0, 0], w = ROOT_PIVOT[slot] || [0, 0, 0];
    if (o.some((v, i) => Math.abs(v - w[i]) > 1e-6)) add('bones', 'error', `\`${want}\` pivot is [${o}] but must be [${w}] (${slot === 'pet' ? 'the ground point under the pet' : `the ${ANCHORS[slot] || 'player'} pivot`}), or the item shifts when the part turns.`, [want]);
  }
  const names = new Map(); let maxDepth = 0;
  const walk = (n, d) => { if (typeof n !== 'object') return; names.set(n.name, (names.get(n.name) || 0) + 1); maxDepth = Math.max(maxDepth, d); for (const c of n.children || []) walk(c, d + 1); };
  for (const n of top) walk(n, 1);
  const dup = [...names].filter(([, c]) => c > 1).map(([n]) => n);
  if (dup.length) add('bones', 'error', `duplicate bone names ${dup.join(', ')}: GeckoLib keys bones by name, one of them would never move.`, dup);
  const re = new RegExp(rules.bonePattern);
  const badNames = [...names.keys()].filter((n) => !re.test(n));
  if (badNames.length) add('bones', 'error', `bone names must be snake_case ASCII (${badNames.slice(0, 5).join(', ')}): they become Java strings and animation keys.`, badNames);
  if (maxDepth > rules.maxBoneDepth) add('bones', 'error', `bone tree ${maxDepth} deep (max ${rules.maxBoneDepth}): flatten it, every level costs a matrix per frame per player.`);

  // ---------------------------------------------------------------- GeckoLib export must succeed
  try { toGeckoLib(json, id.split('/').pop()); } catch (e) { add('export', 'error', `the GeckoLib export fails: ${e.message}.`); }

  // ---------------------------------------------------------------- geometry: mixels
  const tiny = sk.elements.filter((x) => [0, 1, 2].some((k) => Math.abs(x.el.to[k] - x.el.from[k]) < rules.minElementPx - 0.02)).map((x) => x.name);
  if (tiny.length) add('mixel', 'error', `${tiny.length} element(s) thinner than ${rules.minElementPx} px (${tiny.slice(0, 5).join(', ')}): a half-pixel part next to a 1 px texel is a mixel. Make it 1 px or drop it.`, tiny);
  const puffed = sk.elements.filter((x) => Math.abs(x.el.inflate || 0) > 0.5).map((x) => x.name);
  if (puffed.length) add('mixel', 'warn', `inflate above 0.5 px on ${puffed.join(', ')}: inflated cubes stretch their texels.`, puffed);

  // ---------------------------------------------------------------- texels (16 px/block, the skin's density) and UV bounds
  const res = json.resolution || { width: 16, height: 16 };
  const target = rules.texelsPerBlock; const dens = []; let off = 0; const worst = new Map(); const outUv = [];
  const DIMS = { north: [0, 1], south: [0, 1], east: [2, 1], west: [2, 1], up: [0, 2], down: [0, 2] };
  for (const x of sk.elements) {
    const el = x.el, sz = [0, 1, 2].map((k) => Math.abs(el.to[k] - el.from[k]));
    for (const [fn, f] of Object.entries(el.faces || {})) {
      if (!f || f.texture === null || f.texture === undefined || !f.uv) continue;
      if (Math.min(f.uv[0], f.uv[2]) < 0 || Math.min(f.uv[1], f.uv[3]) < 0 || Math.max(f.uv[0], f.uv[2]) > res.width || Math.max(f.uv[1], f.uv[3]) > res.height) outUv.push(`${el.name}.${fn}`);
      const [w, h] = DIMS[fn].map((k) => sz[k]);
      if (w < rules.texelMinFacePx || h < rules.texelMinFacePx) continue;
      for (const d of [Math.abs(f.uv[2] - f.uv[0]) / (w / 16), Math.abs(f.uv[3] - f.uv[1]) / (h / 16)]) {
        dens.push(d); const r = d / target;
        if (Math.abs(r - 1) > rules.texelErr) { off++; if (!worst.has(el.name) || Math.abs(Math.log(r)) > Math.abs(Math.log(worst.get(el.name)))) worst.set(el.name, r); }
      }
    }
  }
  dens.sort((a, b) => a - b); const med = dens.length ? dens[dens.length >> 1] : 0;
  if (off) add('texel', 'error', `${off} of ${dens.length} face axes are off ${target} px/block by more than ${rules.texelErr * 100}% (worst: ${[...worst].slice(0, 4).map(([n, r]) => `${n} ${(r * target).toFixed(1)}`).join(', ')}). Next to a 16 px skin, other densities read as pasted on.`, [...worst.keys()]);
  if (outUv.length) add('texture', 'error', `UVs outside the texture on ${outUv.slice(0, 5).join(', ')}.`);
  const pow2 = (v) => v > 0 && (v & (v - 1)) === 0;
  if (!pow2(res.width) || !pow2(res.height)) add('texture', 'error', `texture ${res.width}x${res.height} is not a power of two: mipmaps blur it in game.`);

  // ---------------------------------------------------------------- palette and glow, on the texels the faces use
  const tex = (json.textures || [])[0];
  if (tex && tex.source) {
    const img = decodePng(tex.source), glow = glowPng ? decodePng(glowPng) : null;
    const pal = []; for (const [ramp, shades] of Object.entries(HOUSE)) shades.forEach((h) => pal.push({ ramp, c: hexRgb(h) }));
    const used = new Set(); let total = 0, offPal = 0, glowing = 0; const offCols = new Map(); const rampCount = new Map();
    for (const x of sk.elements) for (const f of Object.values(x.el.faces || {})) {
      if (!f || f.texture === null || f.texture === undefined || !f.uv) continue;
      const u0 = Math.max(0, Math.floor(Math.min(f.uv[0], f.uv[2]))), u1 = Math.min(img.w, Math.ceil(Math.max(f.uv[0], f.uv[2])));
      const v0 = Math.max(0, Math.floor(Math.min(f.uv[1], f.uv[3]))), v1 = Math.min(img.h, Math.ceil(Math.max(f.uv[1], f.uv[3])));
      for (let v = v0; v < v1; v++) for (let u = u0; u < u1; u++) {
        const key = v * img.w + u; if (used.has(key)) continue; used.add(key);
        const o = key * 4; if (img.rgba[o + 3] === 0) continue; total++;
        let best = Infinity, ramp = null;
        for (const p of pal) { const dd = Math.hypot(img.rgba[o] - p.c[0], img.rgba[o + 1] - p.c[1], img.rgba[o + 2] - p.c[2]); if (dd < best) { best = dd; ramp = p.ramp; } }
        if (best > rules.paletteDist) { offPal++; const hx = `#${[0, 1, 2].map((k) => img.rgba[o + k].toString(16).padStart(2, '0')).join('')}`; offCols.set(hx, (offCols.get(hx) || 0) + 1); }
        else rampCount.set(ramp, (rampCount.get(ramp) || 0) + 1);
        if (glow && glow.rgba[o + 3] > 0 && (glow.rgba[o] | glow.rgba[o + 1] | glow.rgba[o + 2])) glowing++;
      }
    }
    if (total && offPal / total > rules.paletteOffMax) add('palette', 'error', `${(100 * offPal / total).toFixed(1)}% of the texels are off the house palette (max ${rules.paletteOffMax * 100}%): ${[...offCols].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([h, c]) => `${h} x${c}`).join(', ')}. Use the ramps in tools/wardrobe/palette.mjs.`);
    const ramps = [...rampCount].filter(([r, c]) => !GLOW_RAMPS.includes(r) && c / total >= 0.01).map(([r]) => r);
    if (ramps.length > rules.maxRamps) add('palette', 'warn', `${ramps.length} material ramps (${ramps.join(', ')}); at most ${rules.maxRamps} keep a small item readable.`);
    if (glow && total && glowing / total > rules.glowShareMax) add('palette', 'error', `${(100 * glowing / total).toFixed(0)}% of the texels glow (max ${rules.glowShareMax * 100}%): at night the item becomes a lamp.`);
  } else add('texture', 'error', 'no embedded texture.');

  // ---------------------------------------------------------------- detail: the benchmark's quality bar (docs/COSMETICS-BENCHMARK.md)
  const Q = (rules.quality || {})[slot];
  let detail = null;
  if (Q && tex && tex.source) {
    const img = decodePng(tex.source);
    const faces = [];
    for (const x of sk.elements) for (const f of Object.values(x.el.faces || {})) {
      if (!f || f.texture === null || f.texture === undefined || !f.uv) continue;
      const [a, b2] = [f.uv[0], f.uv[2]].sort((p, q) => p - q), [c, e] = [f.uv[1], f.uv[3]].sort((p, q) => p - q);
      faces.push({ x0: Math.floor(a), y0: Math.floor(c), x1: Math.ceil(b2), y1: Math.ceil(e) });
    }
    detail = textureStats(img, faces, { glow: glowPng ? decodePng(glowPng) : null });
    const low = [];
    if (detail.colours < Q.minColours) low.push(`${detail.colours} distinct colours (at least ${Q.minColours})`);
    if (detail.stepsMedian < Q.minSteps) low.push(`${detail.stepsMedian} tones per material ramp (at least ${Q.minSteps})`);
    if (detail.variation < Q.minVariation) low.push(`neighbour variation ${detail.variation} (at least ${Q.minVariation})`);
    if (detail.flatShare > Q.maxFlatShare) low.push(`${Math.round(100 * detail.flatShare)}% of the faces of 2x2 texels or more are one flat colour (at most ${Math.round(100 * Q.maxFlatShare)}%)`);
    if (low.length) add('detail', 'error', `below the benchmark's ${slot} bar: ${low.join('; ')}. Shade every face with a ramp (gradient, bevel, clusters), then add designed details; tools/wardrobe/paint.mjs does both.`);
    if (detail.stepsMin < Q.minStepsEach) add('detail', 'warn', `one material uses only ${detail.stepsMin} tones (each main ramp should show ${Q.minStepsEach} or more).`);
  }
  if (kind === 'pet' && Q && Q.minAnimations) {
    const gaitAnim = (meta.gait || {}).anim || ((meta.gait || {}).flies ? 'fly' : 'walk');
    const moves = anims.filter((a) => a.name !== 'idle' && a.name !== gaitAnim);
    const need = (meta.gait || {}).flies ? Q.minAnimations - 1 : Q.minAnimations;
    if (anims.length < need || !moves.length) add('detail', 'error', `a pet needs idle, its gait and at least one personality animation (a look, a trick, a reaction): ${anims.map((a) => a.name).join(', ') || 'none'}. Good pet mods ship 2 to 7.`);
  }

  // ---------------------------------------------------------------- joints, loops, jumps (the machine kinematics, unchanged)
  checkKinematics({ sk, json, meta, rules, add, anims });
  for (const f of findings) if (f.check === 'kinematics' && /^animated bone\(s\) with no joint/.test(f.msg)) { f.level = 'error'; f.msg += ' Every moving bone of a wearable declares its joint.'; }
  for (const f of findings) if (f.check === 'kinematics' && /loop does not close|jumps/.test(f.msg)) f.check = 'loop';

  // whole turns for spinners, centre of mass on the spin axis
  restPose(sk); sk.root.updateMatrixWorld(true);
  const O = obbs(sk);
  const under = (g) => sk.elements.map((x, i) => i).filter((i) => { let n = sk.elements[i].obj.parent; while (n) { if (n === g) return true; n = n.parent; } return false; });
  for (const [b, j] of Object.entries(meta.joints || {})) {
    if (!j.spin || !sk.bones.has(b)) continue;
    const g = sk.bones.get(b), idx = under(g); if (!idx.length) continue;
    const axis = new THREE.Vector3(...['x', 'y', 'z'].map((a) => (a === j.axis ? 1 : 0))).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion())).normalize();
    const piv = g.getWorldPosition(new THREE.Vector3());
    let vol = 0; const com = new THREE.Vector3();
    for (const i of idx) { const v = O[i].e[0] * O[i].e[1] * O[i].e[2]; vol += v; com.addScaledVector(O[i].c, v); }
    com.multiplyScalar(1 / vol);
    const r = com.clone().sub(piv); r.addScaledVector(axis, -r.dot(axis));
    if (r.length() > rules.spinAxisTolPx * PX) add('pivot', 'error', `spinner ${b}: its centre of mass is ${px(r.length())} px off the ${j.axis} axis through its pivot (max ${rules.spinAxisTolPx}); it wobbles as it turns. Centre the pivot.`, [b]);
    for (const an of anims) {
      const a = Object.values(an.animators || {}).find((q) => q.name === b); if (!a) continue;
      const k = a.keyframes.filter((q) => q.channel === 'rotation').sort((p, q) => p.time - q.time); if (k.length < 2) continue;
      const ax = { x: 'x', y: 'y', z: 'z' }[j.axis];
      const turn = Number(k[k.length - 1].data_points[0][ax]) - Number(k[0].data_points[0][ax]);
      if (Math.abs(turn / 360 - Math.round(turn / 360)) * 360 > rules.jointTolDeg || Math.round(turn / 360) === 0) add('loop', 'error', `${an.name}: spinner ${b} turns ${turn.toFixed(1)}° per loop; a spinner makes a whole number of turns.`, [b]);
    }
  }

  // ---------------------------------------------------------------- dangles
  for (const d of meta.dangles || []) {
    if (!sk.bones.has(d.bone)) { add('dangle', 'error', `dangle ${d.bone}: no bone of that name.`); continue; }
    if (sk.animated.has(d.bone)) add('dangle', 'error', `dangle ${d.bone} also has keyframes: the simulation drives it, keyframes would fight it.`, [d.bone]);
    const g = sk.bones.get(d.bone), idx = new Set(under(g)), piv = g.getWorldPosition(new THREE.Vector3());
    const dist = (o) => { const p = piv.clone().sub(o.c); return Math.hypot(...[0, 1, 2].map((k) => Math.max(0, Math.abs(p.dot(o.u[k])) - o.e[k]))); };
    const dIn = Math.min(Infinity, ...[...idx].map((i) => dist(O[i]))), dOut = Math.min(Infinity, ...O.map((o, i) => (idx.has(i) ? Infinity : dist(o))));
    if (dIn > rules.jointPivotTolPx * PX || dOut > rules.jointPivotTolPx * PX) add('dangle', 'error', `dangle ${d.bone}: its pivot is in thin air (${px(Math.max(dIn, dOut))} px from ${dIn > dOut ? 'the hanging part' : 'what holds it'}); hang it from a strap, a hook or a ring.`, [d.bone]);
    for (const f of checkDangle(d, rules)) add('dangle', f.level, f.msg, [d.bone]);
  }

  // ---------------------------------------------------------------- envelope: rest, every animation sample, dangles at their stops
  const env = rules.envelopes[slot];
  const confs = configurations(sk, anims, meta, Math.max(rules.fitSamples, 12));
  let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; let worstOut = null;
  for (const c of confs) {
    c.set(); placeRoot(sk, new THREE.Matrix4());
    for (const o of obbs(sk)) {
      const bb = aabb(o);
      for (let k = 0; k < 3; k++) {
        lo[k] = Math.min(lo[k], bb.min[k] / PX); hi[k] = Math.max(hi[k], bb.max[k] / PX);
        if (env) { const over = Math.max(env.min[k] - bb.min[k] / PX, bb.max[k] / PX - env.max[k]); if (over > 0.01 && (!worstOut || over > worstOut.over)) worstOut = { over, name: o.name, at: c.label, axis: 'xyz'[k] }; }
      }
    }
  }
  if (env && worstOut) add('envelope', 'error', `${worstOut.name} leaves the ${slot} envelope by ${worstOut.over.toFixed(2)} px along ${worstOut.axis} (${worstOut.at}); envelope [${env.min}] to [${env.max}] px. It would crowd other players or the camera.`, [worstOut.name]);

  // ---------------------------------------------------------------- fit on the player rig (cosmetics)
  const tol = rules.fitTolPx * PX;
  if (kind === 'cosmetic' && SLOTS.includes(slot)) {
    const anchor = ANCHORS[slot];
    const fitConfs = configurations(sk, anims, meta, rules.fitSamples);
    // 1. seat: in the anchor's frame the item may sit on the skin's overlay layer, not sink into the part
    if (anchor) {
      const part = rigParts('wide')[anchor];
      const base = boxObb(part.from, part.to, new THREE.Matrix4(), anchor);
      const helm = meta.fit && meta.fit.helmet;
      const shell = boxObb(part.from, part.to, new THREE.Matrix4(), `${anchor}+helmet`, rules.helmetInflatePx);
      let sink = null, helmetHit = null;
      for (const c of fitConfs) {
        c.set(); placeRoot(sk, new THREE.Matrix4());
        for (const o of obbs(sk)) {
          if (inside(o, base)) continue; // a shell around the whole part
          const pen = sat(o, base); if (pen > tol && (!sink || pen > sink.pen)) sink = { pen, name: o.name, at: c.label };
          if (slot === 'head' && helm === 'over' && !inside(o, shell)) { const p2 = sat(o, shell); if (p2 > 0.01 * PX && (!helmetHit || p2 > helmetHit.pen)) helmetHit = { pen: p2, name: o.name, at: c.label }; }
        }
      }
      if (sink) add('fit', 'error', `${sink.name} sinks ${px(sink.pen)} px into the ${anchor} (${sink.at}); max ${rules.fitTolPx} px, the skin's overlay layer.`, [sink.name]);
      if (slot === 'head' && !['hide', 'over'].includes(helm)) add('helmet', 'error', 'head items declare arffornia.fit.helmet: "hide" (the helmet is not drawn while the hat is worn) or "over" (the hat clears a helmet).');
      if (helmetHit) add('helmet', 'error', `${helmetHit.name} cuts into a worn helmet by ${px(helmetHit.pen)} px (${helmetHit.at}); move it ${rules.helmetInflatePx} px out or declare fit.helmet "hide".`, [helmetHit.name]);
    }
    // 2. clip: every pose, both arm widths, the other parts of the body must stay out of the item
    const clips = new Map();
    for (const variant of VARIANTS) for (const poseName of POSE_NAMES) {
      const P = posed(poseName, variant);
      const body = Object.entries(P).filter(([n]) => n !== anchor).map(([n, p]) => boxObb(p.from, p.to, partMatrix(p), n));
      const M = anchor ? partMatrix(P[anchor]) : new THREE.Matrix4();
      // vanilla parts clip each other at extreme poses (the head sinks into the shoulders looking up):
      // an item may go as deep as its anchor part already does, not deeper
      const self = anchor ? boxObb(P[anchor].from, P[anchor].to, M, anchor) : null;
      const allowed = new Map(body.map((b) => [b.name, tol + (self ? Math.max(0, sat(self, b)) : 0)]));
      for (const c of fitConfs) {
        c.set(); placeRoot(sk, M);
        for (const o of obbs(sk)) for (const b of body) {
          const pen = sat(o, b); if (pen <= allowed.get(b.name)) continue;
          const key = `${o.name}|${b.name}`; const cur = clips.get(key);
          if (!cur || pen > cur.pen) clips.set(key, { pen, item: o.name, part: b.name, pose: poseName, variant, at: c.label });
        }
      }
    }
    const sorted = [...clips.values()].sort((a, b) => b.pen - a.pen);
    for (const c of sorted.filter((x) => !EXTREME.has(x.pose)).slice(0, 6)) add('fit', 'error', `${c.item} clips ${px(c.pen)} px into the ${c.part.replace('_', ' ')} in pose ${c.pose} (${c.variant} arms, ${c.at}).`, [c.item], { pose: c.pose });
    const extreme = sorted.filter((x) => EXTREME.has(x.pose));
    if (extreme.length) add('fit', 'warn', `in extreme poses only (vanilla parts clip there too): ${extreme.slice(0, 4).map((c) => `${c.item} into the ${c.part.replace('_', ' ')} by ${px(c.pen)} px (${c.pose})`).join('; ')}${extreme.length > 4 ? ` (+${extreme.length - 4})` : ''}.`, extreme.map((c) => c.item));
    // 3. faces stay visible: rays from the face (head front, in the head's frame) towards the viewer
    const maxCover = (rules.faceCoverMax || {})[slot];
    if (maxCover !== undefined) {
      const head = rigParts('wide').head; let worstCover = { share: 0 };
      for (const c of fitConfs) {
        c.set(); placeRoot(sk, new THREE.Matrix4());
        const list = obbs(sk); let hits = 0, n = 0;
        for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) {
          // the eyes-to-chin zone: the 6 lower rows of the face (the top 2 are hair in most skins)
          const o = new THREE.Vector3((head.from[0] + (i + 0.5) / 2) * PX, (head.from[1] + ((j + 0.5) * 6) / 16) * PX, (head.from[2] - 0.01) * PX); n++;
          if (list.some((b) => rayHits(o, new THREE.Vector3(0, 0, -1), b))) hits++;
        }
        if (hits / n > worstCover.share) worstCover = { share: hits / n, at: c.label };
      }
      if (worstCover.share > maxCover + 1e-9) add('face', 'error', `the item covers ${(100 * worstCover.share).toFixed(0)}% of the face (eyes to chin) seen from the front (${worstCover.at}); max ${(100 * maxCover).toFixed(0)}% for the ${slot} slot. Players must see each other's faces.`);
    }
  }

  // ---------------------------------------------------------------- pets: ground, gait, flight
  if (kind === 'pet') {
    const gait = meta.gait || {}; const G = rules.gait;
    if (gait.flies) {
      if (lo[1] < G.flierClearancePx - 0.01) add('gait', 'error', `a flier must keep ${G.flierClearancePx} px of ground clearance in every pose (lowest point ${lo[1].toFixed(2)} px); the follower sets its height above that.`);
    } else {
      if (lo[1] < -G.groundTolPx) add('gait', 'error', `a part goes ${(-lo[1]).toFixed(2)} px under the ground (max ${G.groundTolPx}).`);
      const an = anims.find((a) => a.name === (gait.anim || 'walk'));
      if (!an) add('gait', 'error', `a walking pet needs a \`${gait.anim || 'walk'}\` animation and arffornia.gait { speed, feet }.`);
      else if (!gait.speed || !(gait.feet || []).length) add('gait', 'error', 'arffornia.gait needs speed (px/s at playback 1) and feet (the bones that end in a foot).');
      else {
        // foot point: bottom centre of the lowest cube under each foot bone, in the bind pose
        const feet = gait.feet.map((b) => {
          const g = sk.bones.get(b); if (!g) { add('gait', 'error', `foot bone ${b} does not exist.`); return null; }
          restPose(sk); placeRoot(sk, new THREE.Matrix4());
          const els = sk.elements.filter((x) => x.obj.parent === g); if (!els.length) { add('gait', 'error', `foot bone ${b} holds no cube.`); return null; }
          let best = null;
          for (const x of els) { const p = new THREE.Vector3((x.a[0] + x.b[0]) / 2, Math.min(x.a[1], x.b[1]), (x.a[2] + x.b[2]) / 2); const w = p.clone().applyMatrix4(x.obj.matrixWorld); if (!best || w.y < best.w.y) best = { x, p, w }; }
          if (Math.abs(best.w.y) / PX > G.contactPx) add('gait', 'error', `foot ${b} is ${px(best.w.y)} px off the ground in the bind pose; a standing pet stands on its feet.`, [b]);
          return { bone: b, ...best };
        }).filter(Boolean);
        const L = an.length, k = Math.max(16, Math.ceil(L * rules.sweepHz)), dt = L / k;
        const track = feet.map(() => []);
        for (let s = 0; s <= k; s++) { restPose(sk); poseAt(sk, Math.min(s * dt, L - 1e-6), an.name); feet.forEach((f, i) => track[i].push(f.p.clone().applyMatrix4(f.x.obj.matrixWorld))); }
        let airborne = 0; const slips = [];
        for (let s = 0; s <= k; s++) if (!feet.some((_, i) => track[i][s].y / PX <= G.contactPx)) airborne++;
        feet.forEach((f, i) => {
          let drift = 0, run = 0, worstD = 0;
          for (let s = 1; s <= k; s++) {
            const down = track[i][s].y / PX <= G.contactPx && track[i][s - 1].y / PX <= G.contactPx;
            if (down) { const dz = (track[i][s].z - track[i][s - 1].z) / PX - gait.speed * dt, dx = (track[i][s].x - track[i][s - 1].x) / PX; drift += Math.hypot(dx, dz); run++; worstD = Math.max(worstD, drift); }
            else { drift = 0; run = 0; }
          }
          if (worstD > G.slipPx) slips.push(`${f.bone} ${worstD.toFixed(2)} px`);
        });
        if (slips.length) add('gait', 'error', `feet slide on the ground during stance at ${gait.speed} px/s (max ${G.slipPx} px per step): ${slips.join(', ')}. A planted foot moves backwards at exactly the walking speed.`, gait.feet);
        if (airborne && !gait.airborne) add('gait', 'error', `no foot touches the ground during ${(100 * airborne / (k + 1)).toFixed(0)}% of ${an.name}; a walk keeps a foot down (declare gait.airborne for a hop or a gallop).`);
      }
    }
  }

  // ---------------------------------------------------------------- abilities: pets only, small, from the allowlist
  const ab = meta.ability;
  if (kind === 'cosmetic' && ab) add('ability', 'error', 'cosmetics are looks only; abilities belong to pets.');
  if (kind === 'pet') {
    if (!ab) add('ability', 'error', 'every pet has one small ability matching its animal or shape (arffornia.ability), never OP.');
    else {
      const cap = (rules.abilities || {})[ab.id];
      if (!cap) add('ability', 'error', `ability ${ab.id} is not in the allowlist (${Object.keys(rules.abilities).filter((k) => !k.startsWith('$')).join(', ')}). New abilities are a game-design decision: add them to rules.json with their caps.`);
      else {
        if (!ab.fits || ab.fits.length < 12) add('ability', 'error', 'ability.fits must say in one sentence why the ability matches the pet.');
        if (cap.effect && (ab.amplifier ?? 0) > cap.maxAmplifier) add('ability', 'error', `${ab.id} amplifier ${ab.amplifier} is over the cap ${cap.maxAmplifier}.`);
        if (cap.minCooldownS && !((ab.cooldownS ?? 0) >= cap.minCooldownS)) add('ability', 'error', `${ab.id} needs a cooldown of at least ${cap.minCooldownS} s (got ${ab.cooldownS ?? 'none'}).`);
        if (cap.maxRadius && !((ab.radius ?? Infinity) <= cap.maxRadius)) add('ability', 'error', `${ab.id} radius ${ab.radius} is over the cap ${cap.maxRadius} blocks.`);
        if (cap.minIntervalS && !((ab.intervalS ?? 0) >= cap.minIntervalS)) add('ability', 'error', `${ab.id} interval ${ab.intervalS ?? 'none'} s is under the floor ${cap.minIntervalS} s.`);
        if (cap.maxBlocks && !((ab.maxBlocks ?? Infinity) <= cap.maxBlocks)) add('ability', 'error', `${ab.id} covers falls up to ${ab.maxBlocks} blocks, over the cap ${cap.maxBlocks}.`);
      }
    }
  }

  // ---------------------------------------------------------------- budget
  const B = (rules.budgets || {})[slot];
  const animatedBones = new Set([...sk.animated, ...(meta.dangles || []).map((d) => d.bone)]);
  const texPx = (json.textures || []).reduce((s, t) => s + (t.width || res.width) * (t.height || res.height), 0);
  const tris = sk.elements.reduce((s, x) => s + Object.values(x.el.faces || {}).filter((f) => f && f.texture !== null && f.texture !== undefined).length * 2, 0);
  const stats = { elements: sk.elements.length, tris, bones: sk.bones.size, animatedBones: animatedBones.size, texturePx: texPx, animations: anims.length, texelMedian: +med.toFixed(1), size: [0, 1, 2].map((k) => +((hi[k] - lo[k]) / 16).toFixed(3)), slot,
    ...(detail ? { colours: detail.colours, rampSteps: detail.stepsMedian, variation: detail.variation, flatShare: detail.flatShare } : {}) };
  if (B) {
    const over = (v, max, what) => { if (v > max) add('budget', 'error', `${what} ${v} over the ${slot} budget (${max}); twenty players on screen multiply it.`); else if (v > 0.8 * max) add('budget', 'warn', `${what} ${v} above 80% of the ${slot} budget (${max}).`); };
    over(stats.elements, B.elements, 'elements'); over(stats.animatedBones, B.animatedBones, 'animated bones'); over(stats.bones, B.bones, 'bones'); over(texPx, B.texturePx, 'texture pixels');
  }

  restPose(sk);
  const errors = findings.filter((f) => f.level === 'error').length, warnings = findings.filter((f) => f.level === 'warn').length;
  return { id, title: meta.title || id, status: meta.status || 'concept', kind, slot, footprint: undefined, height: undefined, gating: meta.status !== 'mock', pass: errors === 0, errors, warnings, stats, findings };
}

// Two worn items together (a hat and a backpack): both follow their own anchor; nothing of one may enter the other.
export function lintOutfit(items, rules = RULES) {
  const out = []; const tol = rules.fitTolPx * PX;
  const worn = items.filter((j) => j.arffornia && j.arffornia.kind === 'cosmetic' && ANCHORS[j.arffornia.slot] !== undefined);
  for (let a = 0; a < worn.length; a++) for (let b = a + 1; b < worn.length; b++) {
    const A = worn[a], Bm = worn[b]; if (A.arffornia.slot === Bm.arffornia.slot) continue;
    const ska = skeleton(A), skb = skeleton(Bm); let worst = null;
    for (const poseName of POSE_NAMES) {
      const P = posed(poseName, 'wide');
      const ma = ANCHORS[A.arffornia.slot] ? partMatrix(P[ANCHORS[A.arffornia.slot]]) : new THREE.Matrix4();
      const mb = ANCHORS[Bm.arffornia.slot] ? partMatrix(P[ANCHORS[Bm.arffornia.slot]]) : new THREE.Matrix4();
      restPose(ska); placeRoot(ska, ma); restPose(skb); placeRoot(skb, mb);
      for (const o of obbs(ska)) for (const q of obbs(skb)) { const pen = sat(o, q); if (pen > tol && (!worst || pen > worst.pen)) worst = { pen, a: o.name, b: q.name, pose: poseName }; }
    }
    if (worst) out.push({ check: 'outfit', level: 'warn', msg: `${A.name} + ${Bm.name}: ${worst.a} meets ${worst.b} by ${px(worst.pen)} px in pose ${worst.pose}.`, parts: [worst.a, worst.b] });
  }
  return out;
}

export function discoverWardrobe(root = ROOT) {
  const dir = path.join(root, 'concepts/wardrobe'); if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).sort().map((d) => ({ id: d, file: path.join(dir, d, `${d}.bbmodel`), glow: path.join(dir, d, `${d}_glowmask.png`) })).filter((m) => fs.existsSync(m.file));
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const filters = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const list = discoverWardrobe().filter((m) => !filters.length || filters.some((f) => m.id.includes(f)));
  let failed = 0; const jsons = [];
  for (const m of list) {
    const json = JSON.parse(fs.readFileSync(m.file, 'utf8')); jsons.push(json);
    const r = lintWearable(json, RULES, { id: m.id, glowPng: fs.existsSync(m.glow) ? fs.readFileSync(m.glow) : undefined });
    if (!r.pass) failed++;
    console.log(`${r.pass ? 'pass' : 'FAIL'} ${m.id.padEnd(22)} ${r.kind}/${r.slot} ${r.errors} errors ${r.warnings} warnings`);
    for (const f of r.findings) console.log(`     ${f.level.padEnd(5)} ${f.check.padEnd(9)} ${f.msg}`);
  }
  for (const f of lintOutfit(jsons)) console.log(`outfit ${f.level} ${f.msg}`);
  process.exitCode = failed ? 1 : 0;
}
