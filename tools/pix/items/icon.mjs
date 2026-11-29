// 16x16 item icon painter: shapes on a cell grid, each cell a [ramp, shade] pair, lit from the top left
// the way vanilla items are (1 px dark outline, light top-left rims, shadow bottom-right rims).
// Ramps are 5 shades, darkest first, as in ../pix.mjs; house ramps come from there.
import { RAMPS } from '../pix.mjs';
import { png, hex } from '../../da/kit.mjs';

export const ITEM_RAMPS = {
  ...RAMPS,
  brass: ['#2e2108', '#5e4511', '#9a7420', '#c9a23e', '#eedb8a'],
  andesite: ['#262825', '#474b45', '#6f746b', '#979c90', '#c0c4b6'],
  osmium: ['#1f2a35', '#40566a', '#6d8ca3', '#a3bfd2', '#dbeaf4'],
  redstone: ['#3a0505', '#7a0d0d', '#c41b1b', '#f0473a', '#ff9c8a'],
  certus: ['#152a45', '#2f5f91', '#5f9bd4', '#9ccdf3', '#e6f6ff'],
  leaf: ['#10220d', '#26501b', '#45882b', '#7cc13e', '#c4ee7a'],
  plastic: ['#4b4752', '#8a8592', '#bdb8c2', '#e2dfe6', '#fbfaff'],
  pcb: ['#071a12', '#0f3a26', '#1b6040', '#2f8a5c', '#62bf8a'],
  bone: ['#4a4334', '#8c8268', '#c3b994', '#e4dcbe', '#fbf7e8'],
  flesh: ['#2e100c', '#5e231a', '#8f3b2a', '#b8644a', '#e09a7c'],
  violet: ['#1d0d2e', '#3d1c63', '#6a35a6', '#9d66de', '#dcc2ff'],
};

export class Icon {
  constructor(size = 16) {
    this.size = size;
    this.cells = Array.from({ length: size * size }, () => null);
  }

  get(x, y) { return x < 0 || y < 0 || x >= this.size || y >= this.size ? null : this.cells[y * this.size + x]; }

  set(x, y, ramp, k) {
    if (x < 0 || y < 0 || x >= this.size || y >= this.size) return;
    this.cells[y * this.size + x] = ramp === null ? null : [ramp, Math.max(0, Math.min(4, k))];
  }

  // Fills a mask with one ramp and shades it as a raised solid: outline on the mask border, a light rim where the
  // outside is up or left, a dark rim where it is down or right. o.body(x, y) may return a shade for interior cells.
  solid(mask, ramp, o = {}) {
    const inside = (x, y) => x >= 0 && y >= 0 && x < this.size && y < this.size && mask(x + 0.5, y + 0.5);
    const outline = o.outline ?? true;
    for (let y = 0; y < this.size; y++) for (let x = 0; x < this.size; x++) {
      if (!inside(x, y)) continue;
      const up = !inside(x, y - 1), left = !inside(x - 1, y), down = !inside(x, y + 1), right = !inside(x + 1, y);
      let k = o.base ?? 2;
      if (o.body) k = o.body(x, y) ?? k;
      if (outline && (up || left || down || right)) k = 0;
      else if (!inside(x, y - 1 - (outline ? 1 : 0)) || !inside(x - 1 - (outline ? 1 : 0), y)) k = Math.min(4, k + (o.rim ?? 1));
      else if (!inside(x, y + 1 + (outline ? 1 : 0)) || !inside(x + 1 + (outline ? 1 : 0), y)) k = Math.max(1, k - 1);
      this.set(x, y, ramp, k);
    }
    return this;
  }

  // Sphere-like light: shade from the normal of a disc of radius r at (cx, cy), lit from the top left.
  static sphere(cx, cy, r, lo = 1, hi = 4) {
    return (x, y) => {
      const nx = (x + 0.5 - cx) / r, ny = (y + 0.5 - cy) / r;
      const l = -0.6 * nx - 0.6 * ny + 0.55 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      return Math.round(lo + (hi - lo) * Math.max(0, Math.min(1, (l + 0.35) / 1.2)));
    };
  }

  // Hand strokes: rows of characters, '.' or ' ' leaves the cell, other characters map to [ramp, shade] or null (erase).
  paint(x0, y0, rows, legend) {
    rows.forEach((row, j) => [...row].forEach((ch, i) => {
      if (ch === '.' || ch === ' ') return;
      if (!(ch in legend)) throw new Error(`no legend for '${ch}'`);
      const v = legend[ch];
      if (v === null) this.set(x0 + i, y0 + j, null); else this.set(x0 + i, y0 + j, v[0], v[1]);
    }));
    return this;
  }

  rgba() {
    const out = new Uint8Array(this.size * this.size * 4);
    this.cells.forEach((cell, i) => {
      if (!cell) return;
      const [r, g, b] = hex(ITEM_RAMPS[cell[0]][cell[1]]);
      out.set([r, g, b, 255], i * 4);
    });
    return out;
  }

  png() { return png(this.size, this.size, this.rgba()); }
}

// shape helpers (continuous coordinates, cell centres at +0.5)
export const disc = (cx, cy, r) => (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
export const ring = (cx, cy, r0, r1) => (x, y) => { const d = (x - cx) ** 2 + (y - cy) ** 2; return d <= r1 * r1 && d >= r0 * r0; };
export const box = (x0, y0, x1, y1) => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
// pointy-top hexagon of circumradius r
export const hexagon = (cx, cy, r) => (x, y) => {
  const dx = Math.abs(x - cx), dy = Math.abs(y - cy);
  return dx <= r * 0.866 && dy <= r - dx * 0.577;
};
export const gear = (cx, cy, body, outer, teeth, width = 0.35, phase = 0) => (x, y) => {
  const d = Math.hypot(x - cx, y - cy);
  if (d <= body) return true;
  if (d > outer) return false;
  return Math.cos(teeth * Math.atan2(y - cy, x - cx) + phase) > 1 - 2 * width;
};
export const union = (...ms) => (x, y) => ms.some((m) => m(x, y));
export const minus = (a, b) => (x, y) => a(x, y) && !b(x, y);

// Upscaled sheet of icons for review: nearest neighbour, one row per stage, each icon on the inventory slot grey
// (#8b8b8b, where players see it) and on a dark checker (the website and JEI dark themes).
export function sheet(rows, scale = 8, gap = 4) {
  const n = 2 * Math.max(...rows.map((r) => r.length));
  rows = rows.map((r) => { const m = n / 2; const pad = [...r, ...Array(m - r.length).fill(null)]; return [...pad, ...pad]; });
  const cell = 16 * scale;
  const w = gap + n * (cell + gap), h = gap + rows.length * (cell + gap);
  const out = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const half = x < w / 2;
    const c = half ? 0x8b : ((x >> 3) + (y >> 3)) & 1 ? 0x3a : 0x44;
    out.set([c, c, c + (half ? 0 : 4), 255], (y * w + x) * 4);
  }
  rows.forEach((row, j) => row.forEach((icon, i) => {
    if (!icon) return;
    const px = icon.rgba();
    for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) {
      const s = ((y / scale | 0) * 16 + (x / scale | 0)) * 4;
      if (px[s + 3] === 0) continue;
      out.set(px.subarray(s, s + 4), ((gap + j * (cell + gap) + y) * w + gap + i * (cell + gap) + x) * 4);
    }
  }));
  return png(w, h, out);
}
