// Engine bells: brazed tubes under hoops, a deep throat, two steering rods each. Two shells of heat, orange then dull red, fade off one after the other.
import { mk, plate, tube, chrome, cyl, cone, inside } from './c6_kit.mjs';
import { PAD, BELLS, BX } from './c5_spec.mjs';

// tubes side by side; the metal is bare at the throat, copper in the middle, blued and straw coloured where it has been hot
const TINT = [[0.1, 'chrd', 0], [0.2, 'brs', -1], [0.31, 'brs', 0], [0.43, 'cop', 0], [0.55, 'cop', -1], [0.66, 'gun', 1], [9, 'alu', -1]];
const wall = (y0, y1) => mk((d) => d.fill((x, y) => { const h = y0 + ((y1 - y0) * (d.h - 1 - y)) / Math.max(1, d.h - 1), t = x % 3, k = [4, 3, 1][t]; if (y1 < 1 && y === d.h - 5) return ['gun', 4]; if (y1 < 1 && y === d.h - 4) return ['gun', 1]; const g = Math.floor(x / 3), q = h + (((g * 7) % 5) - 2) * 0.016, [, r, o] = TINT.find(([m]) => q < m); return [r, k + o]; }));
const hoop = (k) => mk((d) => { d.fill((x, y) => [k, y === 0 ? 4 : y === d.h - 1 ? 1 : 3]); if (d.side) for (let x = 3; x < d.w; x += 6) d.p(x, 0, 'stm', 4); });
const lip = mk((d) => { d.fill((x, y) => ['stm', d.side ? (y === 0 ? 4 : y === d.h - 1 ? 1 : 3) : 2]); if (d.side) for (let x = 2; x < d.w; x += 5) d.p(x, 1, 'stm', 4); });
// looking up the bell: rings that close on the injector plate
const throat = mk((d) => d.fill((x, y) => { const r = Math.hypot(x - d.w / 2 + 0.5, y - d.h / 2 + 0.5), R = Math.max(d.w, d.h) / 2, q = r / R; if (q > 0.94) return ['gun', 4]; if (q > 0.45) return ['cop', Math.max(0, Math.round((q - 0.45) * 5)) - (Math.floor(r) % 3 === 0 ? 1 : 0)]; if (q > 0.38) return ['alu', 3]; const a = Math.floor(((Math.atan2(y - d.h / 2 + 0.5, x - d.w / 2 + 0.5) + Math.PI) * 8) / Math.PI); return ['gun', a % 2 ? 1 : 0]; }));
const hot = (r) => mk((d) => d.fill((x, y) => { const u = 1 - y / d.h; const k = (r === 'ht2' ? 4 : 4) - Math.round(u * 4) - (x % 3 === 2 ? 1 : 0); return [r, k]; }));

// one bell: r is the radius of its mouth; `id` names the parts, `gim` the bone that steers it
function bell(b, id, [x, z], r) {
  const o = [x, z], e = { sides: 8 };
  {
    b.box(`eng_pump${id}`, [x - r * 0.42, PAD + 2, z - r * 0.42], [x + r * 0.42, PAD + 11.5, z + r * 0.42], plate('gun', { f: 'b' }), { hide: ['up', 'down'] });
    cone(b, `eng_up${id}`, o, PAD - 5, PAD + 6, r * 0.8, r * 0.46, wall(0.55, 1), { ...e, hide: ['up', 'down'], t: 2 }); cone(b, `eng_low${id}`, o, PAD - 14, PAD - 5, r, r * 0.8, wall(0, 0.55), { ...e, hide: ['up', 'down'], t: 2 }); cyl(b, `eng_lip${id}`, o, PAD - 15, PAD - 12.5, r + 0.5, lip, { ...e, cap: 'none' }); cyl(b, `eng_throat${id}`, o, PAD - 7, PAD - 6, r * 0.8, throat, { ...e, cap: 'down' }); for (const c of b.elements.slice(-4)) for (const f of ['north', 'south']) c._hide.add(f); inside(b, new RegExp(`^eng_low${id}#`));
    // a brass hoop round the skirt, the copper ring main that feeds the tubes above it
    cyl(b, `eng_hoop${id}`, o, PAD - 10.6, PAD - 9, r * 0.92 + 1.1, hoop('brx'), e); cyl(b, `eng_main${id}`, o, PAD - 6, PAD - 3, r * 0.8 + 2, hoop('cpp'), e);
    // turbine exhaust curls down one flank, two polished rods steer the bell
    b.box(`eng_pipe${id}`, [x + r * 0.72, PAD - 6, z - 2.5], [x + r * 0.72 + 4.5, PAD + 11.5, z + 2.5], tube('brs', { s: 12 }), { hide: ['up'] });
    for (const s of [-1, 1]) b.box(`eng_rod${id}${s}`, [x - 1.5 - r * 0.5 + (s > 0 ? r * 0.55 : 0), PAD - 4, z + s * r * 0.78], [x + 1.5 - r * 0.5 + (s > 0 ? r * 0.55 : 0), PAD + 11.5, z + s * (r * 0.78 + 3)], chrome, { hide: ['up', 'down'] });
      }
}
// the two shells of heat over a set of bells
function heat(b, id, list, r) { for (const [k, m, g] of [[2, 'ht2', 0.5], [1, 'ht1', 0.35]]) b.group(`mv_hot${k}_${id}`, [list[0][0], PAD - 5, list[0][1]], () => list.forEach((o, i) => cone(b, `lit_bell${k}${id}${i}`, o, PAD - 13.6, PAD - 5, r + g, r * 0.8 + g, hot(m), { sides: 8, hide: ['up', 'down'], t: 1 }))); }
export function shipEngines(b) {
  b.group('bell1', [0, PAD, 0], () => { bell(b, 'c', [0, 0], 20); heat(b, 'c', [[0, 0]], 20); });
  b.group('bell3', [0, PAD, 0], () => { BELLS.forEach((o, i) => bell(b, `s${i}`, o, 13.5)); heat(b, 's', BELLS, 13.5); });
}
export function boosterEngine(b, s) { const k = s > 0 ? 'r' : 'l', o = [s * BX, 0]; bell(b, k, o, 16.5); heat(b, k, [o], 16.5); }
