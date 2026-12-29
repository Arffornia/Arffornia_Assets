#!/usr/bin/env node
// Drops what nobody can see: cubes and faces of the still parts that other still parts close in on every side. The mod
// transforms every cube on every frame (docs spec 032), and a port of the kit sunk in a wall keeps the cubes of its back.
//   node tools/pix/prune.mjs <in.bbmodel> <out.bbmodel>
// Moving parts are never dropped and never count as a cover, so the result holds in every frame of every clip.
import fs from 'node:fs';
import * as THREE from 'three';
import { facePoint } from './blockpart.mjs';
import { obbs, PX, skeleton } from '../lint/geom.mjs';

const NORMAL = { north: [0, 0, -1], south: [0, 0, 1], west: [-1, 0, 0], east: [1, 0, 0], up: [0, 1, 0], down: [0, -1, 0] };
const DIRS = Array.from({ length: 220 }, (_, i) => { const y = 1 - (2 * i + 1) / 220, r = Math.sqrt(1 - y * y), a = i * 2.399963; return new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a)); });
const STEP = 0.8, SPECK = 0.01, LIFT = 0.004 * PX;

function covers(o, p, dir) {
  const d = p.clone().sub(o.c); let lo = 0, hi = Infinity;
  for (let k = 0; k < 3; k++) {
    const q = d.dot(o.u[k]), v = dir.dot(o.u[k]), e = o.e[k];
    if (Math.abs(v) < 1e-9) { if (Math.abs(q) > e) return false; continue; }
    const a = (-e - q) / v, c = (e - q) / v; lo = Math.max(lo, Math.min(a, c)); hi = Math.min(hi, Math.max(a, c));
    if (lo >= hi) return false;
  }
  return hi > 1e-6;
}

/** Returns a copy of the model without its unseen cubes and faces, and what was dropped. */
export function prune(json) {
  const out = structuredClone(json), sk = skeleton(json), boxes = (sk.root.updateMatrixWorld(true), obbs(sk)), drawn = (f) => f && f.texture !== null && f.texture !== undefined;
  const still = sk.elements.map((e) => !e.mover), walls = boxes.filter((o, i) => still[i] && !/^glass/i.test(o.name)); // glass* is drawn see-through (render/bbmodel.js)
  const gone = new Set(), shown = []; let faces = 0, kept = 0;
  sk.elements.forEach(({ el }, i) => {
    if (!still[i]) { kept += Object.values(el.faces).filter(drawn).length; return; }
    const o = boxes[i], target = out.elements.find((e) => e.uuid === el.uuid), mid = el.from.map((v, k) => (v + el.to[k]) / 2); let left = 0, area = 0;
    for (const [face, f] of Object.entries(el.faces)) {
      if (!drawn(f)) continue;
      const n = new THREE.Vector3(); NORMAL[face].forEach((v, k) => n.addScaledVector(o.u[k], v));
      const size = el.to.map((v, k) => v - el.from[k]), [w, h] = NORMAL[face][1] ? [size[0], size[2]] : NORMAL[face][0] ? [size[2], size[1]] : [size[0], size[1]], nu = Math.max(3, Math.ceil(w / STEP)), nv = Math.max(3, Math.ceil(h / STEP));
      let open = 0;
      for (let a = 0; a < nu; a++) for (let c = 0; c < nv; c++) {
        const local = facePoint[face]((a + 0.5) / nu, (c + 0.5) / nv, el.from, el.to), p = o.c.clone().addScaledVector(n, LIFT);
        local.forEach((v, k) => p.addScaledVector(o.u[k], (v - mid[k]) * PX));
        if (walls.some((q) => q !== o && inside(q, p))) continue;
        let last = null, sky = 0;
        for (const dir of DIRS) {
          if (dir.dot(n) < 0.02 || (dir.y < 0 && p.y < 0.001)) continue;
          if (last && covers(last, p, dir)) continue;
          last = walls.find((q) => q !== o && covers(q, p, dir)) || null;
          if (!last) sky++;
        }
        open += sky / DIRS.length;
      }
      // what is left to see, in px² facing an average viewer: under SPECK it is a sliver behind a joint
      const seen = (open / (nu * nv)) * w * h > SPECK; area += (open / (nu * nv)) * w * h;
      if (seen) { left++; kept++; } else { faces++; target.faces[face] = { ...target.faces[face], texture: null }; }
    }
    if (!left) gone.add(el.uuid); else shown.push([el.name, area]);
  });
  const sweep = (list) => list.filter((c) => typeof c !== 'string' || !gone.has(c)).map((c) => (typeof c === 'string' ? c : { ...c, children: sweep(c.children) }));
  out.elements = out.elements.filter((e) => !gone.has(e.uuid)); out.outliner = sweep(out.outliner);
  return { shown, json: out, cubes: gone.size, faces, kept, names: json.elements.filter((e) => gone.has(e.uuid)).map((e) => e.name) };
}
const inside = (o, p) => { const d = p.clone().sub(o.c); return [0, 1, 2].every((k) => Math.abs(d.dot(o.u[k])) < o.e[k] - 1e-6); };

if (import.meta.url === `file://${process.argv[1]}`) {
  const [src, dst] = process.argv.slice(2);
  if (!dst) { console.error('usage: prune.mjs <in.bbmodel> <out.bbmodel>'); process.exit(2); }
  const r = prune(JSON.parse(fs.readFileSync(src, 'utf8')));
  fs.writeFileSync(dst, JSON.stringify(r.json, null, 1) + '\n');
  console.log(`${r.json.elements.length} cubes and ${r.kept} faces left, ${r.cubes} cubes and ${r.faces} faces dropped`);
}
