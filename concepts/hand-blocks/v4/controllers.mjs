// The controller: a small model of its machine behind glass, in a brass window (owner's pick, 2026-12-24).
// Everything that moves is a texture on real boxes: no renderer, nothing for the game to tick.
import { Part, prune } from '../v3/part.mjs';
import { bolt, bolts } from '../v3/material.mjs';
import { on, FLANK, chip2, LID } from '../v3/blocks.mjs';

// housing: open box 14 wide and 11 high in front, closed at z = back
function housing(back) {
  const p = new Part(), f = 3, post = on({ east: FLANK, west: FLANK, north: (s) => { bolt(s, 0, 2, 'gm', 5.5); bolt(s, 0, 9, 'gm', 5.5); } });
  p.box([0, 14, f], [16, 16, 16], 'gm', 4, { paint: on({ up: LID, north: (s) => { bolts(s, [[1, 0], [14, 0]], 'gm', 5.5); chip2(s, 9, 0); } }) });
  p.box([0, 0, f - 1.4], [16, 2, 16], 'gm', 3, { paint: on({ up: (s) => s.shr(4, 0, 6, 1, 1), north: (s) => { for (const x of [5, 7, 9]) s.px(x, 1, 'dk:0'); } }) });
  for (const x of [0, 14.6]) p.box([x, 2, f], [x + 1.4, 14, 16], 'gm', 3, { skip: ['up', 'down'], paint: post });
  p.box([1.4, 2, back], [14.6, 14, 16], 'gm', 2, { skip: ['up', 'down', 'east', 'west'] });
  return p;
}
const brass = on({ north: (s) => { if (s.w > s.h) s.px(1, 0, 'br:2').px(s.w - 2, 0, 'br:2'); else s.px(0, 1, 'br:2').px(0, s.h - 2, 'br:2'); }, up: (s) => s.rect(3, 0, 5, 1, 'br:6') });
// brass bezel round [x0, y0]..[x1, y1], t thick
function bezel(p, x0, y0, x1, y1, z0, z1, t = 1, more = {}) {
  p.box([x0, y1 - t, z0], [x1, y1, z1], 'br', 4, { paint: brass, ...more }).box([x0, y0, z0], [x1, y0 + t, z1], 'br', 3, { paint: brass, ...more });
  p.box([x0, y0 + t, z0], [x0 + t, y1 - t, z1], 'br', 3.5, { paint: brass, skip: ['up', 'down'], ...more }).box([x1 - t, y0 + t, z0], [x1, y1 - t, z1], 'br', 3, { paint: brass, skip: ['up', 'down'], ...more });
}
const lamp = (p, x, y, z, r, lit) => p.box([x - 0.7, y - 0.7, z - 0.7], [x + 0.7, y + 0.7, z], r, lit ? 5 : 2, { skip: ['south'], ...(lit ? { light: 15, flat: true } : {}) });

// A solid that slides up and down inside one block, in half-pixel slices. Each slice shows itself only while the solid is there, so it
// has a front, sides, a top and an underside at every height. spans[f] = [bottom, top] or null; skin(s, d, row, rows, f) paints a slice
export function slider(p, [x0, z0, x1, z1], y0, y1, spans, r, k, skin, more = {}) {
  const S = 0.5, near = (a, b) => Math.abs(a - b) < 1e-6;
  for (let lo = y0; lo < y1 - 1e-6; lo += S) {
    const hi = lo + S, there = (f) => spans[f] && lo > spans[f][0] - 1e-6 && hi < spans[f][1] + 1e-6;
    const shows = (d, f) => there(f) && (d === 'up' ? near(hi, spans[f][1]) : d === 'down' ? near(lo, spans[f][0]) : true);
    const seen = ['north', 'east', 'west', 'up', 'down'].filter((d) => spans.some((_, f) => shows(d, f)));
    if (seen.length) p.box([x0, lo, z0], [x1, hi, z1], r, k, { flat: true, ghost: true, animated: spans.length > 1 ? seen : [], skip: ['north', 'south', 'east', 'west', 'up', 'down'].filter((d) => !seen.includes(d)), ...more, paint: (s, d, f = 0) => {
      if (!shows(d, f)) { s.rect(0, 0, s.w, s.h, '-'); return; }
      const rows = Math.round((spans[f][1] - spans[f][0]) / S), row = Math.round((spans[f][1] - hi) / S);
      s.rect(0, 0, s.w, s.h, `${r}:${d === 'up' ? k + 1 : d === 'down' ? k - 2 : row === 0 ? k + 1 : row === rows - 1 ? k - 1 : k}`); skin?.(s, d, row, rows, f);
    } });
  }
}
// streaks of light on a pane, in half pixels: the rest of it is clear
export const pane = (p, from, to, streaks) => p.box(from, to, 'bl', 5, { flat: true, ghost: true, dense: 2, skip: ['south', 'up', 'down', 'east', 'west'], paint: (s) => { s.rect(0, 0, s.w, s.h, '-'); for (const [x, y, n] of streaks) for (let i = 0; i < n; i++) s.rect(x - i, y + i, 2, 1, 'bl:6'); } });

