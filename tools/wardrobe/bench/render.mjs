#!/usr/bin/env node
// Reference renders for the benchmark: every ref in refs.json (from the cache measure.mjs filled) and our own items,
// drawn alone by the wardrobe stage under the same light, three views each, one strip per item, and a contact
// sheet per slot in out/wardrobe/bench/. Never committed: the refs are other mods' assets.
//   CHROME_PATH=... node tools/wardrobe/bench/render.mjs [id ...]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { openViewer } from '../../view/driver.mjs';
import { geoToBb } from '../../pix/geo2bb.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..');
const CACHE = process.env.WARDROBE_BENCH_CACHE || path.join(os.homedir(), '.cache/arffornia/wardrobe-bench');
const OUT = path.join(ROOT, 'out/wardrobe/bench');
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/wardrobe/bench/refs.json'), 'utf8'));
const dataUrl = (f) => `data:image/png;base64,${fs.readFileSync(f).toString('base64')}`;
const cached = (id, inner) => (inner ? path.join(CACHE, 'files', id, path.basename(inner)) : null);

function jsonToBb(models, texFile, texVar) {
  const els = models.flatMap((m) => m.elements || m.components || []);
  const size = execFileSync('magick', ['identify', '-format', '%w %h', texFile], { encoding: 'utf8' }).split(' ').map(Number);
  const k = [size[0] / 16, size[1] / 16];
  let n = 0; const id = () => `00000000-0000-4000-8000-${String(n++).padStart(12, '0')}`;
  const elements = els.map((e, i) => {
    const el = { name: `e${i}`, from: e.from, to: e.to, uuid: id(), type: 'cube', origin: e.rotation ? e.rotation.origin : [8, 8, 8], faces: {} };
    if (e.rotation) el.rotation = ['x', 'y', 'z'].map((a) => (e.rotation.axis === a ? e.rotation.angle : 0));
    for (const [f, v] of Object.entries(e.faces || {})) {
      if (texVar && v.texture !== `#${texVar}`) continue;
      const uv = v.uv || [0, 0, 16, 16];
      el.faces[f] = { uv: [uv[0] * k[0], uv[1] * k[1], uv[2] * k[0], uv[3] * k[1]], texture: 0 };
    }
    return el;
  });
  return { meta: { format_version: '4.10', model_format: 'free', box_uv: false }, name: 'ref', resolution: { width: size[0], height: size[1] }, elements, outliner: [{ name: 'root', origin: [8, 0, 8], uuid: id(), children: elements.map((e) => e.uuid) }], textures: [{ name: 't', source: dataUrl(texFile) }], animations: [], arffornia: {} };
}

function refItem(ref) {
  const tex = cached(ref.id, ref.tex), glow = cached(ref.id, ref.glow);
  const model = ref.geo
    ? geoToBb(JSON.parse(fs.readFileSync(cached(ref.id, ref.geo), 'utf8')), dataUrl(tex))
    : jsonToBb([].concat(ref.json).map((f) => cached(ref.id, f)).filter((f) => fs.existsSync(f)).map((f) => JSON.parse(fs.readFileSync(f, 'utf8'))), tex, ref.texVar);
  return { model, glowmask: glow && fs.existsSync(glow) ? dataUrl(glow) : null, glow: 0.8 };
}

function ourItem(id) {
  const dir = path.join(ROOT, 'concepts/wardrobe', id);
  const model = JSON.parse(fs.readFileSync(path.join(dir, `${id}.bbmodel`), 'utf8'));
  model.animations = []; model.arffornia = { ...model.arffornia, kind: undefined };
  return { model, glowmask: dataUrl(path.join(dir, `${id}_glowmask.png`)), glow: 0.8 };
}

const VIEWS = [['front 3/4', 215, 18], ['side', 270, 8], ['back 3/4', 35, 22]];

export async function renderStrips(list, tag = '') {
  fs.mkdirSync(OUT, { recursive: true });
  const v = await openViewer({ page: 'tools/wardrobe/stage.html' });
  const strips = [];
  try {
    for (const { id, label, item } of list) {
      const files = [];
      for (const [i, [, yaw, pitch]] of VIEWS.entries()) {
        const r = await v.render({ size: [300, 300], items: [item], rig: null, yaw, pitch, bg: '#262b33' }, [{ t: 0 }]);
        const f = path.join(OUT, `.${id}${tag}_${i}.png`); fs.writeFileSync(f, r.frames[0]); files.push(f);
      }
      const strip = path.join(OUT, `${id}${tag}.png`);
      execFileSync('magick', [...files, '+append', '-gravity', 'south', '-background', '#15181c', '-splice', '0x0', strip]);
      files.forEach((f) => fs.rmSync(f));
      strips.push([label, strip]);
    }
  } finally { await v.close(); }
  return strips;
}

// montage needs a font for labels and this box has none: labels go into a sidecar text file instead
export function sheet(strips, file) {
  execFileSync('magick', ['montage', ...strips.map((s) => s[1]), '-tile', '2x', '-geometry', '+8+8', '-background', '#15181c', file]);
  fs.writeFileSync(file.replace(/\.png$/, '.txt'), strips.map((s, i) => `${i + 1}. ${s[0]}`).join('\n') + '\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const want = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const metrics = fs.existsSync(path.join(OUT, 'metrics.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'metrics.json'), 'utf8')) : [];
  const m = Object.fromEntries(metrics.map((r) => [r.id, r]));
  const lab = (id, mod) => `${id} (${mod}${m[id] ? `, ${m[id].cubes} cubes, ${m[id].colours} colours` : ''})`;
  const refs = CFG.refs.filter((r) => !want.length || want.includes(r.id)).map((r) => ({ id: r.id, label: lab(r.id, r.mod), item: refItem(r), slot: r.slot }));
  const ours = fs.readdirSync(path.join(ROOT, 'concepts/wardrobe')).filter((id) => !want.length || want.includes(id)).map((id) => {
    const it = ourItem(id); const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'concepts/wardrobe', id, `${id}.bbmodel`), 'utf8')).arffornia;
    return { id, label: lab(id, 'Arffornia'), item: it, slot: meta.kind === 'pet' ? 'pet' : meta.slot };
  });
  for (const slot of ['head', 'back', 'pet']) {
    const list = [...refs, ...ours].filter((x) => x.slot === slot); if (!list.length) continue;
    const strips = await renderStrips(list);
    sheet(strips, path.join(OUT, `sheet_${slot}.png`));
    console.log(`${slot}: ${strips.length} items -> out/wardrobe/bench/sheet_${slot}.png`);
  }
}
