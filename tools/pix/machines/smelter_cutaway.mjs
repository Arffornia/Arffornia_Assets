// Smelter, screen model: the stepped kiln of smelter_beehive_s1 as the machine screen draws it, cut open at z = 0.
// Never placed in the world (the world model has no interior, Brian 2026-12-17): it carries the inside of the kiln,
// the locators where the mod draws the real items, and the opening and closing of the shell.
//
// Inside, from the bottom: the firebox floor with its coal bed and embers, flames rising through the two flues on
// either side of a brick hearth, the hearth dish holding the molten bath, the flue throat at the back that leads up
// into the chimney. Outside is the world model, rebuilt as rings: a back half that stays, and two front halves
// (shell_l, shell_r) that carry the hatch and the slag pot and slide out, then apart, when the screen opens.
import { addRamp, hsh, RAMPS } from '../pix.mjs';
import { materials } from './smelter_beehive_s1.mjs';

// the screen draws no glow (owner rule): fire and molten metal read from their colour, so amber is plain paint here
addRamp('amber', RAMPS.amber, null);

addRamp('firebrick', ['#2c1d17', '#5a3c2e', '#8a6248', '#b48a66', '#d8b890'], null);
addRamp('coal', ['#08080a', '#141416', '#232326', '#36363b', '#55555c'], null);

// [y0, y1, outer half width, cavity half width]: the drum and the dome steps of the world model, hollowed
const LAYERS = [['base', 3.01, 20, 16, 12], ['dome_1', 20, 24, 14.5, 11.5], ['dome_2', 24, 28, 12.5, 9.5], ['dome_3', 28, 32, 10, 7], ['dome_4', 32, 35, 7, 4]];
const HOOPS = [[9, 16, 16.4], [16, 16, 16.4], [26, 12.5, 12.9], [30, 10, 10.4]];
// opening: out towards the viewer first (clear of the tap, mould and ingots), then apart
const OUT = 12, APART = 30, END_OUT = 16;

const screenWhy = 'drawn only in the machine screen: the front halves of the shell slide away like an exploded view';
export const meta = {
  title: 'Smelter, screen cutaway', note: 'The Smelter as its screen shows it: cut open, with its inside and item locators. Never placed in the world.',
  footprint: [3, 3], height: 3, tier: 0,
  ports: [{ id: 'out', kind: 'item', face: 'east', cell: [1, 0] }],
  screen: { anims: ['opening', 'closing', 'open_hot', 'open_cold'], why: screenWhy },
  joints: {
    shell_l: { type: 'free', why: screenWhy },
    shell_r: { type: 'free', why: screenWhy },
    fire_l: { type: 'free', light: true, why: 'the fire seen through the left half of the hatch and the joint round the drum' },
    fire_r: { type: 'free', light: true, why: 'the fire seen through the right half of the hatch, the east stoke hole and the joint' },
    fire: { type: 'free', light: true, why: 'the fire in the stoke holes and the joint round the drum' },
    flames: { type: 'free', light: true, why: 'the glowing coal bed and the flames rising through the flues' },
    bath: { type: 'free', why: 'the molten bath: the screen scales it to the real fill level' },
    crust: { type: 'free', why: 'the bath freezes over when the fire is out' },
    stream: { type: 'free', light: true, why: 'the metal stream from the tap' },
    ingot_hot: { type: 'free', respawn: true, why: 'a fresh cast ingot glows in the mould, then cools' },
    slag_drip: { type: 'free', why: 'slag runs off while the tap pours' },
  },
  lint: { allow: [
    { a: 'chimney#*', b: 'dome_*', check: 'overlap', why: 'the chimney is built into the courses' },
    { a: 'hoop_*', b: 'chimney#*', check: 'overlap', why: 'the band runs round the chimney foot' },
    { a: 'hoop_*', b: 'hatch_*', check: 'overlap', why: 'the hatch frame is bolted over the band' },
    { a: 'coils_*', check: 'thin', why: 'the glow of the fire behind the glass, not a part' },
    { a: 'heat_*', check: 'thin', why: 'the fire showing through the joint, not a part' },
    { a: 'stream', b: 'stream', check: 'thin', why: 'a stream of metal, not a driving part' },
    { a: 'slag_drip', b: 'slag_drip', check: 'thin', why: 'a dribble of slag' },
    { a: 'heat', b: 'heat', check: 'thin', why: 'the fire showing through the joint, not a part' },
    { a: 'firehole_*#2', b: 'firehole_*#2', check: 'thin', why: 'the fire seen in a stoke hole, not a part' },
    { a: 'embers#*', b: 'embers#*', check: 'thin', why: 'the glowing top of the coal, not a part' },
    { a: 'crust', b: 'crust', check: 'thin', why: 'a skin of frozen metal on the bath' },
    { a: 'hoop_*', check: 'thin', why: 'an iron band on a shell half that slides away in the screen, not a driving part' },
    { a: 'hatch_*#5', check: 'thin', why: 'the hatch glass on a shell half, not a driving part' },
  ] },
};

