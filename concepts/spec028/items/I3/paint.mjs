// I3 "Workshop tags": larger mechanical parts, high contrast, dark outline (shade 0 of each part's ramp) on every
// icon, and a small signal-orange paint dab as the family signature. Metals are stamped bars seen end-on.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Icon, ITEM_RAMPS, disc, ring, box, union, minus, sheet } from '../../../../tools/pix/items/icon.mjs';

Object.assign(ITEM_RAMPS, {
  tar: ['#0f0806', '#24140c', '#3b2112', '#5e3515', '#c98a2e'],
  gunmetal: ['#17190e', '#3a3d1d', '#676432', '#988f4c', '#d0c386'],
  galena: ['#15181f', '#333a47', '#58616f', '#8b94a2', '#ccd4df'],
});

const hash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

function fill(ic, fn) {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = fn(x, y); if (v) ic.set(x, y, v[0], v[1]); }
  return ic;
}

// silhouette outline: every filled cell with an empty 4-neighbour takes shade 0 of its own ramp
function outline(ic) {
  const on = (x, y) => ic.get(x, y) !== null;
  const edge = [];
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (on(x, y) && (!on(x - 1, y) || !on(x + 1, y) || !on(x, y - 1) || !on(x, y + 1))) edge.push([x, y]);
  for (const [x, y] of edge) ic.set(x, y, ic.get(x, y)[0], 0);
  return ic;
}

// the family signature: a 2x2 signal-orange dab, lit top left
const tag = (ic, x, y) => ic.paint(x, y, ['ab', 'bc'], { a: ['brick', 4], b: ['brick', 3], c: ['brick', 2] });

// Bar of square section s, end face at (x0, y0) facing the viewer, running L cells up and right.
function bar(ic, { x0, y0, s, L, top, side, end, skip = () => false }) {
  fill(ic, (x, y) => {
    if (skip(x, y)) return null;
    const u = x - x0, v = y - y0;
    if (u >= 0 && u < s && v >= 0 && v < s) {
      if (v === 0 || u === s - 1) return [end(0, 0)[0], 0];
      return end(u, v);
    }
    let hit = false;
    for (let t = 1; t <= L; t++) if (u - t >= 0 && u - t < s && v + t >= 0 && v + t < s) hit = true;
    if (!hit) return null;
    const d = u + v - (s - 1);
    return d < 0 ? top(x, y, d) : side(x, y, d);
  });
  return outline(ic);
}

function blisterSteel() {
  const ic = new Icon();
  const bumps = new Set(['3,6', '6,3', '9,0', '11,1']);
  const pit = (x, y) => hash(x, y, 4) < 0.3;
  bar(ic, {
    x0: 1, y0: 8, s: 7, L: 6,
    top: (x, y, d) => d === -1 ? ['iron', 3] : pit(x, y) ? ['steel', 1] : hash(x, y, 9) < 0.3 ? ['iron', 3] : ['iron', 2],
    side: (x, y, d) => d === 0 ? ['iron', 2] : pit(x, y) ? ['steel', 0] : ['steel', d > 3 ? 2 : 3],
    end: (u, v) => {
      const core = u >= 2 && u <= 4 && v >= 2 && v <= 4;
      if (core) return u === 2 && v === 2 ? ['iron', 4] : ['iron', 3];
      return hash(u, v, 2) < 0.4 ? ['steel', 1] : ['steel', 3];
    },
  });
  for (const k of bumps) { const [x, y] = k.split(',').map(Number); ic.set(x, y, 'steel', 0); ic.set(x + 1, y, 'steel', 0); ic.set(x, y + 1, 'iron', 4); ic.set(x + 1, y + 1, 'iron', 3); }
  tag(ic, 9, 7);
  return ic;
}

