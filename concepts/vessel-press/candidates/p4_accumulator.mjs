// P4 Accumulator: the steam pump slowly lifts a loaded iron box; its dead weight then pushes water into the lying
// cylinder that straightens the knee. The store of force is in plain sight.
import { M, oct, boiler, chimney, portBox, animate, toggle, head, tie, plate, plateTracks, pulse, ramp, tracksOf, rack } from '../lib.mjs';
const L = 8, Y = 21, Z = 13, A = 11, X = -15, TH = 42, KX = X + A; const theta = (t) => TH * (1 - pulse(t, 2.2, 3.6, 4.8, 5.8));
const sink = (t) => -8 * (ramp(t, 2.2, 4.4) - ramp(t, 5, 7.8));
export const meta = { title: 'Accumulator', footprint: [4, 3], height: 3, shots: [1.2, 2.7, 4.2, 6.4], hero: { shot: 1, yaw: 26, pitch: 27, dist: 10 },
  ports: [{ id: 'out', kind: 'item', face: 'south', cell: [2, 0] }, { id: 'water', kind: 'fluid', face: 'north', cell: [0, 0] }, { id: 'fuel', kind: 'item', face: 'west', cell: [0, 0] }], joints: { load: { type: 'prismatic', axis: 'y' }, rod: { type: 'prismatic', axis: 'z' }, pump: { type: 'prismatic', axis: 'y' } } };
export function build(b) {
  b.box('plinth', [-32, 0, -24], [32, 3, 24], M.stone);
  boiler(b, [-30, -11], -14, { y: 12, r: 8, d: 8.6, door: 'west' }); const st = chimney(b, -25, -18.6, 12, 48, 8);
  // the accumulator: four guide posts, a crate of stone on a fat plunger
  for (const x of [9, 29]) for (const z of [-21.6, -3.6]) b.box(`post${x}${z}`, [x - 1.8, 3, z - 1.8], [x + 1.8, 43, z + 1.8], M.iron);
  b.box('top#1', [7, 43, -23.6], [31, 45.6, -19.6], M.sig); b.box('top#2', [7, 43, -5.6], [31, 45.6, -1.6], M.sig); for (const x of [9, 29]) b.box(`top#${x}`, [x - 2, 43, -19.6], [x + 2, 45.6, -5.6], M.sig);
  oct(b, 'acc_cyl', [19, 9, -12.6], 6, 12, 'y', M.cyl);
  b.group('load', [19, 24, -12.6], () => { oct(b, 'plunger', [19, 18, -12.6], 3.4, 14, 'y', M.steel); b.box('crate', [11, 25, -20.6], [27, 37, -4.6], M.iron); for (const [n, f, t] of [['s', [12.6, 27, -4.8], [25.4, 35, -4]], ['w', [10.4, 27, -19], [11.2, 35, -6.2]], ['e', [26.8, 27, -19], [27.6, 35, -6.2]]]) b.box(`crate_${n}`, f, t, M.sig); for (let i = 0; i < 6; i++) b.box(`rock${i}`, [12 + (i % 3) * 5, 36, -19.6 + ((i / 3) | 0) * 7.4], [16.6 + (i % 3) * 5, 38.4 + (i % 2) * 1.2, -13 + ((i / 3) | 0) * 7.4], M.chunks('stone')); });
  // pump between boiler and accumulator
  b.box('pump_b', [-9, 3, -20], [3, 8, -8], M.iron); oct(b, 'pump_c', [-3, 11, -14], 4.4, 7, 'y', M.brass); b.group('pump', [-3, 16, -14], () => { oct(b, 'pump_r', [-3, 14.6, -14], 1.8, 10, 'y', M.steel); b.box('pump_x', [-7, 18.6, -16], [1, 21, -12], M.iron); }); b.box('wp1', [3, 4, -15.6], [13, 7.6, -12], M.cuPlain);
  // knee cylinder, lying on a saddle and fed by the accumulator
  oct(b, 'cyl', [KX - 1, Y, -3], 4.8, 10, 'z', M.cyl); b.box('saddle', [KX - 5, 3, -7], [KX + 3, 17, 1.4], M.iron); b.box('wp2', [KX + 3, 4, -7.4], [16, 7.6, -3.8], M.cuPlain);
  b.group('rod', [KX, Y, Z], () => { oct(b, 'rod', [KX - 1, Y, 1], 2.4, 12, 'z', M.steel); b.box('fork', [KX - 5.4, Y - 6.4, Z - 6.6], [KX + 4.4, Y + 6.4, Z - 4.6], M.iron); });
  head(b, 'back', [-30, -16], [6, 33], [Z - 9, Z + 9.6], { out: -1 }); head(b, 'front', [20, 29], [6, 33], [Z - 9, Z + 9.6], { out: 1 });
  tie(b, 'tie_f', -16, 20, 11, Z + 7.6, 1.9); tie(b, 'tie_b', -16, 20, 30.6, Z - 6, 1.9);
  const tg = toggle(b, 'k', [X, Y, Z], A, 1, 'z', { w: 7.6, d: 5.2, theta, platen: (p) => { b.box('platen', [p, 8, Z - 8.4], [p + 5, 32.6, Z + 9.4], M.iron); b.box('platen_f', [p + 0.7, 14, Z + 9.3], [p + 4.3, 27, Z + 10.2], M.sig); b.box('die_m', [p + 5, 14, Z - 6], [p + 8, 28, Z + 6.6], M.die); } });
  b.box('die_f', [17, 14, Z - 6], [20.1, 28, Z + 6.6], M.die); plate(b, [16, Y, Z], { t: 1.8, s: 5.6 }); b.box('slide', [8, 3, 6], [19.4, 5.4, 21], M.steel);
  b.box('hop', [9.6, 33.6, Z - 6.6], [27, 38, Z + 7.6], M.iron); b.box('hop_h', [11, 37.9, Z - 5.2], [25.6, 38.2, Z + 6], M.hole); b.box('hop_p', [14, 38, Z - 4.6], [17.2, 40, Z + 5.4], M.part('bone'));
  portBox(b, 'out', 'south', 8, 8, 24, 'item', 3); portBox(b, 'fuel', 'west', -32, 8, -16, 'item', 2); portBox(b, 'water', 'north', 24, 8, -24, 'fluid', 2); meta.ports[1].cell = [3, 0];
  rack(b, [-7, 18]);
  meta.fx = [st, { kind: 'steam', at: [-3, 16, -14], rise: 12, spread: 3, life: 1, count: 6, size: 0.8, when: [[4.9, 7.6]] }]; Object.assign(meta.joints, tg.joints);
  animate(b, L, tracksOf(tg.tracks, { rod: { position: (t) => [0, 0, -tg.knee(t)] }, load: { position: (t) => [0, sink(t), 0] }, pump: { position: (t) => [0, t > 5 && t < 7.8 ? -3 * Math.abs(Math.sin(((t - 5) / 2.8) * Math.PI * 5)) : 0, 0] } }, plateTracks([0.3, 1.5, 3.6, 5.4, 6.4], 14, 14)));
}
