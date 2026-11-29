// Arffornia component icons (spec 017 Noyau draft, stages 1 to 3): 16x16 item textures for Arffornia_Mods.
// Usage: node tools/pix/items/components.mjs [out-dir]   (default out/items/components)
// Writes <id>.png per component and sheet.png (8x, one row per stage).
// Provenance rule (DA): each component shows the mods it consumes (Create andesite and brass, Mekanism osmium,
// AE2 certus, IF plastic, Mystical Agriculture green essence...). Flagships share the brand hexagon and grow per stage.
import fs from 'node:fs';
import path from 'node:path';
import { Icon, disc, ring, box, hexagon, gear, union, minus, sheet } from './icon.mjs';

const S = Icon.sphere;

// square teeth: a tooth is a band of constant width around each spoke axis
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

function driveCore() {
  const c = new Icon();
  c.solid(cog(8, 8, 5.6, 7.9, 8, 1.9), 'andesite', { base: 2 });
  c.solid(ring(8, 8, 3.5, 4.4), 'andesite', { base: 1, outline: false });
  c.solid(disc(8, 8, 3.5), 'brass', { body: S(8, 8, 3.5, 2, 4) });
  c.solid(disc(8, 8, 1.5), 'steel', { base: 1 });
  c.set(7, 7, 'steel', 2);
  return c;
}

function osmiumLattice() {
  const c = new Icon();
  c.solid(box(1, 1, 15, 15), 'iron', { base: 2 });
  c.solid(box(3, 3, 13, 13), 'steel', { base: 0, outline: false });
  for (const v of [5, 9]) {
    c.solid(box(3, v, 13, v + 2), 'osmium', { base: 3, outline: false });
    for (let x = 3; x < 13; x++) c.set(x, v + 1, 'osmium', 2);
  }
  for (const v of [5, 9]) for (let y = 3; y < 13; y++) { c.set(v, y, 'osmium', 4); c.set(v + 1, y, 'osmium', 2); }
  for (const x of [5, 9]) for (const y of [5, 9]) c.paint(x, y, ['ab', 'bc'], { a: ['redstone', 4], b: ['redstone', 3], c: ['redstone', 1] });
  for (const [x, y] of [[2, 2], [13, 2], [2, 13], [13, 13]]) c.set(x, y, 'iron', 4);
  return c;
}

function chargedLens() {
  const c = new Icon();
  c.solid(disc(8, 8, 7.2), 'brass', { body: S(8, 8, 7.2, 1, 4) });
  c.solid(disc(8, 8, 5.0), 'certus', { body: S(8, 8, 5, 1, 3) });
  c.paint(5, 5, ['xx', 'x', '', '', '', '.....r'], { x: ['certus', 4], r: ['redstone', 3] });
  c.set(9, 11, 'certus', 4);
  return c;
}

function seedCore() {
  const c = new Icon();
  c.solid(hexagon(8, 8, 7.8), 'brass', { body: S(8, 8, 7, 1, 4) });
  c.solid(hexagon(8, 8, 5.4), 'steel', { base: 1 });
  c.paint(5, 4, [
    '..KK..',
    '.KJJI.',
    'KJJJIH',
    'JJJIIH',
    'JJIIHH',
    '.IIHH.',
    '..HH..',
  ], { K: ['hot', 4], J: ['hot', 3], I: ['hot', 2], H: ['hot', 1] });
  for (const [x, y] of [[2, 5], [13, 5], [2, 10], [13, 10]]) c.set(x, y, 'brass', 4);
  return c;
}

function polymerPlate() {
  const c = new Icon();
  const plate = (dy) => {
    const left = (y) => 4 - Math.floor((y - 2 - dy) / 2);
    const face = (x, y) => y >= 2 + dy && y <= 7 + dy && x >= left(y) && x <= left(y) + 10;
    const front = (x, y) => y >= 8 + dy && y <= 9 + dy && x >= left(7 + dy) && x <= left(7 + dy) + 10;
    const cell = (f) => (x, y) => f(Math.floor(x), Math.floor(y));
    c.solid(cell((x, y) => face(x, y) || front(x, y)), 'plastic', {
      rim: 0,
      body: (x, y) => (front(x, y) ? (y === 8 + dy ? 2 : 1) : y === 3 + dy || x === left(y) + 1 ? 4 : 3),
    });
    c.set(left(4 + dy) + 3, 4 + dy, 'plastic', 4); c.set(left(4 + dy) + 4, 4 + dy, 'plastic', 4);
    c.set(left(6 + dy) + 8, 6 + dy, 'plastic', 2);
    c.set(left(3 + dy) + 8, 3 + dy, 'iron', 2); c.set(left(6 + dy) + 2, 6 + dy, 'iron', 2);
  };
  plate(5);
  plate(1);
  return c;
}