function crucibleSteel() {
  const ic = new Icon();
  bar(ic, {
    x0: 1, y0: 8, s: 7, L: 6,
    skip: (x, y) => (x === 13 && y === 2) || (x === 1 && y === 8),
    top: (x, y, d) => d === -1 ? ['osmium', 4] : d === -2 ? ['iron', 4] : ['iron', 3],
    side: (x, y, d) => d === 0 ? ['iron', 3] : ['iron', d > 3 ? 1 : 2],
    end: (u, v) => (u === 1 && v === 1) || (u === 2 && v === 1) || (u === 1 && v === 2) ? ['osmium', 4] : (u === 5 || v === 5 ? ['iron', 3] : ['osmium', 3]),
  });
  ic.set(1, 8, null); ic.set(13, 2, null);
  outline(ic);
  ic.set(7, 4, 'osmium', 4); ic.set(8, 3, 'osmium', 4);
  tag(ic, 9, 7);
  return ic;
}

function gunmetal() {
  const ic = new Icon();
  bar(ic, {
    x0: 2, y0: 7, s: 8, L: 4,
    top: (x, y, d) => d === -1 ? ['gunmetal', 4] : ['gunmetal', 3],
    side: (x, y, d) => d === 0 ? ['gunmetal', 3] : ['gunmetal', d > 2 ? 1 : 2],
    end: (u, v) => (u + v <= 3 ? ['gunmetal', 4] : u >= 5 || v >= 6 ? ['gunmetal', 2] : ['gunmetal', 3]),
  });
  // cast-in maker's stamp on the end face
  ic.paint(4, 10, ['xx', 'x.'], { x: ['gunmetal', 1] });
  tag(ic, 11, 7);
  return ic;
}

function tarBucket() {
  const ic = new Icon();
  ic.paint(0, 2, [
    '................',
    '...oooooooooo...',
    '..o4tttttttT2o..',
    '..o3hAttttTT1o..',
    '..o44d443322oo..',
    '..o43d333222o...',
    '...o4d33322o....',
    '...o4h33322o....',
    '...o4A3ab21o....',
    '...o43bc221o....',
    '...o4333221o....',
    '....o33222o.....',
    '....oooooo......',
  ], {
    o: ['iron', 0], 1: ['iron', 1], 2: ['iron', 2], 3: ['iron', 3], 4: ['iron', 4],
    t: ['tar', 1], T: ['tar', 0], h: ['tar', 3], A: ['tar', 4], d: ['tar', 1],
    a: ['paint', 3], b: ['paint', 2], c: ['paint', 1],
  });
  ic.set(12, 6, 'iron', 0); ic.set(12, 7, 'iron', 0);
  return ic;
}

function tarredPlank() {
  const ic = new Icon();
  // flat board: wide top face with lengthwise grain, thin front edge, end grain on the right
  const shift = (y) => Math.floor((10 - y) / 2);
  fill(ic, (x, y) => {
    if (y >= 4 && y <= 9) {
      const l = 1 + shift(y), r = 11 + shift(y);
      if (x >= l && x <= r) {
        const gloss = x - l >= 4 && x - l <= 6;
        if (gloss) return ['tar', x - l === 5 ? 4 : 3];
        const grain = (y === 6 && (x + 1) % 5 !== 0) || (y === 8 && (x + 3) % 4 !== 0);
        return ['tar', grain ? 1 : 2];
      }
      return null;
    }
    if (y >= 10 && y <= 12 && x >= 1 && x <= 11) return ['tar', y === 10 ? 2 : 1];
    return null;
  });
  // end grain of the board, three cells thick
  fill(ic, (x, y) => { const j = x - 11; return j >= 1 && j <= 3 && y > 10 - 2 * j && y <= 13 - 2 * j ? ['tar', 1] : null; });
  outline(ic);
  for (let x = 2; x <= 10; x++) ic.set(x, 10, 'tar', 3);
  ic.set(6, 11, 'tar', 4);
  ic.set(13, 8, 'tar', 3); ic.set(12, 9, 'tar', 3);
  tag(ic, 4, 7);
  return ic;
}

