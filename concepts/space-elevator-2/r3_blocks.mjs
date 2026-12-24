// Solids of the third shape round: everything is a stack of blocks, square or with eight sides, and a stack closes its own steps.
import { range } from './c6_kit.mjs';
import { wall } from './r2_form.mjs';
const hz = (h) => (Array.isArray(h) ? h : [-h, h]);
export const box = (b, n, [x, z], hx, z0, z1, y0, y1, m, hide = []) => { if (y1 - y0 > 0.5) b.box(n, [x - hx, y0, z + z0], [x + hx, y1, z + z1], m, { hide }); };
// rows are [y0, y1, half width, material, depth]; depth is a half depth or [back, front]. A row hides the top and bottom that its neighbours cover
export function stack(b, kind, n, c, rows) {
  rows.forEach(([y0, y1, w, m, d], i) => { const up = rows[i + 1], dn = rows[i - 1], covered = (q, y) => q && Math.abs(q[y] - (y ? y0 : y1)) < 0.6 && q[2] >= w - 0.01 && (kind !== 's' || (hz(q[4] ?? q[2])[1] >= hz(d ?? w)[1] - 0.01 && hz(q[4] ?? q[2])[0] <= hz(d ?? w)[0] + 0.01)), hide = [...(covered(up, 0) ? ['up'] : []), ...(covered(dn, 1) ? ['down'] : [])];
    if (kind === 's') { const [z0, z1] = hz(d ?? w); box(b, `${n}${i}`, c, w, z0, z1, y0, y1, m, hide); } else wall(b, kind, `${n}${i}_`, c, y0, y1, w, m, hide.length === 2 ? 'none' : hide[0] === 'up' ? 'down' : hide[0] === 'down' ? 'up' : 'both'); });
}
// four posts at the corners of a square body, `out` px proud of it
export function posts(b, n, [x, z], hx, d, y0, y1, t, out, m, hide = ['up', 'down']) { const [z0, z1] = hz(d ?? hx); if (y1 - y0 < 1) return; for (const s of [-1, 1]) for (const f of [0, 1]) { const X = x + s * (hx + out), Z = z + (f ? z1 + out : z0 - out); b.box(`${n}${s}${f}`, [Math.min(X, X - s * t), y0, f ? Z - t : Z], [Math.max(X, X - s * t), y1, f ? Z : Z + t], m, { hide }); } }
// n equal courses between two heights
export const courses = (y0, y1, n) => range(n).map((i) => [y0 + ((y1 - y0) * i) / n, y0 + ((y1 - y0) * (i + 1)) / n]);
export const mast = (b, n, [x, z], y, h, m, lamp) => { b.box(`${n}mast`, [x - 2, y, z - 2], [x + 2, y + h, z + 2], m, { hide: ['down', 'up'] }); b.box(`lit_red_${n}`, [x - 4, y + h, z - 4], [x + 4, y + h + 8, z + 4], lamp); };
