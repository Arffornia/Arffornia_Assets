#!/usr/bin/env node
// Vessel and press concepts: build a candidate, lint it, render it. Models are derived files (out/vessel-press/).
//   node concepts/vessel-press/render.mjs <id|all> [quick|judge|sides|final] [--t s] [--yaw d] [--pitch d]
// sides: hero, back, left and right at the same angles for every version of a machine, plus the strip.
// quick: 4 frames of the loop from two sides. judge: one neutral board per candidate. final: hero, plan views, strip, GIF.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { Model } from '../../tools/da/kit.mjs';
import { lintModel } from '../../tools/lint/checks.mjs';
import { openViewer } from '../../tools/view/driver.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '../..'), OUT = path.join(ROOT, 'out/vessel-press');
const args = process.argv.slice(2), which = args[0] || 'all', mode = args[1] && !args[1].startsWith('--') ? args[1] : 'quick';
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? Number(args[i + 1]) : d; };
const ids = fs.readdirSync(path.join(HERE, 'candidates')).map((f) => f.replace('.mjs', '')).filter((f) => which === 'all' || which.split(',').some((w) => f === w || f.startsWith(`${w}_`)));
const magick = (...a) => execFileSync('magick', a);
const load = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
// the two accepted machines, from their own branches
function reference(id, ref) { const f = path.join(OUT, 'ref', `${id}.bbmodel`); if (!fs.existsSync(f)) { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, execFileSync('git', ['show', `${ref}:concepts/pix/${id}/${id}.bbmodel`], { cwd: ROOT, maxBuffer: 1 << 28 })); } return load(f); }

