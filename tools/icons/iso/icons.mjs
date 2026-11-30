// Isometric UI icons for the website (navbar menu, home stat strip, theme toggle): small Blockbench models,
// 1 texel per model px, painted at icon scale the way vanilla block textures are. Same palette as the
// direction 6 hero (signal orange, gunmetal, copper, warm stone, oak) so the icons sit in the same world.
// Units: px, origin at the footprint centre, y up. The camera sees the south (+z, lit) and east (+x) faces.
import { addRamp, mat, hsh } from '../../pix/pix.mjs';

addRamp('gun', ['#16130f', '#27221d', '#39332c', '#524a41', '#736a5c']);
addRamp('sig', ['#4f1c0b', '#a63d12', '#e0661c', '#f78c2f', '#ffbd5e']);
addRamp('cu', ['#3a170e', '#78341c', '#b4592e', '#d9804a', '#f2b07a']);
addRamp('brass', ['#3a2808', '#6e4e12', '#a87c22', '#d4a63e', '#f2d27a']);
addRamp('stone', ['#232426', '#3c3e41', '#5a5c5f', '#7b7d80', '#a3a5a7']);
addRamp('oak', ['#2a1a0e', '#4a2f18', '#6b4524', '#8c5d33', '#b07d4a']);
addRamp('bark', ['#1a120b', '#2e2014', '#45301d', '#5c4128', '#76553a']);
addRamp('paper', ['#5e5242', '#9c8f78', '#d2c6a8', '#ebe2c8', '#fbf6e8']);
addRamp('leather', ['#240d0a', '#4d1a13', '#74291c', '#98402a', '#bd603c']);
addRamp('skin', ['#4a2a1a', '#8a5638', '#b98260', '#d7a47c', '#efc79c']);
addRamp('hair', ['#170e07', '#2c1b0e', '#432a17', '#5b3a20', '#77502e']);
addRamp('shirt', ['#0d2a2c', '#15474a', '#1f6a6b', '#2d8d8a', '#4fb3aa']);
addRamp('sea', ['#0c2433', '#174560', '#256a8a', '#3f93b0', '#7fc6da']);
addRamp('grass', ['#13260e', '#25471a', '#3c6d27', '#5b9334', '#8bbd52']);
addRamp('sand', ['#5a4526', '#8c6f3e', '#bb9a5c', '#d8bd80', '#efdcaa']);
addRamp('coal', ['#0b0b0d', '#17171a', '#222226', '#303036', '#45454c']);
addRamp('dim', ['#0e1316', '#182126', '#243139', '#33444f', '#4c6370']);
addRamp('amber', ['#5c1c04', '#b4460c', '#ff8a1e', '#ffc24e', '#fff2c4'], null, { glow: true });
addRamp('flame', ['#7a1d02', '#d4500a', '#ff9a1e', '#ffd25a', '#fff6d0'], null, { glow: true });
addRamp('lamp', ['#04240e', '#0c5a24', '#1fb04a', '#5cf07c', '#d4ffdc'], null, { glow: true });

const J = { surface: { jitter: 0.12 } };
// a material that paints its own face design on top of the lit surface
const m = (ramp, fn, o = {}) => mat(ramp, { all: fn }, { ...J, ...o });


// ------------------------------------------------------------------ mods: a machine casing with a brass cog
function mods(b) {
  const casing = m('gun', (d) => {
    const top = d.face === 'up';
    d.rings(0, 0, d.w, d.h, [['gun', 0], ['gun', 3]]);
    if (top) {
      d.inset(3, 3, d.w - 6, d.h - 6, 'gun');
      for (let i = 4; i < d.w - 4; i += 2) d.rect(i, 4, 1, d.h - 8, 'gun', 0);
    } else {
      d.plate(2, 2, d.w - 4, d.h - 4, 'sig');
      for (let x = 3; x < d.w - 3; x++) if (hsh(x, 1, d.seed) < 0.25) d.px(x, d.h - 3, 'sig', 1);
      d.rect(2, d.h - 4, d.w - 4, 1, 'sig', 1);
    }
    for (const [x, y] of [[1, 1], [d.w - 2, 1], [1, d.h - 2], [d.w - 2, d.h - 2]]) d.px(x, y, 'gun', 4);
  });
  b.box('casing', [-7, 0, -7], [7, 14, 7], casing);
  const brass = m('brass', (d) => { d.rings(0, 0, d.w, d.h, [['brass', 1]]); });
  const teeth = m('brass', (d) => { d.rect(0, 0, d.w, d.h, 'brass', 3); d.px(0, 0, 'brass', 4); });
  b.prism('cog', [0, 7, 7.5], 4.2, 1, 'z', brass, 8);
  for (let k = 0; k < 4; k++) b.box(`tooth${k}`, [-6, 6, 7.2], [6, 8, 7.8], teeth, { origin: [0, 7, 7.5], rotation: [0, 0, k * 45 + 22.5] });
  b.box('hub', [-1, 6, 7.5], [1, 8, 8.5], m('gun', (d) => { d.rect(0, 0, d.w, d.h, 'gun', 1); d.px(0, 0, 'gun', 3); }));
  b.box('shaft', [7, 5.5, -1.5], [9, 8.5, 1.5], m('stone', (d) => { if (d.face === 'east') { d.rings(0, 0, d.w, d.h, [['stone', 1]]); d.px(1, 1, 'stone', 4); } else d.rect(0, 1, d.w, 1, 'stone', 4); }));
}

