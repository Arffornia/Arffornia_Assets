#!/usr/bin/env node
// Builds the website's isometric UI icons: tools/icons/iso/icons.mjs -> ui/icons/iso/<id>.bbmodel (+ texture and
// glowmask) and ui/icons/iso/png/<id>.png, <id>@2x.png, <id>@3x.png. Each density is rendered on its own (SCALE CSS px
// per model px times 1, 2 or 3, nearest texels, no antialiasing) and centred in the square: upscaling the 1x render would keep its dropped texels, since
// an iso face is 0.71x as wide on screen as in texels and a 1:1 render skips every third column (eyes vanished).
//   CHROME_PATH=... node tools/icons/iso/build.mjs [id ...]
// The 1x size is the CSS size the website shows (SIZE, 32 px); copy ui/icons/iso/png/* to the website's
// public/images/ui/iso/.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { Model } from '../../da/kit.mjs';
import { ICONS } from './icons.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
const OUT = path.join(ROOT, 'ui/icons/iso');
const SIZE = 32, SCALE = 1.3, TARGET = [0, 8, 0];
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(ICONS);
fs.mkdirSync(path.join(OUT, 'png'), { recursive: true });

const { chromium } = await import(pathToFileURL(path.join(ROOT, 'node_modules/playwright/index.mjs')).href);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: SIZE * 3, height: SIZE * 3 } });
page.on('pageerror', (e) => { console.error('page error', e.message); process.exitCode = 1; });
await page.goto(pathToFileURL(path.join(ROOT, 'tools/icons/iso/render.html')).href);
await page.waitForFunction(() => window.ICON);

for (const id of ids) {
  const icon = ICONS[id]; if (!icon) throw new Error(`unknown icon ${id}`);
  const b = new Model(`icon_${id}`, { kind: 'ui-icon', status: 'final', texelsPerBlock: 16, title: icon.title });
  icon.build(b);
  const { bbmodel, texPng, glowPng } = b.build();
  fs.writeFileSync(path.join(OUT, `${id}.bbmodel`), JSON.stringify(bbmodel, null, 1) + '\n');
  fs.writeFileSync(path.join(OUT, `${id}_glowmask.png`), glowPng);
  const glowmask = `data:image/png;base64,${glowPng.toString('base64')}`;
  const shot = (k, shift) => page.evaluate((o) => window.ICON.render(o), { model: bbmodel, glowmask, size: SIZE * k, scale: SCALE * k, target: TARGET, shift });
  // a probe at 3x finds the drawing's box, then every density is shifted by the same CSS amount to centre it
  const probe = path.join(OUT, 'png', `${id}.probe.png`);
  fs.writeFileSync(probe, Buffer.from((await shot(3, [0, 0])).split(',')[1], 'base64'));
  const [w, h, x, y] = execFileSync('magick', [probe, '-format', '%@', 'info:']).toString().match(/\d+/g).map(Number);
  fs.rmSync(probe);
  const shift = [(x + w / 2 - SIZE * 1.5) / 3, (y + h / 2 - SIZE * 1.5) / 3];
  const files = [];
  for (const k of [1, 2, 3]) {
    const url = await shot(k, shift.map((v) => v * k));
    const f = path.join(OUT, 'png', k === 1 ? `${id}.png` : `${id}@${k}x.png`);
    fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
    execFileSync('magick', [f, '-strip', f]);
    files.push(f);
  }
  const one = files[0];
  const trim = execFileSync('magick', [one, '-format', '%@', 'info:']).toString();
  console.log(`${id}: ${bbmodel.elements.length} elements, drawn box ${trim}`);
}
await browser.close();
