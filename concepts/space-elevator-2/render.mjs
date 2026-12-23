#!/usr/bin/env node
// Space Elevator tower concepts: build, lint, export and render.
//   node concepts/space-elevator-2/render.mjs <id|all> [quick|final|build] [--clip c --t s --yaw d --pitch p --dist b --ty b --dusk]
// Writes concepts/space-elevator-2/models/<id>.bbmodel and renders/<id>/: three angles, ground view, launch strip, grades.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { Model } from '../../tools/da/kit.mjs';
import { lintModel } from '../../tools/lint/checks.mjs';
import { openViewer } from './stage/driver.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '../..');
const args = process.argv.slice(2), which = args[0] || 'all', mode = args[1] && !args[1].startsWith('--') ? args[1] : 'quick';
const opt = (k, d) => { const i = args.indexOf(k); return i < 0 ? d : isNaN(Number(args[i + 1])) ? args[i + 1] : Number(args[i + 1]); };
const ids = fs.readdirSync(path.join(HERE, 'candidates')).map((f) => f.replace('.mjs', '')).filter((f) => which === 'all' || f.startsWith(which));
const magick = (...a) => execFileSync('magick', a), rules = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/lint/rules.json'), 'utf8'));
const v = mode === 'build' ? null : await openViewer({ page: 'concepts/space-elevator-2/stage/stage.html' });
try {
  for (const id of ids) {
    const mod = await import(path.join(HERE, 'candidates', `${id}.mjs`)), b = new Model(id, { kind: 'machine', status: 'concept', texelsPerBlock: 16, tier: 1, joints: {}, ...mod.meta });
    mod.build(b); b.meta = { ...b.meta, ...mod.meta }; const { bbmodel, atlas } = b.build();
    fs.mkdirSync(path.join(HERE, 'models'), { recursive: true }); fs.writeFileSync(path.join(HERE, 'models', `${id}.bbmodel`), JSON.stringify(bbmodel));
    console.log(`${id}: ${bbmodel.elements.length} cubes, atlas ${atlas}`);
    // the lint compares every pair of cubes: minutes on a tower, so only on request
    if (args.includes('--lint')) { const res = lintModel(bbmodel, rules, { id }), by = {}; for (const f of (res.findings || res)) if (f.level === 'error') (by[f.check] ||= []).push(f.msg); for (const [k, m] of Object.entries(by)) { console.log(`   ${k} ${m.length}`); for (const x of m.slice(0, 12)) console.log(`      ${x.slice(0, 190)}`); } }
    if (!v) continue;
    const S = mod.meta.shots, out = path.join(HERE, 'renders', id), tmp = path.join(ROOT, 'out/space-elevator-2', id); for (const d of [out, tmp]) fs.mkdirSync(d, { recursive: true });
    const shot = async (o, times, name, dir = tmp) => { const r = await v.render({ model: bbmodel, anim: 'idle', yaw: S.yaw, pitch: 9, dist: S.dist, target: [S.tx || 0, S.ty, 0], size: [900, 1200], players: [[1.2, 11.6, 200], [4.4, 11.8, 170], [-7, 13.5, 140]], sun: S.yaw - 52, ...o }, times); return r.frames.map((f, i) => { const p = path.join(dir, `${name}${times.length > 1 ? `_${i}` : ''}.png`); fs.writeFileSync(p, f); return p; }); };
    const jpg = (src, name, ...x) => magick(...[].concat(src), ...x, '-quality', '90', path.join(out, `${name}.jpg`));
    if (mode === 'quick') {
      const t = String(opt('--t', S.idle ?? 1)).split(',').map(Number), f = await shot({ anim: opt('--clip', 'idle'), yaw: opt('--yaw', S.yaw), pitch: opt('--pitch', 9), dist: opt('--dist', S.dist), target: [opt('--tx', S.tx || 0), opt('--ty', S.ty), opt('--tz', 0)], dusk: args.includes('--dusk'), size: [opt('--w', 800), opt('--h', 1000)] }, t, 'q');
      magick(...f, '+append', '-quality', '88', path.join(tmp, `${opt('--name', 'quick')}.jpg`)); continue;
    }
    const big = { size: [1350, 1800] }, it = [S.idle ?? 1];
    if (!args.includes('--strip')) {
      for (const [n, yaw, pitch] of [['front', S.yaw, 9], ['side', S.yaw + 100, 14], ['back', S.yaw + 205, 20]]) jpg(await shot({ ...big, yaw, pitch, sun: yaw - 52 }, it, n), `angle-${n}`);
      jpg(await shot({ size: [1500, 1700], fov: S.gfov || 74, eye: S.eye || [7, 1.62, 27], target: S.look || [0, 25, 0], sun: -30 }, it, 'ground'), 'ground');
      jpg(await shot({ size: [1600, 1000], fov: 42, yaw: 9, pitch: 13, dist: 25, target: [0.4, 4.4, 3], sun: -30 }, it, 'dock'), 'delivery');
    }
    const strip = await shot({ size: [620, 1200], dusk: true, anim: 'launch_stage', pitch: 5, dist: S.sdist || S.dist * 1.2, target: [S.tx || 0, S.sty || S.ty * 1.1, 0], ...(S.strip || {}) }, S.stage, 'strip');
    jpg(strip, 'launch-strip', '+append');
    const g = []; for (const [i, c] of ['launch', 'launch_goal', 'launch_stage'].entries()) g.push(...await shot({ size: [1000, 1250], dusk: true, anim: c, pitch: 5, dist: S.sdist || S.dist * 1.2, target: [S.tx || 0, S.sty || S.ty * 1.1, 0], ...(S.strip || {}) }, [S.peak[i]], `grade_${c}`));
    jpg(g, 'launch-grades', '+append');
    console.log(`  rendered ${id}`);
  }
} finally { await v?.close(); }