// ------------------------------------------------------------------ stages: three stepped tiers, a beacon core on top
function stages(b) {
  const tier = (ramp, band) => m('stone', (d) => {
    if (d.face === 'up') { d.rings(0, 0, d.w, d.h, [['stone', 4]]); return; }
    d.rect(0, 0, d.w, 1, 'stone', 4);
    d.rect(0, d.h - 1, d.w, 1, 'stone', 0);
    d.rect(0, 1, d.w, 1, band, 3);
    for (let x = 2; x < d.w - 1; x += 4) d.px(x, d.h - 2, 'stone', 1);
  });
  b.box('tier1', [-8, 0, -8], [8, 4, 8], tier('stone', 'cu'));
  b.box('tier2', [-6, 4, -6], [6, 8, 6], tier('stone', 'sig'));
  b.box('tier3', [-4, 8, -4], [4, 12, 4], tier('stone', 'amber'));
  b.box('core', [-1.5, 12, -1.5], [1.5, 16, 1.5], m('amber', (d) => { d.rect(0, 0, d.w, d.h, 'amber', d.face === 'up' ? 4 : 3); d.rect(0, d.h - 1, d.w, 1, 'amber', 2); if (d.face !== 'up') d.px(1, 1, 'amber', 4); }));
}

// ------------------------------------------------------------------ online: a player's head on a plinth, green lamp lit
function online(b) {
  const S = 10; // head size
  const head = m('skin', (d) => {
    const f = d.face;
    if (f === 'up') { d.rect(0, 0, d.w, d.h, 'hair', 2); for (let i = 0; i < 14; i++) d.px(Math.floor(hsh(i, 1, 7) * d.w), Math.floor(hsh(i, 2, 7) * d.h), 'hair', hsh(i, 3, 7) < 0.5 ? 3 : 1); return; }
    d.rect(0, 0, d.w, d.h, 'skin', 2);
    d.rect(0, 0, d.w, 3, 'hair', 2); d.rect(0, 3, d.w, 1, 'hair', 1);
    if (f === 'south') {
      d.px(0, 3, 'hair', 2); d.px(d.w - 1, 3, 'hair', 2);
      d.rect(2, 5, 2, 1, 'paper', 4); d.rect(6, 5, 2, 1, 'paper', 4); d.px(3, 5, 'shirt', 1); d.px(6, 5, 'shirt', 1);
      d.rect(4, 7, 2, 1, 'skin', 1); d.rect(3, 8, 4, 1, 'skin', 0);
      d.rect(0, 4, d.w, 1, 'skin', 3);
    } else if (f === 'east' || f === 'west') {
      d.rect(0, 3, 3, 3, 'hair', 2); d.px(6, 5, 'skin', 1); d.px(6, 6, 'skin', 1);
    } else d.rect(0, 0, d.w, 7, 'hair', 2);
    d.rect(0, d.h - 1, d.w, 1, 'skin', 1);
  });
  b.box('plinth', [-8, 0, -6], [8, 3, 7], m('gun', (d) => { d.rect(0, 0, d.w, 1, 'gun', 4); d.rect(0, d.h - 1, d.w, 1, 'gun', 0); if (d.face === 'up') d.rings(0, 0, d.w, d.h, [['gun', 3]]); }));
  b.box('head', [-S / 2 - 2, 3, -S / 2 + 1], [S / 2 - 2, 3 + S, S / 2 + 1], head);
  const lamp = m('lamp', (d) => { d.rect(0, 0, d.w, d.h, 'lamp', d.face === 'up' ? 4 : 3); d.px(0, 0, 'lamp', 4); d.rect(0, d.h - 1, d.w, 1, 'lamp', 2); });
  b.box('lamp_base', [4, 3, -2], [8, 4, 2], m('gun', (d) => d.rect(0, 0, d.w, d.h, 'gun', 1)));
  b.box('lamp', [4.5, 4, -1.5], [7.5, 7, 1.5], lamp);
}

