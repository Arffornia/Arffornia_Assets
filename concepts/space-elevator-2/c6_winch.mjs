// Winch. The turning force of the port goes pinion, great wheel, drum; the rope comes off the drum, round a pulley at the foot and runs on rollers to the tower. The pawl clicks on the wheel.
import { port } from './c5_port.mjs';
import { M, R8, bar, box, brick, cyl, hsh, metal, only, paint, range, roll, skin, tube } from './c6_ground_kit.mjs';
import { GEAR } from './c6_ground_spec.mjs';
import { arrow } from './c6_quay.mjs';
import { slab } from './c6_tank.mjs';
import { signpost } from './c6_sign.mjs';

const { rp, rw, p, w, z: GZ } = GEAR, rimM = paint('orange', { mean: 16, grime: false }), ropeW = skin((s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const v = x % 3; s.px(x, y, 'canvas', [4.6, 3.6, 1][v] + (hsh(x >> 1, y, 2) < 0.2 ? -0.8 : 0)); } }), flangeM = skin((s) => { const cx = (s.w - 1) / 2, cy = (s.h - 1) / 2; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const d = Math.hypot(x - cx, y - cy); s.px(x, y, d > 14.6 ? 'cream' : 'iron', d > 16 ? 5 : d > 14.6 ? 3 : d > 13.6 ? 1 : 3.6); } });
const tooth = skin((s, c) => { const v = c.face === 'south' || c.face === 'north' || c.face === 'east' || c.face === 'west'; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px(x, y, v && y > 5 && y < s.h - 6 ? null : 'steel', y < 1 || y > s.h - 2 ? 5.4 : x === 0 ? 5 : 3.6); }, { open: true });
export const ropeM = skin((s) => { const v = s.h >= s.w; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const l = v ? y : x, a = v ? x : y, k = (l + a * 2) % 4; s.px(x, y, 'canvas', [5.4, 4, 3, 1.4][k]); } });

