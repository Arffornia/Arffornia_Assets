#!/usr/bin/env node
// Proves the assembly line: every arm reaches its points, the cylinders never come apart, the loop closes, items never jump, and
// nothing goes through anything (more than SEAT px, every cube against every cube that moves relative to it).
//   node tools/scenes/assembly-line/check.mjs [--fps 20] [--one]
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { create, END, T, tipAt } from './scene.js';
import { solve } from './arm.js';

const DIR = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../scenes/assembly-line');
const load = async (n) => { const j = JSON.parse(fs.readFileSync(path.join(DIR, `${n}.bbmodel`), 'utf8')); return { ...j, textures: [] }; };
const SEAT = 0.35, CLIP = -15.4;
export async function check({ fps = 20, one = false } = {}) {
  const L = await create(load), out = new Map(), say = (k, v, t, unit = 'px') => { const c = out.get(k); if (!c || v > c.v) out.set(k, { v, t, unit }); };
  // cylinders
  for (const [k, c] of Object.entries(L.C)) for (let t = 0; t < T; t += 0.02) { const q = tipAt(c, t); let a; try { a = solve(c.spec, c.len, [q.tip[0] - c.foot[0], q.tip[1], q.tip[2] - c.foot[1]], q.head, q.tilt); } catch (e) { say(`${k}: ${e.message}`, 1, t, ''); continue; }
    for (const [n, len, b, r] of [['cyl1', a.len1, c.spec.barrel1, c.spec.rod1], ['cyl2', a.len2, c.spec.barrel2, c.spec.rod2]]) { if (len > b + r - 0.5) say(`${k} ${n}: rod out of its barrel, length ${len.toFixed(1)}`, len - b - r + 0.5, t); if (len < r - 1.4) say(`${k} ${n}: rod through the bottom, length ${len.toFixed(1)}`, r - len, t); } }
  const cubes = []; for (const m of L.all) m.root.traverse((n) => { if (n.isMesh) { n.geometry.computeBoundingBox(); const b = n.geometry.boundingBox; cubes.push({ n, m, c: b.getCenter(new THREE.Vector3()), h: b.getSize(new THREE.Vector3()).multiplyScalar(0.5) }); } });
  const shown = (q) => { for (let p = q; p; p = p.parent) if (!p.visible || Math.min(p.scale.x, p.scale.y, p.scale.z) < 0.1) return false; return true; };
  const still = new Set(['deck', 'former', 'magazine', 'pad']), arms = new Set(Object.keys(L.C)), skip = (a, b) => (a.m === b.m && !arms.has(a.m.label)) || (still.has(a.m.label) && still.has(b.m.label));
  const jawOk = (a, b) => /jaw|tool|bit/.test(a.n.name) && /^(ore|upper|ingot|plate)/.test(b.m.label);
  const smoke = /^glow|flame|stream|bath|curtain/; const prev = new Map(); const N = Math.round((one ? END : T) * fps);
  for (let f = 0; f <= N; f++) {
    const t = f / fps; L.pose(t, one); const B = [];
    for (const q of cubes) { if (smoke.test(q.n.name) || !shown(q.n)) continue; const e = q.n.matrixWorld.elements, ax = [0, 1, 2].map((i) => { const v = new THREE.Vector3(e[i * 4], e[i * 4 + 1], e[i * 4 + 2]); return v.normalize(); }), c = q.c.clone().applyMatrix4(q.n.matrixWorld).multiplyScalar(16), h = q.h.toArray().map((v) => v * 16);
      const r = [0, 1, 2].map((i) => Math.abs(ax[0].getComponent(i)) * h[0] + Math.abs(ax[1].getComponent(i)) * h[1] + Math.abs(ax[2].getComponent(i)) * h[2]); const lo = c.toArray().map((v, i) => v - r[i]), hi = c.toArray().map((v, i) => v + r[i]); if (q.m.under && hi[1] < CLIP) continue; B.push({ q, ax, c, h, lo, hi }); }
    // moving models only: a machine against itself is judged by its own lint
    B.sort((a, b) => a.lo[0] - b.lo[0]);
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length && B[j].lo[0] < B[i].hi[0]; j++) { const a = B[i], b = B[j]; if (a.lo[1] >= b.hi[1] || b.lo[1] >= a.hi[1] || a.lo[2] >= b.hi[2] || b.lo[2] >= a.hi[2]) continue; if (skip(a.q, b.q) || eaten(a, b) || eaten(b, a) || (/^pit/.test(a.q.n.name) && b.q.m.under) || (/^pit/.test(b.q.n.name) && a.q.m.under)) continue; if (a.q.m === b.q.m && sameLink(a.q.n, b.q.n)) continue; const d = depth(a, b); const lim = jawOk(a.q, b.q) || jawOk(b.q, a.q) ? 0.6 : SEAT; if (d > lim) say([a, b].map((k) => `${k.q.m.label}:${k.q.n.name}`).sort().join(' x '), d, t); }
    // no jump: a model that stays in view moves less than 9 px in a frame
    for (const m of L.all) { const key = m.label, p = m.root.position.clone().multiplyScalar(16), v = m.root.visible, o = prev.get(key); if (o?.v && v && f && !(f === N && /^ores/.test(key)) && !/lower|upper|pallet/.test(key) && !(m.under && p.y < -20) && o.p.distanceTo(p) > 220 / fps) say(`${key} jumps`, o.p.distanceTo(p), t); prev.set(key, { p, v }); }
  }
  if (!one) { const snap = (t) => { L.pose(t); const r = []; for (const q of cubes) if (shown(q.n) && !smoke.test(q.n.name)) { const c = q.c.clone().applyMatrix4(q.n.matrixWorld).multiplyScalar(16); if (c.y > CLIP) r.push(c.toArray().map((v) => Math.round(v * 5) / 5).join()); } return new Set(r); }; const a = snap(0), b = snap(T - 1e-6); const miss = [...a].filter((k) => !b.has(k)).length; if (miss > a.size * 0.01) say(`the loop does not close: ${miss} of ${a.size} cubes elsewhere`, miss, T, ''); }
  return [...out].sort((a, b) => b[1].v - a[1].v);
}
// what a machine swallows is cut at the bottom of its mouth, as the stage draws it
const eaten = (a, b) => a.q.m.clip && b.hi[1] <= a.q.m.clip + 0.1;
// two parts joined by a pin (parent and child bones) are judged at rest by the arm's drawing
function sameLink(a, b) { const bone = (n) => { let p = n.parent; while (p && !p.userData.rest) p = p.parent; return p; }; const A = bone(a), B = bone(b); if (!A || !B || A === B) return true; const up = (n) => { let p = n.parent; while (p && !p.userData.rest) p = p.parent; return p; }; return up(A) === B || up(B) === A || /^(cyl|rod)/.test(A.name) && /^(cyl|rod)/.test(B.name); }
function depth(a, b) { const d = b.c.clone().sub(a.c); let min = 1e9; const axes = [...a.ax, ...b.ax]; for (const p of a.ax) for (const q of b.ax) { const c = p.clone().cross(q); if (c.lengthSq() > 1e-6) axes.push(c.normalize()); }
  for (const x of axes) { const ra = a.h.reduce((s, h, i) => s + h * Math.abs(a.ax[i].dot(x)), 0), rb = b.h.reduce((s, h, i) => s + h * Math.abs(b.ax[i].dot(x)), 0), o = ra + rb - Math.abs(d.dot(x)); if (o <= 0) return 0; min = Math.min(min, o); } return min; }
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const i = process.argv.indexOf('--fps'); const r = await check({ fps: i > 0 ? Number(process.argv[i + 1]) : 20, one: process.argv.includes('--one') });
  for (const [k, { v, t, unit }] of r.slice(0, 60)) console.log(`${v.toFixed(2)} ${unit} at ${t.toFixed(2)} s  ${k}`); console.log(r.length ? `${r.length} problems` : 'the line is clean'); process.exitCode = r.length ? 1 : 0;
}