// ------------------------------------------------------------------ season: a campfire
function season(b) {
  const log = (axis) => m('oak', (d) => {
    const end = (axis === 'x' && (d.face === 'east' || d.face === 'west')) || (axis === 'z' && (d.face === 'south' || d.face === 'north'));
    if (end) { d.rect(0, 0, d.w, d.h, 'oak', 4); d.rings(0, 0, d.w, d.h, [['bark', 3]]); d.px(1, 1, 'oak', 3); return; }
    d.rect(0, 0, d.w, d.h, 'bark', 3); d.rect(0, 0, d.w, 1, 'bark', 4); d.rect(0, d.h - 1, d.w, 1, 'bark', 1);
    for (let i = 0; i < d.w; i++) for (let j = 1; j < d.h - 1; j++) if (hsh(i >> 1, j, d.seed) < 0.28) d.px(i, j, 'bark', 2);
    // char where the logs meet the fire
    for (let i = (d.w >> 1) - 2; i < (d.w >> 1) + 2; i++) d.px(i, d.face === 'up' ? 1 : 0, 'coal', 1);
  });
  b.box('stones', [-8, 0, -8], [8, 1, 8], m('stone', (d) => { d.rect(0, 0, d.w, d.h, 'stone', 2); for (let i = 0; i < d.w; i += 3) d.px(i, 0, 'stone', 4); if (d.face === 'up') d.fill((x, y) => (hsh(x >> 1, y >> 1, 2) < 0.4 ? ['stone', 3] : null)); }));
  b.box('log_x1', [-8, 1, -5], [8, 4, -2], log('x'));
  b.box('log_x2', [-8, 1, 2], [8, 4, 5], log('x'));
  b.box('log_z1', [-5, 4, -8], [-2, 7, 8], log('z'));
  b.box('log_z2', [2, 4, -8], [5, 7, 8], log('z'));
  b.box('embers', [-2, 3, -2], [2, 4, 2], m('amber', (d) => d.fill((x, y) => ['amber', 1 + Math.floor(hsh(x, y, 5) * 3)])));
  const fl = (lo, hi) => m('flame', (d) => { for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) d.px(x, y, 'flame', Math.max(0, Math.round(hi - (hi - lo) * (y / Math.max(1, d.h - 1))) - (x === 0 || x === d.w - 1 ? 1 : 0))); });
  b.box('flame_a', [-2, 4, -2], [2, 11, 2], fl(4, 1));
  b.box('flame_b', [-1, 4, -3], [1, 14, 1], fl(4, 2));
  b.box('flame_c', [-3, 4, 0], [0, 9, 3], fl(3, 1));
  b.box('flame_d', [0, 4, -1], [3, 10, 1], fl(4, 1));
  b.box('flame_tip', [-0.5, 14, -1.5], [0.5, 16, -0.5], fl(3, 3));
}

