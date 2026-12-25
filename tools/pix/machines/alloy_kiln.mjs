// Alloy Furnace, kiln: a small beehive kiln descended from the Smelter, one per metal. Its tap looks north, at the runner.
// Process sheet: alloy_furnace.process.md
import { beltTracks, chimney, fireClips, fireTracks, floor, framed, gauge, gaugeTracks, HIDDEN, itemExit, metal, onBelt, port, rivets, SHOWN, SLAT_STEP, valve, valveTracks } from '../kit.mjs';
import { hsh } from '../pix.mjs';
import { BRICK, COOL, ease, JAM, L, melt, off, on, once, paint, RUN, WARM, stone, wall, upTo } from './alloy_parts.mjs';

const HOLES = [[[8, 16, -8], [24, 32, 8]], [[-8, 16, 8], [8, 32, 24]]], WEST = [[-24, 16, -8], [-8, 32, 8]];
// [name, y0, y1, half width, corner cut]
const COURSES = [['dome_1', 34, 40, 13.4, 6.2], ['dome_2', 40, 44, 10, 4.6]];
const TAP = -15;
const METAL = { kind: 'item_in', face: 'east', cell: [1, 1] }, DIAL = { at: [0, 38.1, 13.4], face: 'south' }, TAP_VALVE = { at: [0, 44.1, -14.8], pipe: 'tap', face: 'east', r: 1, wheel: 3.05, stem: 3.6 };
// Band and lintel take the colour of the metal, so each kiln says from every side what it melts. Only the texture changes:
// the mod picks it by ingredient, and the plain iron one while the furnace waits
const TRIM = { copper: ['cu', 3.4], tin: ['iv', 3.6], zinc: ['st', 4.6] };

export const metaOf = (metal, today) => ({
  title: `Alloy Furnace, kiln (${metal})`, note: 'Melts one of the metals of an alloy. Tier 1, one kiln per metal.', footprint: [3, 3], height: 3, tier: 1, density: true,
  process: [
    { name: 'metal mouth', parts: ['port_metal#*', 'charge#*'] }, { name: 'firebox', parts: ['port_fire#*', 'fire_*'] }, { name: 'tap', parts: ['tap#*', 'melt#*'] }, ...(today ? [] : [{ name: 'stoke hole', parts: ['stoke#*', 'stoke_fire'] }]),
    ...(today ? [{ name: 'output port', parts: ['port_out#*'] }] : []),
  ],
  joints: { ...(today ? {} : { glow: { type: 'free', light: true, drawing: true, why: 'the fire behind the stoke hole' } }), melt: { type: 'free', light: true, drawing: true, why: 'the metal that runs out of the tap' }, charge: { type: 'free', light: true, drawing: true, why: 'the bars on the belt, shown while the furnace works: alike, so they start again with the belt' } },
  lint: { allow: [
    { a: 'hoop#*', b: '*', check: 'overlap', why: 'an iron band round the brickwork' }, { a: 'flue#*', b: '*', check: 'overlap', why: 'the brick flue is built into the kiln and the chimney' },
    ...(today ? [] : [{ a: 'stoke_fire', check: 'thin', why: 'fire' }]), { a: 'tap#*', b: 'drum#*', check: 'overlap', why: 'the tap frame is bedded in the wall' },
    { a: 'tap_valve_wheel#*', check: 'thin', why: 'a hand wheel' },
    { a: 'melt#*', check: 'thin', why: 'metal, not a driving part' },
    { a: 'port_*', b: 'drum#*', check: 'overlap', why: 'the port stands in the wall' },
  ] },
});

