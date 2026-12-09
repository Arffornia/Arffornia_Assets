#!/usr/bin/env node
// Build, lint, export and render cosmetics and pets, the way tools/pix/build.mjs does machines.
//   node tools/wardrobe/build.mjs <id>|--all [--no-render]
// Sources: tools/pix/cosmetics/<id>.mjs and tools/pix/pets/<id>.mjs (export meta + build(b, P)).
// Writes concepts/wardrobe/<id>/<id>.bbmodel (+ .png, _glowmask.png), out/wardrobe/<id>/lint.json,
// out/wardrobe/<id>/geckolib/ (geo, animation, textures for the mod) and the renders (tools/wardrobe/render.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { Model } from '../da/kit.mjs';
import * as P from '../pix/pix.mjs';
import { toGeckoLib } from '../pix/geckolib.mjs';
import { lintWearable, lintOutfit, RULES } from './lint.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const SRC = ['cosmetics', 'pets'].map((d) => path.join(ROOT, 'tools/pix', d));
export const sources = () => SRC.flatMap((d) => (fs.existsSync(d) ? fs.readdirSync(d).filter((f) => f.endsWith('.mjs')).map((f) => path.join(d, f)) : [])).sort();

export async function buildItem(id) {
  const file = sources().find((f) => path.basename(f, '.mjs') === id);
  if (!file) throw new Error(`no tools/pix/cosmetics/${id}.mjs or tools/pix/pets/${id}.mjs`);
  const mod = await import(file);
  const b = new Model(id, { status: 'concept', texelsPerBlock: 16, ...mod.meta });
  mod.build(b, P);
  const { bbmodel, texPng, glowPng, atlas } = b.build();
  const dir = path.join(ROOT, 'concepts/wardrobe', id); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${id}.bbmodel`), JSON.stringify(bbmodel, null, 1) + '\n');
  fs.writeFileSync(path.join(dir, `${id}.png`), texPng);
  fs.writeFileSync(path.join(dir, `${id}_glowmask.png`), glowPng);

  const r = lintWearable(bbmodel, RULES, { id, glowPng });
  const out = path.join(ROOT, 'out/wardrobe', id); fs.mkdirSync(out, { recursive: true });
  try { exportGeckoLib(bbmodel, id, path.join(out, 'geckolib'), texPng, glowPng); } catch (e) {
    r.findings.push({ check: 'export', level: 'error', msg: `GeckoLib export failed: ${e.message}`, parts: [] }); r.errors++; r.pass = false;
  }
  fs.writeFileSync(path.join(out, 'lint.json'), JSON.stringify(r, null, 1) + '\n');
  console.log(`${id} (${r.kind}/${r.slot}): ${r.stats.elements} elements, ${r.stats.bones} bones (${r.stats.animatedBones} animated), atlas ${atlas.join('x')}, texel median ${r.stats.texelMedian}, ${r.errors} errors, ${r.warnings} warnings`);
  for (const f of r.findings) console.log(`  ${f.level} ${f.check}: ${f.msg}`);
  return { id, bbmodel, lint: r };
}

// a failed export must not leave the previous one for bench/measure.mjs and the mod hand-off to pick up
export function exportGeckoLib(bbmodel, id, dir, texPng, glowPng) {
  fs.rmSync(dir, { recursive: true, force: true });
  const { geo, animation } = toGeckoLib(bbmodel, id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${id}.geo.json`), JSON.stringify(geo, null, 1) + '\n');
  fs.writeFileSync(path.join(dir, `${id}.animation.json`), JSON.stringify(animation, null, 1) + '\n');
  fs.writeFileSync(path.join(dir, `${id}.png`), texPng); fs.writeFileSync(path.join(dir, `${id}_glowmask.png`), glowPng);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const args = process.argv.slice(2);
  const ids = args.includes('--all') ? sources().map((f) => path.basename(f, '.mjs')) : args.filter((a) => !a.startsWith('--'));
  if (!ids.length) { console.error('usage: build.mjs <id>|--all [--no-render]'); process.exit(2); }
  const built = [];
  for (const id of ids) built.push(await buildItem(id));
  if (built.length > 1) for (const f of lintOutfit(built.map((x) => x.bbmodel))) console.log(`outfit ${f.level}: ${f.msg}`);
  if (!args.includes('--no-render')) {
    const { renderItem } = await import('./render.mjs');
    for (const x of built) await renderItem(x.id);
  }
  process.exitCode = built.some((x) => !x.lint.pass) ? 1 : 0;
}
