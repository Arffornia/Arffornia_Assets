// Winch. The turning force of the port goes pinion, great wheel, drum; the rope comes off the drum, round the pulley of a derrick and runs to the tower, high over the walkway. A pawl rests on the teeth.
import { port } from './c5_port.mjs';
import { M, R8, bar, box, brick, cone, cyl, hsh, metal, only, paint, range, roll, skin, tube } from './c6_ground_kit.mjs';
import { GEAR } from './c6_ground_spec.mjs';
import { arrow } from './c6_quay.mjs';
import { slab } from './c6_tank.mjs';
import { signpost } from './c6_sign.mjs';

const { rp, rw, p, w, z: GZ } = GEAR, rimM = paint('orange', { mean: 16, grime: false }), ropeW = skin((s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const v = (y + (x >> 2)) % 3; s.px(x, y, 'canvas', [4.8, 3.6, 0.6][v] + (hsh(x >> 1, y, 2) < 0.2 ? -0.8 : 0)); } }), flangeM = skin((s) => { const cx = (s.w - 1) / 2, cy = (s.h - 1) / 2; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const d = Math.hypot(x - cx, y - cy); s.px(x, y, d > 14.6 ? 'cream' : 'iron', d > 16 ? 5 : d > 14.6 ? 3 : d > 13.6 ? 1 : 3.6); } });
const tooth = skin((s, c) => { const v = c.face === 'south' || c.face === 'north' || c.face === 'east' || c.face === 'west'; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px(x, y, v && y > 5 && y < s.h - 6 ? null : 'steel', y < 1 || y > s.h - 2 ? 5.4 : x === 0 ? 5 : 3.6); }, { open: true });
export const ropeM = skin((s) => { const v = s.h >= s.w; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const l = v ? y : x, a = v ? x : y, k = (l + a * 2) % 4; s.px(x, y, 'canvas', [5.4, 4, 3, 1.4][k]); } });

