#!/usr/bin/env node
// Measured comparison of a machine against its concept image, at the concept's own camera (P2 shape).
//   node tools/pix/concept-compare.mjs <id> --yaw <deg> --pitch <deg> --fov <deg> [--zoom z] [--dy blocks]
//        [--fit] [--fit-rows a-b] [--concept out/concepts/<round>/<ref>.png] [--out out/machine/<id>/P2] [--rows y1,y2,...]
// Renders the clay model at the concept's size and camera, keys the concept's sky away, and writes
//   front_vs_<ref>.png  concept | clay at the same camera | overlay (white both, magenta concept only, green model only)
//   compare.json        IoU and, for each sampled row, the left/right extents of both silhouettes in image px
// The camera is found by eye then refined by the IoU it prints; the rows are where the features to compare sit.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { Model } from '../da/kit.mjs';
import * as P from './pix.mjs';
import { openViewer } from '../view/driver.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');

const raw = (input) => {
  const [w, h] = execFileSync('magick', ['identify', '-format', '%w %h', input]).toString().split(' ').map(Number);
  return { w, h, px: execFileSync('magick', [input, '-depth', '8', 'rgb:-'], { maxBuffer: 1 << 28 }) };
};

// the concept's tower: everything that is neither sky (blue, b well above r) nor below the ground line
export function conceptMask({ w, h, px }) {
  const green = (o) => px[o + 1] > px[o + 2] + 10 && px[o + 1] > px[o];
  let ground = h;
  for (let y = 0; y < h; y++) { let g = 0; for (let x = 0; x < w; x++) if (green((y * w + x) * 3)) g++; if (g > 0.6 * w) { ground = y; break; } }
  const m = new Uint8Array(w * h);
  for (let y = 0; y < ground; y++) for (let x = 0; x < w; x++) {
    const o = (y * w + x) * 3, [r, g, b] = [px[o], px[o + 1], px[o + 2]];
    const sky = b - r > 45 && g - r > 15 && b > 150;
    m[y * w + x] = sky || green(o) ? 0 : 1;
  }
  return { m, ground };
}

// keyed against the corner pixel: the tone mapping shifts the flat magenta background
export function modelMask({ w, h, px }) {
  const m = new Uint8Array(w * h), key = [px[0], px[1], px[2]];
  for (let i = 0; i < w * h; i++) { const o = i * 3; m[i] = Math.abs(px[o] - key[0]) + Math.abs(px[o + 1] - key[1]) + Math.abs(px[o + 2] - key[2]) > 60 ? 1 : 0; }
  return m;
}

