// The lattice tower: posts, braces, galleries, the rails the carriage climbs and the goods lift that runs on a rack inside.
import { mk, beam, plate, armour, tube, chequer, grating, railing, steel, conc, hazard, lamp, black, bar, range, pick } from './c6_kit.mjs';
import { GZ, GM, BAY, TOWER } from './c5_spec.mjs';

const f = GZ + GM, y0 = 26, S = BAY / 3, white = beam('pnt', { s: S }), orange = plate('sig', { worn: 1 }), brace = beam('gun', { s: 40, solid: 1 }), girt = beam('pnt', { s: 25 });
// climbing rail: a polished head between two rows of rack teeth
const track = mk((d) => { const v = d.w <= 9; d.fill((x, y) => { const n = d.w; if (!v) return ['gun', 2]; if (n > 6) { if (x < 2 || x > n - 3) return y % 6 < 3 ? ['gun', x < 2 ? 4 : 3] : ['blk', 1]; return ['chr', x === 2 ? 2 : x === 3 ? 4 : x === n - 3 ? 1 : 3]; } return y % 6 < 3 ? ['gun', 3] : ['gun', 1]; }); });
const rack = mk((d) => d.fill((x, y) => (d.w > 3 ? null : (y % 4 < 2 ? ['alu', x === 0 ? 4 : 3] : ['gun', x === 0 ? 2 : 1]))));
const cage = mk((d) => d.fill((x, y) => (!d.side ? ['gun', 2] : x < 2 || x > d.w - 3 || y < 2 || y > d.h - 3 ? ['sig', x === 0 || y === 0 ? 4 : 2] : y > d.h - 12 && y < d.h - 8 ? ['sig', y === d.h - 11 ? 4 : 2] : (x + y) % 5 === 0 || (x - y + 500) % 5 === 0 ? ['gun', 3] : null)));
const crate = mk((d) => { d.fill((x, y) => ['oxy', y % 5 === 4 ? 0 : y % 5 === 0 ? 3 : 2]); d.hl(0, 0, d.w, 'oxy', 4); d.vl(2, 0, d.h, 'pnt', 3); d.vl(d.w - 3, 0, d.h, 'pnt', 3); });
const DIG = ['010110010010111', '110001010100111', '110001010001110', '101101111001001', '111100110001110', '011100111101111', '111001010010010', '111101111101111', '111101111001110'];
// number of the bay, stencilled; read from the ground it says how high things are
const number = (j) => mk((d) => { d.relief(0, 0, d.w, d.h, 'sig', 2); if (!d.side || d.w < 11) return; const x0 = (d.w >> 1) - 3, z0 = (d.h >> 1) - 5; [...DIG[j]].forEach((c, i) => { if (c === '1') d.r(x0 + (i % 3) * 2, z0 + Math.floor(i / 3) * 2, 2, 2, 'pnt', 4); }); });
const canvasSeat = mk((d) => d.fill((x, y) => ['acc', (x >> 1) % 2 ? 3 : 2]));