function energyLattice() {
  const c = new Icon();
  c.solid(box(3, 1, 12, 15), 'osmium', { base: 2 });
  c.solid(box(5, 0, 10, 1), 'iron', { base: 3 });
  c.solid(box(5, 3, 10, 13), 'steel', { base: 1, outline: false });
  for (let y = 4; y <= 12; y += 2) c.paint(6, y, ['wwww'], { w: ['teal', y < 6 ? 2 : 3] });
  c.paint(6, 4, ['xx'], { x: ['teal', 4] });
  return c;
}

function machineCorePack() {
  const c = new Icon();
  c.paint(5, 0, ['.oooooo.', 'o......o', 'o......o'], { o: ['brass', 3] });
  c.paint(5, 0, ['.MMMMMM.', 'M......M'], { M: ['brass', 0] });
  const body = (x, y) => box(1, 3, 15, 15)(x, y) && !((x < 2.2 || x > 13.8) && (y < 4.2 || y > 13.8));
  c.solid(body, 'steel', { base: 2 });
  c.solid(box(4, 5, 12, 11), 'steel', { base: 0, outline: false });
  c.solid(disc(8, 8, 2.8), 'paint', { body: S(7.5, 7.5, 2.8, 1, 4), outline: false });
  c.set(7, 7, 'hot', 4);
  c.paint(3, 12, ['bbbbbbbbbb', 'oo.oo.oo.o'], { b: ['pcb', 3], o: ['brass', 3] });
  for (const [x, y] of [[3, 4], [12, 4]]) c.set(x, y, 'iron', 4);
  return c;
}

function growthMatrix() {
  const c = new Icon();
  c.solid(box(5, 0, 10, 2), 'brass', { base: 3 });
  c.solid(union(disc(8, 9.5, 6), box(5, 2, 10, 5)), 'certus', { body: S(7, 8, 7, 2, 4), rim: 0 });
  c.paint(5, 6, [
    '...a..',
    '..ab.a',
    'a..bab',
    'ba.b..',
    '.bbb..',
    '..b...',
    '.ccc..',
  ], { a: ['leaf', 4], b: ['leaf', 2], c: ['leaf', 1] });
  c.paint(3, 13, ['eeeeeeeeee'], { e: ['leaf', 3] });
  c.set(4, 8, 'certus', 4); c.set(4, 9, 'certus', 4);
  return c;
}

function relayCore() {
  const c = new Icon();
  c.paint(6, 0, ['MMMM', 'MopM'], { M: ['brass', 0], o: ['brass', 3], p: ['brass', 4] });
  c.paint(6, 14, ['MnoM', 'MMMM'], { M: ['brass', 0], o: ['brass', 3], n: ['brass', 2] });
  c.paint(0, 6, ['MM', 'po', 'on', 'MM'], { M: ['brass', 0], o: ['brass', 3], p: ['brass', 4], n: ['brass', 2] });
  c.paint(14, 6, ['MM', 'oM', 'nM', 'MM'], { M: ['brass', 0], o: ['brass', 3], n: ['brass', 2] });
  c.solid(hexagon(8, 8, 6.8), 'steel', { body: S(8, 8, 6.8, 1, 4) });
  c.solid(hexagon(8, 8, 4.6), 'teal', { body: S(8, 8, 4.6, 1, 3) });
  c.solid(disc(8, 8, 1.8), 'teal', { base: 4, outline: false });
  return c;
}

function pressureFrame() {
  const c = new Icon();
  c.solid(minus(box(1, 1, 15, 15), box(4, 4, 12, 12)), 'steel', { base: 2 });
  for (const [x, y] of [[2, 2], [13, 2], [2, 13], [13, 13]]) c.set(x, y, 'iron', 4);
  c.paint(3, 3, [
    '...IIIII...',
    '..IwwwwwI..',
    '.IwtwwwtwI.',
    'IwwwwwwwrwI',
    'IwwwwwwrwwI',
    'IwtwwHrwwtI',
    'IwwwwhhwwwI',
    'IwwwwwwwwwI',
    '.IwtwwwwwI.',
    '..IwwwwwI..',
    '...IIIII...',
  ], { I: ['iron', 0], w: ['plastic', 4], t: ['steel', 3], r: ['redstone', 2], H: ['steel', 0], h: ['plastic', 2] });
  c.paint(4, 4, ['..ii', '.i', 'i'], { i: ['iron', 2] });
  return c;
}

function logicModule() {
  const c = new Icon();
  c.solid(box(1, 2, 15, 12), 'pcb', { base: 2 });
  c.solid(box(5, 4, 11, 10), 'steel', { base: 1 });
  c.paint(6, 5, ['ooooo', 'o...o', 'o.x.o', 'o...o', 'ooooo'], { o: ['brass', 3], x: ['teal', 4] });
  c.paint(2, 4, ['b', 'b', '.', 'b', 'b'], { b: ['brass', 2] });
  c.paint(13, 4, ['b', 'b', '.', 'b', 'b'], { b: ['brass', 2] });
  for (let x = 2; x <= 14; x += 2) c.solid(box(x, 12, x + 1, 15), 'brass', { base: 3 });
  return c;
}

