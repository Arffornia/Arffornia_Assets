// Second pass on the picked concepts: a detail coat over the v1 finish, visible steam lines, and named clips.
// lib.mjs stays as it was, so the first-round candidates still build the same.
import { addRamp, RAMPS } from '../../tools/pix/pix.mjs';
import { M as M1, oct, hsh, mat, animate, ramp } from './lib.mjs';

addRamp('verd', ['#3b3f34', '#56604c', '#75806a', '#95a08a', '#bcc4ae'], null);
addRamp('rust', ['#35180d', '#5a2a15', '#7d3e1e', '#9c552c', '#bd7443'], null);
// the vat's third version: a polished bell over darker copper, so the bell leads
addRamp('polish', ['#662614', '#a74a26', '#d9723f', '#ef9761', '#ffd0a0'], null);
addRamp('cudark', ['#2c130c', '#59281a', '#7f4029', '#a05a3b', '#c47f5e'], null);
addRamp('wheelred', ['#3f0f0c', '#6f1a14', '#9c2a1e', '#bf4530', '#dd7355'], null);

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const NAMES = ['gun', 'redbrick', 'stone', 'sig', 'cu', 'steelb', 'brass', 'soot', 'cudark'];
let look; const index = () => (look ||= new Map(NAMES.flatMap((n) => RAMPS[n].map((h, i) => [rgb(h).join(), [n, i]]))));

const isCap = (c) => c.face === 'up' || c.face === 'down';
// Rolled plates: a seam every `step` px along the long side, a rivet column beside it, plates one tone apart.
function plates(p, ramp, step, o = {}) {
  const { w, h } = p; if (w < 9 || h < 7) return;
  const lying = w >= h, L = lying ? w : h, W = lying ? h : w, n = Math.max(1, Math.round(L / step)), size = L / n;
  const put = (u, v, i) => p.set(lying ? u : v, lying ? v : u, ramp, i, true);
  for (let k = 0; k < n; k++) if (hsh(k, 5, p.seed) < 0.4) for (let u = Math.ceil(k * size) + 1; u < (k + 1) * size - 1; u++) for (let v = 1; v < W - 1; v++) p.shift(lying ? u : v, lying ? v : u, -1, ramp);
  for (let k = 1; k < n; k++) { const s = Math.round(k * size); for (let v = 1; v < W - 1; v++) { put(s, v, 0); put(s + 1, v, 3); } if (o.rivets !== false) for (let v = 2; v < W - 2; v += 3) { put(s - 2, v, 4); put(s - 2, v + 1, 1); } }
}
// flat patches two or three px wide, one tone up or down: hand-placed clusters, never single-pixel noise
const patches = (p, ramp, dark, light) => { for (let y = 1; y < p.h - 1; y++) for (let x = 1; x < p.w - 1; x++) { const row = y >> 1, t = hsh((x + (row % 3) * 2) >> 2, row, p.seed + 7); if (t < dark) p.shift(x, y, -1, ramp); else if (t > 1 - light) p.shift(x, y, 1, ramp); } };
const flecks = (p, from, to, i, n, at) => { for (let k = 0; k < n; k++) { const [x, y, len] = at(k); for (let j = 0; j < len; j++) if (p.ramp(x, y + j) === from) p.set(x, y + j, to, Math.max(0, i - (j > 1 ? 1 : 0)), true); } };
const along = (p, salt, len = 3) => (k) => [1 + Math.floor(hsh(k, salt, p.seed) * (p.w - 2)), 1 + Math.floor(hsh(k, salt + 1, p.seed) * Math.max(1, p.h - 3)), 1 + Math.floor(hsh(k, salt + 2, p.seed) * len)];

const copper = (cu) => (p) => {
  if (Math.min(p.w, p.h) < 5) { flecks(p, cu, 'verd', 2, Math.floor(Math.max(p.w, p.h) / 12), along(p, 31, 2)); return; }
  if (isCap(p)) plates(p, cu, 12); patches(p, cu, 0.09, 0.03);
  // verdigris runs down from the seams, where water sits
  for (let x = 1; x < p.w - 1; x++) { const t = hsh(x >> 1, 3, p.seed + 19); if (t < 0.08) for (let j = 0; j < 1 + Math.floor(t * 24); j++) if (p.ramp(x, 2 + j) === cu) p.set(x, 2 + j, 'verd', j === 0 ? 3 : 2); if (hsh(x, 8, p.seed) < 0.07 && p.ramp(x, p.h - 2) === cu) p.set(x, p.h - 2, 'verd', 1); }
};

