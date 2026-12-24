// Outlines of real launchers drawn from their public dimensions, in metres, y up from the ground. Our own drawings: no picture is used.
// core and side are half outlines [height, radius]; at is the distance of the side boosters from the axis; bars are fins and flaps [x0, y0, x1, y1]
export const REAL = {
  starship: { name: 'Starship et Super Heavy', h: 123, d: 9, core: [[0, 4.5], [106, 4.5], [109, 4.35], [112, 3.9], [115, 3.2], [118, 2.3], [120.5, 1.3], [122.4, 0.5], [123, 0]], bars: [[4.5, 66, 8, 67], [4.5, 73, 8.4, 82], [4.5, 106, 6.9, 113]] },
  falcon: { name: 'Falcon Heavy', h: 70, d: 3.66, core: [[0, 1.83], [55.5, 1.83], [56.9, 2.6], [64.5, 2.6], [66.6, 2.25], [68.4, 1.55], [69.5, 0.8], [70, 0]], side: [[0, 1.83], [41, 1.83], [43, 1.55], [45, 1], [46.4, 0.45], [47, 0]], at: 4.1, bars: [] },
  saturn: { name: 'Saturn V', h: 110.6, d: 10.1, core: [[0, 6.2], [6, 5.05], [67, 5.05], [72.5, 3.3], [85.5, 3.3], [94, 1.95], [98.3, 1.95], [101.6, 0.5], [109.5, 0.35], [110.6, 0]], bars: [[5, 0, 9, 3.4]] },
  ariane: { name: 'Ariane 6', h: 60, d: 5.4, core: [[0, 2.7], [50, 2.7], [53, 2.45], [56, 1.8], [58.5, 0.95], [60, 0]], side: [[0, 1.7], [15.5, 1.7], [18, 1.25], [20.5, 0.6], [22, 0.1]], at: 4.5, bars: [] },
  soyouz: { name: 'Soyouz', h: 46.3, d: 2.95, core: [[0, 1.05], [17, 1.05], [20, 1.48], [27.8, 1.48], [28, 1.33], [34.5, 1.33], [35, 1.5], [40, 1.5], [42, 0.7], [44.5, 0.25], [46.3, 0]], side: [[0, 1.34], [3, 1.34], [19.6, 0.12]], at: 2.9, lean: 1.55, bars: [] },
  glenn: { name: 'New Glenn', h: 98, d: 7, core: [[0, 3.5], [87, 3.5], [91, 3.1], [94.5, 2.2], [97, 1.1], [98, 0]], bars: [[3.5, 2, 5.4, 9], [3.5, 52, 5.4, 55]] },
};
// svg path at `k` px a metre, foot at y = 0, up is negative
export function realPath(id, k) {
  const r = REAL[id], half = (list, x, lean = 0) => { const top = list.at(-1)[0], X = (y) => x - lean * (y / top) * Math.sign(x); return 'M' + [...list.map(([y, q]) => [X(y) + q, y]), ...[...list].reverse().map(([y, q]) => [X(y) - q, y])].map(([a, y]) => `${(a * k).toFixed(1)} ${(-y * k).toFixed(1)}`).join('L') + 'Z'; };
  return half(r.core, 0) + (r.side ? half(r.side, r.at, r.lean) + half(r.side, -r.at, r.lean) : '') + r.bars.map(([a, y0, c, y1]) => [1, -1].map((s) => `M${s * a * k} ${-y0 * k}L${s * c * k} ${-y0 * k}L${s * c * k} ${-(y0 + (y1 - y0) * 0.6) * k}L${s * a * k} ${-y1 * k}Z`).join('')).join('');
}
