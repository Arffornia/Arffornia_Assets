// Two other bases for the pad, picked with BASE. The rocket keeps its height in the file and the ground rises by UP, so arms, motion and tower stay as they are.
//   fosse: a low ring mount over a flame trench cut in the ground.   butte: a hill with the trench through it and stairs up the front.
import * as P from '../../tools/pix/pix.mjs';
import { mk, plate, pick, conc, steel, chequer, hazard, range } from './c6_kit.mjs';
import { prune } from './c5_model.mjs';
import { BASE, UP, HILL, PAD, BX, GZ, GM } from './c5_spec.mjs';

P.addRamp('grs', ['#557a34', '#628d3e', '#6d9b45', '#74a34a', '#7bab50']);
P.addRamp('drt', ['#5c402a', '#6c4c34', '#79553a', '#866043', '#93694a']);
const noise = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const slab = mk((d) => d.fill((x, y) => (x % 32 === 0 || y % 32 === 0 ? ['tnk', 1] : ['tnk', noise(x >> 1, y >> 1) > 0.86 ? 2 : 3])));
const fire = mk((d) => d.fill((x, y) => { const row = y >> 3, j = (x + (row % 2) * 8) % 16; return y % 8 === 0 || j === 0 ? ['blk', 1] : ['gun', noise((x + (row % 2) * 8) >> 4, row) > 0.7 ? 3 : 2]; }));
const HALF = 56, HOLE = [208, 64];
const strip = (b, re) => { const gone = new Set(b.elements.filter((e) => re.test(e.name)).map((e) => e.uuid)), walk = (l) => l.filter((c) => (typeof c === 'string' ? !gone.has(c) : (c.children.splice(0, c.children.length, ...walk(c.children)), true))); b.elements = b.elements.filter((e) => !gone.has(e.uuid)); b.root.splice(0, b.root.length, ...walk(b.root)); };
// a ring of eight straight beams; `keep` leaves out the ones another ring already covers
function ring(b, n, [x, z], r, w, y0, y1, m, keep = () => true) { const t = Math.tan(Math.PI / 8); for (const i of range(8)) { const a = i * 45, q = [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)]; if (!keep(q)) continue; b.box(`${n}${i}`, [x - (r + w) * t, y0, z + r], [x + (r + w) * t, y1 - (i % 2) * 0.1, z + r + w], m, { origin: [x, y0, z], rotation: [0, a, 0] }); } }

