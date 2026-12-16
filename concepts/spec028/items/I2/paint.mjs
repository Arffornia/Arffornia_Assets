// Spec 028 concept I2 "Cast forms": each material has its own cast shape, soft hue-shifted outlines.
// Run from this folder: node paint.mjs
import fs from 'node:fs';
import { Icon, ITEM_RAMPS, disc, ring, union, sheet } from '../../../../tools/pix/items/icon.mjs';

ITEM_RAMPS.tar = ['#120a08', '#26160e', '#3e2515', '#6a3f1e', '#d6923c'];
ITEM_RAMPS.gunmetal = ['#272612', '#4a4722', '#77703a', '#a39a5a', '#d3cb92'];
ITEM_RAMPS.galena = ['#1a1f2e', '#363f57', '#5a6888', '#8f9dba', '#d2dbee'];

const fill = (c, mask, fn) => {
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (mask(x + 0.5, y + 0.5)) { const v = fn(x, y); if (v) c.set(x, y, v[0], v[1]); }
};

// Soft outline: every border cell takes its own material's dark, shade 1 where it faces the light, 0 elsewhere.
const edge = (c) => {
  const on = (x, y) => c.get(x, y) !== null;
  const out = [];
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const v = c.get(x, y); if (!v) continue;
    const up = !on(x, y - 1), left = !on(x - 1, y), down = !on(x, y + 1), right = !on(x + 1, y);
    if (up || left || down || right) out.push([x, y, v[0], (up || left) && !(down || right) ? 1 : 0]);
  }
  out.forEach(([x, y, r, k]) => c.set(x, y, r, k));
  return c;
};

const grid = (c, rows, legend) => c.paint(0, 0, rows, legend);

function woodTarBucket() {
  const c = new Icon();
  grid(c, [
    '................',
    '................',
    '....11111111....',
    '..113333333311..',
    '.13bccddccccb31.',
    '.13bcccccccbb20.',
    '.14abbbbbbbba20.',
    '..14444444b441..',
    '..13222222c221..',
    '..13222222c221..',
    '..13222222e221..',
    '..13322222b221..',
    '..133222222221..',
    '...1332222221...',
    '....11111111....',
  ], { 0: ['iron', 0], 1: ['iron', 1], 2: ['iron', 2], 3: ['iron', 3], 4: ['iron', 4], a: ['tar', 0], b: ['tar', 1], c: ['tar', 2], d: ['tar', 3], e: ['tar', 4] });
  edge(c);
  c.set(10, 6, 'tar', 1); c.set(10, 7, 'tar', 2);
  c.set(6, 4, 'tar', 4);
  return c;
}

function tarredPlank() {
  const c = new Icon();
  const v = (x, y) => y + 0.55 * x;
  const top = (x, y) => x >= 1 && x <= 15 && v(x, y) >= 9.6 && v(x, y) < 15.6;
  const front = (x, y) => x >= 1 && x <= 15 && v(x, y) >= 15.6 && v(x, y) < 18;
  fill(c, union(top, front), (x, y) => {
    const t = v(x + 0.5, y + 0.5);
    if (t >= 15.6) return ['tar', 1];
    if (x <= 2) return ['brick', t < 12 ? 3 : 2];
    const band = Math.abs(x - 9) < 1;
    if (band) return ['tar', t < 12.5 ? 4 : 3];
    const grain = Math.floor(t * 1.4 + Math.sin(x * 0.9) * 0.8) % 3 === 0;
    return ['tar', grain ? 1 : t < 11.2 ? 3 : 2];
  });
  edge(c);
  c.set(2, 12, 'brick', 1); c.set(1, 13, 'brick', 2);
  return c;
}

function bushedHub() {
  const c = new Icon();
  fill(c, disc(9.5, 9.5, 5.6), (x, y) => ['copper', 1]);
  fill(c, disc(8, 8, 6.6), (x, y) => {
    const s = Icon.sphere(8, 8, 6.6, 1, 4)(x, y);
    return ['copper', s];
  });
  edge(c);
  fill(c, ring(8, 8, 2.9, 3.9), (x, y) => ['tar', x + y < 15 ? 1 : 0]);
  c.set(6, 5, 'tar', 3);
  c.paint(6, 6, ['4443', '4332', '4322', '3221'], { 4: ['andesite', 4], 3: ['andesite', 3], 2: ['andesite', 2], 1: ['andesite', 1] });
  c.set(7, 7, 'andesite', 1);
  c.paint(12, 12, ['.21', '210', '10.'], { 2: ['andesite', 2], 1: ['andesite', 1], 0: ['andesite', 0] });
  return c;
}