const refs = which === 'ref' ? [['smelter_beehive_s1', 'origin/main'], ['assembler', 'origin/feat/assembler-c3-model']] : [];
const v = await openViewer({ page: 'concepts/vessel-press/stage/stage.html' });
try {
  for (const [id, ref] of refs) {
    const m = reference(id, ref), [fx, fz] = m.arffornia.footprint, H = m.arffornia.height, S = Math.max(fx, fz, H + 0.6), it = [{ model: m, anim: 'working' }], off = [(fx % 2) / 2, (fz % 2) / 2], p = [{ at: [fx / 2 + 0.95, -fz / 2 + 0.7], yaw: 25 }], dir = path.join(OUT, 'ref');
    const go = async (o, t, n) => { const r = await v.render({ items: it, floorOffset: off, target: [0.45, H * 0.4, 0], yaw: 28, pitch: 24, dist: S * 2.15 + 1.6, players: p, sun: -22, ...o }, t); return r.frames.map((f, i) => { const q = path.join(dir, `${id}_${n}${i}.png`); fs.writeFileSync(q, f); return q; }); };
    const a = await go({ size: [1100, 850] }, [1.5], 'hero'), c = await go({ size: [1100, 850], yaw: 208, sun: 158, players: [] }, [3], 'back'), s = await go({ size: [550, 460], players: [] }, [0.5, 1.8, 3.1, 4.4], 'strip');
    magick('(', ...a, ...c, '+append', '-resize', '2200x', ')', '(', ...s, '+append', '-resize', '2200x', ')', '-append', '-resize', '1600x', '-quality', '90', path.join(dir, `${id}_judge.jpg`));
  }
  for (const id of ids) {
    const mod = await import(path.join(HERE, 'candidates', `${id}.mjs`));
    const b = new Model(id, { kind: 'machine', status: 'mock', texelsPerBlock: 16, tier: 1, ...mod.meta }); const declared = Object.keys(mod.meta); mod.build(b); for (const k of declared) if (!(k in mod.meta)) delete b.meta[k]; b.meta = { ...b.meta, ...mod.meta };
    const { bbmodel } = b.build(); const dir = path.join(OUT, id); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, `${id}.bbmodel`), JSON.stringify(bbmodel));
    const rules = load(path.join(ROOT, 'tools/lint/rules.json')), res = lintModel(bbmodel, rules, { id }), fnd = (res.findings || res).filter((f) => f.level === 'error');
    const by = {}; for (const f of fnd) (by[f.check] ||= []).push(f.msg);
    console.log(`${id}: ${bbmodel.elements.length} cubes, ${fnd.length} lint errors`, Object.entries(by).map(([k, m]) => `${k} ${m.length}`).join(', '));
    if (args.includes('--lint')) { const seen = new Set(); for (const [k, m] of Object.entries(by)) for (const x of m) { const key = k + x.replace(/#\d+/g, '').replace(/ \(.*|by .*/, ''); if (!seen.has(key)) { seen.add(key); console.log(`   ${k}: ${x.slice(0, 170)}`); } } }
    const [fx, fz] = mod.meta.footprint, H = mod.meta.height, anim = args.includes('--clip') ? args[args.indexOf('--clip') + 1] : 'working', L = bbmodel.animations.find((a) => a.name === anim).length, S = Math.max(fx, fz, H + 0.6);
    const off = [(fx % 2) / 2, (fz % 2) / 2], shots = mod.meta.shots, me = { model: bbmodel, anim }, hero = mod.meta.hero || {};
    const base0 = hero.player ? -35 : 25;
    const base = { items: [me], floorOffset: off, target: [hero.tx ?? 0.45, H * 0.4, 0], yaw: hero.yaw ?? 28, pitch: hero.pitch ?? 24, dist: hero.dist ?? S * 2.15 + 1.6, players: [{ at: hero.player || [fx / 2 + 0.95, -fz / 2 + 0.7], yaw: base0 }] };
    const shot = async (o, times, name) => { const r = await v.render({ size: [900, 750], ...base, ...o }, times); return r.frames.map((f, i) => { const p = path.join(dir, `${name}${times.length > 1 ? `_${i}` : ''}.png`); fs.writeFileSync(p, f); return p; }); };
    if (mode === 'quick') {
      const y = opt('--yaw', base.yaw), p = opt('--pitch', base.pitch), T = args.includes('--t') ? [opt('--t')] : shots.slice(0, 2);
      const a = await shot({ yaw: y, pitch: p }, T, 'q'), c = await shot({ yaw: y + 180, pitch: p, players: [] }, [shots[2]], 'qb');
      magick(...a, ...c, '+append', '-resize', '2000x', path.join(dir, 'quick.jpg'));
    }
    if (mode === 'sides') {
      base.yaw = opt('--yaw', base.yaw); const t = [shots[hero.shot ?? 0]], big = { size: [1100, 850] };
      await shot({ ...big, sun: base.yaw - 50 }, t, 'hero');
      for (const [name, yaw] of [['back', base.yaw + 180], ['left', -80], ['right', 80]]) await shot({ ...big, yaw, sun: yaw - 50, players: [] }, t, name);
      const strip = await shot({ size: [550, 460], players: [], dist: base.dist * 0.93 }, args.includes('--t') ? [...shots, opt('--t')] : shots, 'strip'); magick(...strip, '+append', '-quality', '90', path.join(dir, 'strip.jpg'));
    }
    if (mode === 'judge' || mode === 'final') {
      const a = await shot({ size: [1100, 850], sun: base.yaw - 50 }, [shots[hero.shot ?? 0]], 'hero');
      const strip = await shot({ size: [550, 460], players: [], dist: base.dist * 0.93 }, shots, 'strip');
      const back = await shot({ size: [1100, 850], yaw: base.yaw + 180, sun: base.yaw + 130, players: [] }, [shots[1]], 'back');
      magick('(', ...a, ...back, '+append', '-resize', '2200x', ')', '(', ...strip, '+append', '-resize', '2200x', ')', '-append', '-resize', '1600x', '-quality', '90', path.join(dir, 'judge.jpg'));
      magick(...strip, '+append', '-quality', '90', path.join(dir, 'strip.jpg'));
    }
    if (mode === 'final') {
      // front, side and back on one ruler: the same metres per pixel, next to a player and the accepted Smelter
      const sm = reference('smelter_beehive_s1', 'origin/main'), t = shots[hero.shot ?? 0], W = 11;
      for (const [name, yaw] of [['front', 0], ['side', 90], ['back', 180]]) {
        const w = name === 'side' ? fz : fx, s = name === 'back' ? -1 : 1, x = -(W / 2) + 0.6 + w / 2, px = x + w / 2 + 0.8, rx = px + 0.8 + 1.5, pos = (q) => (name === 'side' ? [0, -q] : [s * q, 0]);
        const it = [{ ...me, at: pos(x), t }, { model: sm, anim: 'working', at: pos(rx), t: 1.5 }];
        const r = await v.render({ size: [1320, 540], items: it, players: [{ at: pos(px), yaw }], ortho: 4.5, target: [0, 1.95, 0], yaw, pitch: 0.01, sun: yaw - 35, floorOffset: [0, 0] }, [t]); fs.writeFileSync(path.join(dir, `${name}.png`), r.frames[0]);
      }
      const n = Math.round(L * 15), fr = await v.render({ ...base, size: [720, 600], players: [] }, [...Array(n).keys()].map((k) => k / 15)); const tmp = path.join(dir, 'frames'); fs.mkdirSync(tmp, { recursive: true });
      fr.frames.forEach((f, i) => fs.writeFileSync(path.join(tmp, `f${String(i).padStart(3, '0')}.png`), f));
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '15', '-i', path.join(tmp, 'f%03d.png'), '-vf', 'split[a][b];[a]palettegen=max_colors=160[p];[b][p]paletteuse=dither=none', '-loop', '0', path.join(dir, 'loop.gif')]); fs.rmSync(tmp, { recursive: true });
    }
  }
} finally { await v.close(); }
