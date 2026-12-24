// What makes each of the four shapes: section, metals, tank, head, booster. Heights in px above the pad come from the levels in c5_spec.mjs.
import { plate, beam, steel, tube, lamp, range } from './c6_kit.mjs';
import { RS } from './c5_spec.mjs';
import { band, tiles, lattice, quilt } from './c6_skins.mjs';
import { blocks, worn, foamRib, panes } from './r2_skins.mjs';
import { wall, slope, edges, at } from './r2_form.mjs';

const o = [0, 0], R = RS, UD = ['up', 'down'], back = (front, rear = tiles) => (i) => (i >= 3 && i <= 5 ? rear : front), mix = (a, b, u) => a + (b - a) * u;
const iron = blocks('iro', { plan: ['hatch', 'vent', 'gauge', 'cross'] }), slate = blocks('slt', { plan: ['vent', 'cross', 'dent'], rare: 0.22 }), copper = blocks('cpr', { plan: ['hatch', 'vent', 'dent'], rare: 0.14 }), orange = worn(blocks('bnd', { plan: ['vent', 'hatch', 'cross'], rare: 0.12 })), white = blocks('hul', { k: 2, plan: ['hatch', 'vent'], rare: 0.14 });
const ring = (r) => band(r, 1), gun = beam('gun', { s: 32, solid: 1 }), eyeO = panes('bnd');
// joints every six blocks from the foot up: the same stretch of tank is then the same picture at every level
const joints = (y0, y1, gap = 96) => { const l = []; for (let y = y0 + gap; y < y1 - gap * 0.4; y += gap) l.push(y); return l; };
const stretch = (b, k, n, y0, y1, W, m, gap = 96) => { const l = [y0, ...joints(y0, y1, gap), y1]; for (const i of range(l.length - 1)) wall(b, k, `${n}${i}_`, o, l[i], l[i + 1], W, m); };
// a short mast with its lamp: the last thing on every head
const mast = (b, n, y, h) => { b.box(`${n}mast`, [-2, y, -2], [2, y + h, 2], tube('alu', { s: 14 }), { hide: ['down'] }); b.box(`lit_red_${n}`, [-2.6, y + h, -2.6], [2.6, y + h + 4, 2.6], lamp('lampR'), { hide: ['down'] }); };
const lipCap = (W) => (b, n, c, s, w) => { void s; slope(b, 'o', `${n}a`, c, 336 + 304, 336 + 324, w, W, slate); wall(b, 'o', `${n}b`, c, 336 + 323.5, 336 + 329, W + 1.5, ring('bnd'), 'both'); };

