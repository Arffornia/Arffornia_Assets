// Assembler round 2, C1: indexing table with a Geneva wheel (A2 and L1 lineage). Brief: concepts/spec028/v2/brief.md.
// A round table carries 6 cradles past load, hearth (muffle hood over its back-left edge), tilt hammer, press, pots and
// out, 60 degrees a step. Drive: firebox -> line shaft along the back -> bevel pair -> vertical shaft into the deck ->
// Geneva crank under the table. Cams on the same shaft lift the helve and work the press.
import { mats, base, lineShaft, hammerCam, eccentric, helveHammer, leverPress, pots, muffle, piece, pieceTracks, machineTracks, configure, range, ease, SEG, DW, MOVE, L, DECK } from './asm2_kit.mjs';
import { teeth } from '../parts.mjs';

const C = [2, 3], R = 9, WY = 12, SZ = -12, SY = 14;
const ANG = range(6).map((k) => -60 - 60 * k);
const at = (a) => [C[0] + R * Math.sin((a * Math.PI) / 180), WY, C[1] + R * Math.cos((a * Math.PI) / 180)];
const ST = ANG.map(at);

export const meta = {
  title: 'Assembler C1 (Geneva indexing table)', note: 'Round 2: one table, six stops: load, hearth, hammer, press, pots, out.', footprint: [3, 2], height: 3, tier: 1,
  ports: [
    { id: 'in', kind: 'item', face: 'south', cell: [0, 0] }, { id: 'out', kind: 'item', face: 'south', cell: [2, 0] },
    { id: 'fluid', kind: 'fluid', face: 'north', cell: [1, 1] }, { id: 'drive', kind: 'rotation', face: 'west', cell: [0, 1] },
  ],
  joints: { table: { type: 'revolute', axis: 'y' }, line_shaft: { type: 'revolute', axis: 'x' }, helve: { type: 'revolute', axis: 'x' }, ram: { type: 'prismatic', axis: 'y' }, pots: { type: 'prismatic', axis: 'y' }, geneva_shaft: { type: 'revolute', axis: 'y' }, piece: { type: 'free', respawn: true, why: 'the work piece' }, cog: { type: 'free', respawn: true, why: 'the cold part from the magazine' } },
};

export function build(b, { mat }) {
  configure();
  const M = mats(mat);
  base(b, M);
  lineShaft(b, M, -9, 23, SY, SZ, [-4, 9, 21], () => {
    hammerCam(b, M, ST[2][0], SY, SZ);
    eccentric(b, M, 'press_eccentric', 16, SY - 1, SZ, 2.6);
    b.prism('bevel_a', [6.6, SY, SZ], 2.6, 1.6, 'x', M.disk, 8);
    teeth(b, 'bevel_a_t', [6.6, SY, SZ], 'x', 3.4, 4, 1.4, 1, M.tooth);
  });
  b.group('geneva_shaft', [6.6, DECK, SZ + 3.2], () => {
    b.prism('geneva_shaft', [6.6, (DECK + SY - 3) / 2, SZ + 3.2], 0.9, SY - 3 - DECK, 'y', M.shaft, 8);
    b.prism('bevel_b', [6.6, SY - 2.6, SZ + 3.2], 2.4, 1.4, 'y', M.disk, 8);
  });
  // table on its column, the Geneva star under it, six cradles on brackets past the rim
  b.prism('table_column', [C[0], DECK + 1, C[1]], 3, 2, 'y', M.iron, 8);
  b.group('table', [C[0], DECK, C[1]], () => {
    b.prism('geneva', [C[0], DECK + 2.6, C[1]], 5, 1.6, 'y', M.disk, 12);
    range(6).forEach((i) => b.box(`geneva_arm#${i + 1}`, [C[0] - 1.4, DECK + 1.8, C[1]], [C[0] + 1.4, DECK + 3.4, C[1] + 8], M.iron, { origin: [C[0], DECK + 2.6, C[1]], rotation: [0, -30 - 60 * i, 0] }));
    b.prism('table', [C[0], WY - 2.6, C[1]], 6.5, 2.4, 'y', M.disk, 12);
    ANG.forEach((a, i) => {
      b.box(`cradle_arm#${i + 1}`, [C[0] - 1, WY - 2.4, C[1] + 5], [C[0] + 1, WY - 1, C[1] + R], M.iron, { origin: [C[0], WY - 2, C[1]], rotation: [0, a, 0] });
      const [x, , z] = at(a);
      b.box(`cradle#${i + 1}`, [x - 2.6, WY - 1.5, z - 2.6], [x + 2.6, WY, z + 2.6], M.iron);
    });
  });
  // hearth: muffle hood over the table's back-left stop, open to the front and east, its west wall the firebox's
  muffle(b, M, [-9.5, -8], [-1, 2.5], WY, 'open');
  helveHammer(b, M, ST[2][0], ST[2][2], WY, -15, { anvilTop: WY - 1.6 });
  leverPress(b, M, ST[3][0], ST[3][2], WY, 16, -7, { top: 30, magazine: [16, 2] });
  b.box('press_link', [15, SY + 1, SZ - 0.8], [17, 27, SZ + 0.8], M.iron);
  pots(b, M, ST[4][0], ST[4][2], WY, [16.5, 9.5]);
  b.box('tar_pipe', [-4, 3, -15.8], [22, 5, -14.2], M.cuPipe);
  b.box('tar_pipe#2', [20.5, 3, -15.8], [22.5, 5, 6], M.cuPipe);
  // load lip from I, out lip and chute to O
  b.box('load_lip', [-13, 12.5, 6], [-4, 14, 11], M.iron);
  b.box('out_lip', [-1, WY - 2, 12], [13, WY - 0.6, 15], M.iron);
  piece(b, M);

  const step = (k, u) => { const [x, , z] = at(ANG[k] - 60 * u); return [x, WY, z]; };
  const tracks = pieceTracks({ at: (k) => ST[k], move: step, mag: [16, WY - 0.4, 2], out: [[ST[5][0], WY, 14], [14, WY - 1, 14]] });
  const turn = (t) => { const k = Math.floor(t / SEG), u = Math.max(0, (t - k * SEG - DW) / MOVE); return -60 * (k + ease(Math.min(1, u))); };
  const samples = range(L * 20 + 1).map((q) => q / 20);
  const table = { rotation: samples.map((t) => [t, [0, t >= L ? -360 : turn(t), 0]]) };
  const gshaft = { rotation: range(L * 4 + 1).map((q) => [q / 4, [0, 360 * q / 4, 0]]) };
  b.anim('working', L, { ...tracks, ...machineTracks({ lift: 22 }), table, geneva_shaft: gshaft });
}