const wall = (s) => { // riveted plates of the back wall, darker towards the roof
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px(x, y, `st:${0.8 + y * 0.13 - (x % 4 === 3 ? 0.8 : 0)}`);
  for (let x = 1; x < s.w; x += 4) s.px(x, 1, 'st:2').px(x, s.h - 2, 'st:3');
};
const courses = (s, d) => { // small bricks: a light row, a dark joint every other texel
  if (d === 'up') { s.rect(0, 0, s.w, s.h, 'brick:3.4'); return; }
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px(x, y, `brick:${(x + (y % 2) * 2) % 4 === 3 ? 1.4 : [3.3, 2.7][y % 2] + ((x >> 2) + y) % 3 * 0.25}`);
};

function kiln(p, working) {
  const slab = (s) => { for (let x = 3; x < s.w; x += 4) s.rect(x, 0, 1, s.h, 'gm:2'); };
  p.box([2.6, 3.6, 4.2], [13.4, 4.2, 11.8], 'gm', 4, { paint: on({ up: slab }) });
  // the drum of the real kiln: three courses that step in, each one a cross so that its corners are cut
  for (const [x0, x1, z0, z1, y0, y1] of [[5.6, 13, 5.8, 11.4, 4.2, 7], [6.2, 12.4, 6.4, 10.9, 7.4, 8.9], [6.9, 11.7, 7, 10.4, 9.3, 10]]) p.box([x0, y0, z0 + 1.1], [x1, y1 - 0.02, z1 - 1.1], 'brick', 2.5, { paint: courses }).box([x0 + 1.1, y0, z0], [x1 - 1.1, y1, z1], 'brick', 2.5, { paint: courses });
  for (const [x0, x1, z0, z1, y0, y1] of [[5.4, 13.2, 5.6, 11.6, 6.95, 7.4], [6, 12.6, 6.2, 11.1, 8.85, 9.3]]) p.box([x0, y0, z0 + 1], [x1, y1 - 0.02, z1 - 1], 'gm', 4.5).box([x0 + 1, y0 - 0.02, z0], [x1 - 1, y1, z1], 'gm', 4.5);
  p.box([6.5, 10, 6.6], [12.1, 11.2, 10.8], 'bl', 4, { paint: on({ up: (s) => s.rect(1, 1, s.w - 2, s.h - 2, 'dk:1'), north: (s) => s.px(0, 0, 'st:5.5').px(s.w - 1, 0, 'st:5') }) });
  p.box([3.3, 4.2, 8.8], [5.1, 10.4, 10.6], 'brick', 2.5, { paint: courses }).box([2.9, 10.4, 8.4], [5.5, 11.2, 11], 'gm', 5).box([3.1, 6.9, 8.6], [5.3, 7.4, 10.8], 'gm', 4.5); // chimney
  // the firebox: a frame that stands out, a hearth behind it
  for (const x of [6.8, 10.8]) p.box([x, 4.2, 4.3], [x + 1, 7.05, 7], 'gm', 4, { skip: ['down'] });
  p.box([6.5, 7.05, 4.1], [12.1, 7.85, 6.4], 'gm', 5, { paint: on({ north: (s) => s.px(0, 0, 'gm:6').px(s.w - 1, 0, 'gm:6') }) }).box([7.8, 4.2, 4.5], [10.8, 4.7, 5.79], 'st', 4.5);
  p.box([7.8, 4.2, 5.72], [10.8, 7.05, 5.78], 'gm', 0, { flat: true, skip: ['south', 'up', 'down', 'east', 'west'], paint: (s) => s.rect(0, 0, s.w, s.h, working ? 'rd:1' : 'dk:0') });
  if (working) [[7.9, 5.1, 0.9, 1.5, 0], [9.8, 5.15, 0.9, 1.3, 5], [8.8, 4.9, 1, 1.1, 3], [8.9, 5.3, 1, 1.8, 6]].forEach(([x, z, w, h, first]) => slider(p, [x, z, x + w, z + 0.38], 4.7, 7.2, Array.from({ length: 16 }, (_, f) => { const lick = [0, 0.5, 0.5, 1, 0.5, 0, 0, 0.5][((f >> 1) + first) % 8]; return [4.7, 4.7 + Math.min(2.5, Math.round((h - 0.3 + lick) * 2) / 2)]; }), 'or', 4, (s, d, row, rows) => s.rect(0, 0, s.w, s.h, ['rd:3', 'or:3.5', 'or:4.5', 'or:5.5', 'or:6'][Math.min(4, Math.round(row / Math.max(1, rows - 1) * 4))]), { light: 15 }));
  // the tap and its mould
  p.box([3.6, 6.4, 5.4], [5.8, 7, 8], working ? 'or' : 'gm', 4).box([3, 4.2, 4.6], [5.8, 5.2, 7.2], 'st', 4);
  p.box([3.5, 5.15, 5.1], [5.3, 5.4, 6.7], working ? 'or' : 'dk', working ? 5 : 1, { flat: true, skip: ['south', 'down'], ...(working ? { light: 14, animated: ['up', 'north'], paint: (s, d, f) => s.rect(0, 0, s.w, s.h, `or:${[4, 4, 4.5, 4.5, 5, 5, 5.5, 5.5, 5.5, 5, 5, 4.5, 4.5, 4, 4, 4][f]}`) } : { paint: (s) => s.rect(0, 0, s.w, s.h, 'dk:1') }) });
}

