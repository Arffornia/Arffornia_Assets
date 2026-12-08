#!/usr/bin/env node
// Benchmark: fetch the reference cosmetics and pets listed in refs.json into a cache outside the repo, measure them
// and our own items the same way, write out/wardrobe/bench/metrics.json and a markdown table.
//   node tools/wardrobe/bench/measure.mjs [--ours-only]
// Downloads are data: jars are opened with `unzip -p` for the listed entries only, PNGs are normalised to RGBA by
// ImageMagick, nothing from them is executed. Definitions of every metric: docs/COSMETICS-BENCHMARK.md.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { decodePng } from '../png.mjs';
import { textureStats, geoFaces, jsonFaces, texelDensity } from '../texstats.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
const CACHE = process.env.WARDROBE_BENCH_CACHE || path.join(os.homedir(), '.cache/arffornia/wardrobe-bench');
const OUT = path.join(ROOT, 'out/wardrobe/bench');
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/wardrobe/bench/refs.json'), 'utf8'));

async function download(url, file) {
  if (fs.existsSync(file)) return file;
  const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`);
  fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
  return file;
}

async function entry(ref, inner) {
  if (!inner) return null;
  const dir = path.join(CACHE, 'files', ref.id); fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, path.basename(inner));
  if (fs.existsSync(file)) return file;
  if (ref.src.endsWith('.jar')) {
    const jar = await download(ref.src, path.join(CACHE, 'jars', crypto.createHash('sha1').update(ref.src).digest('hex') + '.jar'));
    try { fs.writeFileSync(file, execFileSync('unzip', ['-p', jar, inner], { maxBuffer: 1 << 26 })); } catch { return null; }
    if (!fs.statSync(file).size) { fs.rmSync(file); return null; }
  } else await download(ref.src + inner, file);
  if (file.endsWith('.png')) execFileSync('magick', [file, '-depth', '8', `PNG32:${file}`]);
  return file;
}

const readPng = (f) => (f && fs.existsSync(f) ? decodePng(fs.readFileSync(f)) : null);
const round = (v, k = 1) => +v.toFixed(k);

function bounds(boxes) {
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (const [a, b] of boxes) for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], a[i]); mx[i] = Math.max(mx[i], b[i]); }
  return mx.map((v, i) => round(v - mn[i]));
}

function animCount(file) {
  if (!file) return null;
  try { return Object.keys(JSON.parse(fs.readFileSync(file, 'utf8')).animations || {}).length; } catch { return null; }
}

// one measured record; worn = px of the player per model unit (vanilla head items are drawn at 0.625)
function record(base, { faces, tex, glow, cubes, bones, boxes, anims, worn = 1 }) {
  const t = textureStats(tex, faces, { glow });
  return {
    ...base, cubes, bones, tex: `${tex.w}x${tex.h}`, texels: t.texels, size: bounds(boxes).map((v) => round(v * worn)),
    density: round(texelDensity(faces) / worn), colours: t.colours, ramps: t.ramps, steps: t.stepsMedian, stepsMin: t.stepsMin,
    hueShift: t.hueShiftMedian, variation: t.variation, flatShare: t.flatShare, rimShare: t.rimShare, glowShare: t.glowShare,
    anims, rampList: t.rampList,
  };
}

export function measureGeo(base, geo, tex, glow, anims) {
  const g = (geo['minecraft:geometry'] || [geo])[0];
  const cubes = (g.bones || []).flatMap((b) => b.cubes || []);
  const boxes = cubes.map((c) => [c.origin.map((v, i) => v - (c.inflate || 0) * (i < 3 ? 1 : 0)), c.origin.map((v, i) => v + c.size[i] + (c.inflate || 0))]);
  return record(base, { faces: geoFaces(geo), tex, glow, cubes: cubes.length, bones: (g.bones || []).length, boxes, anims });
}

function measureJson(base, model, tex, worn, texVar) {
  model = { ...model, elements: model.elements || model.components || [] };
  const vars = Object.keys(model.textures || {}).filter((k) => k !== 'particle');
  const count = (v) => (model.elements || []).reduce((s, e) => s + Object.values(e.faces || {}).filter((f) => f.texture === `#${v}`).length, 0);
  const main = texVar || vars.sort((a, b) => count(b) - count(a))[0];
  const boxes = (model.elements || []).map((e) => [e.from, e.to]);
  return record(base, { faces: jsonFaces(model, tex.w, tex.h, main), tex, cubes: (model.elements || []).length, bones: null, boxes, anims: 0, worn });
}

