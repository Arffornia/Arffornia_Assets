// Launch table and flame pit: the splitter throws the fire to both sides, the mains flood it, the clamps let go only when the thrust is there.
import { mk, beam, plate, armour, tube, chrome, chequer, grating, railing, steel, hazard, lamp, black, bar, range, DECK, pick } from './c6_kit.mjs';
import { PAD, BX, RS } from './c5_spec.mjs';
import { handwheel } from './c6_legs.mjs';

const white = beam('pnt', { s: 30, solid: 1 }), orange = plate('sig', { worn: 1 }), gun = plate('gun', { s: 28 }), main = tube('oxy', { s: 22 });
// firebrick laid in a running bond; `hot` is the shade near the splitter, where the glaze has melted
const brick = (hot) => mk((d) => { const u = d.w > d.h; d.fill((x, y) => { const a = u ? y : x, l = u ? x : y, r = Math.floor(l / 5), s = (a + (r % 2) * 6) % 12, q = (Math.floor((a + (r % 2) * 6) / 12) + r * 2) % 5; if (l % 5 === 4 || s === 11) return ['chrd', 1]; const k = q === 0 ? 1 : q === 3 ? 3 : 2; return [hot ? 'heat' : 'brk', l % 5 === 0 ? k + 1 : k]; }); });
// lining of the pit walls: bricks at the bottom, a steel lip, soot licking up from the floor
const lining = mk((d) => { d.fill((x, y) => { const r = Math.floor(y / 5), s = (x + (r % 2) * 6) % 12, q = (Math.floor((x + (r % 2) * 6) / 12) + r * 3) % 7, soot = y > d.h - 16 - ((x >> 3) % 4) * 4; if (y < 4) return ['gun', y === 0 ? 4 : 2]; if (y % 5 === 4 || s === 11) return ['chrd', soot ? 0 : 1]; return soot ? ['chrd', y % 5 === 0 ? 4 : 3] : ['brk', (q === 2 ? 1 : q === 5 ? 3 : 2) + (y % 5 === 0 ? 1 : 0)]; }); });
const glass = mk((d) => { d.fill((x, y) => ['cop', (x >> 1) % 2 ? 1 : 0]); d.hl(0, 0, d.w, 'gun', 1); d.hl(1, 1, 5, 'cop', 3); });
const bulb = mk((d) => { d.fill((x, y) => ['lampO', (x >> 1) % 2 ? 3 : 2]); d.r(3, 3, d.w - 6, d.h - 6, 'lampO', 4); });
const nozzle = mk((d) => { d.relief(0, 0, d.w, d.h, 'brs', 2); if (d.w > 5 && d.h > 4) d.r(2, d.h - 3, d.w - 4, 2, 'blk', 1); });
// soot in two clean tones, whole bricks at a time, joints kept
const scorched = (deep) => mk((d) => d.fill((x, y) => { const wide = d.w > d.h, a = wide ? y : x, l = wide ? x : y, W = Math.min(d.w, d.h), L = Math.max(d.w, d.h), r = Math.floor(l / 6), k = Math.floor((a + (r % 2) * 6) / 12), mid = k * 12 + 6 - (r % 2) * 6, t = Math.abs(mid - W / 2) / (W / 2) + Math.abs(r * 6 + 3 - L * 0.4) / L + ((k * 5 + r * 3) % 4) * 0.06; if (t > (deep ? 1.05 : 0.8)) return null; const dark = t < (deep ? 0.7 : 0.35), joint = l % 6 === 5 || (a + (r % 2) * 6) % 12 === 11; return joint ? ['blk', 1] : ['brk', dark ? 0 : l % 6 === 0 ? 2 : 1]; }));
const duck = (e) => mk((d) => { d.fill((x, y) => ['foil', y === 0 ? 4 : y > d.h - 2 ? 2 : 3]); if (e && d.side && d.w > 3) { d.p(1, 1, 'blk', 1); d.p(d.w - 2, 1, 'blk', 1); } });

