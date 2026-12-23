#!/usr/bin/env node
// Pictures of the ground modules at player eye height, before (c5) and after (c6). node c6_shots.mjs <outdir> <shots.json> [--esbuild bin]
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const HERE = path.dirname(new URL(import.meta.url).pathname), [out, spec] = process.argv.slice(2), shots = JSON.parse(fs.readFileSync(spec, 'utf8')), i = process.argv.indexOf('--esbuild'), js = path.resolve(HERE, '../../out/space-elevator-2/c6_view.js'); fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(path.dirname(js), { recursive: true });
execFileSync(i > 0 ? process.argv[i + 1] : 'esbuild', [path.join(HERE, 'c6_page/view.js'), '--bundle', '--format=iife', `--outfile=${js}`, '--log-level=warning'], { stdio: 'inherit' });
const br = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--use-angle=vulkan', '--enable-gpu', '--ignore-gpu-blocklist', '--force-color-profile=srgb'] }), pg = await br.newPage(), bad = new Set(); pg.on('pageerror', (e) => bad.add(e.message)); pg.on('console', (m) => { if (/error|warn/i.test(m.type())) bad.add(m.text().slice(0, 400)); });
try {
  await pg.setContent('<body></body>'); await pg.addScriptTag({ path: js }); const ids = new Set(shots.map((s) => s.id)); if (ids.has('c6')) ids.add('stage'); for (const id of ids) await pg.evaluate(([id, j]) => window.VIEW.load(id, j), [id, JSON.parse(fs.readFileSync(path.join(HERE, 'models', id !== 'c6' ? 'c5_rocket.bbmodel' : 'c6_ground.bbmodel'), 'utf8'))]);
  for (const s of shots) fs.writeFileSync(path.join(out, `${s.name}.jpg`), Buffer.from((await pg.evaluate((o) => window.VIEW.snap(o), s)).split(',')[1], 'base64'));
} finally { for (const e of bad) console.log('!', e); await br.close(); }
