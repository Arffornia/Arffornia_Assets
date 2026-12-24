#!/usr/bin/env node
// Frames of the assembly line. The stage draws at twice the size, magick brings it down.
//   node tools/scenes/assembly-line/render.mjs <outdir> --size 960x540 [--fps 20] [--theme night|day] [--view wide] [--room atelier] [--page '#161017']
//        [--camera '{"yaw":20}'] [--times 0,1,2] [--from 7.2] [--gpu]
import { chromium } from 'playwright';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..'), args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : d; };
const out = args[0], size = opt('size', '960x540').split('x').map(Number), ss = Number(opt('ss', 2)); fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' };
const server = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const gl = args.includes('--gpu') ? ['--use-angle=gl', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: [...gl, '--force-color-profile=srgb'] });
const pg = await browser.newPage({ viewport: { width: 64, height: 64 } }); pg.on('pageerror', (e) => console.error('page error', e.message)); pg.on('console', (m) => m.type() === 'error' && console.error(m.text()));
await pg.goto(`http://127.0.0.1:${server.address().port}/tools/scenes/assembly-line/stage.html`); await pg.waitForFunction(() => window.LINE);
const { T } = await pg.evaluate((o) => window.LINE.init(o), { size, ss, theme: opt('theme', 'night'), view: opt('view', 'wide'), room: opt('room'), page: opt('page'), camera: JSON.parse(opt('camera', '{}')) });
const fps = Number(opt('fps', 20)), n = Math.round(T * fps);
const times = opt('times') ? opt('times').split(',').map(Number) : Array.from({ length: n }, (_, i) => ((i / n) * T + Number(opt('from', 0))) % T);
const draw = async (t) => Buffer.from(await pg.evaluate((a) => window.LINE.frame(a), t), 'base64');
// a busy graphics card sometimes leaves an arm, a crate or the room out of one picture: keep a picture once it comes out the same twice in a row
let redrawn = 0;
const settled = async (t) => {
  let last = await draw(t);
  for (let i = 0; i < 6; i++) { const next = await draw(t); if (next.equals(last)) return next; last = next; redrawn++; }
  throw new Error(`the picture at ${t} s never came out the same twice`);
};
for (const [i, t] of times.entries()) fs.writeFileSync(path.join(out, `f${String(i).padStart(4, '0')}.png`), await settled(t));
if (redrawn) console.log(`${redrawn} pictures drawn again`);
await browser.close(); server.close(); console.log(`${times.length} frames in ${out}`);