const DETAIL = {
  redbrick(p) {
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      const row = y >> 2, sx = x + (row & 1 ? 4 : 0), t = hsh(sx >> 3, row, p.seed + 3), [n, i] = p.at(x, y) || []; if (n !== 'redbrick' || i === 0) continue;
      if (t < 0.16) p.shift(x, y, -1); else if (t < 0.22) p.set(x, y, 'soot', i + 1); else if (t > 0.87) p.shift(x, y, 1);
      if ((sx % 8 === 0 || sx % 8 === 6) && y % 4 === 0 && hsh(sx >> 3, row, p.seed + 11) < 0.22) p.set(x, y, 'redbrick', 0);
      if ((sx % 8 === 3 || sx % 8 === 4) && y % 4 === 1 && hsh(sx >> 3, row, p.seed + 17) < 0.2) p.set(x, y, 'redbrick', 1);
    }
    if (!isCap(p) && p.h > 24) for (let y = 0; y < 9; y++) for (let x = 0; x < p.w; x++) if (hsh(x >> 1, y >> 1, p.seed + 21) > 0.25 + y / 12) p.shift(x, y, -1);
  },
  stone(p) {
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const t = hsh(x >> 3, y >> 3, p.seed + 3); if (t < 0.22) p.shift(x, y, -1, 'stone'); const u = x % 8, v = y % 8; if (!p.calm && u > 0 && v > 0 && u < 6 && v < 6 && hsh(x >> 1, y >> 1, p.seed + 5) < 0.05) p.shift(x, y, -1, 'stone'); }
    if (!p.calm && isCap(p) && p.w > 20) for (let k = 0; k < (p.w * p.h) / 260; k++) { let x = (hsh(k, 1, p.seed) * p.w) | 0, y = ((hsh(k, 2, p.seed) * p.h) >> 3) * 8; for (let j = 0; j < 6; j++) { p.set(x, y + j, 'stone', 1); if (hsh(k, j + 9, p.seed) < 0.45) x += hsh(k, 4, p.seed) < 0.5 ? 1 : -1; } }
  },
  gun(p) {
    if (Math.min(p.w, p.h) < 5) { flecks(p, 'gun', 'rust', 2, Math.floor(Math.max(p.w, p.h) / 28), along(p, 31, 2)); return; }
    plates(p, 'gun', 11); if (!p.calm) patches(p, 'gun', 0.07, 0.015);
    flecks(p, 'gun', 'rust', 2, Math.ceil((p.w * p.h) / (p.calm ? 600 : 260)), along(p, 31)); if (p.calm) return;
    for (let k = 0; k < (p.w * p.h) / 500; k++) { const [x, y] = along(p, 47)(k); for (let j = 0; j < 3; j++) if (p.ramp(x + j, y - j) === 'gun') p.set(x + j, y - j, 'gun', 3); }
  },
  sig(p) {
    if (Math.min(p.w, p.h) < 5) { flecks(p, 'sig', 'gun', 2, Math.floor(Math.max(p.w, p.h) / 9), (k) => [hsh(k, 3, p.seed) < 0.5 ? 0 : p.w - 1, Math.floor(hsh(k, 4, p.seed) * p.h), 2]); return; }
    plates(p, 'sig', 13); if (!p.calm) patches(p, 'sig', 0.06, 0.03);
    // paint is lost where hands and tools hit it: the corners and the lower edge
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const cx = Math.min(x, p.w - 1 - x), cy = p.h - 1 - y, e = Math.min(cx, cy); if (e < 3 && p.ramp(x, y) === 'sig' && hsh(x >> 1, y >> 1, p.seed + 13) < [0.3, 0.2, 0.1][e] * (cx + cy < 6 ? 1.8 : 0.35)) p.set(x, y, 'gun', e === 0 ? 3 : 2); }
  },
  cu: copper('cu'), cudark: copper('cudark'),
  steelb(p) { const v = p.h >= p.w, L = v ? p.h : p.w; for (let u = 3; u < L - 2; u++) { const t = hsh(u >> 1, 2, p.seed + 5); if (t < 0.12) for (let k = 1; k < (v ? p.w : p.h) - 1; k++) p.shift(v ? k : u, v ? u : k, -1, 'steelb'); } if (Math.min(p.w, p.h) > 6) patches(p, 'steelb', 0.1, 0.06); },
  brass(p) { if (Math.min(p.w, p.h) < 4) return; patches(p, 'brass', 0.14, 0.07); for (let x = 1; x < p.w - 1; x++) if (hsh(x, 6, p.seed) < 0.18) p.shift(x, p.h - 2, -2, 'brass'); },
};
// End faces of drums, wheels and domes: turned on a lathe, so the detail follows the circle (45 degree rivets
// and seams). The pattern repeats every 45 degrees, hence it matches across the crossed slabs of a prism.
function turned(p, ramp) {
  const R = Math.max(p.w, p.h) / 2; if (R < 5) return;
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const dx = x + 0.5 - p.w / 2, dy = y + 0.5 - p.h / 2, d = Math.hypot(dx, dy), a = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 45, off = (t) => Math.min(Math.abs(a - t), 45 - Math.abs(a - t)) * d * Math.PI / 180;
    let i = d > R - 1.1 ? 1 : ramp === 'cu' ? 3 : 2;
    if (R > 9 && Math.abs(d - (R - 4.6)) < 0.5) i = 1; else if (R > 9 && Math.abs(d - (R - 5.6)) < 0.5) i = 3;
    if (d < R - 1.1 && d > R - 4.4 && off(22.5) < 0.55 && R > 9) i = 0;
    const rr = R > 9 ? R - 2.7 : R - 2.4; if (Math.abs(d - rr) < 0.6 && off(0) < 0.6) i = 4;
    p.set(x, y, ramp, i);
  }
}
const KEEP = new Set([M1.mouth, M1.hole, M1.gauge, M1.firebed, M1.flame]);
const coats = new Map(), AXIS_CAPS = { x: ['east', 'west'], y: ['up', 'down'], z: ['north', 'south'] };
function coat(m, axis, calm) {
  if (!DETAIL[m.ramp] || KEEP.has(m)) return m;
  const key = (axis || 'box') + (calm ? '_calm' : ''); if (!coats.has(m)) coats.set(m, {}); const made = coats.get(m);
  if (!made[key]) made[key] = { ...m, paint(c) {
    m.paint(c); const inside = (x, y) => x >= 0 && y >= 0 && x < c.w && y < c.h;
    const p = { w: c.w, h: c.h, seed: c.seed, face: c.face, calm, at: (x, y) => (inside(x, y) ? index().get(c.get(x, y).slice(0, 3).join()) : undefined), ramp: (x, y) => p.at(x, y)?.[0],
      set: (x, y, n, i, same) => { if (inside(x, y) && (!same || p.at(x, y))) c.put(x, y, rgb(RAMPS[n][Math.max(0, Math.min(4, i))])); },
      shift: (x, y, d, only) => { const q = p.at(x, y); if (q && (!only || q[0] === only)) p.set(x, y, q[0], Math.max(q[1] ? 1 : 0, q[1] + d)); } };
    if (axis && AXIS_CAPS[axis].includes(c.face)) { if (Math.max(c.w, c.h) >= 10) turned(p, m.ramp); } else DETAIL[m.ramp](p);
  } };
  return made[key];
}
// calm: plates, seams and edge wear stay, the scattered patches go
export function skin(b, { calm = false } = {}) {
  let axis = null; const box = b.box.bind(b); b.box = (n, f, t, m, o) => box(n, f, t, n.startsWith('port_') ? m : coat(m, axis, calm), o);
  const prism = b.prism.bind(b); b.prism = (n, c, r, len, ax, m, ...rest) => { axis = ax; const out = prism(n, c, r, len, ax, m, ...rest); axis = null; return out; };
  return b;
}

