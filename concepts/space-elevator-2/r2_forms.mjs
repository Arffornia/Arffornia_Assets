// What makes each of the four shapes: section, metals, tank, head, booster. Heights in px above the pad come from the levels in c5_spec.mjs.
import { plate, beam, steel, tube, lamp, range } from './c6_kit.mjs';
import { RS } from './c5_spec.mjs';
import { band, tiles, lattice, quilt } from './c6_skins.mjs';
import { blocks, worn, foamRib, panes, swept } from './r2_skins.mjs';
import { wall, slope, edges, at } from './r2_form.mjs';

const o = [0, 0], R = RS, UD = ['up', 'down'], back = (front, rear = tiles) => (i) => (i >= 3 && i <= 5 ? rear : front), mix = (a, b, u) => a + (b - a) * u;
const iron = blocks('iro', { s: 32, noise: 0.02, plan: ['hatch', 'vent', 'gauge'], rare: 0.2 }), slate = blocks('slt', { plan: ['vent', 'cross', 'dent'], rare: 0.22 }), copper = blocks('cpr', { plan: ['hatch', 'vent', 'dent'], rare: 0.14 }), orange = worn(blocks('bnd', { s: 32, noise: 0.02, plan: ['vent', 'hatch'], rare: 0.14 })), steelDark = blocks('slt', { s: 32, noise: 0.02, plan: ['vent', 'hatch'], rare: 0.14 }), white = blocks('hul', { k: 2, s: 32, noise: 0.02, plan: ['hatch', 'vent'], rare: 0.14 });
const ring = (r) => band(r, 1), gun = beam('gun', { s: 32, solid: 1 }), eyeO = panes('bnd');
// joints every six blocks from the foot up: the same stretch of tank is then the same picture at every level
const joints = (y0, y1, gap = 96) => { const l = []; for (let y = y0 + gap; y < y1 - gap * 0.4; y += gap) l.push(y); return l; };
const stretch = (b, k, n, y0, y1, W, m, gap = 96) => { const l = [y0, ...joints(y0, y1, gap), y1]; for (const i of range(l.length - 1)) wall(b, k, `${n}${i}_`, o, l[i], l[i + 1], W, m); };
// a short mast with its lamp: the last thing on every head
const mast = (b, n, y, h) => { b.box(`${n}mast`, [-2, y, -2], [2, y + h, 2], tube('alu', { s: 14 }), { hide: ['down'] }); b.box(`lit_red_${n}`, [-2.6, y + h, -2.6], [2.6, y + h + 4, 2.6], lamp('lampR'), { hide: ['down'] }); };
// a blunt head: a cut cone under a flat lid, never wider than the tube
const bluntCap = (W1, lid, skin) => (b, n, c, s, w) => { void s; const y = 336 + 304; wall(b, 'o', `${n}r`, c, y, y + 6, w + 1, ring(lid), 'both'); slope(b, 'o', `${n}a`, c, y + 6, y + 24, w - 0.5, W1, skin); wall(b, 'o', `${n}b`, c, y + 23.5, y + 28, W1 + 1.2, ring(lid), 'both'); };