// the widest run of the mask on a row, ignoring specks under 3 px (trees and the player stand apart from the tower)
export function rowExtent(m, w, y) {
  let lo = -1, hi = -1;
  for (let x = 0; x < w; x++) if (m[y * w + x] && m[y * w + Math.min(w - 1, x + 1)] && m[y * w + Math.min(w - 1, x + 2)]) { if (lo < 0) lo = x; hi = x + 2; }
  return lo < 0 ? null : [lo, hi];
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const args = process.argv.slice(2);
  const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const id = args.find((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--'));
  if (!id) { console.error('usage: concept-compare.mjs <id> --yaw <deg> --pitch <deg> --fov <deg> [--zoom z] [--dy blocks] [--concept png] [--out dir] [--rows y,...]'); process.exit(2); }
  // built without the lint (it takes minutes on a landmark): this tool only measures the shape
  const mod = await import(path.join(ROOT, 'tools/pix/machines', `${id}.mjs`));
  const b = new Model(id, { kind: 'machine', status: 'concept', texelsPerBlock: 16, ...mod.meta });
  mod.build(b, P);
  const { bbmodel, glowPng } = b.build();
  const concept = path.resolve(opt('--concept', path.join(ROOT, 'out/concepts', `${mod.meta.concept}.png`)));
  const ref = path.basename(concept, '.png');
  const out = path.resolve(opt('--out', path.join(ROOT, 'out/machine', id, 'P2'))); fs.mkdirSync(out, { recursive: true });
  const C = raw(concept), { m: cm, ground } = conceptMask(C);
  let cam = { yaw: +opt('--yaw', 0), pitch: +opt('--pitch', 4), fov: +opt('--fov', 40), zoom: +opt('--zoom', 0.98), targetDy: +opt('--dy', 0) };
  const glowmask = `data:image/png;base64,${glowPng.toString('base64')}`;
  const tmp = fs.mkdtempSync(path.join(out, '.cmp-'));
  const base = (c) => ({ size: [C.w, C.h], mode: 'hero', model: bbmodel, glowmask, player: false, floor: false, ao: false, ...c });
  // --fit-rows a-b: score the fit on a band of rows only (the base, when the concept's tower is taller than the grid allows)
  const [r0, r1] = (opt('--fit-rows', `0-${C.h}`)).split('-').map(Number);
  const score = (mm, a = 0, z = C.h) => { let i = 0, u = 0; for (let k = a * C.w; k < Math.min(z, C.h) * C.w; k++) { if (cm[k] && mm[k]) i++; if (cm[k] || mm[k]) u++; } return u ? i / u : 0; };
  const fitScore = (mm) => score(mm, r0, r1);
  const keyed = async (c) => { const f = path.join(tmp, 'key.png'); fs.writeFileSync(f, (await v.render({ ...base(c), clay: true, bg: '#ff00ff', bloom: 0 })).frames[0]); return modelMask(raw(f)); };
  const v = await openViewer();
  let mm;
  try {
    // --fit: coordinate descent on the camera, halving the steps, to the best IoU with the concept
    if (args.includes('--fit')) {
      const steps = { yaw: 4, pitch: 2, fov: 4, zoom: 0.04, targetDy: 1 };
      let best = fitScore(await keyed(cam));
      for (let round = 0; round < 4; round++) {
        for (const k of Object.keys(steps)) for (const s of [1, -1]) {
          for (;;) { const c = { ...cam, [k]: +(cam[k] + s * steps[k]).toFixed(3) }; const sc = fitScore(await keyed(c)); if (sc <= best) break; best = sc; cam = c; }
        }
        for (const k of Object.keys(steps)) steps[k] /= 2;
      }
      console.log(`fitted camera: --yaw ${cam.yaw} --pitch ${cam.pitch} --fov ${cam.fov} --zoom ${cam.zoom} --dy ${cam.targetDy}`);
    }
    mm = await keyed(cam);
    const views = [['clay, same camera', cam], ['clay, front', { ...cam, yaw: 0 }], ['clay, three-quarter', { ...cam, yaw: 38 }]];
    for (const [k, [, c]] of views.entries()) fs.writeFileSync(path.join(tmp, `clay${k}.png`), (await v.render({ ...base(c), clay: true, bg: '#d8d8d6' })).frames[0]);
  } finally { await v.close(); }
  const ov = Buffer.alloc(C.w * C.h * 3);
  for (let i = 0; i < C.w * C.h; i++) ov.set(cm[i] && mm[i] ? [255, 255, 255] : cm[i] ? [255, 43, 214] : mm[i] ? [40, 220, 90] : [21, 24, 28], i * 3);
  execFileSync('magick', ['-size', `${C.w}x${C.h}`, '-depth', '8', 'rgb:-', path.join(tmp, 'ov.png')], { input: ov });
  const span = (m) => { let top = -1, bot = -1; for (let y = 0; y < C.h; y++) if (rowExtent(m, C.w, y)) { if (top < 0) top = y; bot = y; } return [top, bot]; };
  const rows = opt('--rows', '').split(',').filter(Boolean).map(Number);
  const table = rows.map((y) => ({ y, concept: rowExtent(cm, C.w, y), model: rowExtent(mm, C.w, y) }));
  const iou = +score(mm).toFixed(3), iouFit = +fitScore(mm).toFixed(3);
  fs.writeFileSync(path.join(out, 'compare.json'), JSON.stringify({ concept: path.relative(ROOT, concept), camera: cam, size: [C.w, C.h], ground, iou, fitRows: [r0, r1], iouFitRows: iouFit, rowsConcept: span(cm), rowsModel: span(mm), rows: table }, null, 1) + '\n');
  const camLabel = `yaw ${cam.yaw}, pitch ${cam.pitch}, fov ${cam.fov}`;
  execFileSync('magick', ['montage', '-label', `concept ${ref}`, concept, '-label', `clay, same camera (${camLabel})`, path.join(tmp, 'clay0.png'),
    '-label', `overlay IoU ${iou}: white both, magenta concept only, green model only`, path.join(tmp, 'ov.png'),
    '-tile', '3x', '-geometry', 'x1024+6+6', '-background', '#15181c', '-fill', '#e8e4de', '-pointsize', '16', path.join(out, `front_vs_${ref}.png`)]);
  execFileSync('magick', ['montage', '-label', `concept ${ref}`, concept, '-label', `clay, front (yaw 0)`, path.join(tmp, 'clay1.png'), '-label', `clay, three-quarter (yaw 38)`, path.join(tmp, 'clay2.png'),
    '-tile', '3x', '-geometry', 'x1024+6+6', '-background', '#15181c', '-fill', '#e8e4de', '-pointsize', '16', path.join(out, `views_vs_${ref}.png`)]);
  fs.copyFileSync(path.join(tmp, 'ov.png'), path.join(out, `overlay_${ref}.png`));
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`IoU ${iou} (rows ${r0}-${r1}: ${iouFit}), concept rows ${span(cm).join('-')} (ground ${ground}), model rows ${span(mm).join('-')}`);
  for (const r of table) console.log(`  row ${r.y}: concept ${r.concept ? r.concept.join('-') + ` (${r.concept[1] - r.concept[0]})` : 'none'}  model ${r.model ? r.model.join('-') + ` (${r.model[1] - r.model[0]})` : 'none'}`);
}