export function kiln(b, name, { today = false } = {}) {
  floor(b, 'floor', { variant: 'slabs', tone: 'dark', holes: [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => [i, j])).filter(([i, j]) => i !== 1 || j !== 0), seed: 3 });
  port(b, 'metal', METAL);
  // its own bone: the mod hides it when an energy or Create port takes the firebox's place
  b.group('drive_firebox', [0, 24, 16], () => port(b, 'fire', { kind: 'firebox', face: 'south', cell: [1, 1] }));
  if (today) itemExit(b, 'out', { face: 'west', cell: [1, 1], shallow: true });

  // ---------------------------------------------------------------- brickwork: a low podium, piers under the ports, the kiln
  const soot = [[0, 38, 16, 11], [0, 40, -14, 10]];
  wall(b, 'podium', { from: [-24, 0, -24], to: [24, 6, 24], openings: [[[-8, 0, -24], [8, 6, -8]]], seed: 1 });
  wall(b, 'foot', { from: [-16, 6, -16], to: [16, 16, 16], cut: 7, seed: 2 });
  wall(b, 'pier_e', { from: [16, 6, -8], to: [24, 16, 8], seed: 5, hide: ['down', 'west', 'up'] }); wall(b, 'pier_s', { from: [-8, 6, 16], to: [8, 16, 24], seed: 7, hide: ['down', 'north', 'up'] });
  if (today) wall(b, 'pier_w', { from: [-24, 6, -8], to: [-16, 16, 8], seed: 11, hide: ['down', 'east', 'up'] });
  wall(b, 'drum', { from: [-15, 16, -15], to: [15, 34, 15], cut: 7, seed: 4, openings: today ? [...HOLES, WEST] : HOLES, soot });
  COURSES.forEach(([id, y0, y1, r, cut], i) => wall(b, id, { from: [-r, y0, -r], to: [r, y1, r], cut, seed: 6 + i, soot }));
  wall(b, 'crown', { from: [-6, 44, -6], to: [6, 47, 6], seed: 9 });
  { // the band of the Smelter
    const iron = metal(...TRIM[name], rivets(6));
    const y = 32.1, h = 1.6, r = 15, q = 7, w = r + 0.5, s = q / Math.SQRT2 + 0.3, m = r - q / 2 + 0.36;
    b.box('hoop#1', [-(r - q) - 0.1, y, 0], [r - q + 0.1, y + h, w], iron, { hide: ['east', 'west', 'north'] }); b.box('hoop#2', [-w, y + 0.01, -(r - q) - 0.1], [w, y + h - 0.01, r - q + 0.1], iron, { hide: ['north', 'south'] });
    [[1, 1, 45], [1, -1, 135], [-1, -1, 225], [-1, 1, 315]].forEach(([sx, sz, a], i) => { const o = [sx * m, y, sz * m]; b.box(`hoop#${3 + i}`, [o[0] - s, y + 0.01, o[2] - 2], [o[0] + s, y + h - 0.02, o[2]], iron, { origin: o, rotation: [0, a, 0], hide: ['north', 'east', 'west', 'down'] }); });
  }
  chimney(b, 'chimney', { at: [-17, 17], y0: 6, y1: 47.8, w: 6, top: 'crown', foot: false, bands: 1, palette: BRICK, from: 'flue', cause: 'fire', seed: 6 });
  wall(b, 'flue', { from: [-15, 24, 9], to: [-9, 30, 15], seed: 8 });

  // ---------------------------------------------------------------- the tap: iron frame, dark mouth, stone lip to the runner
  b.box('tap#1', [-6.4, 28.4, TAP - 1.6], [6.4, 40.4, TAP + 2], metal('gm', 3.5, (s, f) => { if (f !== 'north') return rivets(5)(s); s.shr(3, 3, s.w - 6, s.h - 5, -3.2); for (const [x, y] of [[1, 1], [s.w - 2, 1], [1, s.h - 2], [s.w - 2, s.h - 2]]) s.px(x, y, 'st:5'); }));
  b.box('tap#2', [-5, 28.4, -24], [5, 29.6, TAP - 1.6], stone); for (const s of [-1, 1]) b.box(`tap#${s > 0 ? 4 : 3}`, [s * 3.4, 29.6, -24], [s * 5, 32, TAP - 1.6], stone);
  b.box('tap#5', [-7, 40.4, TAP - 2.6], [7, 41.8, TAP + 2], metal(...TRIM[name], rivets(6)));
  b.group('melt', [0, 29.6, TAP], () => { b.box('melt#1', [-3.4, 31, TAP - 2.4], [3.4, 37, TAP - 1.61], melt(name), { hide: ['south'] }); b.box('melt#2', [-3.4, 29.61, -23.99], [3.4, 31, TAP - 1.61], melt(name), { hide: ['down', 'south'] }); });

  // ---------------------------------------------------------------- the stoke hole of the Smelter on the blind side
  if (!today) {
    const frame = metal('gm', 3.5, (s, f) => { if (f === 'west') s.shr(2, 1, s.w - 4, s.h - 2, -3.4); }), z = 5;
    b.box('stoke#1', [-16, 17.6, -z], [-14.5, 27.4, z], frame); b.box('stoke#2', [-17.4, 27.4, -z - 0.6], [-14.5, 29.2, z + 0.6], metal('gm', 4, rivets(5))); b.box('stoke#3', [-18, 16, -z - 0.6], [-14.5, 17.6, z + 0.6], metal('gm', 4, rivets(5)));
    for (const [i, u] of [-1.7, 1.7].entries()) b.box(`stoke#${4 + i}`, [-17, 17.6, u - 0.6], [-16, 27.4, u + 0.6], metal('st', 3));
    b.group('glow', [-16, 17.6, 0], () => b.box('stoke_fire', [-16.3, 17.6, -3], [-16.02, 26.4, 3], paint((x, y, c) => { const t = c.h - 1 - y + (hsh(x, 3, 5) * 3 - 1); return ['#fff0b0', '#ffd25e', '#ff9c2a', '#ee6418', '#b8320f', '#1d1411', '#1d1411'][Math.max(0, Math.min(6, Math.floor(t / 1.35)))]; }), { hide: ['east', 'up', 'down', 'north', 'south'] }));
  }

  // ---------------------------------------------------------------- the metal it eats, in its mouth
  const bar = { copper: ['cu', 4], tin: ['iv', 4], zinc: ['st', 4] }[name], skin = metal(...bar);
  const mouth = framed(b, 'east', [16, 24, 0]), [heelY, heelZ] = onBelt(0);
  b.group('charge', [20, 22, 0], () => [0, 1, 2].forEach((i) => mouth.box(`charge#${i + 1}`, [-3, heelY, heelZ - i * SLAT_STEP - 1.4], [2.6, heelY + 1.7, heelZ - i * SLAT_STEP - 0.1], skin, { origin: [0, heelY, heelZ], rotation: [45, 0, 0] })));

  // ---------------------------------------------------------------- the heat of the kiln, and the valve of its tap
  gauge(b, 'heat', DIAL); valve(b, 'tap_valve', TAP_VALVE);

  clips(b, today);
}

