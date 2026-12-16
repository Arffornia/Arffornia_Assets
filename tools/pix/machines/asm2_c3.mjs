// Assembler round 2, C3: walking beam through a muffle tunnel (linear transfer line). Brief: concepts/spec028/v2/brief.md.
// Six fixed saddles in one row along the front half, left to right: load (under I), hearth tunnel (brick, open at the
// back onto the firebox D), anvil under a long belly-helve hammer, press bed (cold part from a front magazine), pots in a
// pit, out lip to O. Two beam bars lift every part off its saddle, step it 8 px right, set it down and return; a gear
// train on the right end takes the drive from the line shaft to the beam crank.
import { mats, base, lineShaft, hammerCam, eccentric, helveHammer, leverPress, pots, piece, pieceTracks, machineTracks, configure, range, SEG, DW, MOVE, L, DECK } from './asm2_kit.mjs';
import { teeth } from '../parts.mjs';

const WY = 11, LZ = 6, XS = [-20, -12, -4, 4, 12, 20], SZ = -6, SY = 13, LIFT = 2.5, PITCH = 8;
const ST = XS.map((x) => [x, WY, LZ]);

export const meta = {
  title: 'Assembler C3 (walking beam)', note: 'Round 2: one row of six stations, a walking beam steps the part along.', footprint: [3, 2], height: 3, tier: 1,
  ports: [
    { id: 'in', kind: 'item', face: 'south', cell: [0, 0] }, { id: 'out', kind: 'item', face: 'south', cell: [2, 0] },
    { id: 'fluid', kind: 'fluid', face: 'north', cell: [1, 1] }, { id: 'drive', kind: 'rotation', face: 'west', cell: [0, 1] },
  ],
  joints: { beam: { type: 'free', why: 'rectangular walking motion' }, line_shaft: { type: 'revolute', axis: 'x' }, helve: { type: 'revolute', axis: 'x' }, ram: { type: 'prismatic', axis: 'y' }, pots: { type: 'prismatic', axis: 'y' }, gear_idler: { type: 'revolute', axis: 'x' }, gear_crank: { type: 'revolute', axis: 'x' }, piece: { type: 'free', respawn: true, why: 'the work piece' }, cog: { type: 'free', respawn: true, why: 'the cold part from the magazine' } },
};

// beam phase within one stop: 0 = down at rest; during the move: lift, carry, lower; during the dwell: return low
const beamAt = (t) => {
  const k = Math.floor(t / SEG), u = t - k * SEG;
  if (u <= DW) { const r = u / DW; return [PITCH * (1 - Math.min(1, r * 1.6)), 0]; }
  const v = (u - DW) / MOVE;
  if (v < 0.25) return [0, LIFT * (v / 0.25)];
  if (v < 0.75) return [PITCH * ((v - 0.25) / 0.5), LIFT];
  return [PITCH, LIFT * (1 - (v - 0.75) / 0.25)];
};

