import { LOOK } from './c5_spec.mjs';
// Team livery: swaps the exact colours of the three livery ramps, then writes the name and the emblem in their reserved rectangles.
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const COLORS = {
  orange: ['Orange', ['#5c210c', '#a94313', '#e2691b', '#f38c32', '#ffb964']], teal: ['Bleu-vert', ['#0b3539', '#12605f', '#1b9490', '#35c0b2', '#92eadb']], white: ['Blanc', ['#80868c', '#b1b7bb', '#d8dcde', '#e8ebec', '#fbfcfc']], graphite: ['Graphite', ['#101216', '#20242b', '#343a44', '#4b535f', '#76808d']],
  red: ['Rouge', ['#4a0f12', '#861d1f', '#c03230', '#dc5547', '#f59a85']], gold: ['Or', ['#5a3b0b', '#9a6a14', '#d79c26', '#efc04c', '#fde397']], green: ['Vert', ['#13351a', '#22602c', '#3b9142', '#62b45c', '#a9dd97']], blue: ['Bleu', ['#10244a', '#1b4182', '#2b66bb', '#4f8fdc', '#9cc6f5']], plum: ['Prune', ['#2f1536', '#552560', '#81408c', '#a967b0', '#d7a6d8']], sand: ['Sable', ['#6f6147', '#a19070', '#cdbd9a', '#e0d3b5', '#f3ebd6']],
};
const BASE = { hull: COLORS.white[1], band: COLORS.orange[1], accent: COLORS.teal[1] };
export const EMBLEMS = {
  etoile: ['Étoile', '.....##..........##.........####........####....############.##########...########.....######.....########....###..###...###....###..#........#.'],
  eclair: ['Éclair', '......#####......#####......#####......#####......########...########........####.......####.......####........###........##..........#.........'],
  engrenage: ['Engrenage', '....####.....##.####.##..##########...########..####....#######......######......#######....####..########...##########..##.####.##.....####....'],
  flamme: ['Flamme', '.....#...........##..........###......#.####......######.#...#########...####.####..####..#####.###....####.###....####..###..####....#######...'],
  cristal: ['Cristal', '.....##.........####.......##.###.....##..####....##..####...##...#####..##...#####...##..####....##..####.....##.###.......####.........##.....'],
  coeur: ['Cœur', '..............###..###...##########.####################################.##########...########.....######.......####.........##.................'],
  chat: ['Chat', '.#........#..##......##..###....###..##########.##############..####..####..####..###################..#####.##########...########..............'],
  marteau: ['Marteau', '..########...##########..##########..##########...##.##.##.......##..........##..........##..........##.........####........####................'],
};
// 5x7 column font
const F = { A: '7e1111117e', B: '7f49494936', C: '3e41414122', D: '7f4141221c', E: '7f49494941', F: '7f09090901', G: '3e4149497a', H: '7f0808087f', I: '00417f4100', J: '2040413f01', K: '7f08142241', L: '7f40404040', M: '7f020c027f', N: '7f0408107f', O: '3e4141413e', P: '7f09090906', Q: '3e4151215e', R: '7f09192946', S: '4649494931', T: '01017f0101', U: '3f4040403f', V: '1f2040201f', W: '3f4038403f', X: '6314081463', Y: '0708700807', Z: '6151494543', 0: '3e5149453e', 1: '00427f4000', 2: '4261514946', 3: '2141454b31', 4: '1814127f10', 5: '2745454539', 6: '3c4a494930', 7: '0171090503', 8: '3649494936', 9: '064949291e', '-': '0808080808' };
export const cleanName = (s) => s.normalize('NFD').replace(/[^A-Za-z0-9 -]/g, '').toUpperCase().slice(0, 8);
export function paintLivery(px, W, slots, o) {
  const map = new Map(), to = (k) => COLORS[o[k]]?.[1] || BASE[k];
  for (const k of ['hull', 'band', 'accent']) BASE[k].forEach((c, i) => { const [r, g, b] = hex(c); map.set((r << 16) | (g << 8) | b, hex(to(k)[i])); });
  for (let i = 0; i < px.length; i += 4) { const c = map.get((px[i] << 16) | (px[i + 1] << 8) | px[i + 2]); if (c) { px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; } }
  const put = (s, x, y, c) => { if (x < 0 || y < 0 || x >= s[2] || y >= s[3]) return; const i = ((s[1] + y) * W + s[0] + x) * 4; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255; };
  const wipe = (s, x, y) => { px[((s[1] + y) * W + s[0] + x) * 4 + 3] = 0; }, band = to('band').map(hex), acc = to('accent').map(hex), white = hex('#fbfcfc'), dark = hex('#1c1f25');
  // the long plate takes letters of twice the size, the short one of the small rockets takes them plain
  for (const [n, z] of [[slots.name, 2], [slots.name2, 1]]) { if (!n) continue; const name = cleanName(o.name || ''); for (let y = 0; y < n[3]; y++) for (let x = 0; x < n[2]; x++) LOOK ? wipe(n, x, y) : put(n, x, y, x === 0 || y === 0 ? band[4] : x === n[2] - 1 || y === n[3] - 1 ? band[0] : band[2]);
    const y0 = Math.floor((n[3] - name.length * 8 * z + z) / 2), x0 = Math.floor((n[2] - 5 * z) / 2); [...name].forEach((ch, k) => { const g = F[ch]; if (g) for (let c = 0; c < 5; c++) { const v = parseInt(g.slice(c * 2, c * 2 + 2), 16); for (let r = 0; r < 7; r++) if ((v >> r) & 1) for (let a = 0; a < z; a++) for (let b = 0; b < z; b++) put(n, x0 + c * z + a, y0 + k * 8 * z + r * z + b, LOOK ? dark : white); } }); }
  const art = EMBLEMS[o.emblem]?.[1] || EMBLEMS.etoile[1]; for (const [k, s] of Object.entries(slots)) { if (!k.startsWith('emblem')) continue; const z = s[2] >= 24 ? 2 : 1, m = Math.floor((s[2] - 12 * z) / 2); for (let y = 0; y < s[3]; y++) for (let x = 0; x < s[2]; x++) { const u = Math.floor((x - m) / z), v = Math.floor((y - m) / z), on = u >= 0 && v >= 0 && u < 12 && v < 12 && art[v * 12 + u] === '#'; if (LOOK && !on) wipe(s, x, y); else put(s, x, y, on ? (v < 5 ? acc[3] : acc[2]) : dark); } }
  return px;
}