function bushedHub() {
  const ic = new Icon();
  // andesite shaft running back to the lower left, through a copper sleeve seen end-on
  fill(ic, (x, y) => {
    const u = x + 0.5, v = y + 0.5;
    const across = (u + v - 16) / Math.SQRT2, along = (v - u + 4) / Math.SQRT2;
    if (Math.abs(across) <= 2.8 && along >= 0 && along <= 8.2) return ['andesite', across < -0.8 ? 4 : across < 0.8 ? 3 : 1];
    return null;
  });
  fill(ic, (x, y) => disc(10, 6.5, 5.8)(x + 0.5, y + 0.5) ? ['copper', 2] : null);
  outline(ic);
  fill(ic, (x, y) => {
    const d = Math.hypot(x + 0.5 - 10, y + 0.5 - 6.5);
    if (d > 4.8) return null;
    if (d > 3.4) { const a = Math.atan2(y + 0.5 - 6.5, x + 0.5 - 10); return ['copper', a < -1.2 && a > -3 ? 4 : a > 0.4 && a < 2.6 ? 1 : 3]; }
    if (d > 2.6) return ['tar', 0];
    return null;
  });
  ic.paint(8, 4, ['oooo', 'oabo', 'obco', 'oooo'].map((r) => r), { o: ['andesite', 0], a: ['andesite', 4], b: ['andesite', 3], c: ['andesite', 2] });
  ic.set(9, 5, 'andesite', 4); ic.set(10, 5, 'andesite', 3); ic.set(9, 6, 'andesite', 3); ic.set(10, 6, 'andesite', 1);
  ic.set(7, 4, 'tar', 4);
  tag(ic, 11, 2);
  return ic;
}

const cog = (cx, cy, body, outer, teeth, half, phase = 0) => (x, y) => {
  const d = Math.hypot(x - cx, y - cy);
  if (d <= body) return true;
  if (d > outer) return false;
  for (let t = 0; t < teeth; t++) {
    const a = phase + (t * 2 * Math.PI) / teeth;
    if (Math.abs(-(x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)) <= half && (x - cx) * Math.cos(a) + (y - cy) * Math.sin(a) > 0) return true;
  }
  return false;
};

function steelGear() {
  const ic = new Icon();
  ic.solid(cog(8, 8, 5.4, 7.9, 8, 1.9, Math.PI / 8), 'iron', { base: 3, rim: 1 });
  ic.solid(disc(8, 8, 4.6), 'andesite', { body: Icon.sphere(8, 8, 4.6, 1, 3) });
  ic.paint(6, 6, ['oooo', 'oabo', 'obco', 'oooo'], { o: ['andesite', 0], a: ['steel', 3], b: ['steel', 2], c: ['steel', 1] });
  for (const [x, y] of [[4, 4], [11, 4], [4, 11], [11, 11]]) ic.set(x, y, 'iron', 4);
  ic.set(3, 6, 'iron', 4); ic.set(6, 3, 'iron', 4);
  tag(ic, 9, 10);
  return ic;
}

function waxedWire() {
  const ic = new Icon();
  fill(ic, (x, y) => {
    const u = x + 0.5 - 8, v = (y + 0.5 - 7.5) * 1.15;
    const d = Math.hypot(u, v);
    if (d > 7 || d < 2.6) return null;
    const a = Math.atan2(v, u);
    const ph = ((a + Math.PI) / (Math.PI / 4) + d * 0.3) % 1;
    const thread = ph < 0.28 && d > 3.2 && d < 6.6;
    if (thread) return ['bone', a < 0 ? 3 : 2];
    const lit = -u - v;
    return ['copper', lit > 3 ? 4 : lit > -2 ? 3 : lit > -5 ? 2 : 1];
  });
  outline(ic);
  ic.paint(12, 11, ['.o', 'oco', '.oco', '..oo'], { c: ['copper', 4], o: ['copper', 0] });
  tag(ic, 4, 8);
  return ic;
}

