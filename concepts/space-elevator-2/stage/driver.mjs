// tools/view/driver.mjs on the GPU: these scenes take minutes a frame in software. SOFT=1 goes back to SwiftShader.
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png' };

// o.page: another stage page exposing window.VIEW (tools/wardrobe/stage.html)
export async function openViewer(o = {}) {
  const server = http.createServer((req, res) => {
    const p = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: [...(process.env.SOFT ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=gl-egl', '--enable-gpu']), '--ignore-gpu-blocklist', '--force-color-profile=srgb'] });
  return {
    async render(ro, times = [undefined]) {
      const pg = await browser.newPage({ viewport: { width: ro.size[0], height: ro.size[1] }, deviceScaleFactor: 1 });
      pg.on('pageerror', (e) => console.error('page error:', e.message));
      await pg.goto(`${base}/${o.page || 'tools/view/view.html'}`); await pg.waitForFunction(() => window.VIEW);
      const info = await pg.evaluate((oo) => window.VIEW.init(oo), ro);
      const out = [];
      for (const t of times) out.push(Buffer.from((await pg.evaluate((tt) => window.VIEW.frame(tt), t)).split(',')[1], 'base64'));
      await pg.close();
      return { info, frames: out };
    },
    async close() { await browser.close(); server.close(); },
  };
}
