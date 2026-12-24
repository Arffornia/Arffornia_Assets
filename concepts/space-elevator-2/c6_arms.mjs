// What catches the rocket: the carriage on its rails, the cradle of two folding jaws for the ship, a two-link arm with a claw for each booster.
import { mk, beam, plate, armour, tube, chrome, steel, hazard, lamp, black, bar, hose, pick } from './c6_kit.mjs';
import { SLIM_LOOK, RS, RB, GZ, GM, GRIP, CRADLE, CTOP, JAW, KNUCKLE, HX, HZ, LINK } from './c5_spec.mjs';
import { ARM_REST } from './c5_motion.mjs';
import { RAM } from './c6_motion.mjs';

const f = GZ + GM, orange = plate('sig', { worn: 1 }), white = beam('pnt', { s: 26 }), heavy = plate('gun', { s: 31, f: 'xv' }), UD = ['up', 'down'];
// roller with its rubber tyre: rounds are painted, the axle shows on the end
const roller = pick({ east: mk((d) => { d.fill(() => ['blk', 2]); d.relief(2, 2, d.w - 4, d.h - 4, 'alu', 2); }), west: mk((d) => { d.fill(() => ['blk', 2]); d.relief(2, 2, d.w - 4, d.h - 4, 'alu', 2); }), all: mk((d) => d.fill((x, y) => ['blk', x % 4 === 0 ? 0 : y < 3 ? 4 : 2])) });
// rubber pad moulded in blocks, black on every side
const pad = mk((d) => d.fill((x, y) => { const a = x % 5, b2 = y % 5; return ['blk', a === 4 || b2 === 4 ? 0 : a === 0 || b2 === 0 ? 4 : 2]; }));
// segment of a jaw: a plate cut out in the middle, chevrons point at what it holds
// web of the jaws: pressed ribs, soot of the engines in the hollows, one hydraulic line
const webbing = mk((d) => { d.fill((x, y) => { const v = x % 6; return y === (d.h >> 1) || y === (d.h >> 1) + 1 ? ['cop', y === (d.h >> 1) ? 4 : 1] : [v < 1 ? 'alu' : 'gun', v < 1 ? 4 : v === 1 ? 3 : v === 5 ? 0 : y > d.h - 4 ? 1 : 2]; }); });
const jaw = mk((d) => { if (!d.side) { d.fill(() => ['pnt', 3]); d.hl(0, 0, d.w, 'pnt', 4); d.hl(0, d.h - 1, d.w, 'pnt', 1); if (d.w > 14 && d.h > 7) { const h = d.h - 6; d.r(5, 3, d.w - 10, h, 'gun', 2); d.hl(5, 3, d.w - 10, 'gun', 0); d.r(5, 3 + (h >> 1) - 1, d.w - 10, 2, 'chr', 3); d.hl(5, 4 + (h >> 1), d.w - 10, 'chr', 1); for (let x = 8; x < d.w - 7; x += 7) { d.r(x, 3, 2, h, 'pnt', 2); d.vl(x, 3, h, 'pnt', 4); } d.hl(5, d.h - 3, d.w - 10, 'pnt', 4); } return; } d.fill(() => ['pnt', 2]); d.hl(0, 0, d.w, 'pnt', 4); d.hl(0, d.h - 1, d.w, 'pnt', 0); if (d.w > 14) for (const x of [3, d.w - 5]) d.bolt(x, (d.h >> 1) - 1); });
const tip = mk((d) => { if (!d.side) { d.fill((x, y) => ((x + y) % 12 < 6 ? ['sig', 3] : ['blk', 2])); d.hl(0, 0, d.w, 'sig', 4); return; } d.fill((x, y) => ((x + y) % 12 < 6 ? ['sig', y === 0 ? 4 : 2] : ['blk', 2])); });