function thermopile() {
  const ic = new Icon();
  // fins: copper and iron alternating, standing on a gunmetal case
  fill(ic, (x, y) => {
    if (x >= 3 && x <= 12 && y >= 2 && y <= 8) {
      const cu = (x - 3) % 2 === 0;
      if (y === 2 && (x === 3 || x === 12)) return null;
      return cu ? ['copper', y < 4 ? 4 : 3] : ['iron', y < 4 ? 4 : 3];
    }
    if (x >= 1 && x <= 14 && y >= 8 && y <= 14) return ['gunmetal', y === 9 ? 4 : y > 12 ? 2 : 3];
    return null;
  });
  outline(ic);
  for (let x = 4; x <= 11; x++) for (let y = 3; y <= 7; y++) if (y === 7) ic.set(x, y, (x - 3) % 2 ? 'iron' : 'copper', 0);
  for (let x = 2; x <= 13; x++) ic.set(x, 8, 'gunmetal', 0);
  // hot end left, cold end right
  ic.paint(2, 10, ['hh', 'Hh', 'Hh', 'hh'], { h: ['hot', 3], H: ['hot', 4] });
  ic.paint(12, 10, ['CC', 'CC', 'CC'], { C: ['osmium', 3] });
  ic.set(3, 2, 'copper', 0); ic.set(12, 2, 'iron', 0);
  tag(ic, 7, 11);
  return ic;
}

function crusherJaw() {
  const ic = new Icon();
  // crucible-steel jaw plate with teeth down its right edge, on a gunmetal pivot boss at the top left
  fill(ic, (x, y) => {
    const inPlate = x >= 4 && x <= 10 && y >= 3 && y <= 15;
    const tooth = x >= 11 && x <= 13 && y >= 4 && y <= 14 && ((y - 4) % 3) >= (x - 11);
    if (inPlate) return ['iron', x === 5 ? 4 : x <= 7 ? 3 : 2];
    if (tooth) return ['iron', (y - 4) % 3 === 0 ? 4 : 3];
    return null;
  });
  fill(ic, (x, y) => disc(4.5, 4.5, 4)(x + 0.5, y + 0.5) ? ['gunmetal', Icon.sphere(4.5, 4.5, 4, 1, 4)(x, y)] : null);
  outline(ic);
  for (let y = 9; y <= 14; y++) ic.set(10, y, 'iron', 1);
  for (let y = 10; y <= 14; y += 3) ic.set(10, y, 'iron', 3);
  // seam between boss and plate
  fill(ic, (x, y) => { const d = Math.hypot(x + 0.5 - 4.5, y + 0.5 - 4.5); return d > 3.3 && d <= 4 && x + y >= 8 && ic.get(x, y) ? ['gunmetal', 0] : null; });
  ic.paint(3, 3, ['oo.', 'oxo', '.oo'], { o: ['steel', 0], x: ['steel', 2] });
  ic.set(3, 3, 'steel', 1); ic.set(4, 5, 'steel', 0);
  ic.set(2, 3, 'gunmetal', 4);
  tag(ic, 6, 11);
  return ic;
}

// oblique cube: front face square at (x, y) of size s, top and right faces of depth k
function cube(ic, x, y, s, k, ramp) {
  fill(ic, (cx, cy) => {
    const u = cx - x, v = cy - y;
    if (u >= 0 && u < s && v >= 0 && v < s) return [ramp, 2];
    for (let t = 1; t <= k; t++) if (u - t >= 0 && u - t < s && v + t >= 0 && v + t < s) return [ramp, u + v - (s - 1) < 0 ? 4 : 1];
    return null;
  });
  // edges
  for (let i = 0; i < s; i++) { ic.set(x + i, y + s - 1, ramp, 0); ic.set(x, y + i, ramp, 0); ic.set(x + i, y, ramp, 3); ic.set(x + s - 1, y + i, ramp, 1); }
  for (let t = 0; t <= k; t++) { ic.set(x + t, y - t, ramp, 0); ic.set(x + s - 1 + t, y - t, ramp, t === 0 ? 3 : 4); ic.set(x + s - 1 + t, y + s - 1 - t, ramp, 0); }
  for (let i = 0; i < s; i++) { ic.set(x + k + i, y - k, ramp, 0); ic.set(x + s - 1 + k, y - k + i, ramp, 0); }
}

