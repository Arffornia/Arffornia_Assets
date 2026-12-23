// A small steam hammer made of the recommended parts of the kit: the example to copy (docs/KIT.md) and the last picture of
// the owner's choice page. Fire under a copper boiler, steam through the main and its valve, a ram that strikes, spent
// steam out of the lid, and the product through the curtain.
import { brick, chimney, exhaust, exhaustTracks, exitTracks, fireTracks, floor, gauge, gaugeTracks, itemExit, keysOf, lamp, lampTracks, metal, panel, pipe, plated, port, portal, rivets, valve } from '../kit.mjs';

export const meta = {
  title: 'Kit: a small steam hammer', footprint: [3, 3], height: 3, tier: 0, density: true, hero: { yaw: 32, pitch: 24 },
  joints: { ram: { type: 'prismatic', axis: 'y' } },
  contacts: [{ a: 'ram#1', b: 'cylinder#*', why: 'the piston rod slides in its cylinder' }],
  lint: { allow: [{ a: 'ram#1', b: 'cylinder#*', check: 'overlap', why: 'the piston rod slides in its cylinder' }] },
};
const L = 6, STROKES = [0.9, 1.9];
const OUT = { face: 'south', cell: [2, 0], closing: 'curtain', item: { size: [5.6, 2.2, 4.4], metal: ['st', 4] } };
const SPENT = { at: [19, -14], y0: 24, y1: 40, carries: 'steam', from: 'spent_run', cause: 'ram', when: STROKES.map((t) => [t + 0.05, t + 0.55]) };
const DIAL = { at: [-16, 24, 15.6], face: 'south' }, LAMP = { at: [2.8, 19.5, 7.5], face: 'south', colour: 'amber' };
export function build(b) {
  floor(b, 'floor', { variant: 'slabs', holes: [[0, 2], [2, 2], [2, 0]] });
  port(b, 'fire', { kind: 'firebox', face: 'south', cell: [0, 0] });
  port(b, 'ore', { kind: 'item_in', face: 'east', cell: [0, 0] });
  itemExit(b, 'out', OUT);

  brick(b, 'hearth', { from: [-23, 3, -11], to: [-9, 15, 7.95], seed: 3 });
  chimney(b, 'chimney', { at: [-15, -16.4], y0: 3, y1: 47.8, w: 8, top: 'crown', from: 'hearth', cause: 'fire', door: 'west', seed: 4 });
  const copper = metal('cu', 3, rivets(6)), brass = metal('br', 3.5, rivets(5));
  b.box('boiler#1', [-21, 16, -8], [-11, 31, 15.6], copper); b.box('boiler#2', [-23, 18, -7.99], [-9, 29, 15.59], copper);
  b.box('boiler#3', [-22.2, 17, -7.98], [-9.8, 30, 15.58], copper);
  for (const [i, z] of [-5, 3, 11].entries()) { b.box(`boiler#${4 + i * 2}`, [-23.5, 17.5, z], [-8.5, 29.5, z + 1.6], brass); b.box(`boiler#${5 + i * 2}`, [-21.5, 15.6, z + 0.01], [-10.5, 31.5, z + 1.59], brass); }
  b.box('saddle', [-22, 15, -10], [-10, 16, 7.9], metal('gm', 3, rivets(4)));
  gauge(b, 'dial', DIAL);

  // the hammer's house: iron, with one enamel panel above the exit
  b.box('house', [0, 3, -7.5], [23, 15.98, 7.9], metal('gm', 2.5, plated(8)));
  b.box('deck', [0, 16, -22], [23.2, 24, 7.5], metal('gm', 3, plated(9)));
  panel(b, 'badge', { from: [8, 16.4, 7.5], to: [23, 23.6, 10], face: 'south', ramp: 'iv' });
  lamp(b, 'light', LAMP);
  portal(b, 'frame', { from: [1, 24, -5], to: [22, 44, -2], post: 2.6 });
  b.box('cylinder#1', [7, 34, -8], [16, 41, 1], copper); b.box('cylinder#2', [6.4, 33, -8.6], [16.6, 34.4, 1.6], brass); b.box('cylinder#3', [6.4, 40, -8.6], [16.6, 41.4, 1.6], brass);
  b.box('anvil', [7, 24, -7], [16, 25, 0], metal('st', 3, rivets(4)));
  b.group('ram', [11.5, 33, -3.5], () => { b.box('ram#1', [10, 32, -5], [13, 40, -2], metal('st', 5)); b.box('ram#2', [8, 30, -6.4], [15, 32.7, -0.6], metal('or', 3, rivets(4))); b.box('ram#3', [8.6, 28.4, -5.8], [14.4, 30, -1.2], metal('st', 4)); });
  pipe(b, 'main', { path: [[-16, 31, 0], [-16, 37.5, 0], [7, 37.5, 0]], r: 1.4, carries: 'steam', from: 'boiler', to: 'cylinder', cause: 'fire', clear: [[-6, 37.5, 0]] });
  valve(b, 'stop', { at: [-6, 37.5, 0], face: 'south', pipe: 'main', r: 1.4 });
  exhaust(b, 'spent', SPENT);
  pipe(b, 'spent_run', { path: [[12, 36.6, -8], [12, 36.6, -14], [17, 36.6, -14]], r: 1.1, carries: 'steam', from: 'cylinder', to: 'spent', cause: 'ram' });
  b.box('billet', [8.6, 25, -5.4], [14.4, 26.4, -1.6], metal('or', 5));

  const ram = (t) => { let y = 0; for (const s of STROKES) { const u = t - s; if (u > -0.18 && u <= 0) y = -2 * ((u + 0.18) / 0.18) ** 2; else if (u > 0 && u < 0.6) y = -2 * (1 - u / 0.6); } return [0, y, 0]; };
  b.anim('working', L, {
    ...fireTracks('fire', L), ram: { position: keysOf(ram, 0, L) }, ...exhaustTracks(b, 'spent', SPENT, L), ...exitTracks(b, 'out', OUT, { L, t0: 2.8, gone: 5.6 }),
    ...gaugeTracks(b, 'dial', DIAL, L, (t) => 0.62 + 0.05 * Math.sin((t / L) * Math.PI * 8) + ram(t)[1] * 0.04), ...lampTracks('light', L, [[2.6, 4.6]]),
  });
}
