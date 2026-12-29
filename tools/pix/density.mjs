// Texture density in numbers (docs/TEXTURE-DENSITY.md): is a machine smooth, wallpapered or noisy? Four shares of its
// drawn texels, read from the .bbmodel alone. Thresholds: tools/lint/rules.json, "density".
//   node tools/pix/density.mjs <file.bbmodel>...
import fs from 'node:fs';
import { readPng } from './png.mjs';

const TILE = 8, MIN_SPREAD = 60;
export function density(bb) {
  const url = bb.textures?.[0]?.source || '';
  if (!url.startsWith('data:image/png;base64,')) throw new Error('density needs a texture embedded in the model');
  const { w: W, data } = readPng(Buffer.from(url.slice(22), 'base64')), k = bb.textures[0].width / bb.resolution.width;
  const sum = { texels: 0, tiles: 0, bare: 0, big: 0, flat: 0, lone: 0, wide: 0, same: 0 }, parts = new Map();
  for (const el of bb.elements) for (const [name, f] of Object.entries(el.faces || {})) {
    if (name === 'down' || !f || f.texture === null || f.texture === undefined || !f.uv) continue;
    const x0 = Math.round(Math.min(f.uv[0], f.uv[2]) * k), y0 = Math.round(Math.min(f.uv[1], f.uv[3]) * k), w = Math.round(Math.abs(f.uv[2] - f.uv[0]) * k), h = Math.round(Math.abs(f.uv[3] - f.uv[1]) * k);
    if (w * h < 12) continue;
    const px = new Int32Array(w * h), lum = new Int32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = ((y0 + y) * W + x0 + x) * 4; px[y * w + x] = (data[o] << 16) | (data[o + 1] << 8) | data[o + 2]; lum[y * w + x] = data[o] + data[o + 1] + data[o + 2]; }
    const stem = el.name.split('#')[0], part = parts.get(stem) || { texels: 0, flat: 0 }; parts.set(stem, part);
    // bare: 8 x 8 tiles with at most 3 colours or almost no contrast
    const tw = Math.min(TILE, w), th = Math.min(TILE, h);
    for (let ty = 0; ty + th <= h; ty += th) for (let tx = 0; tx + tw <= w; tx += tw) {
      const cols = new Set(); let lo = 999, hi = 0; for (let y = ty; y < ty + th; y++) for (let x = tx; x < tx + tw; x++) { const i = y * w + x; cols.add(px[i]); lo = Math.min(lo, lum[i]); hi = Math.max(hi, lum[i]); }
      sum.tiles++; if (cols.size <= 3 || hi - lo < MIN_SPREAD) sum.bare++;
    }
    // flat: texels in one-colour patches of more than 20; lone: texels with no neighbour of their colour
    const seen = new Uint8Array(w * h);
    for (let s = 0; s < w * h; s++) {
      if (seen[s]) continue; const stack = [s]; seen[s] = 1; let n = 0;
      while (stack.length) { const i = stack.pop(), x = i % w, y = (i - x) / w; n++; for (const [a, b] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) { const j = b * w + a; if (a >= 0 && b >= 0 && a < w && b < h && !seen[j] && px[j] === px[s]) { seen[j] = 1; stack.push(j); } } }
      if (n > 20) { sum.flat += n; part.flat += n; } if (n === 1) sum.lone++;
    }
    sum.texels += w * h; part.texels += w * h;
    // repeat: on wide faces, the share of texels equal to the one a fixed step further, for the best step
    if (w >= 20 && h >= 4) {
      let best = 0; for (let lag = 4; lag <= 12; lag++) { let n = 0, eq = 0; for (let y = 0; y < h; y++) for (let x = 0; x + lag < w; x++) { n++; if (px[y * w + x] === px[y * w + x + lag]) eq++; } best = Math.max(best, eq / n); }
      sum.wide += w * h; sum.same += best * w * h;
    }
  }
  const share = (a, b) => (b ? +(a / b).toFixed(3) : 0);
  return { bare: share(sum.bare, sum.tiles), flat: share(sum.flat, sum.texels), repeat: share(sum.same, sum.wide), lone: share(sum.lone, sum.texels),
    flattest: [...parts].filter(([, p]) => p.flat > 40).sort((a, b) => b[1].flat - a[1].flat).slice(0, 5).map(([n, p]) => `${n} ${p.flat}/${p.texels}`) };
}

if (process.argv[1] && import.meta.url === `file://${process.argv[1]}`) for (const f of process.argv.slice(2)) console.log(f.split('/').pop(), JSON.stringify(density(JSON.parse(fs.readFileSync(f, 'utf8')))));
