#!/usr/bin/env node
// The judge's album: each ground module before (c5) and after (c6), at eye height, from three sides, at night, at work, and one look from close.  node c6_album.mjs <outdir> [module...]  (needs CHROME_PATH and ESBUILD)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const HERE = path.dirname(new URL(import.meta.url).pathname), [out, ...only] = process.argv.slice(2);
// [before: x, z in blocks, turn], [after], height looked at, distance, state at work, close look: angle, distance, height, offset of the target in the module's own axes
const T = {
  lampadaire: [[8.5, 16.5, 0], [16, 11, 90], 2.7, 6.2, { fill: 1 }, [20, 3, 3.6, [0, 0.8]], [30, -40, 100]],
  quai: [[5, 15, 0], [15, 6, 90], 1.6, 5.6, { fill: 1 }, [75, 2.4, 1.1, [2, -1.4]], [25, -35, 62]],
  marchandises: [[-13, 12, 0], [-7, 15, 0], 0.9, 3.2, { fill: 1 }, [15, 1.8, 0.8, [0.8, 0]], [15, 15, 15]],
  treuil: [[-22, 11.25, 0], [-17, -11, -90], 2.2, 7.5, { haul: 20 }, [140, 4.2, 2, [0, -0.6]], [-15, -40, 140]],
  depot: [[22, 11, 0], [17, -11, 90], 2.8, 9, { pump: true, fill: 1 }, [-15, 2.2, 0.8, [2.2, 1]], [-10, -35, 60]],
  centrale: [[-33, 10.5, 0], [-6, -20, 180], 3, 9, { fill: 1, cd: 4 }, [70, 3, 1.2, [2.7, 1]], [15, 40, 65]],
  reservoirs: [[29.5, 9.5, 0], [6, -20, 180], 4.5, 12, { fill: 1 }, [35, 4.6, 3, [1.4, 1.4]], [15, -40, 60]],
  tuyaux: [[12.2, 0, 90], [6, -13.2, 180], 0.7, 4.5, { pump: true, fill: 1 }, [10, 1.9, 1.2, [0.4, 0.3]], [20, -35, 48]],
  sol: [[0, 17, 0], [1, 18.5, 0], 0, 5.5, { fill: 1 }, [20, 2, 0, [0.9, 0.2]], [20, -40, 170]],
  clotures: [[-22, 11, 0], [17.75, -1.5, 90], 1, 6.5, { cd: 4, t: 0.2 }, [20, 2.4, 1, [3, 0]], [25, -35, 200]],
  poste: [[0, 9.6, 0], [0, 9.6, 0], 2.9, 4, { fill: 1, cd: 9 }, [25, 2.3, 2.5, [0, 0.2]], [20, -35, 5]],
};
const D = Math.PI / 180, shots = [], sheet = {}, turn = ([x, z], y) => [x * Math.cos(y * D) + z * Math.sin(y * D), -x * Math.sin(y * D) + z * Math.cos(y * D)];
for (const [k, [b, a, h, d, work, [ca, cd, ch, co], sides]] of Object.entries(T)) {
  if (only.length && !only.includes(k)) continue; const lv = k === 'clotures' ? 0 : 3;
  const add = (id, tag, [x, z, y], ang, o = {}, dist = d, ht = h, eye = 1.7) => { const q = (ang + y) * D, name = `${k}-${id === 'c5' ? 'avant' : 'apres'}-${tag}`; shots.push({ name, id, level: id === 'c5' ? lv : 3, fill: 0.67, size: [1000, 700], eye: [x + Math.sin(q) * dist, eye, z + Math.cos(q) * dist], at: [x, ht, z], ...o }); (sheet[`${k}-${id === 'c5' ? 'avant' : 'apres'}`] ||= []).push(name); };
  // the goods are four kinds: one quay per picture
  const B5 = [[-13, 12, 0], [-5, 15, 0], [5, 15, 0], [13, 12, 0]], B6 = [[-7, 15, 0], [-15, 6, -90], [15, 6, 90], [7, 15, 0]], at = (l, o, i) => (k === 'marchandises' ? l[i] : o), dark = k === 'clotures' ? { cd: 4, t: 0.2 } : {};
  sides.forEach((s, i) => { add('c5', i + 1, at(B5, b, i), s); add('c6', i + 1, at(B6, a, i), s); }); add('c5', 'nuit', at(B5, b, 3), sides[0], { sky: 2 }); add('c6', 'nuit', at(B6, a, 3), sides[0], { sky: 2, ...dark }); add('c5', 'pres', b, sides[0] + 5, {}, Math.max(2, d * 0.45), Math.min(h, 1.8)); add('c6', 'travail', a, sides[0], work); const [ox, oz] = turn(co, a[2]); add('c6', 'pres', [a[0] + ox, a[1] + oz, a[2]], ca, {}, cd, ch, k === 'sol' ? 1.7 : ch + 0.45);
  if (k === 'clotures') { const p = [-17, -11, -90]; add('c6', 'chantier', p, 25, { level: 0 }); }
}
fs.mkdirSync(out, { recursive: true }); const js = path.join(out, 'shots.json'); fs.writeFileSync(js, JSON.stringify(shots)); execFileSync('node', [path.join(HERE, 'c6_shots.mjs'), out, js, '--esbuild', process.env.ESBUILD || 'esbuild'], { stdio: 'inherit' }); fs.rmSync(js);
for (const [n, l] of Object.entries(sheet)) execFileSync('magick', ['montage', ...l.map((q) => path.join(out, `${q}.jpg`)), '-resize', '720x', '-tile', '3x', '-geometry', '+4+4', '-quality', '88', path.join(out, `planche-${n}.jpg`)]);