// ------------------------------------------------------------------ news: a notice board with pinned posts
function news(b) {
  const post = m('oak', (d) => { d.rect(0, 0, 1, d.h, 'oak', 3); d.rect(d.w - 1, 0, 1, d.h, 'oak', 1); });
  b.box('footing', [-8, 0, -4], [8, 2, 4], m('stone', (d) => { d.rect(0, 0, d.w, 1, 'stone', 4); d.rect(0, d.h - 1, d.w, 1, 'stone', 1); if (d.face === 'up') { d.rings(0, 0, d.w, d.h, [['stone', 3]]); for (let x = 3; x < d.w; x += 5) d.rect(x, 1, 1, d.h - 2, 'stone', 1); } }));
  b.box('post_l', [-7.5, 2, -1], [-5.5, 16, 1], post);
  b.box('post_r', [5.5, 2, -1], [7.5, 16, 1], post);
  const board = m('oak', (d) => {
    if (d.face !== 'south') { d.rect(0, 0, d.w, d.h, 'oak', d.face === 'up' ? 4 : 1); return; }
    d.rings(0, 0, d.w, d.h, [['oak', 0], ['oak', 3]]);
    d.rect(2, 2, d.w - 4, d.h - 4, 'cu', 1);
    for (let y = 2; y < d.h - 2; y++) for (let x = 2; x < d.w - 2; x++) if (hsh(x, y, 3) < 0.25) d.px(x, y, 'cu', 0);
    // a big post with an orange headline, two small notes
    d.rect(2, 2, 7, 7, 'paper', 3); d.rect(2, 2, 7, 2, 'sig', 3); d.rect(2, 3, 7, 1, 'sig', 2); d.rect(8, 3, 1, 6, 'paper', 2);
    for (const y of [5, 7]) d.rect(3, y, 4, 1, 'paper', 1);
    d.rect(10, 2, 3, 3, 'paper', 4); d.rect(10, 3, 2, 1, 'paper', 1);
    d.rect(10, 6, 3, 3, 'shirt', 3); d.px(11, 7, 'shirt', 1);
    d.px(5, 2, 'brass', 4); d.px(11, 2, 'leather', 4); d.px(11, 6, 'brass', 4);
  });
  b.box('board', [-7.5, 4, 1], [7.5, 15, 2.5], board);
  b.box('roof', [-8.5, 15, -1.5], [8.5, 16.5, 3.5], m('oak', (d) => { d.rect(0, 0, d.w, 1, 'oak', 4); for (let x = 0; x < d.w; x += 3) d.px(x, d.h - 1, 'oak', 0); }));
}

// ------------------------------------------------------------------ rules: a closed book with an inkwell and quill
function rules(b) {
  b.box('book', [-7, 0, -4], [5, 4, 7], m('leather', (d) => {
    if (d.face === 'up') {
      d.rings(0, 0, d.w, d.h, [['leather', 1]]);
      d.rect(3, 3, d.w - 6, d.h - 6, 'brass', 2); d.rect(4, 4, d.w - 8, d.h - 8, 'leather', 2);
      d.px(d.w / 2 | 0, d.h / 2 | 0, 'brass', 4);
      for (const [x, y] of [[0, 0], [d.w - 1, 0], [0, d.h - 1], [d.w - 1, d.h - 1]]) d.px(x, y, 'brass', 3);
      return;
    }
    if (d.face === 'west') { d.rect(0, 0, d.w, d.h, 'leather', 2); for (let x = 2; x < d.w; x += 3) d.rect(x, 0, 1, d.h, 'leather', 0); return; }
    // page edges between the covers
    d.rect(0, 0, d.w, 1, 'leather', 3); d.rect(0, d.h - 1, d.w, 1, 'leather', 1);
    d.rect(1, 1, d.w - 1, d.h - 2, 'paper', 3); for (let x = 1; x < d.w; x += 2) d.px(x, 2, 'paper', 2);
    d.rect(0, 1, 1, d.h - 2, 'leather', 2);
  }));
  b.box('ribbon', [1, 0.5, 7], [2, 3.5, 7.4], m('sig', (d) => d.rect(0, 0, d.w, d.h, 'sig', 3)));
  b.box('inkwell', [3, 0, -7], [7, 3, -3], m('dim', (d) => { d.rect(0, 0, d.w, 1, 'dim', 4); if (d.face === 'up') { d.rect(1, 1, 2, 2, 'gun', 0); } }));
  b.box('inkneck', [4, 3, -6], [6, 4, -4], m('dim', (d) => d.rect(0, 0, d.w, d.h, 'dim', 3)));
  const feather = m('paper', (d) => { for (let y = 0; y < d.h; y++) d.rect(0, y, d.w, 1, 'paper', y < 2 ? 4 : y > d.h - 3 ? 2 : 3); d.rect(d.w >> 1, 0, 1, d.h, 'paper', 1); });
  b.box('quill', [4.5, 3, -5.5], [5.5, 14, -4.5], m('paper', (d) => d.rect(0, 0, d.w, d.h, 'paper', 1)), { origin: [5, 3, -5], rotation: [0, 0, -22.5] });
  b.box('vane', [3.5, 8, -5.5], [6.5, 15, -4.5], feather, { origin: [5, 3, -5], rotation: [0, 0, -22.5] });
}

