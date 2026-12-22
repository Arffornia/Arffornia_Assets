// V3 Salt line: one fire, two jobs. The riveted digester lies on the firebox; its flue runs on under a long open salt pan
// to the stack. A rake on a lead screw draws the salt to the chute.
import { M, oct, gear, chimney, portBox, animate, ramp, pulse, hsh, HID } from '../lib.mjs';
const L = 8, X0 = -7, X1 = 20;
const rake = (t) => (X1 - X0) * (ramp(t, 1.5, 5.5) - ramp(t, 6, 8));
export const meta = {
  title: 'Salt line', footprint: [5, 2], height: 3, shots: [0.8, 3.4, 5.2, 7], hero: { shot: 1, yaw: 24, pitch: 27, dist: 10.6 },
  ports: [{ id: 'in', kind: 'item', face: 'west', cell: [0, 1] }, { id: 'glue', kind: 'fluid', face: 'south', cell: [2, 0] }, { id: 'out', kind: 'item', face: 'east', cell: [0, 0] }, { id: 'brine', kind: 'fluid', face: 'north', cell: [2, 0] }],
  gears: [{ a: 'pinion', b: 'screw', ra: 4, rb: 4, ta: 8, tb: 8 }], sources: [{ bone: 'pinion', why: 'small steam motor on the digester' }],
  joints: { pinion: { type: 'revolute', axis: 'x' }, screw: { type: 'revolute', axis: 'x' }, rake: { type: 'prismatic', axis: 'x' }, heap: { type: 'free', why: 'salt' }, weight: { type: 'revolute', axis: 'z' }, pour: { type: 'free', why: 'liquor' } },
};
export function build(b) {
  b.box('plinth', [-40, 0, -16], [40, 3, 16], M.stone);
  b.box('firebox', [-39, 3, -14], [-14, 15, 14], M.brick); b.box('fb_band', [-39.6, 13, -14.6], [-13.4, 15.4, 14.6], M.strap); b.box('mouth', [-33, 3.2, 13.6], [-20, 12.4, 15.6], M.mouth);
  // digester: drum across the firebox, round door to the front, held by a yoke and a screw
  const D = [-26.5, 26.2]; oct(b, 'drum', [D[0], D[1], 0], 11.4, 25, 'z', M.cuDrum); for (const z of [-9, 0, 9]) oct(b, `hoop${z}`, [D[0], D[1], z], 12.2, 2.2, 'z', M.strap);
  for (const s of [-1, 1]) b.box(`saddle${s}`, [D[0] + s * 9 - 3, 15, -11], [D[0] + s * 9 + 3, 19.5, 11], M.iron);
  oct(b, 'door', [D[0], D[1], 13], 9.6, 2, 'z', M.iron); oct(b, 'door2', [D[0], D[1], 14], 6.8, 1.6, 'z', M.cuPlain); b.box('yoke', [D[0] - 11.4, D[1] - 1.8, 14], [D[0] + 11.4, D[1] + 1.8, 15.6], M.sig); oct(b, 'screwknob', [D[0], D[1], 15.4], 3.2, 1.2, 'z', M.brass);
  b.box('valve', [-34, 38, -2], [-30, 40, 2], M.brass); b.group('weight', [-32, 40.6, 0], () => { b.box('lever', [-33.4, 40, -1.5], [-20, 41.8, 1.5], M.iron); b.box('bob', [-23, 38.4, -2.4], [-18.6, 43, 2.4], M.brass); }); b.box('lever_post', [-27, 37, -1.6], [-25, 40, 1.6], M.iron);
  // flue bed and long pan
  b.box('flue', [-14, 3, -11], [27, 12, 11], M.brick); for (const x of [-3, 9, 21]) b.box(`rib${x}`, [x - 1.5, 3, 10.4], [x + 1.5, 12, 12.4], M.iron);
  b.box('pan_floor', [-13, 12, -12], [27, 13, 12], M.iron);
  for (const s of [-1, 1]) b.box(`pan_side${s}`, [-13, 12.6, s > 0 ? 10.4 : -12], [27, 18, s > 0 ? 12 : -10.4], M.cu);
  b.box('pan_w', [-13, 12.6, -10.4], [-11.4, 18, 10.4], M.cuPlain); b.box('pan_e', [25.4, 12.6, -10.4], [27, 15, 10.4], M.cuPlain); b.box('bath', [-11.4, 13, -10.4], [25.4, 15.6, 10.4], M.liquid('brine'));
  for (let i = 0; i < 16; i++) { const x = 1 + 22 * Math.sqrt(hsh(i, 1, 9)), z = (hsh(i, 2, 9) - 0.5) * 16, w = 1.2 + (x / 24) * 2.4; b.box(`flake#${i}`, [x - w, 15.2, z - w * 0.8], [x + w, 16 + hsh(i, 4, 9) * 0.6, z + w * 0.8], M.salt); }
  // rake: a gantry on the pan walls, blade in the bath, nut on the lead screw at the back
  b.group('rake', [X0, 18, 0], () => { b.box('gantry', [X0 - 2.2, 20, -12.4], [X0 + 2.2, 23.4, 13], M.sig); for (const s of [-1, 1]) b.box(`shoe${s}`, [X0 - 3.6, 18, s * 11.2 - 1.7], [X0 + 3.6, 20.4, s * 11.2 + 1.7], M.iron); b.box('blade', [X0 - 1.5, 15, -9.8], [X0 + 1.5, 20, 9.8], M.wood);
    b.box('nut', [X0 - 3, 19.4, -15.8], [X0 + 3, 24, -12], M.iron); b.group('heap', [X0 + 4, 15, 0], () => { b.box('heap#1', [X0 + 1.5, 15, -9], [X0 + 6, 18, 9], M.salt); b.box('heap#2', [X0 + 1.5, 18, -6], [X0 + 4.4, 19.4, 5], M.salt); }); });
  b.box('nut_block', [25, 12, -15.6], [28, 25, -12.4], M.iron); b.box('nut_block2', [-13.8, 12, -15.6], [-11.5, 25, -12.4], M.iron);
  b.group('screw', [6, 21.7, -14], () => { oct(b, 'screw', [6.6, 21.7, -14], 1.7, 40, 'x', M.steel); for (let x = -10; x < 24; x += 3) b.box(`thread${x}`, [x, 20, -15.4], [x + 1.4, 23.4, -12.6], M.brass, { rotation: [x * 24, 0, 0] }); });
  // stack and chute
  const st = chimney(b, 33, -8, 3, 48, 10); b.box('flue_end', [27, 3, -14], [39, 12, -2], M.brick);
  b.box('chute', [27, 11.6, 1], [36, 13.4, 13], M.iron, { origin: [27, 13, 7], rotation: [0, 0, -14] }); b.box('bin', [28, 3, 1], [38, 9, 14.6], M.wood); b.box('bin_salt', [29.4, 8.6, 2.4], [36.6, 10, 13.2], M.salt);
  portBox(b, 'out', 'east', 40, 8, 8, 'item'); portBox(b, 'glue', 'south', 0, 8, 16, 'fluid', 4); portBox(b, 'in', 'west', -40, 24, -8, 'item', 5); portBox(b, 'brine', 'north', 0, 8, -16, 'fluid', 5);
  b.box('drain', [-14.5, 16, 4], [-9, 19, 8], M.brass); b.box('gutter', [-14, 12, 12.4], [5.6, 14, 15.9], M.cuPlain); b.box('gutter_glue', [-13, 14, 13.2], [5, 14.4, 15.2], M.liquid('glue'));
  meta.fx = [st, { kind: 'steam', at: [-32, 42, 0], rise: 5, spread: 2, life: 0.8, count: 5, size: 0.9, when: [[0.2, 1.4], [5.6, 7.6]] }, { kind: 'steam', at: [8, 17, 0], rise: 20, spread: 26, life: 2, count: 16, size: 1.1 }];
  delete meta.gears; delete meta.sources; delete meta.joints.pinion; delete meta.joints.pour;
  animate(b, L, { rake: { position: (t) => [rake(t), 0, 0] }, screw: { rotation: (t) => [(rake(t) / 3) * 360, 0, 0] }, heap: { scale: (t) => { const k = pulse(t, 1.6, 5, 5.6, 6); return k < 0.02 ? HID : [k, k, 1]; } }, weight: { rotation: (t) => [0, 0, 4 * Math.abs(Math.sin(t * Math.PI * 1.25))] } });
}
