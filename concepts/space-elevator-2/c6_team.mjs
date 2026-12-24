// Three ways for the rocket to wear a team's colours, off unless asked for: node c5_build.mjs --team bands,pennant,plate
// One grey texture serves every team. A cube named team_* is multiplied by the team's colour, a cube named ink_* by cream or
// dark, whichever reads on that colour. In the mod both are vertex colours, so a new colour costs no texture.
import { addRamp } from '../../tools/pix/pix.mjs';
import { mk, bar, steel, beam, plate, range } from './c6_kit.mjs';
import { PAD, RS, TOWER, GZ, GM } from './c5_spec.mjs';
import { bolt } from './c6_skins.mjs';

addRamp('tem', ['#6c6e76', '#a4a5a8', '#d2d2d0', '#eaeae7', '#ffffff']);
const asked = process.argv.includes('--team') ? process.argv[process.argv.indexOf('--team') + 1].split(',') : [], WAYS = ['bands', 'pennant', 'plate'];
for (const w of asked) if (!WAYS.includes(w)) throw new Error(`--team ${w}: the ways are ${WAYS.join(', ')}`);
export const way = Object.fromEntries(WAYS.map((w) => [w, asked.includes(w)]));
// name and ramp of an enamelled part, once the bands are in the team's colour
export const coat = (name, ramp, kind = 'team') => (way.bands ? [`${kind}_${name}`, 'tem'] : [name, ramp]);

const GEAR = ['....####....', '.##.####.##.', '.##########.', '..########..', '####....####', '###......###', '###......###', '####....####', '..########..', '.##########.', '.##.####.##.', '....####....'];
// a mark cut out of the plate that carries it: the mod draws the team's own emblem or letters in the same rectangle
const emblem = (z) => mk((d) => { const m = (d.w - 12 * z) >> 1, n = (d.h - 12 * z) >> 1; d.fill((x, y) => { const c = GEAR[Math.floor((y - n) / z)]?.[Math.floor((x - m) / z)]; return c === '#' ? ['tem', 3] : null; }); });
const nothing = mk((d) => d.p(0, 0, 'tem', 2)), bare = mk((d) => { d.relief(0, 0, d.w, d.h, 'tem', 3); if (d.side && d.w > 9) for (const x of [2, d.w - 3]) for (const y of [2, d.h - 4]) bolt(d, x, y, 'tem'); });
// heavy cloth: folds that fall from the rings of the spar and spread towards the foot
const cloth = (n) => mk((d) => d.fill((x, y) => { if (!d.side || d.w < 6) return ['tem', 2]; const u = (x + n * 5 + Math.round(Math.sin((y + n * 60) / 26) * 2)) % 19; if (x === 0 || x === d.w - 1) return ['tem', 1]; return ['tem', u < 2 ? 4 : u < 7 ? 3 : u < 13 ? 2 : u < 17 ? 1 : 2]; }));

