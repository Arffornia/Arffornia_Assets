#!/usr/bin/env node
// Close-up renders of an item in the concept's two views (front and back three-quarter), framed on the item, and a
// "concept vs model" board: the picked concept image on the left, the two close-ups on the right.
//   CHROME_PATH=... node tools/wardrobe/closeup.mjs <id> [<concept.png>]
// Writes out/wardrobe/<id>/closeup.png and, with a concept, out/wardrobe/<id>/concept_vs_model.jpg.
// The light grey background matches the concept round's, so the two are judged under the same conditions.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { openViewer } from '../view/driver.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');

export async function closeup(id, concept) {
  const dir = path.join(ROOT, 'concepts/wardrobe', id);
  const model = JSON.parse(fs.readFileSync(path.join(dir, `${id}.bbmodel`), 'utf8'));
  const glowmask = `data:image/png;base64,${fs.readFileSync(path.join(dir, `${id}_glowmask.png`)).toString('base64')}`;
  const item = { model, glowmask }, m = model.arffornia, pet = m.kind === 'pet';
  const out = path.join(ROOT, 'out/wardrobe', id); fs.mkdirSync(out, { recursive: true });
  const views = pet ? [[215, 16, 0.3], [35, 20, 0.9]] : m.slot === 'back' ? [[35, 10, 0.3], [325, 14, 0.9]] : [[215, 12, 0.3], [35, 16, 0.9]];
  const v = await openViewer({ page: 'tools/wardrobe/stage.html' });
  const files = [];
  try {
    for (const [i, [yaw, pitch, t]] of views.entries()) {
      const o = { size: [512, 512], items: [item], rig: pet ? null : 'wide', yaw, pitch, bg: '#d8d8d6', frame: 'item', zoom: pet ? 0.95 : 1.5 };
      const r = await v.render(o, [{ t }]);
      const f = path.join(out, `.closeup${i}.png`); fs.writeFileSync(f, r.frames[0]); files.push(f);
    }
  } finally { await v.close(); }
  const cu = path.join(out, 'closeup.png');
  execFileSync('magick', [...files, '+append', cu]);
  for (const f of files) fs.rmSync(f);
  if (concept) {
    execFileSync('magick', [concept, '-resize', '512x512', cu, '+append', '-quality', '88', path.join(out, 'concept_vs_model.jpg')]);
  }
  return cu;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const [id, concept] = process.argv.slice(2);
  if (!id) { console.error('usage: closeup.mjs <id> [<concept.png>]'); process.exit(2); }
  console.log(await closeup(id, concept && path.resolve(concept)));
}
