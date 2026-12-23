#!/usr/bin/env node
// One phase of the model standard (docs/MODEL-PHASES.md), the same for machines, cosmetics and pets: build the model,
// run the checks that gate this phase and every earlier one, render the phase's contact sheet, and write
// out/<kind>/<id>/P<n>/ (sheet.png, phase.json, <id>.bbmodel to open in Blockbench, plus GIFs or GeckoLib files).
// A ledger of every phase's status is kept next to the source (<id>.phases.json) so progress shows in git.
//   node tools/pix/phase.mjs <machine|cosmetic|pet> <id> <P0..P6> [--concept <png>] [--ingame <png>]
//   node tools/pix/phase.mjs <kind> <id> <Pn> --review <score 0-10 | keep | maybe | no> --by <who> --notes "..." [--build <hash>]
//     (--build: the build the reviewer saw, when recording a review of an earlier build)
//   node tools/pix/phase.mjs <kind> <id> <Pn> --extend <loops> --by <who> --notes "why"   (reopen a blocked phase)
// Renders are headless (SwiftShader Chromium): set CHROME_PATH on NixOS, never open a window.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { openViewer } from '../view/driver.mjs';
import { checkVisibility } from './visibility.mjs';
import { lintModel } from '../lint/checks.mjs';
import { toGeckoLib } from './geckolib.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
export const PASS_SCORE = 7, MAX_LOOPS = 3;
export const PHASES = {
  P0: { name: 'concept', reviewer: 'brian' },
  P1: { name: 'blockout', reviewer: 'claude' },
  P2: { name: 'shape', reviewer: 'claude' },
  P3: { name: 'texture', reviewer: 'claude' },
  P4: { name: 'rig and animation', reviewer: 'claude' },
  P5: { name: 'in game', reviewer: 'claude' },
  P6: { name: 'Brian review', reviewer: 'brian' },
};
const SRC = { machine: 'machines', cosmetic: 'cosmetics', pet: 'pets' };

// The phase from which a lint check gates. A later phase still runs it: a texture pass must not break the fit.
const GATE = {
  meta: 1, bones: 1, export: 1, mixel: 1, envelope: 1, fit: 1, helmet: 1, face: 1, budget: 1, ability: 1,
  overlap: 1, floating: 1, stability: 1, footprint: 1, ports: 1, hidden: 1, cantilever: 1,
  relief: 2, process: 2,
  texel: 3, texture: 3, palette: 3, density: 3, detail: 3, zfight: 3, bare: 3,
  kinematics: 4, loop: 4, pivot: 4, dangle: 4, sweep: 4, thin: 4, belt: 4, drivetrain: 4, deploy: 4, gait: 4,
};
export function gateOf(f) {
  // a pet standing on its feet (or a flier's clearance) is shape; feet that slide while walking are motion
  if (f.check === 'gait' && /bind pose|under the ground|clearance/.test(f.msg)) return 1;
  if (f.check === 'detail' && /personality/.test(f.msg)) return 4;
  return GATE[f.check] ?? 1;
}

// Physics the machine lint proves (tools/lint/checks.mjs), applied to a wearable: parts that interpenetrate at rest
// or pass through each other while animating, and for a walking pet whether it stands (connected, centre of mass
// over its feet). The machine-only rules (block grid, ports, texel density, budget) stay out: the wardrobe lint has
// its own.
function wearablePhysics(bbmodel) {
  const meta = bbmodel.arffornia, walker = meta.kind === 'pet' && !(meta.gait || {}).flies;
  const keep = new Set(['overlap', 'sweep', 'zfight', ...(walker ? ['floating', 'stability'] : [])]);
  const rules = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/lint/rules.json'), 'utf8'));
  const res = lintModel(bbmodel, rules, { id: meta.id || bbmodel.name });
  return keepPhysics(res.findings || res, keep).map((f) => ({ ...f, source: 'physics' }));
}

// A worn item or a flier hangs from the player or the air, never the ground, so the lint sees it as one floating
// group at rest. "Coming loose" while animating then means a group that differs from a floating group at rest; the
// whole item moving as one is not a detach.
export function keepPhysics(findings, keep) {
  const key = (parts) => [...parts].sort().join('|');
  const atRest = new Set(findings.filter((f) => f.check === 'floating').map((f) => key(f.parts || [])));
  const wholeItem = (f) => f.check === 'sweep' && /come loose/.test(f.msg) && atRest.has(key(f.parts || []));
  return findings.filter((f) => (keep.has(f.check) && !wholeItem(f)) || (f.check === 'meta' && /waiver/.test(f.msg)));
}