const W = 62, X0 = 92;
// hung from the tower's head, so that it flies above the boosters at every level, and far enough out to clear the floodlights
export function pennant(b) {
  const z = GZ - 8, y = TOWER + 1, x1 = X0 + W, EDGE = 5, E = [[X0, X0 + EDGE], [x1 - EDGE, x1]];
  b.box('pn_spar', [GM + 11, y, z - 3], [x1 + 6, y + 6, z + 3], beam('gun', { s: 26, solid: 1 }), { hide: ['west'] }); b.box('pn_knob', [x1 + 6, y - 1.5, z - 4.5], [x1 + 11, y + 7.5, z + 4.5], steel('brx'), { hide: ['west'] });
  b.box('pn_foot', [GM - 6, y - 72, z - 11], [GM + 2, y - 58, z - 3], plate('sig'), {}); bar(b, 'pn_stay', [GM + 1, y - 66, z - 7], [X0 + 20, y + 1, z - 5.6], 4, 4, steel('stm'));
  for (const i of range(5)) b.box(`pn_ring${i}`, [X0 + 3 + i * ((W - 10) / 4), y - 5, z - 4], [X0 + 7 + i * ((W - 10) / 4), y + 7.5, z + 4], steel('brx'), {});
  // the border in the second colour keeps a black pennant off the night and a white one off the clouds
  const cut = (n, x, w, top, h, m) => b.box(n, [x, y - top - h, z - 0.8], [w, y - top, z + 0.8], m, { hide: ['up'] });
  cut('ink_pn_hem', X0, x1, 3, 9, cloth(0)); E.forEach(([p, q], i) => cut(`ink_pn_edge${i}`, p, q, 12, 192, cloth(1)));
  cut('team_pn0', X0 + EDGE, x1 - EDGE, 12, 174, cloth(0)); cut('ink_pn_stripe', X0 + EDGE, x1 - EDGE, 186, 9, cloth(4)); cut('team_pn1', X0 + EDGE, x1 - EDGE, 195, 9, cloth(0));
  // swallow tail: two points, stepped like the texels
  for (const s of range(6)) for (const e of [0, 1]) { const w = (W / 2) * (1 - (s + 0.4) / 6.4), t = 204 + s * 7.6, k = Math.min(EDGE, w); cut(`ink_pn_tail${s}${e}`, e ? x1 - k : X0, e ? x1 : X0 + k, t, 7.6, cloth(1)); if (w > EDGE + 1) cut(`team_pn_tail${s}${e}`, e ? x1 - w : X0 + EDGE, e ? x1 - EDGE : X0 + w, t, 7.6, cloth(0)); }
  for (const [k, f, a] of [['', 'south', 0.8], ['b', 'north', -1.5]]) b.box(`ink_pennant${k}`, [X0 + 7, y - 126, z + a], [X0 + 55, y - 78, z + a + 0.7], emblem(4), { hide: ['north', 'south', 'east', 'west', 'up', 'down'].filter((q) => q !== f) });
}
// The board at the foot of the cargo doors. Goes in sg_inter, which rises with the doors, and in sg_cap for the first rocket, which has no open bay.
export function board(b, n = '', lo = PAD + 190) {
  const hi = lo + 32, w = 30, z = RS + 4;
  for (const s of [-1, 1]) for (const y of [lo + 5, hi - 10]) b.box(`tb_arm${n}${s}${y}`, [s * 17 - 2.5, y, RS - 8], [s * 17 + 2.5, y + 5, z], steel('stm'), { hide: ['north', 'south'] });
  // cheeks and lids close it against the hull: a housing, not a sign on two hooks
  for (const s of [-1, 1]) b.box(`tb_cheek${n}${s}`, [s * (w - 2), lo, 27], [s * (w + 1), hi, z], plate('irn'), { hide: ['north', 'south'] });
  for (const [k, y] of [['a', lo - 1.5], ['b', hi - 1.5]]) b.box(`tb_lid${n}${k}`, [-w - 1.5, y, 31], [w + 1.5, y + 3, z], plate('irn'), { hide: ['north', 'south'] });
  b.box(`tb_back${n}`, [-w - 2, lo - 2, z], [w + 2, hi + 2, z + 2], steel('brx')); b.box(`team_board${n}`, [-w, lo, z + 2], [w, hi, z + 3], bare, { hide: ['north'] });
  b.box(`ink_letters${n}`, [-w + 1, lo + 1, z + 3], [w - 1, hi - 1, z + 3.6], nothing, { hide: ['north', 'up', 'down', 'east', 'west'] });
}
// the plates kept blank until now: any of the three ways gives them the team's skin and its mark
export const blank = (name, skin) => (asked.length ? [`team_${name}`, bare] : [`decal_${name}`, skin]);
export const mark = (b, name, from, to, z) => { if (asked.length) b.box(`ink_${name}`, from, to, z ? emblem(z) : nothing, { hide: ['north', 'up', 'down', 'east', 'west'] }); };
