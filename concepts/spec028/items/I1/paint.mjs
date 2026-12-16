// Spec 028 concept I1 "Vanilla-plus": vanilla item grammar, dark 1 px outline, flat 3/4 view.
// The three ingots share one outline and differ only by colour and surface marks.
import fs from 'node:fs';
import { Icon, ITEM_RAMPS, disc, ring, box, union, minus } from '../../../../tools/pix/items/icon.mjs';

ITEM_RAMPS.tar = ['#0c0705', '#1f120a', '#3b2313', '#6e4220', '#d0913c'];
ITEM_RAMPS.gunmetal = ['#1b2111', '#444720', '#7a7337', '#ab9b53', '#dcc98c'];
ITEM_RAMPS.galena = ['#161922', '#343a4b', '#5c6578', '#8c97aa', '#ccd4e0'];

const S = Icon.sphere;
const poly = (pts) => (x, y) => {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};

// iso bar: top face ABCD, front faces dropped by h; returns face masks
function isoBox(A, B, C, D, h) {
  const dn = ([x, y]) => [x, y + h];
  const top = poly([A, B, C, D]);
  const left = poly([A, D, dn(D), dn(A)]);
  const right = poly([D, C, dn(C), dn(D)]);
  return { top, left, right, all: union(top, left, right) };
}

function shadeBox(c, f, ramp, k = { top: 3, left: 2, right: 1 }, rim = 4) {
  c.solid(f.all, ramp, { body: (x, y) => { const p = [x + 0.5, y + 0.5]; return f.top(...p) ? k.top : f.left(...p) ? k.left : k.right; }, rim: 0 });
  const inside = (x, y) => f.all(x + 0.5, y + 0.5);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const cell = c.get(x, y);
    if (!cell || cell[1] === 0 || !f.top(x + 0.5, y + 0.5)) continue;
    if (!inside(x, y - 2) || !inside(x - 2, y)) c.set(x, y, ramp, rim);
  }
}

const INGOT = isoBox([0.5, 9], [11.5, 3.5], [15.5, 5.9], [4.5, 11.4], 4.1);
const onTop = (x, y) => INGOT.top(x + 0.5, y + 0.5);
const isFill = (c, x, y) => { const v = c.get(x, y); return v && v[1] !== 0; };

function blisterSteel() {
  const c = new Icon();
  shadeBox(c, INGOT, 'iron', { top: 2, left: 1, right: 1 }, 3);
  for (const [x, y] of [[3, 8], [6, 6], [9, 6], [11, 4], [7, 8], [12, 6]]) {
    if (!onTop(x, y)) continue;
    c.set(x, y, 'iron', 4); if (isFill(c, x + 1, y + 1)) c.set(x + 1, y + 1, 'steel', 1);
  }
  for (const [x, y] of [[5, 8], [10, 5], [8, 7], [6, 11], [9, 10], [13, 8], [3, 11]]) if (isFill(c, x, y)) c.set(x, y, 'steel', 2);
  return c;
}

function crucibleSteel() {
  const c = new Icon();
  shadeBox(c, INGOT, 'iron', { top: 3, left: 2, right: 1 }, 4);
  for (let x = 3; x <= 13; x++) {
    const y = Math.round(9.4 - (x - 1) * 0.5);
    if (onTop(x, y) && isFill(c, x, y)) c.set(x, y, 'osmium', x > 5 && x < 11 ? 4 : 3);
  }
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const v = c.get(x, y);
    if (v && v[0] === 'iron' && v[1] === 2) c.set(x, y, 'osmium', 2);
  }
  return c;
}

function gunmetal() {
  const c = new Icon();
  shadeBox(c, INGOT, 'gunmetal', { top: 3, left: 2, right: 1 }, 4);
  c.paint(7, 6, ['ab', 'bc'], { a: ['gunmetal', 1], b: ['gunmetal', 2], c: ['gunmetal', 4] });
  for (const [x, y] of [[4, 8], [10, 5], [11, 9], [12, 8]]) if (isFill(c, x, y)) c.set(x, y, 'gunmetal', 2);
  return c;
}

function tarBucket() {
  const c = new Icon();
  const body = union(
    (x, y) => ((x - 8) / 6.6) ** 2 + ((y - 4.5) / 2.6) ** 2 <= 1,
    (x, y) => y >= 4.5 && y <= 14.6 && Math.abs(x - 8) <= 6.6 - (y - 4.5) * 0.2,
  );
  c.solid(body, 'iron', { body: (x, y) => (x < 5 ? 3 : x > 11 ? 1 : 2) });
  for (let x = 3; x <= 12; x++) c.set(x, 6, 'iron', x < 8 ? 4 : 3);
  c.solid((x, y) => ((x - 8) / 5.2) ** 2 + ((y - 4.2) / 1.6) ** 2 <= 1, 'tar', { body: (x) => (x < 7 ? 2 : 1), outline: false, rim: 0 });
  c.set(5, 4, 'tar', 4); c.set(6, 4, 'tar', 4); c.set(6, 3, 'tar', 3); c.set(7, 3, 'tar', 3); c.set(10, 5, 'tar', 3);
  c.paint(9, 5, ['t', 't', 'tt', 'th', 'tt', '.t'], { t: ['tar', 1], h: ['tar', 3] });
  c.set(9, 6, 'tar', 2);
  for (let x = 4; x <= 11; x++) c.set(x, 12, 'iron', 1);
  return c;
}

