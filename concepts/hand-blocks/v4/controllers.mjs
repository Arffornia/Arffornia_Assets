// Four controller fronts on the same housing: dark frame, brass bezel (brass is for the block to click), no lever.
//   a  dial      one big needle over the emblem of the machine
//   b  screen    dark glass, twice the texels, the machine drawn at work
//   c  showcase  a small model of the machine behind glass
//   d  tubes     three level tubes: matter, heat, product
import { Part } from '../v3/part.mjs';
import { bolt, bolts } from '../v3/material.mjs';
import { on, FLANK, chip2, ring, LID } from '../v3/blocks.mjs';
import { picto } from '../v2/takes.mjs';

const flat = (t) => (s) => s.rect(0, 0, s.w, s.h, t);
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

// ------------------------------------------------------------------------------------------------ a: one big dial
function dial(m, { working }) {
  const p = housing(6);
  p.box([1.4, 2, 4.4], [14.6, 14, 6], 'gm', 2.5, { skip: ['south', 'east', 'west', 'up', 'down'], paint: on({ north: (s) => bolts(s, [[0, 0], [12, 0], [0, 10], [12, 10]], 'br', 4) }) });
  ring(p, 8, 8, 6, 2.2, 4.4, 'br', 3.5, [4.7, 4.7, 4.2, 3.2], (s, d, k) => { if (d === 'north' && k > 4) s.rect(0, 0, s.w, 1, 'br:5.5'); });
  p.box([3, 3, 3.4], [13, 13, 4], 'iv', 4, { flat: true, skip: ['south', 'up', 'down', 'east', 'west'], paint: on({ north: (s) => {
    s.rect(0, 0, 10, 10, 'iv:4.5').rect(0, 0, 10, 1, 'iv:3');
    [[1, 5, 'st:2'], [1, 3, 'st:2'], [2, 2, 'st:2'], [4, 1, 'or:3'], [5, 1, 'or:3'], [7, 2, 'or:3'], [8, 3, 'rd:3'], [8, 5, 'rd:3']].forEach(([x, y, t]) => s.px(x, y, t));
    picto(s, 2, 4, m);
  } }) });
  const rot = { origin: [8, 5, 3], axis: 'z', angle: working ? 22.5 : -45 };
  p.box([7.6, 4.6, 2.8], [8.4, 11.6, 3.2], 'dk', 0, { rot, flat: true, paint: flat('dk:0') }).box([7, 4, 2.6], [9, 6, 3.3], 'br', 5);
  lamp(p, 2.7, 3.2, 4.4, working ? 'or' : 'rd', working); lamp(p, 13.3, 3.2, 4.4, 'br', false);
  return p;
}

