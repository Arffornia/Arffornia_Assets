// Structure casing: rolled steel sheet under a riveted strap. What repeats on a wall stays within half a tone; full steps are
// kept for the frame, which a wall only shows on its outline.
import { Art } from '../kit.mjs';
const E1 = [4.5, 4.5, 4.5, 4.5, 4.5, 5, 5, 5, 5, 5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5];
function frame(a, k) {
  const top = k === 'single' || k === 'horizontal', side = k === 'single' || k === 'vertical';
  if (side) for (let y = 0; y < 16; y++) a.px(0, y, `gm:${E1[(y + 5) % 16] - 0.5}`, 0).px(1, y, 'gm:2', 0).px(14, y, `gm:${E1[(y + 9) % 16] - 0.5}`, 0).px(15, y, 'gm:1', 0);
  if (top) for (let x = 0; x < 16; x++) a.px(x, 0, `gm:${E1[x]}`, 0).px(x, 1, 'gm:2', 0).px(x, 14, `gm:${E1[(x + 7) % 16] - 0.5}`, 0).px(x, 15, 'gm:1', 0);
  if (k === 'inner' || (side && top)) for (const [X, Y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const n = k === 'inner' ? 2 : 3, x = X * (16 - n), y = Y * (16 - n);
    a.rect(x, y, n, n, 'gm:3.5', 0).rect(x, y, n, 1, 'gm:4.5').rect(x, y, 1, n, 'gm:4').rect(x, y + n - 1, n, 1, 'gm:2').rect(x + n - 1, y, 1, n, 'gm:2').px(x, y, 'gm:5.5');
    if (n > 2) a.px(x + 1, y + 1, 'gm:6').px(x + 1, y + 2, 'gm:1').px(x + 2, y + 2, 'gm:0.5'); // bolt and its shadow
  }
  return a;
}
const sheet = (a, x, y, n, k) => { for (let i = 0; i < n; i++) { const [r, b] = a.c[y * 16 + x + i].split(':'); a.px(x + i, y, `${r}:${+b + k}`); } };
export const casing = (k) => {
  const a = new Art('st:3', 2), row = [2.5, 3.5, 3.5, 3.5, 3, 1.5, 0, 0, 0, 0, 2, 3.5, 3.5, 3, 3, 2.5];
  for (let y = 0; y < 16; y++) a.rect(0, y, 16, 1, `st:${row[y]}`);
  // rolling marks along the sheet, half a tone, on both sides of the strap
  for (const [x, y, n, d] of [[1, 1, 8, 0.5], [6, 3, 8, -0.5], [2, 4, 7, 0.5], [7, 11, 8, 0.5], [1, 12, 7, -0.5], [5, 13, 9, 0.5]]) sheet(a, x, y, n, d);
  // butt seam at the edge of each sheet, so a wall shows one calm vertical line per block
  for (const y of [0, 1, 2, 3, 4, 11, 12, 13, 14, 15]) sheet(a, 15, y, 1, -0.5);
  // strap: a flat bar from frame to frame with flush rivets, closer together at the ends of a wall. No knob in the middle, nothing to pull
  for (let x = 0; x < 16; x++) a.px(x, 6, `gm:${[4.5, 4.5, 4.5, 5, 5, 5, 4.5, 4.5, 4.5, 4.5, 4, 4, 4, 4.5, 4.5, 4.5][x]}`, 1).px(x, 7, 'gm:3.5', 1).px(x, 8, `gm:${x > 9 ? 2.5 : 3}`, 1).px(x, 9, 'gm:1', 1);
  for (const x of k === 'single' ? [2, 6, 9, 13] : [3, 11]) a.px(x, 7, 'gm:5.5').px(x, 8, 'gm:1.5');
  // welded gussets in the corners of a wall: they carry the frame, and say structure instead of box
  if (k === 'single') for (const X of [0, 1]) for (const Y of [0, 1]) for (let j = 0; j < 3; j++) for (let i = 0; i < 3 - j; i++) a.px(X ? 13 - i : 2 + i, Y ? 13 - j : 2 + j, `gm:${Y ? 3.5 : 2.5}`, 1);
  return frame(a, k);
};
