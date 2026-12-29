// Pipework: round runs with real bends, bolted flanges, saddles, valves with a spoked wheel, enamel plates that show the flow.
import { M, R8, box, cyl, metal, only, range, roll, skin, stone } from './c6_ground_kit.mjs';

const D = Math.PI / 180, unit = (v) => { const l = Math.hypot(...v); return v.map((c) => c / l); }, add = (p, d, k) => p.map((c, i) => c + d[i] * k), sub = (p, q) => p.map((c, i) => c - q[i]);
// eight-sided bar from p to q in any direction: crossed slabs, each turned about the axis of the bar
export function rod(b, n, p, q, r, m, o = {}) {
  const v = sub(q, p), L = Math.hypot(...v), a = Math.asin(v[2] / L), c = Math.atan2(-v[0], v[1]), w = r * Math.tan(Math.PI / 8), [sa, ca, sc, cc] = [Math.sin(a), Math.cos(a), Math.sin(c), Math.cos(c)];
  for (const i of range(4)) { const t = i * 45 * D, [s, k] = [Math.sin(t), Math.cos(t)], e = i * 0.012; // Rz(c) Rx(a) Ry(t), written as the z-y-x angles of a cube
    const r11 = cc * k - sc * sa * s, r21 = sc * k + cc * sa * s, r31 = -ca * s, r32 = sa, r33 = ca * k;
    b.box(`${n}#${i + 1}`, [p[0] - w, p[1] + e, p[2] - r], [p[0] + w, p[1] + L - e, p[2] + r], m, { origin: p, rotation: [Math.atan2(r32, r33) / D, -Math.asin(r31) / D, Math.atan2(r21, r11) / D], hide: ['east', 'west', 'up', 'down'], ...o }); }
}
const boltM = skin((s, c) => { s.fill('iron', 4.6).lift(0, 0, s.w, s.h, 1.2); if (s.w > 6 && s.h > 6) for (const x of [1, s.w - 2]) for (const y of [1, s.h - 3]) s.px(x, y, 'steel', 6).px(x, y + 1, 'iron', 1); });
// two square plates bolted on a gasket; k: axis of the pipe
export function flange(b, n, p, k, r = 3) { const h = r + 2.2, at = (d, t, g) => [p.map((v, i) => (i === k ? v + d - t : v - g)), p.map((v, i) => (i === k ? v + d + t : v + g))]; for (const d of [-1.5, 1.5]) box(b, `${n}${d > 0 ? 'b' : 'a'}`, ...at(d, 1, h), boltM); box(b, `${n}g`, ...at(0, 0.5, h - 0.8), M.rubber, { hide: k === 0 ? ['east', 'west'] : k === 1 ? ['up', 'down'] : ['north', 'south'] }); }
// pipe through the points, one quarter of the bend cut at 45 degrees; `joint` puts a flange before each bend
export function path(b, n, pts, r, m, { bend = 7, joint = false } = {}) {
  const dir = pts.slice(1).map((p, i) => unit(sub(p, pts[i]))), N = pts.length;
  for (let i = 0; i + 1 < N; i++) { const k = [0, 1, 2].find((j) => Math.abs(dir[i][j]) > 0.5), f = i ? add(pts[i], dir[i], bend - 0.6) : pts[i], t = i + 2 < N ? add(pts[i + 1], dir[i], 0.6 - bend) : pts[i + 1], c = f.map((v, j) => (v + t[j]) / 2), len = Math.abs(t[k] - f[k]);
    if (k === 1) cyl(b, `${n}_${i}`, [c[0], c[2]], c[1] - len / 2, c[1] + len / 2, r, m, { ...R8, cap: 'none' }); else roll(b, `${n}_${i}`, c, r, len, k ? 'z' : 'x', m, { cap: false });
    if (i + 2 < N) { rod(b, `${n}_e${i}`, add(pts[i + 1], dir[i], -bend), add(pts[i + 1], dir[i + 1], bend), r - 0.02, m); if (joint) flange(b, `${n}_j${i}`, add(pts[i + 1], dir[i], -bend - 2), k, r); } }
}
// a wheel you can look through: eight rim pieces, two spokes, a brass hub. axis: 0, 1 or 2; side: which way it faces
const rimM = metal('blood', 4, { step: 0 });
export function spokedWheel(b, n, [x, y, z], axis, R = 6) {
  const rot = (a) => (axis === 1 ? [0, a, 0] : axis === 2 ? [0, 0, a] : [a, 0, 0]), o = [x, y, z], w = R * Math.tan(Math.PI / 8) + 0.1, B = (u0, u1, v0, v1, t) => { const q = (u, v, d) => (axis === 1 ? [x + u, y + d, z + v] : axis === 2 ? [x + u, y + v, z + d] : [x + d, y + v, z + u]); return [q(u0, v0, -t), q(u1, v1, t)]; };
  const ends = axis === 0 ? ['north', 'south'] : ['east', 'west']; for (const i of range(8)) box(b, `${n}_r${i}`, ...B(-w, w, R - 1.6, R, 1 - (i % 2) * 0.04), rimM, { origin: o, rotation: rot(i * 45), hide: ends });
  for (const i of [0, 1]) box(b, `${n}_s${i}`, ...B(-0.6, 0.6, -R + 1, R - 1, 0.6 - i * 0.05), rimM, { origin: o, rotation: rot(i * 90 + 22.5) }); box(b, `${n}_h`, ...B(-1.5, 1.5, -1.5, 1.5, 1.8), M.brass);
}
// body, bonnet, stem and wheel. `along`: axis of the pipe, `up`: where the wheel looks
export function valve(b, n, p, along, r, up) {
  const k = along.findIndex((v) => v), u = up.findIndex((v) => v), s = up[u], B = (d0, d1, g, G = g) => { const f = [], t = []; for (const i of [0, 1, 2]) { const [a, c] = i === u ? [d0 * s, d1 * s] : i === k ? [-G, G] : [-g, g]; f.push(p[i] + Math.min(a, c)); t.push(p[i] + Math.max(a, c)); } return [f, t]; };
  box(b, `${n}_b`, ...B(-r - 1.4, r + 1.4, r + 1.4, r + 2.6), metal('steel', 4)); for (const q of [-1, 1]) flange(b, `${n}_f${q}`, p.map((v, i) => (i === k ? v + q * (r + 4.4) : v)), k, r); box(b, `${n}_n`, ...B(r + 1.4, r + 4.4, r - 0.2), M.brass); box(b, `${n}_y`, ...B(r + 4.4, r + 9, 1), M.rod); spokedWheel(b, `${n}_w`, p.map((v, i) => (i === u ? v + s * (r + 9) : v)), u, r + 3);
}
// what the pipe carries and which way, on an enamel plate strapped to it. `to`: +1 or -1 along the plate, seen from its front
const plate = (hue, to) => skin((s, c) => { s.fill('cream', 5).lift(0, 0, s.w, s.h, 1); if (Math.min(s.w, s.h) < 5) return; s.rect(0, 0, s.w, 1, hue, 4).rect(0, s.h - 1, s.w, 1, hue, 3); const m = (s.h - 1) / 2, f = c.face === 'north' || c.face === 'east' ? -to : to; for (let y = 1; y < s.h - 1; y++) for (let x = 2; x < s.w - 2; x++) { const q = f > 0 ? s.w - 3 - x : x - 2, v = Math.abs(y - m); if (q < 4 ? v <= q * 0.75 : v < 1.1) s.px(x, y, 'iron', 1); } });
export function arrow3(b, n, [x, y, z], axis, r, hue, to, face) { const m = plate(hue, to), h = 3.6, l = 8; const o = { origin: [x, y, z] }; if (axis === 0) box(b, n, [x - l, y - h, z + (face > 0 ? r : -r - 1)], [x + l, y + h, z + (face > 0 ? r + 1 : -r)], m, o); else box(b, n, [x + (face > 0 ? r : -r - 1), y - h, z - l], [x + (face > 0 ? r + 1 : -r), y + h, z + l], m, o); for (const q of [-5, 5]) { const f = axis === 0 ? [x + q - 0.7, y - r - 0.5, z - r - 0.5] : [x - r - 0.5, y - r - 0.5, z + q - 0.7], t = axis === 0 ? [x + q + 0.7, y + r + 0.5, z + r + 0.5] : [x + r + 0.5, y + r + 0.5, z + q + 0.7]; box(b, `${n}_s${q}`, f, t, M.brass, { hide: ['down', ...(axis === 0 ? [face > 0 ? 'south' : 'north'] : [face > 0 ? 'east' : 'west'])] }); } }
// concrete block with a cradle and two straps; the pipes cross it along `axis`
export function saddle(b, n, [x, z], w, axis, y, list, r = 3) { const S = (a, c, e, g, h0, h1) => (axis === 0 ? [[x + a, h0, z + c], [x + e, h1, z + g]] : [[x + c, h0, z + a], [x + g, h1, z + e]]); box(b, `${n}_c`, ...S(-5, -w, 5, w, 0, y - r - 1.6), stone('stone', 4.6)); box(b, `${n}_i`, ...S(-3, -w + 1, 3, w - 1, y - r - 1.6, y - r + 0.6), M.ironL); for (const [i, q] of list.entries()) { const d = q - (axis === 0 ? z : x); box(b, `${n}_k${i}`, ...S(-1.2, d - r - 0.8, 1.2, d + r + 0.8, y - r + 0.4, y + r + 0.8), M.brass, { hide: ['down'] }); for (const e of [-1, 1]) box(b, `${n}_b${i}${e}`, ...S(-0.8, d + e * (r + 1.8) - 1, 0.8, d + e * (r + 1.8) + 1, y - r + 0.4, y - r + 3), M.steel, { hide: ['down'] }); } }
