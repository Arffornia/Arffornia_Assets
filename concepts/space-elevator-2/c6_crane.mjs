// Head of the tower and its crane: winch, engine house, driver's cab, luffing boom, trolley, hook block and the spreader that locks on the goods.
import { mk, beam, plate, armour, tube, chrome, chequer, railing, steel, hazard, lamp, glassy, black, bar, cyl, range, pick } from './c6_kit.mjs';
import { GZ, GM, TOWER, CTOP, BOOM_Y, BOOM, TROLLEY_Z } from './c5_spec.mjs';

const f = GZ + GM, orange = plate('sig', { worn: 1 }), white = plate('pnt', { s: 28, f: 'n', worn: 1 }), chord = beam('sig', { s: 46 });
const wire = mk((d) => d.fill((x, y) => { const v = d.h >= d.w, l = v ? y : x, a = v ? x : y; return ['gun', (l + a) % 4 === 0 ? 1 : (l + a) % 4 === 1 ? 4 : 3]; }));
// rope wound on a drum, one lit turn beside a dark one, and the bare steel it has already paid out
const wound = mk((d) => { d.fill((x, y) => (d.w > 18 && d.h < 14 ? (x < 3 || x > d.w - 4 ? ['sig', x === 0 || x === d.w - 3 ? 4 : 2] : x % 3 === 0 ? ['alu', 4] : x % 3 === 1 ? ['alu', 2] : ['gun', 1]) : ['sig', 2])); });
const drumEnd = mk((d) => d.fill((x, y) => { const u = x - d.w / 2 + 0.5, v = y - d.h / 2 + 0.5, r = Math.hypot(u, v); return r > 9 ? ['sig', v < 0 ? 4 : 2] : r > 7.5 ? ['sig', 1] : r < 2.6 ? ['chr', 3] : Math.abs(u) < 1.6 || Math.abs(v) < 1.6 ? ['sig', 3] : ['blk', 1]; }));
const teeth = mk((d) => d.fill((x, y) => (d.side ? (x % 4 < 2 ? ['alu', y === 0 ? 4 : 3] : ['gun', 1]) : ['gun', 2])));
const truss = mk((d) => { const v = d.h > d.w, L = v ? d.h : d.w, n = v ? d.w : d.h, S2 = n; for (let l = 0; l < L; l++) for (let a = 0; a < n; a++) { const p = l % (2 * S2), t = p < S2 ? p : 2 * S2 - 1 - p, q = a - t; const c = Math.abs(q) < 1.6 ? ['pnt', q < 0 ? 4 : 1] : p === 0 || p === 1 ? ['pnt', p ? 1 : 3] : null; if (c) v ? d.p(a, l, ...c) : d.p(l, a, ...c); } });
const slabs = mk((d) => { d.fill((x, y) => ['conc', d.side ? (y % 9 === 0 ? 4 : y % 9 === 8 ? 0 : y % 9 === 7 ? 1 : 2) : 3]); if (d.side) for (let y = 4; y < d.h; y += 9) d.r(d.w - 7, y - 1, 4, 3, 'sig', 3); });
const sheave = mk((d) => d.fill((x, y) => { const u = x - d.w / 2 + 0.5, v = y - d.h / 2 + 0.5, r = Math.hypot(u, v), R = d.w / 2; return r > R ? null : r > R - 1.5 ? ['alu', v < 0 ? 4 : 2] : r < 2 ? ['chr', 3] : Math.abs(u) < 1.1 || Math.abs(v) < 1.1 ? ['alu', 3] : ['gun', 1]; }));
const vane = mk((d) => d.art(0, 0, ['..........bb....', '.........bwwb...', '..bbbbbbbwwwwb..', 'bbwwwwwwwwwwwwwb', '..bbbbbbbwwwwb..', '.........bwwb...', '..........bb....'], { b: ['sig', 2], w: ['pnt', 4] }));
const strap = mk((d) => { d.fill((x, y) => ['blk', (d.h > d.w ? y : x) % 3 === 0 ? 3 : 2]); if (d.h > 12 && d.side) d.r(0, 5, d.w, 4, 'chr', 3); });

