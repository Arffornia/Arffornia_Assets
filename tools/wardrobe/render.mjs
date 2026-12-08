#!/usr/bin/env node
// Headless renders of a cosmetic or pet (SwiftShader Chromium, no window): a pose sheet, a turntable GIF and
// one GIF per animation, in out/wardrobe/<id>/.
//   CHROME_PATH=... node tools/wardrobe/render.mjs <id>|--all
// Cosmetics are worn by the station-worker rig (wide arms, one tile with slim arms) in the poses the fit lint
// checks; walking pets are filmed from the side with the floor scrolling at their gait speed, so a sliding foot
// shows.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { openViewer } from '../view/driver.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const PAGE = 'tools/wardrobe/stage.html';

function load(id) {
  const dir = path.join(ROOT, 'concepts/wardrobe', id);
  const model = JSON.parse(fs.readFileSync(path.join(dir, `${id}.bbmodel`), 'utf8'));
  const glowmask = `data:image/png;base64,${fs.readFileSync(path.join(dir, `${id}_glowmask.png`)).toString('base64')}`;
  return { model, glowmask };
}

// [label, stage options, frame]
function sheetTiles(item) {
  const m = item.model.arffornia, wear = { items: [item], rig: 'wide' };
  if (m.kind === 'pet') {
    const walker = !(m.gait || {}).flies;
    return [
      ['front three-quarter', { items: [item], rig: null, yaw: 215, pitch: 18 }, { t: 0.3 }],
      ['side', { items: [item], rig: null, yaw: 270, pitch: 8 }, { t: 0.6 }],
      ['back three-quarter', { items: [item], rig: null, yaw: 35, pitch: 22 }, { t: 0.9 }],
      walker ? ['walk, mid-stride', { items: [{ ...item, anim: 'walk' }], rig: null, yaw: 270, pitch: 8 }, { t: 0.12 }] : ['top', { items: [item], rig: null, yaw: 200, pitch: 60 }, { t: 0.1 }],
      ['beside the player', { items: [item], rig: 'wide', yaw: 205, pitch: 12, petAt: [14, 0, -4] }, { t: 0.2 }],
    ];
  }
  const head = m.slot === 'head';
  return [
    ['front three-quarter', { ...wear, yaw: 215 }, { t: 0.2 }],
    ['back three-quarter', { ...wear, yaw: 35 }, { t: 1.0 }],
    ['side, slim arms', { ...wear, rig: 'slim', yaw: 270 }, { t: 1.8 }],
    ['sprint', { ...wear, pose: 'sprint_2', yaw: head ? 230 : 60 }, { t: 2.6 }],
    ['sneak', { ...wear, pose: 'sneak', yaw: 240 }, { t: 3.4 }],
    [head ? 'looking down' : 'looking up 45°', { ...wear, pose: head ? 'look_down' : 'look_up_45', yaw: head ? 220 : 60 }, { t: 0.6 }],
    ['aiming a bow', { ...wear, pose: 'aim', yaw: 200 }, { t: 1.4 }],
    ['sitting', { ...wear, pose: 'sit', yaw: 225 }, { t: 2.2 }],
  ];
}

export async function renderItem(id) {
  const item = load(id); const m = item.model.arffornia;
  const out = path.join(ROOT, 'out/wardrobe', id); fs.mkdirSync(out, { recursive: true });
  const tmp = path.join(out, '.frames'); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
  const v = await openViewer({ page: PAGE });
  const made = [];
  try {
    // pose sheet
    const tiles = sheetTiles(item), files = [];
    for (const [i, [label, o, f]] of tiles.entries()) {
      const r = await v.render({ size: [420, 420], ...o }, [f]);
      const file = path.join(tmp, `tile${i}.png`); fs.writeFileSync(file, r.frames[0]); files.push(['-label', label, file]);
    }
    const sheet = path.join(out, 'sheet.png');
    execFileSync('magick', ['montage', ...files.flat(), '-tile', `${Math.min(4, tiles.length)}x`, '-geometry', '+6+6', '-background', '#15181c', '-fill', '#e8e4de', '-pointsize', '16', sheet]);
    made.push(sheet);

    // turntable: 48 frames, 4 s, the item's first animation playing
    const L = (item.model.animations[0] || {}).length || 1;
    const turn = Array.from({ length: 48 }, (_, k) => ({ yaw: 180 + (360 * k) / 48, t: (k / 12) % L }));
    const tt = await v.render({ size: [480, 480], items: [item], rig: m.kind === 'pet' ? null : 'wide', pitch: 14 }, turn);
    made.push(gif(tt.frames, 12, path.join(out, 'turntable.gif'), tmp));

    // one GIF per animation, 15 fps, a whole number of loops (at least one second)
    for (const an of item.model.animations) {
      const loops = Math.max(1, Math.ceil(1 / an.length)), n = Math.round(15 * an.length * loops);
      const walker = m.kind === 'pet' && an.name === (m.gait || {}).anim;
      const frames = Array.from({ length: n }, (_, k) => ({ t: (an.length * loops * k) / n }));
      const o = m.kind === 'pet'
        ? { items: [{ ...item, anim: an.name }], rig: null, yaw: walker ? 270 : 215, pitch: walker ? 8 : 18, walk: walker ? m.gait.speed : 0 }
        : { items: [{ ...item, anim: an.name }], rig: 'wide', yaw: 215, frame: 'item', zoom: 1.6 };
      const r = await v.render({ size: [480, 480], ...o }, frames);
      made.push(gif(r.frames, n / (an.length * loops), path.join(out, `${an.name}.gif`), tmp));
    }
  } finally { await v.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
  console.log(`${id}: ${made.map((f) => path.relative(ROOT, f)).join(', ')}`);
  return made;
}

function gif(frames, fps, file, tmp) {
  const dir = path.join(tmp, path.basename(file, '.gif')); fs.mkdirSync(dir, { recursive: true });
  frames.forEach((b, k) => fs.writeFileSync(path.join(dir, `f${String(k).padStart(3, '0')}.png`), b));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(dir, 'f%03d.png'), '-vf', 'split[a][b];[a]palettegen=max_colors=160[p];[b][p]paletteuse=dither=none', '-loop', '0', file]);
  return file;
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const args = process.argv.slice(2);
  const ids = args.includes('--all') ? fs.readdirSync(path.join(ROOT, 'concepts/wardrobe')).sort() : args.filter((a) => !a.startsWith('--'));
  for (const id of ids) await renderItem(id);
}
