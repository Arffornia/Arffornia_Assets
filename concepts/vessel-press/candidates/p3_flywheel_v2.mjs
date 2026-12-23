// P3 Flywheel, second version: same wheel, crank and knee. A copper steam main leaves the boiler dome, crosses over the
// shaft on supports and drops through a stop valve into the motor; spent steam leaves by an open pipe beside it.
import { M, oct, gear, boiler, chimney, portBox, toggle, head, tie, plate, plateTracks, tracksOf, rack, ramp } from '../lib.mjs';
import { skin, pipe, valve, fire, V, clip, still, shown, flicker, openEnd } from '../lib_v2.mjs';
const L = 6, Y = 24, Z = 13, CZ = -4, R = 4, ROD = 13, A = 12, X = -9, KX = X + A, PY = Y - 14.14, PZ = CZ + 14.14, MX = -20.6, DX = -19.5, EX = -22, SY = 35.4, SZ = -10.4;
const phi = (t) => (360 * (t / L) + 180) * Math.PI / 180, pin = (t) => [R * Math.sin(phi(t)), CZ + R * Math.cos(phi(t))];
const kz = (t) => { const [y, z] = pin(t); return z + Math.sqrt(ROD * ROD - y * y); }, theta = (t) => (Math.asin(Math.max(0, Math.min(1, (Z - kz(t)) / A))) * 180) / Math.PI;
export const meta = { title: 'Flywheel', footprint: [4, 3], height: 3, shots: [0.4, 1.7, 3, 4.6], hero: { shot: 1, yaw: -38, pitch: 32, player: [-2.7, -1.3], tx: -0.25, dist: 10 },
  ports: [{ id: 'out', kind: 'item', face: 'south', cell: [3, 0] }, { id: 'fuel', kind: 'item', face: 'east', cell: [0, 0] }],
  gears: [{ a: 'pin_body', b: 'fly_body', ra: 4, rb: 16, ta: 6, tb: 24 }], sources: [{ bone: 'pinion', why: 'steam motor beside the pinion' }], joints: { shaft: { type: 'revolute', axis: 'x' }, pinion: { type: 'revolute', axis: 'x' }, steam_valve: { type: 'revolute', axis: 'y' }, rod: { type: 'free', why: 'connecting rod' }, fire: { type: 'free', why: 'flames' } } };