function galena() {
  const ic = new Icon();
  cube(ic, 8, 5, 5, 2, 'galena');
  cube(ic, 1, 7, 7, 3, 'galena');
  cube(ic, 7, 10, 5, 2, 'galena');
  ic.set(3, 9, 'galena', 4); ic.set(2, 9, 'galena', 3);
  ic.set(9, 12, 'galena', 3);
  outline(ic);
  tag(ic, 4, 11);
  return ic;
}

function crystalDetector() {
  const ic = new Icon();
  // gunmetal base slab
  fill(ic, (x, y) => (x >= 1 && x <= 14 && y >= 11 && y <= 14 ? ['gunmetal', y === 12 ? 4 : y === 11 ? 3 : 2] : null));
  // cup
  fill(ic, (x, y) => (x >= 2 && x <= 8 && y >= 7 && y <= 11 && !(y === 11 && (x === 2 || x === 8)) ? ['gunmetal', x <= 4 ? 4 : 3] : null));
  // galena nugget sitting in the cup
  ic.paint(3, 4, [
    '.aab.',
    'aabbc',
    'abbcc',
  ], { a: ['galena', 4], b: ['galena', 3], c: ['galena', 1] });
  // post and whisker arm
  fill(ic, (x, y) => (x >= 11 && x <= 12 && y >= 3 && y <= 11 ? ['gunmetal', x === 11 ? 4 : 2] : null));
  fill(ic, (x, y) => (x >= 10 && x <= 13 && y >= 1 && y <= 3 ? ['copper', y === 1 ? 4 : 3] : null));
  outline(ic);
  ic.paint(6, 2, ['.www', 'w...', 'w...'], { w: ['copper', 4] });
  for (let x = 3; x <= 7; x++) ic.set(x, 11, 'gunmetal', 1);
  ic.set(4, 7, 'galena', 2); ic.set(5, 7, 'galena', 2); ic.set(6, 7, 'galena', 1);
  ic.set(3, 8, 'gunmetal', 0); ic.set(4, 8, 'gunmetal', 1); ic.set(5, 8, 'gunmetal', 1); ic.set(6, 8, 'gunmetal', 1); ic.set(7, 8, 'gunmetal', 0);
  tag(ic, 3, 12);
  return ic;
}

function tarStill() {
  const ic = new Icon();
  fill(ic, (x, y) => {
    const w = Math.sin((x + y * 0.6) * 0.8) + Math.sin((x * 0.5 - y) * 0.9) * 0.7;
    return ['tar', w > 1.45 ? 3 : w > 0.5 ? 2 : w > -0.9 ? 1 : 0];
  });
  for (const [x, y] of [[3, 3], [11, 10]]) { ic.set(x, y, 'tar', 4); ic.set(x + 1, y, 'tar', 3); }
  return ic;
}

const here = path.dirname(fileURLToPath(import.meta.url));
const icons = {
  wood_tar_bucket: tarBucket(), tarred_plank: tarredPlank(), bushed_hub: bushedHub(),
  blister_steel_ingot: blisterSteel(), steel_gear: steelGear(), crucible_steel_ingot: crucibleSteel(),
  gunmetal_ingot: gunmetal(), waxed_wire: waxedWire(), thermopile: thermopile(),
  crusher_jaw: crusherJaw(), galena_crystal: galena(), crystal_detector: crystalDetector(),
  wood_tar_still: tarStill(),
};
for (const [id, ic] of Object.entries(icons)) fs.writeFileSync(path.join(here, `${id}.png`), ic.png());
const v = Object.values(icons);
if (process.argv[2]) fs.writeFileSync(process.argv[2], sheet([v.slice(0, 7), v.slice(7)], 8));
