// V2 Crane: an upright digester whose lid carries the basket of bones. A steam jib crane lifts lid and basket in one go
// and swings them a quarter turn to the drain table. Without its lid the pot is the salt pan.
import { M, oct, ring, chimney, portBox, animate, pulse, ramp, HID } from '../lib.mjs';
const L = 10, V = [-15, 0], T = [17, 0], P = [1, -16], ARM = Math.hypot(16, 16);
const lift = (t) => 12 * (ramp(t, 3.2, 4.1) - ramp(t, 5.4, 6) + ramp(t, 7.4, 8) - ramp(t, 9.1, 9.8));
const swing = (t) => 90 * pulse(t, 4.15, 5.35, 8.05, 9.05);
export const meta = {
  title: 'Crane', footprint: [4, 3], height: 3, shots: [1.4, 4.1, 4.8, 6.8], hero: { shot: 2, yaw: 22, pitch: 25 },
  ports: [{ id: 'in', kind: 'item', face: 'east', cell: [2, 0] }, { id: 'out', kind: 'fluid', face: 'south', cell: [3, 0] }, { id: 'brine', kind: 'fluid', face: 'west', cell: [1, 0] }],
  joints: { mast: { type: 'prismatic', axis: 'y' }, crane: { type: 'revolute', axis: 'y' }, weight: { type: 'revolute', axis: 'z' }, dogs: { type: 'free', why: 'clamps' }, drip: { type: 'free', why: 'liquor' }, crust: { type: 'free', why: 'salt' } },
};
export function build(b) {
  b.box('plinth', [-32, 0, -24], [32, 3, 24], M.stone);
  // firebox and pot
  b.box('hearth', [-29.5, 3, -14.5], [-0.5, 13, 14.5], M.brick); b.box('band', [-30.2, 11, -15.2], [0.2, 13.4, 15.2], M.strap);
  b.box('mouth', [-20, 3.2, 14.4], [-10, 11, 16.4], M.mouth); b.box('sill', [-21, 3, 16.4], [-9, 4.2, 20], M.iron);
  ring(b, 'pot', V, 13, 25, 13.4, 2, M.cu); ring(b, 'rim', V, 24.6, 27, 14.6, 3.4, M.iron); oct(b, 'liquor', [V[0], 18, 0], 11.6, 9, 'y', M.liquid('brine'));
  b.group('crust', [V[0], 22.4, 0], () => { oct(b, 'crust_a', [V[0] - 1, 22.6, 1], 7.5, 1, 'y', M.salt); oct(b, 'crust_b', [V[0] + 2, 22.9, -2], 4.6, 1.3, 'y', M.salt); });
  b.group('dogs', [V[0], 26, 0], () => { for (const [x, z] of [[1, 0], [-1, 0], [0, 1]]) b.box(`dog${x}${z}`, [V[0] + x * 15.2 - 1.8, 21.5, z * 15.2 - 1.8], [V[0] + x * 15.2 + 1.8, 31, z * 15.2 + 1.8], M.brass); });
  // drain table: brick foot, iron tray, copper lip to the port
  b.box('table', [7, 3, -10], [27, 11, 10], M.brick); b.box('tray', [5.6, 11, -11.4], [28.4, 13, 11.4], M.iron);
  for (const [n, f, t] of [['a', [5.6, 13, -11.4], [28.4, 15.4, -9.6]], ['b', [5.6, 13, 9.6], [28.4, 15.4, 11.4]], ['c', [5.6, 13, -9.6], [7.4, 15.4, 9.6]], ['d', [26.6, 13, -9.6], [28.4, 15.4, 9.6]]]) b.box(`tray_${n}`, f, t, M.cuPlain);
  b.box('tray_glue', [7.4, 13, -9.6], [26.6, 14.4, 9.6], M.liquid('glue')); b.box('spout', [21, 9.6, 11.4], [27, 12, 19], M.cuPlain); b.box('vat', [18.5, 3, 15], [29.5, 9.4, 21.4], M.wood); b.box('vat_glue', [20, 9.3, 16.4], [28, 9.7, 20.4], M.liquid('glue'));
  portBox(b, 'out', 'south', 24, 8, 24, 'fluid', 3); portBox(b, 'brine', 'west', -32, 8, 0, 'fluid'); portBox(b, 'in', 'east', 32, 8, 0);
  // crane
  oct(b, 'cyl', [P[0], 14.5, P[1]], 5.4, 23, 'y', M.cyl); b.box('cyl_foot', [P[0] - 7, 3, P[1] - 7], [P[0] + 7, 5.4, P[1] + 7], M.iron); b.box('cyl_cap', [P[0] - 5, 26, P[1] - 5], [P[0] + 5, 28, P[1] + 5], M.iron);
  const dir = [0, 225, 0], o = [P[0], 0, P[1]], beam = (n, f, t, m) => b.box(n, [P[0] + f[0], f[1], P[1] + f[2]], [P[0] + t[0], t[1], P[1] + t[2]], m, { origin: o, rotation: dir });
  b.group('mast', [P[0], 20, P[1]], () => b.group('crane', [P[0], 20, P[1]], () => {
    oct(b, 'rod', [P[0], 22, P[1]], 2.8, 24, 'y', M.steel);
    beam('head', [-5.5, 30, -4], [5, 36, 4], M.iron); beam('arm', [5, 31.4, -2.5], [ARM + 3, 35.9, 2.5], M.sig); beam('hook', [ARM - 3.5, 30, -3.5], [ARM + 3.5, 32, 3.5], M.iron);
    oct(b, 'lid', [V[0], 28.2, V[1]], 13.8, 2.2, 'y', M.iron); oct(b, 'lid2', [V[0], 29.7, V[1]], 11, 1.8, 'y', M.cu);
    oct(b, 'basket', [V[0], 21, V[1]], 8.6, 9, 'y', M.bars); oct(b, 'basket_top', [V[0], 26, V[1]], 9.4, 2, 'y', M.strap); oct(b, 'basket_low', [V[0], 16.2, V[1]], 9.2, 1.6, 'y', M.strap); oct(b, 'bones', [V[0], 25.6, V[1]], 7.6, 3, 'y', M.chunks('bone'));
    b.box('valve', [V[0] - 9, 30.6, 3], [V[0] - 5, 32.4, 7], M.brass);
    b.group('weight', [V[0] - 7, 32.8, 5], () => { b.box('lever', [V[0] - 8, 32.2, 3.6], [V[0] + 4, 33.8, 6.4], M.iron); b.box('bob', [V[0] + 1.5, 30.8, 3], [V[0] + 5.5, 35, 7], M.brass); });
  }));
  b.group('drip', [T[0], 16, 0], () => { for (const [x, z] of [[-4, 6], [3, 7], [6, -3], [-6, -2]]) b.box(`drop${x}`, [T[0] + x - 1.2, 14.2, z - 1.2], [T[0] + x + 1.2, 16.8, z + 1.2], M.liquid('glue')); });
  meta.fx = [chimney(b, -25.7, -18.7, 3, 48, 8), { kind: 'steam', at: [-22, 34, 5], rise: 13, spread: 2, life: 1, count: 6, size: 0.9, when: [[0.4, 2.8]] }, { kind: 'steam', at: [-15, 25, 0], rise: 20, spread: 12, life: 2, count: 14, size: 1.2, when: [[3.4, 9]] }];
  animate(b, L, {
    mast: { position: (t) => [0, lift(t), 0] }, crane: { rotation: (t) => [0, swing(t), 0] }, weight: { rotation: (t) => [0, 0, t > 0.4 && t < 3 ? 5 * Math.abs(Math.sin((t - 0.4) * Math.PI * 1.15)) : 0] },
    dogs: { position: (t) => [0, -4.6 * pulse(t, 2.9, 3.2, 9.8, 9.98), 0] },
    crust: { scale: (t) => { const k = Math.max(0.01, pulse(t, 5, 7.6, 8.6, 9)); return [k, k, k]; } }, drip: { scale: (t) => { const k = pulse(t, 6, 6.2, 7.2, 7.4); return k < 0.02 ? HID : [1, k, 1]; } },
  });
}