async function build(kind, id) {
  if (kind === 'machine') {
    const { buildMachine } = await import('./build.mjs');
    const r = await buildMachine(id);
    // relief is a warning for the plain lint (older models predate it) and an error once a model goes through P2
    const findings = r.findings.map((f) => ({ ...f, ...(f.check === 'relief' ? { level: 'error' } : {}), source: 'lint' }));
    if (r.bare.share > 0.55) findings.push({ check: 'bare', level: 'error', source: 'lint', msg: `bare share ${r.bare.share.toFixed(2)} (Oritech 0.30-0.60, max 0.55): flattest ${r.bare.parts.slice(0, 5).map(([n, c]) => `${n} ${c.bare}/${c.tiles}`).join(', ')}.` });
    return { bbmodel: r.bbmodel, texPng: r.texPng, glowPng: r.glowPng, findings, stats: { elements: r.bbmodel.elements.length, bareShare: +r.bare.share.toFixed(2) }, look: r.mod.look || {} };
  }
  const { buildItem } = await import('../wardrobe/build.mjs');
  const r = await buildItem(id);
  const dir = path.join(ROOT, 'concepts/wardrobe', id);
  const findings = [...r.lint.findings.map((f) => ({ ...f, source: 'lint' })), ...wearablePhysics(r.bbmodel)];
  return { bbmodel: r.bbmodel, texPng: fs.readFileSync(path.join(dir, `${id}.png`)), glowPng: fs.readFileSync(path.join(dir, `${id}_glowmask.png`)), findings, stats: r.lint.stats };
}

function conceptImage(meta, override) {
  if (override) return path.resolve(override);
  if (!meta.concept) return null;
  const f = path.join(ROOT, 'out/concepts', `${meta.concept}.png`);
  return fs.existsSync(f) ? f : null;
}

// ------------------------------------------------------------------ renders
const LIGHT_BG = '#d8d8d6';
function viewsFor(kind, meta) {
  if (kind === 'machine') return [['south-east', 38, 24], ['north-east', 128, 24], ['north-west', 218, 24], ['south-west', 308, 24], ['top', 38, 80]];
  // yaw 180 looks at the face, 0 at the back
  return [['front', 180, 8], ['front three-quarter', 215, 16], ['side', 270, 4], ['back three-quarter', 35, 20], ['back', 0, 10], ['top', 180, 75]];
}

async function renderTiles(kind, model, glowmask, tiles) {
  const v = await openViewer(kind === 'machine' ? {} : { page: 'tools/wardrobe/stage.html' });
  const out = [];
  try {
    for (const t of tiles) {
      const r = await v.render(t.o, t.frames || [{ t: t.t ?? 0 }]);
      r.frames.forEach((buf, k) => out.push({ label: t.labels ? t.labels[k] : t.label, buf, scale: t.scale }));
    }
  } finally { await v.close(); }
  return out;
}

// the views the concept is compared in; a machine whose concept was drawn from another angle (meta.conceptView:
// [yaw, pitch], measured with concept-compare.mjs) is shown from that angle first
function conceptViews(kind, meta) {
  if (kind === 'machine') return [...(meta.conceptView ? [meta.conceptView] : []), [38, 24], [218, 24]];
  return meta.kind === 'pet' ? [[215, 16], [35, 20]] : meta.slot === 'back' ? [[35, 10], [325, 14]] : [[215, 12], [35, 16]];
}

function stageOpts(kind, meta, item, o) {
  const pet = meta.kind === 'pet';
  if (kind === 'machine') return { size: [420, 420], mode: 'hero', model: item.model, glowmask: item.glowmask, anim: (item.model.animations.find((a) => /^(working|idle)$/.test(a.name)) || item.model.animations[0] || {}).name, player: false, ...o };
  return { size: [420, 420], items: [{ ...item, anim: o.anim }], rig: pet ? null : 'wide', frame: pet ? undefined : 'item', zoom: pet ? 1.0 : 1.5, ...o };
}

