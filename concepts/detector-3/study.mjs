// Work base: the detector as grey volumes, three depths in the shape of concept B. No texture on purpose.
//   node concepts/detector-3/study.mjs <out dir>  ->  study_a.bbmodel, study_b.bbmodel, study_c.bbmodel
// The beam runs along x at y = 40, the front is south. `u` is the distance from the middle of the gap.
import fs from 'node:fs'; import path from 'node:path';
import { make, made, px } from './world.mjs';
const C = 40, grey = (h) => px((x, y, c) => (x === 0 || y === 0 ? h[0] : x === c.w - 1 || y === c.h - 1 ? h[2] : h[1]));
const M = { frame: grey(['#8b8b8e', '#77777a', '#5e5e61']), mid: grey(['#b4b4b6', '#a0a0a2', '#858587']), pale: grey(['#dcdcdc', '#c8c8c9', '#a9a9ab']), dark: grey(['#4b4b4e', '#3f3f42', '#323235']) };
const VARIANTS = {
  // a: the sizes of the spec, a gap of three blocks, so every layer is thin
  a: { gap: 24, gold: [24, 27], cry: [29, 33], coil: [36, 42], yoke: [44, 56], open: false },
  // b: a gap of two blocks, the layers are frames with something in them and a dark space between two of them
  b: { gap: 15, gold: [15, 20], cry: [23, 31], coil: [33, 42], yoke: [43, 56], open: true },
  // c: the outer frame comes forward and the layers sit inside it, as in a hood
  c: { gap: 15, gold: [15, 21], cry: [24, 31], coil: [33, 42], yoke: [27, 56], open: true, hood: true },
};
for (const [k, v] of Object.entries(VARIANTS)) make(`study_${k}`, { footprint: [7, 5], height: 5 }, (b) => {
  b.box('floor', [-56, 0, -40], [56, 3, 40], M.dark);
  for (const z of [-26, 26]) b.box(`rail${z}`, [-54, 3, z - 3], [54, 7, z + 3], M.pale);
  for (const s of [-1, 1]) {
    const J = (n, [u0, y0, z0], [u1, y1, z1], m) => b.box(`${n}${s}`, [s * u0, C + y0, z0], [s * u1, C + y1, z1], m);
    const ring = (n, u0, u1, r0, r1, m) => { J(`${n}t`, [u0, r0, -r1], [u1, r1, r1], m); J(`${n}b`, [u0, -r1, -r1], [u1, -r0, r1], m); J(`${n}n`, [u0, -r0, -r1], [u1, r0, -r0], m); J(`${n}s`, [u0, -r0, r0], [u1, r0, r1], m); };
    const block = (n, u0, u1, r, m) => J(n, [u0, -r, -r], [u1, r, r], m);
    const { gold: [g0, g1], cry: [c0, c1], coil: [w0, w1], yoke: [y0, y1] } = v, R = v.hood ? 24 : 37;
    if (v.open) {
      ring('gold', g0, g1, 11, 13, M.pale); for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (y || z) J(`plate${y}${z}`, [g0 + 1.4 + ((y + z) & 1) * 0.8, y * 7.2 - 3.3, z * 7.2 - 3.3], [g1 - 1, y * 7.2 + 3.3, z * 7.2 + 3.3], M.mid);
      block('neck', g1 - 2, c0 + 1, 8, M.dark);
      ring('cry', c0 + 2, c1, 18.5, 21, M.pale); for (let i = 0; i < 16; i++) { const q = i % 4, e = i >> 2, a = -14.6 + q * 7.3, [y, z] = [[15, a], [-a, 15], [-15, -a], [a, -15]][e]; J(`cr${i}`, [c0 + (i % 2) * 1.6, y - 3, z - 3], [c1 - 1, y + 3, z + 3], M.mid); } block('crback', c0 + 4, c1 - 0.5, 18.4, M.dark);
      const r = v.hood ? 22 : 30; ring('coil1', w0, w0 + 3.8, r - 8, r, M.mid); ring('coil2', w0 + 5, w1, r - 8, r, M.mid); block('pole', w0 + 3, y1 - 8, r - 8.2, M.dark);
      for (const a of [-12, 12]) for (const q of [-1, 1]) { J(`cl${a}${q}`, [w0 - 1, q * (r - 4) - 5, a - 2.5], [w1 + 0.5, q * (r - 4) + 5, a + 2.5], M.pale); J(`cm${a}${q}`, [w0 - 1, a - 2.5, q * (r - 4) - 5], [w1 + 0.5, a + 2.5, q * (r - 4) + 5], M.pale); }
    } else { block('gold', g0, g1, 13, M.pale); block('cry', c0, c1, 21, M.mid); block('coil', w0, w1, 30, M.mid); block('neck', g1, w1 + 3, 11, M.dark); }
    // the outer frame: four corners, and between them beams with a set back web
    for (const y of [-1, 1]) for (const z of [-1, 1]) J(`corner${y}${z}`, [y0 - 0.8, Math.min(y * R, y * 37), Math.min(z * R, z * 37)].map((q, i) => q), [y1 - 0.4, Math.max(y * R, y * 37), Math.max(z * R, z * 37)], M.frame);
    const r0 = R + (v.hood ? 1 : 1), beam = (n, m, u0, u1, a0, a1) => { for (const q of [-1, 1]) { J(`${n}h${q}`, [u0, q > 0 ? a0 : -a1, -R], [u1, q > 0 ? a1 : -a0, R], m); J(`${n}v${q}`, [u0, -R, q > 0 ? a0 : -a1], [u1, R, q > 0 ? a1 : -a0], m); } };
    if (v.open) { const i0 = v.hood ? r0 : 25; beam('web', M.dark, y0 + 3, y1 - 3, i0 + 1, 34); beam('fin', M.mid, y0, y0 + 3, i0, 36); beam('fout', M.mid, y1 - 3.5, y1 - 0.5, i0, 36); }
    else beam('iron', M.mid, y0, y1 - 0.6, 24, 36.4);
    if (!v.hood) block('backing', y1 - 9, y1 - 7, 25, M.dark); else block('backing', y1 - 9, y1 - 7, 25, M.dark);
    J('mouth', [y1 - 8, -8, -8], [y1, 8, 8], M.pale);
    J('cart', [c0 - 1, -33, -30], [c1 + 1, -29, 30], M.pale); J('post', [c0 + 1, -29, -11], [c1 - 1, -20, 11], M.mid);
    if (v.open) for (const z of [-1, 1]) { J(`pipe${z}`, [w0 + 2, -37, z * 34 - 1.8], [w0 + 5.6, 12, z * 34 + 1.8], M.pale); }
  }
  b.box('st1', [-11, 3, -20], [11, 13, 20], M.frame); b.box('st2', [-8, 13, -14], [8, 18, 14], M.mid); b.box('st3', [-5, 18, -9], [5, 21, 9], M.dark); b.box('wafer', [-1, 24, -10], [1, 44, 10], M.pale); b.box('desk', [-9, 3, 29], [9, 15, 38], M.mid);
});
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
for (const k of Object.keys(VARIANTS)) { fs.writeFileSync(path.join(out, `study_${k}.bbmodel`), JSON.stringify(made[`study_${k}`])); console.log(k, made[`study_${k}`].elements.length, 'cubes'); }