// steel that lives in the fire: straw and blue tempering bands, then bare scale, then soot in streaks, bolts burnt bright
const burnt = mk((d) => { const v = d.h > d.w, L = v ? d.h : d.w, T = v ? d.w : d.h; d.fill((x, y) => { const a = v ? x : y, l = v ? y : x, u = Math.abs(l - L / 2 + 0.5) / (L / 2) + ((((l >> 1) * 5 + (a >> 1) * 3) % 5) - 2) * 0.012 + (a / T) * 0.1, e = a === 0 ? 1 : a === T - 1 ? -1 : 0; if (u < 0.42) return ['chrd', 1 + e + (a % 4 === 1 && (l >> 3) % 2 ? 1 : 0)]; if (u < 0.54) return ['blu', 1 + e]; if (u < 0.63) return ['blu', 2 + e]; if (u < 0.7) return ['cop', 1 + e]; if (u < 0.77) return ['brs', 1 + e]; return ['gun', 2 + (a === 0 ? 2 : e)]; }); for (let l = 6; l < L - 2; l += 14) v ? d.p(T >> 1, l, 'gun', 4) : d.p(l, T >> 1, 'gun', 4); });
// side of a clamp: plate cut on the slant, a row of bolts along the cut
const cheek = mk((d) => d.fill((x, y) => { const k = Math.abs(x - d.w / 2 + 0.5), top = Math.max(0, (k - 6) * 1.6); if (y < top) return null; if (y > d.h - 5 + ((x * 5) % 3)) return ['chrd', 2]; if (y > d.h - 7 + ((x * 3) % 2)) return ['heat', 2]; return ['sig', y < top + 1.4 ? 4 : y > d.h - 3 ? 1 : (x % 5 === 2 && y > top + 3 && y < top + 4.6) ? 4 : 2]; }));
export function deck(b) {
  const y0 = DECK + 6, top = PAD - 14;
  for (const s of [-1, 1]) { const z = s * 62, out = s > 0 ? 'south' : 'north', inn = s > 0 ? 'north' : 'south';
    for (const q of [-1, 1]) b.box(`tr_wall${s}${q}`, [q * 132, y0 - 5, z - 4], [0, top, z + 4], pick({ [out]: armour, [inn]: lining, all: armour }), { hide: ['up', q > 0 ? 'west' : 'east'] }); b.box(`tr_cap${s}`, [-134, top, z - 6], [134, top + 6, z + 6], plate('sig', { s: 44, worn: 1 }));
    for (const x of [-127, -83, -39, 39, 83, 127]) b.box(`tr_rib${s}${x}`, [x - 5, y0 - 5, s * 66], [x + 5, top - 2, s * 76], white, { hide: [inn] });
    b.box(`tr_sill${s}`, [-134, y0 - 9, s * 57.4], [134, y0 - 4, s * 78], plate('sig', { s: 44 }), { hide: ['up'] });
    // water main with a brass sprinkler head over the wall in every bay
    b.box(`tr_main${s}`, [-130, top - 13, s * 67], [130, top - 4, s * 75.8], main, { hide: [inn, 'east', 'west'] });
    for (const x of [-105, -61, 0, 61, 105]) { b.box(`tr_head${s}${x}`, [x - 3, top + 6, s * 57], [x + 3, top + 12, s * 67], nozzle, { hide: ['down'] }); }
    // one bay, one job: louvres, a locker, the sign, a gauge board, louvres
    const bays = [[-105, 17, plate('pnt', { s: 40, f: 'v', worn: 1 })], [-61, 17, plate('pnt', { s: 40, f: 'h', worn: 1 })], [0, 33, hazard], [61, 17, plate('pnt', { s: 40, f: 'g', worn: 1 })], [105, 17, plate('pnt', { s: 40, f: 'v', worn: 1 })]];
    bays.forEach(([x, w, m], i) => b.box(`tr_panel${s}${i}`, [x - w, y0 + 24, s * 66], [x + w, y0 + 45, s * 69], m, { hide: [inn, 'down'] }));
    b.box(`wk_floor${s}`, [-134, top + 2, s * 74], [134, top + 5, s * 92], grating, { hide: [inn] }); b.box(`wk_rail${s}`, [-134, top + 5, s * 91], [134, top + 23, s * 92], railing, { hide: ['up', 'down', 'east', 'west'] }); for (const q of [-1, 1]) b.box(`wk_end${s}${q}`, [q * 134, top + 5, s * 74], [q * 133, top + 23, s * 92], railing, { hide: ['up', 'down', 'north', 'south'] });
    for (const x of [-83, 83]) bar(b, `wk_strut${s}${x}`, [x, y0 + 30, s * 74], [x, top + 2, s * 88], 5, 4, steel('gun'), { hide: ['up', 'down'] });
  }
  // the splitter: three plates a side make a curve from the ridge to the open end
  const P = [[0, y0 + 46], [17, y0 + 25], [48, y0 + 12], [126, y0 + 6]];
  for (const s of [-1, 1]) { P.slice(1).forEach(([x, y], i) => { const [px, py] = P[i], L = Math.hypot(x - px, py - y), a = (Math.atan2(py - y, x - px) * 180) / Math.PI; for (const q of [-1, 1]) { b.box(`tr_floor${s}${i}${q}`, [s * px, py - 6, q * 58], [s * (px + L + 1), py, 0], brick(i === 0), { hide: ['down', 'north', 'south', 'east', 'west'], origin: [s * px, py, 0], rotation: [0, 0, -s * a] }); } });
    b.box(`tr_lip${s}`, [s * 126, y0 - 1, -58], [s * 136, y0 + 8, 58], plate('gun', { s: 29 }), { hide: ['north', 'south', 'down'] }); b.box(`tr_under${s}`, [s * 50, y0 - 6, -58], [s * 128, y0 - 1, 58], plate('gun', { s: 58, f: 'x' }), { hide: ['up', 'north', 'south'] });
  }
  // burnt a little deeper with every flight
  for (const n of [1, 2]) b.group(`soot_pit${n}`, [0, y0 + 12, 0], () => { const a = (Math.atan2(6, 78) * 180) / Math.PI; for (const s of [-1, 1]) b.box(`soot_p${n}${s}`, [s * 48, y0 + 12.1 + n * 0.12, -48], [s * 125, y0 + 12.2 + n * 0.12, 48], scorched(n === 2), { hide: ['down', 'north', 'south', 'east', 'west'], origin: [s * 48, y0 + 12, 0], rotation: [0, 0, -s * a] }); });
  b.box('tr_ridge', [-4, y0 + 40, -58], [4, y0 + 48, 58], steel('chr'), { origin: [0, y0 + 44, 0], rotation: [0, 0, 45], hide: ['north', 'south', 'down', 'west'].slice(0, 2) });
  // table: four beams across the pit, a chequered tread on each
  for (const x of [-122, -57, 57, 122]) b.box(`tb_beam${x}`, [x - 7, top + 1, -57], [x + 7, PAD - 1, 57], pick({ up: chequer('gun'), all: burnt }), { hide: ['north', 'south'] });
  for (const s of [-1, 1]) b.box(`tb_long${s}`, [-50, top + 1.1, s * 47], [50, PAD - 3.1, s * 57], pick({ up: chequer('gun'), all: burnt }), { hide: ['east', 'west'] });
  // clamps: two cheeks cut to a slope, a hook on a round pin that bites the foot of the fin, the ram that pulls it back, and the lever that must fall over first
  for (const [i, sx, sz] of [[0, 1, 1], [1, 1, -1], [2, -1, -1], [3, -1, 1]]) { const yaw = (Math.atan2(sx, sz) * 180) / Math.PI, q = { origin: [0, PAD, 0], rotation: [0, yaw, 0] }, R = RS + 31, spin = (y, z, pitch) => ({ origin: [Math.sin((yaw * Math.PI) / 180) * z, y, Math.cos((yaw * Math.PI) / 180) * z], rotation: [pitch, yaw, 0] }), pin = (y, z, x, h, d, l, p) => { const o = spin(y, z, p); return [[o.origin[0] + x[0], y + h[0], o.origin[2] + d[0]], [o.origin[0] + x[1], y + h[1], o.origin[2] + d[1]], l, o]; }, part = (n, ...v) => { const [f, t, m, o] = pin(...v); b.box(`${n}${i}`, f, t, m, o); };
    b.group(`hold${i}`, [sx * (RS + 9), PAD - 4, sz * (RS + 9)], () => { b.box(`hd_body${i}`, [-9, PAD - 2.4, R - 6], [9, PAD + 1.6, R + 15], hazard, { ...q, hide: ['down'] });
      for (const s of [-1, 1]) b.box(`hd_cheek${i}${s}`, [s * 9, PAD + 1.6, R - 7], [s * 6.4, PAD + 15, R + 13], cheek, { ...q, hide: ['down', 'north', 'south', 'up'] }); b.box(`hd_back${i}`, [-6.4, PAD + 1.6, R + 7], [6.4, PAD + 6, R + 12], orange, { ...q, hide: ['down', 'east', 'west'] });
      for (const p of [0, 45]) part(`hd_pin${p}_`, PAD + 11, R - 1, [-10.6, 10.6], [-3, 3], [-1.25, 1.25], steel('chr'), p), part(`hd_pinb${p}_`, PAD + 11, R - 1, [-10.5, 10.5], [-1.25, 1.25], [-3, 3], steel('chr'), p);
      // the hook: a beam that leans down to the fin, its toe turned over the shoe, chafed bright
      part('hd_jaw', PAD + 11, R - 1, [-5, 5], [-3.4, 4], [-15, 5], plate('gun', { s: 40, f: 'b' }), -14); part('hd_toe', PAD + 11, R - 1, [-5.6, 5.6], [-7.4, 3], [-19, -14], steel('chr'), -14);
      part('hd_ram', PAD + 3.6, R + 12, [-2.6, 2.6], [-2.6, 2.6], [0, 9], tube('sig', { s: 12 }), 0); part('hd_rod', PAD + 3.6, R + 12, [-1.5, 1.5], [-1.5, 1.5], [-6, 0], chrome, 0); });
    const c = [(sx * (R + 2)) / Math.SQRT2, PAD + 15, (sz * (R + 2)) / Math.SQRT2]; b.group(`hd_link${i}`, c, () => { b.box(`hd_lever${i}`, [c[0] - 2.5, c[1] - 1, c[2] - 8], [c[0] + 2.5, c[1] + 4, c[2] + 5], plate('blk'), {}); b.box(`hd_grip${i}`, [c[0] - 4, c[1] + 0.4, c[2] - 11], [c[0] + 4, c[1] + 5, c[2] - 8], plate('sig'), {}); }, [0, yaw, 0]); }
  b.group('bst', [0, PAD, 0], () => { for (const s of [-1, 1]) for (const z of [-1, 1]) { b.box(`bs_seat${s}${z}`, [s * BX - 16, PAD - 6, z * 27], [s * BX + 16, PAD + 7, z * 36], orange, { hide: ['down'] }); b.box(`bs_beam${s}${z}`, [s * 63, PAD - 12, z * 27.5], [s * 116, PAD - 6, z * 35.5], beam('gun', { s: 26 }), { hide: ['east', 'west'] }); b.box(`bs_pin${s}${z}`, [s * BX - 4, PAD - 2, z * 36], [s * BX + 4, PAD + 4, z * 42], steel('chr'), { hide: [z > 0 ? 'north' : 'south'] }); } });
  // ten countdown lamps along the front, each under its own hood
  for (const i of range(10)) { const x = [-114, -96, -70, -52, -14, 14, 52, 70, 96, 114][i]; b.box(`cd_case${i}`, [x - 8, y0 + 3, 66], [x + 8, y0 + 19, 70], black, { hide: ['north', 'down'] }); b.box(`cd_hood${i}`, [x - 8.6, y0 + 19, 66], [x + 8.6, y0 + 21, 76], plate('sig'), { hide: ['north', 'east', 'west'] }); b.box(`cd_glass${i}`, [x - 6, y0 + 5, 70], [x + 6, y0 + 17, 71], glass, { hide: ['north', 'up', 'down', 'east', 'west'] }); b.group(`cd_on${i}`, [x, y0 + 11, 71], () => b.box(`lit_cd${i}`, [x - 6, y0 + 5, 71], [x + 6, y0 + 17, 71.6], bulb, { hide: ['north', 'up', 'down', 'east', 'west'] })); }
  for (const s of [-1, 1]) { b.box(`wl_case${s}`, [s * 46 - 11, y0 - 15, 62], [s * 46 + 11, y0 - 9, 78], orange, { hide: ['up'] }); b.box(`lit_dock${s}`, [s * 46 - 8, y0 - 16, 64], [s * 46 + 8, y0 - 15, 76], lamp('lampW2'), { hide: ['up'] }); }
  // two valves that open for the flood
  for (const s of [-1, 1]) b.group(`tr_valve${s}`, [s * 27, top - 8.5, 77], () => b.box(`tr_wheel${s}`, [s * 27 - 7, top - 15.5, 76.4], [s * 27 + 7, top - 1.5, 77.6], handwheel, { hide: ['up', 'down', 'east', 'west'] }));
  // raking props between the trunk and the pit
  for (const s of [-1, 1]) { for (const z of [-44, 0, 44]) { bar(b, `prop${s}${z}`, [s * 48, 216, z * 0.75], [s * 112, y0 - 6, z], 11, 11, beam('pnt', { s: 40 }), { hide: ['up', 'down'] }); b.box(`prop_h${s}${z}`, [s * 101, y0 - 12, z - 8], [s * 121, y0 - 6, z + 8], orange, { hide: ['up'] }); b.box(`prop_f${s}${z}`, [s * 38, 211, z * 0.75 - 8], [s * 56, 224, z * 0.75 + 8], orange); } b.box(`propz_f${s}`, [-38, 216, s * 44], [38, 229, s * 57], orange); for (const x of [-30, 30]) bar(b, `propz${s}${x}`, [x, 222, s * 50], [x, y0 - 8, s * 66], 9, 9, beam('pnt', { s: 24 }), { hide: ['up', 'down'] }); }
  // seen only from close: a bath duck sits on the water main
  b.box('duck_body', [24, top + 5, 80], [30, top + 9, 85], duck(0), { hide: ['down'] }); b.box('duck_head', [25.5, top + 9, 82], [29.5, top + 13, 86], duck(1), { hide: ['down'] }); b.box('duck_beak', [26.5, top + 10, 86], [28.5, top + 11, 87.6], plate('sig'), {});
}
