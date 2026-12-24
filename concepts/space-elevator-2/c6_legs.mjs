// Legs, trunk and ground anchors. The trunk is the water tank of the deluge: its gauge empties when the pit is flooded and the pump fills it again.
import { RAISE } from './r2_feet.mjs';
import { mk, beam, plate, armour, tube, chrome, chequer, steel, conc, hazard, lamp, tilt, cyl, range } from './c6_kit.mjs';

const FOOT = 179.6, TILT = -31.4, SIDES = [['se', 1, 1, 45], ['ne', 1, -1, 135], ['nw', -1, -1, -135], ['sw', -1, 1, -45]];
const rail = beam('gun', { s: 38 }), white = plate('pnt', { s: 40, f: 'hv', worn: 1 }), shin = plate('pnt', { s: 40, f: 'v', worn: 1 }), orange = plate('sig', { worn: 1 }), web = plate('gun', { s: 48, f: 'x' }), ram = tube('sig', { s: 40 }), base = plate('gun', { s: 24 });
const ladder = mk((d) => d.fill((x, y) => (x < 2 || x > d.w - 3 ? ['alu', x === 0 || x === d.w - 2 ? 4 : 1] : y % 8 === 3 ? ['alu', 4] : y % 8 === 4 ? ['alu', 1] : null)));
// riveted tank wall: three courses, a lap joint with a double row of rivets, streaks under the hoops
const tankWall = mk((d) => { d.fill(() => ['pnt', 2]); for (let y = 0; y < d.h; y += 35) { d.hl(0, y, d.w, 'pnt', 4); d.hl(0, y + 34, d.w, 'pnt', 0); d.hl(0, y + 33, d.w, 'pnt', 1); for (let x = 3; x < d.w - 1; x += 5) { d.p(x, y + 3, 'pnt', 4); d.p(x, y + 4, 'pnt', 1); } let n = y * 7 + 3; for (let k = 0; k < 6; k++) { n = (n * 37 + 11) % 101; const x = 2 + (n % Math.max(1, d.w - 4)), l = 4 + ((n * 5) % 17); d.vl(x, y + 6, l, 'pnt', 1); if (l > 12) d.vl(x + 1, y + 6, l >> 1, 'pnt', 1); } } d.vl(0, 0, d.h, 'pnt', 3); d.vl(d.w - 1, 0, d.h, 'pnt', 1); });
const drop = mk((d) => { d.fill(() => ['oxy', 2]); d.hl(0, 0, d.w, 'oxy', 4); d.hl(0, d.h - 1, d.w, 'oxy', 0); d.art((d.w >> 1) - 5, 3, ['....w.....', '...ww.....', '...www....', '..wwwww...', '.wwwwwww..', '.wwwwwwww.', '.wtwwwwww.', '.wttwwwww.', '..wttwww..', '...wwww...'], { w: ['pnt', 4], t: ['oxy', 3] }); });
const casing = mk((d) => { d.fill((x, y) => { const r = Math.hypot(x - d.w / 2 + 0.5, y - d.h / 2 + 0.5); return r > 13 ? ['oxy', 1] : r > 11 ? ['oxy', 4] : r > 5 ? ['oxy', 2] : r > 3.6 ? ['gun', 4] : ['gun', 1]; }); });
const wheel = (ramp) => mk((d) => d.fill((x, y) => { const u = x - d.w / 2 + 0.5, v = y - d.h / 2 + 0.5, r = Math.hypot(u, v), R = d.w / 2; return r > R ? null : r > R - 2 ? [ramp, v < 0 ? 4 : 2] : Math.abs(u) < 1.1 || Math.abs(v) < 1.1 ? [ramp, 3] : r < 2.5 ? ['gun', 3] : null; }));
export const handwheel = wheel('sig');
const water = mk((d) => d.fill((x, y) => ['lampT', y < 2 ? 4 : (x + (y >> 1)) % 6 === 0 ? 3 : 2])), sight = mk((d) => { d.fill((x, y) => ['gun', x === 0 ? 4 : 1]); for (let y = 2; y < d.h; y += 8) { d.hl(1, y, 3, 'pnt', 4); d.hl(1, y + 4, 2, 'pnt', 2); } });
const tin = mk((d) => { d.fill(() => ['acc', 2]); d.hl(0, 0, d.w, 'acc', 4); d.hl(0, 2, d.w, 'acc', 0); if (d.w > 4) d.r((d.w >> 1) - 1, 2, 2, 2, 'chr', 3); });

