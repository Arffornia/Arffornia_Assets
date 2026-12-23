// Sign of an installation: what it asks for, in a hooded case on a braced post.
import { M, bar, box, only, paint } from './c6_ground_kit.mjs';
import { pict } from './c6_fence.mjs';
export function signpost(b, k, [x, z], y0) {
  box(b, `sg_${k}f`, [x - 5, y0, z - 5], [x + 5, y0 + 3, z + 5], M.iron); box(b, `sg_${k}p`, [x - 2, y0 + 3, z - 2], [x + 2, y0 + 30, z + 2], M.cream); box(b, `sg_${k}c`, [x - 15, y0 + 28, z - 3], [x + 15, y0 + 54, z + 2], paint('iron', { mean: 14, k: 4, chip: 'steel', grime: false })); box(b, `lit_pict_${k}`, [x - 13, y0 + 30, z + 2], [x + 13, y0 + 52, z + 2.4], pict(k), only('south')); box(b, `sg_${k}h`, [x - 16.4, y0 + 53.6, z - 4], [x + 16.4, y0 + 56, z + 7], M.orange); for (const s of [-1, 1]) bar(b, `sg_${k}b${s}`, [x + s * 1.5, y0 + 16, z], [x + s * 11, y0 + 28, z], 2, 2, M.brass);
}
