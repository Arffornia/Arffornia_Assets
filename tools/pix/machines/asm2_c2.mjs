// Assembler round 2, C2: swinging tong arm (A2 rotary lineage, the owner's "arm that takes the object to each step").
// Brief: concepts/spec028/v2/brief.md. A low column in the middle turns one forked arm 60 degrees a step (Geneva under
// the deck, fed by a bevel pair from the line shaft); a fixed face cam under the collar lifts the arm while it swings,
// so the part clears the station beds. The stations stand still: load saddle, hearth floor under the muffle, anvil,
// press bed, pots (the arm would lower the part into them), out lip.
import { mats, base, lineShaft, hammerCam, eccentric, helveHammer, leverPress, pots, muffle, piece, pieceTracks, machineTracks, configure, range, ease, SEG, DW, MOVE, L, DECK } from './asm2_kit.mjs';
import { teeth } from '../parts.mjs';

const C = [2, 3], R = 9, WY = 12, SZ = -12, SY = 14, LIFT = 2.5;
const ANG = range(6).map((k) => -60 - 60 * k);
const at = (a) => [C[0] + R * Math.sin((a * Math.PI) / 180), WY, C[1] + R * Math.cos((a * Math.PI) / 180)];
const ST = ANG.map(at);

export const meta = {
  title: 'Assembler C2 (swinging tong arm)', note: 'Round 2: one arm carries the part to six fixed stations.', footprint: [3, 2], height: 3, tier: 1,
  ports: [
    { id: 'in', kind: 'item', face: 'south', cell: [0, 0] }, { id: 'out', kind: 'item', face: 'south', cell: [2, 0] },
    { id: 'fluid', kind: 'fluid', face: 'north', cell: [1, 1] }, { id: 'drive', kind: 'rotation', face: 'west', cell: [0, 1] },
  ],
  joints: { arm: { type: 'free', why: 'revolute about y plus the face-cam lift' }, line_shaft: { type: 'revolute', axis: 'x' }, helve: { type: 'revolute', axis: 'x' }, ram: { type: 'prismatic', axis: 'y' }, pots: { type: 'prismatic', axis: 'y' }, drive_shaft: { type: 'revolute', axis: 'y' }, piece: { type: 'free', respawn: true, why: 'the work piece' }, cog: { type: 'free', respawn: true, why: 'the cold part from the magazine' } },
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
  b.group('drive_shaft', [6.6, DECK, SZ + 3.2], () => {
    b.prism('drive_shaft', [6.6, (DECK + SY - 3) / 2, SZ + 3.2], 0.9, SY - 3 - DECK, 'y', M.shaft, 8);
    b.prism('bevel_b', [6.6, SY - 2.6, SZ + 3.2], 2.4, 1.4, 'y', M.disk, 8);
  });
  // fixed face cam: a ring with six ramps between the stops, under the arm's collar
  b.prism('face_cam', [C[0], DECK + 1, C[1]], 4.2, 2, 'y', M.disk, 12);
  range(6).forEach((i) => b.box(`face_cam_ramp#${i + 1}`, [C[0] - 1.2, DECK + 2, C[1] + 2.2], [C[0] + 1.2, DECK + 3, C[1] + 4.4], M.iron, { origin: [C[0], DECK + 2, C[1]], rotation: [0, -30 - 60 * i, 0] }));
  b.group('arm', [C[0], DECK, C[1]], () => {
    b.prism('arm_collar', [C[0], (DECK + 3 + WY + 4) / 2, C[1]], 2.4, WY + 1 - DECK - 3, 'y', M.iron, 8);
    b.prism('arm_cap', [C[0], WY + 5, C[1]], 3.2, 1.4, 'y', M.disk, 8);
    const a0 = ANG[0];
    const rot = { origin: [C[0], WY + 1, C[1]], rotation: [0, a0, 0] };
    b.box('arm_bar', [C[0] - 1.8, WY + 1.8, C[1] + 1.5], [C[0] + 1.8, WY + 4.4, C[1] + 4.6], M.sigBar, rot);
    b.box('arm_cross', [C[0] - 5.8, WY + 1.8, C[1] + 4.6], [C[0] + 5.8, WY + 4.4, C[1] + 6.4], M.sigBar, rot);
    for (const s of [-1, 1]) b.box(`arm_jaw#${s > 0 ? 2 : 1}`, [C[0] + s * 4.9 - 1, WY + 0.2, C[1] + 6.4], [C[0] + s * 4.9 + 1, WY + 4.4, C[1] + 12], M.sigBar, rot);
  });
  // fixed station beds
  b.box('load_bed', [ST[0][0] - 2.6, DECK, ST[0][2] - 2.6], [ST[0][0] + 2.6, WY, ST[0][2] + 2.6], M.iron);
  b.box('hearth_bed', [ST[1][0] - 3, DECK, ST[1][2] - 3], [ST[1][0] + 3, WY, ST[1][2] + 3], M.brick);
  b.box('press_bed', [ST[3][0] - 2.8, DECK, ST[3][2] - 2.8], [ST[3][0] + 2.8, WY, ST[3][2] + 2.8], M.anvil);
  muffle(b, M, [-9.5, -8], [-1, 2.5], WY, 'open');
  helveHammer(b, M, ST[2][0], ST[2][2], WY, -15, { anvilTop: WY });
  leverPress(b, M, ST[3][0], ST[3][2], WY, 16, -7, { top: 30, magazine: [16, 2] });
  b.box('press_link', [15, SY + 1, SZ - 0.8], [17, 27, SZ + 0.8], M.iron);
  pots(b, M, ST[4][0], ST[4][2], WY, [16.5, 9.5], { by: DECK - 1 });
  b.box('tar_pipe', [-4, 3, -15.8], [22, 5, -14.2], M.cuPipe);
  b.box('tar_pipe#2', [20.5, 3, -15.8], [22.5, 5, 6], M.cuPipe);
  b.box('load_lip', [-13, 12.5, 7], [-8, 14, 11], M.iron);
  b.box('out_lip', [0, WY - 2, 12.5], [13, WY - 0.6, 15], M.iron);
  piece(b, M);

  const step = (k, u) => { const [x, , z] = at(ANG[k] - 60 * u); return [x, WY + LIFT * Math.sin(Math.PI * Math.min(1, u * 1.15)), z]; };
  const tracks = pieceTracks({ at: (k) => ST[k], move: step, mag: [16, WY - 0.4, 2], out: [[ST[5][0], WY, 14], [14, WY - 1, 14]] });
  const turn = (t) => { const k = Math.floor(t / SEG), u = Math.max(0, (t - k * SEG - DW) / MOVE); return [k, Math.min(1, u)]; };
  const samples = range(L * 20 + 1).map((q) => q / 20);
  const arm = {
    rotation: samples.map((t) => { const [k, u] = turn(Math.min(t, L - 1e-6)); return [t, [0, t >= L ? -360 : -60 * (k + ease(u)), 0]]; }),
    position: samples.map((t) => { const [k, u] = turn(Math.min(t, L - 1e-6)); const e = ease(u); return [t, [0, k < 5 && u > 0 ? LIFT * Math.sin(Math.PI * Math.min(1, e * 1.15)) : 0, 0]]; }),
  };
  const dshaft = { rotation: range(L * 4 + 1).map((q) => [q / 4, [0, 360 * q / 4, 0]]) };
  b.anim('working', L, { ...tracks, ...machineTracks({ lift: 22 }), arm, drive_shaft: dshaft });
}