export function legs(b, approved = false) {
  loads.length = 0;

  for (const [k, sx, sz, yaw] of SIDES) { const cx = sx * 127, cz = sz * 127;
    if (!approved) b.box(`foot_${k}_block`, [cx - 41, -2, cz - 41], [cx + 41, 6, cz + 41], conc, { hide: ['down'] });
    if (!approved) b.group(`leg_${k}_pad`, [cx, 0, cz], () => { b.box(`leg_${k}_shoe`, [cx - 27, 6, cz - 27], [cx + 27, 13, cz + 27], base, { hide: ['down'] });
      for (const s of [-1, 1]) b.box(`leg_${k}_strap${s}`, [cx - 36, 6, cz + s * 17 - 5], [cx + 36, 9.5, cz + s * 17 + 5], orange, { hide: ['down'] }); });
    if (!approved) b.group(`leg_${k}`, [0, 0, 0], () => b.group(`leg_${k}_beam`, [0, 14, FOOT], () => { const X = (n, x0, x1, y0, y1, z0, z1, m, hide = []) => b.box(`leg_${k}_${n}`, [x0, 14 + y0, FOOT + z0], [x1, 14 + y1, FOOT + z1], m, { hide });
      X('knuckle', -19, 19, -4, 24, -17, 17, orange, ['down']); X('pin', -23, 23, 5, 15, -5, 5, steel('chr'), ['north', 'south']);
      for (const s of [-1, 1]) { X(`rail${s}`, s * 9, s * 17, 24, 214, -12, 12, rail, ['up', 'down']); X(`shin${s}`, s * 17, s * 19.5, 32, 82, -10, 10, white, [s > 0 ? 'west' : 'east']); X(`thigh${s}`, s * 17, s * 19.5, 104, 184, -10, 10, shin, [s > 0 ? 'west' : 'east']); }
      X('web', -9, 9, 24, 214, -4, -1, web, ['up', 'down', 'east', 'west']);
      // the strut that keeps the leg under tension lies open in its groove: body, polished rod, clevis
      X('ram', -6, 6, 34, 112, -1, 11, ram, ['north', 'down']); X('rod', -3, 3, 112, 172, 2, 8, chrome, ['north', 'up', 'down']); X('clevis', -9, 9, 170, 184, -1, 13, orange, ['north']);
      for (const y of [88, 190]) X(`band${y}`, -20, 20, y, y + 11, -14, 14.5, plate('pnt', { s: 40 })); X('head', -21, 21, 210, 228, -16, 16, orange, ['up']);
      X('cable', sx * 19.5, sx * 22, 24, 88, -3, 0, tube('blk', { s: 16 }), [sx > 0 ? 'west' : 'east', 'up', 'down']); if (k === 'sw' || k === 'ne') X('ladder', -29, -20, 26, 210, 5, 6, ladder, ['up', 'down', 'east', 'west']);
      if (sz > 0) { X('gauge', -6, 6, 0, 20, 17, 19, plate('blk'), ['north']); }
    }, [TILT, 0, 0]), [0, yaw, 0]);
    // the load on each front leg: a bar that rises with the propellant and jumps when the engines push
    if (sz > 0) { const o = [cx, 14, cz], r = tilt([0, 14, FOOT], [TILT, 0, 0]), a = (yaw * Math.PI) / 180, c = Math.cos((31.4 * Math.PI) / 180), s = Math.sin((31.4 * Math.PI) / 180), out = 19.3 * c + 1 * s, up = 2 * c + 19.3 * s, lift = approved ? RAISE : 0, far = FOOT + out - (2 + lift) * s, at = [Math.sin(a) * far, 14 + up + lift * c, Math.cos(a) * far]; void o; void r; loads.push([k, at, yaw]); }
  }
  if (!approved) for (const s of [-1, 1]) for (const q of [-1, 1]) { b.box(`gbeam_z${s}${q}`, [s * 127 - 8, -2, q > 0 ? 24 : -86], [s * 127 + 8, 4, q > 0 ? 86 : -24], conc, { hide: ['down', 'north', 'south'] }); b.box(`gbeam_x${s}${q}`, [q > 0 ? 70 : -86, -2, s * 127 - 8], [q > 0 ? 86 : -70, 4, s * 127 + 8], conc, { hide: ['down', 'east', 'west'] }); }
  // seen only from close: someone's lunch, forgotten on the footing
  b.box('leg_lunch', [140, 6, 158], [150, 12, 164], tin, { hide: ['down'], origin: [145, 6, 161], rotation: [0, 24, 0] }); b.box('leg_flask', [154, 6, 156], [157, 14, 159], tube('sig', { plain: 1 }), { hide: ['down'] });
  trunk(b); collar(b);
}

