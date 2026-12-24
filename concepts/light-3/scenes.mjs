// What each picture shows. Places and heights in blocks. One camera per block, so sizes compare.
import { mirrorId, PIVOT, ray } from './mirrors.mjs';
import { C } from './detectors.mjs';
import './boilers.mjs';
const S = 3 / 16, H = PIVOT / 16 + S, tree = (x, z) => ({ id: 'tree', at: [x, 0, z] }), out = (at, r, L) => at.map((v, i) => v + r[i] * L), yard = { id: 'yard', at: [0, 0, 0] };
const AIM = [5, 0], hot = '#ffcf7a', blue = '#9cc8e2', orange = '#f7bd6b';
export const SCENES = {};
for (const k of 'abc') {
  const id = mirrorId(k, AIM);
  SCENES[`mirror_${k}_wide`] = { put: [yard, { id, at: [0, S, 0] }, { id: 'sam', at: [-2, S, 0.3], yaw: 74, pose: { arm1: [-62, 0, 0] } }, tree(-8, -9), tree(6, -13)], rays: [{ a: [0, H, 0], sun: 9 }, { a: [0, H, 0], b: out([0, H, 0], ray(AIM), 14) }], cam: { yaw: 24, pitch: 14, d: 10.4, at: [0, 1.6, 0] }, reach: 9 };
  SCENES[`mirror_${k}_close`] = { put: [yard, { id, at: [0, S, 0] }, tree(9, 9), tree(-3, 13)], rays: [{ a: [0, H, 0], b: out([0, H, 0], ray(AIM), 14) }], cam: { yaw: 152, pitch: 16, d: 6.5, at: [0, 1.45, 0] }, reach: 6 };
  const three = [[1, 0], [2, 0], [3, 1]];
  SCENES[`mirror_${k}_steps`] = { size: [1500, 640], put: [yard, ...three.map((a, i) => ({ id: mirrorId(k, a), at: [(i - 1) * 2.7, S, 0] }))], rays: three.map((a, i) => { const p = [(i - 1) * 2.7, H, 0]; return { a: p, b: out(p, ray(a), 20), w: 0.13 }; }), cam: { yaw: 0, pitch: 33, d: 9.4, at: [0, 1.0, 0.3], fov: 25 }, marks: three.map((a, i) => ({ p: [(i - 1) * 2.7 - 0.6, 0.1, 1.9], d: [0, 0], t: ['15°', '30°', '45° et 15° vers le haut'][i], c: orange })), reach: 8 };
}
const REL = { a: [-10, 48, 12], b: [0, 47, 0], c: [-3, 48, -3], d: [-7, 48, 0] };
const FIELD = [[-9.4, 5.2], [-1.2, 8.6], [10, 6.4], [12.4, 1.6]];
for (const k of 'abcd') {
  const T = [[-4.8, 9, 'steel', 0], [4.8, 5, 'brick', 0]], hit = (tx, h, [x, z]) => { const dx = x - tx, m = 1.2 / Math.max(Math.abs(dx), Math.abs(z)); return [tx + dx * m, h + 1.5, z * m]; };
  const shots = [[0, FIELD[0]], [0, FIELD[1]], [1, FIELD[2]], [1, FIELD[3]]];
  SCENES[`boiler_${k}_wide`] = { size: [1400, 1200], put: [...T.flatMap(([x, h, t]) => [{ id: `tower_${t}`, at: [x, 0, 0] }, { id: `boiler_${k}`, at: [x, h, 0] }, { id: 'steam', at: [x + REL[k][0] / 16, h + REL[k][1] / 16, REL[k][2] / 16] }]), { id: 'sam', at: [0.4, 0, 2.6], yaw: 20 }, ...shots.map(([i, [x, z]]) => { const [tx, h] = T[i], a = Math.round(Math.atan2(tx - x, -z) / (Math.PI / 12)), v = Math.round(Math.atan2(h - 0.4, Math.hypot(tx - x, z)) / (Math.PI / 12)); return { id: mirrorId('a', [a, v]), at: [x, 0, z] }; }), tree(-14, -11), tree(13, -13), tree(1, -18)],
    rays: shots.map(([i, m]) => ({ a: [m[0], PIVOT / 16, m[1]], b: hit(T[i][0], T[i][1], m), w: 0.15 })), cam: { yaw: 16, pitch: 9, d: 34, at: [0.3, 5.6, 0.6] }, reach: 18 };
  const h = 9;
  SCENES[`boiler_${k}_close`] = { size: [1400, 1200], put: [{ id: 'tower_steel', at: [0, 0, 0] }, { id: `boiler_${k}`, at: [0, h, 0] }, { id: 'steam', at: [REL[k][0] / 16, h + REL[k][1] / 16, REL[k][2] / 16] }, { id: 'sam', at: [-3.4, 9, 0.6], yaw: 60 }, { id: 'perch', at: [-3.4, 0, 0.6] }, tree(-13, -14), tree(9, -18)], rays: [{ a: [2.6, h - 3.2, 9], b: [0.18, h + 1.5, 1.2], w: 0.2 }, { a: [9, h - 3.2, 1], b: [1.2, h + 1.5, 0.1], w: 0.2 }], cam: { yaw: 33, pitch: 17, d: 11.6, at: [0, h + 1.1, 0] }, reach: 7,
    marks: [{ p: [1.7, h - 0.7, 5.6], d: [-60, 130], t: 'lumière', c: hot }, { p: [-1, h + 0.5, 1.6], d: [-230, 150], t: 'eau', c: blue }, { p: [1, h + 2.5, 1.6], d: [40, -330], t: 'vapeur', c: orange }] };
}
const Y = C / 16, beams = (k) => (k === 'c' ? [{ a: [0, Y, 2.9], b: [0, Y, 17], tone: 'a', w: 0.24 }, { a: [0, Y, -3.3], b: [0, Y, -30], tone: 'a', w: 0.24 }] : [{ a: [0, Y, 0.2], b: [0, Y, 17], tone: 'a', w: 0.24 }, { a: [0, Y, -0.2], b: [0, Y, -30], tone: 'a', w: 0.24 }]);
for (const k of 'abcd') {
  const id = `detector_${k}11`, yaw = k === 'b' ? 52 : 38;
  SCENES[`detector_${k}_wide`] = { size: [1400, 1050], put: [{ id, at: [0, 0, 0] }, { id: 'sam', at: [4.7, 0, 1.6], yaw: 250 }, { id: 'alix', at: [-3.4, 0, 5.2], yaw: 160 }, tree(-12, -10), tree(11, -13)], rays: beams(k), cam: { yaw, pitch: 15, d: 23.5, at: [0.2, 3.3, 0] }, reach: 11 };
  const z = { a: 0.4, b: 0, c: 2.5, d: 0 }[k]; SCENES[`detector_${k}_close`] = { size: [1400, 1050], put: [{ id, at: [0, 0, 0] }, tree(-12, -12), tree(4, -17)], rays: beams(k), cam: { yaw: { a: 42, b: 70, c: 50, d: 30 }[k], pitch: { a: 26, b: 12, c: 14, d: 10 }[k], d: 10.5, at: [0, Y + (k === 'a' ? 0.5 : 0), z] }, reach: 8, marks: [{ p: [0, Y, { a: 0.4, b: 0, c: 2.56, d: 0 }[k]], d: [k === 'd' ? -330 : -300, 300], t: 'le choc', c: '#d9c2ff' }] };
  SCENES[`detector_${k}_steps`] = { size: [1700, 560], put: [8, 9, 10, 11].map((l, i) => ({ id: `detector_${k}${l}`, at: [(i - 1.5) * 10.4, 0, 0], yaw: k === 'b' ? -52 : -34 })), cam: { yaw: 0, pitch: 13, d: 46, at: [0, 3.0, 0], fov: 18 }, marks: [8, 9, 10, 11].map((l, i) => ({ p: [(i - 1.5) * 10.4, 0, 6], d: [0, 0], t: `étape ${l}` })), reach: 24 };
}
export const SHAPES = {
  mirror: ['a', 'b', 'c'].map((k) => ({ put: [{ id: mirrorId(k, AIM), at: [0, 0, 0] }], cam: { yaw: 90, pitch: 4, d: 9, at: [0, 1.3, 0] } })),
  boiler: [...'abcd'].map((k) => ({ put: [{ id: `boiler_${k}`, at: [0, 0, 0] }], cam: { yaw: 24, pitch: 10, d: 11, at: [0, 1.5, 0] } })),
  detector: [...'abcd'].map((k) => ({ put: [{ id: `detector_${k}11`, at: [0, 0, 0] }], cam: { yaw: 62, pitch: 12, d: 23, at: [0, 3.4, 0] } })),
};