function montage(tiles, file, cols, tmp) {
  const args = [];
  tiles.forEach((t, i) => {
    const f = path.join(tmp, `t${i}.png`); fs.writeFileSync(f, t.buf);
    if (t.scale) execFileSync('magick', [f, '-filter', 'point', '-resize', `${t.scale}x${t.scale}!`, f]);
    args.push('-label', t.label, f);
  });
  execFileSync('magick', ['montage', ...args, '-tile', `${cols}x`, '-geometry', '420x420+6+6', '-background', '#15181c', '-fill', '#e8e4de', '-pointsize', '16', file]);
}

async function renderPhase(n, kind, id, built, dir, opt) {
  const meta = built.bbmodel.arffornia || {};
  const glowmask = `data:image/png;base64,${built.glowPng.toString('base64')}`;
  const item = { model: built.bbmodel, glowmask };
  const views = viewsFor(kind, meta);
  const S = (o) => stageOpts(kind, meta, item, o);
  const machine = kind === 'machine', pet = meta.kind === 'pet', walker = pet && !(meta.gait || {}).flies;
  const tiles = [], extra = [], images = [];
  const concept = conceptImage(meta, opt.concept);
  const conceptTile = () => concept && { label: 'picked concept', buf: execFileSync('magick', [concept, '-resize', '420x420', 'png:-']) };
  const clay = machine ? { clay: true } : { clay: true, look: 'studio' };

  if (n === 0) {
    if (!concept) throw new Error(`no concept image: set meta.concept (out/concepts/<round>/<ref>.png) or pass --concept <png>`);
    fs.copyFileSync(concept, path.join(dir, 'concept.png')); images.push('concept.png');
    fs.copyFileSync(concept, path.join(dir, 'sheet.png'));
    return images;
  }
  const cv = conceptViews(kind, meta);
  const sil = machine ? { mode: 'silhouette', bg: ['#ffffff', '#ffffff'] } : { clay: 'silhouette', bg: LIGHT_BG };
  if (n === 1) {
    for (const [label, yaw, pitch] of views) tiles.push({ label: `clay, ${label}`, o: S({ ...clay, yaw, pitch }), t: 0 });
    // the silhouette in the concept's own two views, next to the concept: the first thing a blockout must match
    for (const [yaw, pitch] of cv) tiles.push({ label: `silhouette at the concept's view (${yaw}°)`, o: S({ ...sil, yaw, pitch }), t: 0 });
  } else if (n === 2) {
    for (const [yaw, pitch] of cv) tiles.push({ label: `clay at the concept's view (${yaw}°)`, o: S({ ...clay, yaw, pitch, bg: LIGHT_BG }), t: 0 });
    for (const [label, yaw, pitch] of views.filter(([l]) => /^(front|side|back|top|south-east|north-west)$/.test(l))) tiles.push({ label: `silhouette, ${label}`, o: S({ ...sil, yaw, pitch }), t: 0 });
  } else if (n === 3) {
    for (const [label, yaw, pitch] of views) tiles.push({ label, o: S({ yaw, pitch, ...(built.look || {}) }), t: 0 });
    if (!machine) for (const [yaw, pitch] of pet ? [[215, 16], [35, 20]] : [[215, 12], [35, 16]]) tiles.push({ label: `close-up (${yaw}°), concept light`, o: S({ yaw, pitch, bg: LIGHT_BG, zoom: pet ? 0.95 : 1.5 }), t: 0 });
    const bench = pet ? ['ars_starbuncle', 'ars_wixie'] : meta.slot ? [`sheet_${meta.slot}`] : [];
    for (const b of bench) { const f = path.join(ROOT, 'out/wardrobe/bench', `${b}.png`); if (fs.existsSync(f)) extra.push(f); }
  } else if (n === 4) {
    for (const an of built.bbmodel.animations) {
      const k = 6, times = Array.from({ length: k }, (_, i) => ({ t: (an.length * i) / k }));
      const walk = walker && an.name === meta.gait.anim;
      const o = machine ? S({ anim: an.name, yaw: 38, pitch: 24 }) : S({ anim: an.name, yaw: walk ? 270 : meta.slot === 'back' ? 35 : 215, pitch: walk ? 6 : 16, walk: walk ? meta.gait.speed : 0 });
      tiles.push({ o, frames: times, labels: times.map((f) => `${an.name} ${f.t.toFixed(2)} s`) });
    }
  } else if (n === 5) {
    // what a 1080p screen shows: the player is about 300 px tall at 5 m and 150 px at 10 m
    const o = machine ? { yaw: 38, pitch: 18, player: true, ...(built.look || {}) } : { rig: 'wide', frame: 'player', yaw: 205, pitch: 10, petAt: [14, 0, -4], zoom: 1.1 };
    const at = (size) => (machine ? S({ ...o, size: [size, size] }) : { ...S(o), size: [size, size], frame: 'player' });
    tiles.push({ label: 'about 5 m, true pixels', o: at(320), t: 0.3, scale: 420 });
    tiles.push({ label: 'about 10 m, true pixels', o: at(160), t: 0.3, scale: 420 });
    tiles.push({ label: 'about 20 m, true pixels', o: at(80), t: 0.3, scale: 420 });
    if (opt.ingame) { fs.copyFileSync(path.resolve(opt.ingame), path.join(dir, 'ingame.png')); images.push('ingame.png'); }
  } else if (n === 6) {
    for (const p of ['P3', 'P4', 'P5']) { const f = path.join(dir, '..', p, 'sheet.png'); if (fs.existsSync(f)) extra.push(f); }
  }
  if (n === 1 || n === 2 || n === 3) { const c = conceptTile(); if (c) tiles.unshift({ pre: c }); }

  const tmp = path.join(dir, '.tiles'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
  try {
    const pre = tiles.filter((t) => t.pre).map((t) => t.pre), jobs = tiles.filter((t) => !t.pre);
    const rendered = jobs.length ? [...pre, ...(await renderTiles(kind, item.model, glowmask, jobs))] : [];
    const sheet = path.join(dir, 'sheet.png');
    if (rendered.length) {
      montage(rendered, path.join(tmp, 'grid.png'), n === 4 ? 6 : 4, tmp);
      const parts = [path.join(tmp, 'grid.png'), ...extra.map((f) => { const g = path.join(tmp, path.basename(f)); execFileSync('magick', [f, '-resize', '1728x', '-background', '#15181c', '-gravity', 'center', '-extent', '1728x', g]); return g; })];
      execFileSync('magick', [...parts, '-background', '#15181c', '-gravity', 'center', '-append', sheet]);
    } else if (extra.length) execFileSync('magick', [...extra, '-resize', '1728x', '-background', '#15181c', '-append', sheet]);
    if (fs.existsSync(sheet)) images.push('sheet.png');
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }

  // moving images: a clay turntable for the blockout, the animation GIFs for the rig (reusing the item renderers)
  if (n === 1 && !machine) {
    const turn = Array.from({ length: 36 }, (_, k) => ({ yaw: 180 + (360 * k) / 36, t: 0 }));
    const frames = (await renderTiles(kind, item.model, glowmask, [{ o: S({ ...clay, size: [360, 360], pitch: 14 }), frames: turn, labels: turn.map(() => '') }])).map((f) => f.buf);
    images.push(path.basename(gif(frames, 12, path.join(dir, 'turntable.gif'))));
  }
  if (n === 4) {
    if (machine) for (const an of built.bbmodel.animations) {
      execFileSync('node', [path.join(ROOT, 'tools/pix/gif.mjs'), id, an.name], { stdio: 'inherit' });
      const g = path.join(ROOT, 'out/pix', id, `${an.name}.gif`); if (fs.existsSync(g)) { fs.copyFileSync(g, path.join(dir, `${an.name}.gif`)); images.push(`${an.name}.gif`); }
    } else {
      const { renderItem } = await import('../wardrobe/render.mjs');
      for (const f of await renderItem(id)) if (f.endsWith('.gif')) { fs.copyFileSync(f, path.join(dir, path.basename(f))); images.push(path.basename(f)); }
    }
  }
  return images;
}

function gif(frames, fps, file) {
  const tmp = `${file}.frames`; fs.mkdirSync(tmp, { recursive: true });
  frames.forEach((b, k) => fs.writeFileSync(path.join(tmp, `f${String(k).padStart(3, '0')}.png`), b));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(tmp, 'f%03d.png'), '-vf', 'split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=none', '-loop', '0', file]);
  fs.rmSync(tmp, { recursive: true, force: true });
  return file;
}