// ------------------------------------------------------------------------------------------------ b: a screen
// drawn on 24 x 18 texels. on = the machine works; f = drawing 0 to 7
function screenArt(s, m, work, f) {
  const line = work ? 'iv:4' : 'iv:1', soft = work ? 'iv:2' : 'iv:0.5', hot = work ? 'or:4' : 'iv:1', R = (x, y, w, h, t) => s.rect(x, y, w, h, t);
  s.rect(0, 0, s.w, s.h, 'dk:1'); for (let y = 1; y < s.h; y += 2) s.rect(0, y, s.w, 1, 'dk:0.5');
  if (m === 'smelter') { // beehive furnace: courses of brick, the door, the chimney, an ingot on the right
    R(8, 1, 3, 3, line); R(9, 1, 1, 3, 'dk:1');
    [[7, 4, 7], [6, 5, 9], [5, 7, 11], [4, 9, 13], [4, 12, 13]].forEach(([x, y, w]) => { R(x, y, w, 1, soft); R(x, y, 1, 3, line); R(x + w - 1, y, 1, 3, line); });
    R(3, 15, 15, 1, line); R(8, 9, 5, 6, 'dk:0'); R(8, 8, 5, 1, line); R(7, 9, 1, 6, line); R(13, 9, 1, 6, line);
    if (work) { const h = [3, 4, 5, 4, 3, 4, 3, 2][f]; R(9, 15 - h, 3, h, 'or:3'); R(10, 14 - h + 1, 1, h, 'or:5'); R(8, 13, 1, 2, 'or:2'); R(12, 13 - (f % 2), 1, 2 + (f % 2), 'or:2'); s.px(9 + (f % 3), 1 - (f % 2), 'iv:3'); }
    R(19, 13, 4, 2, hot); R(20, 12, 2, 1, hot);
  } else { // press: portal, ram, table, a part under it
    R(4, 1, 16, 2, line); R(4, 3, 2, 12, line); R(18, 3, 2, 12, line); R(3, 15, 18, 1, line); R(8, 12, 8, 1, line); R(9, 13, 6, 2, soft);
    const y = work ? [0, 0, 2, 5, 5, 3, 1, 0][f] : 0; R(11, 3, 2, 1 + y, soft); R(9, 4 + y, 6, 2, line);
    R(10, 11, 4, 1, hot); if (work && (f === 3 || f === 4)) { s.px(8, 10, 'or:6').px(15, 10, 'or:6').px(7, 9, 'or:4').px(16, 9, 'or:4'); }
  }
  R(1, 17, 22, 1, 'dk:3'); if (work) R(1, 17, 3 + Math.round((f + 1) * 19 / 8), 1, 'or:4'); // progress
}
function screen(m, { working }) {
  const p = housing(8), rot = { origin: [8, 2, 3], axis: 'x', angle: 22.5 };
  p.box([1.45, 2, 2.6], [14.55, 14, 5.6], 'gm', 2.5, { rot, skip: ['south', 'down'], paint: on({ north: (s) => bolts(s, [[0, 0], [12, 0]], 'gm', 5) }) });
  bezel(p, 1.5, 4, 14.5, 13.8, 1.8, 2.8, 1.1, { rot });
  p.anim = working && { frames: 8, size: 64, meta: { frametime: 4 } };
  p.box([2.5, 5, 2.3], [13.5, 12.8, 2.6], 'dk', 0, { rot, flat: true, dense: 2, ...(working ? { light: 13, animated: ['north'] } : {}), skip: ['south', 'up', 'down', 'east', 'west'], paint: (s, d, f) => screenArt(s, m, working, f || 0) });
  for (const [x, r] of [[4, 'st'], [6.6, 'st'], [9.2, 'st']]) p.box([x - 0.9, 2.4, 2], [x + 0.9, 3.6, 2.7], r, 4.5, { rot, skip: ['south'] });
  p.box([11.4, 2.3, 2], [13.4, 3.7, 2.7], working ? 'or' : 'rd', working ? 5 : 2, { rot, skip: ['south'], ...(working ? { light: 13 } : {}) });
  return p;
}

