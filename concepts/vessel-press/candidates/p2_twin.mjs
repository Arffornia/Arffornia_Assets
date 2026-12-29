// P2 Two knees: left and right toggles close on one die in the middle, so the forces cancel in the frame. The boiler lies
// behind, along the whole machine.
import { M, oct, boiler, chimney, portBox, animate, toggle, head, tie, plate, plateTracks, pulse, tracksOf, lifter, rack } from '../lib.mjs';
const L = 6, Y = 24, Z = 9, A = 9, X = 30, TH = 43; const theta = (t) => TH * (1 - pulse(t, 1.6, 2.6, 3.7, 4.6));
export const meta = { title: 'Two knees', footprint: [5, 3], height: 3, shots: [0.9, 2, 3.2, 5], hero: { shot: 1, yaw: 16, pitch: 24, dist: 11 },
  ports: [{ id: 'out', kind: 'item', face: 'south', cell: [2, 0] }, { id: 'fuel', kind: 'item', face: 'west', cell: [0, 0] }], joints: {} };
export function build(b) {
  b.box('plinth', [-40, 0, -24], [40, 3, 24], M.stone);
  boiler(b, [-38, 12], -15, { y: 12, r: 8, d: 7.6, door: 'west' }); b.box('dome', [-4, 25, -18], [2, 30, -12], M.brass); const st = chimney(b, 19, -15, 3, 48, 11);
  const tracks = {}; let tg;
  for (const s of [-1, 1]) {
    head(b, `h${s}`, s < 0 ? [-38, -31] : [31, 38], [6, 38], [Z - 11.5, Z + 11.5], { out: s });
    tg = toggle(b, s < 0 ? 'l' : 'r', [s * X, Y, Z], A, -s, 'y', { w: 7, d: 5.6, theta, platen: (p) => { b.box(`platen${s}`, s < 0 ? [p, 7.4, Z - 11] : [p - 5, 7.4, Z - 11], s < 0 ? [p + 5, 37.6, Z + 11] : [p, 37.6, Z + 11], M.iron); b.box(`platen_f${s}`, s < 0 ? [p + 0.8, 16, Z + 10.8] : [p - 4.2, 16, Z + 10.8], s < 0 ? [p + 4.2, 30, Z + 11.8] : [p - 0.8, 30, Z + 11.8], M.sig); const q = s < 0 ? [p + 5, -1] : [1, p - 5]; b.box(`ram${s}`, [q[0], 18, Z - 6], [q[1], 30, Z + 6], M.die); } });
    Object.assign(tracks, tg.tracks); Object.assign(meta.joints, tg.joints);
    const kx = s * (X - A) + s * 1; lifter(b, `rod${s}`, [kx, Y, Z], { top: 10, d: 6.6 });
    tracks[`rod${s}`] = { position: (t) => [0, -tg.knee(t), 0] }; b.box(`pipe${s}`, [kx - 1.8, 4, -8], [kx + 1.8, 7.6, 4.4], M.cuPlain);
  }
  for (const y of [10.4, 34.6]) for (const z of [Z - 8.6, Z + 8.6]) tie(b, `tie${y}${z}`, -31, 31, y, z, 1.8);
  plate(b, [0, Y, Z], { t: 2, s: 5.4 });
  b.box('mag', [-5, 38.4, Z - 7], [5, 44, Z + 7], M.iron); b.box('mag_f', [-3.6, 39.6, Z + 6.8], [3.6, 42.8, Z + 7.6], M.sig); b.box('mag_hole', [-3.6, 43.9, Z - 5.6], [3.6, 44.2, Z + 5.6], M.hole); b.box('mag_p', [-1.8, 44, Z - 5], [1.8, 46, Z + 5], M.part('bone')); for (const s of [-1, 1]) b.box(`mag_leg${s}`, [-3, 33.6, Z + s * 8.6 - 2.2], [3, 40, Z + s * 8.6 + 0.4], M.iron);
  b.box('slide', [-5, 3, 2], [5, 5, 20.6], M.steel, { origin: [0, 5, 20], rotation: [6, 0, 0] }); portBox(b, 'out', 'south', 0, 8, 24, 'item', 3); portBox(b, 'fuel', 'west', -40, 8, -16, 'item', 2.2);
  rack(b, [-13, 18]);
  meta.fx = [st, ...[-1, 1].map((s) => ({ kind: 'steam', at: [s * 22, 8, 15], dir: [s * 0.3, 0.4, 0.8], rise: 14, spread: 3, life: 0.8, count: 7, size: 1, when: [[3.7, 4.5]] }))];
  animate(b, L, tracksOf(tracks, plateTracks([0.2, 1.1, 2.6, 4.2, 5], 14, 14, [0, 0])));
}
