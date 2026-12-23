// What links the installations to the tower: two fuel lines on saddles with a valve and a pressure gauge, the reserve's line, and the winch rope on its rollers.
import { M, box, disc, metal, only, roll, skin, stone } from './c6_ground_kit.mjs';
import { PIPE, rimR, run, sleeve, wheelM } from './c6_tank.mjs';
import { ropeM } from './c6_winch.mjs';

const face = disc((d, a, R) => (d > R - 1.3 ? ['brass', 4] : d > R - 3 && Math.abs(a) < 130 ? (a > 60 ? ['blood', 4] : a > -20 ? ['moss', 4] : ['stone', 4]) : ['cream', 5]));
const saddle = (b, n, x, z, w, y = 8) => { box(b, `${n}_s`, [x - 4, 0, z - w], [x + 4, y - 2.6, z + w], stone('stone', 4.6)); };
// two bolted rings, a gasket between them
const boltM = skin((s) => { s.fill('iron', 4.4); for (const [x, y] of [[0.5, 0.2], [0.5, 0.8], [0.2, 0.5], [0.8, 0.5]]) s.bolt(Math.floor(x * s.w), Math.floor(y * s.h), 2); });
const flange = (b, n, p, k) => { const ax = k ? 'z' : 'x', at = (d) => p.map((v, i) => (i === k ? v + d : v)); for (const d of [-1.3, 1.3]) roll(b, `${n}${d > 0 ? 'b' : 'a'}`, at(d), 5.2, 1.8, ax, M.ironL, { capM: boltM, end: k ? (d > 0 ? 'south' : 'north') : d > 0 ? 'east' : 'west' }); };
const clamp = (b, n, x, z, w, y = 8) => box(b, n, [x - 1.4, y - 3, z - w], [x + 1.4, y + 3.8, z + w], M.brass, only('up', 'east', 'west', 'north', 'south'));

export function fuelLines(b) { // depot at the right: two lines along the back, then into the tower
  for (const [i, f, z, x] of [[0, 'fuel', -206, -20], [1, 'ox', -216, 20]]) { const y = 8, p = PIPE[f]; run(b, `pi_a${i}`, [232, y, z], [x, y, z], 3, p); run(b, `pi_b${i}`, [x, y, z], [x, 26, z], 2.95, p); run(b, `pi_c${i}`, [x, 26, z], [x, 26, -164], 2.9, p); for (const u of [212, 120, 60]) flange(b, `pi_f${i}${u}`, [u + i * 5, y, z], 0); flange(b, `pi_g${i}`, [x, 26, -190], 2); for (const u of [176, 66]) sleeve(b, `pi_fl${i}${u}`, [u + i * 6 - 2, y, z]); }
  for (const u of [190, 140, 90, 40]) { saddle(b, `pi_${u}`, u, -211, 12); clamp(b, `pi_c${u}`, u, -211, 9.6); }
  for (const [i, z, u] of [[0, -206, 164], [1, -216, 112]]) { box(b, `pi_vb${i}`, [u - 5, 4, z - 4.4], [u + 5, 14, z + 4.4], metal('steel', 4)); box(b, `pi_vs${i}`, [u - 1.4, 14, z - 1.4], [u + 1.4, 19, z + 1.4], M.brass); box(b, `pi_vw${i}`, [u - 6, 19.4, z - 6], [u + 6, 20.6, z + 6], wheelM, only('up', 'down')); b.box(`pi_vr${i}a`, [u - 6, 19, z - 6], [u + 6, 21, z + 6], rimR, only('north', 'south', 'east', 'west')); box(b, `pi_vn${i}`, [u - 1.4, 18.6, z - 1.4], [u + 1.4, 21.6, z + 1.4], M.brass); }
  // the gauge looks at the walkway behind the lines; its needle belongs to the bone psi
  box(b, 'pi_gs', [104, 11, -217], [106, 20, -215], M.brass); roll(b, 'pi_gc', [105, 25, -216], 7, 4, 'z', M.brass, { end: 'south' }); box(b, 'lit_gauge_p', [98, 18, -218.3], [112, 32, -218.1], face, only('north')); b.group('psi', [105, 25, -218.6], () => box(b, 'pi_needle', [104.4, 24, -219], [105.6, 30.6, -218.3], metal('blood', 3, { step: 0 }))); box(b, 'pi_gn', [103.8, 23.8, -219.4], [106.2, 26.2, -218.2], M.brass);
  // found from close: a leak somebody stopped with a rag and wire
  box(b, 'pi_rag', [24, 4.4, -209.6], [31, 11.6, -202.4], skin((s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px(x, y, x === 1 || x === s.w - 2 ? 'steel' : 'canvas', x === 1 || x === s.w - 2 ? 5 : 3 + ((x * 2 + y) % 5 === 0 ? -1.6 : (x + y * 2) % 7 === 0 ? 1.4 : 0)); }));
}
export function reserveLine(b) { const x = 120, y = 10; run(b, 'rl_a', [x, y, -270], [x, y, -226], 3, PIPE.ox); run(b, 'rl_b', [x, y, -226], [x, y - 0.1, -219], 4, M.steel); flange(b, 'rl_f', [x, y, -252], 2); saddle(b, 'rl', x, -244, 5, 10); }
export function ropeRun(b) { // rope from the winch's back to the tower's foot
  const z = -197, y = 5.6; b.group('rope_g', [-120, y, z], () => box(b, 'rp_rope', [-262, y - 1.2, z - 1.2], [-6, y + 1.2, z + 1.2], ropeM, only('up', 'north', 'south'))); for (const x of [-208, -160, -112, -64]) { box(b, `rp_f${x}`, [x - 5, 0, z - 8], [x + 5, 2, z + 8], M.iron); for (const s of [-1, 1]) box(b, `rp_c${x}${s}`, [x - 2, 2, z + s * 6 - 1], [x + 2, 6.6, z + s * 6 + 1], M.orange); roll(b, `rp_w${x}`, [x, 2.4, z], 2, 9.6, 'z', M.steel, { sides: 4, cap: false }); }
  // the pulley house where the rope turns up into the tower
  box(b, 'rp_box', [-12, 0, z - 9], [12, 4, z + 9], stone('stone', 5)); for (const s of [-1, 1]) box(b, `rp_side${s}`, [-9, 4, z + s * 5 - 1.4], [9, 19, z + s * 5 + 1.4], M.orange); b.group('sheave', [0, 12.4, z], () => roll(b, 'rp_sheave', [0, 12.4, z], 8, 5, 'z', M.steel, { cap: false })); box(b, 'rp_up', [6.8, 12, z - 1.2], [9.2, 84, z + 1.2], ropeM); box(b, 'rp_eye', [2, 80, z - 4], [14, 88, z + 22], M.iron);
}
