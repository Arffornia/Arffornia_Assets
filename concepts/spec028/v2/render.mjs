#!/usr/bin/env node
// Render the round-2 Assembler candidates: front and back three-quarter views plus the 6-frame steel-gear strip,
// no glow, no bloom. Writes concepts/spec028/v2/render/<id>/ (PNG, ignored) and <id>.webp (the judged board).
//   CHROME_PATH=... node concepts/spec028/v2/render.mjs asm2_c1 [asm2_c2 ...] [--quick]
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { buildMachine } from '../../../tools/pix/build.mjs';
import { openViewer } from '../../../tools/view/driver.mjs';
import { stripTimes } from '../../../tools/pix/machines/asm2_kit.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const args = process.argv.slice(2), quick = args.includes('--quick'), ids = args.filter((a) => !a.startsWith('--'));
const look = { glow: 0, bloom: 0, mode: 'hero' };

for (const id of ids) {
  const { bbmodel, glowPng, findings } = await buildMachine(id);
  const errs = findings.filter((f) => f.level === 'error');
  console.log(`${id}: ${bbmodel.elements.length} elements, ${errs.length} lint errors`);
  const out = path.join(HERE, 'render', id); fs.mkdirSync(out, { recursive: true });
  const glowmask = `data:image/png;base64,${glowPng.toString('base64')}`;
  const v = await openViewer();
  try {
    const hero = { ...look, model: bbmodel, glowmask, anim: 'working', player: true, pitch: 30 };
    const S = quick ? 500 : 900;
    const t = stripTimes()[2];
    for (const [name, yaw] of [['front', 32], ['back', 212]]) {
      const r = await v.render({ ...hero, size: [S, S], yaw, t });
      fs.writeFileSync(path.join(out, `${name}.png`), r.frames[0]);
    }
    if (!quick) {
      const r = await v.render({ ...look, model: bbmodel, glowmask, anim: 'working', player: false, size: [600, 480], yaw: 24, pitch: 48, zoom: 0.64, t: 0 }, stripTimes());
      r.frames.forEach((f, i) => fs.writeFileSync(path.join(out, `f${i + 1}.png`), f));
    }
  } finally { await v.close(); }
  if (quick) { execFileSync('magick', [path.join(out, 'front.png'), path.join(out, 'back.png'), '+append', path.join(out, 'quick.png')]); continue; }
  const f = (n) => path.join(out, n);
  execFileSync('magick', [f('front.png'), f('back.png'), '+append', '-resize', '1400x', f('views.png')]);
  execFileSync('magick', [f('f1.png'), f('f2.png'), f('f3.png'), '+append', f('row1.png')]);
  execFileSync('magick', [f('f4.png'), f('f5.png'), f('f6.png'), '+append', f('row2.png')]);
  execFileSync('magick', [f('row1.png'), f('row2.png'), '-append', '-resize', '1400x', f('strip.png')]);
  execFileSync('magick', [f('views.png'), f('strip.png'), '-append', '-quality', '80', path.join(HERE, `${id}.webp`)]);
  for (const n of ['front', 'back', 'f1', 'f2', 'f3', 'f4', 'f5', 'f6']) execFileSync('magick', [f(`${n}.png`), '-quality', '80', f(`${n}.webp`)]);
  console.log(`  ${path.relative(process.cwd(), path.join(HERE, `${id}.webp`))} ${(fs.statSync(path.join(HERE, `${id}.webp`)).size / 1024) | 0} KB`);
}
