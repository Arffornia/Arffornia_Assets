// The quay grows with the rocket: one installation per big stage, left or right, each with the real port of what it asks for. All squared to the block grid.
import { bar, range } from './lib.mjs';
import { X, cyl, cone, onto } from './c5_kit.mjs';
import { port } from './c5_port.mjs';
import { GZ, GM } from './c5_spec.mjs';

const slab = (b, T, n, x0, x1, z0, z1) => { b.box(`${n}_slab`, [x0, -1, z0], [x1, 3, z1], X.conc); b.box(`${n}_kerb`, [x0 + 2, 3, z1 - 5], [x1 - 2, 4.4, z1 - 1], X.hazard); };
const lamp = (b, T, n, x, z, h = 72) => { b.box(`${n}_lfoot`, [x - 5, 0, z - 5], [x + 5, 8, z + 5], T.orange); b.box(`${n}_lpole`, [x - 2, 8, z - 2], [x + 2, h, z + 2], T.white); b.box(`${n}_lcap`, [x - 7, h, z - 7], [x + 7, h + 4, z + 7], T.plate); b.box(`lit_yard${n}`, [x - 5, h - 4, z - 5], [x + 5, h, z + 5], X.lampW); };
const board = (b, T, n, x, y, z) => { b.box(`${n}_board`, [x - 15, y, z - 3], [x + 15, y + 26, z], T.plate); b.box(`lit_pict_${n}`, [x - 13, y + 2, z], [x + 13, y + 24, z + 0.8], X.pict); };
const mat = (b, n, x, z) => b.box(`${n}_mat`, [x - 8, -1, z], [x + 8, 0.7, z + 14], X.arrow);