export function head(b, flood, T) {
  const y = TOWER, UD = ['up', 'down'];
  b.box('hd_floor', [-GM - 12, y, GZ - GM - 10], [GM + 12, y + 9, f + 12], pick({ up: chequer('gun'), down: chequer('gun'), all: orange })); for (const s of [-1, 1]) b.box(`hd_rail${s}`, [s * (GM + 11), y + 9, GZ - GM - 9], [s * (GM + 10), y + 27, f - 6], railing, { hide: [...UD, 'north', 'south'] }); b.box('hd_railn', [-GM - 11, y + 9, GZ - GM - 9], [GM + 11, y + 27, GZ - GM - 8], railing, { hide: [...UD, 'east', 'west'] });
  // driver's cab on the right, all glass, leaning out over the edge; engine house on the left, louvres, exhaust and a fan that turns
  b.box('hd_seat', [33, y + 13, GZ - 8], [41, y + 17, GZ], plate('sig'), { hide: ['down'] }); b.box('hd_seatb', [33, y + 17, GZ - 9], [41, y + 26, GZ - 6.6], plate('sig'), { hide: ['down'] }); b.box('hd_desk', [30, y + 13, GZ + 7], [44, y + 19, GZ + 12], plate('gun', { f: 'g', s: 40 }), { hide: ['down'] }); b.box('hd_stick', [36.4, y + 19, GZ + 8], [37.6, y + 23, GZ + 9.2], steel('chr'), { hide: ['down'] });
  b.box('hd_cab', [27, y + 12, GZ - 14], [47.6, y + 31, GZ + 16], glassy({ frame: 'pnt' }), { hide: ['up'] }); b.box('hd_cabroof', [25, y + 31, GZ - 17], [49, y + 35, GZ + 20], white); b.box('hd_cabfoot', [26, y + 9, GZ - 15], [48, y + 13, GZ + 17], orange, { hide: UD }); b.box('lit_house1', [30, y + 14, GZ + 15.4], [44, y + 18, GZ + 16.6], lamp('lampO'), { hide: ['north'] }); b.box('hd_locker', [28, y + 9, GZ - 34], [46, y + 28, GZ - 16], plate('pnt', { f: 'h', worn: 1 }), { hide: ['down'] });
  b.box('hd_engine', [-46, y + 9, GZ - 30], [-26, y + 34, GZ + 12], plate('pnt', { s: 24, f: 'v', worn: 1 }), { hide: ['down'] }); b.box('hd_enginecap', [-47, y + 34, GZ - 31], [-25, y + 37, GZ + 13], orange); b.box('hd_exhaust', [-42, y + 37, GZ - 4], [-36, y + 52, GZ + 2], tube('gun', { s: 12 }), { hide: ['down'] }); b.box('lit_house-1', [-43, y + 14, GZ + 11.4], [-29, y + 18, GZ + 12.6], lamp('lampO'), { hide: ['north'] });
  b.group('mv_fan', [-46.6, y + 21, GZ - 9], () => b.box('hd_fan', [-49, y + 13, GZ - 17], [-48, y + 29, GZ - 1], sheave, { hide: [...UD, 'north', 'south', 'east'] }));
  // the winch that lifts the carriage: gearbox, bearings and rope
  b.group('winch', [0, y + 20, f - 2], () => b.prism('winch_drum', [0, y + 20, f - 2], 10, 24, 'x', pick({ east: drumEnd, west: drumEnd, all: wound }), 8)); for (const s of [-1, 1]) b.box(`hd_bearing${s}`, [s * 13, y + 9, f - 9], [s * 18, y + 27, f + 5], plate('gun', { s: 40 }), { hide: ['down'] }); b.box('hd_gearbox', [18, y + 9, f - 11], [32, y + 26, f + 6], plate('sig', { f: 'g', s: 40 }), { hide: ['down', 'west'] });
  for (const s of [-1, 1]) b.group(`cable${s > 0 ? '_r' : '_l'}`, [s * 7, y + 12, f + 8], () => b.box(`cable_b${s}`, [s * 7 - 1.3, CTOP, f + 6.7], [s * 7 + 1.3, y + 12, f + 9.3], wire, { hide: UD }));
  b.group('counterweight', [0, y - 40, GZ + 4], () => { b.box('cw', [-13, y - 80, GZ - 7], [13, y - 17, GZ + 15], slabs, { hide: UD }); b.box('cw_top', [-16, y - 17, GZ - 9], [16, y - 6, GZ + 17], orange); b.box('cw_low', [-16, y - 86, GZ - 9], [16, y - 80, GZ + 17], hazard); });
  // mast with the wind vane: a small rocket that turns its nose to the wind
  b.box('mast_a', [-38, y + 37, GZ - 3], [-32, y + 150, GZ + 3], beam('pnt', { s: 28 }), { hide: ['down'] }); b.box('mast_b', [-36.5, y + 150, GZ - 1.5], [-33.5, y + 226, GZ + 1.5], tube('gun', { s: 26 }), { hide: UD }); b.box('lit_red_mast', [-38, y + 226, GZ - 3], [-32, y + 232, GZ + 3], lamp('lampR')); b.group('mast_top', [-35, y + 172, GZ], () => { b.box('mast_vane', [-41, y + 168, GZ - 0.2], [-25, y + 175, GZ + 0.2], vane, { hide: [...UD, 'east', 'west'] }); });
  for (const s of [-1, 1]) { b.box(`lit_red_h${s}`, [s * (GM + 6), y + 9, f + 4], [s * (GM + 11), y + 16, f + 9], lamp('lampR'), { hide: ['down'] }); b.box(`hd_arm${s}`, [s * (GM + 11), y + 1, f + 2], [s * (GM + 34), y + 6, f + 8], beam('gun', { s: 23 }), { hide: ['east', 'west'] }); flood(b, { ...T, plate: plate('gun', { s: 40, f: 'v' }) }, `h${s > 0 ? 'r' : 'l'}`, s * (GM + 27), y - 8, f + 10, s * -16, 50); }
}
export function crane(b) {
  const UD = ['up', 'down'], EW = ['east', 'west'], Y = BOOM_Y;
  b.group('slew', [0, TOWER + 9, GZ], () => {
    cyl(b, 'sl_ring', [0, GZ], TOWER + 9, TOWER + 13, 24.4, teeth, { sides: 8, cap: 'up' }); cyl(b, 'sl_plate', [0, GZ], TOWER + 13, TOWER + 17, 23, orange, { sides: 8, cap: 'up' });
    for (const s of [-1, 1]) { b.box(`sl_cheek${s}`, [s * 14, TOWER + 16, GZ - 13], [s * 21, Y + 12, GZ + 13], beam('pnt', { s: 34 }), { hide: ['down'] }); b.box(`sl_cap${s}`, [s * 12.5, Y - 8, GZ - 8], [s * 24, Y + 8, GZ + 8], steel('chr'), { hide: [s > 0 ? 'west' : 'east'] }); }
    b.group('boom', [0, Y, GZ], () => {
      for (const s of [-1, 1]) { bar(b, `bm_king${s}`, [s * 9, Y + 6, GZ], [s * 2.5, Y + 73, GZ], 5, 7, beam('pnt', { s: 34 }), { hide: UD }); b.box(`bm_low${s}`, [s * 11, Y - 10, GZ - 52], [s * 5, Y - 4, GZ + BOOM], chord, { hide: ['north'] });
        // the two leaning sides of the truss
        const a = (Math.atan2(6, 20) * 180) / Math.PI; b.box(`bm_side${s}`, [s * 8 - 0.3, Y - 6, GZ - 40], [s * 8 + 0.3, Y + 15, GZ + BOOM - 40], truss, { hide: [...UD, 'north', 'south'], origin: [s * 8, Y - 6, GZ], rotation: [0, 0, s * a] }); }
      b.box('bm_top', [-3.5, Y + 12, GZ - 40], [3.5, Y + 19, GZ + BOOM - 40], chord, { hide: ['north'] }); b.box('bm_floor', [-6, Y - 7.4, GZ - 40], [6, Y - 7, GZ + BOOM - 6], truss, { hide: ['north', 'south', ...EW] });
      bar(b, 'bm_front', [0, Y - 6, GZ + BOOM - 6], [0, Y + 13, GZ + BOOM - 42], 6, 5, chord, { hide: UD }); b.box('bm_crown', [-7, Y + 71, GZ - 8], [7, Y + 80, GZ + 8], orange);
      for (const [i, z] of [[0, 190], [1, 350]]) bar(b, `bm_tie${i}`, [0, Y + 75 + i * 1.5, GZ + 7], [0, Y + 18, GZ + z], 2 + i * 0.4, 2, wire, { hide: UD }); bar(b, 'bm_tie2', [0, Y + 75, GZ - 7], [0, Y + 9, GZ - 44], 3, 3, wire, { hide: UD });
      b.box('bm_pin', [-14, Y - 6, GZ - 6], [14, Y + 6, GZ + 6], steel('chr'), { hide: EW }); b.box('bm_weight', [-10, Y - 17, GZ - 47], [10, Y + 10, GZ - 28], slabs, { hide: ['up', 'down'] }); b.box('bm_wframe', [-12, Y + 9, GZ - 49], [12, Y + 13, GZ - 26], orange); b.box('bm_wfoot', [-12, Y - 21, GZ - 49], [12, Y - 17, GZ - 26], hazard);
      b.box('bm_nose', [-13, Y - 13, GZ + BOOM - 6], [13, Y - 2, GZ + BOOM + 4], hazard); b.box('lit_red_boom', [-3, Y - 2, GZ + BOOM - 3], [3, Y + 4, GZ + BOOM + 3], lamp('lampR'), { hide: ['down'] });
      b.group('trolley', [0, Y - 10, TROLLEY_Z], () => { b.box('tro', [-14, Y - 17, TROLLEY_Z - 10], [14, Y - 12, TROLLEY_Z + 10], orange); for (const s of [-1, 1]) for (const z of [-7, 7]) b.group(`tro_axle${s}${z}`, [s * 13, Y - 11, TROLLEY_Z + z], () => b.box(`tro_wheel${s}${z}`, [s * 11.6, Y - 14, TROLLEY_Z + z - 3], [s * 14.4, Y - 8, TROLLEY_Z + z + 3], pick({ east: sheave, west: sheave, all: black }), {}));
        b.group('hang', [0, Y - 16, TROLLEY_Z], () => { b.group('rope', [0, Y - 16, TROLLEY_Z], () => { for (const s of [-1, 1]) b.box(`rope${s}`, [s * 7 - 0.8, Y - 106, TROLLEY_Z - 0.8], [s * 7 + 0.8, Y - 16, TROLLEY_Z + 0.8], wire, { hide: UD }); });
          b.group('hook', [0, Y - 116, TROLLEY_Z], () => { const y = Y - 116, z = TROLLEY_Z; b.box('hook_bar', [-30, y - 6, z - 5], [30, y, z + 5], beam('sig', { s: 20 })); for (const s of [-1, 1]) { b.box(`hook_cheek${s}`, [-4, y, z + s * 6.2], [4, y + 17, z + s * 4.2], plate('pnt'), { hide: ['down'] }); b.prism(`hook_flange${s}`, [0, y + 10, z + s * 3], 10, 1.6, 'z', pick({ north: sheave, south: sheave, all: steel('alu') }), 8); b.box(`hook_end${s}`, [s * 24, y - 7, z - 6], [s * 31, y + 1, z + 6], hazard); }
            b.prism('hook_sheave', [0, y + 10, z], 8, 4.6, 'z', wire, 8); b.box('lit_hook', [-4, y - 8, z - 3], [4, y - 6, z + 3], lamp('lampW2'), { hide: ['up'] }); b.box('hook_axle', [-2.4, y + 7.6, z - 7.6], [2.4, y + 12.4, z + 7.6], steel('chr'), {}); for (const s of [-1, 1]) b.box(`hook_rib${s}`, [s * 12, y, z - 5.2], [s * 15, y + 6, z + 5.2], plate('sig'), { hide: ['down'] });
            // the two locks fold under the pallet bar once the hook is down
            b.group('mv_lock', [0, y - 5, z], () => { for (const s of [-1, 1]) { b.box(`hook_lock${s}`, [s * 30.6, y - 16, z - 4], [s * 28.6, y - 3, z + 4], steel('chr')); b.box(`hook_toe${s}`, [s * 30.6, y - 17.5, z - 4], [s * 25.6, y - 15, z + 4], plate('blk')); } });
            b.group('sling', [0, y - 6, z], () => { b.box('pal_net', [-28.4, y - 14, z - 6], [28.4, y - 11, z + 6], beam('gun', { s: 19 })); for (const i of [-1, 0, 1]) b.box(`pal_strap${i}`, [i * 19 - 1.5, y - 31.3, z - 9.2], [i * 19 + 1.5, y - 13.5, z + 9.2], strap, { hide: ['down'] }); for (const s of [-1, 1]) b.box(`pal_sling${s}`, [s * 22, y - 11, z - 1.5], [s * 19, y - 6, z + 1.5], chrome, { hide: UD }); });
          }); }); });
    });
  });
  void armour; void range;
}
