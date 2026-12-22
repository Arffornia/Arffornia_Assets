// V1 Bell: a wide copper pan in a brick firebox; two steam lifts raise a heavy copper bell. Bell down and clamped: the
// digester. Bell up: the salt pan.
import { M, oct, ring, chimney, portBox, animate, pulse, ramp, hsh, HID } from '../lib.mjs';
const L = 8, UP = 11;
const lift = (t) => UP * pulse(t, 3.4, 4.6, 7, 7.9);
export const meta = {
  title: 'Bell', footprint: [3, 3], height: 3, shots: [1.2, 5.4, 6.6, 7.4], hero: { shot: 1, yaw: 32, pitch: 27 },
  ports: [{ id: 'in', kind: 'item', face: 'west', cell: [1, 0] }, { id: 'out', kind: 'item', face: 'south', cell: [2, 0] }, { id: 'brine', kind: 'fluid', face: 'east', cell: [1, 0] }],
  joints: { bell: { type: 'prismatic', axis: 'y' }, weight: { type: 'revolute', axis: 'z' }, bath: { type: 'free', why: 'level' }, crust: { type: 'free', why: 'salt' }, dogs: { type: 'free', why: 'clamps' }, pour: { type: 'free', why: 'liquor' } },
};
export function build(b) {
  b.box('plinth', [-24, 0, -24], [24, 3, 24], M.stone);
  b.box('hearth', [-17, 3, -17], [17, 15, 17], M.brick);
  for (const s of [-1, 1]) b.box(`corner${s}`, [s * 14, 3, 13.6], [s * 18, 15.5, 18], M.iron);
  b.box('band', [-17.8, 13, -17.8], [17.8, 15.6, 17.8], M.strap);
  b.box('mouth', [-9, 3.2, 16.5], [3, 12.5, 18.4], M.mouth); b.box('sill', [-10, 3, 18.4], [4, 4.2, 22], M.iron);
  // pan: open copper wall, iron rim
  ring(b, 'pan', [0, 0], 15, 24, 17, 2.4, M.cu); ring(b, 'rim', [0, 0], 23.6, 26, 18.2, 4, M.iron);
  b.group('bath', [0, 16, 0], () => oct(b, 'liquor', [0, 19, 0], 15, 6, 'y', M.liquid('brine')));
  b.group('crust', [0, 22, 0], () => { for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 4 + 8.4 * Math.sqrt(hsh(i, 1, 3)), w = 2 + 3 * hsh(i, 2, 3); b.box(`salt#${i}`, [Math.cos(a) * r - w, 21.6, Math.sin(a) * r - w * 0.7], [Math.cos(a) * r + w, 22.7 + hsh(i, 5, 1), Math.sin(a) * r + w * 0.7], M.salt); } });
  // two steam lifts left and right carry the crosshead
  for (const s of [-1, 1]) {
    b.box(`lift_foot${s}`, [s * 21 - 3, 3, -4], [s * 21 + 3, 6, 4], M.iron); b.box(`lift_cyl${s}`, [s * 20.8 - 3.2, 6, -3.2], [s * 20.8 + 3.2, 27, 3.2], M.cyl);
    b.box(`lift_tie${s}`, [s * 17, 14, -2], [s * 18.6, 24, 2], M.iron);
  }
  b.group('bell', [0, 26, 0], () => {
    oct(b, 'skirt', [0, 27.4, 0], 17.6, 2.6, 'y', M.iron); oct(b, 'dome1', [0, 30, 0], 16, 3.6, 'y', M.cu); oct(b, 'dome2', [0, 32.4, 0], 12.4, 2.4, 'y', M.cuPlain); 
    b.box('cross', [-23.8, 33.4, -2.6], [23.8, 36.4, 2.6], M.sig); b.box('boss', [-4.5, 33.2, -4.5], [4.5, 36.9, 4.5], M.iron);
    for (const s of [-1, 1]) { b.box(`rod${s}`, [s * 20.8 - 1.8, 15, -1.8], [s * 20.8 + 1.8, 33.4, 1.8], M.steel); b.box(`stay${s}`, [s * 10 - 1.5, 31, -1.5], [s * 10 + 1.5, 33.5, 1.5], M.iron); }
    b.box('valve', [-2, 33.4, 7], [2, 35, 11], M.brass);
    b.group('weight', [0, 35.4, 9], () => { b.box('lever', [-2, 34.8, 7.6], [12, 36.4, 10.4], M.iron); b.box('bob', [8, 32.6, 6.8], [12.4, 36.8, 11.2], M.brass); });
  });
  // four dogs hook over the skirt when it is down
  b.group('dogs', [0, 24, 0], () => { for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) b.box(`dog${x}${z}`, [x * 12.6 - 2, 22, z * 12.6 - 2], [x * 12.6 + 2, 29.8, z * 12.6 + 2], M.brass, { rotation: [0, 45, 0] }); });
  // tap and trough
  b.box('tap', [9, 15.8, 14], [13, 19, 21], M.brass); b.box('trough#1', [6, 8.4, 17.6], [24, 9.6, 23.9], M.stone); b.box('trough#2', [6, 9.6, 22.4], [24, 11.6, 23.9], M.stone); b.box('trough#3', [6, 9.6, 17.6], [7.4, 11.6, 22.4], M.stone);
  b.group('pour', [11, 16, 20], () => { b.box('stream', [9.8, 10, 18.8], [12.2, 16, 21], M.liquid('glue')); }); b.box('puddle', [7.4, 9.6, 17.8], [23.6, 10.6, 22.4], M.liquid('glue'));
  portBox(b, 'out', 'south', 16, 5.6, 24, 'item', 6); b.box('chute', [8, 3, 17.8], [10.4, 8.4, 23], M.iron);
  portBox(b, 'in', 'west', -24, 8, 0); b.box('in_pipe', [-21, 4.5, -10], [-17, 11, 10], M.iron); portBox(b, 'brine', 'east', 24, 8, 0, 'fluid'); b.box('brine_pipe', [17, 4.5, -10], [21, 11, 10], M.iron);
  meta.fx = [chimney(b, -13, -17.8, 3), { kind: 'steam', at: [0, 36, 9], rise: 14, spread: 2, life: 1, count: 6, size: 0.9, when: [[0.4, 2.8]] }, { kind: 'steam', at: [0, 24, 0], rise: 22, spread: 14, life: 2, count: 14, size: 1.3, when: [[3.8, 6.8]] }];
  animate(b, L, {
    bell: { position: (t) => [0, lift(t), 0] }, weight: { rotation: (t) => [0, 0, t > 0.4 && t < 3 ? 5 * Math.abs(Math.sin((t - 0.4) * Math.PI * 1.15)) : 0] },
    dogs: { position: (t) => [0, -4.5 * pulse(t, 3, 3.4, 7.7, 7.98), 0] },
    bath: { scale: (t) => [1, 1 - 0.45 * pulse(t, 4.4, 6.8, 7.4, 7.9), 1] }, crust: { position: (t) => [0, -2.6 * pulse(t, 4.4, 6.8, 7.4, 7.9), 0], scale: (t) => { const k = Math.max(0.01, ramp(t, 4.6, 6.4) - ramp(t, 7.3, 7.6)); return [k, k, k]; } },
    pour: { scale: (t) => { const k = pulse(t, 1.8, 2, 3, 3.2); return k < 0.02 ? HID : [k, 1, k]; } },
  });
}
