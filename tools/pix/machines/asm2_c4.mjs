// Assembler round 2, C4: twin star wheels (rotary, bottling-line star wheels). Brief: concepts/spec028/v2/brief.md.
// The hot wheel (left) takes the part from the load lip to the hearth (muffle cut against the firebox D) and under the
// tilt hammer, then hands it over where its teeth mesh with the cold wheel (right); the cold wheel carries it to the
// press, the pots and the out lip. Both wheels index 60 degrees a step together: they are geared rim to rim, and a
// Geneva under the cold wheel takes the drive from the line shaft through a bevel pair. Fire side left, tar side right.
import { mats, base, lineShaft, hammerCam, eccentric, helveHammer, leverPress, pots, muffle, piece, pieceTracks, machineTracks, configure, range, ease, L, DECK, MOVE } from './asm2_kit.mjs';
import * as K from './asm2_kit.mjs';
import { teeth } from '../parts.mjs';

const A = [-7.5, 6.5], B = [5.5, 6.5], R = 6.5, WY = 12, SZ = -10, SY = 14;
const pt = (c, a) => [c[0] + R * Math.sin((a * Math.PI) / 180), WY, c[1] + R * Math.cos((a * Math.PI) / 180)];
const AA = [-90, -150, 150, 90], BA = [-90, -30, 30, 90];
const ST = [...AA.map((a) => pt(A, a)), ...BA.slice(1).map((a) => pt(B, a))];

export const meta = {
  title: 'Assembler C4 (twin star wheels)', note: 'Round 2: a hot wheel hands the part to a cold wheel; seven stops.', footprint: [3, 2], height: 3, tier: 1,
  ports: [
    { id: 'in', kind: 'item', face: 'south', cell: [0, 0] }, { id: 'out', kind: 'item', face: 'south', cell: [2, 0] },
    { id: 'fluid', kind: 'fluid', face: 'north', cell: [1, 1] }, { id: 'drive', kind: 'rotation', face: 'west', cell: [0, 1] },
  ],
  joints: { wheel_a: { type: 'revolute', axis: 'y' }, wheel_b: { type: 'revolute', axis: 'y' }, line_shaft: { type: 'revolute', axis: 'x' }, helve: { type: 'revolute', axis: 'x' }, ram: { type: 'prismatic', axis: 'y' }, pots: { type: 'prismatic', axis: 'y' }, drive_shaft: { type: 'revolute', axis: 'y' }, piece: { type: 'free', respawn: true, why: 'the work piece' }, cog: { type: 'free', respawn: true, why: 'the cold part from the magazine' } },
};

function wheel(b, M, name, c, a0, dir) {
  b.prism(`${name}_column`, [c[0], DECK + 1.5, c[1]], 2.2, 3, 'y', M.iron, 8);
  b.group(name, [c[0], DECK, c[1]], () => {
    b.prism(name, [c[0], WY - 3, c[1]], 5.2, 2, 'y', M.disk, 12);
    teeth(b, `${name}_t`, [c[0], WY - 3, c[1]], 'y', 6.4, 9, 1.8, 1.4, M.tooth, { phase: dir > 0 ? 10 : 0 });
    range(6).forEach((i) => {
      const a = a0 + 60 * i, [x, , z] = pt(c, a);
      b.box(`${name}_arm#${i + 1}`, [c[0] - 0.9, WY - 2.2, c[1] + 3], [c[0] + 0.9, WY - 1.4, c[1] + R], M.iron, { origin: [c[0], WY - 2, c[1]], rotation: [0, a, 0] });
      b.box(`${name}_shoe#${i + 1}`, [x - 2.2, WY - 1.4, z - 2.2], [x + 2.2, WY, z + 2.2], dir > 0 ? M.sigBar : M.iron);
    });
  });
}

