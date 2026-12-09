#!/usr/bin/env node
// Process visibility (gates from P2): the parts that tell the process (`meta.process`: rails, climber, capsule, ports)
// must be seen on the reviewer's sheet, not only exist in the model. Space elevator P2 loop 4 scored 5/10 because its
// rails (2 screen px), climber (a flat box on the mast) and capsule (in a shadowed doorway) did not show at 420 px.
// For each concept view, the clay model is rendered twice at the sheet's tile size: once as is, once with the group's
// parts in flat magenta. A group passes when, in at least one view, what is visible of it is at least
// `minThickPx` screen px thick over `minCorePx` px (the mask eroded by the half thickness) and differs from the clay
// around it by `minContrast` in luminance.
//   node tools/pix/visibility.mjs <file.bbmodel> [--process "name=glob,glob;name=glob"]
import fs from 'node:fs';
import path from 'node:path';
import { openViewer } from '../view/driver.mjs';

export const RULES = { tilePx: 420, minThickPx: 3, minCorePx: 120, minContrast: 12 };
const glob = (pat) => new RegExp(`^${pat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`);
const lum = (px, i) => 0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2];

// mask: Uint8Array w*h; returns the mask eroded by r px (square structuring element)
export function erode(mask, w, h, r) {
  const out = new Uint8Array(w * h);
  for (let y = r; y < h - r; y++) for (let x = r; x < w - r; x++) {
    let ok = 1;
    for (let dy = -r; dy <= r && ok; dy++) for (let dx = -r; dx <= r; dx++) if (!mask[(y + dy) * w + x + dx]) { ok = 0; break; }
    out[y * w + x] = ok;
  }
  return out;
}
export function dilate(mask, w, h, r) {
  const inv = mask.map((v) => 1 - v), e = erode(inv, w, h, r);
  return e.map((v, i) => (i % w < r || i % w >= w - r || i < r * w || i >= (h - r) * w ? mask[i] : 1 - v));
}

// what one view shows of a group: visible px, the core left after erosion, and the contrast of its outline: the mean
// luminance step across the edge of what is visible (one px in against two px out), so a rail laid on lattice of the
// same shade scores low even where it is big. mark and clay are RGBA buffers of the same w x h render.
export function groupStats(mark, clay, w, h, rules = RULES) {
  const m = new Uint8Array(w * h);
  // the flat magenta comes back pinker through bloom and antialiasing: keep what is clearly magenta, not the clay
  for (let i = 0; i < w * h; i++) { const r = mark[i * 4], g = mark[i * 4 + 1], b = mark[i * 4 + 2]; m[i] = r > 150 && b > 150 && r - g > 60 && b - g > 60 ? 1 : 0; }
  const visible = m.reduce((a, v) => a + v, 0);
  const core = erode(m, w, h, Math.floor(rules.minThickPx / 2)).reduce((a, v) => a + v, 0);
  let sum = 0, n = 0;
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
    const i = y * w + x;
    if (!m[i]) continue;
    for (const d of [1, -1, w, -w]) {
      if (m[i + d] || m[i + 2 * d]) continue;
      const inner = m[i - d] ? i - d : i;
      sum += Math.abs(lum(clay, inner) - lum(clay, i + 2 * d)); n++;
    }
  }
  const contrast = n ? sum / n : 0;
  return { visible, core, contrast: +contrast.toFixed(1), pass: core >= rules.minCorePx && contrast >= rules.minContrast };
}

export function processGroups(meta) {
  return (meta.process || []).map((g) => ({ name: g.name, parts: [].concat(g.parts).map(glob) }));
}

// the headless viewer as an RGBA renderer: render(options) -> Uint8Array of tilePx x tilePx x 4
async function viewerRenderer(t, dump) {
  const { execFileSync } = await import('node:child_process');
  const v = await openViewer();
  return {
    async render(o) {
      const png = (await v.render(o, [{ t }])).frames[0];
      if (dump && !o.mark) fs.writeFileSync(path.join(dump, `visibility_${o.yaw}.png`), png);
      const buf = execFileSync('magick', ['png:-', '-depth', '8', 'rgba:-'], { input: png, maxBuffer: 1 << 26 });
      return new Uint8Array(buf.buffer, buf.byteOffset, buf.length);
    },
    close: () => v.close(),
  };
}

// renders each view of the model and returns lint findings (check 'process'), plus the per-view numbers. `renderer`
// replaces the headless viewer (tests).
export async function checkVisibility(bbmodel, { glowmask, views, stage = {}, groups = processGroups(bbmodel.arffornia || {}), rules = RULES, dump = null, renderer = null } = {}) {
  if (!groups.length) return { findings: [], stats: [] };
  const size = rules.tilePx, names = bbmodel.elements.map((e) => e.name);
  const r = renderer || await viewerRenderer(stage.t ?? 0, dump);
  const stats = [];
  try {
    for (const [yaw, pitch] of views) {
      const o = { size: [size, size], mode: 'hero', model: bbmodel, glowmask, player: false, clay: true, yaw, pitch, bg: '#d8d8d6', ...stage };
      const clay = await r.render(o);
      for (const g of groups) {
        const mark = names.filter((nm) => g.parts.some((re) => re.test(nm)));
        const mk = await r.render({ ...o, mark, ao: false, bloom: 0 });
        stats.push({ group: g.name, yaw, parts: mark.length, ...groupStats(mk, clay, size, size, rules) });
      }
    }
  } finally { await r.close(); }
  const findings = [];
  for (const g of groups) {
    if (!stats.some((x) => x.group === g.name && x.parts)) { findings.push({ check: 'process', level: 'error', parts: [g.name], msg: `process part "${g.name}" matches no element: fix its globs in meta.process.` }); continue; }
    const s = stats.filter((x) => x.group === g.name);
    if (s.some((x) => x.pass)) continue;
    const best = s.sort((a, b) => b.core - a.core)[0];
    findings.push({ check: 'process', level: 'error', parts: [g.name], msg: `process part "${g.name}" does not read on the ${size} px sheet tile: best view ${best.yaw}° shows ${best.visible} px, ${best.core} px of it ${rules.minThickPx} px thick or more (need ${rules.minCorePx}), contrast ${best.contrast} (need ${rules.minContrast}). Make it thicker, bring it out of the shadow, or move it where the concept views see it.` });
  }
  return { findings, stats };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const args = process.argv.slice(2);
  const file = args.find((a) => !a.startsWith('--'));
  const i = args.indexOf('--process');
  const bb = JSON.parse(fs.readFileSync(file, 'utf8'));
  const groups = i >= 0 ? args[i + 1].split(';').map((g) => { const [name, globs] = g.split('='); return { name, parts: globs.split(',').map(glob) }; }) : processGroups(bb.arffornia || {});
  const anim = (bb.animations.find((a) => /^(working|idle)$/.test(a.name)) || {}).name;
  const cv = (bb.arffornia || {}).conceptView;
  const { findings, stats } = await checkVisibility(bb, { views: [...(cv ? [cv] : []), [38, 24], [218, 24]], groups, stage: { anim, t: 0 }, dump: args.includes('--dump') ? '.' : null });
  for (const s of stats) console.log(`${s.group.padEnd(10)} yaw ${String(s.yaw).padStart(3)}: ${s.parts} parts, visible ${s.visible} px, core ${s.core} px, contrast ${s.contrast}${s.pass ? '  ok' : ''}`);
  for (const f of findings) console.log(`${f.level} ${f.check}: ${f.msg}`);
  process.exitCode = findings.length ? 1 : 0;
}