const disc = (ramp, fn) => ({ ramp, paint(c) { const face = Math.min(c.w, c.h) > 2; for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const dx = x + 0.5 - c.w / 2, dy = y + 0.5 - c.h / 2; const [n, i] = face ? fn(dx, dy, Math.max(c.w, c.h) / 2) : [ramp, 3]; c.put(x, y, rgb(RAMPS[n][i])); } } });
export const V = {
  wheel: disc('wheelred', (x, y, R) => { const d = Math.max(Math.abs(x), Math.abs(y)); return d < 1.1 ? ['brass', 4] : d > R - 1.1 ? ['wheelred', y < 0 ? 4 : 2] : Math.abs(x) < 0.8 || Math.abs(y) < 0.8 ? ['wheelred', 3] : ['soot', 1]; }),
  flames: mat('fire', { all: (d) => d.fill((x, y) => { const top = d.h * (0.1 + 0.45 * hsh(x >> 1, 3, d.seed)), f = (y - top) / (d.h - top); return x % 4 === 3 ? ['gun', 1] : f < 0 ? ['soot', 1] : ['fire', f < 0.3 ? 1 : f < 0.6 ? 2 : f < 0.85 ? 3 : 4]; }) }, { raw: true }),
  pipeDark: mat('cudark', { all: (d) => { const v = d.h >= d.w; d.fill((x, y) => { const u = v ? y : x, w = v ? x : y; return ['cudark', u % 9 === 8 ? 1 : w === 0 ? 4 : 3]; }); } }),
  cuDark: mat('cudark', { side(d) { d.fill((x, y) => ['cudark', y < d.h * 0.22 ? 3 : y < d.h * 0.72 ? 2 : 1]); if (d.w >= 7 && d.h >= 7) { d.vline(d.w - 1, 1, d.h - 2, 'cudark', 0); d.vline(0, 1, d.h - 2, 'cudark', 4); for (const y of [1, d.h - 3]) d.rivets(1, y, d.w - 2, 'cudark', { step: 3, shadow: 0 }); } }, top: (d) => d.fill(() => ['cudark', 2]) }),
  // cast elbow: raised frame, four bolts
  elbow: mat('cudark', { all(d) { d.fill((x, y) => ['cudark', y < d.h / 2 ? 3 : 2]); if (Math.min(d.w, d.h) < 4) return; d.rings(0, 0, d.w, d.h, [['cudark', 1]]); for (let x = 0; x < d.w; x++) d.px(x, 0, 'cudark', 4); } }),
  // polished bell: broad clean bands of light, one row of rivets, rings and eight seams on top
  bell: mat('polish', {
    side(d) { d.fill((x, y) => ['polish', y === 0 ? 4 : y < d.h * 0.45 ? 3 : y < d.h - 1 ? 2 : 1]); if (d.h >= 5) for (let x = 2; x < d.w - 1; x += 4) { d.px(x, d.h - 3, 'polish', 4); d.px(x, d.h - 2, 'polish', 0); } },
    top(d) { const R = Math.max(d.w, d.h) / 2; d.fill((x, y) => { const dx = x + 0.5 - d.w / 2, dy = y + 0.5 - d.h / 2, r = Math.hypot(dx, dy), a = ((Math.atan2(dy, dx) * 180) / Math.PI + 360) % 45; return ['polish', r > R - 1.2 ? 4 : Math.abs(a - 22.5) * r * Math.PI / 180 < 0.55 ? 1 : r > R - 2.4 ? 3 : 2]; }); },
  }, { raw: true }),
  // copper steam pipe: one lit edge, a lap joint every few px
  pipe: mat('cu', { all: (d) => { const v = d.h >= d.w; d.fill((x, y) => { const u = v ? y : x, w = v ? x : y; return ['cu', u % 9 === 8 ? 1 : w === 0 ? 4 : 3]; }); } }),
  cold: mat('soot', { all: (d) => { d.rings(0, 0, d.w, d.h, [['gun', 3], ['gun', 1]]); d.rect(2, 2, d.w - 4, d.h - 4, 'soot', 0); for (let x = 2; x < d.w - 2; x++) { d.px(x, d.h - 3, 'soot', hsh(x, 2, d.seed) < 0.4 ? 3 : 2); if (hsh(x >> 1, 1, d.seed) < 0.5) d.px(x, d.h - 4, 'soot', 2); } for (let x = 4; x < d.w - 3; x += 4) d.vline(x, 2, d.h - 4, 'gun', 1); } }, { raw: true }),
};