export function build(b, { mat }) {
  configure({ stops: 7, hearth: 1, hammer: 2, press: 4 });
  const M = mats(mat);
  base(b, M);
  lineShaft(b, M, -9, 23, SY, SZ, [8, 14, 21], () => {
    hammerCam(b, M, ST[2][0], SY, SZ);
    eccentric(b, M, 'press_eccentric', 1, SY - 1, SZ, 2.4);
    eccentric(b, M, 'pot_cam', 19, SY - 1, SZ, 2.2);
    b.prism('bevel_a', [5.5, SY, SZ], 2.6, 1.6, 'x', M.disk, 8);
    teeth(b, 'bevel_a_t', [5.5, SY, SZ], 'x', 3.4, 4, 1.4, 1, M.tooth);
  });
  b.group('drive_shaft', [5.5, DECK, SZ + 3.2], () => {
    b.prism('drive_shaft', [5.5, (DECK + SY - 3) / 2, SZ + 3.2], 0.9, SY - 3 - DECK, 'y', M.shaft, 8);
    b.prism('bevel_b', [5.5, SY - 2.6, SZ + 3.2], 2.4, 1.4, 'y', M.disk, 8);
  });
  wheel(b, M, 'wheel_a', A, AA[0], -1);
  wheel(b, M, 'wheel_b', B, 90, 1);
  b.box('transfer_guide', [-2.6, WY - 0.2, 2.6], [0.6, WY + 2.2, 3.4], M.iron);
  muffle(b, M, [-15.5, -1], [-6.5, 4], WY, 'roof');
  helveHammer(b, M, ST[2][0], ST[2][2], WY, -14, { anvilTop: WY - 1.6, anvilHalf: 2.4 });
  leverPress(b, M, ST[4][0], ST[4][2], WY, -3.4, ST[4][2] + 1.2, { top: 30, colHalf: 2 });
  // the cold part comes down a chute into the press guide; a pull rod from the eccentric works the press lever
  b.box('press_chute', [ST[4][0] - 1.5, 30, ST[4][2] - 1.5], [ST[4][0] + 1.5, 33, ST[4][2] + 1.5], M.iron);
  b.box('press_rod', [0.4, SY + 1, SZ - 0.8], [1.6, 28, SZ + 0.8], M.iron);
  b.box('press_rod#2', [0.4, 27, SZ - 0.8], [1.6, 28.5, ST[4][2] - 2], M.iron);
  pots(b, M, ST[5][0], ST[5][2], WY, [ST[5][0], ST[5][2]], { by: DECK - 1, split: true });
  b.box('pot_lever', [18.5, DECK + 2, SZ + 2], [20, DECK + 3.5, 12], M.iron);
  b.box('tar_pipe', [-4, 3, -15.8], [22, 5, -14.2], M.cuPipe);
  b.box('tar_pipe#2', [20.5, 3, -15.8], [22.5, 5, 9], M.cuPipe);
  b.box('load_lip', [-18, 12.5, 7.5], [-13, 14, 11], M.iron);
  b.box('out_lip', [12, WY - 2, 4], [17, WY - 0.6, 11], M.iron);
  piece(b, M);

  const move = (k, u) => (k < 3 ? pt(A, AA[k] - 60 * u) : pt(B, BA[k - 3] + 60 * u));
  const tracks = pieceTracks({ at: (k) => ST[k], move, mag: [ST[4][0], WY + 9, ST[4][2]], out: [[14.5, WY, 7], [17, WY - 1, 12.5]] });
  const samples = range(L * 20 + 1).map((q) => q / 20);
  const steps = (t) => { const k = Math.floor(t / K.SEG), u = Math.max(0, (t - k * K.SEG - K.DW) / MOVE); return k + ease(Math.min(1, u)); };
  const wa = { rotation: samples.map((t) => [t, [0, t >= L ? -420 : -60 * steps(t), 0]]) };
  const wb = { rotation: samples.map((t) => [t, [0, t >= L ? 420 : 60 * steps(t), 0]]) };
  const dshaft = { rotation: range(L * 4 + 1).map((q) => [q / 4, [0, 360 * q / 4, 0]]) };
  b.anim('working', L, { ...tracks, ...machineTracks({ lift: 22 }), wheel_a: wa, wheel_b: wb, drive_shaft: dshaft });
}
