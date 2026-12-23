// V1 Bell, third version: the polished bell leads. The steam main hugs the hearth under the pan, each lift stands on
// its port instead of running through it, and spent steam leaves by open pipes behind the lifts.
import { M, oct, ring, chimney, portBox, pulse, ramp, hsh, HID } from '../lib.mjs';
import { skin, pipe, valve, fire, V, clip, still, shown, flicker, openEnd } from '../lib_v2.mjs';
const L = 8, UP = 11, LX = 20.8, BX = -18.3, BZ = 18.3, PY = 18.6, MY = 20.4, LY = 14.3, PZ = 19.3, VX = -10.2, EZ = -9;
const lift = (t) => UP * pulse(t, 3.4, 4.6, 7, 7.9);
export const meta = {
  title: 'Bell', footprint: [3, 3], height: 3, shots: [1.2, 2.5, 4, 6.5], hero: { shot: 3, yaw: 12, pitch: 27 },
  ports: [{ id: 'in', kind: 'item', face: 'west', cell: [1, 0] }, { id: 'out', kind: 'item', face: 'south', cell: [2, 0] }, { id: 'brine', kind: 'fluid', face: 'east', cell: [1, 0] }],
  joints: { bell: { type: 'prismatic', axis: 'y' }, weight: { type: 'revolute', axis: 'z' }, steam_valve: { type: 'revolute', axis: 'z' }, bath: { type: 'free', why: 'level' }, crust: { type: 'free', why: 'salt' }, dogs: { type: 'free', why: 'clamps' }, pour: { type: 'free', why: 'liquor' }, fire: { type: 'free', why: 'flames' }, boiler_fire: { type: 'free', why: 'flames' } },
};
export function build(raw) {
  const b = skin(raw, { calm: true });
  b.box('plinth', [-23.95, 0, -23.95], [23.95, 3, 23.95], M.stone);
  b.box('hearth', [-17, 2.98, -17], [17, 15, 17], M.brick);
  b.box('corner1', [14, 3, 13.6], [18, 15.5, 18], M.iron);
  b.box('band', [-17.8, 13, -17.8], [17.8, 15.6, 17.8], M.strap);
  b.box('mouth', [-9, 3.2, 16.5], [3, 11.7, 18], V.cold); fire(b, 'fire', [-8, 3.3, 17.6], [2, 10.8, 18.4]); b.box('sill', [-10, 3, 18.4], [4, 4.2, 22], M.iron);
  b.box('lintel', [-10.4, 11.6, 16.9], [4.4, 12.8, 18.8], M.iron); for (const x of [-10.2, 2.8]) b.box(`jamb${x}`, [x, 4.2, 16.9], [x + 1.4, 11.6, 18.7], M.iron);
  ring(b, 'pan', [0, 0], 15, 24, 17, 2.4, M.cu); ring(b, 'rim', [0, 0], 23.6, 26, 18.2, 4, M.iron);
  b.group('bath', [0, 16, 0], () => oct(b, 'liquor', [0, 19, 0], 15, 6, 'y', M.liquid('brine')));
  b.group('crust', [0, 22, 0], () => { for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 4 + 8.4 * Math.sqrt(hsh(i, 1, 3)), w = 2 + 3 * hsh(i, 2, 3); b.box(`salt#${i}`, [Math.cos(a) * r - w, 21.6, Math.sin(a) * r - w * 0.7], [Math.cos(a) * r + w, 22.7 + hsh(i, 5, 1), Math.sin(a) * r + w * 0.7], M.salt); } });
  for (const s of [-1, 1]) {
    b.box(`lift_foot${s}`, [s * 17, 3, -5.2], [s * 21, 13.4, 5.2], M.iron); b.box(`lift_seat${s}`, [s * 17.9, 13.5, -4.6], [s * 23.6, 15.2, 4.6], M.strap); b.box(`lift_cyl${s}`, [s * 17.6, 14.9, -3.2], [s * 23.5, 27, 3.2], M.cyl);
    b.box(`lift_tie${s}`, [s * 16.4, 16.4, -2], [s * 17.8, 23.6, 2], M.iron);
    // spent steam leaves by a short open pipe behind each lift when the bell comes down
    b.box(`vent_box${s}`, [s * LX - 1.9, 16, EZ - 1.9], [s * LX + 1.9, 19.8, -3], M.iron); oct(b, `vent${s}`, [s * LX, 29.7, EZ], 1.7, 20, 'y', M.iron); openEnd(b, `vent${s}`, [s * LX, 40.6, EZ], 2.6);
  }
  b.group('bell', [0, 26, 0], () => {
    oct(b, 'skirt', [0, 27.4, 0], 17.6, 2.6, 'y', M.iron); oct(b, 'dome1', [0, 30, 0], 16.4, 3.6, 'y', V.bell); oct(b, 'dome2', [0, 32.6, 0], 13, 2.4, 'y', V.bell);
    b.box('cross', [-23.9, 33.4, -2.6], [23.9, 36.4, 2.6], M.sig); b.box('boss', [-4.5, 33.2, -4.5], [4.5, 36.9, 4.5], M.iron);
    for (const s of [-1, 1]) { b.box(`rod${s}`, [s * LX - 1.8, 15, -1.8], [s * LX + 1.8, 33.4, 1.8], M.steel); b.box(`shoe${s}`, [s * LX - 3, 32.4, -3.2], [s * LX + 3, 33.6, 3.2], M.iron); b.box(`stay${s}`, [s * 10 - 1.5, 31, -1.5], [s * 10 + 1.5, 33.5, 1.5], M.iron); b.box(`clip${s}`, [s * 14 - 1.4, 33.1, -3.2], [s * 14 + 1.4, 36.8, 3.2], M.iron); }
    b.box('valve', [-5, 33.4, 7.4], [2, 35, 10.6], M.brass); oct(b, 'valve_pipe', [-5.4, 34.6, 9], 1.5, 2.6, 'y', M.iron); openEnd(b, 'valve_pipe', [-5.4, 36.8, 9], 2.2);
    b.group('weight', [0, 35.4, 9], () => { b.box('lever', [-2, 34.8, 7.6], [12, 36.4, 10.4], M.iron); b.box('bob', [8, 32.6, 6.8], [12.4, 36.8, 11.2], M.brass); });
  });
  b.group('dogs', [0, 24, 0], () => { for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) b.box(`dog${x}${z}`, [x * 12.6 - 2, 22, z * 12.6 - 2], [x * 12.6 + 2, 29.8, z * 12.6 + 2], M.brass, { rotation: [0, 45, 0] }); });
  // boiler: brick foot built into the hearth, copper drum, brass dome with its own weighted valve, gauge
  b.box('boiler_foot', [BX - 5.4, 2.96, BZ - 5.4], [BX + 5.4, 12.4, BZ + 5], M.brick); b.box('boiler_band', [BX - 5.6, 11.8, BZ - 5.6], [BX + 5.6, 13.4, BZ + 5.6], M.strap);
  b.box('boiler_mouth', [BX - 3.6, 3.4, BZ + 4.6], [BX + 3.6, 10, BZ + 5.3], V.cold); fire(b, 'boiler_fire', [BX - 3, 3.5, BZ + 4.9], [BX + 3, 9.4, BZ + 5.55]);
  oct(b, 'boiler', [BX, 20.4, BZ], 5, 14.2, 'y', V.cuDark); for (const y of [15, 25.6]) oct(b, `boiler_hoop${y}`, [BX, y, BZ], 5.5, 1.5, 'y', M.brass);
  oct(b, 'boiler_top', [BX, 28.1, BZ], 4.2, 1.6, 'y', V.cuDark); b.box('steam_dome', [BX - 2.9, 28.8, BZ - 2.9], [BX + 2.9, 33.4, BZ + 2.9], V.cuDark); b.box('boiler_safety', [BX - 1.3, 33.2, BZ - 1.3], [BX + 1.3, 35.4, BZ + 1.3], M.iron); openEnd(b, 'boiler', [BX, 36.2, BZ], 2);
  b.box('gauge', [BX - 3, 17.8, BZ + 4.8], [BX + 3, 23.8, BZ + 5.6], M.gauge);
  // live steam: a valve on the boiler, then a dark copper main under the pan and above the fire to the right lift;
  // the left lift takes its own short pipe from the steam dome
  const line = { r: 1.3, m: V.pipeDark, joint: M.brass, elbow: V.elbow, lip: 0.6 };
  pipe(b, 'main', [[BX + 4.4, MY, PZ], [VX, MY, PZ], [VX, LY, PZ], [LX, LY, PZ], [LX, LY, 9], [LX, PY, 9], [LX, PY, 3]], line);
  pipe(b, 'branch', [[-LX, 30.8, BZ - 2.6], [-LX, 30.8, 9], [-LX, PY, 9], [-LX, PY, 3]], line);
  valve(b, 'steam_valve', [VX, MY, PZ], 'z', 1, { body: 2.2, reach: 0.2, R: 2.8 });
  b.box('tap', [9, 16.8, 14], [13, 20, 22.6], M.brass); b.box('trough#1', [6, 8.4, 17.6], [18.4, 9.6, 22.98], M.stone); b.box('trough#2', [6, 9.6, 22.1], [18.4, 11.6, 22.98], M.stone); b.box('trough#3', [6, 9.6, 17.6], [7.4, 11.6, 22.1], M.stone); b.box('trough#4', [17, 9.6, 17.6], [18.4, 11.6, 22.1], M.stone);
  b.group('pour', [11, 17, 21.6], () => { b.box('stream', [9.8, 10, 21], [12.2, 17, 22.04], M.liquid('glue')); }); b.box('puddle', [7.4, 9.6, 17.8], [17, 10.6, 22.1], M.liquid('glue'));
  portBox(b, 'out', 'south', 16, 5.6, 24, 'item', 1); b.box('chute', [8.4, 3, 17.8], [17.9, 8.4, 22.6], M.iron);
  portBox(b, 'in', 'west', -24, 8, 0); portBox(b, 'brine', 'east', 24, 8, 0, 'fluid');
  const smoke = chimney(b, -13, -17.8, 3), steam = (o) => ({ kind: 'steam', ...o }), vents = (when, anims) => [-1, 1].map((s) => steam({ at: [s * LX, 41.4, EZ], rise: 13, spread: 1.6, life: 0.9, count: 8, size: 1, when, anims }));
  meta.fx = [{ ...smoke, anims: ['working', 'blocked'] }, { ...smoke, count: 6, when: [[0.8, 4]], anims: ['start'] }, { ...smoke, count: 6, when: [[0, 1.2]], anims: ['stop'] },
    steam({ at: [-5.4, 37.4, 9], rise: 14, spread: 2, life: 1, count: 6, size: 0.9, when: [[0.4, 2.8]], anims: ['working'] }), steam({ at: [0, 24, 0], rise: 22, spread: 14, life: 2, count: 14, size: 1.3, when: [[3.8, 6.8]], anims: ['working'] }),
    ...vents([[6.9, 7.8]], ['working']), ...vents([[1, 2.4]], ['stop']),
    steam({ at: [-5.4, 37.4, 9], rise: 20, spread: 3, life: 0.67, count: 9, size: 1.1, anims: ['blocked'] }), steam({ at: [BX, 37, BZ], rise: 10, spread: 1.4, life: 0.67, count: 6, size: 0.8, anims: ['blocked'] })];
  const cycle = {
    bell: { position: (t) => [0, lift(t), 0] }, weight: { rotation: (t) => [0, 0, t > 0.4 && t < 3 ? 5 * Math.abs(Math.sin((t - 0.4) * Math.PI * 1.15)) : 0] },
    dogs: { position: (t) => [0, -4.5 * pulse(t, 3, 3.4, 7.7, 7.98), 0] },
    bath: { scale: (t) => [1, 1 - 0.45 * pulse(t, 4.4, 6.8, 7.4, 7.9), 1] }, crust: { position: (t) => [0, -2.6 * pulse(t, 4.4, 6.8, 7.4, 7.9), 0], scale: (t) => { const k = Math.max(0.01, ramp(t, 4.6, 6.4) - ramp(t, 7.3, 7.6)); return [k, k, k]; } },
    pour: { scale: (t) => { const k = pulse(t, 1.8, 2, 3, 3.2); return k < 0.02 ? HID : [k, 1, k]; } },
  };
  const rest = still(cycle, 0), heat = (k, n) => ({ fire: { scale: (t) => shown(k(t) * flicker(t, n)) }, boiler_fire: { scale: (t) => shown(k(t) * flicker(t + 0.2 / n, n)) } }), turn = (fn) => ({ steam_valve: { rotation: (t) => [0, 0, fn(t)] } });
  clip(b, 'working', L, { ...cycle, ...heat(() => 1, 1.5), ...turn((t) => 270 - 90 * pulse(t, 6.8, 7.1, 7.6, 7.95)) });
  clip(b, 'idle', 2, { ...rest, ...heat(() => 0, 1), ...turn(() => 0) });
  clip(b, 'start', 4, { ...rest, ...heat((t) => ramp(t, 0.2, 1.8), 1.5), ...turn((t) => 270 * ramp(t, 2, 3.6)) }, true);
  clip(b, 'blocked', 2, { ...rest, weight: { rotation: (t) => [0, 0, 6 + 3 * Math.sin(2 * Math.PI * t * 2)] }, ...heat(() => 1, 1.5), ...turn(() => 270) });
  clip(b, 'stop', 4, { ...rest, ...heat((t) => 1 - ramp(t, 1.6, 3.4), 1.5), ...turn((t) => 270 * (1 - ramp(t, 0.2, 1.6))) }, true);
}