export function pad(b) {
  strip(b, /^(tr_|wl_|lit_dock|wk_)/); prune(b, /^(soot_pit|cd_on)/); strip(b, /^cd_/);
  const floor = BASE === 'fosse' ? UP - 80 : UP, lip = BASE === 'fosse' ? UP + 4 : PAD - 13, end = BASE === 'fosse' ? 144 : 192;
  b.group('pad_base', [0, UP, 0], () => {
    for (const s of [-1, 1]) {
      b.box(`pb_wall${s}`, [-(BASE === 'fosse' ? 208 : 144), floor, s * HALF], [BASE === 'fosse' ? 208 : 144, lip, s * 64], pick({ up: hazard, all: fire }), { hide: ['down'] });
      // the splitter throws the fire to both ends
      for (const [i, [x0, y0, x1, y1]] of [[0, 52, 22, 26], [22, 26, 62, 8], [62, 8, end, 0]].entries()) { const L = Math.hypot(x1 - x0, y0 - y1), a = (Math.atan2(y0 - y1, x1 - x0) * 180) / Math.PI; b.box(`pb_split${s}${i}`, [s * x0, floor + y0 - 6, -HALF], [s * (x0 + L + 1), floor + y0, HALF], fire, { hide: ['down', 'north', 'south'], origin: [s * x0, floor + y0, 0], rotation: [0, 0, -s * a] }); }
      if (BASE === 'fosse') { const L = Math.hypot(64, 80), a = (Math.atan2(80, 64) * 180) / Math.PI; b.box(`pb_ramp${s}`, [s * 144, floor - 6, -HALF], [s * (144 + L), floor, HALF], fire, { hide: ['down', 'north', 'south'], origin: [s * 144, floor, 0], rotation: [0, 0, s * a] }); }
    }
    if (BASE === 'fosse') mount(b); else hill(b);
  });
  foot(b, BASE === 'fosse' ? UP : UP + HILL);
}
function mount(b) {
  const band = plate('pnt', { s: 32 }), leg = plate('gun', { s: 40 }), y0 = PAD - 34, y1 = PAD - 8, face = pick({ up: chequer('gun'), down: chequer('gun'), all: band });
  ring(b, 'pm_ring', [0, 0], 84, 16, y0, y1, face); ring(b, 'pm_low', [0, 0], 86, 11, y0 - 5, y0, plate('sig'));
  for (const s of [-1, 1]) ring(b, `pm_side${s}`, [s * BX, 0], 44, 12, y0 + 1, y1 - 1, face, (q) => q[0] * s > -0.1);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * 68, z = sz * 76; b.box(`pm_leg${sx}${sz}`, [x - 11, UP, z - 11], [x + 11, y0 - 4, z + 11], leg, { hide: ['down'] }); b.box(`pm_shoe${sx}${sz}`, [x - 16, UP, z - 12], [x + 16, UP + 12, z + 16], conc, { hide: ['down'] }); b.box(`pm_out${sx}${sz}`, [sx * 112 - 7, UP, sz * 66 - 9], [sx * 112 + 7, y0 - 9, sz * 66 + 9], leg, { hide: ['down'] }); b.box(`pm_outs${sx}${sz}`, [sx * 112 - 8, y0 - 9, sz * 38], [sx * 112 + 8, y0 + 1, sz * 77], leg, {}); }
  for (const s of [-1, 1]) b.box(`pm_pipe${s}`, [-128, UP + 14, s * 88], [128, UP + 21, s * 95], steel('chr'), {});
}
const grass = mk((d) => d.fill((x, y) => (d.side ? (y < 3 + noise(x >> 1, 4) * 4 ? ['grs', noise(x, y) > 0.5 ? 2 : 3] : ['drt', noise(x >> 1, y >> 1) > 0.6 ? 2 : 3]) : ['grs', Math.floor(noise(x >> 1, y >> 1) * 4) + 1])));
function hill(b) {
  const T = UP + HILL, top = pick({ up: slab, all: slab });
  for (const s of [-1, 1]) { const z0 = s > 0 ? 64 : -GM + GZ - 4, z1 = s > 0 ? 116 : -64; b.box(`ph_top${s}`, [-144, UP, z0], [144, T, z1], top, { hide: ['down'] }); b.box(`ph_kerb${s}`, [-144, T, s > 0 ? 112 : z0], [144, T + 4, s > 0 ? 116 : z0 + 4], hazard, { hide: ['down'] });
    range(3).forEach((i) => { const h = HILL - 16 - i * 32, x = 144 + i * 16; for (const q of [-1, 1]) { b.box(`ph_t${s}${q}${i}`, [q * x, UP, z0], [q * (x + 16), UP + h, z1 + (s > 0 ? (i + 1) * 16 : 0)], grass, { hide: ['down', q > 0 ? 'west' : 'east'] }); if (s > 0) b.box(`ph_f${q}${i}`, [q * 44, UP, 116 + i * 16], [q * (144 + i * 16), UP + h, 132 + i * 16], grass, { hide: ['down', 'north'] }); } }); }
  range(HILL / 8).forEach((i) => b.box(`ph_step${i}`, [-40, UP, 116 + i * 8], [40, T - i * 8, 124 + i * 8], slab, { hide: ['down', 'north'] }));
  for (const q of [-1, 1]) b.box(`ph_side${q}`, [q * 40, UP, 116], [q * 45, T - 40, 172], slab, { hide: ['down'] });
}
// the tower comes out of the ground higher up, on a new footing
function foot(b, y) {
  strip(b, /^(tw_footing|tw_boot|tw_shoe|lf_sill|lf_post|lit_lf_call)/);
  b.box('pb_footing', [-54, y - 2, GZ - 36], [54, y + 7, GZ + 46], conc, { hide: ['down'] }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(`pb_boot${sx}${sz}`, [sx * (GM + 4), y + 7, GZ + sz * (GM + 4)], [sx * (GM - 15), y + 30, GZ + sz * (GM - 15)], plate('sig', { worn: 1 }), { hide: ['down'] });
}
// everything built since `from` goes up with the ground; the paving opens over the trench and the post leaves the stairs
export function raise(b, from) {
  const hole = BASE === 'fosse' ? HOLE : null, add = [];
  if (hole) { const cut = b.elements.slice(from).filter((e) => /^(gr_|kb_)/.test(e.name) && e.from[0] < hole[0] && e.to[0] > -hole[0] && e.from[2] < hole[1] && e.to[2] > -hole[1]); for (const e of cut) add.push([e.from, e.to]); for (const e of cut) e.name = `zz_${e.name}`; strip(b, /^zz_/); }
  const moved = new Set(), up = (v) => { if (v && !moved.has(v)) { moved.add(v); v[1] += UP; } }, lift = (l) => { for (const g of l) if (typeof g !== 'string') { up(g.origin); lift(g.children); } };
  const mine = new Set(b.elements.slice(from).map((e) => e.uuid)), owns = (g) => g.children.some((c) => (typeof c === 'string' ? mine.has(c) : owns(c)));
  lift(b.root.filter((g) => typeof g !== 'string' && owns(g))); const dz = BASE === 'butte' ? 112 : 0, post = new Set(), walk = (g, on) => { for (const c of g.children) typeof c === 'string' ? on && post.add(c) : walk(c, on || c.name === 'post'); }; if (dz) for (const g of b.root) if (typeof g !== 'string') walk({ children: [g] }, false);
  for (const e of b.elements.slice(from)) for (const v of [e.from, e.to, e.origin]) { if (v && !moved.has(v) && post.has(e.uuid)) v[2] += dz; up(v); }
  b.group('pad_paving', [0, UP, 0], () => add.forEach(([f, t], i) => { for (const s of [-1, 1]) { const z0 = s > 0 ? Math.max(64, f[2]) : f[2], z1 = s > 0 ? t[2] : Math.min(-64, t[2]); if (z1 > z0) b.box(`pv_${i}${s}`, [f[0], UP, z0], [t[0], UP + 1, z1], slab, { hide: ['down'] }); } for (const s of [-1, 1]) if (s > 0 ? t[0] > HOLE[0] : f[0] < -HOLE[0]) b.box(`pe_${i}${s}`, [s > 0 ? HOLE[0] : f[0], UP, Math.max(-64, f[2])], [s > 0 ? t[0] : -HOLE[0], UP + 1, Math.min(64, t[2])], slab, { hide: ['down'] }); }));
}
