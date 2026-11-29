// node render-scene.cjs <variant> <outdir> <fps> [w h] [onlyT]
// Composes the hero scene (scene.html + factory.js) from the sprite frames in <sprites> and writes one PNG per frame.
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const ROOT = path.resolve(__dirname, '../../..');
const { chromium } = require(path.join(ROOT, 'node_modules/playwright'));
(async () => { const [v, out, fps, w = '1500', h = '780', only] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 800, height: 600 } }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log('console', m.text()));
  const q = new URLSearchParams({ v, w, h }); if (process.env.SPRITES) q.set('sprites', pathToFileURL(path.resolve(process.env.SPRITES)).href + '/');
  await p.goto(`${pathToFileURL(path.join(__dirname, 'scene.html')).href}?${q}`);
  await p.waitForFunction(() => document.title === 'ready', null, { timeout: 60000 });
  const L = await p.evaluate(() => window.__F.L); const ts = only != null ? [+only] : Array.from({ length: L * +fps }, (_, i) => i / +fps);
  let i = 0; for (const t of ts) { const url = await p.evaluate((t) => window.__frame(t), t); fs.writeFileSync(`${out}/f${String(i++).padStart(3, '0')}.png`, Buffer.from(url.split(',')[1], 'base64')); }
  console.log(i, 'frames, L =', L); await b.close(); })();
