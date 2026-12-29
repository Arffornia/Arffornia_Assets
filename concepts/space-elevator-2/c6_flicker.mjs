#!/usr/bin/env node
// Two drawn faces in one plane, looking the same way, flicker. Upright boxes only, at each level, at rest. node c6_flicker.mjs [smallest overlap in px2]
import { MODEL } from './c5_spec.mjs';
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { idlePose } from './c6_motion.mjs';

const j = JSON.parse(fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), `models/${MODEL}_rocket.bbmodel`), 'utf8')), by = new Map(j.elements.map((e) => [e.uuid, e])), MIN = +process.argv[2] || 2, GAP = 0.04, found = new Map();
const T = (v) => new THREE.Matrix4().makeTranslation(...v), R = (r) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...r.map((v) => (v * Math.PI) / 180), 'ZYX')), neg = (v) => v.map((x) => -x), DIR = { east: [0, 1], west: [0, -1], up: [1, 1], down: [1, -1], south: [2, 1], north: [2, -1] };
for (const L of [0, 1, 2, 3]) for (const load of [0, 1]) { const B = idlePose(1, 0, load, L).bones, planes = new Map();
  const walk = (nodes, m) => { for (const n of nodes) { if (typeof n !== 'string') { const b = B[n.name] || {}, s = b.s || [1, 1, 1]; if (s[0] < 0.011) continue; walk(n.children, m.clone().multiply(T(n.origin.map((v, i) => v + (b.p?.[i] || 0)))).multiply(R((n.rotation || [0, 0, 0]).map((v, i) => +v + (b.r?.[i] || 0)))).multiply(new THREE.Matrix4().makeScale(...s.map((v) => Math.max(v, 1e-3)))).multiply(T(neg(n.origin)))); continue; }
    const e = by.get(n), o = e.origin || [0, 0, 0], w = m.clone().multiply(T(o)).multiply(R(e.rotation || [0, 0, 0])).multiply(T(neg(o))); const p = [e.from, e.to].map((v) => new THREE.Vector3(...v).applyMatrix4(w).toArray()), lo = p[0].map((v, i) => Math.min(v, p[1][i])), hi = p[0].map((v, i) => Math.max(v, p[1][i]));
    for (const [f, [k, d]] of Object.entries(DIR)) { if (e.faces[f]?.texture == null) continue; const v = new THREE.Vector3(...[0, 1, 2].map((i) => (i === k ? d : 0))).transformDirection(w).toArray(), a = v.findIndex((x) => Math.abs(x) > 0.99999); if (a < 0) continue; const s = Math.sign(v[a]), at = s > 0 ? hi[a] : lo[a], id = `${a}${s}${Math.round(at * 4)}`, q = { n: e.name, a, at, lo, hi }; for (const o2 of planes.get(id) || []) { if (e.name.includes('#') && e.name.split('#')[0] === o2.n.split('#')[0]) continue; /* slabs of one drum are 0.012 px apart and share a skin */  const [u, t] = [0, 1, 2].filter((i) => i !== a), x = Math.min(hi[u], o2.hi[u]) - Math.max(lo[u], o2.lo[u]), y = Math.min(hi[t], o2.hi[t]) - Math.max(lo[t], o2.lo[t]); if (Math.abs(o2.at - at) < GAP && x > 0.3 && y > 0.3 && x * y > MIN) { const key = [e.name, o2.n].sort().join(' = '); found.set(key, { L, f, s: x * y, at }); } } if (!planes.has(id)) planes.set(id, []); planes.get(id).push(q); } } };
  walk(j.outliner, new THREE.Matrix4()); }
const kinds = new Map(); for (const [k, v] of [...found].sort((a, b) => b[1].s - a[1].s)) { const g = k.replace(/-?\d+(\.\d+)?/g, '*').replace(/_[lr]\b/g, '_*'); if (!kinds.has(g)) kinds.set(g, { k, ...v, n: 0 }); kinds.get(g).n++; }
for (const v of kinds.values()) console.log(`${v.s.toFixed(0)} px2 x${v.n}  L${v.L} ${v.f} at ${v.at.toFixed(2)}  ${v.k}`); console.log(kinds.size, 'kinds'); process.exitCode = kinds.size ? 1 : 0;
