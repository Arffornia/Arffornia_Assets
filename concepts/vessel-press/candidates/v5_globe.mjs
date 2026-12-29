// V5 Globe: a revolving digester as paper mills used for rags. Steam enters through the hollow axle, the copper globe
// turns to soak the load, then stops hatch down and drains. The boiler carries the open salt pan on its back.
import { M, oct, gear, chimney, portBox, animate, ramp, hsh, HID } from '../lib.mjs';
const L = 9, C = [11.5, 25, 0], turn = (t) => 720 * (t < 5.4 ? (t < 0.6 ? t * t / 1.2 : t > 4.8 ? 4.8 - (5.4 - t) ** 2 / 1.2 : t - 0.3) / 4.8 : 1);
export const meta = {
  title: 'Globe', footprint: [4, 2], height: 3, shots: [1.2, 2.6, 6.4, 8.4], hero: { shot: 0, yaw: 26, pitch: 23, dist: 9.2 },
  ports: [{ id: 'in', kind: 'fluid', face: 'west', cell: [0, 0] }, { id: 'out', kind: 'fluid', face: 'south', cell: [2, 0] }, { id: 'load', kind: 'item', face: 'east', cell: [0, 0] }],
  gears: [{ a: 'pin_body', b: 'g_wheel_body', ra: 4, rb: 10, ta: 6, tb: 15 }], sources: [{ bone: 'pinion', why: 'steam motor under the right bearing' }],
  joints: { weight: { type: 'revolute', axis: 'z' }, globe: { type: 'revolute', axis: 'x' }, pinion: { type: 'revolute', axis: 'x' }, pour: { type: 'free', why: 'liquor' }, crust: { type: 'free', why: 'salt' } },
};
export function build(b) {
  b.box('plinth', [-32, 0, -16], [32, 3, 16], M.stone);
  b.box('firebox', [-31, 3, -13], [-10, 14, 13], M.brick); b.box('fb_band', [-31.6, 12, -13.6], [-9.4, 14.4, 13.6], M.strap); b.box('mouth', [-27, 3.2, 12.6], [-14, 11.6, 14.8], M.mouth);
  // boiler body with the open pan on its back
  b.box('boiler', [-30, 14, -12], [-11, 24, 12], M.cu); for (const x of [-25, -16]) b.box(`bb${x}`, [x - 1.2, 14, -12.7], [x + 1.2, 24.6, 12.7], M.strap);
  for (const [n, f, t] of [['a', [-31, 24, -13], [-10, 28, -11]], ['b', [-31, 24, 11], [-10, 28, 13]], ['c', [-31, 24, -11], [-29, 28, 11]], ['d', [-12, 24, -11], [-10, 28, 11]]]) b.box(`pan_${n}`, f, t, M.iron);
  b.box('brine', [-29, 24, -11], [-12, 26, 11], M.liquid('brine')); for (let i = 0; i < 9; i++) { const x = -27 + hsh(i, 1, 4) * 13, z = -9 + hsh(i, 2, 4) * 18, w = 1.4 + hsh(i, 3, 4) * 1.8; b.box(`flake#${i}`, [x - w, 25.6, z - w], [x + w, 26.6, z + w], M.salt); }
  b.box('valve_seat', [-15, 24, 8], [-11, 30, 12], M.brass); b.group('weight', [-13, 30.6, 10], () => { b.box('lever', [-14.4, 30, 8.4], [-1, 31.8, 11.6], M.iron); b.box('bob', [-4, 28.6, 7.8], [0.4, 33.4, 12.2], M.brass); });
  const st = chimney(b, -26, -10.6, 14, 48, 8);
  // bearings
  for (const [i, x] of [[0, -5], [1, 28]]) { b.box(`ped${i}`, [x - 3, 3, -8], [x + 3, 12, 8], M.brick); b.box(`stand${i}`, [x - 2.4, 12, -5], [x + 2.4, 22, 5], M.iron); oct(b, `bush${i}`, [x, 25, 0], 5, 5, 'x', M.iron); }
  b.box('steam#1', [-11, 20.6, -2], [-7.4, 24.6, 2], M.brass); oct(b, 'steam_in', [-8.4, 25, 0], 3.4, 2, 'x', M.brass);
  b.group('globe', C, () => {
    oct(b, 'g_mid', C, 13.6, 12, 'x', M.cuDrum); oct(b, 'g_sh', C, 11, 19, 'x', M.cuPlain); oct(b, 'g_end', C, 7.4, 25, 'x', M.cuPlain); for (const s of [-1, 1]) oct(b, `g_hoop${s}`, [C[0] + s * 5.4, 25, 0], 14.4, 2, 'x', M.strap);
    oct(b, 'g_axle', [11.5, 25, 0], 2.6, 38, 'x', M.steel); gear(b, 'g_wheel', [23, 25, 0], 'x', 10, 15, 2.6, {});
    b.box('hatch', [C[0] - 5, 37.6, -4.6], [C[0] + 5, 39.6, 4.6], M.sig); b.box('hatch_bar', [C[0] - 6.4, 39.2, -1.6], [C[0] + 6.4, 40.6, 1.6], M.iron);
    b.box('patch', [C[0] - 3.5, 10.2, -3.5], [C[0] + 3.5, 11.8, 3.5], M.iron);
  });
  b.group('pinion', [23, 11, 0], () => { gear(b, 'pin', [23, 11, 0], 'x', 4, 6, 2.6, { phase: 0 }); });
  b.box('motor', [18.6, 6.4, 7], [30.6, 15.6, 15], M.sig); b.box('motor_foot', [19, 3, 7.6], [30, 6.4, 14.4], M.iron); 
  b.box('trough#1', [-1, 3, -9], [20, 4.4, 14], M.stone); for (const [k, f, t] of [[2, [-1, 4.4, 12], [17, 8, 14]], [3, [-1, 4.4, -9], [20, 8, -7]], [4, [-1, 4.4, -7], [1, 8, 12]], [5, [16, 4.4, -7], [18, 8, 12]]]) b.box(`trough#${k}`, f, t, M.stone);
  b.box('bath', [1, 4.4, -7], [16, 6.6, 12], M.liquid('glue')); b.group('pour', [C[0], 10, 0], () => b.box('stream', [C[0] - 2, 6.4, -2], [C[0] + 2, 9.4, 2], M.liquid('glue')));
  portBox(b, 'in', 'west', -32, 8, -8, 'fluid'); portBox(b, 'out', 'south', 8, 8, 16, 'fluid', 2.4); portBox(b, 'load', 'east', 32, 8, -8);
  meta.fx = [st, { kind: 'steam', at: [-13, 31, 10], rise: 12, spread: 2, life: 0.9, count: 6, size: 0.8 }, { kind: 'steam', at: [-20, 27, 0], rise: 20, spread: 18, life: 2, count: 12, size: 1.1 }, { kind: 'steam', at: [11.5, 9, 0], rise: 10, spread: 8, life: 1, count: 8, size: 1, when: [[5.8, 7.4]] }];
  delete meta.joints.crust;
  animate(b, L, { weight: { rotation: (t) => [0, 0, 5 * Math.abs(Math.sin(t * Math.PI * (10 / 9)))] }, globe: { rotation: (t) => [t < 5.4 ? turn(t) * 0.75 : t < 7.4 ? 540 : 540 + 180 * ramp(t, 7.4, 8.8), 0, 0] }, pinion: { rotation: (t) => { const g = t < 5.4 ? turn(t) * 0.75 : t < 7.4 ? 540 : 540 + 180 * ramp(t, 7.4, 8.8); return [-2.5 * g, 0, 0]; } }, pour: { scale: (t) => { const k = ramp(t, 5.7, 5.9) - ramp(t, 7, 7.2); return k < 0.02 ? HID : [k, 1, k]; } } });
}