// height of the ram above its lowest point, in half pixels: it waits, drops, holds, climbs back
const STROKE = [4, 4, 4, 4, 2, 0, 0, 0, 0, 0, 1, 1, 2, 3, 3, 4], HIT = 5, FED = 1;
// everything stands low: the player looks down into the window, its lintel hides the top third
function press(p, working) {
  const F = working ? STROKE.map((_, f) => f) : [0], low = 5.2, up = (f) => low + STROKE[f] / 2;
  p.box([2.6, 3.6, 4.2], [13.4, 4, 11.6], 'gm', 4, { paint: on({ up: (s) => bolts(s, [[1, 1], [9, 1]], 'gm', 6) }) });
  p.box([5, 4, 4.7], [11, 4.7, 10.4], 'st', 5, { paint: on({ north: (s) => bolts(s, [[1, 0], [4, 0]], 'st', 2) }) }); // the anvil
  // four guide columns, two in front and two behind, with their collars
  for (const x of [3.3, 11.3]) for (const z of [5.2, 9.2]) {
    p.box([x, 4, z], [x + 1.4, 11, z + 1.4], 'st', 4, { skip: ['up', 'down'], paint: (s) => { s.rect(0, 0, s.w, s.h, 'st:4.5'); for (let y = 1; y < s.h; y += 3) s.rect(0, y, s.w, 1, 'st:5.5'); } });
    p.box([x - 0.4, 4, z - 0.4], [x + 1.8, 4.72, z + 1.8], 'gm', 5);
  }
  // the crown, with the cylinder that pushes the ram standing out of it in front
  p.box([2.7, 11, 5], [13.3, 12.9, 11.2], 'gm', 4, { paint: on({ north: (s) => bolts(s, [[1, 0], [9, 0]], 'gm', 6), down: (s) => s.rect(0, 0, s.w, s.h, 'gm:2') }) });
  p.box([5.9, 10.7, 5.4], [10.1, 11, 9.6], 'br', 4, { paint: on({ down: (s) => s.rect(0, 0, s.w, s.h, 'br:2') }) });
  // the ram: a polished rod and a heavy head of dark steel with a copper band, which rides on the columns. Orange is kept for the hot part
  const span = (a, b) => F.map((f) => [up(f) + a, up(f) + b]);
  slider(p, [6.9, 5.9, 9.1, 8.1], low + 2.5, 10.7, span(2.5, 0).map(([lo]) => [lo, 10.7]), 'st', 5.5, (s, d) => { if (d === 'north') s.px(0, 0, 'st:6').px(1, 0, 'st:4'); });
  slider(p, [4.9, 4.6, 11.1, 9.6], low + 0.5, low + 4.5, span(0.5, 2.5), 'st', 2.5, (s, d, row) => {
    if (d === 'up') { s.rect(0, 0, s.w, s.h, 'st:3').rect(0, 0, s.w, 1, 'st:3.5'); return; } if (d === 'down') return;
    s.rect(0, 0, s.w, s.h, ['st:4', 'cu:4.5', 'cu:3', 'st:2'][row]); if (row === 1 && d === 'north') s.px(1, 0, 'cu:6').px(s.w - 2, 0, 'cu:6');
  });
  for (const x of [2.9, 10.9]) slider(p, [x, 4.8, x + 2.2, 7], low + 1, low + 4.5, span(1, 2.5), 'st', 4); // bushes round the front columns
  slider(p, [5.7, 5.2, 10.3, 9], low, low + 2.5, span(0, 0.5), 'st', 5.5); // the bright die under the head
  if (!working) return;
  // a hot blank on the anvil: tall until the die lands, a wide plate after
  slider(p, [6.8, 6, 9.2, 8.4], 4.7, 6.7, F.map((f) => (f >= FED && f < HIT ? [4.7, 6.2] : null)), 'or', 5, (s, d, row) => { if (d !== 'up') s.rect(0, 0, s.w, s.h, `or:${row ? 4.5 : 5.5}`); }, { light: 15 });
  slider(p, [5.9, 5.1, 10.1, 9.1], 4.7, 5.2, F.map((f) => (f >= HIT || f < FED ? [4.7, 5.2] : null)), 'or', 4, (s, d, row, rows, f) => s.rect(0, 0, s.w, s.h, f >= HIT && f < 11 ? `or:${d === 'up' ? 5.5 : 5}` : f >= HIT ? 'or:4' : 'or:3'), { light: 14 });
  for (const [x, y, z, late] of [[4.6, 5.2, 4.6, 0], [10.8, 5.7, 4.6, 0], [4.2, 6.2, 4.4, 1], [11.4, 6.7, 4.4, 1]]) slider(p, [x, z, x + 0.6, z + 0.6], y, y + 0.5, F.map((f) => (f === HIT + late ? [y, y + 0.5] : null)), 'or', 5, (s) => s.rect(0, 0, s.w, s.h, 'or:6'), { light: 15 }); // sparks
}