function blisterSteel() {
  const c = new Icon();
  const xl = (y) => 1 + Math.floor((9 - y) / 2);
  const shape = (x, y) => {
    const X = Math.floor(x), Y = Math.floor(y);
    if (Y >= 4 && Y <= 9) return X >= xl(Y) && X <= xl(Y) + 12;
    if (Y >= 10 && Y <= 12) return X >= 1 && X <= 13 + (Y === 10 ? 1 : 0);
    return false;
  };
  const rough = new Set(['3,4', '8,4', '9,4', '14,4', '1,12', '13,12', '15,5']);
  fill(c, (x, y) => shape(x, y) && !rough.has(`${Math.floor(x)},${Math.floor(y)}`), (x, y) => {
    if (y >= 10) return y === 10 ? ['iron', 2] : ['steel', 4];
    if (x > xl(y) + 10) return ['iron', 1];
    return ['iron', y <= 5 ? 3 : 2];
  });
  for (const [x, y] of [[5, 3], [6, 3], [11, 3]]) c.set(x, y, 'iron', 3);
  edge(c);
  for (const [x, y, w] of [[3, 7, 3], [9, 8, 2], [8, 5, 2]]) for (let i = 0; i < w; i++) c.set(x + i, y, 'steel', 3);
  for (const [x, y] of [[4, 5], [10, 6], [6, 8], [12, 5]]) {
    c.set(x, y, 'iron', 4); c.set(x + 1, y, 'iron', 3); c.set(x, y + 1, 'iron', 3); c.set(x + 1, y + 1, 'steel', 3);
  }
  c.set(5, 11, 'iron', 1); c.set(9, 11, 'iron', 1); c.set(10, 11, 'iron', 1);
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
  fill(c, cog(8, 8, 5.4, 7.9, 8, 1.6, Math.PI / 8), (x, y) => ['iron', Icon.sphere(8, 8, 7.5, 2, 4)(x, y)]);
  edge(c);
  fill(c, disc(8, 8, 4.4), (x, y) => ['andesite', Icon.sphere(8, 8, 4.4, 1, 4)(x, y)]);
  fill(c, ring(8, 8, 4.0, 4.6), (x, y) => ['andesite', x + y < 16 ? 1 : 0]);
  c.paint(7, 7, ['01', '12'], { 0: ['andesite', 0], 1: ['andesite', 1], 2: ['andesite', 2] });
  return c;
}

function crucibleSteel() {
  const c = new Icon();
  const top = (x, y) => ((x - 8) / 6.6) ** 2 + ((y - 7) / 4.2) ** 2 <= 1;
  const bot = (x, y) => ((x - 8) / 6.6) ** 2 + ((y - 10) / 4.2) ** 2 <= 1;
  const mid = (x, y) => Math.abs(x - 8) <= 6.6 && y >= 7 && y <= 10;
  fill(c, union(top, bot, mid), (x, y) => {
    if (top(x + 0.5, y + 0.5)) {
      const s = Icon.sphere(6.5, 5.5, 7, 2, 4)(x, y);
      return s >= 4 ? ['iron', 4] : s === 3 ? ['osmium', 3] : ['iron', 3];
    }
    return ['osmium', x < 5 ? 2 : x > 11 ? 1 : 2];
  });
  edge(c);
  for (let x = 3; x <= 13; x++) if (c.get(x, 11)) c.set(x, 11, 'osmium', x < 7 ? 3 : 2);
  c.set(4, 6, 'iron', 4); c.set(5, 5, 'iron', 4);
  c.set(8, 7, 'osmium', 2); c.set(9, 7, 'osmium', 3);
  return c;
}

