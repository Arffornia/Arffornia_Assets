// Power station. Three capacitors charge row by row with the deliveries of energy; the needle follows. Before a launch the knife switch closes and the line feeds the tower.
import { port } from './c5_port.mjs';
import { M, R8, bar, box, brick, cyl, metal, only, paint, range, skin, stone, tube } from './c6_ground_kit.mjs';
import { arrow } from './c6_quay.mjs';
import { slab } from './c6_tank.mjs';
import { signpost } from './c6_sign.mjs';

const fin = skin((s) => { s.fill('cream', 5); if (s.side) s.shr(0, 0, s.w, 1, 1).shr(0, s.h - 1, s.w, 1, -2).shr(s.w - 1, 0, 1, s.h, -1); else s.lift(0, 0, s.w, s.h, -0.8); }), coil = skin((s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px(x, y, 'copper', [5.4, 4, 2, 0.6][y % 4] - (x === s.w - 1 ? 1 : 0)); for (const k of [0, 1, 2]) { const y = 59 - k * 24; s.rect(0, y, s.w, 5, 'teal', 1).shr(0, y, s.w, 1, 1); } }), roof = skin((s) => { if (s.side) return void s.fill('orange', 3); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px(x, y, 'orange', [5, 4, 2.6, 3.4][x % 4] + (y % 16 === 0 ? 1 : y % 16 === 15 ? -1.4 : 0)); });
const door = skin((s, c) => { s.fill('teal', 3).lift(0, 0, s.w, s.h, 1); if (c.face !== 'south') return; for (const y of [3, 14]) s.shr(2, y, s.w - 4, 9, 0.4).lift(2, y, s.w - 4, 9, -1); s.art(5, 5, ['...w', '..w.', '.www', '..w.', '.w..'], { w: ['warm', 4] }); s.rect(s.w - 3, 13, 1, 3, 'brass', 5); }), meter = skin((s, c) => { if (c.face !== 'south') return void s.fill('brass', 3); s.fill('cream', 5).lift(0, 0, s.w, s.h, -1.4); const cx = (s.w - 1) / 2; for (let a = -60; a <= 60; a += 20) { const q = (a * Math.PI) / 180, x = Math.round(cx + Math.sin(q) * 8), y = Math.round(s.h - 3 - Math.cos(q) * 8); s.px(x, y, a > 20 ? 'blood' : 'iron', a > 20 ? 4 : 1); } });
const slate = skin((s) => { s.fill('steel', 3); for (let y = 0; y < s.h; y += 6) for (let x = 0; x < s.w; x++) s.sh(x, y, 1); s.lift(0, 0, s.w, s.h, 1); });
export function power(b) {
  slab(b, 'pw', 64, 48); for (const i of range(3)) { const x = -40 + i * 40, o = [x, -22]; cyl(b, `pw_foot${i}`, o, 3, 13, 14, brick('rust'), { ...R8, cap: 'up' }); cyl(b, `pw_coil${i}`, o, 13, 90, 9.4, coil, { ...R8, cap: 'none' }); for (const k of range(2)) cyl(b, `pw_fin${i}${k}`, o, 37 + k * 24, 42 + k * 24, 14, fin, { ...R8, cap: 'both' });
    cyl(b, `pw_cap${i}`, o, 90, 98, 9, M.orange, { ...R8, cap: 'up' }); box(b, `pw_rod${i}`, [x - 2, 98, -24], [x + 2, 112, -20], M.brass); }
  for (const k of range(3)) b.group(`cap_${k}`, [0, 28 + k * 24, -22], () => { for (const i of range(3)) cyl(b, `lit_cap${i}${k}`, [-40 + i * 40, -22], 26 + k * 24, 31 + k * 24, 9.8, M.cyan, { ...R8, cap: 'none' }); });
  box(b, 'pw_bus', [-46, 110, -24], [46, 114, -20], M.copper); for (const s of [-1, 1]) box(b, `pw_ball${s}`, [s * 47 - 3, 109, -25], [s * 47 + 3, 115, -19], M.brass);
  // switch house: brick, tin roof, the port in its front
  box(b, 'pw_house', [-14, 3, 2], [42, 36, 30], brick('rust')); box(b, 'pw_sill', [-15, 3, 1], [43, 7, 31], stone('stone', 5)); bar(b, 'pw_roof', [14, 37, 34], [14, 43, -2], 62, 2, roof); box(b, 'pw_beam', [-16, 34, 30], [44, 38, 32.4], M.orange);
  box(b, 'pw_door', [-9, 7, 30], [4, 33, 31], door); port(b, 'porte', 'energy', [24, 0, 40]); box(b, 'pw_mat', [16, 0, 49], [32, 2.6, 63], arrow(), only('up', 'south', 'east', 'west')); box(b, 'pw_meter', [15, 19, 30], [31, 31, 31.9], M.iron); box(b, 'lit_gauge_pw', [15, 19, 31.9], [31, 31, 32], meter, only('south')); b.group('amps', [23, 21.5, 32.2], () => box(b, 'pw_needle', [22.5, 21, 32], [23.5, 29, 32.6], metal('blood', 4, { step: 0 }))); box(b, 'lit_house_pw', [6, 26, 30], [11, 33, 31.4], M.warm);
  // knife switch on a slate panel, on the side
  box(b, 'pw_slate', [42, 12, 6], [43.6, 32, 26], slate); for (const z of [11, 21]) { box(b, `pw_jawb${z}`, [43.6, 14, z - 1.6], [47, 16.4, z + 1.6], M.copper); box(b, `pw_jawt${z}`, [43.6, 26, z - 1.8], [46.4, 28.6, z + 1.8], M.copper); } b.group('knife', [45.4, 15, 16], () => { for (const z of [11, 21]) box(b, `pw_knife${z}`, [44.8, 15, z - 0.8], [46, 29, z + 0.8], metal('copper', 5, { step: 0 })); box(b, 'pw_khandle', [44.4, 28, 9.6], [46.4, 31, 22.4], M.rubber); });
  // conduits from the house to the three feet
  box(b, 'pw_cond', [-42, 3, -5], [42, 6, -1], M.pole);
  // found from close: the electrician's rubber boots and insulated stick by the door
  for (const s of [0, 1]) { box(b, `pw_boot${s}`, [-24 + s * 5, 3, 24], [-20.4 + s * 5, 10, 27.6], metal('brass', 5, { step: 0 })); box(b, `pw_toe${s}`, [-24 + s * 5, 3, 27.6], [-20.4 + s * 5, 5.4, 30.4], metal('brass', 4, { step: 0 })); } bar(b, 'pw_stick', [-17, 3, 33], [-15.6, 40, 31], 1.4, 1.4, tube('blood', { k: 4, ring: 8 })); signpost(b, 'power', [-50, 36], 3);
}
const web = skin((s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const u = (y / (s.h - 1)) * (s.w - 1); s.px(x, y, y < 2 || Math.abs(x - u) < 1.3 || Math.abs(s.w - 1 - x - u) < 1.3 ? 'steel' : null, y === 0 || x < u ? 5 : 3); } }, { open: true });
// pylon and wires to the tower's gallery, in site coordinates
export function line(b, from, to) {
  const x = -80, z = -232, h = 206; box(b, 'py_foot', [x - 13, 0, z - 13], [x + 13, 6, z + 13], stone('stone', 4.4)); for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) bar(b, `py_l${sx}${sz}`, [x + sx * 9, 6, z + sz * 9], [x + sx * 3, h, z + sz * 3], 3.2, 3.2, M.cream);
  for (const k of range(5)) { const y = 14 + k * 36, w = 9 - ((y - 6 + 18) / (h - 6)) * 6; for (const [sx, sz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) box(b, `py_w${k}${sx}${sz}`, sx ? [x + sx * w - 0.1, y, z - w] : [x - w, y, z + sz * w - 0.1], sx ? [x + sx * w + 0.1, y + 30, z + w] : [x + w, y + 30, z + sz * w + 0.1], web, only(...(sx ? ['east', 'west'] : ['north', 'south']))); }
  box(b, 'py_arm', [x - 20, h, z - 3], [x + 20, h + 5, z + 3], M.orange); box(b, 'lit_red_py', [x - 2, h + 5, z - 2], [x + 2, h + 9, z + 2], M.red); const wire = (n, p, q) => { const m = p.map((v, i) => (v + q[i]) / 2 - (i === 1 ? 8 : 0)); bar(b, `${n}a`, p, m, 1.4, 1.4, M.rubber); bar(b, `${n}b`, m, q, 1.4, 1.4, M.rubber); };
  for (const s of [-1, 1]) { box(b, `py_ins${s}`, [x + s * 17 - 2.4, h + 5, z - 2.4], [x + s * 17 + 2.4, h + 15, z + 2.4], fin); wire(`wr1${s}`, [from[0] + s * 3, from[1], from[2]], [x + s * 17, h + 14, z]); wire(`wr2${s}`, [x + s * 17, h + 14, z], [to[0], to[1], to[2] + s * 10]); }
}