export const FORMS = {
  // straight from the first rocket: iron plates, orange beams, a blunt nose cut in eight, a lit cabin all round
  heritage: { kind: 'o', grid: 'alu', gridFrame: 'bnd', buttress: beam('bnd', { s: 24, solid: 1 }), foot: { w0: 46.8, w1: 45, skin: slate, band: ring('bnd') },
    hold: { skin: back(iron), door: 'bnd', frame: 'gun', collar: ring('bnd'), fore: back(iron), eye: eyeO },
    tank(b, n, i, y0, y1) { wall(b, 'o', `${n}w`, o, y0, y0 + (y1 - y0) * 0.45, R, back(iron)); const m = y0 + (y1 - y0) * 0.45; wall(b, 'o', `${n}o`, o, m, y1, R, back(orange)); wall(b, 'o', `${n}oh`, o, m - 4, m + 4, R + 2.4, ring('gun'), 'both'); edges(b, 'o', `${n}e`, o, y0, y1, R, 6, 1.4, beam('gun', { s: 48, solid: 1 })); 
      // four strapped flasks stand round the tank
      const f = y0 + 30, g = m - 12 + [0, 0, 26, 60][i]; for (const a of i ? [45, 125, 235, 315] : [45, 315]) { at(b, `${n}flask${a}`, o, a, -7, 7, f, g, 43, 58, blocks('iro', { s: 14, noise: 0.02 }), ['north']); at(b, `${n}flaskw${a}`, o, a, -9.5, 9.5, f + 3, g - 3, 45.5, 55.5, blocks('iro', { s: 20, noise: 0.02 }), ['north', ...UD]); for (const y of [f + 10, g - 16]) at(b, `${n}strap${a}${y | 0}`, o, a, -10.5, 10.5, y, y + 6, 43, 59.2, beam('gun', { s: 24 }), ['north']); } },
    head(b, n, i, y0, y1) { const H = y1 - y0 - 18, y = (u) => y0 + 34 + u * (H - 34); wall(b, 'o', `${n}win`, o, y0, y0 + 24, R - 2, (q) => (q >= 3 && q <= 5 ? tiles : q % 2 ? orange : panes('slt'))); wall(b, 'o', `${n}brow`, o, y0 + 24, y0 + 34, R + 3, ring('bnd'), 'both');
      if (i > 1) { slope(b, 'o', `${n}s0`, o, y(0), y(0.3), R, R - 3, back(iron)); wall(b, 'o', `${n}r0`, o, y(0.3) - 3, y(0.3) + 4, R - 0.6, ring('gun'), 'both'); slope(b, 'o', `${n}s1`, o, y(0.3), y(0.68), R - 3, 31, back(iron)); } else slope(b, 'o', `${n}s1`, o, y(0), y(0.55), R, 32, back(iron));
      const m = i > 1 ? 0.68 : 0.55; wall(b, 'o', `${n}r1`, o, y(m) - 3, y(m) + 5, 34, ring('bnd'), 'both'); slope(b, 'o', `${n}s2`, o, y(m), y(0.9), 31, 17, orange); wall(b, 'o', `${n}cap`, o, y(0.9) - 1, y(1), 15, slate, 'up'); mast(b, n, y(1), 14); },
    booster: { kind: 'o', skin: back(iron), edge: beam('bnd', { s: 48, solid: 1 }), band: ring('gun'), foot: slate, top: orange, cap: bluntCap(15, 'gun', iron), lampY: 332 } },
  // a square dart: dark foot, one checkered belt, orange shoulders, one unbroken taper to a blunt tip, four broad fins
  forge: { kind: 'q', fins: true, grid: 'bnd', gridFrame: 'slt', buttress: gun, foot: { w0: 46.8, w1: 45, skin: slate, band: ring('bnd') },
    hold: { skin: back(white), door: 'bnd', frame: 'iro', collar: ring('cpr'), fore: back(steelDark), eye: panes('gun') },
    tank(b, n, i, y0, y1) { const h1 = y0 + (y1 - y0) * 0.34, h2 = y0 + (y1 - y0) * 0.6, quart = (k) => (q) => (((q + 1) >> 1) + k) % 2 ? white : steelDark; wall(b, 'q', `${n}w0`, o, y0, h1, R, steelDark); wall(b, 'q', `${n}w1`, o, h1, h2, R, quart(1)); wall(b, 'q', `${n}w2`, o, h2, y1, R, back(orange)); for (const y of [h1, h2]) wall(b, 'q', `${n}h${y | 0}`, o, y - 3, y + 3, R + 1.8, ring('cpr'), 'both');
      const h = [150, 150, 176, 190][i]; for (const a of [45, 125, 235, 315]) for (const [j, r0, r1, l0, u] of [[0, a % 90 ? 40 : 38, 56, 0, 1], [1, 56, 69, 0, 0.74], [2, 69, 80, 0, 0.46]]) at(b, `${n}fin${a}${j}`, o, a, -4 + j * 0.4, 4 - j * 0.4, y0 - 30 + l0 * h, y0 - 30 + u * h, r0, r1, j === 1 ? steelDark : orange, ['north']); },
    head(b, n, i, y0, y1) { const H = y1 - y0 - 18, y = (u) => y0 + u * H, st = [[0, 0.4, R, 41], [0.4, 0.78, 41, 30], [0.78, 1, 30, 17]]; st.forEach(([u, v, a, c], j) => { slope(b, 'q', `${n}s${j}`, o, y(u), y(v), a, c, [back(orange), back(white), steelDark][j]); if (j < 2) wall(b, 'q', `${n}r${j}`, o, y(v) - 3, y(v) + 3, c + 1.4, ring('cpr'), 'both'); });
      const th = Math.atan2(11, 0.38 * H), Y = y(0.47); b.box(`${n}glass`, [-14, Y, 37.2], [14, Y + 17, 40.7], panes('cpr'), { origin: [0, Y, 39], rotation: [(-th * 180) / Math.PI, 0, 0], hide: ['north'] }); wall(b, 'q', `${n}cap`, o, y(1) - 1, y(1) + 6, 17.5, slate, 'up'); mast(b, n, y(1) + 6, 12); },
    booster: { kind: 'q', skin: (q) => (q % 2 ? slate : white), edge: beam('gun', { s: 40 }), band: ring('cpr'), foot: slate, top: steelDark, pipe: 'cop', cap(b, n, c, s, w) { void s; wall(b, 'q', `${n}a`, c, 640, 646, w + 1, ring('cpr'), 'both'); slope(b, 'q', `${n}s`, c, 646, 666, w - 0.5, 13, orange); wall(b, 'q', `${n}b`, c, 665, 669, 14, ring('gun'), 'both'); }, lampY: 333 } },
  // a ship with wings: four big tail fins, two broad flaps, a nose that leans back over a windscreen, dark tiles under it
  navette: { kind: 'o', fins: true, grid: 'alu', gridFrame: 'slt', buttress: gun, foot: { w0: 46.8, w1: 45, skin: slate, band: ring('bnd') },
    hold: { skin: (i) => (i === 2 || i === 6 ? iron : tiles), door: 'bnd', frame: 'slt', collar: ring('slt'), fore: (i) => (i === 0 || i === 1 || i === 7 ? white : tiles), eye: panes('slt') },
    tank(b, n, i, y0, y1) { const stripe = (q) => (q === 0 ? white : q === 1 || q === 7 ? orange : q === 2 || q === 6 ? iron : tiles); stretch(b, 'o', `${n}w`, y0, y1, R, stripe, 112); for (const y of joints(y0, y1, 112)) wall(b, 'o', `${n}h${y}`, o, y - 4, y + 4, R + 2, ring('slt'), 'both');
      // swept fins, four steps each, the last one in the colour of the team
      const h = [0, 118, 150, 176, 176][i + 1]; for (const a of [45, 125, 235, 315]) for (const [j, r0, r1, l, u] of [[0, 43, 54, 0, 1], [1, 54, 64, 0, 0.78], [2, 64, 73, 0, 0.56], [3, 73, 80, 0.04, 0.38]]) at(b, `${n}fin${a}${j}`, o, a, -3.5 + j * 0.3, 3.5 - j * 0.3, y0 - 30 + l * h, y0 - 30 + u * h, r0, r1, j === 3 ? band('bnd', 2) : j === 2 ? slate : tiles, ['north']); },
    head(b, n, i, y0, y1) { const H = y1 - y0 - 6, y = (u) => y0 + u * H, z = [0, -3, -10, -16], W = [R, 41, 30, 11], u = [0, 0.3, 0.72, 1], skin = (j) => (q) => (q === 0 || q === 1 || q === 7 ? (j === 2 || (j === 0 && q !== 0) ? orange : white) : q === 4 && j !== 1 ? steelDark : j === 2 ? slate : tiles);
      range(3).forEach((j) => slope(b, 'o', `${n}s${j}`, [0, z[j]], y(u[j]), y(u[j + 1]), W[j], W[j + 1], skin(j), [0, z[j + 1] - z[j]])); wall(b, 'o', `${n}tip`, [0, z[3]], y(1) - 1, y(1) + 5, 9.5, slate, 'up');
      // windscreen: three panes that lie on the slope, under a brow
      for (const a of [-45, 0, 45]) { const th = Math.atan2(41 - 30 + (a ? 5 : 7), H * 0.42), w = a ? 11 : 14, Y = y(0.36); b.box(`${n}glass${a}`, [-w, Y, 39.4 - (a ? 1.4 : 0) - 2], [w, Y + 22, 39.4 - (a ? 1.4 : 0) + 2.2], panes('slt'), { origin: [0, Y, 39 - (a ? 1.4 : 0)], rotation: [(-th * 180) / Math.PI, a, 0], hide: ['north'] }); }
      wall(b, 'o', `${n}hoop`, [0, -10], y(0.72) - 3, y(0.72) + 4, 32, ring('bnd'), 'both'); wall(b, 'o', `${n}hoop0`, [0, -3], y(0.3) - 3, y(0.3) + 3, 42.4, ring('slt'), 'both'); },
    flap(b, s) { const X0 = s * 54, X1 = s * 104, Y = 336 + 366; b.box(`flap${s}`, [X0, Y, -5.5], [X1, Y + 74, 0.5], swept(steelDark, 74, 24, s), { hide: ['up', 'east', 'west'] }); b.box(`flap_edge${s}`, [X0 - (s > 0 ? 0 : 71), Y + 72, -6.7], [X0 + (s > 0 ? 71 : 0), Y + 77, 1.7], beam('bnd', { s: 32, solid: 1 }), { origin: [X0, Y + 74, -2.5], rotation: [0, 0, -s * 45] }); b.box(`flap_tip${s}`, [s * 102, Y, -6.6], [s * 107, Y + 25, 1.6], beam('bnd', { s: 32, solid: 1 })); },
    booster: { kind: 'o', skin: (q) => (q % 4 === 0 ? orange : q % 2 ? white : slate), edge: gun, band: ring('slt'), foot: slate, top: slate, flare: 1, cap: bluntCap(14, 'bnd', iron), lampY: 332 } },
  // one great orange tank, an open truss on top of it, a wider iron head with a glazed bridge
  citerne: { kind: 'o', tankW: 40, grid: 'gun', gridFrame: 'bnd', buttress: beam('slt', { s: 24, solid: 1 }), foot: { w0: 46.8, w1: 45, skin: slate, band: ring('gun') },
    hold: { skin: back(iron), door: 'bnd', frame: 'gun', collar: ring('slt'), fore: back(slate), eye: panes('gun') },
    tank(b, n, i, y0, y1) { const c = y1 - [44, 56, 78, 78][i]; stretch(b, 'o', `${n}w`, y0, c, 40, foamRib('bnd')); for (const y of [y0 + 2, ...joints(y0, c), c - 4]) wall(b, 'o', `${n}h${y}`, o, y - 4, y + 5, 42.6, ring('slt'), 'both'); for (const a of [67.5, 112.5, 247.5, 292.5]) at(b, `${n}rail${a}`, o, a, -3, 3, y0, c, 41, 46, beam('iro', { s: 40, solid: 1 }), ['north', ...UD]);
      if (i > 1) for (const a of [90, 270]) for (const [y, r0] of [[y0 + 5, 39], [y1 - 23, 36]]) at(b, `${n}mount${a}${y | 0}`, o, a, -15, 15, y, y + 13, r0, 44.4, beam('slt', { s: 24, solid: 1 }), ['north']);
      wall(b, 'o', `${n}truss`, o, c, y1 - 6, 41, lattice); wall(b, 'o', `${n}core`, o, c, y1 - 6, 24, quilt('foil')); wall(b, 'o', `lit_core_${n}`, o, c + 16, c + 19, 24.7, lamp('lampO')); for (const a of [45, 135, 225, 315]) at(b, `${n}flask${a}`, o, a, -6, 6, c + 4, y1 - 20, 26, 37, tube(a % 180 === 45 ? 'oxy' : 'cop', { s: 16 }), ['down']); },
    head(b, n, i, y0, y1) { const top = y1 - 24, h = top - y0, m = y0 + h * (i > 1 ? 0.42 : 0.3), q = y0 + h * (i > 1 ? 0.8 : 0.72); wall(b, 'o', `${n}w0`, o, y0, m, R, back(foamRib('bnd'))); wall(b, 'o', `${n}r0`, o, m - 4, m + 5, R + 1.6, ring('slt'), 'both'); slope(b, 'o', `${n}s1`, o, m, q, R, 32, (k) => (k >= 3 && k <= 5 ? tiles : k % 2 ? orange : white)); wall(b, 'o', `${n}r1`, o, q - 3, q + 4, 33.5, ring('slt'), 'both'); slope(b, 'o', `${n}s2`, o, q, top, 32, 20, steelDark); wall(b, 'o', `${n}dock`, o, top - 1, top + 9, 15, steelDark, 'up'); wall(b, 'o', `${n}dockr`, o, top + 5, top + 11, 17, ring('bnd'), 'both'); mast(b, n, top + 10, 9);
      const th = Math.atan2(R - 32, q - m); for (const a of [-45, 45]) b.box(`${n}port${a}`, [-8, m + 12, R - 2], [8, m + 28, R + 1.6], panes('slt'), { origin: [0, m, R], rotation: [(-th * 180) / Math.PI, a, 0], hide: ['north'] }); },
    booster: { kind: 'o', skin: foamRib('bnd'), edge: beam('iro', { s: 48, solid: 1 }), band: ring('slt'), foot: slate, top: white, pipe: 'oxy', cap: bluntCap(17, 'slt', steelDark), lampY: 332 } },
};

