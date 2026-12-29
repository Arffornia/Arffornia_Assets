// P3 Flywheel: a small pinion turns a big toothed flywheel; its crank pushes the knee through a short thick rod, once per
// turn. The knee lies flat, so the whole linkage is read from above.
import { M, oct, gear, boiler, chimney, portBox, animate, toggle, head, tie, plate, plateTracks, tracksOf, rack } from '../lib.mjs';
const L = 6, Y = 24, Z = 13, CZ = -4, R = 4, ROD = 13, A = 12, X = -9, KX = X + A;
const phi = (t) => (360 * (t / L) + 180) * Math.PI / 180, pin = (t) => [R * Math.sin(phi(t)), CZ + R * Math.cos(phi(t))];
const kz = (t) => { const [y, z] = pin(t); return z + Math.sqrt(ROD * ROD - y * y); }, theta = (t) => (Math.asin(Math.max(0, Math.min(1, (Z - kz(t)) / A))) * 180) / Math.PI;
export const meta = { title: 'Flywheel', footprint: [4, 3], height: 3, shots: [0.4, 1.7, 3, 4.6], hero: { shot: 1, yaw: -38, pitch: 32, player: [-2.7, -1.3], tx: -0.25, dist: 10 },
  ports: [{ id: 'out', kind: 'item', face: 'south', cell: [3, 0] }, { id: 'fuel', kind: 'item', face: 'east', cell: [0, 0] }],
  gears: [{ a: 'pin_body', b: 'fly_body', ra: 4, rb: 16, ta: 6, tb: 24 }], sources: [{ bone: 'pinion', why: 'steam motor beside the pinion' }], joints: { shaft: { type: 'revolute', axis: 'x' }, pinion: { type: 'revolute', axis: 'x' }, rod: { type: 'free', why: 'connecting rod' } } };
export function build(b) {
  b.box('plinth', [-32, 0, -24], [32, 3, 24], M.stone);
  boiler(b, [9, 31], -15, { y: 12, r: 7.6, d: 8, door: 'north' }); b.box('dome', [17, 24, -18], [23, 29, -12], M.brass); const st = chimney(b, 4, -18, 3, 48, 9);
  b.group('shaft', [0, Y, CZ], () => {
    gear(b, 'fly', [-26.6, Y, CZ], 'x', 16, 24, 4.4, { body: M.sig }); oct(b, 'shaft', [-15, Y, CZ], 2.6, 27, 'x', M.steel);
    for (const s of [-1, 1]) b.box(`web${s}`, [KX - 0.2 + s * 4.2 - 1.4, Y - 3, CZ - 3], [KX - 0.2 + s * 4.2 + 1.4, Y + 3, CZ + R + 3], M.iron); oct(b, 'cpin', [KX, Y, CZ + R], 2.4, 7, 'x', M.brass);
    for (let i = 0; i < 4; i++) b.box(`win${i}`, [-29.3, Y + 5, CZ - 2.6], [-24, Y + 11, CZ + 2.6], M.iron, { origin: [-26.6, Y, CZ], rotation: [i * 90, 0, 0] });
  });
  b.group('rod', [KX, Y, CZ + R], () => { b.box('rod_b', [KX - 2.6, Y - 2.6, CZ + R - 3.6], [KX + 2.6, Y + 2.6, Z - 3.6], M.steel); b.box('rod_e', [KX - 5.6, Y - 7.4, Z - 5], [KX + 3, Y + 3, Z - 4.6], M.iron); b.box('rod_s', [KX - 5.6, Y - 8.4, Z - 5], [KX + 3, Y - 6, Z + 3], M.iron); });
  for (const [i, x] of [-20.6, -6].entries()) { b.box(`bear${i}`, [x - 2, 3, CZ - 4], [x + 2, 21, CZ + 3.4], M.iron); oct(b, `bush${i}`, [x, Y, CZ], 4.4, 4.2, 'x', M.brass); }
  oct(b, 'stub', [9.2, Y, CZ], 2.6, 3.6, 'x', M.steel); b.box('bear2', [9.5, 12, CZ - 3], [12, 21, CZ + 3], M.iron);
  b.group('pinion', [0, Y - 14.14, CZ + 14.14], () => { gear(b, 'pin', [-26.6, Y - 14.14, CZ + 14.14], 'x', 4, 6, 4.4, { phase: 45 }); oct(b, 'pin_shaft', [-22.6, Y - 14.14, CZ + 14.14], 1.8, 7, 'x', M.steel); });
  oct(b, 'motor', [-20.6, Y - 14.14, CZ + 14.14], 5.6, 5.4, 'x', M.cyl); b.box('motor_f', [-23, 3, CZ + 9.8], [-18.2, 6, 18.4], M.iron);
  head(b, 'back', [-17, -10], [6, 31], [Z - 6, Z + 9.6]); head(b, 'front', [27, 30.4], [6, 32], [Z - 9, Z + 9.6], { out: 1 });
  tie(b, 'tie_f', -10, 27, 13.4, Z + 7.4, 1.9); tie(b, 'tie_b', -10, 27, 29, Z - 7.4, 1.9); 
  const tg = toggle(b, 'k', [X, Y, Z], A, 1, 'z', { w: 7.6, d: 5, theta, platen: (p) => { b.box('platen', [p, 9, Z - 8.4], [p + 4.6, 32, Z + 9.4], M.iron); b.box('platen_f', [p + 0.6, 15, Z + 9.3], [p + 4, 29, Z + 10.2], M.sig); b.box('die_m', [p + 4.6, 17, Z - 6], [p + 7.4, 31, Z + 6.6], M.die); } });
  b.box('die_f', [24.4, 17, Z - 6], [27.1, 31, Z + 6.6], M.die); plate(b, [23.4, Y, Z], { t: 1.8, s: 5.6 }); b.box('bed', [-8, 3, 6], [15, 5, 12], M.stone); b.box('slide', [16, 7, 6], [26.6, 9, 20], M.steel);
  b.box('hop', [20, 32.6, Z - 7.6], [30.6, 37, Z + 7.6], M.iron); b.box('hop_h', [21.2, 36.9, Z - 6], [29.4, 37.2, Z + 6], M.hole); b.box('hop_p', [23, 37, Z - 5], [26, 39.4, Z + 5], M.part('bone'));
  portBox(b, 'out', 'south', 24, 8, 24, 'item', 3); portBox(b, 'fuel', 'east', 32, 8, -16, 'item', 2.4);
  rack(b, [9, 17.6]);
  meta.fx = [st, { kind: 'steam', at: [-20.6, 16, 10], rise: 14, spread: 2, life: 0.75, count: 5, size: 0.8 }]; Object.assign(meta.joints, tg.joints);
  animate(b, L, tracksOf(tg.tracks, { shaft: { rotation: (t) => [-(360 * (t / L) + 180), 0, 0] }, pinion: { rotation: (t) => [4 * 360 * (t / L), 0, 0] }, rod: { position: (t) => { const [y, z] = pin(t); return [0, y, z - CZ - R]; }, rotation: (t) => [(Math.asin(pin(t)[0] / ROD) * 180) / Math.PI, 0, 0] } }, plateTracks([0.1, 1.2, 3, 4.1, 5.2], 11, 14)));
}
