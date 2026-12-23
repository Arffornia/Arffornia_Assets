#!/usr/bin/env node
// Uses the page as a visitor does (no test hook): clicks, pictures of the whole window, frames per second. node c5_live.mjs <page.html> <outdir>
import { chromium } from 'playwright';
import path from 'node:path';
const [page, out] = process.argv.slice(2), bad = [];
const br = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const pg = await br.newPage({ viewport: { width: 1600, height: 900 } }); pg.on('pageerror', (e) => bad.push(e.message)); pg.on('console', (m) => { if (/error|warn/i.test(m.type())) bad.push(m.text().slice(0, 400)); }); pg.on('request', (q) => { if (/^https?:/.test(q.url())) bad.push('request ' + q.url()); });
await pg.goto('file://' + path.resolve(page)); await pg.waitForFunction(() => window.FUSEE?.ready, null, { timeout: 60000 });
const fps = (label, ms = 3000) => pg.evaluate((ms) => new Promise((ok) => { const d = []; let last = performance.now(); const t0 = last, f = (n) => { d.push(n - last); last = n; if (n - t0 < ms) requestAnimationFrame(f); else { d.sort((a, b) => a - b); ok({ fps: +(d.length / (ms / 1000)).toFixed(1), worst5: +d[Math.floor(d.length * 0.95)].toFixed(1), quality: window.FUSEE.S.q }); } }; requestAnimationFrame(f); }), ms).then((r) => console.log(label, JSON.stringify(r)));
const shot = (n) => pg.screenshot({ path: path.join(out, n + '.jpg'), type: 'jpeg', quality: 88 }), click = (s) => pg.click(s);
await pg.waitForTimeout(1500); await fps('idle'); await shot('live0');
await click('#cust'); await pg.waitForTimeout(500); await pg.click('#swatches .sw:nth-child(1) button:nth-of-type(4)'); await pg.click('#swatches .sw:nth-child(2) button:nth-of-type(2)'); await pg.click('#emblems button:nth-child(5)'); await pg.fill('#tname', 'LYNX'); await pg.waitForTimeout(800); await shot('live1'); await click('#cust');
await click('#old'); await pg.waitForTimeout(1500); await shot('live2'); await fps('with c4'); await click('#old');
await click('[data-sky="1"]'); await click('#snd'); await click('[data-g="2"]'); await pg.waitForTimeout(9500); await fps('ignition'); await shot('live3'); await pg.waitForTimeout(3000); await fps('ascent'); await pg.waitForTimeout(8000); await fps('return'); await shot('live4'); await click('#stop');
await pg.setViewportSize({ width: 390, height: 800 }); await pg.waitForTimeout(800); await shot('live5'); await click('#cust'); await pg.waitForTimeout(300); await shot('live6');
for (const e of [...new Set(bad)].slice(0, 8)) console.log('!', e); await br.close();