export function build(raw) {
  const b = skin(raw, { calm: true });
  b.box('plinth', [-31.95, 0, -23.95], [31.95, 3, 23.95], M.stone);
  boiler(b, [9, 31], -15, { y: 12, r: 7.6, d: 8, door: 'north' }); b.box('dome', [17, 24, -18], [23, 30, -12], M.brass); const smoke = chimney(b, 4, -18, 3, 48, 9);
  const mouth = b.elements.find((e) => e.name === 'fb_mouth'); mouth._mat = V.cold; mouth.from[2] = -23.6; fire(b, 'fire', [15.8, 3.3, -23.95], [24.2, 8.6, -23.1]);
  b.box('safety', [26, 25, -16.4], [28.8, 28.6, -13.6], M.brass); oct(b, 'safety_lip', [27.4, 29, -15], 1.8, 1.2, 'y', M.iron);
  b.group('shaft', [0, Y, CZ], () => {
    gear(b, 'fly', [-26.6, Y, CZ], 'x', 16, 24, 4.4, { body: M.sig }); oct(b, 'shaft', [-15, Y, CZ], 2.6, 27, 'x', M.steel);
    for (const s of [-1, 1]) b.box(`web${s}`, [KX - 0.2 + s * 4.2 - 1.4, Y - 3, CZ - 3], [KX - 0.2 + s * 4.2 + 1.4, Y + 3, CZ + R + 3], M.iron); oct(b, 'cpin', [KX, Y, CZ + R], 2.4, 7, 'x', M.brass);
    for (let i = 0; i < 4; i++) b.box(`win${i}`, [-29.3, Y + 5, CZ - 2.6], [-24, Y + 11, CZ + 2.6], M.iron, { origin: [-26.6, Y, CZ], rotation: [i * 90, 0, 0] });
  });
  b.group('rod', [KX, Y, CZ + R], () => { b.box('rod_b', [KX - 2.6, Y - 2.6, CZ + R - 3.6], [KX + 2.6, Y + 2.6, Z - 3.6], M.steel); b.box('rod_e', [KX - 5.6, Y - 7.4, Z - 5], [KX + 3, Y + 3, Z - 4.6], M.iron); b.box('rod_s', [KX - 5.6, Y - 8.4, Z - 4.98], [KX + 3, Y - 6, Z + 3], M.iron); });
  for (const [i, x] of [MX, -6].entries()) { b.box(`bear${i}`, [x - 2, 3, CZ - 4], [x + 2, 21, CZ + 3.4], M.iron); oct(b, `bush${i}`, [x, Y, CZ], 4.4, 4.2, 'x', M.brass); }
  oct(b, 'stub', [9.2, Y, CZ], 2.6, 3.6, 'x', M.steel); b.box('bear2', [9.5, 12, CZ - 3], [12, 21, CZ + 3], M.iron);
  b.group('pinion', [0, PY, PZ], () => { gear(b, 'pin', [-26.6, PY, PZ], 'x', 4, 6, 4.4, { phase: 45 }); oct(b, 'pin_shaft', [-22.6, PY, PZ], 1.8, 7, 'x', M.steel); });
  oct(b, 'motor', [MX, PY, PZ], 5.6, 5.4, 'x', M.cyl); b.box('motor_f', [-23, 3, PZ - 0.4 - 4], [-18.2, 6, 18.4], M.iron);
  // live steam: dome, over the shaft, through the valve, down into the top of the motor
  pipe(b, 'main', [[20, 29.6, -15], [20, SY, -15], [20, SY, SZ], [DX, SY, SZ], [DX, SY, PZ], [DX, PY + 5, PZ]], { r: 1.7 });
  valve(b, 'steam_valve', [DX, SY, 0], 'y', 1, { body: 2.7, reach: 1.2, R: 3 });
  b.box('post', [DX - 1.6, 3.02, SZ - 1.6], [DX + 1.6, SY - 2.2, SZ + 1.6], M.iron); b.box('post_foot', [DX - 2.6, 3, SZ - 2.6], [DX + 2.6, 4.6, SZ + 2.2], M.iron);
  b.box('wall_arm', [1.6, SY - 4, -13.6], [6.4, SY - 1.6, SZ + 1.8], M.iron); b.box('main_strap', [-18.6, 30.9, PZ - 1.6], [-13, 32.9, PZ + 1.6], M.iron); b.box('main_clamp', [DX - 2.4, 29.8, PZ - 2.4], [DX + 2.4, 32.6, PZ + 2.4], M.iron);
  // spent steam: out of the front of the motor, straight up, open end
  b.box('ex_box', [MX - 2.2, 4.4, PZ + 2], [MX + 1.6, 8.4, 20], M.iron); b.box('ex_elbow', [EX - 2, 4.2, 19], [EX + 2, 8.6, 23.4], M.iron); oct(b, 'exhaust', [EX, 13, 21.4], 1.7, 10, 'y', M.iron); openEnd(b, 'ex', [EX, 18.6, 21.4], 2.5);
  head(b, 'back', [-17, -10], [6, 31], [Z - 6, Z + 9.6]); head(b, 'front', [27, 30.4], [6, 32], [Z - 9, Z + 9.6], { out: 1 });
  tie(b, 'tie_f', -10, 27, 13.4, Z + 7.4, 1.9); tie(b, 'tie_b', -10, 27, 29, Z - 7.4, 1.9);
  const tg = toggle(b, 'k', [X, Y, Z], A, 1, 'z', { w: 7.6, d: 5, theta, platen: (p) => { b.box('platen', [p, 9, Z - 8.4], [p + 4.6, 32, Z + 9.4], M.iron); b.box('platen_f', [p + 0.6, 15, Z + 9.3], [p + 4, 29, Z + 10.2], M.sig); b.box('die_m', [p + 4.6, 17, Z - 6], [p + 7.4, 31, Z + 6.6], M.die); } });
  b.box('die_f', [24.4, 17, Z - 6], [27.1, 31, Z + 6.6], M.die); plate(b, [23.4, Y, Z], { t: 1.8, s: 5.6 }); b.box('bed', [-8, 3, 6], [15, 5, 12], M.stone); b.box('slide', [16, 7, 6], [26.6, 9, 20], M.steel);
  b.box('hop', [20, 32.6, Z - 7.6], [30.6, 37, Z + 7.6], M.iron); b.box('hop_h', [21.2, 36.9, Z - 6], [29.4, 37.2, Z + 6], M.hole); b.box('hop_p', [23, 37, Z - 5], [26, 39.4, Z + 5], M.part('bone'));
  portBox(b, 'out', 'south', 24, 8, 24, 'item', 3); portBox(b, 'fuel', 'east', 32, 8, -16, 'item', 2.4);
  rack(b, [9, 17.6]);
  const puff = { kind: 'steam', at: [EX, 19.6, 21.4], rise: 14, spread: 1.4, life: 0.75, count: 5, size: 0.8 };
  meta.fx = [{ ...smoke, anims: ['working', 'blocked'] }, { ...smoke, count: 6, when: [[0.8, 8]], anims: ['start'] }, { ...smoke, count: 6, when: [[0, 5]], anims: ['stop'] },
    { ...puff, anims: ['working'] }, { ...puff, life: 1.1, when: [[1.4, 8]], anims: ['start'] }, { ...puff, life: 1.1, when: [[0, 5]], anims: ['stop'] },
    { kind: 'steam', at: [27.4, 30.6, -15], rise: 18, spread: 2, life: 0.67, count: 9, size: 1, anims: ['blocked'] }];
  Object.assign(meta.joints, tg.joints);
  const cycle = tracksOf(tg.tracks, { shaft: { rotation: (t) => [-(360 * (t / L) + 180), 0, 0] }, pinion: { rotation: (t) => [4 * 360 * (t / L), 0, 0] }, rod: { position: (t) => { const [y, z] = pin(t); return [0, y, z - CZ - R]; }, rotation: (t) => [(Math.asin(pin(t)[0] / ROD) * 180) / Math.PI, 0, 0] } }, plateTracks([0.1, 1.2, 3, 4.1, 5.2], 11, 14));
  const heat = (k) => ({ fire: { scale: (t) => shown(k(t) * flicker(t, 1.5)) } }), turn = (fn) => ({ steam_valve: { rotation: (t) => [0, fn(t), 0] } });
  // one full turn from rest to working speed in S seconds: starts at zero speed, ends at exactly one turn per L
  const S = 8, m = S / L, spin = (t) => { const s = t / S; return L * ((3 - m) * s * s + (m - 2) * s * s * s); };
  clip(b, 'working', L, { ...cycle, ...heat(() => 1), ...turn(() => 270) });
  clip(b, 'idle', 2, { ...still(cycle, 0), ...heat(() => 0), ...turn(() => 0) });
  clip(b, 'start', S, { ...still(cycle, spin), ...heat((t) => ramp(t, 0, 1.2)), ...turn((t) => 270 * ramp(t, 0.2, 2.6)) }, true);
  // a plate too hard to close on: the wheel rocks against it and the boiler blows off
  clip(b, 'blocked', 2, { ...still(cycle, (t) => 2.15 + 0.07 * Math.sin(2 * Math.PI * t)), ...heat(() => 1), ...turn(() => 270) });
  clip(b, 'stop', S, { ...still(cycle, (t) => L - spin(S - t)), ...heat((t) => 1 - ramp(t, 5, 7.4)), ...turn((t) => 270 * (1 - ramp(t, 0.2, 2.6))) }, true);
}