function powerPack() {
  const c = new Icon();
  c.solid(box(4, 0, 12, 3), 'steel', { base: 2 });
  c.solid(box(5, 1, 11, 3), 'steel', { base: 0, outline: false });
  c.solid(box(1, 2, 15, 15), 'iron', { base: 2 });
  c.solid(box(3, 5, 7, 13), 'steel', { base: 1 });
  c.solid(box(9, 5, 13, 13), 'steel', { base: 1 });
  for (let y = 7; y <= 11; y += 2) { c.paint(4, y, ['hh'], { h: ['hot', 3] }); c.paint(10, y, ['ww'], { w: ['teal', 3] }); }
  return c;
}

function mobMatrix() {
  const c = new Icon();
  c.solid(box(0, 0, 16, 16), 'iron', { base: 2 });
  c.solid(box(2, 2, 14, 14), 'leaf', { base: 1, outline: false });
  c.paint(3, 3, [
    '..bbbbbb..',
    '.bdddddcb.',
    '.bd00d00b.',
    '.bd00d00b.',
    '.bddd0ddb.',
    '..bcdddb..',
    '..b.c.cb..',
    '...bbbb...',
  ], { b: ['bone', 0], d: ['bone', 3], c: ['bone', 2], 0: ['flesh', 1] });
  for (const x of [5, 10]) for (let y = 2; y <= 13; y++) if (!c.get(x, y) || c.get(x, y)[0] === 'leaf') c.set(x, y, 'iron', 3);
  return c;
}

function controlFrame() {
  const c = new Icon();
  c.solid(minus(box(1, 1, 15, 15), box(4, 4, 12, 12)), 'steel', { base: 2 });
  for (const [x, y] of [[2, 2], [13, 2], [2, 13], [13, 13]]) c.set(x, y, 'iron', 4);
  c.solid(box(4, 4, 12, 12), 'teal', { base: 0, outline: false });
  c.paint(4, 5, [
    '.........',
    '.....w...',
    '....w.w..',
    'ww.w...ww',
    '..w......',
    '.........',
    'xxxx.ooo.',
  ], { w: ['teal', 3], x: ['teal', 2], o: ['hot', 3] });
  return c;
}

function livingCore() {
  const c = new Icon();
  c.solid(disc(8, 8.5, 6.8), 'certus', { body: S(8, 8.5, 6.8, 1, 3), rim: 0 });
  c.paint(3, 5, [
    '.00..00..',
    '0cb00bba0',
    '0bbbbbaa0',
    '0bbbbaa10',
    '.0baaa10.',
    '..0a110..',
    '...010...',
    '....0....',
  ], { 0: ['redstone', 0], a: ['redstone', 2], b: ['redstone', 3], c: ['redstone', 4], 1: ['redstone', 1] });
  c.paint(4, 6, ['', '...l', '....ll', '.....l'], { l: ['leaf', 3] });
  c.solid(box(5, 0, 10, 2), 'brass', { base: 3 });
  c.set(7, 1, 'hot', 3); c.set(8, 1, 'hot', 3);
  c.set(5, 4, 'certus', 4); c.set(4, 5, 'certus', 4);
  return c;
}

function matrixCore() {
  const c = new Icon();
  for (const [x, y] of [[8, 0.5], [8, 15.5], [1.2, 4.3], [14.8, 4.3], [1.2, 11.7], [14.8, 11.7]]) c.solid(disc(x, y, 1.6), 'brass', { base: 3 });
  c.solid(hexagon(8, 8, 7.4), 'steel', { body: S(8, 8, 7.4, 1, 4) });
  c.solid(hexagon(8, 8, 5.8), 'brass', { body: S(8, 8, 5.8, 1, 4) });
  c.solid(hexagon(8, 8, 4.4), 'teal', { body: S(8, 8, 4.4, 1, 3) });
  c.solid(disc(8, 8, 2.2), 'hot', { body: S(7.6, 7.6, 2.2, 2, 4), outline: false });
  c.set(7, 7, 'hot', 4);
  return c;
}

export const STAGES = [
  [['drive_core', driveCore], ['osmium_lattice', osmiumLattice], ['charged_lens', chargedLens], ['seed_core', seedCore]],
  [['polymer_plate', polymerPlate], ['energy_lattice', energyLattice], ['machine_core_pack', machineCorePack],
    ['growth_matrix', growthMatrix], ['relay_core', relayCore]],
  [['pressure_frame', pressureFrame], ['logic_module', logicModule], ['power_pack', powerPack], ['mob_matrix', mobMatrix],
    ['control_frame', controlFrame], ['living_core', livingCore], ['matrix_core', matrixCore]],
];

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = process.argv[2] || 'out/items/components';
  fs.mkdirSync(out, { recursive: true });
  const rows = STAGES.map((stage) => stage.map(([id, draw]) => {
    const icon = draw();
    fs.writeFileSync(path.join(out, `${id}.png`), icon.png());
    return icon;
  }));
  fs.writeFileSync(path.join(out, 'sheet.png'), sheet(rows));
  console.log(`${rows.flat().length} icons and sheet.png in ${out}`);
}