// ------------------------------------------------------------------ map: a map table with a red pin
function map(b) {
  b.box('table', [-8, 4, -8], [8, 7, 8], m('oak', (d) => { d.rect(0, 0, d.w, 1, 'oak', 4); d.rect(0, d.h - 1, d.w, 1, 'oak', 0); for (let x = 3; x < d.w; x += 5) d.px(x, 1, 'oak', 1); }));
  const leg = m('oak', (d) => { d.rect(0, 0, 1, d.h, 'oak', 3); d.rect(d.w - 1, 0, 1, d.h, 'oak', 1); });
  for (const [x, z] of [[-7, -7], [5, -7], [-7, 5], [5, 5]]) b.box('leg', [x, 0, z], [x + 2, 4, z + 2], leg);
  b.box('map', [-7, 7, -7], [7, 7.5, 7], m('paper', (d) => {
    if (d.face !== 'up') { d.rect(0, 0, d.w, d.h, 'paper', 2); return; }
    const land = (x, y) => { const cx = x - 6.5, cy = y - 6.5; return Math.hypot(cx * 1.1, cy) + 2.4 * hsh(x >> 1, y >> 1, 9) < 6.2 && !(x > 9 && y < 5); };
    d.fill((x, y) => {
      if (x === 0 || y === 0 || x === d.w - 1 || y === d.h - 1) return ['paper', 2];
      if (!land(x, y)) return ['sea', (x + y) % 5 === 0 ? 3 : 2];
      if (!land(x - 1, y) || !land(x, y - 1) || !land(x + 1, y) || !land(x, y + 1)) return ['sand', 3];
      return ['grass', hsh(x, y, 4) < 0.3 ? 3 : 2];
    });
    // the trail to the pin
    for (const [x, y] of [[3, 9], [4, 8], [5, 8], [6, 7], [7, 6]]) d.px(x, y, 'leather', 3);
  }));
  b.box('pin', [1, 7.5, -0.5], [2, 13, 0.5], m('stone', (d) => d.rect(0, 0, d.w, d.h, 'stone', 4)));
  b.box('flag', [2, 10, -0.25], [6, 13, 0.25], m('sig', (d) => { d.rect(0, 0, d.w, d.h, 'sig', 3); d.rect(0, d.h - 1, d.w, 1, 'sig', 1); d.px(0, 0, 'sig', 4); }));
}

// ------------------------------------------------------------------ theme toggle: an iron lantern, lit or out
function lantern(b, lit) {
  const iron = m('gun', (d) => { d.rect(0, 0, d.w, 1, 'gun', 4); if (d.w > 2) d.rect(0, d.h - 1, d.w, 1, 'gun', 0); });
  b.box('base', [-5, 0, -5], [5, 2, 5], iron);
  const glass = m(lit ? 'amber' : 'dim', (d) => {
    if (d.face === 'up' || d.face === 'down') return;
    const r = lit ? 'amber' : 'dim';
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) {
      const cx = Math.abs(x - (d.w - 1) / 2), t = y / (d.h - 1);
      let k = lit ? (cx < 1.6 && t > 0.3 ? 4 : cx < 2.6 && t > 0.15 ? 3 : 2) : 2;
      if (!lit && (x === y - 1 || x === y - 2) && x < 4) k = 4; // a cold reflection streak
      if (!lit && t > 0.75) k = 1; // soot settled at the bottom
      d.px(x, y, r, k);
    }
    // the frame bars across the pane
    d.rect(0, 0, d.w, 1, 'gun', 3); d.rect(0, d.h - 1, d.w, 1, 'gun', 1);
    d.rect((d.w >> 1), 0, 1, d.h, 'gun', 2);
  });
  b.box('pane', [-4, 2, -4], [4, 10, 4], glass);
  const post = m('gun', (d) => { d.rect(0, 0, 1, d.h, 'gun', 3); });
  for (const [x, z] of [[-5, -5], [4, -5], [-5, 4], [4, 4]]) b.box('post', [x, 2, z], [x + 1, 10, z + 1], post);
  b.box('cap', [-5, 10, -5], [5, 12, 5], m('gun', (d) => { d.rect(0, 0, d.w, 1, 'gun', 4); if (d.face === 'up') d.rings(0, 0, d.w, d.h, [['gun', 3]]); }));
  b.box('roof', [-3, 12, -3], [3, 14, 3], m('gun', (d) => { d.rect(0, 0, d.w, 1, 'gun', 4); for (let x = 1; x < d.w; x += 2) d.px(x, d.h - 1, 'gun', 1); }));
  b.box('knob', [-1, 14, -1], [1, 15, 1], iron);
  // the handle loop over the top
  b.box('handle_l', [-3, 14, -0.5], [-2, 17, 0.5], post);
  b.box('handle_r', [2, 14, -0.5], [3, 17, 0.5], post);
  b.box('handle_t', [-3, 17, -0.5], [3, 18, 0.5], iron);
}