function gunmetalIngot() {
  const c = new Icon();
  const span = { 5: [5, 12], 6: [4, 12], 7: [4, 13], 8: [3, 13], 9: [3, 13], 10: [2, 14], 11: [2, 14], 12: [1, 14], 13: [1, 14] };
  const pig = (x, y) => { const r = span[Math.floor(y)]; return r && x >= r[0] && x < r[1] + 1; };
  fill(c, pig, (x, y) => {
    if (y <= 7) return ['gunmetal', x < 9 ? 4 : 3];
    if (x >= span[y][1] - 1) return ['gunmetal', 1];
    return ['gunmetal', y === 8 ? 3 : y >= 12 ? 1 : 2];
  });
  fill(c, (x, y) => x >= 9 && x < 12 && y >= 2 && y < 6, (x, y) => ['gunmetal', y === 2 ? 4 : x === 9 ? 3 : 2]);
  edge(c);
  c.set(10, 2, 'gunmetal', 4); c.set(9, 2, 'gunmetal', 3); c.set(10, 3, 'gunmetal', 3);
  for (let x = 3; x <= 12; x++) c.set(x, 10, 'gunmetal', 3);
  c.set(5, 6, 'gunmetal', 4); c.set(6, 6, 'gunmetal', 4); c.set(4, 9, 'gunmetal', 3);
  return c;
}

function waxedWire() {
  const c = new Icon();
  const body = (x, y) => x >= 4 && x < 13 && y >= 4 && y < 12;
  const cap = (x, y) => ((x - 4) / 2.2) ** 2 + ((y - 8) / 4) ** 2 <= 1;
  const end = (x, y) => ((x - 13) / 2.2) ** 2 + ((y - 8) / 4) ** 2 <= 1;
  fill(c, union(body, end), (x, y) => {
    const turn = (x + Math.floor(y / 2)) % 2 === 0;
    const k = y <= 5 ? 4 : y >= 10 ? 2 : 3;
    return ['bone', turn ? k - 1 : k];
  });
  fill(c, cap, (x, y) => ['copper', ((x - 4) ** 2 + (y - 8) ** 2) < 3 ? 2 : 3]);
  edge(c);
  c.set(4, 8, 'copper', 4); c.set(3, 7, 'copper', 4);
  c.paint(12, 11, ['.x', '.xx', '..xy'], { x: ['copper', 3], y: ['copper', 1] });
  c.paint(1, 2, ['yx', '.xx', '..x'], { x: ['copper', 3], y: ['copper', 4] });
  return c;
}

function thermopile() {
  const c = new Icon();
  fill(c, (x, y) => x >= 2 && x < 14 && y >= 7 && y < 14, (x, y) => ['gunmetal', y === 7 ? 4 : y === 8 ? 3 : x >= 12 ? 1 : 2]);
  edge(c);
  for (let y = 3; y <= 6; y++) for (let x = 3; x <= 12; x++) c.set(x, y, 'gunmetal', 1);
  for (let i = 0; i < 5; i++) {
    const x = 3 + i * 2, r = i % 2 ? 'iron' : 'copper';
    for (let y = 2; y <= 7; y++) c.set(x, y, r, y === 2 ? 4 : y === 7 ? 1 : 3);
  }
  for (let y = 8; y <= 12; y++) { c.set(1, y, 'hot', 1); c.set(2, y, 'hot', 2); }
  for (let y = 8; y <= 12; y++) { c.set(14, y, 'osmium', 0); c.set(13, y, 'osmium', 3); }
  for (let x = 4; x <= 11; x++) c.set(x, 10, 'gunmetal', 1);
  c.set(5, 11, 'gunmetal', 3); c.set(9, 11, 'gunmetal', 3);
  return c;
}

function crusherJaw() {
  const c = new Icon();
  const tooth = (Y) => (Y >= 3 && Y <= 14 ? 4 - ((Y - 3) % 4) : 0);
  const plate = (x, y) => {
    const X = Math.floor(x), Y = Math.floor(y);
    return Y >= 2 && Y <= 14 && X >= 3 && X <= 9 + tooth(Y);
  };
  fill(c, plate, (x, y) => {
    if (x >= 10) return ['iron', (y - 3) % 4 === 0 ? 4 : 3];
    if (x <= 4) return ['osmium', 3];
    return ['osmium', y < 8 ? 2 : 1];
  });
  edge(c);
  for (let y = 3; y <= 14; y++) c.set(9, y, 'iron', 2);
  fill(c, disc(5.5, 5, 3.4), (x, y) => ['gunmetal', Icon.sphere(5.5, 5, 3.4, 1, 4)(x, y)]);
  fill(c, ring(5.5, 5, 2.8, 3.6), (x, y) => ['gunmetal', x + y < 10 ? 1 : 0]);
  c.paint(5, 4, ['01', '1.'], { 0: ['gunmetal', 0], 1: ['gunmetal', 1] });
  return c;
}

