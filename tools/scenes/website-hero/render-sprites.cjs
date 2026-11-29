// node render-sprites.cjs <bbmodel path> <outdir> <frames> <loopSeconds> [w h]
// Renders one model's 'working' animation through render/stage.html as transparent PNG frames.
// CAM (JSON) overrides the camera; CHROME_PATH picks the browser (Playwright's own chromium otherwise).
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const ROOT = path.resolve(__dirname, '../../..');
const { chromium } = require(path.join(ROOT, 'node_modules/playwright'));
(async () => {
  const [model, out, n, L, w = '1000', h = '800'] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: +w, height: +h } });
  p.on('pageerror', e => console.log('err', e.message));
  await p.goto(pathToFileURL(path.join(ROOT, 'render/stage.html')).href);
  await p.waitForFunction(() => window.STAGE, null, { timeout: 15000 }); if (process.env.CAM) await p.evaluate((c) => { window.__CAM = JSON.parse(c); }, process.env.CAM);
  await p.evaluate(async ([model, w, h]) => {
    const m = await (await fetch(model)).json();
    document.body.style.background = 'transparent'; document.documentElement.style.background = 'transparent';
    const cam = window.__CAM; return window.STAGE.init(Object.assign({ size: [w, h], model: 'm', models: { m }, transparent: true, margin: 1.05 }, cam ? { camera: cam } : {}));
  }, [pathToFileURL(path.resolve(model)).href, +w, +h]);
  for (let i = 0; i < +n; i++) {
    const url = await p.evaluate((t) => window.STAGE.renderFrame(t), (i / +n) * +L);
    fs.writeFileSync(`${out}/f${String(i).padStart(3, '0')}.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
  await b.close();
})();
