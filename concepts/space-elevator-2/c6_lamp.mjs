// Lamppost. Lights the ground under it, and beside a quay it reports that quay: three lenses at eye height, one per pile, and a signal arm that rises with the goods.
import { M, box, cone, cyl, bar, lit, metal, only, paint, picture, range, skin, stone, tube, R8 } from './c6_ground_kit.mjs';

const mast = skin((s, c) => { s.fill('cream', 4); for (let y = 0; y < s.h; y++) { const wy = Math.round(c.y1 - y) % 22; if (wy === 0) s.shr(0, y, s.w, 1, -2); if (wy === 1) s.shr(0, y, s.w, 1, 1); } s.shr(0, 0, 1, s.h, 0.8).shr(s.w - 1, 0, 1, s.h, -0.8); for (let k = 0; k < 2; k++) { const y = Math.floor(s.r(k) * (s.h - 6)); s.px(1, y, 'iron', 4).px(1, y + 1, 'rust', 3).px(1, y + 2, 'rust', 4); } });
const enamel = skin((s) => { s.fill('teal', 3); s.shr(0, 0, s.w, 2, 1).shr(0, s.h - 2, s.w, 1, -1.2).rect(0, s.h - 1, s.w, 1, 'cream', 5); s.sh(3, 4, 2).sh(3, 5, 1.4).sh(4, 4, 1); if (s.r(3) < 0.5) s.px(s.w - 4, s.h - 3, 'iron', 2).px(s.w - 3, s.h - 3, 'rust', 3); });
const base = paint('orange', { mean: 30, deco(s) { if (s.side && s.h > 9) { s.shr(0, 3, s.w, 1, -1.6).shr(0, 4, s.w, 1, 1).shr(0, s.h - 4, s.w, 1, -1.6); } } });
const fuses = skin((s) => { s.fill('iron', 1).lift(0, 0, s.w, s.h, -1); for (const i of [0, 1, 2]) s.rect(1, 1 + i * 3, 3, 2, 'cream', 4).px(2, 1 + i * 3, 'brass', 5).px(2, 2 + i * 3, 'brass', 3); });
const door = skin((s, c) => { s.fill('orange', 4).lift(0, 0, s.w, s.h, 1); if (c.face === 'south') s.shr(1, 1, s.w - 2, 1, -1).rect(1, s.h - 4, 3, 2, 'cream', 5).px(2, s.h - 4, 'orange', 3).px(s.w - 2, 4, 'iron', 1); });
const lens = (r) => skin((s) => { const d = r === 'off'; s.fill(d ? 'copper' : 'warm', d ? 1 : 2); s.lift(1, 1, s.w - 2, s.h - 2, 0.8); s.px(0, 0, 'iron', 2).px(s.w - 1, 0, 'iron', 2).px(0, s.h - 1, 'iron', 2).px(s.w - 1, s.h - 1, 'iron', 2); });
const signal = skin((s, c) => { s.fill('iron', 3.4).lift(0, 0, s.w, s.h, 1); if (c.face === 'south') for (const y of [2, 8, 15]) { s.rect(1, y - 0, 5, 5, 'copper', 1).shr(2, y + 1, 2, 1, 1.4); for (const [i, j] of [[1, y], [5, y], [1, y + 4], [5, y + 4]]) s.px(i, j, 'iron', 2); } });
const arm = skin((s) => { s.fill('orange', 4); s.rect(s.w - 6, 0, 2, s.h, 'cream', 6).shr(0, 0, s.w, 1, 1).shr(0, s.h - 1, s.w, 1, -1.4); });