export function controller(m, { working } = {}) {
  const p = housing(12);
  bezel(p, 1.4, 2, 14.6, 14, 2.4, 3.4, 1.1);
  for (const x of [1.2, 12.8]) for (const y of [1.8, 12.2]) p.box([x, y, 2], [x + 2, y + 2, 3.4], 'br', 4, { skip: ['south'], paint: on({ north: (s) => bolt(s, x > 8 ? 1 : 0, 0, 'br', 6) }) }); // cast corners
  if (working) p.anim = { frames: 16, size: 128, meta: { frametime: 2 } };
  const first = p.boxes.length;
  p.box([1.4, 2, 11.8], [14.6, 14, 12], 'st', 2, { flat: true, skip: ['south', 'up', 'down', 'east', 'west'], paint: on({ north: wall }) });
  p.box([1.4, 2, 3.4], [14.6, 3.6, 12], 'gm', 3, { skip: ['south', 'down', 'east', 'west'], paint: on({ up: (s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px(x, y, (x % 4 === 0 || y % 4 === 0) ? 'gm:2' : 'gm:3.5'); } }) });
  (m === 'smelter' ? kiln : press)(p, working);
  if (working) for (const b of p.boxes.slice(first)) if (!b.light) Object.assign(b, { light: 12, shaded: true }); // the window is lit from inside while the machine works
  lamp(p, 8, 2.55, 2.4, working ? 'or' : 'rd', working);
  pane(p, [2.5, 3.1, 3], [13.5, 12.9, 3.05], [[5, 1, 4]]);
  return prune(p);
}