function cube(c, x, y, w, h, d, ramp, hi = 4) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) c.set(x + i, y + j, ramp, i + j < 2 ? hi : i > j + 1 ? 2 : 3);
  for (let k = 1; k <= d; k++) for (let i = 0; i < w; i++) c.set(x + i + k, y - k, ramp, hi);
  for (let k = 1; k <= d; k++) for (let j = 0; j < h; j++) c.set(x + w - 1 + k, y + j - k, ramp, 1);
}

function galenaCrystal() {
  const c = new Icon();
  cube(c, 2, 5, 5, 5, 2, 'galena');
  cube(c, 9, 4, 4, 4, 2, 'galena');
  cube(c, 4, 8, 7, 6, 3, 'galena');
  edge(c);
  for (const [x, y] of [[6, 7], [7, 6], [8, 6], [10, 2], [3, 3]]) c.set(x, y, 'galena', 4);
  c.set(5, 11, 'galena', 3); c.set(5, 12, 'galena', 3); c.set(6, 11, 'galena', 3);
  c.set(13, 7, 'osmium', 2); c.set(13, 6, 'osmium', 2);
  return c;
}

function crystalDetector() {
  const c = new Icon();
  fill(c, (x, y) => x >= 1 && x < 15 && y >= 11 && y < 15, (x, y) => ['gunmetal', y === 11 ? 4 : y === 12 ? 3 : 2]);
  fill(c, (x, y) => x >= 3 && x < 9 && y >= 8 && y < 11, (x, y) => ['gunmetal', y === 8 ? 3 : x === 3 ? 3 : 1]);
  fill(c, (x, y) => x >= 11 && x < 13 && y >= 4 && y < 11, (x, y) => ['gunmetal', x === 11 ? 3 : 1]);
  cube(c, 4, 6, 3, 2, 1, 'galena');
  c.set(7, 4, null);
  edge(c);
  c.set(11, 4, 'gunmetal', 4); c.set(12, 4, 'gunmetal', 3);
  c.paint(5, 1, ['..cccc', '.c...c', 'c'], { c: ['copper', 3] });
  c.set(10, 3, 'copper', 2);
  c.set(5, 5, 'galena', 4); c.set(4, 6, 'galena', 3);
  return c;
}

function tarStill() {
  const c = new Icon();
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const w = Math.sin((x + y * 0.6) * 0.7) + Math.sin((y - x * 0.4) * 0.9);
    c.set(x, y, 'tar', w > 1.4 ? 3 : w > 0.4 ? 2 : w > -0.9 ? 1 : 0);
  }
  for (const [x, y, n] of [[2, 2, 3], [10, 9, 3], [5, 13, 2], [12, 4, 2]]) {
    for (let i = 0; i < n; i++) c.set(x + i, y, 'tar', 3);
    c.set(x, y, 'tar', 4); c.set(x + 1, y + 1, 'tar', 1);
  }
  return c;
}

const icons = {
  wood_tar_bucket: woodTarBucket(), tarred_plank: tarredPlank(), bushed_hub: bushedHub(),
  blister_steel_ingot: blisterSteel(), steel_gear: steelGear(), crucible_steel_ingot: crucibleSteel(),
  gunmetal_ingot: gunmetalIngot(), waxed_wire: waxedWire(), thermopile: thermopile(), crusher_jaw: crusherJaw(),
  galena_crystal: galenaCrystal(), crystal_detector: crystalDetector(), wood_tar_still: tarStill(),
};
// final pass: features added after the body outline get the same soft outline rule
for (const [id, icon] of Object.entries(icons)) if (id !== 'wood_tar_still') edge(icon);
for (const [id, icon] of Object.entries(icons)) fs.writeFileSync(`${id}.png`, icon.png());
// optional review sheet: node paint.mjs <sheet.png>
if (process.argv[2]) { const list = Object.values(icons); fs.writeFileSync(process.argv[2], sheet([list.slice(0, 7), list.slice(7)], 8)); }