export const FORMS = {
  // straight from the first rocket: iron plates, orange beams, a blunt nose cut in eight, a lit cabin all round
  heritage: { kind: 'o', grid: 'alu', gridFrame: 'bnd', buttress: beam('bnd', { s: 24, solid: 1 }), foot: { w0: 50, w1: 45, skin: slate, band: ring('bnd') },
    hold: { skin: back(iron), door: 'bnd', frame: 'gun', collar: ring('bnd'), fore: back(iron), eye: eyeO },
    tank(b, n, i, y0, y1) { stretch(b, 'o', `${n}w`, y0, y1, R, back(iron)); edges(b, 'o', `${n}e`, o, y0, y1, R, 6, 1.4, beam('bnd', { s: 48, solid: 1 })); for (const y of joints(y0, y1)) wall(b, 'o', `${n}h${y}`, o, y - 5, y + 5, R + 2.4, ring('gun'), 'both'); },
    head(b, n, i, y0, y1) { const H = y1 - y0 - 18, y = (u) => y0 + 34 + u * (H - 34); wall(b, 'o', `${n}win`, o, y0, y0 + 24, R - 2, (q) => (q >= 3 && q <= 5 ? tiles : panes('slt'))); wall(b, 'o', `${n}brow`, o, y0 + 24, y0 + 34, R + 3, ring('bnd'), 'both');
      if (i > 1) { slope(b, 'o', `${n}s0`, o, y(0), y(0.3), R, R - 3, back(iron)); wall(b, 'o', `${n}r0`, o, y(0.3) - 3, y(0.3) + 4, R - 0.6, ring('gun'), 'both'); slope(b, 'o', `${n}s1`, o, y(0.3), y(0.68), R - 3, 31, back(iron)); } else slope(b, 'o', `${n}s1`, o, y(0), y(0.55), R, 32, back(iron));
      const m = i > 1 ? 0.68 : 0.55; wall(b, 'o', `${n}r1`, o, y(m) - 3, y(m) + 5, 34, ring('bnd'), 'both'); slope(b, 'o', `${n}s2`, o, y(m), y(0.9), 31, 17, orange); wall(b, 'o', `${n}cap`, o, y(0.9) - 1, y(1), 15, slate, 'up'); mast(b, n, y(1), 14); },
    booster: { kind: 'o', skin: back(iron), edge: beam('bnd', { s: 48, solid: 1 }), band: ring('gun'), foot: slate, top: orange, cap: lipCap(17), lampY: 329 } },
  // a square tower with cut corners: copper plates on a dark frame, a head that steps in like a lighthouse
  forge: { kind: 'q', grid: 'cop', gridFrame: 'gun', buttress: plate('gun', { s: 24, f: 'b' }), foot: { w0: 49, w1: 45, skin: slate, band: ring('bnd') },
    hold: { skin: back(slate), door: 'bnd', frame: 'cop', collar: ring('bnd'), fore: back(copper), eye: panes('gun') },
    tank(b, n, i, y0, y1) { const skin = (q) => (q % 2 ? slate : copper), ys = [y0, ...joints(y0, y1, 80), y1]; stretch(b, 'q', `${n}w`, y0, y1, R, skin, 80); edges(b, 'q', `${n}e`, o, y0, y1, R, 13, 2.4, beam('gun', { s: 40 })); for (const y of ys.slice(1, -1)) wall(b, 'q', `${n}h${y}`, o, y - 6, y + 6, R + 3, ring(ys.indexOf(y) % 2 ? 'bnd' : 'gun'), 'both'); for (const a of [90, 270]) at(b, `${n}pipe${a}`, o, a, -17, -11, y0, y1, R - 1, R + 4, tube('brs', { s: 40 }), ['north', ...UD]); },
    head(b, n, i, y0, y1) { const H = y1 - y0 - 20, y = (u) => y0 + u * H, st = [[0, 0.36, 41], [0.36, 0.66, 32], [0.66, 0.84, 22]]; st.forEach(([u, v, W], j) => { wall(b, 'q', `${n}s${j}`, o, y(u), y(v), W, back(j === 1 ? orange : copper)); edges(b, 'q', `${n}e${j}`, o, y(u), y(v), W, 9 - j * 2, 1.8, beam('gun', { s: 30, solid: 1 })); wall(b, 'q', `${n}l${j}`, o, y(v) - 5, y(v) + 3, W + 3, ring(j === 1 ? 'gun' : 'bnd'), 'both');
      if (j < 2) for (const a of [0, 90, 270]) at(b, `${n}win${j}${a}`, o, a, -W * 0.42, W * 0.42, y(mix(u, v, 0.32)), y(mix(u, v, 0.32)) + 15, W - 1, W + 1.6, panes('gun'), ['north']); }); slope(b, 'q', `${n}tip`, o, y(0.84) + 3, y(1), 20, 7, slate); wall(b, 'q', `${n}cap`, o, y(1) - 1, y(1) + 5, 8.5, ring('bnd'), 'both'); mast(b, n, y(1) + 5, 11); },
    booster: { kind: 'q', skin: (q) => (q % 2 ? slate : copper), edge: beam('gun', { s: 40 }), band: ring('bnd'), foot: slate, top: slate, pipe: 'brs', cap(b, n, c, s, W) { wall(b, 'q', `${n}a`, c, 640, 646, W + 1.6, ring('bnd'), 'both'); wall(b, 'q', `${n}b`, c, 646, 657, 21, copper, 'up'); wall(b, 'q', `${n}c`, c, 657, 666, 13, plate('gun', { f: 'v' }), 'up'); }, lampY: 330 } },
  // a ship with wings: four big tail fins, two broad flaps, a nose that leans back over a windscreen, dark tiles under it
  navette: { kind: 'o', fins: true, grid: 'alu', gridFrame: 'slt', buttress: gun, foot: { w0: 47, w1: 45, skin: slate, band: ring('bnd') },
    hold: { skin: (i) => (i === 2 || i === 6 ? iron : tiles), door: 'bnd', frame: 'slt', collar: ring('slt'), fore: (i) => (i === 0 || i === 1 || i === 7 ? white : tiles), eye: panes('slt') },
    tank(b, n, i, y0, y1) { const stripe = (q) => (q === 0 ? white : q === 1 || q === 7 ? orange : q === 2 || q === 6 ? iron : tiles); stretch(b, 'o', `${n}w`, y0, y1, R, stripe, 112); for (const y of joints(y0, y1, 112)) wall(b, 'o', `${n}h${y}`, o, y - 4, y + 4, R + 2, ring('slt'), 'both');
      // swept fins, four steps each, the last one in the colour of the team
      const h = [0, 118, 150, 176, 176][i + 1]; for (const a of [45, 135, 225, 315]) for (const [j, r0, r1, l, u] of [[0, 43, 54, 0, 1], [1, 54, 64, 0, 0.78], [2, 64, 73, 0, 0.56], [3, 73, 80, 0.04, 0.38]]) at(b, `${n}fin${a}${j}`, o, a, -3.5 + j * 0.3, 3.5 - j * 0.3, y0 - 41 + l * h, y0 - 41 + u * h, r0, r1, j === 3 ? band('bnd', 2) : j === 2 ? slate : tiles, ['north']); },
    head(b, n, i, y0, y1) { const H = y1 - y0 - 6, y = (u) => y0 + u * H, z = [0, -3, -10, -16], W = [R, 41, 30, 11], u = [0, 0.3, 0.72, 1], skin = (j) => (q) => (q === 0 || q === 1 || q === 7 ? (j === 2 ? orange : white) : j === 2 && q !== 4 ? slate : tiles);
      range(3).forEach((j) => slope(b, 'o', `${n}s${j}`, [0, z[j]], y(u[j]), y(u[j + 1]), W[j], W[j + 1], skin(j), [0, z[j + 1] - z[j]])); wall(b, 'o', `${n}tip`, [0, z[3]], y(1) - 1, y(1) + 5, 9.5, slate, 'up');
      // windscreen: three panes that lie on the slope, under a brow
      for (const a of [-45, 0, 45]) { const th = Math.atan2(41 - 30 + (a ? 5 : 7), H * 0.42), w = a ? 11 : 14, Y = y(0.36); b.box(`${n}glass${a}`, [-w, Y, 39.4 - (a ? 1.4 : 0) - 2], [w, Y + 22, 39.4 - (a ? 1.4 : 0) + 2.2], panes('slt'), { origin: [0, Y, 39 - (a ? 1.4 : 0)], rotation: [(-th * 180) / Math.PI, a, 0], hide: ['north'] }); }
      wall(b, 'o', `${n}hoop`, [0, -10], y(0.72) - 3, y(0.72) + 4, 32, ring('slt'), 'both'); },
    flap(b, s) { for (const [j, x0, x1, a, c] of [[0, 50, 66, 364, 436], [1, 66, 82, 364, 420], [2, 82, 96, 366, 402], [3, 96, 106, 368, 386]]) b.box(`flap${s}${j}`, [s * x0, 336 + a, -6 + j * 0.3], [s * x1, 336 + c, 1 - j * 0.3], j === 3 ? band('bnd', 2) : j === 2 ? slate : tiles, { hide: [s > 0 ? 'west' : 'east'] }); },
    booster: { kind: 'o', skin: (q) => (q % 4 === 0 ? orange : q % 2 ? white : slate), edge: gun, band: ring('slt'), foot: slate, top: slate, flare: 1, cap(b, n, c, s) { void s; wall(b, 'o', `${n}r`, c, 638, 644, 31.4, ring('bnd'), 'both'); slope(b, 'q', `${n}a`, c, 644, 674, 25, 7, tiles); wall(b, 'q', `${n}t`, c, 673, 677, 6.5, steel('alu'), 'up'); }, lampY: 341 } },
  // one great orange tank, an open truss on top of it, a wider iron head with a glazed bridge
  citerne: { kind: 'o', tankW: 40, grid: 'gun', gridFrame: 'bnd', buttress: beam('slt', { s: 24, solid: 1 }), foot: { w0: 51, w1: 45, skin: slate, band: ring('gun') },
    hold: { skin: back(iron), door: 'bnd', frame: 'gun', collar: ring('slt'), fore: back(slate), eye: panes('gun') },
    tank(b, n, i, y0, y1) { const c = y1 - 44; stretch(b, 'o', `${n}w`, y0, c, 40, foamRib('bnd')); for (const y of [y0 + 2, ...joints(y0, c), c - 4]) wall(b, 'o', `${n}h${y}`, o, y - 4, y + 5, 42.6, ring('slt'), 'both'); for (const a of [67.5, 112.5, 247.5, 292.5]) at(b, `${n}rail${a}`, o, a, -3, 3, y0, c, 41, 46, beam('iro', { s: 40, solid: 1 }), ['north', ...UD]);
      wall(b, 'o', `${n}truss`, o, c, y1 - 6, 41, lattice); wall(b, 'o', `${n}core`, o, c, y1 - 6, 24, quilt('foil')); wall(b, 'o', `lit_core_${n}`, o, c + 16, c + 19, 24.7, lamp('lampO')); for (const a of [45, 135, 225, 315]) at(b, `${n}flask${a}`, o, a, -6, 6, c + 2, c + 24, 26, 37, tube(a % 180 === 45 ? 'oxy' : 'cop', { s: 16 }), ['down']); },
    head(b, n, i, y0, y1) { const H = y1 - y0 - 26, y = (u) => y0 + u * H, hi = i > 1; slope(b, 'o', `${n}s0`, o, y(0), y(hi ? 0.2 : 0.16), R, R + 7, slate); const a = hi ? 0.2 : 0.16, g = y(a) + 30; wall(b, 'o', `${n}bridge`, o, y(a), g, R + 6, panes('gun')); edges(b, 'o', `${n}m`, o, y(a), g, R + 6, 4, 1.6, beam('iro', { solid: 1 })); wall(b, 'o', `${n}roof`, o, g, g + 9, R + 10, ring('bnd'), 'both');
      slope(b, 'o', `${n}s1`, o, g + 9, mix(g + 9, y1 - 26, 0.62), R + 4, 32, back(iron)); const m = mix(g + 9, y1 - 26, 0.62); wall(b, 'o', `${n}r1`, o, m - 3, m + 5, 34.5, ring('gun'), 'both'); slope(b, 'o', `${n}s2`, o, m, y1 - 26, 32, 21, back(iron)); wall(b, 'o', `${n}dock`, o, y1 - 27, y1 - 14, 17, slate, 'up'); wall(b, 'o', `${n}dockr`, o, y1 - 18, y1 - 12, 19, ring('bnd'), 'both'); mast(b, n, y1 - 13, 9); },
    booster: { kind: 'o', skin: back(iron), edge: beam('slt', { s: 48, solid: 1 }), band: ring('bnd'), foot: slate, top: foamRib('bnd'), pipe: 'oxy', cap(b, n, c) { wall(b, 'o', `${n}a`, c, 640, 646, 31.6, ring('slt'), 'both'); wall(b, 'o', `${n}t`, c, 646, 662, 29, lattice); wall(b, 'o', `${n}k`, c, 646, 661, 17, quilt('foil'), 'up'); wall(b, 'o', `${n}l`, c, 661.5, 666, 30.4, ring('slt'), 'both'); }, lampY: 330 } },
};

