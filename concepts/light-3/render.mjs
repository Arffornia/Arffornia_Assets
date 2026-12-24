// TMP_LUM=<dir> [N=72] node render.mjs [shape | name...]: pictures as png into $TMP_LUM/img. Run it with run.sh
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
import { info, models } from './base.mjs'; import { SCENES, SHAPES } from './scenes.mjs';
const here = import.meta.dirname, lib = process.env.LIB || path.resolve(here, '../../../wt-assets-atelier'), req = createRequire(path.join(lib, 'package.json')), { build } = req('esbuild'), { chromium } = req('playwright');
const N = +(process.env.N || 72), want = process.argv.slice(2), tmp = process.env.TMP_LUM, out = path.join(tmp, 'img'); fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(tmp, 'info.json'), JSON.stringify(info, null, 1));
const shapes = want[0] === 'shape', jobs = shapes ? [] : Object.entries(SCENES).filter(([n]) => !want.length || want.some((q) => new RegExp(`^${q}`).test(n))), all = models(), ids = [...new Set([...jobs.map(([, s]) => s), ...(shapes ? Object.values(SHAPES).flat() : [])].flatMap((s) => s.put.map((p) => p.id)))];
const r = await build({ entryPoints: [path.join(here, 'stage.js')], bundle: true, format: 'esm', target: 'es2022', write: false, alias: { three: path.join(lib, 'node_modules/three') } });
const font = fs.readFileSync(path.join(here, 'fonts/ChakraPetch-Bold.ttf')).toString('base64');
fs.writeFileSync(path.join(tmp, 'stage.html'), `<!DOCTYPE html><meta charset="utf-8"><style>@font-face{font-family:"Chakra Petch";font-weight:700;src:url(data:font/ttf;base64,${font})}</style><body>${ids.map((id) => `<script type="application/json" id="m:${id}">${JSON.stringify(all[id]).replaceAll('<', '\\u003c')}</script>`).join('')}<script type="module">${r.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script>`);
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH || '/etc/profiles/per-user/brian/bin/google-chrome-stable', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] }), p = await b.newPage(), save = (n, u) => fs.writeFileSync(path.join(out, `${n}.png`), Buffer.from(u.split(',')[1], 'base64'));
p.on('pageerror', (e) => console.log('ERR', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('CON', m.text()));
await p.goto(`file://${tmp}/stage.html`); await p.waitForSelector('body[data-ready]', { timeout: 60000, state: 'attached' });
if (shapes) for (const [n, list] of Object.entries(SHAPES)) for (const [i, s] of list.entries()) save(`shape_${n}_${'abcd'[i]}`, await p.evaluate((q) => window.shape(q, 700, 700), s));
for (const [n, s] of jobs) { const t = Date.now(), [w, h] = s.size || [1200, 1000], k = N < 30 ? 0.6 : 1; save(n, await p.evaluate(([s, w, h, N]) => window.still(s, w, h, N), [s, Math.round(w * k), Math.round(h * k), N])); console.log(n, ((Date.now() - t) / 1000).toFixed(1), 's'); }
await b.close();