export function build(b, { mat: plainMat }) {
  const M = materials(plainMat);
  const { mat, bricks } = M;

  // ---------------------------------------------------------------- materials of the inside and the cut
  const lining = (d) => d.fill((x, y) => {
    const row = (y / 3) | 0, yy = y % 3, xx = (x + (row & 1 ? 3 : 0)) % 6;
    const soot = hsh(x >> 1, y >> 1, d.seed + 9) < 0.18;
    return ['firebrick', yy === 2 || xx === 5 ? 0 : soot ? 1 : yy === 0 ? 4 : 3];
  });
  // the cut face: a brick cross-section, mortar every course, the firebrick lining on the inner edge with soot on it
  const section = (innerLeft) => (d) => d.fill((x, y) => {
    const fromIn = innerLeft ? x : d.w - 1 - x;
    if (fromIn === 0) return ['firebrick', hsh(x, y, d.seed + 7) < 0.4 ? 0 : 1];
    if (fromIn === 1) return ['firebrick', y % 3 === 2 ? 0 : 3];
    return ['redbrick', y % 4 === 3 || (fromIn + (y >> 2)) % 4 === 0 ? 0 : fromIn === d.w - 1 ? 3 : 2];
  });
  const brickTop = (d) => d.fill((x, y) => ['redbrick', x % 8 === 7 || y % 8 === 7 ? 0 : x % 8 === 0 || y % 8 === 0 ? 4 : 3]);
  const shell = (faces) => mat('redbrick', { side: bricks, top: brickTop, ...Object.fromEntries(Object.entries(faces).map(([f, k]) => [f, k === 'in' ? lining : section(k === 'cutL')])) });
  const fireMat = mat('firebrick', { all: lining });
  const hearthMat = mat('firebrick', { all: lining, up(d) { d.fill((x, y) => { const h = hsh(x >> 1, y >> 1, d.seed); return ['firebrick', x % 6 === 5 || y % 6 === 5 ? 0 : h < 0.25 ? 1 : h < 0.8 ? 3 : 4]; }); } });
  // lumps of coal, black with lit edges, and embers glowing in the gaps between them
  const coalMat = mat('coal', { all(d) { d.fill((x, y) => { const h = hsh(x >> 1, y >> 1, d.seed + 3), g = hsh(x, y, d.seed + 11); return g < 0.1 ? ['redbrick', 1] : ['coal', h < 0.2 ? 4 : h < 0.55 ? 2 : 0]; }); } });
  const emberMat = mat('amber', { all(d) { d.fill((x, y) => ['amber', hsh(x, y, d.seed + 1) < 0.3 ? 4 : hsh(x, y, d.seed + 2) < 0.5 ? 2 : 1]); } }, { clean: true });
  const bathMat = mat('amber', { all(d) { d.fill((x, y) => { const h = hsh(x >> 1, y, d.seed + 4); const edge = Math.min(x, y, d.w - 1 - x, d.h - 1 - y); return ['amber', edge === 0 ? 1 : h < 0.12 ? 3 : 2]; }); } }, { clean: true });
  const sootMat = mat('slag', { all(d) { d.fill((x, y) => ['slag', x === 0 || x === d.w - 1 ? 3 : y === 0 ? 2 : 0]); }, south(d) { d.fill(() => ['slag', 0]); d.rect(1, 1, d.w - 2, 1, 'slag', 2); } });
  // frozen metal: dark iron with the last red heat in the cracks near the rim
  const crustMat = mat('gun', { all(d) { d.fill((x, y) => { const edge = Math.min(x, y, d.w - 1 - x, d.h - 1 - y); const h = hsh(x, y, d.seed + 5); return edge === 0 ? ['gun', 1] : ['gun', h < 0.08 ? 3 : 2]; }); } });
  const flameAt = (k) => mat('amber', { all(d) { d.fill((x, y) => ['amber', Math.max(1, Math.min(4, k - (y > d.h / 2 ? 0 : 1) + (hsh(x, y, d.seed) < 0.2 ? 1 : 0)))]); } }, { clean: true });

  // ---------------------------------------------------------------- the shell as rings: back half stays, front halves open
  b.box('plinth', [-24, 0, -24], [24, 3, 24], M.stoneMat);
  for (const [n, y0, y1, r, w] of LAYERS) {
    const top = n === 'base' ? {} : { down: 'in' };
    b.box(`${n}_back`, [-r, y0, -r], [r, y1, -w], shell({ south: 'in', ...top }));
    b.box(`${n}_wl`, [-r, y0, -w], [-w, y1, 0], shell({ east: 'in', south: 'cutR', ...top }), { hide: ['north'] });
    b.box(`${n}_wr`, [w, y0, -w], [r, y1, 0], shell({ west: 'in', south: 'cutL', ...top }), { hide: ['north'] });
  }
  // the crown ring under the hopper stays whole: the hopper sits on it
  b.box('crown#1', [-5, 35, -5], [5, 37, -2.5], shell({ south: 'in' }));
  b.box('crown#2', [-5, 35, 2.5], [5, 37, 5], shell({ north: 'in' }));
  b.box('crown#3', [-5, 35, -2.5], [-2.5, 37, 2.5], shell({ east: 'in' }), { hide: ['north', 'south'] });
  b.box('crown#4', [2.5, 35, -2.5], [5, 37, 2.5], shell({ west: 'in' }), { hide: ['north', 'south'] });
  for (const [i, [y, r, rh]] of HOOPS.entries()) {
    b.box(`hoop_${i + 1}_back`, [-rh, y, -rh], [rh, y + 1.2, -r], M.bandMat);
    b.box(`hoop_${i + 1}_wl`, [-rh, y, -r], [-r, y + 1.2, 0], M.bandMat, { hide: ['north'] });
    b.box(`hoop_${i + 1}_wr`, [r, y, -r], [rh, y + 1.2, 0], M.bandMat, { hide: ['north'] });
  }

  const half = (side, s) => {
    const X = (a, c) => (s < 0 ? [a, c] : [-c, -a]); // mirror an x range [a, c] given for the left half
    const inner = s < 0 ? 'east' : 'west';
    for (const [n, y0, y1, r, w] of LAYERS) {
      const top = n === 'base' ? {} : { down: 'in' };
      const [fx0, fx1] = X(-r, 0), [sx0, sx1] = X(-r, -w);
      b.box(`${n}_f${side}`, [fx0, y0, w], [fx1, y1, r], shell({ [inner]: s < 0 ? 'cutR' : 'cutL', ...top }), { hide: ['north'] });
      b.box(`${n}_s${side}`, [sx0, y0, 0], [sx1, y1, w], shell({ [inner]: 'in', ...top }), { hide: ['north', 'south'] });
    }
    for (const [i, [y, r, rh]] of HOOPS.entries()) {
      const [fx0, fx1] = X(-rh, 0), [sx0, sx1] = X(-rh, -r);
      b.box(`hoop_${i + 1}_f${side}`, [fx0, y, r], [fx1, y + 1.2, rh], M.bandMat, { hide: ['north'] });
      b.box(`hoop_${i + 1}_s${side}`, [sx0, y, 0], [sx1, y + 1.2, r], M.bandMat, { hide: ['north', 'south'] });
    }
    // the fire hatch, cut down its middle
    const parts = [[-5, 5, 15, -3, 15, 17.4], [-5.5, 15, 15.6, 0, 17.5, 17.2], [-3, 5, 15.6, 0, 7, 17.4], [-3, 13, 15.6, 0, 15, 17.4]];
    parts.forEach(([x0, y0, z0, x1, y1, z1], k) => { const [a, c] = X(x0, Math.min(x1, -0.01)); b.box(`hatch_${side}#${k + 1}`, [a, y0, z0], [c, y1, z1], M.hatchFrame); });
    const [ga, gc] = X(-3, -0.01); b.box(`hatch_${side}#5`, [ga, 7, 15.8], [gc, 13, 16.6], M.glassMat);
    if (s > 0) b.box('firehole_e#1', [15.4, 10.5, 5], [17, 18.5, 12], M.fireholeMat);
    b.group(`fire_${side}`, [0, 10, 16.6], () => {
      b.box(`coils_${side}`, [ga, 7, 16.6], [gc, 13, 16.75], M.coilMat);
      const [ha, hc] = X(-16.06, -0.01);
      b.box(`heat_${side}`, [ha, 12, 0.01], [hc, 13, 16.06], mat('amber', { all(d) { d.fill((x) => ['amber', x % 8 < 5 ? 1 : 2]); } }, { clean: true }), { hide: ['up', 'down', 'north', inner] });
      if (s > 0) b.box('firehole_e#2', [17, 12, 6.25], [17.1, 17, 10.75], M.flameMat);
    });
  };
  b.group('shell_l', [-8, 3, 8], () => half('l', -1));
  b.group('shell_r', [8, 3, 8], () => {
    half('r', 1);
    // the slag spout and pot stand in front of the right half: they go with it
    b.box('slag_spout', [9.5, 14.3, 15.5], [12, 15.8, 21], mat('gun', { up(d) { d.fill((x) => ['crust', x === 0 || x === d.w - 1 ? 2 : 0]); } }));
    b.box('slag_pot', [7.5, 3, 16], [14, 9, 23.8], M.potMat);
    b.box('slag#1', [7.9, 9, 17.9], [13.6, 10.5, 23.4], M.crustMat);
    b.box('slag#2', [8.8, 10.5, 18.8], [12.6, 12, 22.6], M.crustMat);
    b.box('slag#3', [9.6, 12, 19.4], [12, 13.5, 21.8], M.crustMat);
    b.group('slag_drip', [10.75, 14.3, 20.6], () => b.box('slag_drip', [10.25, 13.5, 20.1], [11.25, 14.3, 21.1], M.crustMat));
  });

  // ---------------------------------------------------------------- chimney, hopper (as the world model)
  b.box('chimney#1', [5, 28.01, -14], [11, 45.9, -8], M.brickMat);
  b.box('chimney#2', [4.5, 44.5, -14.5], [11.5, 46, -7.5], M.ironMat);
  b.box('hopper#1', [-4, 37, -4], [4, 44, 4], M.ironMat);
  b.box('hopper#7', [-5, 40, -5], [5, 41, 5], M.ironMat);
  b.box('hopper#2', [-6, 44, -6], [6, 45.5, 6], M.ironMat);
  b.box('hopper#3', [-7, 45.5, -7], [7, 48, -6], M.ironMat);
  b.box('hopper#4', [-7, 45.5, 6], [7, 48, 7], M.ironMat);
  b.box('hopper#5', [-7, 45.5, -6], [-6, 48, 6], M.ironMat);
  b.box('hopper#6', [6, 45.5, -6], [7, 48, 6], M.ironMat);
  b.box('ore#1', [-6, 45.5, -6], [6, 47, 6], M.oreMat);
  b.box('ore#2', [-4, 47, -4], [4, 47.99, 4], M.oreMat);

  // ---------------------------------------------------------------- inside: firebox, hearth, bath, flue
  b.box('floor', [-12, 3.01, -12], [12, 4, 12], hearthMat, { hide: ['down'] });
  b.box('hearth_pier', [-4, 4, -12], [4, 10, -5], fireMat);
  b.box('hearth', [-10, 10, -12], [10, 11.5, 11.5], hearthMat);
  b.box('rim#1', [-9, 11.5, 7], [9, 14.5, 9], fireMat);
  b.box('rim#2', [-9, 11.5, -11], [-7, 14.5, 7], fireMat);
  b.box('rim#3', [7, 11.5, -11], [9, 14.5, -3.5], fireMat);
  b.box('rim#4', [7, 11.5, -1.5], [9, 14.5, 7], fireMat);
  b.box('rim#5', [-7, 11.5, -11], [7, 14.5, -9], fireMat);
  b.box('runner#1', [7, 11.5, -3.5], [12, 12.5, -1.5], M.ironMat);
  b.box('runner#2', [7, 12.5, -3.5], [12, 13.5, -3.3], M.ironMat);
  b.box('runner#3', [7, 12.5, -1.7], [12, 13.5, -1.5], M.ironMat);
  b.box('coal#1', [-12, 4, -4], [-5, 5.5, 10], coalMat);
  b.box('coal#2', [5, 4, -4], [12, 5.5, 10], coalMat);
  b.box('coal#3', [-5, 4, -4], [5, 5, 10], coalMat);
  b.box('flue#1', [3.5, 19.5, -11.49], [10.5, 23.99, -10.5], sootMat);
  b.box('flue#2', [4, 24, -9.49], [10.9, 25, -8.9], M.ironMat);
  b.group('bath', [0, 11.5, 0], () => {
    b.box('bath', [-7, 11.5, -9], [7, 14, 7], bathMat);
    b.group('crust', [0, 14, 0], () => b.box('crust', [-7, 14, -9], [7, 14.4, 7], crustMat));
  });
  b.group('flames', [0, 5.5, 0], () => {
    b.box('embers#1', [-11, 5.5, -2], [-6, 6, 8], emberMat);
    b.box('embers#2', [6, 5.5, -2], [11, 6, 8], emberMat);
    // a stepped flame in each flue: wide and yellow at the coal, narrow and red at the top
    for (const s of [-1, 1]) {
      const x = (a, c) => (s < 0 ? [a, c] : [-c, -a]);
      [[5.51, 9, -11.9, -10.1, -6, 6, 4], [9, 12.4, -11.6, -10.4, -4.5, 4.5, 3], [12.4, 16, -11.3, -10.7, -2.5, 2.5, 2]].forEach(([y0, y1, a, c, z0, z1, k], i) => {
        const [xa, xc] = x(a, c); b.box(`flame_${s < 0 ? 'l' : 'r'}#${i + 1}`, [xa, y0, z0], [xc, y1, z1], flameAt(k));
      });
    }
  });

  // ---------------------------------------------------------------- stoke holes, kept on the back half
  const HOLES = [
    ['w', [-17, 6.5, -10], [-15.4, 14.5, -3], [-17.1, 8, -8.75], [-17, 13, -4.25]],
    ['n', [-3.5, 6.5, -17], [3.5, 14.5, -15.4], [-2.25, 8, -17.1], [2.25, 13, -17]],
  ];
  for (const [s, f, t] of HOLES) b.box(`firehole_${s}#1`, f, t, M.fireholeMat);
  b.group('fire', [0, 12, 0], () => {
    for (const [s, , , f, t] of HOLES) b.box(`firehole_${s}#2`, f, t, M.flameMat);
    b.box('heat', [-16.06, 12, -16.06], [16.06, 13, 0], mat('amber', { all(d) { d.fill((x) => ['amber', x % 8 < 5 ? 1 : 2]); } }, { clean: true }), { hide: ['up', 'down', 'south'] });
  });

  // ---------------------------------------------------------------- EAST: tap (moved behind the cut), mould, output
  b.box('tap#1', [15.5, 7.5, -5], [17.5, 12, -0.01], M.ironMat);
  b.box('tap#2', [16.5, 9, -3.7], [21, 10.2, -1.3], mat('gun', { up(d) { d.fill((x, y) => ['gun', y === 0 || y === d.h - 1 ? 3 : 0]); } }));
  b.group('stream', [20.3, 9, -2.5], () => {
    b.box('stream', [19.8, 5, -3], [20.8, 9, -2], M.amberMat);
    b.box('stream_runner', [7.5, 12.5, -3.2], [12, 12.9, -1.8], M.amberMat);
  });
  b.box('mould', [18, 3, -5], [23.2, 5, 5], M.mouldMat);
  b.group('ingot_hot', [20.4, 4.6, -2.5], () => b.box('ingot_hot', [19, 4.6, -3.8], [21.8, 5.4, -1.2], M.amberMat));
  b.box('ingot#1', [18.5, 3, 6.5], [22.5, 4.5, 10], M.ingotMat);
  b.box('ingot#2', [19, 4.5, 7], [22, 6, 9.5], M.ingotMat);
  b.box('port_out', [23.2, 3, -4], [24, 13, 4], M.outPort);

  // ---------------------------------------------------------------- locators: where the screen draws real items and pins labels
  const LOC = {
    loc_input: [0, 48, 0], loc_melt_1: [-5, 13.9, -5], loc_melt_2: [1, 13.9, -9], loc_melt_3: [5, 13.9, -3],
    loc_fuel: [0, 5.5, 6], loc_fire: [-11.5, 9, 0], loc_bath: [0, 13.9, 6], loc_flue: [7.75, 26, -9],
    loc_mould: [20.4, 5.4, -2.5], loc_output: [20.5, 6, 8.25],
  };
  for (const [name, at] of Object.entries(LOC)) b.group(name, at, () => {});

  // ---------------------------------------------------------------- animation
  const L = 8;
  const hide = [0.02, 0.02, 0.02], show = [1, 1, 1];
  const steady = (n = 13) => ({ scale: [...Array(n).keys()].map((q) => [q * L / (n - 1), q === 0 || q === n - 1 ? show : [0.94 + 0.08 * hsh(q, 1, 5), 0.9 + 0.12 * hsh(q, 2, 5), 1]]) });
  const flicker = { scale: [...Array(17).keys()].map((q) => [q * L / 16, q === 0 || q === 16 ? show : [1, 0.75 + 0.35 * hsh(q, 3, 7), 1]]) };
  const pour = (a, b2) => [[a, hide], [a + 0.25, show], [b2 - 0.25, [1, 1.08, 1]], [b2, hide]];
  const stream = { scale: [[0, hide], ...pour(0.8, 2.6), ...pour(4.8, 6.6), [L, hide]] };
  const ingot = { scale: [[0, hide], [1.2, hide], [2.4, show], [3.8, show], [4.0, hide], [5.2, hide], [6.4, show], [7.8, show], [L, hide]] };
  const drip = { scale: [[0, hide], [1.0, hide], [1.3, show], [2.2, [1, 0.7, 1]], [2.5, hide], [5.0, hide], [5.3, show], [6.2, [1, 0.7, 1]], [6.5, hide], [L, hide]] };
  const on = { scale: [[0, show], [L, show]] };
  const off8 = () => ({ scale: [[0, hide], [L, hide]] });
  const off = { scale: [[0, hide], [1, hide]] }, still = { scale: [[0, show], [1, show]] };
  b.anim('working', L, { fire_l: steady(), fire_r: steady(), fire: on, flames: flicker, bath: on, crust: { scale: [[0, hide], [L, hide]] }, stream, ingot_hot: ingot, slag_drip: drip });
  b.anim('idle', 1, { fire_l: off, fire_r: off, fire: off, flames: off, bath: off, crust: off, stream: off, ingot_hot: off, slag_drip: off });
  // cold: the fire is out and the metal left in the dish has frozen over
  b.anim('blocked', 1, { fire_l: off, fire_r: off, fire: off, flames: off, bath: still, crust: still, stream: off, ingot_hot: off, slag_drip: off });
  const away = (s) => [[0, [0, 0, 0]], [0.45, [0, 0, OUT]], [1, [s * APART, 0, END_OUT]]];
  const back = (s) => [[0, [s * APART, 0, END_OUT]], [0.55, [0, 0, OUT]], [1, [0, 0, 0]]];
  b.anim('opening', 1, { shell_l: { position: away(-1) }, shell_r: { position: away(1) } });
  b.anims[b.anims.length - 1].loop = 'hold';
  b.anim('closing', 1, { shell_l: { position: back(-1) }, shell_r: { position: back(1) }, fire_l: off, fire_r: off });
  b.anims[b.anims.length - 1].loop = 'hold';
  // review poses: the open kiln as the screen shows it, working and gone cold (the mod builds these from machine state)
  const open = (sx) => ({ position: [[0, [sx * APART, 0, END_OUT]], [L, [sx * APART, 0, END_OUT]]] });
  b.anim('open_hot', L, { shell_l: open(-1), shell_r: open(1), fire_l: off8(), fire_r: off8(), fire: on, flames: flicker, bath: on, crust: { scale: [[0, hide], [L, hide]] }, stream, ingot_hot: ingot, slag_drip: drip });
  b.anim('open_cold', 1, { shell_l: { position: [[0, [-APART, 0, END_OUT]], [1, [-APART, 0, END_OUT]]] }, shell_r: { position: [[0, [APART, 0, END_OUT]], [1, [APART, 0, END_OUT]]] }, fire_l: off, fire_r: off, fire: off, flames: off, bath: still, crust: still, stream: off, ingot_hot: off, slag_drip: off });
}