function tarredPlank() {
  const c = new Icon();
  const f = isoBox([0.5, 11.5], [11.5, 0.5], [15.5, 3.8], [4.5, 14.8], 0.01);
  const edge = minus(poly([[4.5, 15.2], [15.5, 4.2], [15.5, 6.4], [5.5, 16.4], [3.6, 16.4]]), f.top);
  const end = minus(poly([[0.5, 12.5], [4.5, 15.2], [4.5, 16.4], [0.5, 14]]), f.top);
  c.solid(union(f.top, edge, end), 'tar', { rim: 0, body: (x, y) => (edge(x + 0.5, y + 0.5) ? 1 : end(x + 0.5, y + 0.5) ? 1 : 2) });
  // grain follows the board; the glossy band crosses it
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    if (!f.top(x + 0.5, y + 0.5) || !isFill(c, x, y)) continue;
    const u = x + y, v = x - y * 1.45;
    if (Math.abs(((v + 40) % 3.6) - 1.8) < 0.45 && (u * 3 + y) % 7 !== 0) c.set(x, y, 'tar', 3);
    if (u >= 15 && u <= 16) c.set(x, y, 'tar', u === 15 ? 4 : 3);
  }
  for (const [x, y] of [[2, 13], [3, 14]]) c.set(x, y, 'copper', 1);
  return c;
}

function bushedHub() {
  const c = new Icon();
  const shaft = poly([[6, 6], [11, 0.5], [15.5, 5], [10.5, 10.5]]);
  c.solid(shaft, 'andesite', { body: (x, y) => (x - y > 8 ? 1 : x - y > 5 ? 2 : 3) });
  c.paint(11, 1, ['hh', '.hh', '..h'], { h: ['andesite', 4] });
  c.solid(disc(6.5, 9.5, 6.1), 'copper', { body: S(6.5, 9.5, 6.1, 1, 4) });
  c.solid(ring(6.5, 9.5, 3.2, 4.2), 'tar', { base: 1, outline: false, rim: 0 });
  c.solid(box(4, 7, 9, 12), 'andesite', { base: 2 });
  c.paint(5, 8, ['hh', 'h'], { h: ['andesite', 4] });
  c.set(7, 10, 'andesite', 1); c.set(6, 9, 'andesite', 3);
  return c;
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
  const c = new Icon();
  c.solid(cog(8, 8, 5.4, 7.9, 8, 1.6), 'iron', { body: S(8, 8, 7.9, 2, 4) });
  c.solid(disc(8, 8, 4.6), 'andesite', { body: S(8, 8, 4.6, 1, 3) });
  c.solid(box(6, 6, 10, 10), 'andesite', { base: 1 });
  c.set(7, 7, 'andesite', 4);
  return c;
}

function waxedWire() {
  const c = new Icon();
  c.solid(ring(7.5, 7.5, 2.6, 6.7), 'copper', { body: (x, y) => { const d = Math.hypot(x + 0.5 - 7.5, y + 0.5 - 7.5); return (Math.round(d) % 2 ? 3 : 2) + (x + y < 13 ? 1 : 0) - (x + y > 18 ? 1 : 0); } });
  const wraps = [[[7, 1], [7, 2], [8, 2], [8, 3], [8, 4]], [[12, 6], [13, 6], [13, 7], [14, 7], [12, 7]], [[7, 11], [7, 12], [8, 12], [7, 13], [8, 13]], [[1, 7], [2, 7], [2, 8], [3, 8], [4, 8]]];
  wraps.forEach((w, i) => w.forEach(([x, y], j) => { if (isFill(c, x, y)) c.set(x, y, 'bone', i < 2 ? (j % 2 ? 3 : 4) : (j % 2 ? 2 : 3)); }));
  c.paint(11, 11, ['oo..', 'oco.', '.oco', '..oo'], { o: ['copper', 0], c: ['copper', 4] });
  return c;
}

function thermopile() {
  const c = new Icon();
  const f = isoBox([1.5, 9], [5.5, 7], [15, 7], [11, 9], 5);
  shadeBox(c, f, 'gunmetal', { top: 3, left: 2, right: 1 }, 4);
  const fins = [];
  for (let i = 0; i < 5; i++) fins.push([3 + i * 2, i % 2 ? 'iron' : 'copper', i % 2 ? 3 : 2]);
  for (const [x, r, top] of fins) {
    for (let y = top; y <= 7; y++) c.set(x, y, r, y === top ? 4 : y < 6 ? 3 : 2);
    c.set(x, top - 1, 'gunmetal', 0); c.set(x - 1, top, 'gunmetal', 0); c.set(x + 1, top, 'gunmetal', 0);
    for (let y = top; y <= 7; y++) { if (!c.get(x + 1, y)) c.set(x + 1, y, 'gunmetal', 0); if (!c.get(x - 1, y)) c.set(x - 1, y, 'gunmetal', 0); }
  }
  for (let y = 3; y <= 7; y++) for (const x of [4, 6, 8, 10]) if (!isFill(c, x, y) || y < 7) c.set(x, y, 'gunmetal', 0);
  c.paint(2, 10, ['hh', 'Hh', 'HH'], { h: ['hot', 3], H: ['hot', 2] });
  c.paint(10, 10, ['oo', 'Oo', 'OO'], { o: ['osmium', 4], O: ['osmium', 3] });
  return c;
}

