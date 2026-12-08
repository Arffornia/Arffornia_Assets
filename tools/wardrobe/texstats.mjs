// Texture and model detail metrics shared by the benchmark (tools/wardrobe/bench/measure.mjs) and the lint's
// quality bar (lint.mjs `detail`). Inputs are a decoded RGBA texture and the model's faces as texel rects, so the
// numbers count only texels a player can see. Definitions: docs/COSMETICS-BENCHMARK.md section 1.

const srgb = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
export function oklch(r, g, b) {
  const R = srgb(r), G = srgb(g), B = srgb(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const Bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, Bb), ((Math.atan2(Bb, A) * 180) / Math.PI + 360) % 360];
}

const NEUTRAL_C = 0.03, HUE_GAP = 24, STEP_L = 0.025;

// faces: [{ x0, y0, x1, y1 }] texel rects (integers, x1/y1 exclusive), only faces of 1x1 texel or more
export function textureStats(tex, faces, o = {}) {
  const { w, h, rgba } = tex;
  const seen = new Uint8Array(w * h), list = [];
  for (const f of faces) for (let y = Math.max(0, f.y0); y < Math.min(h, f.y1); y++) for (let x = Math.max(0, f.x0); x < Math.min(w, f.x1); x++) {
    const i = y * w + x; if (seen[i] || rgba[i * 4 + 3] < 128) continue; seen[i] = 1; list.push(i);
  }
  const key = (i) => (rgba[i * 4] << 16) | (rgba[i * 4 + 1] << 8) | rgba[i * 4 + 2];
  const counts = new Map(); for (const i of list) counts.set(key(i), (counts.get(key(i)) || 0) + 1);
  const n = list.length || 1;
  const cols = [...counts].map(([k, c]) => { const [L, C, H] = oklch(k >> 16, (k >> 8) & 255, k & 255); return { k, c, L, C, H }; });

  // material groups: neutrals together, chromatic colours split where the hue circle has a gap over HUE_GAP deg
  const neutral = cols.filter((q) => q.C < NEUTRAL_C), chroma = cols.filter((q) => q.C >= NEUTRAL_C).sort((a, b) => a.H - b.H);
  const groups = [];
  if (chroma.length) {
    let start = 0, best = -1;
    for (let i = 0; i < chroma.length; i++) { const gap = (chroma[(i + 1) % chroma.length].H - chroma[i].H + 360) % 360 || (chroma.length === 1 ? 360 : 0); if (gap > best) { best = gap; start = (i + 1) % chroma.length; } }
    let cur = [];
    for (let j = 0; j < chroma.length; j++) {
      const q = chroma[(start + j) % chroma.length];
      if (cur.length && (q.H - cur[cur.length - 1].H + 360) % 360 > HUE_GAP) { groups.push(cur); cur = []; }
      cur.push(q);
    }
    groups.push(cur);
  }
  if (neutral.length) groups.push(neutral);
  const ramps = groups.map((g) => {
    const share = g.reduce((s, q) => s + q.c, 0) / n;
    const levels = new Set(g.filter((q) => q.c / n >= 0.002).map((q) => Math.round(q.L / STEP_L)));
    const byL = [...g].sort((a, b) => a.L - b.L), tot = g.reduce((s, q) => s + q.c, 0);
    const pick = (lo, hi) => { let acc = 0, sx = 0, sy = 0, wsum = 0; for (const q of byL) { const a0 = acc / tot, a1 = (acc + q.c) / tot; acc += q.c; const ov = Math.max(0, Math.min(a1, hi) - Math.max(a0, lo)); if (!ov || q.C < NEUTRAL_C) continue; const r = (q.H * Math.PI) / 180; sx += Math.cos(r) * ov; sy += Math.sin(r) * ov; wsum += ov; } return wsum ? ((Math.atan2(sy, sx) * 180) / Math.PI + 360) % 360 : null; };
    const dark = pick(0, 0.3), light = pick(0.7, 1);
    const hueShift = dark === null || light === null ? 0 : Math.abs(((light - dark + 540) % 360) - 180);
    const pL = (p) => { let acc = 0; for (const q of byL) { acc += q.c; if (acc / tot >= p) return q.L; } return byL[byL.length - 1].L; };
    return { share: +share.toFixed(3), colours: g.length, steps: levels.size, lRange: +(pL(0.95) - pL(0.05)).toFixed(3), hueShift: +hueShift.toFixed(1), neutral: g === neutral, hue: g === neutral ? null : Math.round(pick(0, 1)) };
  }).sort((a, b) => b.share - a.share);
  const main = ramps.filter((r) => r.share >= 0.05);

  // per-face detail: share of neighbour pairs that differ, flat faces, faces with a darker or lighter rim
  let pairs = 0, diff = 0, flat = 0, bigFaces = 0, rimmed = 0, rimFaces = 0;
  for (const f of faces) {
    const fw = f.x1 - f.x0, fh = f.y1 - f.y0, ks = new Set();
    for (let y = f.y0; y < f.y1; y++) for (let x = f.x0; x < f.x1; x++) {
      if (x < 0 || y < 0 || x >= w || y >= h) continue;
      const i = y * w + x; if (rgba[i * 4 + 3] < 128) continue; ks.add(key(i));
      if (x + 1 < f.x1 && x + 1 < w && rgba[(i + 1) * 4 + 3] >= 128) { pairs++; if (key(i + 1) !== key(i)) diff++; }
      if (y + 1 < f.y1 && y + 1 < h && rgba[(i + w) * 4 + 3] >= 128) { pairs++; if (key(i + w) !== key(i)) diff++; }
    }
    if (fw * fh >= 4) { bigFaces++; if (ks.size <= 1) flat++; }
    if (fw >= 3 && fh >= 3) {
      let rim = 0, rn = 0, core = 0, cn = 0;
      for (let y = f.y0; y < f.y1; y++) for (let x = f.x0; x < f.x1; x++) {
        if (x < 0 || y < 0 || x >= w || y >= h) continue; const i = y * w + x; if (rgba[i * 4 + 3] < 128) continue;
        const L = oklch(rgba[i * 4], rgba[i * 4 + 1], rgba[i * 4 + 2])[0];
        if (x === f.x0 || y === f.y0 || x === f.x1 - 1 || y === f.y1 - 1) { rim += L; rn++; } else { core += L; cn++; }
      }
      if (rn && cn) { rimFaces++; if (Math.abs(rim / rn - core / cn) > 0.03) rimmed++; }
    }
  }
  let glow = 0;
  if (o.glow) for (const i of list) { const x = i % w, y = (i / w) | 0; if (x < o.glow.w && y < o.glow.h && glowing(o.glow, (y * o.glow.w + x) * 4)) glow++; }
  return {
    texels: list.length, colours: counts.size,
    ramps: main.length, stepsMedian: median(main.map((r) => r.steps)), stepsMin: main.length ? Math.min(...main.map((r) => r.steps)) : 0,
    hueShiftMedian: median(main.filter((r) => !r.neutral).map((r) => r.hueShift)),
    variation: +(diff / Math.max(1, pairs)).toFixed(3), flatShare: +(flat / Math.max(1, bigFaces)).toFixed(3),
    rimShare: +(rimmed / Math.max(1, rimFaces)).toFixed(3), glowShare: +(glow / n).toFixed(3), rampList: ramps,
  };
}

