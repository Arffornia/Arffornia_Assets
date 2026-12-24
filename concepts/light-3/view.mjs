// TMP_LUM=<dir> node view.mjs <page.html>: the page wide and on a phone, checked for overflow, broken images and outside calls
import path from 'node:path'; import { createRequire } from 'node:module';
const lib = process.env.LIB || path.resolve(import.meta.dirname, '../../../wt-assets-atelier'), { chromium } = createRequire(path.join(lib, 'package.json'))('playwright'), b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/etc/profiles/per-user/brian/bin/google-chrome-stable' });
for (const [n, w] of [['desk', 1360], ['phone', 390]]) { const p = await b.newPage({ viewport: { width: w, height: 900 } }), ext = []; p.on('request', (r) => { if (!/^(file|data):/.test(r.url())) ext.push(r.url()); }); await p.goto('file://' + path.resolve(process.argv[2])); await p.waitForTimeout(600);
  console.log(n, await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, h: document.body.scrollHeight, broken: [...document.images].filter((i) => !i.naturalWidth).length, imgs: document.images.length })), ext); await p.screenshot({ path: `${process.env.TMP_LUM}/${n}.jpg`, type: 'jpeg', quality: 80, fullPage: true }); await p.close(); }
await b.close();