export function build(b, { mat }) {
  configure();
  const M = mats(mat);
  base(b, M);
  lineShaft(b, M, -9, 23.5, SY, SZ, [-6, 9, 21], () => {
    hammerCam(b, M, XS[2], SY, SZ);
    eccentric(b, M, 'press_eccentric', 8, SY - 1, SZ, 2.6);
  });
  // gear train on the right end: line shaft gear, idler, beam crank
  b.group('gear_end', [23, SY, SZ], () => { b.prism('gear_end', [23, SY, SZ], 3.4, 1.4, 'x', M.disk, 8); teeth(b, 'gear_end_t', [23, SY, SZ], 'x', 4.4, 5, 1.2, 1.2, M.tooth); });
  b.group('gear_idler', [23, 10, 0.5], () => { b.prism('gear_idler', [23, 10, 0.5], 2.2, 1.4, 'x', M.disk, 8); teeth(b, 'gear_idler_t', [23, 10, 0.5], 'x', 3.1, 4, 1.2, 1.2, M.tooth); });
  b.group('gear_crank', [23, 8, LZ], () => { b.prism('gear_crank', [23, 8, LZ], 3.4, 1.4, 'x', M.disk, 8); teeth(b, 'gear_crank_t', [23, 8, LZ], 'x', 4.4, 5, 1.2, 1.2, M.tooth); b.box('crank_pin', [22, 9.5, LZ - 0.6], [22.6, 11, LZ + 0.6], M.iron); });
  // the beam: two bars either side of the saddles
  b.group('beam', [0, WY - 2, LZ], () => {
    for (const s of [-1, 1]) b.box(`beam#${s > 0 ? 2 : 1}`, [-14.5, WY - 2.2, LZ + s * 3 - 0.8], [22.5, WY - 0.6, LZ + s * 3 + 0.8], M.strap);
    b.box('beam_link', [21, WY - 2.2, LZ - 3.8], [22.5, WY - 0.6, LZ + 3.8], M.iron);
  });
  // saddles (load, out), hearth floor, press bed
  for (const i of [0, 5]) b.box(`saddle#${i + 1}`, [XS[i] - 2.4, DECK, LZ - 1.6], [XS[i] + 2.4, WY, LZ + 1.6], M.iron);
  b.box('hearth_floor', [XS[1] - 3, DECK, LZ - 1.6], [XS[1] + 3, WY, LZ + 1.6], M.brick);
  b.box('press_bed', [XS[3] - 2.6, DECK, LZ - 1.6], [XS[3] + 2.6, WY, LZ + 1.6], M.anvil);
  // hearth tunnel over the line, its back open onto D through a brick flue; open at both ends for the beam
  const T0 = -17, T1 = -7.5, top = WY + 10;
  b.box('tunnel_roof', [T0, top, 0.5], [T1, top + 3, 11.5], M.brick);
  b.box('tunnel_back', [T0, DECK, 0.5], [T1, top, 2.5], M.brick);
  b.box('tunnel_front', [T0, WY + 4, 9.5], [T1, top, 11.5], M.brick);
  b.box('tunnel_lintel', [T0 - 0.3, WY + 3, 11.2], [T1 + 0.3, WY + 4.5, 11.8], M.iron);
  b.box('tunnel_embers', [T0 + 0.5, WY + 1, 2.5], [T1 - 0.5, top, 2.7], M.embers);
  b.box('tunnel_embers#2', [T0 + 0.5, top - 0.2, 2.5], [T1 - 0.5, top, 9.5], M.embers);
  b.box('tunnel_flue', [T0, DECK, -1], [-9, top, 0.5], M.brick);
  helveHammer(b, M, XS[2], LZ, WY, -13, { anvilTop: WY, anvilHalf: 1.6 });
  leverPress(b, M, XS[3], LZ, WY, 4, -1, { top: 29, magazine: [4, 12.5] });
  b.box('press_link', [7, SY + 1, SZ - 0.8], [9, 26, SZ + 0.8], M.iron);
  pots(b, M, XS[4], LZ, WY, [12, -3], { by: DECK - 2.5 });
  b.box('tar_pipe', [-4, 3, -15.8], [17, 5, -14.2], M.cuPipe);
  b.box('tar_pipe#2', [15, 3, -15.8], [17, 5, -6], M.cuPipe);
  b.box('load_lip', [-22.5, 12.5, 8.5], [-17.5, 14, 11], M.iron);
  b.box('out_lip', [18, WY - 2, 8], [22, WY - 0.6, 11.5], M.iron);
  piece(b, M);

  const move = (k, u) => { const v = u; const lift = v < 0.25 ? LIFT * v / 0.25 : v < 0.75 ? LIFT : LIFT * (1 - (v - 0.75) / 0.25); const dx = v < 0.25 ? 0 : v < 0.75 ? PITCH * (v - 0.25) / 0.5 : PITCH; return [XS[k] + dx, WY + lift, LZ]; };
  const tracks = pieceTracks({ at: (k) => ST[k], move, mag: [4, WY - 0.4, 12.5], out: [[20, WY, 9.5], [18, WY - 1, 13]] });
  // pieceTracks eases the move; the beam follows the same eased clock
  const samples = range(L * 20 + 1).map((q) => q / 20);
  const beam = { position: samples.map((t) => { const [dx, dy] = beamAt(Math.min(t, L - 1e-6)); return [t, [dx - PITCH, dy, 0]]; }) };
  const spin = (k) => ({ rotation: range(L * 4 + 1).map((q) => [q / 4, [k * 360 * q / 4, 0, 0]]) });
  b.anim('working', L, { ...tracks, ...machineTracks({ lift: 14 }), beam, gear_end: spin(-1), gear_idler: spin(1.5), gear_crank: spin(-1) });
}
