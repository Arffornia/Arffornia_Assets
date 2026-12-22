// P5 Turret: four dies on a turntable. A quarter turn at a time each plate is loaded, heated at the brick hearth, pressed
// by the lying knee against the fixed centre post, and thrown out in front.
import { M, oct, boiler, chimney, portBox, animate, toggle, head, tie, pulse, ramp, tracksOf, HID, lifter, rack } from '../lib.mjs';
const L = 5, Y = 21, A = 10, X = -28.6, C = [19, 2], RT = 15, TH = 40, KX = X + A; const theta = (t) => TH * (1 - pulse(t, 0.8, 1.7, 2.4, 3.2)), turn = (t) => 90 * ramp(t, 3.5, 4.9);
export const meta = { title: 'Turret', footprint: [5, 3], height: 3, shots: [0.4, 1.3, 2.1, 4.2], hero: { shot: 1, yaw: 14, pitch: 31, dist: 10.8 },
  ports: [{ id: 'in', kind: 'item', face: 'east', cell: [1, 1] }, { id: 'out', kind: 'item', face: 'south', cell: [3, 0] }, { id: 'fuel', kind: 'item', face: 'west', cell: [0, 0] }], joints: { table: { type: 'revolute', axis: 'y' }, rod: { type: 'prismatic', axis: 'y' } } };