export function winch(b) {
  slab(b, 'wn', 64, 48); b.group('wheel', [w[0], w[1], GZ], () => {
    const S = 12, R = rw - 1.6, h = R * Math.tan(Math.PI / S); for (const i of range(S)) box(b, `wh_rim${i}`, [w[0] - h, w[1] + R - 8, GZ - 3.6 - (i % 2) * 0.05], [w[0] + h, w[1] + R, GZ + 3.6 + (i % 2) * 0.05], rimM, { origin: [w[0], w[1], GZ], rotation: [0, 0, i * 30], hide: ['east', 'west'] });
    for (const i of range(18)) box(b, `wh_tooth${i}`, [w[0] - 1.7, w[1] - rw - 1.7, GZ - 3], [w[0] + 1.7, w[1] + rw + 1.7, GZ + 3], tooth, { origin: [w[0], w[1], GZ], rotation: [0, 0, i * 10 + 1.5] });
    for (const i of range(3)) box(b, `wh_spoke${i}`, [w[0] - 3.4, w[1] - R + 7, GZ - 2 + i * 0.05], [w[0] + 3.4, w[1] + R - 7, GZ + 2 - i * 0.05], paint('cream', { mean: 13, grime: false }), { origin: [w[0], w[1], GZ], rotation: [0, 0, i * 60], ...only('south', 'north', 'east', 'west') }); roll(b, 'wh_hub', [w[0], w[1], GZ], 9, 11, 'z', M.brass, { capM: hubM });
    roll(b, 'wh_drum', [w[0], w[1], -10], GEAR.drum, 30, 'z', ropeW, { cap: false }); for (const z of [-26, 6]) roll(b, `wh_fl${z}`, [w[0], w[1], z], 18, 3, 'z', M.cream, { capM: flangeM }); });
  b.group('pinion', [p[0], p[1], GZ], () => { roll(b, 'pn_shaft', [p[0], p[1], 21], 2.4, 24, 'z', M.steel, { cap: false }); roll(b, 'pn_wheel', [p[0], p[1], GZ], 4.6, 8, 'z', M.brass); for (const i of range(3)) box(b, `pn_tooth${i}`, [p[0] - 1.6, p[1] - rp - 1.5, GZ - 3.5], [p[0] + 1.6, p[1] + rp + 1.5, GZ + 3.5], M.brass, { origin: [p[0], p[1], GZ], rotation: [0, 0, i * 60 + 46.5] }); });
  // bearings: two brick piers with iron caps, a trestle in front carries the wheel's axle
  for (const z of [-37, 11]) { box(b, `wn_pier${z}`, [w[0] - 13, 3, z - 3.6], [w[0] + 13, 30, z + 2.6], brick('rust')); box(b, `wn_cap${z}`, [w[0] - 9, 30, z - 4.4], [w[0] + 9, 46, z + 3.4], paint('iron', { mean: 9, k: 4, chip: 'steel', grime: false })); box(b, `wn_brass${z}`, [w[0] - 5, 46, z - 2.6], [w[0] + 5, 48, z + 1.6], M.brass); }
  for (const s of [-1, 1]) bar(b, `wn_leg${s}`, [w[0] + s * 24, 3, 30], [w[0] + s * 4, w[1], 30], 5, 5, M.cream); box(b, 'wn_bear', [w[0] - 7, w[1] - 6, 26], [w[0] + 7, w[1] + 7, 34], M.iron); roll(b, 'wn_axle', [w[0], w[1], 33], 3, 5, 'z', M.brass); box(b, 'wn_tie', [w[0] - 21, 12, 28.4], [w[0] + 21, 15, 31.6], M.orange); box(b, 'wn_pbear', [p[0] - 5, 3, 10], [p[0] + 5, 13, 14], M.iron);
  port(b, 'portk', 'kinetic', [p[0], 0, 40]); box(b, 'wn_mat', [p[0] - 8, 0, 49], [p[0] + 8, 2.6, 63], arrow(), only('up', 'south', 'east', 'west'));
  // rope down from the drum, under the foot pulley and out at the back
  const x = GEAR.rope + 1; box(b, 'wn_guide', [x - 4, w[1] - 7, -12.4], [x + 4, w[1] + 3, -5.6], M.orange); b.group('rope_w', [x, 20, -9], () => box(b, 'wn_rope', [x - 1.2, 9, -10.2], [x + 1.2, w[1], -7.8], ropeM)); box(b, 'wn_pit', [x - 5.4, 3, -22], [x + 5.4, 5, -4], M.hazard); for (const s of [-1, 1]) box(b, `wn_chk${s}`, [x + s * 4.4 - 1, 5, -21], [x + s * 4.4 + 1, 13, -8], M.iron); b.group('sheave_w', [x, 9.5, -14.5], () => roll(b, 'wn_sheave', [x, 9.5, -14.5], 5, 4, 'x', M.steel, { capM: hubM }));
  // brake: a long lever with a weight; and the pawl that rides the teeth
  b.group('brake', [-50, 10, 0], () => { box(b, 'wn_brk', [-51.5, 8, -1.5], [-48.5, 40, 1.5], tube('steel', { k: 4, ring: 10 })); box(b, 'wn_brkg', [-52.4, 34, -2.4], [-47.6, 43, 2.4], M.rubber); }, [0, 0, 12]); box(b, 'wn_brkf', [-56, 3, -5], [-44, 12, 5], paint('orange')); box(b, 'wn_brkr', [-46, 9, -1], [w[0] - 13, 11, 1], M.rod);
  bar(b, 'wn_pwp', [38, 3, GZ], [38, 59, GZ], 4, 4, M.iron); b.group('pawl', [38, 58, GZ], () => b.box('wn_pawl', [21, 56.4, GZ - 2], [40, 59.8, GZ + 2], M.brass, { origin: [38, 58, GZ], rotation: [0, 0, 3] }));
  // found from close: an oil can and a greasy rag on the pier
  cyl(b, 'wn_can', [44, -20], 11, 16, 2.6, M.copper, { ...R8, cap: 'up' }); bar(b, 'wn_spout', [44, 14, -18], [44, 20, -11], 1, 1, M.copper); box(b, 'wn_chest', [34, 3, -32], [58, 11, -14], paint('teal', { mean: 12 })); box(b, 'wn_rag', [50, 6, -14.6], [55, 11.4, -13.4], metal('canvas', 3, { step: 0 })); signpost(b, 'winch', [50, 36], 3);
}
const hubM = skin((s) => { const cx = (s.w - 1) / 2, cy = (s.h - 1) / 2; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const d = Math.hypot(x - cx, y - cy); s.px(x, y, 'brass', d > cy - 1 ? 5 : d < 2 ? 1 : d < 3.4 ? 5.4 : 3.6); } });
