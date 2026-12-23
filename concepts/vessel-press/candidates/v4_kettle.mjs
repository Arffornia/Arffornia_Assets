// V4 Tilting kettle: a copper kettle hangs on trunnions over an open hearth. The lid turns back on the same axle like a
// visor; a big gear and a small pinion tip the kettle and pour the liquor into the front trough.
import { M, oct, ring, gear, chimney, portBox, animate, ramp, hsh, HID } from '../lib.mjs';
const L = 10, Y = 21, Z = -3, TILT = 75;
const lid = (t) => -94 * (ramp(t, 3, 4) - ramp(t, 9, 9.9)), tilt = (t) => TILT * (ramp(t, 5, 6.2) - ramp(t, 7.5, 8.7));
export const meta = {
  title: 'Tilting kettle', footprint: [3, 3], height: 3, shots: [1.6, 4.5, 6.7, 8.3], hero: { shot: 2, yaw: 36, pitch: 23 },
  ports: [{ id: 'in', kind: 'item', face: 'west', cell: [1, 0] }, { id: 'out', kind: 'fluid', face: 'south', cell: [1, 0] }],
  gears: [{ a: 'pin_body', b: 'wheel_body', ra: 4, rb: 12, ta: 6, tb: 18 }], sources: [{ bone: 'pinion', why: 'steam motor on the right frame' }],
  joints: { kettle: { type: 'revolute', axis: 'x' }, lid: { type: 'revolute', axis: 'x' }, pinion: { type: 'revolute', axis: 'x' }, liquor: { type: 'free', why: 'level' }, pour: { type: 'free', why: 'liquor' } },
};
export function build(b) {
  b.box('plinth', [-24, 0, -24], [24, 3, 24], M.stone);
  // open hearth
  b.box('hearth', [-13, 3, -15], [13, 6, 8], M.brick); for (const s of [-1, 1]) b.box(`cheek${s}`, [s * 11.5 - 2.5, 6, -13], [s * 11.5 + 2.5, 9, 7], M.brick);
  b.box('embers', [-9, 6, -13], [9, 7.2, 6], M.firebed); for (let i = 0; i < 9; i++) { const x = -7 + (i % 3) * 7 + hsh(i, 1, 2) * 2 - 1, z = -10 + ((i / 3) | 0) * 6.5; b.box(`flame${i}`, [x - 1.6, 7, z - 1.6], [x + 1.6, 8.6 + hsh(i, 3, 2) * 1.5, z + 1.6], M.flame, { rotation: [0, 45 * hsh(i, 5, 1), 0] }); }
  b.box('grate', [-10, 3, 8], [10, 8.4, 9.4], M.mouth);
  // two A-frames
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? 16.2 : -19.4, x1 = s > 0 ? 19.4 : -16.2;
    b.box(`foot${s}`, [x0 - 0.8, 3, Z - 14], [x1 + 0.8, 6, Z + 14], M.iron); for (const q of [-1, 1]) b.box(`leg${s}${q}`, [x0, 4, Z - 2.2 + q * 0.01], [x1, 23, Z + 2.2 + q * 0.01], M.iron, { origin: [s * 17.8, Y, Z], rotation: [q * 30, 0, 0] });
    b.box(`tie${s}`, [x0 + 0.5, 9, Z - 7], [x1 - 0.5, 12, Z + 7], M.sig); oct(b, `bearing${s}`, [s * 17.8, Y, Z], 5, 4.4, 'x', M.iron);
  }
  b.group('kettle', [0, Y, Z], () => {
    ring(b, 'wall', [0, Z], Y - 3, Y + 11.4, 12, 2, M.cu); ring(b, 'rim', [0, Z], Y + 10.2, Y + 12.3, 12.7, 3, M.iron); oct(b, 'belly', [0, Y - 4.6, Z], 10.6, 4, 'y', M.cuPlain); oct(b, 'base', [0, Y - 7.8, Z], 7.4, 2.6, 'y', M.cuPlain);
    oct(b, 'belt', [0, Y, Z], 12.7, 4, 'y', M.strap); oct(b, 'axle', [0, Y, Z], 2.8, 40, 'x', M.steel); b.box('lip', [-3.5, Y + 9.4, Z + 11], [3.5, Y + 11.6, Z + 15], M.cuPlain);
    gear(b, 'wheel', [22, Y, Z], 'x', 12, 18, 3, {});
    b.group('liquor', [0, Y - 2, Z], () => oct(b, 'liquor', [0, Y + 3.5, Z], 10.2, 9, 'y', M.liquid('glue')));
  });
  b.group('lid', [0, Y, Z], () => {
    oct(b, 'cover', [0, Y + 13.8, Z], 13, 2.6, 'y', M.iron); oct(b, 'cover2', [0, Y + 15.6, Z], 9.6, 2, 'y', M.cu); b.box('strapbar', [-15.8, Y + 14.4, Z - 2.4], [15.8, Y + 17.2, Z + 2.4], M.sig);
    for (const s of [-1, 1]) b.box(`arm${s}`, [s * 14.4 - 1.5, Y - 3, Z - 2.3], [s * 14.4 + 1.5, Y + 14.6, Z + 2.3], M.sig); oct(b, 'valve', [0, Y + 18, Z], 2.6, 2.2, 'y', M.brass);
  });
  // pinion and its steam motor
  b.group('pinion', [22, Y, Z + 16], () => { gear(b, 'pin', [22, Y, Z + 16], 'x', 4, 6, 3, { phase: 30 }); oct(b, 'pin_shaft', [19, Y, Z + 16], 1.6, 9.4, 'x', M.steel); });
  b.box('motor_post', [14.5, 3, Z + 12.4], [19.6, 17, Z + 19.6], M.iron); b.box('motor', [13.6, 17, Z + 11.6], [20, 25.4, Z + 20.4], M.sig);
  // trough
  b.box('trough#1', [-12, 3, 9.4], [12, 5, 23.4], M.stone); b.box('trough#2', [-12, 5, 21.4], [12, 9, 23.4], M.stone); b.box('trough#3', [-12, 5, 9.4], [12, 8, 11], M.stone); for (const s of [-1, 1]) b.box(`trough#${4 + s}`, [s * 11 - 1, 5, 11], [s * 11 + 1, 8.8, 21.4], M.stone);
  b.box('bath', [-10, 5, 11], [10, 7.4, 21.4], M.liquid('glue')); b.group('pour', [0, 12, 14], () => b.box('stream', [-2.4, 7, 13], [2.4, 13, 15.4], M.liquid('glue')));
  portBox(b, 'out', 'south', 0, 8, 24, 'fluid', 2.4); portBox(b, 'in', 'west', -24, 8, 0, 'item', 4.4);
  meta.fx = [chimney(b, -18.6, -18.6, 3, 48, 8), { kind: 'steam', at: [0, Y + 19, Z], rise: 9, spread: 2, life: 0.8, count: 6, size: 0.9, when: [[0.3, 2.7]] }, { kind: 'steam', at: [0, Y + 11, Z], rise: 18, spread: 12, life: 1.6, count: 12, size: 1.1, when: [[3.4, 5.2]] }];
  animate(b, L, {
    kettle: { rotation: (t) => [tilt(t), 0, 0] }, pinion: { rotation: (t) => [-3 * tilt(t), 0, 0] }, lid: { rotation: (t) => [lid(t), 0, 0] },
    liquor: { scale: (t) => { const k = Math.max(0.02, 1 - ramp(t, 6, 7.4) + ramp(t, 8.8, 9.4)); return [1, k, 1]; } }, pour: { scale: (t) => { const k = ramp(t, 6, 6.2) - ramp(t, 7.2, 7.4); return k < 0.02 ? HID : [k, 1, k]; } },
  });
}