// n names it; quay: true adds the report of the quay; the light hangs over +z
export function lamp(b, n, { h = 80, quay, twin = false } = {}) {
  const o = [0, 0]; box(b, `${n}_slab`, [-8, 0, -8], [8, 4, 8], stone('stone', 4)); box(b, `${n}_step`, [-6.5, 4, -6.5], [6.5, 6, 6.5], M.ironL);
  cyl(b, `${n}_base`, o, 6, 22, 5, base, { ...R8, cap: 'up' }); box(b, `${n}_ring`, [-3.8, 22, -3.8], [3.8, 25, 3.8], M.brass); cyl(b, `${n}_mast`, o, 25, h, 2.6, mast, { ...R8, cap: 'none' });
  // service hatch left ajar: the fuses of the three lenses
  box(b, `${n}_box`, [-2.6, 8, 4.4], [2.6, 19, 6], fuses, only('south', 'east', 'west', 'up')); b.box(`${n}_door`, [-2.6, 8, 5.8], [2.6, 19, 6.6], door, { origin: [-2.6, 8, 6], rotation: [0, -62, 0] });
  const reach = (s) => { const k = s > 0 ? '' : 'b', z = 19 * s;
    bar(b, `${n}_arma${k}`, [0, h - 9, s * 1.5], [0, h + 5, s * 10], 3, 3, M.pole); bar(b, `${n}_armb${k}`, [0, h + 5, s * 9], [0, h + 5.01, s * 20], 3, 3, M.pole); bar(b, `${n}_stay${k}`, [0, h - 22, s * 2], [0, h + 4, s * 13], 1.4, 1.4, M.brass);
    box(b, `${n}_neck${k}`, [-2.4, h - 2, z - 2.4], [2.4, h + 7, z + 2.4], M.brass); cone(b, `${n}_shade${k}`, [0, z], h - 8, h - 1, 9.5, 3, enamel, { sides: 8, t: 1, hide: ['east', 'west', 'up', 'down'], inside: true });
    box(b, `lit_yard_${n}${k}`, [-2.6, h - 10, z - 2.6], [2.6, h - 3, z + 2.6], M.warm, only('down', 'north', 'south', 'east', 'west')); for (const a of [0, 1]) box(b, `${n}_cage${k}${a}`, a ? [-3.6, h - 11.2, z - 0.4] : [-0.4, h - 11.2, z - 3.6], a ? [3.6, h - 4, z + 0.4] : [0.4, h - 4, z + 3.6], cage, only(...(a ? ['north', 'south'] : ['east', 'west'], ['down']).flat())); };
  reach(1); if (twin) reach(-1); box(b, `${n}_top`, [-2, h, -2], [2, h + 4, 2], M.orange);
  if (quay === undefined) return;
  box(b, `${n}_sig`, [-3.6, 33, 2.4], [3.6, 54, 6.6], signal); box(b, `${n}_sigroof`, [-4.6, 54, 1.4], [4.6, 55.4, 9], M.orange);
  for (const j of range(3)) { const y = 35 + j * 6.4; b.group(`${n}_on${j}`, [0, y + 2, 7], () => box(b, `lit_lens${n}${j}`, [-2.5, y - 0.5, 6.6], [2.5, y + 4.5, 7.2], lens('on'), only('south'))); box(b, `${n}_hood${j}`, [-2.8, y + 4.5, 6.6], [2.8, y + 5.4, 9.4], M.ironL, only('up', 'south', 'east', 'west')); }
  // the signal arm: down when the quay is empty, level when it is full
  roll8(b, `${n}_pivot`, [0, h - 14, 3.4]); b.group(`${n}_arm`, [0, h - 14, 4], () => { box(b, `${n}_blade`, [2, h - 16.5, 3.6], [22, h - 11.5, 4.8], arm); box(b, `${n}_tail`, [-7, h - 15.4, 3.6], [2, h - 12.6, 4.8], M.iron); });
}
const cage = skin((s, c) => { s.rect(0, 0, 1, s.h, 'iron', 4).rect(s.w - 1, 0, 1, s.h, 'iron', 4).rect(0, s.h - 1, s.w, 1, 'iron', 4); if (c.face === 'down') s.fill('iron', 3); }, { open: true });
const roll8 = (b, n, [x, y, z]) => box(b, n, [x - 2.5, y - 2.5, z - 2], [x + 2.5, y + 2.5, z + 2.4], M.brass);
