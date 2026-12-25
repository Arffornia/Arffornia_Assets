// Still pictures of the detector. TMP_DET=<dir> [N=72] node render.mjs <jobs.json>, through run.sh (memory limit).
// jobs: { "models": { "id": "file.bbmodel" }, "scenes": { "name": { put, rays, cam, size, ... } } }. A model may carry `pose`, see stage.js.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { made, slim } from './world.mjs';
const here = import.meta.dirname, lib = process.env.LIB || path.resolve(here, '../..'), req = createRequire(path.join(lib, 'package.json')), { build } = req('esbuild'), { chromium } = req('playwright');
const withGlow = (f) => { const m = JSON.parse(fs.readFileSync(f, 'utf8')), g = f.replace(/\.bbmodel$/, '_glowmask.png'); return { ...m, glow: fs.existsSync(g) && `data:image/png;base64,${fs.readFileSync(g).toString('base64')}` }; };
const N = +(process.env.N || 72), tmp = process.env.TMP_DET, out = path.join(tmp, 'img'); fs.mkdirSync(out, { recursive: true });
const { models, scenes } = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), only = process.argv[3] && new RegExp(process.argv[3]);
const all = Object.fromEntries([...Object.entries(made).map(([k, m]) => [k, slim(m)]), ...Object.entries(models).map(([k, f]) => [k, slim(withGlow(f))])]);
const jobs = Object.entries(scenes).filter(([n]) => !only || only.test(n)), ids = [...new Set(jobs.flatMap(([, s]) => s.put.map((p) => p.id)))];
const r = await build({ entryPoints: [path.join(here, 'stage.js')], bundle: true, format: 'esm', target: 'es2022', write: false, alias: { three: path.join(lib, 'node_modules/three') } });
const font = fs.readFileSync(path.join(here, 'fonts/ChakraPetch-Bold.ttf')).toString('base64');
fs.writeFileSync(path.join(tmp, 'stage.html'), `<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:"Chakra Petch";font-weight:700;src:url(data:font/ttf;base64,${font})}</style><body>${ids.map((id) => `<script type="application/json" id="m:${id}">${JSON.stringify(all[id]).replaceAll('<', '\\u003c')}</script>`).join('')}<script type="module">${r.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script>`);
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/etc/profiles/per-user/brian/bin/google-chrome-stable', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] }), p = await b.newPage();
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('CON', m.text()));
await p.goto(`file://${tmp}/stage.html`); await p.waitForSelector('body[data-ready]', { timeout: 60000, state: 'attached' });
for (const [n, s] of jobs) { const t = Date.now(), [w, h] = s.size || [1200, 900], u = await p.evaluate(([s, w, h, N]) => window.still(s, w, h, N), [s, w, h, N]); fs.writeFileSync(path.join(out, `${n}.png`), Buffer.from(u.split(',')[1], 'base64')); console.log(n, ((Date.now() - t) / 1000).toFixed(1), 's'); }
await b.close();