async function measureRef(ref) {
  const base = { id: ref.id, slot: ref.slot, mod: ref.mod, ours: false };
  const tex = readPng(await entry(ref, ref.tex));
  if (!tex) throw new Error(`${ref.id}: texture missing`);
  if (ref.geo) {
    const geo = JSON.parse(fs.readFileSync(await entry(ref, ref.geo), 'utf8'));
    return measureGeo(base, geo, tex, readPng(await entry(ref, ref.glow)), animCount(await entry(ref, ref.anim)));
  }
  const parts = [];
  for (const f of [].concat(ref.json)) { const file = await entry(ref, f); if (file) parts.push(JSON.parse(fs.readFileSync(file, 'utf8'))); }
  const model = { ...parts[0], elements: parts.flatMap((m) => m.elements || m.components || []) };
  const worn = ref.slot === 'head' && ref.mod === 'SimpleHats' ? 0.625 : 1;
  return measureJson(base, model, tex, worn, ref.texVar);
}

export function measureOurs(id) {
  const g = path.join(ROOT, 'out/wardrobe', id, 'geckolib');
  const geo = JSON.parse(fs.readFileSync(path.join(g, `${id}.geo.json`), 'utf8'));
  const tex = decodePng(fs.readFileSync(path.join(g, `${id}.png`))), glow = decodePng(fs.readFileSync(path.join(g, `${id}_glowmask.png`)));
  const anim = JSON.parse(fs.readFileSync(path.join(g, `${id}.animation.json`), 'utf8'));
  const lint = JSON.parse(fs.readFileSync(path.join(ROOT, 'out/wardrobe', id, 'lint.json'), 'utf8'));
  return measureGeo({ id, slot: lint.slot === 'pet' || lint.kind === 'pet' ? 'pet' : lint.slot, mod: 'Arffornia', ours: true }, geo, tex, glow, Object.keys(anim.animations || {}).length);
}

const COLS = ['id', 'mod', 'cubes', 'bones', 'tex', 'size', 'density', 'colours', 'ramps', 'steps', 'hueShift', 'variation', 'flatShare', 'rimShare', 'glowShare', 'anims'];
export function table(rows) {
  const cell = (r, c) => (r[c] === null || r[c] === undefined ? '-' : Array.isArray(r[c]) ? r[c].join('x') : String(r[c]));
  return [`| ${COLS.join(' | ')} |`, `|${COLS.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${COLS.map((c) => cell(r, c)).join(' | ')} |`)].join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const oursOnly = process.argv.includes('--ours-only');
  const rows = [];
  if (!oursOnly) for (const ref of CFG.refs) { try { rows.push(await measureRef(ref)); } catch (e) { console.error(`skip ${ref.id}: ${e.message}`); } }
  const ours = fs.existsSync(path.join(ROOT, 'out/wardrobe')) ? fs.readdirSync(path.join(ROOT, 'out/wardrobe')).filter((d) => fs.existsSync(path.join(ROOT, 'out/wardrobe', d, 'geckolib'))) : [];
  for (const id of ours.sort()) rows.push(measureOurs(id));
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, oursOnly ? 'metrics-ours.json' : 'metrics.json'), JSON.stringify(rows, null, 1) + '\n');
  for (const slot of ['head', 'back', 'pet']) { console.log(`\n### ${slot}\n`); console.log(table(rows.filter((r) => r.slot === slot))); }
}