// a glowmask texel glows when it is opaque and not black (some mods ship a full-size mask with black texels)
const glowing = (g, i) => g.rgba[i + 3] > 16 && g.rgba[i] + g.rgba[i + 1] + g.rgba[i + 2] > 60;

export function median(a) { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length & 1 ? s[m] : (s[m - 1] + s[m]) / 2; }

// faces of a GeckoLib/Bedrock geometry as texel rects plus their size in model px (for texel density)
export function geoFaces(geo) {
  const g = (geo['minecraft:geometry'] || [geo])[0];
  const out = [];
  for (const b of g.bones || []) for (const c of b.cubes || []) {
    const [W, H, D] = c.size;
    if (Array.isArray(c.uv)) {
      const [u, v] = c.uv, fl = Math.floor;
      const rect = (x, y, fw, fh, a, bb) => ({ x0: fl(x), y0: fl(y), x1: fl(x + fw), y1: fl(y + fh), uw: fw, uh: fh, mw: a, mh: bb });
      out.push(rect(u, v + D, D, H, D, H), rect(u + D, v + D, W, H, W, H), rect(u + D + W, v + D, D, H, D, H), rect(u + 2 * D + W, v + D, W, H, W, H), rect(u + D, v, W, D, W, D), rect(u + D + W, v, W, D, W, D));
    } else for (const [k, f] of Object.entries(c.uv || {})) {
      const [x0, x1] = [f.uv[0], f.uv[0] + f.uv_size[0]].sort((a, b) => a - b), [y0, y1] = [f.uv[1], f.uv[1] + f.uv_size[1]].sort((a, b) => a - b);
      const [mw, mh] = k === 'north' || k === 'south' ? [W, H] : k === 'east' || k === 'west' ? [D, H] : [W, D];
      out.push({ x0: Math.floor(x0), y0: Math.floor(y0), x1: Math.ceil(x1), y1: Math.ceil(y1), uw: x1 - x0, uh: y1 - y0, mw, mh });
    }
  }
  return out.filter((f) => f.x1 > f.x0 && f.y1 > f.y0);
}

// faces of a vanilla JSON model (uv in 0-16 across the whole texture) for one texture variable
export function jsonFaces(model, texW, texH, texVar) {
  const kx = texW / 16, ky = texH / 16;
  const out = [];
  for (const e of model.elements || []) {
    const [W, H, D] = e.to.map((t, i) => t - e.from[i]);
    for (const [k, f] of Object.entries(e.faces || {})) {
      if (texVar && f.texture !== `#${texVar}`) continue;
      if (!f.uv) continue;
      const [x0, x1] = [f.uv[0] * kx, f.uv[2] * kx].sort((a, b) => a - b), [y0, y1] = [f.uv[1] * ky, f.uv[3] * ky].sort((a, b) => a - b);
      const [mw, mh] = k === 'north' || k === 'south' ? [W, H] : k === 'east' || k === 'west' ? [D, H] : [W, D];
      out.push({ x0: Math.floor(x0 + 1e-6), y0: Math.floor(y0 + 1e-6), x1: Math.ceil(x1 - 1e-6), y1: Math.ceil(y1 - 1e-6), uw: x1 - x0, uh: y1 - y0, mw, mh });
    }
  }
  return out.filter((f) => f.x1 > f.x0 && f.y1 > f.y0);
}

// texels per block (16 model px): median over faces of at least 2 px on both sides
export function texelDensity(faces) {
  const d = faces.filter((f) => f.mw >= 2 && f.mh >= 2).map((f) => 16 * Math.sqrt((f.uw * f.uh) / (f.mw * f.mh)));
  return +median(d).toFixed(1);
}