const chest = paint('teal', { mean: 40, rivet: false, deco(s) { if (s.side) s.rect(0, 3, s.w, 1, 'teal', 1).rect(0, 4, s.w, 1, 'teal', 5.6); for (const x of [3, s.w - 5]) if (s.w > 14) s.rect(x, 0, 2, s.h, 'iron', 4).shr(x, 0, 1, s.h, 1); } });
// arc plate of the brake: notches along its rim
const quadrant = skin((s) => { if (s.h < 3) return void s.fill('brass', 4); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const d = Math.hypot((x - (s.w - 1) / 2) * 0.96, y - s.h + 1); s.px(x, y, d > s.h - 0.4 || (d > s.h - 2 && x % 3 === 0) ? null : 'iron', d > s.h - 3 ? 5.4 : 3); } }, { open: true });
// oak beam: long grain, split ends, an iron strap with two bolts every 18 px
const spokeM = skin((s, c) => { const v = s.h >= s.w; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const l = v ? y : x, a = v ? x : y, T = v ? s.w : s.h, g = hsh(a, l >> 3, c.seed), u = l % 18; const st = u > 13 && Math.max(s.w, s.h) > 20; s.px(x, y, st ? 'iron' : 'wood', st ? (u === 14 ? 5.6 : u === 17 ? 1.6 : 4) : 3.8 + (g < 0.3 ? -1 : g > 0.8 ? 0.9 : 0) + (a === 0 ? 1.2 : a === T - 1 ? -1.4 : 0)); if (st && u === 15 && (a === 1 || a === T - 2)) s.px(x, y, 'steel', 6); } });
export function winch(b) {
  slab(b, 'wn', 64, 48); b.group('wheel', [w[0], w[1], GZ], () => {
    const S = 12, R = rw - 1.6, h = R * Math.tan(Math.PI / S); for (const i of range(S)) box(b, `wh_rim${i}`, [w[0] - h, w[1] + R - 8, GZ - 3.6 - (i % 2) * 0.05], [w[0] + h, w[1] + R, GZ + 3.6 + (i % 2) * 0.05], rimM, { origin: [w[0], w[1], GZ], rotation: [0, 0, i * 30], hide: ['east', 'west'] });
    for (const i of range(18)) box(b, `wh_tooth${i}`, [w[0] - 1.7, w[1] - rw - 1.7, GZ - 3 + i * 0.05], [w[0] + 1.7, w[1] + rw + 1.7, GZ + 3 - i * 0.05], tooth, { origin: [w[0], w[1], GZ], rotation: [0, 0, i * 10 + 1.5] });
    for (const i of range(3)) box(b, `wh_spoke${i}`, [w[0] - 3.4, w[1] - R + 7, GZ - 2 + i * 0.05], [w[0] + 3.4, w[1] + R - 7, GZ + 2 - i * 0.05], spokeM, { origin: [w[0], w[1], GZ], rotation: [0, 0, i * 60], ...only('south', 'north', 'east', 'west') }); roll(b, 'wh_hub', [w[0], w[1], GZ], 9, 11, 'z', M.brass, { capM: hubM });
    roll(b, 'wh_drum', [w[0], w[1], -10], GEAR.drum, 30, 'z', ropeW, { cap: false }); for (const z of [-26, 6]) roll(b, `wh_fl${z}`, [w[0], w[1], z], 18, 3, 'z', M.cream, { capM: flangeM }); });
  b.group('pinion', [p[0], p[1], GZ], () => { roll(b, 'pn_shaft', [p[0], p[1], 21], 2.4, 24, 'z', M.steel, { cap: false }); roll(b, 'pn_wheel', [p[0], p[1], GZ], 4.6, 8, 'z', M.brass); for (const i of range(3)) box(b, `pn_tooth${i}`, [p[0] - 1.6, p[1] - rp - 0.7, GZ - 3.5], [p[0] + 1.6, p[1] + rp + 0.7, GZ + 3.5], M.brass, { origin: [p[0], p[1], GZ], rotation: [0, 0, i * 60 + 46.5] }); });
  // the wheel dips into a pit with a painted rim
  box(b, 'wn_well', [w[0] - 19, 3, GZ - 6], [w[0] + 19, 3.15, GZ + 6], M.hole, only('up')); for (const q of [-1, 1]) { box(b, `wn_wx${q}`, [w[0] - 21, 3, GZ + q * 7 - 1], [w[0] + 21, 4.6, GZ + q * 7 + 1], M.hazard); box(b, `wn_wz${q}`, [w[0] + q * 20 - 1, 3, GZ - 6], [w[0] + q * 20 + 1, 4.6, GZ + 6], M.hazard); }
  // spare rope with its hook, in front of the wheel
  cyl(b, 'wn_coil', [-44, 34], 3, 8, 9, ropeM, { ...R8, cap: 'up' }); cyl(b, 'wn_coil2', [-44, 34], 8, 12, 7.4, ropeM, { ...R8, cap: 'up' }); box(b, 'wn_hk', [-46, 12, 33], [-42, 14, 41], M.brass); box(b, 'wn_hk2', [-46, 6, 41], [-42, 14, 43], M.brass);
  // bearings: two brick piers with iron caps, a trestle in front carries the wheel's axle
  for (const z of [-37, 11]) { box(b, `wn_pier${z}`, [w[0] - 13, 3, z - 3.6], [w[0] + 13, 30, z + 2.6], brick()); box(b, `wn_cap${z}`, [w[0] - 9, 30, z - 4.4], [w[0] + 9, 46, z + 3.4], paint('iron', { mean: 9, k: 4, chip: 'steel', grime: false })); }
  for (const s of [-1, 1]) bar(b, `wn_leg${s}`, [w[0] + s * 24, 3, 30], [w[0] + s * 4, w[1], 30], 5, 5, spokeM); box(b, 'wn_bear', [w[0] - 7, w[1] - 6, 26], [w[0] + 7, w[1] + 7, 34], M.iron); roll(b, 'wn_axle', [w[0], w[1], 33], 3, 5, 'z', M.brass); box(b, 'wn_tie', [w[0] - 21, 12, 28.4], [w[0] + 21, 15, 31.6], M.orange); box(b, 'wn_pbear', [p[0] - 5, 3, 10], [p[0] + 5, 13, 14], M.iron);
  port(b, 'portk', 'kinetic', [p[0], 0, 40]); box(b, 'wn_mat', [p[0] - 8, 0, 49], [p[0] + 8, 2.6, 63], arrow(), only('up', 'south', 'east', 'west'));
  // brake: a long lever with a weight; and the pawl that rides the teeth
  b.group('wn_brake', [-50, 10, 0], () => { box(b, 'wn_brk', [-51.5, 8, -1.5], [-48.5, 40, 1.5], tube('steel', { k: 4, ring: 10 })); box(b, 'wn_brkg', [-51.9, 33, -1.9], [-48.1, 42, 1.9], ropeM); cyl(b, 'wn_brkn', [-50, 0], 42, 45.6, 3, M.red ? metal('blood', 4, { step: 0 }) : M.brass, { ...R8, cap: 'up' }); box(b, 'wn_brkc', [-52.4, 31.4, -2.4], [-47.6, 33, 2.4], M.brass); }, [0, 0, 12]); box(b, 'wn_brkf', [-58, 3, -5], [-42, 9, 5], paint('orange')); for (const q of [-1, 1]) box(b, `wn_brkq${q}`, [-60, 9, q * 3.4 - 0.6], [-40, 19, q * 3.4 + 0.6], quadrant, only('north', 'south', 'up')); box(b, 'wn_brkr', [-46, 9, -1], [w[0] - 13, 11, 1], M.rod);
  bar(b, 'wn_pwp', [42, 3, GZ], [42, 70, GZ], 4, 4, M.iron); b.box('wn_pawl', [23, 69.4, GZ - 2], [44, 72.8, GZ + 2], M.brass, { origin: [42, 71, GZ], rotation: [0, 0, 6] });
  // found from close: an oil can and a greasy rag on the pier
cyl(b, 'wn_can', [42, -23], 11, 16, 3.6, M.copper, { ...R8, cap: 'none' }); cone(b, 'wn_canc', [42, -23], 16, 19, 3.6, 1.2, M.copper, { sides: 8, t: 1, hide: ['east', 'west', 'up', 'down'] }); bar(b, 'wn_spout', [42, 18, -23], [42, 24, -13], 1.2, 1.2, M.copper); box(b, 'wn_chest', [34, 3, -32], [58, 11, -14], chest); box(b, 'wn_latch', [43, 6.4, -14], [49, 10, -13], M.brass); box(b, 'wn_rag', [51, 6, -14.6], [56, 11.4, -13.4], metal('canvas', 3, { step: 0 })); signpost(b, 'winch', [50, 36], 3);
}
const hubM = skin((s) => { const cx = (s.w - 1) / 2, cy = (s.h - 1) / 2; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const d = Math.hypot(x - cx, y - cy); s.px(x, y, 'brass', d > cy - 1 ? 5 : d < 2 ? 1 : d < 3.4 ? 5.4 : 3.6); } });