// ------------------------------------------------------------------ badges: a brass trophy cup on a gunmetal plinth
function badges(b) {
  b.box('plinth', [-6, 0, -6], [6, 3, 6], m('gun', (d) => {
    d.rect(0, 0, d.w, 1, 'gun', 4); d.rect(0, d.h - 1, d.w, 1, 'gun', 0);
    if (d.face === 'up') { d.rings(0, 0, d.w, d.h, [['gun', 3]]); return; }
    d.rect(3, 1, d.w - 6, 1, 'brass', 3);
  }));
  b.box('step', [-4, 3, -4], [4, 4, 4], m('gun', (d) => { d.rect(0, 0, d.w, d.h, 'gun', 2); d.rect(0, 0, d.w, 1, 'gun', 4); }));
  const metal = (hi) => m('brass', (d) => {
    d.rect(0, 0, d.w, d.h, 'brass', 2);
    if (d.face === 'up') { d.rings(0, 0, d.w, d.h, [['brass', 3]]); return; }
    d.rect(0, 0, d.w, 1, 'brass', hi);
    d.rect(1, 1, 1, d.h - 1, 'brass', 4);
    d.rect(d.w - 1, 0, 1, d.h, 'brass', 1);
  });
  b.box('stem', [-1, 4, -1], [1, 8, 1], metal(3));
  b.box('foot', [-2.5, 7, -2.5], [2.5, 8, 2.5], metal(3));
  b.box('cup_low', [-3.5, 8, -3.5], [3.5, 10, 3.5], metal(3));
  b.box('cup', [-5, 10, -5], [5, 16, 5], m('brass', (d) => {
    if (d.face === 'up') { d.rect(0, 0, d.w, d.h, 'brass', 0); d.rings(0, 0, d.w, d.h, [['brass', 4], ['brass', 2]]); return; }
    d.rect(0, 0, d.w, d.h, 'brass', 2);
    d.rect(0, 0, d.w, 1, 'brass', 4);
    d.rect(1, 1, 1, d.h - 2, 'brass', 4);
    d.rect(d.w - 2, 1, 1, d.h - 1, 'brass', 1);
    if (d.face === 'south') {
      // an orange hexagonal emblem with a light core, the site's badge shape
      d.rect(3, 2, 4, 3, 'sig', 3); d.rect(4, 1, 2, 5, 'sig', 3); d.rect(4, 3, 2, 1, 'amber', 4); d.px(3, 2, 'sig', 4);
    }
  }));
  const handle = metal(4);
  // loops on the east and west sides; the camera sees the east one whole and the tip of the west one
  for (const side of [-1, 1]) {
    const inner = side * 5, outer = side * 8;
    const [x0, x1] = side < 0 ? [outer, inner] : [inner, outer];
    b.box('handle_top', [x0, 14, -1.5], [x1, 15.5, 1.5], handle);
    b.box('handle_side', side < 0 ? [outer, 10.5, -1.5] : [outer - 1.5, 10.5, -1.5], side < 0 ? [outer + 1.5, 15.5, 1.5] : [outer, 15.5, 1.5], handle);
    b.box('handle_low', [x0, 10.5, -1.5], [x1, 12, 1.5], handle);
  }
}

export const ICONS = {
  mods: { build: mods, title: 'Mods: a machine casing with a brass cog' },
  stages: { build: stages, title: 'Stages: three stepped tiers with a glowing core' },
  online: { build: online, title: 'Online: a player head beside a lit green lamp' },
  season: { build: season, title: 'Season: a campfire' },
  news: { build: news, title: 'News: a notice board' },
  rules: { build: rules, title: 'Rules: a closed book, inkwell and quill' },
  map: { build: map, title: 'Map: a map table with a red pin' },
  badges: { build: badges, title: 'Badges: a brass trophy cup on a gunmetal plinth' },
  lantern_lit: { build: (b) => lantern(b, true), title: 'Theme light: a lit lantern' },
  lantern_out: { build: (b) => lantern(b, false), title: 'Theme dark: a lantern that is out' },
};

