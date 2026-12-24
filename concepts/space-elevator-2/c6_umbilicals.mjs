// The two arms that feed the ship: a swivel, a truss, a pipe that sags between its hangers, and a plate that lets go in one movement.
import { mk, beam, plate, tube, hose, chrome, steel, lamp, black, bar } from './c6_kit.mjs';
import { GZ, GM, HOSE_A, HOSE_Y } from './c5_spec.mjs';
import { handwheel } from './c6_legs.mjs';

const f = GZ + GM, UD = ['up', 'down'], L = 62;
// frost on the cold line: a white coat with icicles along its lower edge
const coat = mk((d) => d.fill((x, y) => { const v = d.h > d.w, l = v ? y : x, L = v ? d.h : d.w, e = Math.min(l, L - 1 - l); return e < 1 + ((v ? x : y) * 5) % 3 && L > 5 ? ['ice', 2] : ['ice', l % 5 === 1 ? 3 : 4]; }));
const rime = mk((d) => { const D = [3, 5, 2, 6, 4, 7, 3, 5]; d.fill((x, y) => { const drip = d.h - 8 + D[(x >> 1) % 8]; if (d.side && y > drip) return null; return ['ice', d.side ? (y > drip - 2 ? 1 : y === 0 ? 4 : (x + y * 2) % 9 < 3 ? 4 : 3) : 4]; }); });
const flange = (r) => mk((d) => { d.fill(() => ['alu', 2]); d.hl(0, 0, d.w, 'alu', 4); d.vl(0, 0, d.h, 'alu', 4); d.hl(0, d.h - 1, d.w, 'alu', 0); d.vl(d.w - 1, 0, d.h, 'alu', 1); if (d.w > 12 && d.h > 12) { d.r(4, 4, d.w - 8, d.h - 8, 'blk', 1); d.r(5, 5, d.w - 10, d.h - 10, r, 3); for (const [x, y] of [[1, 1], [d.w - 3, 1], [1, d.h - 3], [d.w - 3, d.h - 3]]) d.bolt(x, y, 'chr'); } });

