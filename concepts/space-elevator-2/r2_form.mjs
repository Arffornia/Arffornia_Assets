// Bodies with eight sides. 'o' is an even octagon, 'q' a square with cut corners. Every wall, slope and rib of the second shape round is made of these.
import { range } from './c6_kit.mjs';
import { trim } from './r2_skins.mjs';
export const CUT = 0.36, RT = Math.SQRT2;
// side `i` of a body of half-width W: distance to the axis, half width of the side
export const face = (kind, i, W) => (kind === 'o' ? [W, W * Math.tan(Math.PI / 8)] : i % 2 ? [(W * (2 - CUT)) / RT, (W * CUT) / RT] : [W, W * (1 - CUT)]);
const pickM = (m, i) => (typeof m === 'function' ? m(i) : m);
export function wall(b, kind, n, [x, z], y0, y1, W, m, cap = 'none') {
  if (y1 - y0 < 0.5) return; for (const i of range(4)) { const [r, h] = face(kind, i, W), e = i * 0.012, mm = { paint(c) { pickM(m, c.face === 'north' ? i + 4 : i).paint(c); } };
    b.box(`${n}#${i + 1}`, [x - h, y0 + e, z - r], [x + h, y1 - e, z + r], mm, { origin: [x, y0, z], rotation: i ? [0, i * 45, 0] : undefined, hide: ['east', 'west', ...(cap === 'both' ? [] : cap === 'up' ? ['down'] : cap === 'down' ? ['up'] : ['up', 'down'])] }); }
}
// from W0 at y0 to W1 at y1; `shift` moves the top sideways, for a nose that leans
export function slope(b, kind, n, [x, z], y0, y1, W0, W1, m, shift = [0, 0]) {
  if (y1 - y0 < 0.5) return; for (const i of range(8)) { const a = (i * Math.PI) / 4, [r0, h0] = face(kind, i, W0), [q, h1] = face(kind, i, W1), r1 = q + shift[0] * Math.sin(a) + shift[1] * Math.cos(a), lat = shift[0] * Math.cos(a) - shift[1] * Math.sin(a), w0 = Math.min(-h0, lat - h1), w1 = Math.max(h0, lat + h1);
    const th = Math.atan2(r0 - r1, y1 - y0), len = Math.hypot(r0 - r1, y1 - y0), d = r0 * Math.cos(th), s0 = -r0 * Math.sin(th);
    b.box(`${n}#${i + 1}`, [x + w0, y0 + s0, z + d - 2], [x + w1, y0 + s0 + len, z + d], trim(pickM(m, i), [-h0 - w0, h0 - w0], [lat - h1 - w0, lat + h1 - w0]), { origin: [x, y0, z], rotation: [(-th * 180) / Math.PI, i * 45, 0], hide: ['north', 'up', 'down', 'east', 'west'] }); }
}
// beams on the corners: they carry the shadow line of the body
export function edges(b, kind, n, [x, z], y0, y1, W, w, t, m, only) {
  if (y1 - y0 < 0.5) return; for (const k of range(kind === 'o' ? 8 : 4)) { if (only && !only(k)) continue; const a = kind === 'o' ? 22.5 + k * 45 : 45 + k * 90, r = kind === 'o' ? W / Math.cos(Math.PI / 8) : face('q', 1, W)[0]; b.box(`${n}${k}`, [x - w / 2, y0, z + r - 3], [x + w / 2, y1, z + r + t], m, { origin: [x, y0, z], rotation: [0, a, 0], hide: ['north'] }); }
}
export const at = (b, n, [x, z], a, x0, x1, y0, y1, r0, r1, m, hide = []) => b.box(n, [x + x0, y0, z + r0], [x + x1, y1, z + r1], m, { origin: [x, y0, z], rotation: a ? [0, a, 0] : undefined, hide });