function crusherJaw() {
  const c = new Icon();
  const plate = poly([[6, 3], [13.5, 5], [13.5, 15.5], [6, 15.5]]);
  const teeth = (x, y) => { if (y < 3 || y > 15.5) return false; const t = (y - 3) % 4.2; return x < 7 && x >= 7 - 5.5 * (1 - Math.abs(t - 2.1) / 2.1); };
  c.solid(union(plate, teeth), 'iron', { body: (x, y) => (x < 6 ? (((y - 3) % 4.2) < 2.1 ? 4 : 2) : x < 9 ? 3 : 2) });
  for (const y of [8, 12]) for (let x = 8; x <= 12; x++) if (isFill(c, x, y)) c.set(x, y, 'iron', 1);
  c.solid(disc(11.5, 4.5, 4), 'gunmetal', { body: S(11.5, 4.5, 4, 1, 4) });
  c.paint(11, 4, ['ab', 'bb'], { a: ['gunmetal', 0], b: ['gunmetal', 1] });
  return c;
}

function cube(c, x, y, s, ramp) {
  // pixel cube: top face s wide x s/2 tall diamond, two side faces
  const h = Math.ceil(s / 2);
  const f = isoBox([x, y + h / 2], [x + s / 2, y], [x + s, y + h / 2], [x + s / 2, y + h], s * 0.6);
  shadeBox(c, f, ramp, { top: 4, left: 2, right: 1 }, 4);
  return f;
}

function galenaCrystal() {
  const c = new Icon();
  cube(c, 7.5, 1.5, 8, 'galena');
  cube(c, 0.5, 4.5, 7, 'galena');
  cube(c, 3.5, 7.5, 9, 'galena');
  c.set(7, 9, 'galena', 3); c.set(8, 8, 'galena', 3);
  return c;
}

function crystalDetector() {
  const c = new Icon();
  const base = isoBox([0.5, 11.5], [4.5, 9.5], [15.5, 9.5], [11.5, 11.5], 3.5);
  shadeBox(c, base, 'gunmetal', { top: 3, left: 2, right: 1 }, 4);
  c.solid(box(12, 0, 15, 10.5), 'gunmetal', { body: (x) => (x === 13 ? 3 : 2) });
  c.solid(box(3, 6, 9, 10.5), 'gunmetal', { base: 2 });
  c.solid(box(4, 4, 8, 7), 'galena', { body: (x, y) => (y === 4 ? 4 : x < 6 ? 3 : 2) });
  c.paint(4, 4, ['.ab.'], { a: ['galena', 4], b: ['galena', 3] });
  c.paint(6, 1, ['.....WWw', '...ww...', '.ww.....', 'w.......'], { w: ['copper', 4], W: ['copper', 3] });
  return c;
}

function tarStill() {
  const c = new Icon();
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const w = Math.sin((x + 2 * Math.sin(y * 0.8)) * 0.7 + y * 0.9) + 0.6 * Math.sin((y - x) * 0.5);
    c.set(x, y, 'tar', w > 1.1 ? 3 : w > 0.2 ? 2 : w > -0.9 ? 1 : 0);
  }
  for (const [x, y] of [[3, 2], [11, 6], [6, 11], [14, 13]]) c.set(x, y, 'tar', 4);
  return c;
}

const icons = {
  wood_tar_bucket: tarBucket, tarred_plank: tarredPlank, bushed_hub: bushedHub, blister_steel_ingot: blisterSteel,
  steel_gear: steelGear, crucible_steel_ingot: crucibleSteel, gunmetal_ingot: gunmetal, waxed_wire: waxedWire,
  thermopile, crusher_jaw: crusherJaw, galena_crystal: galenaCrystal, crystal_detector: crystalDetector, wood_tar_still: tarStill,
};
// one outline rule for the whole set: every edge cell ends dark, whatever was painted over it last
function enforceOutline(c) {
  const empty = (x, y) => !c.get(x, y);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const v = c.get(x, y);
    if (v && (empty(x - 1, y) || empty(x + 1, y) || empty(x, y - 1) || empty(x, y + 1))) c.set(x, y, v[0], 0);
  }
  return c;
}

for (const [name, fn] of Object.entries(icons)) {
  const icon = name === 'wood_tar_still' ? fn() : enforceOutline(fn());
  fs.writeFileSync(new URL(`${name}.png`, import.meta.url), icon.png());
}