export function tower(b) {
  const NS = ['north', 'south'], UD = ['up', 'down'];
  b.box('tw_footing', [-54, -2, GZ - 46], [54, 7, GZ + 46], conc, { hide: ['down'] });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { b.box(`tw_boot${sx}${sz}`, [sx * (GM + 5), 7, GZ + sz * (GM + 5)], [sx * (GM - 16), 19, GZ + sz * (GM - 16)], plate('gun'), { hide: ['down'] }); b.box(`tw_shoe${sx}${sz}`, [sx * (GM + 2.5), 19, GZ + sz * (GM + 2.5)], [sx * (GM - 13.5), 44, GZ + sz * (GM - 13.5)], orange, { hide: ['down'] }); }
  const span = (tag, lo, hi) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(`tw_post${tag}${sx}${sz}`, [sx * GM, lo, GZ + sz * GM], [sx * (GM - 11), hi, GZ + sz * (GM - 11)], white, { hide: UD }); };
  const bay = (j) => { const y = y0 + j * BAY, up = y + BAY;
    for (const s of [-1, 1]) { b.box(`tw_girt${s}${j}`, [s * (GM - 1), up - 9, GZ - 25], [s * (GM - 9), up, GZ + 25], girt, { hide: NS }); for (const q of [-1, 1]) bar(b, `tw_x${s}${j}${q}`, [s * (GM - 5) + q * 1.3, y + 1, GZ - q * 24], [s * (GM - 5) + q * 1.3, up - 10, GZ + q * 24], 4, 5, brace, { hide: [...UD, s > 0 ? 'west' : 'east'] });
      b.box(`tw_hub${s}${j}`, [s * (GM - 1), y + BAY / 2 - 12, GZ - 7], [s * (GM - 9), y + BAY / 2 + 2, GZ + 7], number(j), { hide: [...UD, ...NS] }); }
    b.box(`tw_girtn${j}`, [-25, up - 9, GZ - GM + 1], [25, up, GZ - GM + 8], girt, { hide: ['east', 'west'] }); if (j < 5) b.box(`tw_girts${j}`, [-25, up - 9, f - 9], [25, up, f - 3], girt, { hide: ['east', 'west'] });
  };
  // gallery: open grating, toe board, rail; the shaft stays open for the counterweight and the lift
  const gallery = (i, y) => { b.box(`gal_floorb${i}`, [-GM - 18, y, GZ - GM - 16], [GM + 18, y + 3, GZ - 28], grating, { hide: ['south', 'east', 'west'] }); b.box(`gal_edgeb${i}`, [-GM - 19, y - 4, GZ - GM - 17], [GM + 19, y + 0.5, GZ - GM - 12], plate('sig', { s: 36, worn: 1 }), { hide: ['up'] });
    for (const s of [-1, 1]) { const inn = s > 0 ? 'west' : 'east'; b.box(`gal_floor${i}${s}`, [s * 25, y, GZ - 28], [s * (GM + 18), y + 3, f - 4], grating, { hide: NS }); b.box(`gal_edge${i}${s}`, [s * (GM + 14), y - 4, GZ - GM - 12], [s * (GM + 19), y + 0.5, f - 3.5], plate('sig', { s: 36, worn: 1 }), { hide: ['up', 'north'] }); b.box(`gal_r${i}${s}`, [s * (GM + 17), y + 3, GZ - GM - 16], [s * (GM + 18), y + 21, f - 4], railing, { hide: [...UD, ...NS] }); bar(b, `gal_knee${i}${s}`, [s * (GM + 1), y - 22, GZ - 30], [s * (GM + 15), y - 3, GZ - 30], 4, 5, steel('gun'), { hide: UD }); void inn; } b.box(`gal_rn${i}`, [-GM - 18, y + 3, GZ - GM - 16], [GM + 18, y + 21, GZ - GM - 15], railing, { hide: [...UD, 'east', 'west'] }); };
  const rails = (tag, lo, hi) => { for (const s of [-1, 1]) { b.box(`tw_rail${tag}${s}`, [s * 20, lo, f - 1], [s * 28, hi, f + 6], track, { hide: [...UD, 'north'] }); } }, guides = (tag, lo, hi) => { for (const s of [-1, 1]) b.box(`lf_rack${tag}${s}`, [s * 13, lo, GZ - 21], [s * 16, hi, GZ - 18], rack, { hide: UD }); }, top6 = y0 + 6 * BAY;
  span('', 20, top6); rails('', 400, top6); guides('', 20, top6); for (const j of range(6)) bay(j); gallery(0, 300); gallery(1, 690);
  for (const j of range(9)) if (j > 5) b.group(`bay${j}`, [0, y0 + j * BAY, GZ], () => { const a = y0 + j * BAY; span(j, a, a + BAY); rails(j, a, a + BAY); guides(j, a, a + BAY); bay(j); if (j === 6) gallery(2, 880); });
  b.box('tw_ladder', [-GM + 11, 26, GZ - GM - 1], [-GM + 20, top6 - 60, GZ - GM], mk((d) => d.fill((x, y) => (x < 2 || x > d.w - 3 ? ['alu', x === 0 || x === d.w - 2 ? 4 : 1] : y % 8 === 3 ? ['alu', 4] : y % 8 === 4 ? ['alu', 1] : null))), { hide: [...UD, 'east', 'west'] });
  // the landing at the foot of the lift: sill, gate post with its call button
  b.box('lf_sill', [-19, 7, GZ - 32], [19, 13, GZ - 8], hazard, { hide: ['down'] }); b.box('lf_post', [24, 7, GZ - 48], [30, 34, GZ - 43], plate('sig'), { hide: ['down'] }); b.box('lit_lf_call', [25, 27, GZ - 48.6], [29, 31, GZ - 48], lamp('lampT'), { hide: ['south'] });
  // the lift: a cage on two pinions, with whatever the crew needs up there
  b.group('mv_lift', [0, 40, GZ - 19], () => { const z0 = GZ - 27, z1 = GZ - 11; b.box('lf_floor', [-12, 14, z0], [12, 18, z1], orange); b.box('lf_cage', [-12, 18, z0], [12, 46, z1], cage, { hide: UD }); b.box('lf_roof', [-12.5, 46, z0 - 0.5], [12.5, 50, z1 + 0.5], plate('pnt')); b.box('lf_motor', [-7, 50, z0 + 3], [7, 58, z1 - 3], plate('gun', { f: 'v' }), { hide: ['down'] }); b.box('lf_crate', [-8, 18, z0 + 3], [4, 29, z1 - 2], crate, { hide: ['down'] }); b.box('lit_lf_lamp', [-5, 45, z0 + 5], [5, 46.2, z1 - 5], lamp('lampW2'), { hide: ['up'] }); });
  // gallery furniture: a fuse box, and the chair somebody carried up to watch the launches
  b.box('gal_fuse', [GM + 1, 694, GZ - 14], [GM + 9, 716, GZ + 4], plate('pnt', { f: 'g', s: 40 }), { hide: ['down', 'west'] }); b.box('gal_fuse2', [-GM - 9, 304, GZ - 14], [-GM - 1, 326, GZ + 4], plate('pnt', { f: 'h', s: 40 }), { hide: ['down', 'east'] });
  const c = [30, 693, GZ - 44], q = { origin: c, rotation: [0, -28, 0] }; b.box('gal_seat', [c[0] - 5, c[1] + 6, c[2] - 5], [c[0] + 5, c[1] + 8, c[2] + 5], canvasSeat, q); b.box('gal_back', [c[0] - 5, c[1] + 8, c[2] - 6], [c[0] + 5, c[1] + 17, c[2] - 4.5], canvasSeat, q); b.box('gal_frame', [c[0] - 5, c[1], c[2] - 5], [c[0] + 5, c[1] + 6, c[2] + 5], mk((d) => d.fill((x, y) => (d.side && (x === y || x === d.w - 1 - y || x === d.w - 2 - y || x === y + 1) ? ['alu', 3] : null))), { ...q, hide: UD }); b.box('gal_mug', [c[0] + 9, c[1], c[2] - 1], [c[0] + 12, c[1] + 4, c[2] + 2], plate('pnt'), { hide: ['down'] });
  void armour; void chequer; void tube; void black; void pick; void TOWER;
}
// what the top carries down the front: ten lamps that count the wait, each in a caged housing
export function waitColumn(b) { const amber = lamp('lampT'), box = mk((d) => { d.fill((x, y) => ['blk', 2]); d.hl(0, 0, d.w, 'gun', 4); d.hl(0, d.h - 1, d.w, 'gun', 1); d.vl(0, 0, d.h, 'gun', 3); d.vl(d.w - 1, 0, d.h, 'gun', 1); if (d.w > 7) d.r(2, 3, d.w - 4, d.h - 6, 'lampT', 0); });
  b.box('tl_strip', [-8, 570, f - 3], [8, 1032, f + 0.6], beam('gun', { s: 45, solid: 1 }), { hide: ['up'] }); for (const i of range(10)) { const y = 578 + i * 45; b.box(`tl_case${i}`, [-6, y, f + 0.6], [6, y + 36, f + 2.4], box, { hide: ['north', 'down'] }); b.group(`tl_on${i}`, [0, y + 18, f + 2], () => { b.box(`lit_tl${i}`, [-4, y + 3, f + 2.4], [4, y + 33, f + 3], amber, { hide: ['north', 'up', 'down', 'east', 'west'] }); }); } }
