// The two arms that feed the ship: a swivel, a truss, a pipe that sags between its hangers, and a plate that lets go in one movement.
import { mk, beam, plate, tube, hose, chrome, steel, lamp, black, bar } from './c6_kit.mjs';
import { GZ, GM, HOSE_A, HOSE_Y } from './c5_spec.mjs';
import { handwheel } from './c6_legs.mjs';

const f = GZ + GM, UD = ['up', 'down'], L = 62;
// frost on the cold line: a white coat with icicles along its lower edge
const coat = mk((d) => d.fill((x, y) => ['ice', (x * 3 + y * 5) % 11 < 2 ? 2 : (x + y * 2) % 7 < 3 ? 4 : 3]));
const rime = mk((d) => { const D = [3, 5, 2, 6, 4, 7, 3, 5]; d.fill((x, y) => { const drip = d.h - 8 + D[(x >> 1) % 8]; if (d.side && y > drip) return null; return ['ice', d.side ? (y > drip - 2 ? 1 : y === 0 ? 4 : (x + y * 2) % 9 < 3 ? 4 : 3) : 4]; }); });
const flange = (r) => mk((d) => { d.fill(() => ['alu', 2]); d.hl(0, 0, d.w, 'alu', 4); d.vl(0, 0, d.h, 'alu', 4); d.hl(0, d.h - 1, d.w, 'alu', 0); d.vl(d.w - 1, 0, d.h, 'alu', 1); if (d.w > 12 && d.h > 12) { d.r(4, 4, d.w - 8, d.h - 8, 'blk', 1); d.r(5, 5, d.w - 10, d.h - 10, r, 3); for (const [x, y] of [[1, 1], [d.w - 3, 1], [1, d.h - 3], [d.w - 3, d.h - 3]]) d.bolt(x, y, 'chr'); } });

// swivel: a greased drum between two collars
const swivel = mk((d) => { if (!d.side) { d.fill(() => ['pnt', 3]); return; } d.fill((x, y) => ['pnt', x === 0 ? 3 : x === d.w - 1 ? 1 : 2]); for (const y of [0, 9, 18]) { d.hl(0, y, d.w, 'pnt', 4); d.hl(0, y + 1, d.w, 'pnt', 2); } for (const y of [8, 17]) d.hl(0, y, d.w, 'gun', 1); d.r(0, 11, d.w, 5, 'sig', 2); d.hl(0, 11, d.w, 'sig', 4); d.hl(0, 15, d.w, 'sig', 0); d.hl(0, d.h - 1, d.w, 'pnt', 0); });
export function umbilicals(b) {
  for (const s of [-1, 1]) { const x = s * 33, y = HOSE_Y, r = s > 0 ? 'oxy' : 'cop', pipe = tube(r, { s: 26 }), n = s > 0 ? 'ox' : 'fuel';
    b.box(`ln_${n}`, [s * 17, 24, GZ - 20], [s * 23, y - 3, GZ - 14], pipe, { hide: UD }); b.box(`ln_out${s}`, [s * 17, y - 3, GZ - 20], [s * 44, y + 3, GZ - 14], tube(r, { plain: 1 })); b.box(`ln_fwd${s}`, [s * 38, y - 3.1, GZ - 14], [s * 44, y + 3.1, f + 8], pipe, { hide: ['north'] }); b.box(`ln_elbow${s}`, [s * 39.4, y - 4.8, f - 1], [s * 46, y + 4.8, f + 8.4], plate('gun', { s: 40, f: 'b' })); b.box(`ln_ring${s}`, [s * 36.8, y - 6, f - 3], [s * 45.4, y + 6, f - 1], steel('alu'));
    // stop valve at the foot of the tower: bonnet, stem and wheel
    b.box(`ln_valve${s}`, [s * 15.5, 58, GZ - 21.5], [s * 24.5, 70, GZ - 12.5], plate('sig')); b.box(`ln_stem${s}`, [s * 24.5, 62, GZ - 18.5], [s * 40, 66, GZ - 15.5], chrome, { hide: ['east', 'west'] }); b.group(`ln_tap_${n}`, [s * 40, 64, GZ - 17], () => b.box(`ln_wheel${s}`, [s * 39.6, 57, GZ - 24], [s * 40.8, 71, GZ - 10], handwheel, { hide: [...UD, 'north', 'south'] }));
    b.group(`hose_${n}`, [x, y, f + 5], () => {
      b.prism(`hs_knuckle${s}`, [x, y - 1, f + 5], 6.8, 28, 'y', swivel, 8); b.box(`hs_cap${s}`, [x - 5, y + 13, f], [x + 5, y + 17, f + 10], plate('sig'), { hide: ['down'] });
      // carrying truss under the pipe, a tie above it
      b.box(`hs_beam${s}`, [x - 4, y - 15, f + 11], [x + 4, y - 8, f + L - 7], beam('sig', { s: 21 }), { hide: ['north'] }); bar(b, `hs_tie${s}`, [x, y + 15, f + 8], [x, y + 5, f + L - 10], 2, 2, steel('alu'), { hide: UD });
      // three lengths of corrugated hose, the middle one hangs lower; two hangers
      const seg = (i, z0, z1, d) => b.box(`hs_pipe${s}${i}`, [x - 3.5, y - 3.5 - d, f + z0], [x + 3.5, y + 3.5 - d, f + z1], i === 1 ? hose(r) : tube(r, { s: 14 }), { hide: i === 1 ? [] : ['south', 'north'] }); seg(0, 11, 25, 0); seg(1, 24, 41, 2.6); seg(2, 40, L - 8, 0); for (const z of [24, 41]) b.box(`hs_hanger${s}${z}`, [x - 5, y - 8, f + z - 1.5], [x + 5, y + 5, f + z + 1.5], plate('gun'), { hide: ['down'] });
      b.box(`hs_head${s}`, [x - 8, y - 8, f + L - 9], [x + 8, y + 8, f + L - 3], plate('gun', { s: 40 })); b.box(`hs_face${s}`, [x - 7, y - 7, f + L - 3], [x + 7, y + 7, f + L], flange(r), { hide: ['north'] });
      // the latches that spring open just before the arm swings away
      b.group(`mv_qd_${n}`, [x, y, f + L - 7], () => { for (const q of [-1, 1]) b.box(`hs_latch${s}${q}`, [x + q * 8, y - 3, f + L - 8], [x + q * 10.6, y + 3, f + L + 0.5], plate('sig')); });
      b.box(`lit_um${s}`, [x - 4, y + 8, f + L - 8.4], [x + 4, y + 10.4, f + L - 3.6], lamp(s > 0 ? 'lampT' : 'lampO'), { hide: ['down'] });
      if (s > 0) b.group('mv_rime', [x, y, f + 11], () => { for (const [i, z0, z1] of [[0, 12, 23], [1, 43, L - 9.5]]) { const zm = f + (z0 + z1) / 2; b.prism(`hs_rime${i}a`, [x, y, zm], 5.4, z1 - z0, 'z', coat, 8); b.prism(`hs_rime${i}b`, [x, y, zm + 1.5], 6.2, 3.4, 'z', coat, 8); for (const q of [-2.4, 2.4]) b.box(`hs_ice${i}${q}`, [x + q - 0.2, y - 12, f + z0 + 0.5], [x + q + 0.2, y - 4.4, f + z1 - 0.5], rime, { hide: ['up', 'down', 'north', 'south'] }); } });
    }, [0, -s * HOSE_A, 0]); }
  void black; void lamp;
}
