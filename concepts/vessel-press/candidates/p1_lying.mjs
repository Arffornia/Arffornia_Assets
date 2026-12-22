// P1 Lying knee: one long low frame. A steam cylinder under the knee straightens two links and drives the platen along
// four tie bars. The plate drops in from above and falls out below.
import { M, oct, boiler, chimney, portBox, animate, toggle, head, tie, plate, plateTracks, pulse, tracksOf, lifter, rack } from '../lib.mjs';
const L = 6, Y = 25, A = 12, X = -4, TH = 40; const theta = (t) => TH * (1 - pulse(t, 1.6, 2.7, 3.7, 4.7));
export const meta = { title: 'Lying knee', footprint: [5, 2], height: 3, shots: [0.9, 2, 3.2, 5], hero: { shot: 1, yaw: 24, pitch: 21, dist: 10.8 },
  ports: [{ id: 'fuel', kind: 'item', face: 'west', cell: [0, 0] }, { id: 'in', kind: 'item', face: 'up', cell: [4, 0] }, { id: 'out', kind: 'item', face: 'south', cell: [4, 0] }], joints: {} };
export function build(b) {
  b.box('plinth', [-40, 0, -16], [40, 3, 16], M.stone);
  boiler(b, [-38, -17], 0, { y: 13, r: 9, d: 13 }); b.box('dome', [-30, 27, -3], [-24, 32, 3], M.brass);
  const st = chimney(b, -33.6, -9.6, 13, 48, 9);
  head(b, 'back', [-14, -5], [6, 40], [-13, 13]); head(b, 'front', [31, 38], [6, 40], [-13, 13], { out: 1 });
  for (const y of [10.6, 36.6]) for (const z of [-9.4, 9.4]) tie(b, `tie${y}${z}`, -5, 31, y, z);
  const tg = toggle(b, 'k', [X, Y, 0], A, 1, 'y', { w: 8, d: 6, theta, platen: (p) => { b.box('platen', [p, 7.4, -12.4], [p + 5.4, 40, 12.4], M.iron); b.box('platen_f', [p + 0.8, 17, 12.3], [p + 4.6, 32, 13.2], M.sig); b.box('die_m', [p + 5.4, 18, -7], [p + 7.6, 32, 7], M.die); } });
  b.box('die_f', [29.4, 18, -7], [31.1, 32, 7], M.die); plate(b, [28.5, 25, 0], { t: 1.8, s: 6 });
  lifter(b, 'rod', [X + A - 1, Y, 0], { top: 10, d: 7 });
  b.box('pipe#1', [-17, 4.4, 5], [3, 8, 8.6], M.cuPlain); 
  b.box('hop', [21.6, 41, -7.6], [38, 45, 7.6], M.iron); b.box('hop_in', [23, 44.9, -6], [36.6, 45.2, 6], M.hole); b.box('hop_p', [27, 45, -5], [30, 47, 5], M.part('bone')); for (const s of [-1, 1]) b.box(`hop_leg${s}`, [31.4, 39.5, s * 6 - 1.5], [36, 41.2, s * 6 + 1.5], M.iron);
  b.box('chute', [22, 3, -8], [31, 6, 10], M.steel); b.box('tray', [21, 3, 10], [31, 4.6, 15.8], M.iron); portBox(b, 'out', 'south', 32, 8, 16, 'item', 2.2); portBox(b, 'fuel', 'west', -40, 8, -8, 'item', 2.2);
  rack(b, [14, 10.6]);
  meta.fx = [st, { kind: 'steam', at: [X + A - 1, 9, 7], dir: [0, 0.4, 0.9], rise: 14, spread: 3, life: 0.8, count: 8, size: 1, when: [[3.7, 4.5]] }];
  delete meta.ports[1]; meta.ports = meta.ports.filter(Boolean); Object.assign(meta.joints, tg.joints);
  animate(b, L, tracksOf(tg.tracks, { rod: { position: (t) => [0, -tg.knee(t), 0] } }, plateTracks([0.2, 1.1, 2.7, 4.3, 5.1], 14, 17)));
}