const loads = [];
function trunk(b) {
  const wall = plate('gun', { s: 40, f: 'bvx' }), in1 = plate('gun', { s: 28, k: 1 });
  b.group('bay', [0, 0, 0], () => {
    for (const s of [-1, 1]) b.box(`bay_plinth${s}`, [s * 70, 0, -47], [0, 6, 50], conc, { hide: ['down', s > 0 ? 'west' : 'east'] });
    for (const s of [-1, 1]) { b.box(`bay_wall${s}`, [s * 46, 6, -36], [s * 40, 86, 34], wall, { hide: ['up', 'down', 'north', 'south'] }); b.box(`bay_post${s}`, [s * 47, 6, 28], [s * 30, 86, 36], beam('pnt', { s: 40 }), { hide: ['up', 'down'] });
      // cooling fins of the pump motor stand out of the side walls
      b.box(`bay_vent${s}`, [s * 46, 22, -26], [s * 51, 70, 18], plate('pnt', { s: 24, f: 'v', worn: 1 }), { hide: [s > 0 ? 'west' : 'east'] }); b.box(`bay_kick${s}`, [s * 46, 6, -36], [s * 49, 14, 28], hazard, { hide: [s > 0 ? 'west' : 'east', 'down', 'north'] }); b.box(`bay_corner${s}`, [s * 48, 6, -38], [s * 34, 86, -30], beam('pnt', { s: 40 }), { hide: ['up', 'down', 'south'] }); }
    b.box('bay_back', [-34, 6, -36], [34, 86, -30], wall, { hide: ['up', 'down', 'east', 'west'] }); b.box('bay_lintel', [-30, 68, 28], [30, 86, 35], hazard, { hide: ['up', 'east', 'west', 'north'] }); b.box('bay_floor', [-40, 6, -30], [40, 7, 34], chequer(), { hide: ['down', 'east', 'west', 'north'] });
    b.box('bay_cornice', [-51, 86, -41], [51, 93, 39], orange); b.box('bay_roof', [-40, 93, -32], [40, 100, 32], armour, { hide: ['down'] });
    b.box('lit_bay_strip', [-22, 80, 6], [22, 82, 10], lamp('lampW2'), { hide: ['up'] });
    // the pump: a snail casing on its bed, the motor behind, the suction pipe through the floor
    b.prism('bay_pump', [0, 28, 4], 15, 14, 'z', casing, 8); b.box('bay_bed', [-20, 7, -14], [20, 13, 14], orange, { hide: ['down'] }); b.box('bay_motor', [-10, 16, -24], [10, 38, -3], plate('pnt', { f: 'b' }), { hide: ['down', 'north', 'south'] }); b.box('bay_suction', [15, 7, 0], [24, 60, 9], tube('oxy'), { hide: ['down', 'up'] }); b.box('bay_header', [-40, 60, 0], [40, 68, 8], tube('oxy', { s: 26 }), { hide: ['east', 'west'] });
    b.box('bay_board', [-39, 26, -16], [-34, 58, 8], plate('pnt', { s: 32, f: 'g' }), { hide: ['west'] }); void in1;
  });
  b.group('mv_load', [0, loads[0][1][1], 0], () => { for (const [k, at, yaw] of loads) b.box(`lit_load_${k}`, [at[0] - 2, at[1], at[2] - 0.5], [at[0] + 2, at[1] + 16, at[2] + 0.5], lamp('lampO'), { origin: at, rotation: [TILT, yaw, 0], hide: ['north', 'down', 'east', 'west', 'up'] }); });
  b.group('mv_pump', [0, 28, 12], () => b.box('bay_flywheel', [-10, 18, 11.5], [10, 38, 13], handwheel, { hide: ['up', 'down', 'east', 'west'] }));
  b.group('core', [0, 98, 0], () => { const o = [0, 0], e = { sides: 8 };
    cyl(b, 'core_skirt', o, 100, 110, 29, plate('gun'), { ...e, cap: 'none' }); cyl(b, 'core_tank', o, 108, 214, 32, tankWall, { ...e, cap: 'none' });
    for (const y of [112, 184]) cyl(b, `core_hoop${y}`, o, y, y + 8, 34, orange, e);
    b.box('core_sign', [-13, 160, 31.5], [13, 178, 33.6], drop, { hide: ['north'] });
    b.box('core_sight', [-7, 124, 31.5], [7, 156, 35], sight, { hide: ['north'] });
    for (const s of [-1, 1]) { b.box(`core_riser${s}`, [s * 36, 93, 14], [s * 45, 222, 23], tube('oxy', { s: 32 }), { hide: ['up', 'down'] }); b.box(`core_valve${s}`, [s * 33.5, 140, 11.5], [s * 47.5, 152, 25.5], plate('sig'), {}); }
    b.box('core_wheel', [34, 139, 27], [47, 152, 28], handwheel, { hide: ['up', 'down', 'east', 'west'] }); b.box('core_wheelb', [-47, 139, 27], [-34, 152, 28], handwheel, { hide: ['up', 'down', 'east', 'west'] });
  });
  b.group('mv_water', [0, 126, 35], () => b.box('lit_water', [-1.5, 126, 35], [4.5, 154, 35.8], water, { hide: ['north', 'down', 'east', 'west', 'up'] }));
}
function collar(b) {
  b.group('deck', [0, 220, 0], () => { const o = [0, 0], e = { sides: 8 }; cyl(b, 'deck_neck', o, 210, 224, 46, steel('gun'), { ...e, cap: 'down' }); cyl(b, 'deck_ring', o, 222, 248, 56, armour, { ...e, cap: 'down' }); cyl(b, 'deck_lip', o, 246, 255, 59, plate('sig', { worn: 1 }), { ...e, cap: 'down' }); });
}
void range;
