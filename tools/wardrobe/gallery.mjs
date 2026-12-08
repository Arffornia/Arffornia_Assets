#!/usr/bin/env node
// Packs the Wardrobe gallery into out/wardrobe/gallery/: the page (tools/wardrobe/gallery.html), the 3D code it
// shares with the render stage, every item of concepts/wardrobe with its renders and a fresh lint.
//   node tools/wardrobe/gallery.mjs            (run tools/wardrobe/build.mjs --all first: it makes the renders)
// Publish out/wardrobe/gallery/index.html with the files listed in out/wardrobe/gallery/files.json.
// Before and after: when out/wardrobe/before/<id>.png (a strip from tools/wardrobe/bench/render.mjs, copied there
// before a rework) and out/wardrobe/bench/<id>.png (the current strip) both exist, the card shows them stacked.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { lintWearable, RULES, discoverWardrobe } from './lint.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const OUT = path.join(ROOT, 'out/wardrobe/gallery');
const CDN = 'https://cdn.jsdelivr.net/npm/three@0.180.0/+esm';
const CHECKS = ['bones', 'export', 'mixel', 'texel', 'texture', 'palette', 'loop', 'kinematics', 'pivot', 'dangle', 'envelope', 'fit', 'helmet', 'face', 'gait', 'ability', 'detail', 'budget'];

function applies(check, json) {
  const m = json.arffornia, pet = m.kind === 'pet';
  if (check === 'fit') return !pet;
  if (check === 'helmet') return !pet && m.slot === 'head';
  if (check === 'face') return !pet && m.slot !== 'back';
  if (check === 'gait') return pet;
  if (check === 'dangle') return (m.dangles || []).length > 0;
  if (check === 'pivot') return Object.values(m.joints || {}).some((j) => j.spin);
  if (check === 'loop' || check === 'kinematics') return (json.animations || []).length > 0;
  return true;
}

fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(path.join(OUT, 'models'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'tools/wardrobe/gallery.html'), path.join(OUT, 'index.html'));
// the artifact has no import map: point bare 'three' at the CDN build the page uses, and serve .mjs as .js
const rewrite = (src, dst, map) => { let s = fs.readFileSync(path.join(ROOT, src), 'utf8'); for (const [a, b] of map) s = s.split(a).join(b); fs.writeFileSync(path.join(OUT, dst), s); };
rewrite('render/bbmodel.js', 'bbmodel.js', [["from 'three'", `from '${CDN}'`]]);
rewrite('tools/wardrobe/wardrobe3d.js', 'wardrobe3d.js', [["from 'three'", `from '${CDN}'`], ["'../../render/bbmodel.js'", "'./bbmodel.js'"], ["'./rig.mjs'", "'./rig.js'"]]);
rewrite('tools/wardrobe/rig.mjs', 'rig.js', []);

const files = ['bbmodel.js', 'wardrobe3d.js', 'rig.js', 'items.json'];
const built = new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
const items = [];
for (const m of discoverWardrobe()) {
  const json = JSON.parse(fs.readFileSync(m.file, 'utf8')); const meta = json.arffornia; const fr = meta.fr || {};
  const renders = path.join(ROOT, 'out/wardrobe', m.id);
  if (!fs.existsSync(path.join(renders, 'turntable.gif'))) { console.error(`${m.id}: no renders, run node tools/wardrobe/build.mjs ${m.id}`); process.exitCode = 1; continue; }
  const r = lintWearable(json, RULES, { id: m.id, glowPng: fs.readFileSync(m.glow) });
  const img = path.join(OUT, 'img', m.id); fs.mkdirSync(img, { recursive: true });
  fs.copyFileSync(m.file, path.join(OUT, 'models', `${m.id}.bbmodel`)); fs.copyFileSync(m.glow, path.join(OUT, 'models', `${m.id}_glowmask.png`));
  files.push(`models/${m.id}.bbmodel`, `models/${m.id}_glowmask.png`);
  execFileSync('magick', [path.join(renders, 'sheet.png'), '-quality', '86', path.join(img, 'sheet.jpg')]);
  fs.copyFileSync(path.join(renders, 'turntable.gif'), path.join(img, 'turntable.gif'));
  files.push(`img/${m.id}/sheet.jpg`, `img/${m.id}/turntable.gif`);
  const before = path.join(ROOT, 'out/wardrobe/before', `${m.id}.png`), after = path.join(ROOT, 'out/wardrobe/bench', `${m.id}.png`);
  let compare = null;
  if (fs.existsSync(before) && fs.existsSync(after)) {
    execFileSync('magick', [before, after, '-append', '-quality', '86', path.join(img, 'compare.jpg')]);
    compare = `img/${m.id}/compare.jpg`; files.push(compare);
  }
  const anims = (json.animations || []).map((a) => a.name).filter((n) => fs.existsSync(path.join(renders, `${n}.gif`)))
    .sort((a, b) => (b === (meta.gait || {}).anim) - (a === (meta.gait || {}).anim)) // a walk first: it is what a pet does most
    .map((n) => { fs.copyFileSync(path.join(renders, `${n}.gif`), path.join(img, `${n}.gif`)); files.push(`img/${m.id}/${n}.gif`); return { name: n, file: `img/${m.id}/${n}.gif` }; });
  const checks = Object.fromEntries(CHECKS.map((c) => {
    if (!applies(c, json)) return [c, 'na'];
    const f = r.findings.filter((x) => x.check === c);
    return [c, f.some((x) => x.level === 'error') ? 'error' : f.some((x) => x.level === 'warn') ? 'warn' : 'ok'];
  }));
  items.push({
    id: m.id, title: fr.title || meta.title, kind: meta.kind, slot: meta.kind === 'pet' ? 'pet' : meta.slot, note: fr.note || meta.note, earn: fr.earn || meta.earn || '',
    abilityText: meta.ability ? (fr.ability || meta.ability.fits) : '', model: `models/${m.id}.bbmodel`, glow: `models/${m.id}_glowmask.png`,
    turntable: `img/${m.id}/turntable.gif`, sheet: `img/${m.id}/sheet.jpg`, compare, anims, checks, built,
    lint: { pass: r.pass, errors: r.errors, warnings: r.warnings, stats: r.stats, findings: r.findings.map((f) => ({ check: f.check, level: f.level, msg: f.msg })) },
  });
}
// cosmetics first (head, back, aura), then pets
const order = { head: 0, back: 1, aura: 2, pet: 3 };
items.sort((a, b) => order[a.slot] - order[b.slot] || a.title.localeCompare(b.title));
fs.writeFileSync(path.join(OUT, 'items.json'), JSON.stringify(items, null, 1) + '\n');
fs.writeFileSync(path.join(OUT, 'files.json'), JSON.stringify(files, null, 1) + '\n');
console.log(`gallery: ${items.length} items, ${files.length + 1} files in ${path.relative(ROOT, OUT)}/ (index.html + files.json)`);