function clips(b, today) {
  const flicker = (D) => ({ scale: Array.from({ length: D * 4 + 1 }, (_, i) => [i / 4, [1, i % (D * 4) ? 0.88 + 0.12 * hsh(i, 1, 3) : 1, 1]]) }), glow = (track) => (today ? {} : { glow: track });
  const melted = { scale: [[0, HIDDEN], [RUN[0] - 0.01, HIDDEN], [RUN[0], [0.5, 0.1, 1]], [RUN[0] + 0.4, SHOWN], ...Array.from({ length: 8 }, (_, i) => [1 + i * 0.4, [0.94 + 0.06 * hsh(i, 2, 5), 0.96 + 0.04 * hsh(i, 1, 5), 1]]).filter(([t]) => t < RUN[1] - 0.55), [RUN[1] - 0.5, [0.8, 0.9, 1]], [RUN[1], [0.4, 0.1, 1]], [RUN[1] + 0.05, HIDDEN], [L, HIDDEN]] };
  // the bars go in once the last casting has cooled, the needle falls while the metal runs out and climbs back
  const feed = beltTracks(b, 'metal', METAL, L, [[COOL[0], L]]), heat = (t) => 0.7 - 0.22 * (ease(t, ...RUN) - ease(t, RUN[1] + 0.5, L)) + 0.02 * Math.sin(Math.PI * t);
  const needle = (D, value) => gaugeTracks(b, 'heat', DIAL, D, value), pour = valveTracks(b, 'tap_valve', TAP_VALVE, L, [[RUN[0] + 0.15, RUN[1]]]);
  b.anim('working', L, { ...feed, ...needle(L, heat), ...pour, ...fireTracks('fire', L), melt: melted, charge: { ...on, ...feed.metal_belt }, ...glow(flicker(L)) });
  once(b, 'start', WARM, { ...needle(WARM, (t) => heat(0) * ease(t, 0, WARM)), melt: off, charge: on });
  once(b, 'stop', WARM, { ...needle(WARM, (t) => heat(0) * (1 - ease(t, 0, WARM))), melt: off, charge: on });
  const LOW = 0.2, wait = { ...needle(1, () => LOW), melt: off, charge: on };
  once(b, 'jam', JAM, { ...needle(JAM, (t) => heat(t) + (LOW - heat(t)) * ease(t, 7, JAM)), tap_valve_wheel: upTo(pour.tap_valve_wheel, JAM), melt: upTo(melted, JAM), charge: on }); b.anim('blocked', 1, wait);
  const GLOWS = { fire: flicker(3), light: { scale: [[0, HIDDEN], [0.5, HIDDEN], [0.51, SHOWN], [1, SHOWN]] }, die: { scale: [[0, SHOWN], [1.2, SHOWN], [1.21, HIDDEN], [1.5, HIDDEN]] }, cold: off };
  fireClips(b, 'fire', (clip) => glow(GLOWS[clip]));
  b.anim('idle', 1, { ...needle(1, () => 0), melt: off, charge: off, ...glow(off), ...Object.fromEntries([0, 1, 2].map((i) => [`fire_fire${i}`, off])) });
}

export const meta = metaOf('copper');
export const build = (b) => kiln(b, 'copper');