export function build(b) {
  const [cx, cz] = C; b.box('plinth', [-40, 0, -24], [40, 3, 24], M.stone);
  boiler(b, [-38, 4], -16, { y: 11, r: 6.4, d: 6.6, door: 'west' }); oct(b, 'collar', [cx, 6, cz], 9, 6, 'y', M.stone);
  // turntable and four dies; the fixed anvil post stands through its middle
  oct(b, 'post', [cx, 21, cz], 5, 27, 'y', M.iron); 
  b.group('table', [cx, 11, cz], () => {
    oct(b, 'disc', [cx, 10.8, cz], RT + 2.6, 3.4, 'y', M.iron); oct(b, 'disc_e', [cx, 10.8, cz], RT + 3.4, 1.8, 'y', M.sig);
    for (let i = 0; i < 4; i++) { const r = [0, i * 90, 0], o = [cx, 11, cz], bx = (n, f, t, m) => b.box(`${n}${i}`, [cx + f[0], f[1], cz + f[2]], [cx + t[0], t[1], cz + t[2]], m, { origin: o, rotation: r });
      bx('die', [6, 12.5, -7.4], [11.4, 28.4, 7.4], M.iron); bx('die_l', [11, 12.5, -7], [13.6, 15.4, 7], M.sig); bx('die_s', [11.3, 15.4, -7.2], [12.4, 27.6, -5.6], M.sig); bx('die_r', [11.3, 15.4, 5.6], [12.4, 27.6, 7.2], M.sig); 
      for (const [n, m, g] of [['raw', M.part('bone'), 2.4], ['hot', M.part('hotp'), 2.4], ['fin', M.part('phen'), 1.5]]) b.group(`${n}${i}`, [cx, 21, cz], () => bx(`pl_${n}`, [11.4, 15.5, -5.4], [11.4 + g, 26.5, 5.4], m)); }
  });
  // hearth at the back, chimney over it
  b.box('hearth', [cx - 11, 3, -23.4], [cx + 11, 12, -16], M.brick); b.box('hood', [cx - 11, 26, -23.4], [cx + 11, 31, -14.6], M.brick); for (const s of [-1, 1]) b.box(`jamb${s}`, [cx + s * 9 - 2, 12, -23.4], [cx + s * 9 + 2, 26, -16], M.brick); b.box('fire', [cx - 7, 12, -23], [cx + 7, 26, -21], M.sootBrick); b.box('coals', [cx - 7, 12, -21], [cx + 7, 14.4, -16.4], M.firebed);
  for (let i = 0; i < 4; i++) b.box(`fl${i}`, [cx - 6 + i * 3.4, 14.2, -20.4 + (i % 2)], [cx - 3.6 + i * 3.4, 17.4 + (i % 2) * 2, -18.4 + (i % 2)], M.flame); const st = chimney(b, cx, -18.2, 31, 48, 9);
  // knee
  head(b, 'back', [-38, -30], [6, 35], [cz - 9.4, cz + 10], { out: -1 });
  const tg = toggle(b, 'k', [X, Y, cz], A, 1, 'y', { w: 8, d: 6, theta, platen: (p) => { b.box('ram', [p, 9, cz - 9], [p + 4, 28, cz + 9], M.iron); b.box('ram_f', [p + 0.6, 13, cz + 8.9], [p + 3.4, 25, cz + 9.8], M.sig); b.box('ram_s', [p + 4, 17, cz - 4], [p + 12.2, 25, cz + 4], M.steel); b.box('ram_d', [p + 12.2, 15.6, cz - 5.4], [p + 14.6, 26.4, cz + 5.4], M.die); } });
  for (const s of [-1, 1]) { tie(b, `tie${s}`, -30, cx - 5, 32, cz + s * 6.6, 2.1); tie(b, `tieb${s}`, -30, -1, 6.4, cz + s * 6.6, 1.9); } b.box('yoke', [cx - 5, 29, cz - 9.4], [cx + 5, 35.6, cz + 9.4], M.sig); b.box('stop', [-1.4, 3, cz - 9], [1.6, 9, cz + 9], M.iron);
  lifter(b, 'rod', [KX - 0.6, Y, cz], { top: 7.8, d: 6, r: 4.8 });
  b.box('pipe', [KX - 2, 4, -10], [KX + 2, 7.4, cz - 4], M.cuPlain);
  b.box('slide', [cx - 6, 5, 17], [cx + 6, 7, 23], M.steel); portBox(b, 'out', 'south', 16, 8, 24, 'item', 2.4); portBox(b, 'fuel', 'west', -40, 8, -16, 'item', 2.2); portBox(b, 'in', 'east', 40, 24, 0, 'item', 4);
  b.box('in_post', [36.6, 3, -5], [39, 18.6, 5], M.iron); b.box('in_ch', [35, 18, -5], [38, 20, 7], M.steel);
  rack(b, [31, 17]);
  meta.fx = [st, { kind: 'steam', at: [KX, 9, cz + 6], dir: [0, 0.5, 0.8], rise: 12, spread: 3, life: 0.7, count: 7, size: 0.9, when: [[2.4, 3.1]] }, { kind: 'steam', at: [cx - 14, 27, cz], rise: 10, spread: 5, life: 0.7, count: 6, size: 0.8, when: [[1.6, 2.3]] }]; Object.assign(meta.joints, tg.joints); meta.ports[0].cell = [1, 1];
  // slots: 0 = east (load), 1 = north (heat), 2 = west (press), 3 = south (eject)
  const on = (f) => ({ scale: (t) => (f(t) ? [1, 1, 1] : HID) }), off = on(() => false), tr = { table: { rotation: (t) => [0, turn(t), 0] } };
  tr.raw0 = { ...on((t) => t > 0.3), position: (t) => [3 * (1 - ramp(t, 0.3, 0.9)), 0, 0] }; tr.hot0 = tr.fin0 = off; tr.raw1 = on((t) => t < 1.6); tr.hot1 = on((t) => t >= 1.6); tr.fin1 = off; tr.raw2 = off; tr.hot2 = on((t) => t < 1.65); tr.fin2 = on((t) => t >= 1.65); tr.raw3 = tr.hot3 = off;
  tr.fin3 = { ...on((t) => t < 1.8), position: (t) => { const u = Math.max(0, Math.min(1, (t - 0.8) / 1)); return [0, -7 * u * u, 5 * u]; } };
  animate(b, L, tracksOf(tg.tracks, tr, { rod: { position: (t) => [0, -tg.knee(t), 0] } }));
}