// ------------------------------------------------------------------ phase.json and the ledger
export function statusOf(p) {
  if (p.checks.errors > 0) return 'fail';
  const reviews = p.reviews || [], last = reviews[reviews.length - 1];
  // a review holds for the build it saw; a rebuild after a failed review is the next loop
  const max = p.maxLoops ?? MAX_LOOPS;
  if (last && last.build === p.build) return last.pass ? 'pass' : reviews.length >= max ? 'blocked' : 'revise';
  return reviews.length >= max ? 'blocked' : 'awaiting-review';
}
function parseReview(v, by, notes) {
  const word = { keep: 10, maybe: 5, no: 0 }[v];
  const score = word ?? Number(v);
  if (!Number.isFinite(score) || score < 0 || score > 10) throw new Error(`--review takes a score 0-10 or keep|maybe|no (got ${v})`);
  return { score, verdict: word !== undefined ? v : undefined, pass: word !== undefined ? v === 'keep' : score >= PASS_SCORE, by: by || 'claude-reviewer', notes: notes || '', date: new Date().toISOString() };
}

function writeLedger(kind, id, phase, p) {
  const f = path.join(ROOT, 'tools/pix', SRC[kind], `${id}.phases.json`);
  const L = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : { id, kind, standard: 'docs/MODEL-PHASES.md', phases: {} };
  const last = (p.reviews || []).at(-1);
  L.phases[phase] = { name: p.name, status: p.status, errors: p.checks.errors, warnings: p.checks.warnings, loops: (p.reviews || []).length, maxLoops: p.maxLoops ?? MAX_LOOPS, scores: (p.reviews || []).map((r) => r.score), score: last ? last.score : null, notes: last ? last.notes : null, build: p.build, date: p.date, ...(p.extensions ? { extensions: p.extensions } : {}) };
  L.phases = Object.fromEntries(Object.entries(L.phases).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(f, JSON.stringify(L, null, 1) + '\n');
}

export async function runPhase(kind, id, phase, opt = {}) {
  if (!SRC[kind]) throw new Error(`kind must be machine, cosmetic or pet (got ${kind})`);
  if (!PHASES[phase]) throw new Error(`phase must be one of ${Object.keys(PHASES).join(', ')} (got ${phase})`);
  const n = Number(phase.slice(1));
  const dir = path.join(ROOT, 'out', kind, id, phase); fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, 'phase.json');
  const prev = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;

  // a blocked phase reopened by whoever it escalated to: more loops, recorded with who and why
  if (opt.extend !== undefined) {
    if (!prev) throw new Error(`run ${phase} before extending it`);
    const n = Number(opt.extend); if (!(n > 0)) throw new Error('--extend takes a number of extra loops');
    prev.extensions = [...(prev.extensions || []), { loops: n, by: opt.by || 'coordinator', notes: opt.notes || '', date: new Date().toISOString() }];
    prev.maxLoops = (prev.maxLoops ?? MAX_LOOPS) + n; prev.status = statusOf(prev);
    fs.writeFileSync(file, JSON.stringify(prev, null, 1) + '\n'); writeLedger(kind, id, phase, prev);
    return prev;
  }
  if (opt.review !== undefined) {
    if (!prev) throw new Error(`run ${phase} before reviewing it`);
    prev.reviews = [...(prev.reviews || []), { ...parseReview(opt.review, opt.by, opt.notes), build: opt.build || prev.build }];
    prev.status = statusOf(prev);
    fs.writeFileSync(file, JSON.stringify(prev, null, 1) + '\n'); writeLedger(kind, id, phase, prev);
    return prev;
  }

  const built = await build(kind, id);
  fs.writeFileSync(path.join(dir, `${id}.bbmodel`), JSON.stringify(built.bbmodel, null, 1) + '\n');
  const meta = built.bbmodel.arffornia || {};
  if (kind === 'machine' && n >= 2 && opt.render !== false && (meta.process || []).length) {
    const glowmask = `data:image/png;base64,${built.glowPng.toString('base64')}`;
    const item = { model: built.bbmodel, glowmask };
    const { anim } = stageOpts(kind, meta, item, {});
    const vis = await checkVisibility(built.bbmodel, { glowmask, views: conceptViews(kind, meta), stage: { anim, t: 0 } });
    fs.writeFileSync(path.join(dir, 'visibility.json'), JSON.stringify(vis.stats, null, 1) + '\n');
    built.findings.push(...vis.findings.map((f) => ({ ...f, source: 'render' })));
  } else if (kind === 'machine' && n >= 2 && (meta.process || []).length) {
    // the gate needs renders: a --no-render run must not pass a phase it never checked
    built.findings.push({ check: 'process', level: 'error', parts: [], msg: 'process visibility was not checked (--no-render): run the phase with renders to gate it.', source: 'render' });
  }
  if (n === 5) {
    const g = path.join(dir, 'geckolib'); fs.mkdirSync(g, { recursive: true });
    const { geo, animation } = toGeckoLib(built.bbmodel, id);
    fs.writeFileSync(path.join(g, `${id}.geo.json`), JSON.stringify(geo, null, 1) + '\n');
    fs.writeFileSync(path.join(g, `${id}.animation.json`), JSON.stringify(animation, null, 1) + '\n');
    fs.writeFileSync(path.join(g, `${id}.png`), built.texPng); fs.writeFileSync(path.join(g, `${id}_glowmask.png`), built.glowPng);
  }
  const gating = built.findings.filter((f) => gateOf(f) <= n), deferred = built.findings.filter((f) => gateOf(f) > n);
  const checks = {
    run: [...new Set(gating.map((f) => f.check))].sort(),
    errors: gating.filter((f) => f.level === 'error').length,
    warnings: gating.filter((f) => f.level === 'warn').length,
    findings: gating.map(({ check, level, msg, source }) => ({ check, level, source, msg })),
    deferred: Object.entries(deferred.reduce((a, f) => ({ ...a, [f.check]: (a[f.check] || 0) + (f.level === 'error' ? 1 : 0) }), {})).map(([check, errors]) => ({ check, errors, gatesAt: `P${gateOf({ check, msg: '' })}` })),
  };
  const images = opt.render === false ? [] : await renderPhase(n, kind, id, built, dir, opt);
  const hash = crypto.createHash('sha1').update(JSON.stringify(built.bbmodel)).digest('hex').slice(0, 10);
  const p = {
    kind, id, phase, name: PHASES[phase].name, reviewer: PHASES[phase].reviewer, standard: 'docs/MODEL-PHASES.md',
    date: new Date().toISOString(), build: hash, bbmodel: `${id}.bbmodel`, images, stats: built.stats, checks,
    passScore: PASS_SCORE, maxLoops: prev?.maxLoops ?? MAX_LOOPS, extensions: prev?.extensions || [], reviews: prev ? prev.reviews || [] : [],
  };
  p.status = statusOf(p);
  fs.writeFileSync(file, JSON.stringify(p, null, 1) + '\n'); writeLedger(kind, id, phase, p);
  return p;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const args = process.argv.slice(2);
  const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
  const [kind, id, phase] = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--'));
  if (!kind || !id || !phase) { console.error('usage: phase.mjs <machine|cosmetic|pet> <id> <P0..P6> [--review <score> --by <who> --notes "..."] [--concept <png>] [--ingame <png>] [--no-render]'); process.exit(2); }
  const p = await runPhase(kind, id, phase.toUpperCase(), { review: opt('--review'), build: opt('--build'), extend: opt('--extend'), by: opt('--by'), notes: opt('--notes'), concept: opt('--concept'), ingame: opt('--ingame'), render: !args.includes('--no-render') });
  console.log(`${kind}/${id} ${p.phase} ${p.name}: ${p.status} (${p.checks.errors} errors, ${p.checks.warnings} warnings, ${p.reviews.length} review(s)${p.reviews.length ? `, last ${p.reviews.at(-1).score}/10` : ''})`);
  for (const f of p.checks.findings) console.log(`  ${f.level} ${f.check}${f.source === 'physics' ? ' (physics)' : ''}: ${f.msg}`);
  if (p.checks.deferred.length) console.log(`  deferred to later phases: ${p.checks.deferred.map((d) => `${d.check} (${d.errors} errors, ${d.gatesAt})`).join(', ')}`);
  console.log(`  ${path.relative(process.cwd(), path.join(ROOT, 'out', kind, id, p.phase))}/`);
  process.exitCode = p.status === 'fail' ? 1 : 0;
}
