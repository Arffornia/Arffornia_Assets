#!/usr/bin/env node
// Pictures of the page itself, headless. node c5_shots.mjs <page.html> <outdir> <shots.json|name...>
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const [page, out, spec] = process.argv.slice(2), shots = JSON.parse(fs.existsSync(spec) ? fs.readFileSync(spec, 'utf8') : spec); fs.mkdirSync(out, { recursive: true });
const br = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist', '--force-color-profile=srgb'] });
const pg = await br.newPage({ viewport: { width: 1280, height: 900 } }), bad = []; pg.on('pageerror', (e) => bad.push(e.message)); pg.on('console', (m) => { if (/error|warn/i.test(m.type())) bad.push(m.text().slice(0, 600)); }); pg.on('request', (q) => { if (/^https?:/.test(q.url())) bad.push('request ' + q.url()); });
await pg.addInitScript(() => { window.SHOT = true; }); await pg.goto('file://' + path.resolve(page)); await pg.waitForFunction(() => window.FUSEE?.ready, null, { timeout: 30000 }).catch(async (e) => { console.log(bad.slice(0, 5), await pg.evaluate(() => document.querySelector('#err')?.textContent)); throw e; });
await pg.addStyleTag({ content: 'footer,#panel,#cam,#hud{display:none!important}body.hudshot #hud{display:grid!important;transition:none!important}body.hudshot #cam:not([hidden]){display:flex!important}' });
for (const s of shots) { const [w, h] = s.size || [1280, 900]; await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(60); const u = await pg.evaluate((o) => { document.body.classList.toggle('hudshot', !!o.hud); return window.FUSEE.snap(o); }, s); if (s.hud) { await pg.screenshot({ path: path.join(out, s.name + '.jpg'), type: 'jpeg', quality: 90 }); continue; } fs.writeFileSync(path.join(out, s.name + '.jpg'), Buffer.from(u.split(',')[1], 'base64')); }
console.log(JSON.stringify(await pg.evaluate(() => ({ ...window.FUSEE.info(), quads: window.FUSEE.quads() })))); for (const e of [...new Set(bad)].slice(0, 6)) console.log('!', e); await br.close();
