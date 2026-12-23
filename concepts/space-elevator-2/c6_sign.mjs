// Sign of an installation: what it asks for, in a hooded case on a braced post.
import { M, box, only, paint } from './c6_ground_kit.mjs';
import { pict } from './c6_fence.mjs';
export function signpost(b, k, [x, z], y0) {
  box(b, `sg_${k}f`, [x - 5, y0, z - 5], [x + 5, y0 + 3, z + 5], M.iron); box(b, `sg_${k}p`, [x - 2, y0 + 3, z - 2], [x + 2, y0 + 30, z + 2], M.cream); box(b, `sg_${k}c`, [x - 15, y0 + 28, z - 3], [x + 15, y0 + 54, z + 2], paint('iron', { mean: 14, k: 4, chip: 'steel', grime: false })); box(b, `lit_pict_${k}`, [x - 13, y0 + 30, z + 2], [x + 13, y0 + 52, z + 2.4], pict(k), only('south')); box(b, `sg_${k}h`, [x - 16.4, y0 + 53.6, z - 4], [x + 16.4, y0 + 56, z + 7], M.orange); box(b, `sg_${k}b`, [x - 9, y0 + 24, z - 2.4], [x + 9, y0 + 28, z + 2.4], M.brass);
  box(b, `lit_yard_sg${k}`, [x - 7, y0 + 52.4, z + 2.6], [x + 7, y0 + 53.8, z + 6], M.warm, only('down', 'south', 'east', 'west'));
}