// swivel: a greased drum between two collars
const swivel = mk((d) => { if (!d.side) { d.fill(() => ['pnt', 3]); return; } d.fill((x, y) => ['pnt', x === 0 ? 3 : x === d.w - 1 ? 1 : 2]); for (const y of [0, 9, 18]) { d.hl(0, y, d.w, 'pnt', 4); d.hl(0, y + 1, d.w, 'pnt', 2); } for (const y of [8, 17]) d.hl(0, y, d.w, 'gun', 1); d.r(0, 11, d.w, 5, 'sig', 2); d.hl(0, 11, d.w, 'sig', 4); d.hl(0, 15, d.w, 'sig', 0); d.hl(0, d.h - 1, d.w, 'pnt', 0); });
const lacing = mk((d) => d.fill((x, y) => { const p = d.w > d.h, l = p ? x : y, a = p ? y : x, T = p ? d.h : d.w, u = l % (2 * T), t = u < T ? u : 2 * T - 1 - u; return Math.abs(a - t) < 1.1 ? ['alu', a < t ? 4 : 2] : null; }));
const tread = mk((d) => d.fill((x, y) => (x === 0 || x === d.w - 1 ? ['gun', 4] : y % 3 === 0 ? ['gun', 4] : y % 12 === 1 ? ['gun', 2] : null))), chordM = beam('sig', { s: 17, solid: 1 });
const wireM = mk((d) => d.fill((x, y) => { const v = d.h >= d.w; const a = v ? x : y, l = v ? y : x; return ['gun', a === 0 ? 4 : (l + a) % 6 === 0 ? 1 : 3]; }));
// foil cladding over the cold line: wrapped turns, dented, held by bright bands
const clad = mk((d) => { const v = d.h >= d.w; d.fill((x, y) => { const l = v ? y : x, a = v ? x : y, T = v ? d.w : d.h; return l % 9 === 0 ? ['oxy', 4] : l % 9 === 1 ? ['oxy', 1] : ['alu', (a === 0 ? 4 : a === T - 1 ? 1 : 3) - ((l * 5 + a * 3) % 11 < 2 ? 1 : 0)]; }); });
export function umbilicals(b) {
  for (const s of [-1, 1]) { const x = s * 33, y = HOSE_Y, r = s > 0 ? 'oxy' : 'cop', pipe = tube(r, { s: 26 }), n = s > 0 ? 'ox' : 'fuel';
    b.box(`ln_${n}`, [s * 17, 24, GZ - 20], [s * 23, y - 3, GZ - 14], pipe, { hide: UD }); b.box(`ln_out${s}`, [s * 17, y - 3, GZ - 20], [s * 44, y + 3, GZ - 14], tube(r, { plain: 1 })); b.box(`ln_fwd${s}`, [s * 38, y - 3.1, GZ - 14], [s * 44, y + 3.1, f + 8], pipe, { hide: ['north'] }); b.box(`ln_elbow${s}`, [s * 39.4, y - 4.8, f - 1], [s * 46, y + 4.8, f + 8.4], plate('gun', { s: 40, f: 'b' })); b.box(`ln_ring${s}`, [s * 36.8, y - 6, f - 3], [s * 45.4, y + 6, f - 1], steel('alu'));
    // stop valve at the foot of the tower: bonnet, stem and wheel
    b.box(`ln_valve${s}`, [s * 15.5, 58, GZ - 21.5], [s * 24.5, 70, GZ - 12.5], plate('sig')); b.box(`ln_stem${s}`, [s * 24.5, 62, GZ - 18.5], [s * 40, 66, GZ - 15.5], chrome, { hide: ['east', 'west'] }); b.group(`ln_tap_${n}`, [s * 40, 64, GZ - 17], () => b.box(`ln_wheel${s}`, [s * 39.6, 57, GZ - 24], [s * 40.8, 71, GZ - 10], handwheel, { hide: [...UD, 'north', 'south'] }));
    b.group(`hose_${n}`, [x, y, f + 5], () => {
      b.prism(`hs_knuckle${s}`, [x, y - 1, f + 5], 6.8, 28, 'y', swivel, 8); b.box(`hs_cap${s}`, [x - 5, y + 13, f], [x + 5, y + 17, f + 10], plate('sig'), { hide: ['down'] });
      // a real boom: four worn chords, open lacing between them, a walkway of grating on top of it, one stay up to the swivel
      for (const q of [-1, 1]) { for (const [i, h] of [[0, 15], [1, 8.4]]) b.box(`hs_beam${s}${q}${i}`, [x + q * 6 - 1.2, y - h, f + 10], [x + q * 6 + 1.2, y - h + 2.4, f + L - 8], chordM, { hide: ['north'] }); b.box(`hs_lace${s}${q}`, [x + q * 6 - 0.1, y - 13, f + 10], [x + q * 6 + 0.1, y - 8, f + L - 8], lacing, { hide: [...UD, 'north', 'south'] }); }
      b.box(`hs_floor${s}`, [x - 5, y - 13.4, f + 10], [x + 5, y - 12.8, f + L - 8], tread, { hide: ['north', 'south', 'east', 'west'] }); bar(b, `hs_tie${s}`, [x, y + 15, f + 8], [x, y + 6, f + L - 12], 2, 2, wireM, { hide: UD }); b.box(`hs_eye${s}`, [x - 2.4, y + 3.4, f + L - 14], [x + 2.4, y + 8, f + L - 9], steel('chr'), { hide: ['down'] });
      // the line: a clad length at each end, a corrugated hose that sags in five links between two collars, a black cable tied along it
      const seg = (i, z0, z1, d, m, r2 = 3.6) => b.prism(`hs_pipe${s}${i}`, [x, y - d, f + (z0 + z1) / 2], r2, z1 - z0, 'z', m, 8); seg(0, 11, 22, 0, s > 0 ? clad : tube(r, { s: 11 })); [[22, 26, 0.8], [26, 30, 2.2], [30, 34.6, 2.8], [34.6, 38.6, 2.2], [38.6, 42.6, 0.8]].forEach(([p, q, d], i) => seg(i + 1, p, q + 0.3, d, hose(r), 3.3)); seg(6, 42.6, L - 8, 0, s > 0 ? clad : tube(r, { s: 11 }));
      for (const z of [21, 42.6]) { b.prism(`hs_collar${s}${z}`, [x, y, f + z], 5.2, 2.4, 'z', steel('alu'), 8); b.box(`hs_hanger${s}${z}`, [x - 1.4, y - 9, f + z - 1], [x + 1.4, y - 4, f + z + 1], steel('gun'), { hide: UD }); } for (const [i, z0, z1, d] of [[0, 11, 24, 0], [1, 24, 40, 2.6], [2, 40, L - 9, 0]]) b.box(`hs_wire${s}${i}`, [x - s * 5.4 - 0.8, y - 3 - d, f + z0], [x - s * 5.4 + 0.8, y - 1.4 - d, f + z1], black, { hide: ['north', 'south'] });
      // ram that swings the arm: barrel on the swivel, polished rod under the boom
      b.box(`hs_ram${s}`, [x + s * 8, y - 13, f + 6], [x + s * 11, y - 10, f + 22], tube('gun', { s: 16 }), {}); b.box(`hs_rod${s}`, [x + s * 8.8, y - 12.2, f + 22], [x + s * 10.2, y - 10.8, f + 33], chrome, { hide: ['north'] }); b.box(`hs_lug${s}`, [x + s * 6.4, y - 13.4, f + 31], [x + s * 11.4, y - 9.6, f + 34], plate('sig'));
      // plate: an iron back with ribs, a bright ring, two guide horns that find the port of the ship
      b.box(`hs_head${s}`, [x - 8, y - 8, f + L - 9], [x + 8, y + 8, f + L - 4], plate('gun', { s: 40 })); for (const q of [-1, 1]) b.box(`hs_rib${s}${q}`, [x + q * 5 - 1, y - 9.4, f + L - 12], [x + q * 5 + 1, y + 9, f + L - 8.4], plate('sig')); b.box(`hs_face${s}`, [x - 7, y - 7, f + L - 4], [x + 7, y + 7, f + L - 1.6], flange(r), { hide: ['north'] }); b.prism(`hs_noz${s}`, [x, y, f + L - 1], 4.4, 2, 'z', steel('chr'), 8);
      // the latches that spring open just before the arm swings away
      b.group(`mv_qd_${n}`, [x, y, f + L - 7], () => { for (const q of [-1, 1]) b.box(`hs_latch${s}${q}`, [x + q * 8, y - 3, f + L - 8], [x + q * 10.6, y + 3, f + L + 0.5], plate('sig')); });
      b.box(`lit_um${s}`, [x - 4, y + 8, f + L - 8.4], [x + 4, y + 10.4, f + L - 3.6], lamp(s > 0 ? 'lampT' : 'lampO'), { hide: ['down'] });
      if (s > 0) b.group('mv_rime', [x, y, f + 11], () => { for (const [i, z0, z1] of [[0, 12.5, 20], [1, 44, L - 9.5]]) { const zm = f + (z0 + z1) / 2; b.prism(`hs_rime${i}a`, [x, y, zm], 5.4, z1 - z0, 'z', coat, 8); b.prism(`hs_rime${i}b`, [x, y, zm + 1.5], 6.2, 3.4, 'z', coat, 8); for (const q of [-2.4, 2.4]) b.box(`hs_ice${i}${q}`, [x + q - 0.2, y - 12, f + z0 + 0.5], [x + q + 0.2, y - 4.4, f + z1 - 0.5], rime, { hide: ['up', 'down', 'north', 'south'] }); } });
    }, [0, -s * HOSE_A, 0]); }
  void black; void lamp;
}
