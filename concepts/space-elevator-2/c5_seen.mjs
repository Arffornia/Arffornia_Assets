#!/usr/bin/env node
// Finds the faces a player can never see, from the page built with `c5_build.mjs --full`. node c5_seen.mjs <page.html>  -> c5_seen.json
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { timing } from './c5_motion.mjs';
import { STANDS, LEVELS } from './c5_spec.mjs';
const HERE = path.dirname(new URL(import.meta.url).pathname), range = (n) => [...Array(n).keys()], ring = (r, y, n, ty, off = 0) => range(n).map((i) => { const a = ((i + off) / n) * 2 * Math.PI; return [[Math.sin(a) * r, y, Math.cos(a) * r], [0, ty, 0]]; });
const around = (r, n) => [...ring(r, 8, n, 14), ...ring(r, 22, n, 16, 0.5), ...ring(r, 34, n, 22), ...ring(r * 0.7, -9, n, 6, 0.5), ...ring(r * 0.6, 44, 6, 12)];
const walk = []; for (const x of [-13, -8.5, -4.5, 0, 4.5, 8.5, 13]) for (const z of [-15, -11, -6.5, 6.5, 9.5, 14]) for (const [dx, dz] of [[1, 0.3], [-1, 0.4], [0.2, 1], [-0.3, -1]]) for (const dy of [0.1, 1.1]) walk.push([[x, 1.62, z], [x + dx, 1.62 + dy, z + dz]]);
const deck = []; for (const [x, z] of [[-7, 4.9], [0, 4.9], [7, 4.9], [-7, -4.9], [7, -4.9], [-4, 0], [4, 0]]) for (const y of [22.7]) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const dy of [-0.5, 0.9]) deck.push([[x, y, z], [x + a, y + dy, z + b]]);
const gal = []; for (const y of [21, 45.4, 57.3]) for (const [x, z] of [[-3, -8.9], [3, -8.9], [0, -11.8]]) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const dy of [-0.6, 0.6]) gal.push([[x, y, z], [x + a, y + dy, z + b]]);
const wide = [...ring(24, 1.62, 20, 12), ...ring(30, 1.62, 20, 34, 0.5), ...ring(30, 24, 16, 24), ...ring(26, 44, 16, 40, 0.5), ...ring(26, 66, 16, 58), ...ring(18, 82, 10, 62, 0.5), ...ring(13, 21, 12, 19), ...ring(16, 32, 14, 30, 0.5), ...ring(16, 13, 12, 17)], near = [...ring(9, 70, 8, 66), ...ring(13, 75, 8, 68), [[3, 34, 9], [0, 39, 0]], [[-3, 44, 9], [0, 39, 0]], [[0, 39, 8], [0, 39, 0]]];
const yard = (L) => [...ring(25, 1.62, 40, 3), ...ring(20, 5, 24, 1, 0.5), ...ring(12.5, 1.62, 24, 5, 0.5), ...range(15).flatMap((i) => [[(i - 7) * 5, 1.62, 21], [(i - 7) * 5, 1.62, 3], [(i - 7) * 5, 6, 26], [(i - 7) * 5, 7, -6], [(i - 7) * 5, 14, 20], [(i - 7) * 5, 17, 2]].map((e) => [e, [e[0] * 0.92, 1.8, 11]])), ...LEVELS[L].stands.flatMap((i) => { const x = STANDS[i][0] / 16, z = STANDS[i][1] / 16; return [[2.5, 1.6, 3.5], [-2.5, 1.6, 3.5], [0, 4, 3], [3.8, 1.2, 0.5], [-3.8, 1.2, 0.5], [0, 3, -4]].map(([p, y, q]) => [[x + p, y, z + q], [x, 1, z]]); })];
const lift = (L) => LEVELS[L].lift / 16, high = (L) => [...ring(17, 24 + lift(L), 14, 34 + lift(L)), ...ring(15, 42 + lift(L), 14, 40 + lift(L), 0.5), ...ring(20, 60 + lift(L), 12, 48 + lift(L)), ...ring(28, 1.62, 14, 34 + lift(L), 0.5)], jobs = [];
for (const L of [0, 1, 2, 3]) {
  const G = timing(1, L), at = (t) => ({ level: L, grade: 1, t });
  jobs.push([{ level: L, grade: null, fill: 0, load: 0 }, L === 2 ? [...wide, ...walk, ...deck, ...gal, ...near] : [...wide, ...walk, ...near]], [{ level: L, grade: null, fill: 0.5, load: 0 }, [...wide, ...yard(L)]], [{ level: L, grade: null, fill: 1, load: 0 }, [...wide, ...yard(L), ...near]], ...(L % 2 ? [0.4, 0.73] : [0.1, 0.13, 0.38, 0.42, 0.64, 0.73, 0.98, 1]).map((load) => [{ level: L, grade: null, fill: 1, load }, [...wide, ...near]]));
  jobs.push(...[G.I - 1, G.I + 1].map((t) => [at(t), wide]), [{ ...at(G.F + 6) }, [...wide, ...deck, ...gal]], [{ ...at(G.F + 4.7), on: 'ship' }, [...around(16, 12), ...ring(11, 26, 12, 40)].map(([e, t]) => [[e[0], e[1] + 14, e[2]], [t[0], t[1] + 14, t[2]]])]);
  for (const t of [...(G.C ? [G.C - 3, G.C - 0.6, G.C + 3, G.hug + 12, G.hug + 25] : []), G.S - 3, G.S - 0.8, G.S + 0.6, G.S + 3, (G.down[0] + G.down[1]) / 2]) jobs.push([at(t), [...high(L), ...ring(26, 30, 12, 30)]]);
  if (G.C) for (const on of ['r', 'l']) for (const t of [G.Ts + 2, G.C - 8]) jobs.push([{ ...at(t), on }, around(13, 12)]);
}
const page = process.argv[2], br = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--use-angle=vulkan', '--enable-gpu', '--ignore-gpu-blocklist'] }), pg = await br.newPage(); pg.on('pageerror', (e) => console.error(e.message));
await pg.addInitScript(() => { window.SHOT = true; }); await pg.goto('file://' + path.resolve(page)); await pg.waitForFunction(() => window.FUSEE?.ready); await pg.evaluate(() => { Object.assign(window.FUSEE.S, { flights: 20, stages: 5 }); window.FUSEE.wear(); });
let hit; for (const [o, cams] of jobs) hit = await pg.evaluate(([a, c]) => window.FUSEE.seen(a, c), [{ on: '', ...o }, cams]);
const meta = await pg.evaluate(() => { const j = JSON.parse(document.querySelector('#m-c5').textContent); return { print: j.arffornia.print, names: j.elements.map((e) => e.name) }; }); await br.close();
const sums = meta.names.map((_, e) => range(6).reduce((q, f) => q + hit[e * 6 + f + 1], 0)); if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify(meta.names.map((nm, e) => [nm, sums[e]])));
const n = meta.names.length * 6, bits = Buffer.alloc(Math.ceil(n / 8)); let kept = 0, was = 0; for (let i = 0; i < n; i++) { const nm = meta.names[Math.floor(i / 6)], keep = (hit[i + 1] >= 4 && (sums[Math.floor(i / 6)] >= 12000 || /^(bell|bb_|bay_beacon|pal|un\d|port_block|badge|mark|load|gf|rope|cable|arm|fg_|jw_|cl|pod|pt|gear)/.test(nm))) || /^(frost|soot|decal|lit)_/.test(meta.names[Math.floor(i / 6)]); if (hit[i + 1]) was++; if (keep) { bits[i >> 3] |= 1 << (i & 7); kept++; } }
fs.writeFileSync(path.join(HERE, `${process.env.ROCKET || 'c6'}_seen.json`), JSON.stringify({ print: meta.print, seen: bits.toString('base64') }) + '\n'); console.log(`${was} faces seen from ${jobs.reduce((s, j) => s + j[1].length, 0)} places, ${kept} kept`);