// ------------------------------------------------------------------------------------------------ c: the machine in small, behind glass
function showcase(m, { working }) {
  const p = housing(12);
  bezel(p, 1.4, 2, 14.6, 14, 2.4, 3.4, 1.1);
  p.box([2.5, 3, 11.8], [13.5, 13, 12], 'iv', 3, { light: working ? 9 : 0, flat: true, skip: ['south', 'up', 'down', 'east', 'west'], paint: on({ north: (s) => { for (let y = 0; y < s.h; y++) s.rect(0, y, s.w, 1, `bl:${1.5 + y * 0.18}`); } }) }); // backcloth, lit when the machine works
  p.box([1.4, 2, 3.4], [14.6, 3.6, 12], 'gm', 3, { skip: ['south', 'down', 'east', 'west'], paint: on({ up: (s) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px(x, y, (x % 4 === 0 || y % 4 === 0) ? 'gm:2' : 'gm:4'); } }) });
  p.anim = working && { frames: 8, size: 64, meta: { frametime: 4 } };
  const courses = (s, d) => { if (d === 'up') return; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px(x, y, `or:${[2.5, 1.8, 3, 2.2][(x + (y % 2) * 2 + (y >> 1)) % 4]}`); };
  if (m === 'smelter') {
    p.box([3.6, 3.6, 5.4], [12.4, 4.6, 11.4], 'gm', 4);
    p.box([4.4, 4.6, 6], [11.6, 8, 11], 'or', 2.5, { paint: courses }).box([5.2, 8, 6.6], [10.8, 9.6, 10.6], 'or', 2.5, { paint: courses }).box([6.2, 9.6, 7.2], [9.8, 10.6, 10], 'or', 2.5, { paint: courses });
    p.box([8.6, 10.6, 8], [10, 12.8, 9.4], 'gm', 4).box([5.4, 10.4, 7.4], [7.4, 11.6, 9.4], 'bl', 4);
    p.box([6.2, 4.6, 5.4], [9.8, 5, 6], 'st', 4).box([6, 5, 5.6], [6.6, 8, 6], 'gm', 4).box([9.4, 5, 5.6], [10, 8, 6], 'gm', 4).box([5.8, 7.6, 5.5], [10.2, 8.2, 5.98], 'gm', 5);
    p.box([6.6, 5, 5.8], [9.4, 7.6, 5.95], 'dk', 0, { flat: true, ...(working ? { light: 15, animated: ['north'] } : {}), skip: ['south', 'up', 'down', 'east', 'west'], paint: (s, d, f) => { s.rect(0, 0, s.w, s.h, 'dk:0'); if (working) for (let x = 0; x < 3; x++) { const h = 1 + ((f + x * 3) % 4 > 1 ? 1 : 0) + (x === 1 ? 1 : 0); s.rect(x, s.h - h, 1, h, 'or:3').px(x, s.h - 1, 'or:5'); } } });
    p.box([11.6, 4.8, 7.4], [13.2, 5.8, 9.6], 'or', 4); // the way out
  } else {
    p.box([3.2, 3.6, 5], [12.8, 4.4, 11.2], 'gm', 4);
    for (const x of [3.4, 11.2]) p.box([x, 4.4, 6], [x + 1.4, 10, 8.6], 'or', 3, { paint: on({ north: (s) => bolt(s, 0, 1, 'or', 5.5) }) });
    p.box([3, 10, 5.6], [13, 11.6, 9], 'or', 4, { paint: on({ north: (s) => bolts(s, [[1, 0], [8, 0]], 'or', 6) }) }).box([5.6, 4.4, 5.6], [10.4, 5.4, 9], 'st', 4);
    p.box([6.6, 5.4, 6.2], [9.4, 6.2, 8.4], 'or', 5, working ? { light: 13, flat: true } : {});
    // the ram slides by whole texels: a drawing on a box, not a moving part
    const ram = (s, d, f) => { const y = working ? [0, 0, 1, 2, 2, 1, 0, 0][f || 0] : 0; s.rect(0, 0, s.w, s.h, '-'); s.rect(1, 0, 2, 1 + y, 'st:5').rect(0, y, 4, 2, 'st:5').rect(0, y + 1, 4, 1, 'st:2'); };
    p.box([6, 6.2, 6.6], [10, 10, 8.2], 'st', 4, { flat: true, animated: working ? ['north'] : [], skip: ['south', 'up', 'down', 'east', 'west'], paint: ram });
  }
  // two streaks of light on the pane
  p.box([2.5, 3.1, 2.7], [13.5, 12.9, 2.75], 'iv', 5, { flat: true, skip: ['south', 'up', 'down', 'east', 'west'], paint: (s) => { s.rect(0, 0, s.w, s.h, '-'); for (let i = 0; i < 3; i++) s.px(3 - i, i, 'iv:4'); s.px(1, 4, 'iv:3').px(0, 5, 'iv:3'); } });
  return p;
}

// ------------------------------------------------------------------------------------------------ d: three level tubes
function tubes(m, { working }) {
  const p = housing(7);
  p.box([1.4, 2, 5], [14.6, 14, 7], 'gm', 2.5, { skip: ['south', 'up', 'down', 'east', 'west'] });
  bezel(p, 1.4, 2, 7.6, 14, 3.6, 5, 0.8);
  p.box([2.2, 2.8, 4.2], [6.8, 13.2, 5], 'iv', 4, { skip: ['south', 'up', 'down', 'east', 'west'], paint: on({ north: (s) => { s.rect(0, 0, s.w, s.h, 'iv:4'); picto(s, -1, 2, m); } }) });
  p.anim = working && { frames: 8, size: 64, meta: { frametime: 5 } };
  [[8.4, 'st:5', 5, 3], [10.5, 'or:4', 7, 1], [12.6, 'bl:4', 3, 0]].forEach(([x, t, full, rest], n) => {
    p.box([x - 0.2, 12, 2.8], [x + 1.8, 13.6, 5], 'cu', 4).box([x - 0.2, 2.4, 2.8], [x + 1.8, 4, 5], 'cu', 3);
    p.box([x, 4, 3.2], [x + 1.6, 12, 4.8], 'dk', 1, { flat: true, dense: 1, light: working ? 10 : 0, animated: working ? ['north', 'east', 'west'] : [], skip: ['south', 'up', 'down'], paint: (s, d, f) => {
      const [r, k] = t.split(':'), h = working ? full + [0, 0, 1, 1, 0, 0, -1, 0][((f || 0) + n * 3) % 8] : rest; s.rect(0, 0, s.w, s.h, 'dk:2').rect(0, 0, 1, s.h, 'dk:5');
      s.rect(0, 8 - h, s.w, h, t); if (h) s.rect(0, 8 - h, s.w, 1, `${r}:${+k + 1.5}`); if (working && h > 2) s.px(1, 7 - ((f + n) % h), `${r}:${+k + 1}`);
    } });
  });
  return p;
}
export const CONTROLLERS = { a: dial, b: screen, c: showcase, d: tubes };
