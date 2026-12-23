// What links the installations to the tower: two lines from the depot that cross the walkway on a portal, the reserve's line, and the rope from the winch's derrick.
import { hsh, M, bar, box, disc, mesh, metal, only, paint, planks, range, roll, skin, stone } from './c6_ground_kit.mjs';
import { ROPE } from './c6_ground_spec.mjs';
import { arrow3, flange, path, rod, saddle, valve } from './c6_pipe_kit.mjs';
import { PIPE } from './c6_tank.mjs';
import { ropeM } from './c6_winch.mjs';

const face = disc((d, a, R) => (d > R - 1.3 ? ['brass', 4] : d > R - 3 && Math.abs(a) < 130 ? (a > 60 ? ['blood', 4] : a > -20 ? ['moss', 4] : ['stone', 4]) : ['cream', 5]));
// the cold line is wrapped in canvas: overlapping turns, a brass band every 24 px, two dark stains where frost melts
const lag = skin((s, c) => { const v = s.h > s.w, L = Math.max(s.w, s.h), T = Math.min(s.w, s.h); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const l = v ? y : x, a = v ? x : y, k = (l + a) % 8, q = l % 24; s.px(x, y, q < 2 ? 'brass' : 'canvas', q === 0 ? 5 : q === 1 ? 3 : (k === 0 ? 3.7 : k === 1 ? 5 : 4.5) + (a === 0 ? 0.6 : a === T - 1 ? -1 : 0) - (s.r(l >> 5) < 0.2 && l % 32 < 14 ? 0.7 : 0)); } void L; void c; });
const lagged = (b, n, p, q, r = 4.3) => { rod(b, n, p, q, r, lag, { hide: ['east', 'west'] }); };
const web = mesh(['#......#', '.#....#.', '..#..#..', '...##...', '...##...', '..#..#..', '.#....#.', '#......#'], { '#': ['steel', 4.6] });
const gate = skin((s, c) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const b1 = x < 16 || x > s.w - 17, o = ((x + y) % 12) < 6; if (b1 && s.side) s.px(x, y, o ? 'orange' : 'iron', o ? 4 : 1.4); else s.px(x, y, 'pine', 4 + (y === 0 ? 1.4 : y === s.h - 1 ? -1.6 : 0)); if (hsh(x >> 1, y, c.seed) < 0.05) s.px(x, y, 'steel', 4.6); if (!b1 && x % 11 === 4 && y === 2) s.px(x, y, 'steel', 6).px(x, y + 1, 'iron', 1); } });