// ------------------------------------------------------------------ steam line
const AX = 'xyz';
// Straight runs between square elbow castings, bolted flanges at both ends of every run and along the long ones.
export function pipe(b, id, pts, { r = 1.5, m = V.pipe, joint = M1.brass, elbow = M1.brass, lip = 0.9, every = 13 } = {}) {
  const e = r + 0.7;
  pts.slice(1).forEach((q, s) => {
    const a = pts[s], k = [0, 1, 2].find((i) => Math.abs(q[i] - a[i]) > 0.01), dir = Math.sign(q[k] - a[k]), lo = a[k] + (s ? dir * (e - 0.4) : 0), hi = q[k] - (s < pts.length - 2 ? dir * (e - 0.4) : 0), len = Math.abs(hi - lo), at = (v) => a.map((c, i) => (i === k ? v : c));
    oct(b, `${id}_run${s}`, at((lo + hi) / 2), r, len, AX[k], m);
    const n = Math.max(1, Math.round(len / every)), short = len < 3; for (let i = 0; i <= (len < 1.4 ? -1 : short ? 0 : n); i++) { const v = lo + dir * (short ? len / 2 : 1.1 + ((len - 2.2) * i) / n); oct(b, `${id}_fl${s}_${i}`, at(v), r + lip, 1.4, AX[k], joint); }
    if (s < pts.length - 2) b.box(`${id}_elbow${s}`, q.map((v) => v - e), q.map((v) => v + e), elbow);
  });
}
// Stop valve on a line: brass body, stem, red handwheel facing `side` (+1 or -1) along `axis`. The wheel is a bone.
export function valve(b, id, at, axis, side, { body = 2.8, reach = 3, R = 3.6 } = {}) {
  const k = AX.indexOf(axis), on = (a, z, half) => [0, 1, 2].map((i) => (i === k ? at[i] + side * a : at[i] + z * half));
  b.box(`${id}_body`, at.map((v) => v - body), at.map((v) => v + body), M1.brass);
  b.box(`${id}_stem`, on(body - 0.3, -1, 1), on(body + reach, 1, 1), M1.steel);
  b.group(id, on(body + reach, 0, 0), () => b.box(`${id}_wheel`, on(body + reach - 0.4, -1, R), on(body + reach + 1.2, 1, R), V.wheel));
}
// Open pipe end: a rim with a black hole, level with the top of the pipe
export function openEnd(b, id, [x, y, z], r, m = M1.brass) { oct(b, `${id}_lip`, [x, y - 0.7, z], r, 1.4, 'y', m); const h = r * 0.62; b.box(`${id}_mouth`, [x - h, y - 0.5, z - h], [x + h, y + 0.06, z + h], M1.hole); }
// Fire behind a cold grate: a bone that grows out of the ash, so a stopped machine has no fire.
export function fire(b, id, [x0, y0, z0], [x1, y1, z1], m = V.flames) { b.group(id, [(x0 + x1) / 2, y0, (z0 + z1) / 2], () => b.box(`${id}_glow`, [x0, y0, z0], [x1, y1, z1], m)); }
export const HIDE = [0.01, 0.01, 0.01];
export const shown = (k) => (k < 0.03 ? HIDE : [1, k, 1]);
export const flicker = (t, n) => 0.94 + 0.06 * Math.cos((2 * Math.PI * t * n));

// ------------------------------------------------------------------ clips
// make(name, len, bones, once): `working` must come first, older viewers play the first clip.
export function clip(b, name, len, bones, once) { animate(b, len, bones, name); if (once) b.anims.at(-1).loop = 'hold'; }
export const still = (bones, t0) => Object.fromEntries(Object.entries(bones).map(([bone, ch]) => [bone, Object.fromEntries(Object.entries(ch).map(([c, fn]) => [c, typeof t0 === 'function' ? (t) => fn(t0(t)) : () => fn(t0)]))]));
export { ramp };