// the claws close on the collar of the booster, whatever its girth
const G = RB - 26;
export function arms(b) {
  b.group('carriage', [0, GRIP, f], () => {
    const c = CRADLE;
    b.box('ca_plate', [-28, GRIP + 62, f + 7], [28, CTOP, f + 13], heavy, { hide: UD }); for (const y of [GRIP + 62, CTOP - 11]) b.box(`ca_beam${y}`, [-46, y, f + 5], [46, y + 11, f + 17], beam('sig', { s: 31 }));
    for (const s of [-1, 1]) { for (const y of [66, 122]) b.box(`ca_roll${s}${y}`, [s * 17, GRIP + y, f + 1], [s * 31, GRIP + y + 9, f + 8], roller, { hide: ['south'] }); b.box(`ca_side${s}`, [s * 38, GRIP + 73, f + 5], [s * 46, CTOP - 11, f + 15], beam('pnt', { s: 30 }), { hide: UD }); b.box(`lit_ca${s}`, [s * 31, GRIP + 80, f + 12.4], [s * 36, GRIP + 108, f + 13.6], lamp('lampT'), { hide: ['north', ...UD] }); bar(b, `cr_strut${s}`, [s * 18, GRIP + 72, f + 16], [s * 18, c - 22, JAW[1] - 8], 10, 11, white, { hide: UD }); b.box(`cr_pin${s}`, [s * JAW[0] - 6, c - 14, JAW[1] - 6], [s * JAW[0] + 6, c + 14, JAW[1] + 6], steel('chr')); }
    b.box('cr_neck', [-22, c - 24, f + 13], [22, c + 10, JAW[1] - 2], plate('sig', { s: 40, f: 'v', worn: 1 })); b.box('cr_neckb', [-30, c - 19, f + 13], [30, c - 10, JAW[1] - 6], hazard, { hide: ['north'] }); b.box('cr_pad', [-8, c - 6, JAW[1] + 6], [8, c + 6, -RS - 3], pad, { hide: ['north'] });
    const arc = (n, a, r0, r1, w, y, h, m, hide = []) => b.box(n, [-w, y - h, r0], [w, y + h, r1], m, { origin: [0, y, 0], rotation: [0, a, 0], hide });
    for (const s of [-1, 1]) { const k = s > 0 ? 'r' : 'l', [px, pz] = [s * JAW[0], JAW[1]], [qx, qz] = [s * KNUCKLE[0], KNUCKLE[1]], EW = ['east', 'west'];
      b.group(`jaw_${k}`, [px, c, pz], () => { for (const [y, h] of [[c + 5.2, 6.6], [c - 14.6, 6]]) { arc(`jw_a${k}${h}`, s * 148, 48, 57, 12.6, y, h, jaw, EW); arc(`jw_b${k}${h}`, s * 120, 48, 59.6, 14, y, h - 0.4, jaw, EW); } for (const a of [148, 120]) { arc(`jw_w${k}${a}`, s * a, 51, 55, 11, c - 5, 5.4, webbing, UD); arc(`jw_n${k}${a}`, s * a, 50, 59, 1.6, c - 5, 5.4, plate('sig'), UD); } arc(`jw_p${k}`, s * 134, RS + 2, 49.4, 11, c, 8, pad, ['south']); b.box(`jw_pin${k}`, [qx - 5, c - 20, qz - 5], [qx + 5, c + 13, qz + 5], steel('chr')); arc(`jw_o${k}`, s * 134, 59, 64, 9, c - 5, 13, plate('sig', { s: 40, f: 'v', worn: 1 }), ['north']);
        b.group(`finger_${k}`, [qx, c, qz], () => { for (const [y, h] of [[c + 5.2, 6.6], [c - 14.6, 6]]) { arc(`fg_a${k}${h}`, s * 90, 48, 60, 13.8, y, h, jaw, EW); arc(`fg_b${k}${h}`, s * 62, 48, 59.6, 13.6, y, h - 0.3, jaw, EW); arc(`fg_c${k}${h}`, s * 35, 48.8, 59, 12, h > 6.3 ? c + 4.5 : c - 14, h > 6.3 ? 5.2 : 4.4, tip); } for (const a of [90, 62, 35]) { arc(`fg_w${k}${a}`, s * a, 51, 55, 11, c - 5, 5.4, webbing, UD); arc(`fg_n${k}${a}`, s * a, 50, 59, 1.6, c - 5, 5.4, plate('sig'), UD); }
          // hooks that stand over the ledge, on polished posts
          for (const a of [76, 35]) { arc(`fg_h${k}${a}`, s * a, 54.4, 61, 4, c + 12, 11, chrome, UD); arc(`fg_hc${k}${a}`, s * a, SLIM_LOOK ? RS + 5 : 53.8, 62, 6, c + 23, 3, orange); } arc(`fg_p${k}`, s * 62, RS + 2, 49.4, 11, c, 8, pad, ['south']); arc(`fg_t${k}`, s * 16, RS + 3.4, 57, 7, c - 1, 9.4, plate('blk', { s: 40 })); arc(`lit_ca_j${k}`, s * 90, 60, 61, 4, c + 4, 2.4, lamp('lampT'), ['north', ...UD]); }); }); }
    b.group('arms', [0, GRIP, f], () => {
      b.box('ca_plate2', [-28, GRIP - 32, f + 7], [28, GRIP + 62, f + 13], heavy, { hide: UD }); for (const [y, h] of [[-32, 11], [26, 9]]) b.box(`ca_beam${y}`, [-46, GRIP + y, f + 5], [46, GRIP + y + h, f + 17], beam('sig', { s: 31 })); b.box('ca_hazard2', [-34, GRIP + 4, f + 13], [34, GRIP + 14, f + 16], hazard, { hide: ['north'] });
      for (const s of [-1, 1]) { b.box(`ca_roll${s}-26`, [s * 17, GRIP - 26, f + 1], [s * 31, GRIP - 17, f + 8], roller, { hide: ['south'] }); b.box(`ca_knuckle${s}`, [s * (HX - 8), GRIP - 24, HZ - 8], [s * (HX + 8), GRIP + 26, HZ + 6], plate('pnt', { s: 40, worn: 1 })); b.box(`ca_hinge${s}`, [s * HX - 4, GRIP - 29, HZ - 4], [s * HX + 4, GRIP + 31, HZ + 4], steel('chr')); }
      // pump of the hydraulics, with the hoses that feed both arms
      b.box('ca_pump', [-14, GRIP - 18, f + 13], [14, GRIP, f + 25], plate('gun', { s: 40, f: 'v' }), { hide: ['north'] }); for (const s of [-1, 1]) b.box(`ca_hose${s}`, [s * 14, GRIP - 12, f + 17], [s * 32, GRIP - 7, f + 22], hose('blk'), { hide: ['east', 'west'] });
      for (const s of [-1, 1]) { const k = s > 0 ? 'r' : 'l', x = s * HX, D = 2 * LINK, at = (z) => HZ + z, out = s > 0 ? 'west' : 'east';
        // both links are drawn along +z and folded to their docked angles by the bones
        b.group(`arm_${k}`, [x, GRIP, HZ], () => {
          for (const y of [-20, 13]) b.box(`arm_ch${k}${y}`, [x - 6, GRIP + y, at(9)], [x + 6, GRIP + y + 9, at(LINK - 9)], beam('pnt', { s: 26 }), { hide: ['north', 'south'] }); b.box(`arm_hub${k}`, [x - 9, GRIP - 23, at(-7)], [x + 9, GRIP + 25, at(9)], orange);
          for (const q of [-1, 1]) { bar(b, `arm_x${k}${q}`, [x + q * 1.6, GRIP - q * 11, at(11)], [x + q * 1.6, GRIP + q * 13, at(LINK - 11)], 3, 5, steel('gun'), { hide: UD }); }
          for (const y of [-21, 13.5]) b.box(`arm_fork${k}${y}`, [x - 8, GRIP + y, at(LINK - 9)], [x + 8, GRIP + y + 8, at(LINK + 8)], orange); b.box(`arm_pin${k}`, [x - 4, GRIP - 25, at(LINK - 4)], [x + 4, GRIP + 26, at(LINK + 4)], steel('chr'));
          b.box(`arm_ear${k}`, [x + s * 6, GRIP - 5, at(RAM.a[1] - 4)], [x + s * (RAM.a[0] + 3), GRIP + 5, at(RAM.a[1] + 4)], orange, { hide: [out] });
          // the elbow is worked by a real ram: the barrel swings on the arm, the rod reaches a horn of the fore link
          b.group(`mv_ram_${k}`, [x + s * RAM.a[0], GRIP, at(RAM.a[1])], () => { const X = x + s * RAM.a[0]; b.box(`arm_ram${k}`, [X - 4, GRIP - 4, at(RAM.a[1] + 1)], [X + 4, GRIP + 4, at(RAM.a[1] + 35)], tube('gun', { s: 30 }), {}); b.box(`arm_ramcap${k}`, [X - 5, GRIP - 5, at(RAM.a[1] + 31)], [X + 5, GRIP + 5, at(RAM.a[1] + 36)], plate('sig'), {});
            b.group(`mv_rod_${k}`, [X, GRIP, at(RAM.a[1])], () => { b.box(`arm_rod${k}`, [X - 2, GRIP - 2, at(RAM.a[1] + RAM.len - 36)], [X + 2, GRIP + 2, at(RAM.a[1] + RAM.len)], chrome, { hide: ['north', 'south'] }); b.box(`arm_eye${k}`, [X - 3.5, GRIP - 3.5, at(RAM.a[1] + RAM.len - 4)], [X + 3.5, GRIP + 3.5, at(RAM.a[1] + RAM.len + 3)], steel('chr')); }); });
          b.group(`fore_${k}`, [x, GRIP, at(LINK)], () => {
            b.box(`arm_horn${k}`, [x + s * 5, GRIP - 7, at(LINK + RAM.b[1] - 3)], [x + s * (RAM.b[0] + 2), GRIP - 3.6, at(LINK + RAM.b[1] + 4)], orange); b.box(`arm_hornb${k}`, [x + s * 5, GRIP + 3.6, at(LINK + RAM.b[1] - 3)], [x + s * (RAM.b[0] + 2), GRIP + 7, at(LINK + RAM.b[1] + 4)], orange);
            b.box(`arm_f_hub${k}`, [x - 7, GRIP - 12, at(LINK - 7)], [x + 7, GRIP + 13, at(LINK + 9)], plate('pnt', { s: 40, worn: 1 })); b.box(`arm_f_beam${k}`, [x - 5, GRIP - 9, at(LINK + 9)], [x + 5, GRIP + 11, at(D - 54)], plate('pnt'), { hide: ['north'] }); b.box(`arm_f_cap${k}`, [x - 6, GRIP + 11, at(LINK + 2)], [x + 6, GRIP + 13.5, at(D - 54)], orange, { hide: ['down'] });
            b.group(`head_${k}`, [x, GRIP, at(D)], () => {
              b.box(`arm_head${k}`, [x - 13, GRIP - 23, at(D - 54)], [x + 13, GRIP + 19, at(D - 45)], plate('gun', { s: 44, f: 'x' })); b.box(`lit_arm${k}`, [x - 4, GRIP + 19, at(D - 52)], [x + 4, GRIP + 21, at(D - 46)], lamp('lampT'), { hide: ['down'] }); b.box(`arm_neck${k}`, [x - 10, GRIP - 10, at(D - 45)], [x + 10, GRIP + 12, at(D - 41)], steel('chr'), { hide: ['north', 'south'] });
              const grip = (n, a, r0, r1, w, h, m, hide = []) => b.box(n, [x - w, GRIP + 1 - h, at(D) + r0], [x + w, GRIP + 1 + h, at(D) + r1], m, { origin: [x, GRIP, at(D)], rotation: [0, a, 0], hide });
              // two palms outside, one finger on each side that slides out of its palm round the collar
              for (const q of [-1, 1]) { grip(`palm${k}${q}`, q * 152, 36.5 + G, 41 + G, 15, 10, plate('sig', { s: 40, f: 'v', worn: 1 })); if (q > 0) grip(`palm_p${k}`, 180, 31 + G, 41 + G, 4, 6, pad, ['north']); b.group(`claw_${k}${q > 0 ? 'a' : 'b'}`, [x, GRIP, at(D)], () => { grip(`claw_s${k}${q}`, q * 100, 31.5 + G, 36 + G, 14, 8, plate('pnt', { s: 40, worn: 1 })); grip(`claw_e${k}${q}`, q * 100 - q * 21, 31 + G, 37 + G, 3, 9, hazard); grip(`claw_p${k}${q}`, q * 100, 30.3 + G, 31.5 + G, 9, 5, pad, ['south']); }); }
            });
          }, [0, s * (ARM_REST.fore - ARM_REST.up), 0]);
        }, [0, s * ARM_REST.up, 0]); }
    });
  });
  void black; void tube;
}