// Stage 2, left: the flywheel that drives the tower's winch. A pinion on the port's shaft turns the big wheel.
export const WHEEL = { at: [-352, 57, 180], r: 47, pinion: [-312, 8] };
function winch(b, T) {
  const [cx, cy, cz] = WHEEL.at, R = WHEEL.r, [px, py] = WHEEL.pinion; slab(b, T, 'wn', -416, -288, 112, 208);
  b.box('wn_house', [-404, 3, 118], [-300, 50, 156], T.panel); b.box('wn_plinth', [-407, 3, 115], [-297, 12, 159], T.plate); bar(b, 'wn_roof1', [-352, 68, 137], [-411, 47, 137], 5, 46, T.orange); bar(b, 'wn_roof2', [-352, 68, 137], [-293, 47, 137], 5, 46, T.orange); b.box('wn_ridge', [-357, 64, 113], [-347, 71, 161], T.plate);
  for (const x of [-388, -316]) b.box(`lit_house_wn${x}`, [x - 7, 24, 156], [x + 7, 36, 157], X.lampW);
  b.group('wheel', [cx, cy, cz], () => { const S = 12, w = R * Math.tan(Math.PI / S);
    for (const i of range(S)) { const q = { origin: [cx, cy, cz], rotation: [0, 0, (i * 360) / S] }, e = (i % 2) * 0.05; b.box(`wh_rim${i}`, [cx - w, cy + R - 10, cz - 5 - e], [cx + w, cy + R, cz + 5 + e], T.orange, q); for (const s of [-0.5, 0.5]) b.box(`wh_tooth${i}${s}`, [cx + s * w - 2.6, cy + R - 0.4, cz - 4], [cx + s * w + 2.6, cy + R + 4, cz + 4], X.steel, q); }
    for (const i of range(3)) b.box(`wh_spoke${i}`, [cx - 4, cy - R + 9, cz - 3 + i * 0.05], [cx + 4, cy + R - 9, cz + 3 - i * 0.05], T.white, { origin: [cx, cy, cz], rotation: [0, 0, i * 60] }); b.prism('wh_hub', [cx, cy, cz], 10, 14, 'z', X.copper, 8); });
  for (const s of [-1, 1]) { bar(b, `wn_leg${s}`, [cx + s * 20, 3, 164], [cx + s * 5, cy, 164], 7, 7, T.white); } b.box('wn_bear', [cx - 9, cy - 9, 160], [cx + 9, cy + 9, 168], T.plate); b.prism('wn_axle', [cx, cy, 166], 4, 26, 'z', X.steel, 8);
  b.group('pinion', [px, py, 180], () => { b.prism('pn_shaft', [px, py, 178], 2.4, 28, 'z', X.steel, 8); b.prism('pn_wheel', [px, py, cz], 5.4, 9, 'z', X.copper, 8); for (const i of range(6)) b.box(`pn_tooth${i}`, [px - 1.6, py + 5, cz - 4], [px + 1.6, py + 8.4, cz + 4], X.copper, { origin: [px, py, cz], rotation: [0, 0, i * 60] }); }); b.box('pn_bear', [px - 6, 3, 160], [px + 6, 15, 166], T.plate);
  port(b, 'portk', 'kinetic', [px, 0, 200]); mat(b, 'wn', px, 209); board(b, T, 'winch', -388, 58, 160); b.box('wn_bpost', [-391, 40, 157], [-385, 60, 159.8], X.steel); lamp(b, T, 'wn', -408, 200);
  // the rope runs to the foot of the tower in a covered channel
  b.box('wn_ch1', [-288, -1, 124], [-184, 5, 140], X.slat); b.box('wn_ch2', [-200, -1, -150], [-184, 5, 124], X.slat); b.box('wn_ch3', [-184, -1, -150], [-52, 5, -134], X.slat); b.box('wn_ch4', [-204, -1, 120], [-180, 8, 144], T.orange); b.box('wn_ch5', [-204, -1, -154], [-180, 8, -130], T.orange);
}
// Middle, right: the fuel depot. The port feeds a pump, the pump feeds two big tanks, a pipe leaves for the tower.
function fuel(b, T) {
  slab(b, T, 'fu', 288, 416, 112, 208); const e = { sides: 8 };
  for (const [i, x, m, p] of [[0, 322, X.oxy, X.pipeT], [1, 382, T.orange, X.pipeO]]) { const o = [x, 146]; cyl(b, `fu_base${i}`, o, 3, 14, 29, T.plate, { ...e, cap: 'up' }); cyl(b, `fu_tank${i}`, o, 14, 116, 26, X.tank, { ...e, cap: 'none' }); for (const k of range(8)) onto(b, `fu_rib${i}${k}`, o, 22.5 + k * 45, 25.5, 3, 4, 27, 102, T.white, { hide: ['north', 'up', 'down'] }); for (const y of [20, 62, 102]) cyl(b, `fu_hoop${i}${y}`, o, y, y + 7, 28, m, e); cone(b, `fu_dome${i}`, o, 116, 132, 26, 11, X.tank, e); cyl(b, `fu_cap${i}`, o, 131, 140, 10, m, e);
    b.box(`fu_up${i}`, [x - 3, 6, 176], [x + 3, 30, 182], p); b.box(`fu_in${i}`, [x - 3, 24, 170], [x + 3, 30, 176], p); b.box(`lit_gauge${i}`, [x - 4, 40, 172.2], [x + 4, 92, 173.6], i ? X.lampO : X.lampT); b.box(`fu_gauge${i}`, [x - 6, 37, 170], [x + 6, 95, 172.4], T.plate); }
  b.box('fu_pump', [338, 3, 170], [366, 22, 190], T.panel); b.box('fu_pumpt', [336, 22, 168], [368, 26, 192], T.orange); b.box('fu_man', [325, 6, 176.4], [379, 11.6, 181.6], X.steel); b.box('fu_feed', [325, 5, 184], [331, 11, 192], X.pipeT); b.box('fu_feed2', [331, 5, 184], [338, 11, 189], X.pipeT);
  b.box('fu_bridge', [321, 134, 142], [383, 138, 150], X.grate); port(b, 'portf', 'fluid', [328, 0, 200]); mat(b, 'fu', 328, 209); b.box('fu_bpost', [391, 3, 188], [397, 30, 192], X.steel); board(b, T, 'fuel', 394, 30, 195); lamp(b, T, 'fu', 408, 172);
  for (const [i, d, p] of [[0, 0, X.pipeT], [1, 9, X.pipeO]]) { b.box(`fu_l1${i}`, [184 + d, 8, 122 + d], [294, 14, 128 + d], p); b.box(`fu_l2${i}`, [184 + d, 8, -150 + d], [190 + d, 14, 122 + d], p); b.box(`fu_l3${i}`, [52, 8, -150 + d], [184 + d, 14, -144 + d], p); } for (const z of [90, 40, -10, -60, -110]) b.box(`fu_sad${z}`, [181, -1, z], [202, 8, z + 8], X.conc); for (const x of [230, 270, 90, 140]) b.box(`fu_sax${x}`, x > 200 ? [x, -1, 119] : [x, -1, -153], x > 200 ? [x + 8, 8, 140] : [x + 8, 8, -132], X.conc);
}
// End, far left: the power hall. Three tall capacitors and a line on pylons to the tower.
function power(b, T) {
  slab(b, T, 'pw', -592, -464, 112, 208); const e = { sides: 8 };
  for (const i of range(3)) { const x = -566 + i * 38, o = [x, 142]; cyl(b, `pw_foot${i}`, o, 3, 14, 16, T.plate, { ...e, cap: 'up' }); cyl(b, `pw_coil${i}`, o, 14, 92, 12, X.copper, e); for (const y of [14, 38, 62, 86]) cyl(b, `pw_fin${i}${y}`, o, y, y + 6, 16, T.white, e); for (const y of [30, 54, 78]) cyl(b, `lit_cap${i}${y}`, o, y, y + 4, 13.4, X.lampT, e); cyl(b, `pw_cap${i}`, o, 92, 104, 9, T.orange, e); b.box(`pw_rod${i}`, [x - 2, 104, 140], [x + 2, 118, 144], X.steel); }
  b.box('pw_bus', [-570, 116, 139], [-486, 121, 145], X.copper); b.box('pw_box', [-548, 3, 170], [-488, 34, 192], T.panel); b.box('pw_boxt', [-551, 34, 167], [-485, 39, 195], T.orange); for (const x of [-540, -522]) b.box(`lit_house_pw${x}`, [x - 5, 16, 192], [x + 5, 26, 193], X.lampT);
  port(b, 'porte', 'energy', [-504, 0, 200]); mat(b, 'pw', -504, 209); b.box('pw_bpost', [-577, 3, 188], [-571, 30, 192], X.steel); board(b, T, 'power', -574, 30, 195); lamp(b, T, 'pw', -474, 168);
  const pylon = (n, x, z, h) => { b.box(`${n}_f`, [x - 14, -1, z - 14], [x + 14, 6, z + 14], X.conc); for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) bar(b, `${n}_l${sx}${sz}`, [x + sx * 10, 6, z + sz * 10], [x + sx * 3, h, z + sz * 3], 3.4, 3.4, T.white); b.box(`${n}_m`, [x - 8, h * 0.5, z - 8], [x + 8, h * 0.5 + 3, z + 8], X.steel); b.box(`${n}_a`, [x - 4, h, z - 18], [x + 4, h + 6, z + 18], T.orange); for (const s of [-1, 1]) b.box(`${n}_i${s}`, [x - 3, h + 6, z + s * 14 - 3], [x + 3, h + 15, z + s * 14 + 3], X.copper); b.box(`lit_red_${n}`, [x - 2, h + 6, z - 2], [x + 2, h + 10, z + 2], X.lampR); };
  pylon('py1', -440, 40, 168); pylon('py2', -264, -120, 224); const wire = (n, p, q) => { const m = p.map((v, i) => (v + q[i]) / 2 - (i === 1 ? 7 : 0)); bar(b, `${n}a`, p, m, 1.6, 1.6, X.rubber); bar(b, `${n}b`, m, q, 1.6, 1.6, X.rubber); };
  for (const s of [-1, 1]) { wire(`wr1${s}`, [-490, 121, 142 + s * 2], [-440, 183, 40 + s * 14]); wire(`wr2${s}`, [-440, 183, 40 + s * 14], [-264, 239, -120 + s * 14]); wire(`wr3${s}`, [-264, 239, -120 + s * 14], [-GM - 18, 302, GZ + s * 10]); }
}
// the next installation, before it is there: a staked plot and a dark sign
function plot(b, T, n, x0, x1, z0, z1) {
  b.group(`plot_${n}`, [(x0 + x1) / 2, 0, (z0 + z1) / 2], () => { for (const x of [x0 + 4, x1 - 4]) for (const z of [z0 + 4, z1 - 4]) { b.box(`pl_stake${n}${x}${z}`, [x - 2.5, 0, z - 2.5], [x + 2.5, 20, z + 2.5], T.white); b.box(`pl_top${n}${x}${z}`, [x - 3.4, 20, z - 3.4], [x + 3.4, 25, z + 3.4], T.orange); }
    for (const z of [z0 + 4, z1 - 4]) b.box(`pl_tx${n}${z}`, [x0 + 7, 14, z - 0.6], [x1 - 7, 17, z + 0.6], X.hazard); for (const x of [x0 + 4, x1 - 4]) b.box(`pl_tz${n}${x}`, [x - 0.6, 14, z0 + 7], [x + 0.6, 17, z1 - 7], X.hazard);
    const x = (x0 + x1) / 2; for (const s of [-1, 1]) b.box(`pl_post${n}${s}`, [x + s * 11 - 2, 0, z1 - 13], [x + s * 11 + 2, 24, z1 - 9], X.steel); b.box(`plt_board_${n}`, [x - 15, 22, z1 - 14], [x + 15, 48, z1 - 10], T.plate); b.box(`lit_plot_${n}`, [x - 13, 24, z1 - 10], [x + 13, 46, z1 - 9.2], X.pict); });
}
// End, far right: the big reserve tank that the longest rocket needs
function reserve(b, T) {
  slab(b, T, 'rs', 424, 520, 112, 208); const e = { sides: 8 }, o = [472, 152]; cyl(b, 'rs_base', o, 3, 16, 40, T.plate, { ...e, cap: 'up' }); cyl(b, 'rs_tank', o, 16, 176, 36, X.tank, { ...e, cap: 'none' }); for (const k of range(8)) onto(b, `rs_rib${k}`, o, 22.5 + k * 45, 35.5, 4, 5, 31, 161, T.white, { hide: ['north', 'up', 'down'] });
  for (const [y, m] of [[22, X.oxy], [92, T.orange], [162, X.oxy]]) cyl(b, `rs_hoop${y}`, o, y, y + 9, 39, m, e); cone(b, 'rs_dome', o, 176, 200, 36, 14, X.tank, e); cyl(b, 'rs_cap', o, 199, 210, 12, T.orange, e); b.box('rs_gauge', [464, 40, 184], [480, 154, 190.4], T.plate); b.box('lit_gauge_rs', [467, 44, 190.4], [477, 150, 191.6], X.lampT); b.box('rs_pipe', [410, 8, 126], [436, 14, 132], X.pipeT);
}
export function site(b, T) {
  b.group('in_winch', [-352, 0, 160], () => winch(b, T)); b.group('in_fuel', [352, 0, 160], () => fuel(b, T)); b.group('in_power', [-528, 0, 160], () => power(b, T));
  plot(b, T, 'winch', -416, -288, 112, 208); plot(b, T, 'fuel', 288, 416, 112, 208); plot(b, T, 'power', -592, -464, 112, 208);
  // the quay fills up: stacked goods and lamps along its front edge
  const stack = (n, x, z, l) => l.forEach(([dx, y, dz, m], i) => b.box(`${n}_s${i}`, [x + dx - 11, y * 22, z + dz - 11], [x + dx + 11, y * 22 + 22, z + dz + 11], m));
  for (const s of [-1, 1]) lamp(b, T, `q${s}`, s * 136, 264);
  b.group('yard3', [0, 0, 240], () => { for (const s of [-1, 1]) lamp(b, T, `r${s}`, s * 268, 232); stack('yd3', 268, 180, [[0, 0, 0, X.crate], [0, 0, -24, X.crateB], [0, 1, -10, X.crate]]); });
  b.group('yard4', [0, 0, 240], () => { for (const s of [-1, 1]) lamp(b, T, `t${s}`, s * 436, 232); reserve(b, T); });
}