export function fuelLines(b) {
  const OX = [[370, 12, 107], [370, 12, 34], [348, 12, 34], [348, 56, 34], [276, 56, 34], [276, 10, 34], [276, 10, -262], [20, 10, -262], [20, 29, -262], [20, 29, -166]], FU = [[430, 12, 107], [430, 12, 20], [348, 12, 20], [348, 56, 20], [262, 56, 20], [262, 10, 20], [262, 10, -248], [-20, 10, -248], [-20, 29, -248], [-20, 29, -166]];
  path(b, 'pi_ox', OX, 3, PIPE.ox); path(b, 'pi_fu', FU, 3, PIPE.fuel);
  // the portal: two trestles you walk between, a beam with a height mark, a lamp under it
  for (const x of [342, 284]) { for (const z of [9, 45]) { box(b, `pt_f${x}${z}`, [x - 5, 0, z - 5], [x + 5, 5, z + 5], stone('stone', 4.8)); box(b, `pt_p${x}${z}`, [x - 2.4, 5, z - 2.4], [x + 2.4, 50, z + 2.4], paint('pine', { mean: 20 })); box(b, `pt_h${x}${z}`, [x - 2.8, 5, z - 2.8], [x + 2.8, 16, z + 2.8], M.hazard, { hide: ['down'] }); } box(b, `pt_w${x}`, [x - 0.1, 18, 11], [x + 0.1, 49, 43], web, only('east', 'west')); }
  for (const z of [9, 45]) box(b, `pt_b${z}`, [278, 48, z - 2.2], [348, 53, z + 2.2], gate); for (const x of [284, 313, 342]) box(b, `pt_c${x}`, [x - 1.8, 49, 11], [x + 1.8, 52.6, 43], M.ironL, { hide: ['north', 'south'] }); box(b, 'lit_yard_pt', [308, 46.4, 24], [318, 48.4, 30], M.warm, { hide: ['up'] }); box(b, 'pt_l', [306, 48.4, 22], [320, 49.6, 32], M.iron);
  for (const [i, z, x] of [[0, 34, 322], [1, 20, 306]]) flange(b, `pt_j${i}`, [x, 56, z], 0); arrow3(b, 'pt_ox', [298, 56, 34], 0, 3, 'teal', -1, 1);
  // along the walkway: wrapped cold line on the outside, valves and the gauge at hand height
  lagged(b, 'pi_l0', [276, 10, -20], [276, 10, -92]); lagged(b, 'pi_l1', [276, 10, -140], [276, 10, -212]); lagged(b, 'pi_l2', [220, 10, -262], [60, 10, -262]);
  for (const z of [8, -108, -128, -228]) saddle(b, `pi_z${z}`, [269, z], 14, 1, 10, [262, 276]); for (const x of [236, 140, 44]) saddle(b, `pi_x${x}`, [x, -255], 14, 0, 10, [-262, -248]);
  valve(b, 'pi_va', [276, 10, -118], [0, 0, 1], 3, [0, 1, 0]); valve(b, 'pi_vb', [262, 10, -60], [0, 0, 1], 3, [0, 1, 0]); arrow3(b, 'pi_a1', [276, 10, -4], 1, 3, 'teal', 1, 1); arrow3(b, 'pi_a2', [186, 10, -248], 0, 3, 'orange', -1, 1); flange(b, 'pi_j2', [262, 10, -168], 2); flange(b, 'pi_j3', [90, 10, -248], 0);
  // the gauge looks at the walkway; its needle belongs to the bone psi
  box(b, 'pi_gs', [275, 14, -31], [277, 23, -29], M.brass); roll(b, 'pi_gc', [276, 29, -30], 7.4, 4, 'x', M.brass); box(b, 'lit_gauge_p', [278.1, 22, -37], [278.3, 36, -23], face, only('east')); b.group('psi', [278.6, 29, -30], () => box(b, 'pi_needle', [278.4, 28, -30.6], [279, 34.6, -29.4], metal('blood', 3, { step: 0 }))); box(b, 'pi_gn', [278.2, 27.8, -31.2], [279.4, 30.2, -28.8], M.brass);
  // found from close: a leak somebody stopped with a rag and wire, and the bucket under it
  box(b, 'pi_rag', [258.4, 6.4, -92], [265.6, 13.6, -85], skin((s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px(x, y, x === 1 || x === s.w - 2 ? 'steel' : 'canvas', x === 1 || x === s.w - 2 ? 5 : 3 + ((x * 2 + y) % 5 === 0 ? -1.6 : (x + y * 2) % 7 === 0 ? 1.4 : 0)); }));
}
export function reserveLine(b) { path(b, 'rl', [[504, 10, 108], [504, 10, 76], [504, 26, 76], [370, 26, 76], [370, 14, 76]], 3, PIPE.ox); flange(b, 'rl_f', [370, 18, 76], 1); flange(b, 'rl_g', [470, 26, 76], 0); lagged(b, 'rl_l', [456, 26, 76], [398, 26, 76]); box(b, 'rl_t', [365, 7.4, 71], [375, 16.6, 81], metal('steel', 4)); for (const x of [482, 388]) { box(b, `rl_s${x}`, [x - 5, 0, 71], [x + 5, 4, 81], stone('stone', 4.6)); box(b, `rl_p${x}`, [x - 1.6, 4, 74.4], [x + 1.6, 22, 77.6], M.orange); box(b, `rl_k${x}`, [x - 1.4, 21, 71.6], [x + 1.4, 30.4, 80.4], M.brass); } }
export function ropeRun(b) {
  const { foot: [fx, fz], head: H, from: F, to: E, u } = ROPE, c = [H[0] + 40 * u[0], H[2] + 40 * u[1]], y1 = 134;
  // derrick behind the winch: a lattice mast whose fork holds the pulley; the rope climbs from the drum over its pulley
  box(b, 'rp_foot', [c[0] - 11, 3, c[1] - 11], [c[0] + 11, 8, c[1] + 11], stone('stone', 5)); for (const sx of [-1, 1]) for (const sz of [-1, 1]) box(b, `rp_p${sx}${sz}`, [c[0] + sx * 7 - 1.7, 8, c[1] + sz * 7 - 1.7], [c[0] + sx * 7 + 1.7, y1, c[1] + sz * 7 + 1.7], paint('orange', { mean: 22, grime: false }), { hide: ['down'] });
  for (const k of range(5)) for (const [sx, sz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const y = 8 + k * 25, x = c[0] + sx * 7, z = c[1] + sz * 7; box(b, `rp_w${k}${sx}${sz}`, sx ? [x - 0.1, y, c[1] - 6] : [c[0] - 6, y, z - 0.1], sx ? [x + 0.1, y + 25, c[1] + 6] : [c[0] + 6, y + 25, z + 0.1], web, only(...(sx ? ['east', 'west'] : ['north', 'south']))); }
  box(b, 'rp_cap', [c[0] - 10, y1, c[1] - 10], [c[0] + 10, y1 + 4, c[1] + 10], M.cream); box(b, 'lit_red_rp', [c[0] + 5, y1 + 4, c[1] + 5], [c[0] + 9, y1 + 8, c[1] + 9], M.red); const v = [-u[1], u[0]];
  for (const s of [-1, 1]) { const p = [H[0] + v[0] * s * 8, 150, H[2] + v[1] * s * 8]; bar(b, `rp_jib${s}`, [c[0] + v[0] * s * 8, 136, c[1] + v[1] * s * 8], p, 3.4, 3.4, M.cream); bar(b, `rp_st${s}`, [c[0] + v[0] * s * 8 - u[0] * 8, 104, c[1] + v[1] * s * 8 - u[1] * 8], [p[0] + u[0] * 8, 146, p[2] + u[1] * 8], 2.2, 2.2, M.ironL); }
  b.group('sheave', [H[0], 150, H[2]], () => { roll(b, 'rp_sheave', [H[0], 150, H[2]], 7.4, 3, 'z', M.steel); for (const q of [-1, 1]) roll(b, `rp_sf${q}`, [H[0], 150, H[2] + q * 2.4], 9.6, 1.6, 'z', M.orange, { capM: hub }); roll(b, 'rp_ax', [H[0], 150, H[2]], 1.6, 13, 'z', M.brass); }); for (const s of [-1, 1]) box(b, `rp_br${s}`, [H[0] + v[0] * s * 8 - 2.6, 146, H[2] + v[1] * s * 8 - 2.6], [H[0] + v[0] * s * 8 + 2.6, 154, H[2] + v[1] * s * 8 + 2.6], M.iron);
  box(b, 'rp_up', [fx - 1.2, 40, fz - 1.2], [fx + 1.2, 150, fz + 1.2], ropeM, only('north', 'south', 'east', 'west')); b.group('rope_g', F, () => bar(b, 'rp_rope', F, E, 2.4, 2.4, ropeM, { hide: ['up', 'down'] }));
  // where it enters the tower
  box(b, 'rp_eye', [E[0] - 6, E[1] - 8, E[2] - 6], [E[0] + 12, E[1] + 6, E[2] + 8], M.orange); box(b, 'rp_eyeb', [E[0] - 4, E[1] - 14, E[2] - 3], [E[0] + 14, E[1] - 8, E[2] + 3], M.iron); void planks;
}
const hub = skin((s) => { const c = (s.w - 1) / 2, k = (s.h - 1) / 2; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const d = Math.hypot(x - c, y - k); s.px(x, y, d < 2.6 ? 'brass' : 'orange', d < 2.6 ? 5 : d > 8 ? 5.4 : d > 6.4 ? 2 : 3.8); } });
