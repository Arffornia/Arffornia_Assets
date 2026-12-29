// The settling vat "la cloche", final version: v1_bell_v3 of the concept round rebuilt on the kit (docs/KIT.md).
// Owner, 2026-12-23 (M1): nobody understood the grey pipe on the right. Steam now reads in one line on that side: copper main
// from the boiler, ram, short copper pipe, lid. The lid opens while the ram empties and the bell comes down.
// Process sheet: bell.process.md.
import { hsh, M, oct, pulse, ramp, ring } from '../../../concepts/vessel-press/lib.mjs';
import { V } from '../../../concepts/vessel-press/lib_v2.mjs';
import { beltTracks, brick, chimney, dark, exhaust, exhaustTracks, exitTracks, fireTracks, floor, gauge, gaugeTracks, HIDDEN, itemExit, keysOf, metal, pipe, plated, port, rivets, valve } from '../kit.mjs';

const L = 8, UP = 10, RX = 20.6, PY = 19, THROW = 9.4, FZ = 19.6, BOIL = [-18.6, 16.4];
const DOWN = [6.15, 7.4];
const OUT = { face: 'south', cell: [2, 0], closing: 'curtain', item: { size: [6, 2.2, 4.2], metal: ['iv', 4.5] } };
const SPENT = { at: [20.5, -14], y0: 16, y1: 31.6, r: 1.7, face: 'east', carries: 'steam', from: 'spent_run', cause: 'bell', when: [[DOWN[0] + 0.1, DOWN[1]]] };
const DIAL = { at: [BOIL[0] - 1, 20.6, BOIL[1] + 4.5], face: 'south' };

export const meta = {
  title: 'Settling vat', footprint: [3, 3], height: 3, tier: 1, density: true, hero: { yaw: 28, pitch: 24 },
  joints: {
    bell: { type: 'prismatic', axis: 'y' }, weight: { type: 'revolute', axis: 'z' },
    bolt: { type: 'prismatic', axis: 'x' },
    bath: { type: 'free', why: 'the level of the brine' }, pour: { type: 'free', why: 'liquor running from the tap' },
  },
  contacts: [
    { a: 'rod*', b: 'ram_cyl*', why: 'the piston rod slides in its cylinder' }, { a: 'bolt#*', b: 'lug*', why: 'the bolt slides through its two lugs' }, { a: 'bolt#*', b: 'eye', why: 'the bolt goes through the eye of the bell' },
    { a: 'salt#*', b: 'liquor#*', why: 'salt lies in the brine' }, { a: 'stream', b: '*', why: 'liquor runs from the tap into the trough' }, { a: 'safety_lever#1', b: 'safety_post', why: 'the lever turns on its post' },
  ],
  lint: { allow: [
    { a: 'strap', b: 'chimney_*', check: 'overlap', why: 'an iron strap round the brickwork' },
    { a: 'rod*', b: 'ram_cyl*', check: 'overlap', why: 'the piston rod slides in its cylinder' }, { a: 'bolt#*', b: 'lug*', check: 'overlap', why: 'the bolt slides through its two lugs' }, { a: 'bolt#*', b: 'eye', check: 'overlap', why: 'the bolt goes through the eye of the bell' },
    { a: 'salt#*', b: 'liquor#*', check: 'overlap', why: 'salt lies in the brine' }, { a: 'boiler_hoop*', b: 'boiler#*', check: 'overlap', why: 'a brass hoop round the drum' },
  ] },
};

const iron = metal('gm', 3, plated(9)), frame = metal('gm', 3.5, rivets(4)), steel = metal('st', 4), brass = metal('br', 3.5, rivets(4)), copper = metal('cu', 2.6, plated(8)), orange = metal('or', 3, plated(10));

// calm sheet for the large round parts: three steps of light from top to bottom, one row of rivets
const smooth = (ramp, top, step) => metal(ramp, top, (s, face) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) s.px(x, y, `${ramp}:${face === 'up' ? top + 0.6 : face === 'down' ? top - 1.4 : top - 0.45 * Math.floor((3 * y) / s.h) + (y === 0 ? 0.7 : 0)}`); if (step && face !== 'up' && face !== 'down' && s.w > 5) for (let x = 2; x < s.w - 1; x += step) s.sh(x, 1, 1.3); });
const sheet = smooth('cu', 3.6, 4), hoop = smooth('gm', 3.6, 6), enamel = smooth('or', 3.6);

export function build(b) {
  floor(b, 'floor', { variant: 'slabs', tone: 'dark', holes: [[0, 1], [2, 1], [1, 2], [2, 2]] });
  port(b, 'in', { kind: 'item_in', face: 'west', cell: [1, 0] });
  port(b, 'brine', { kind: 'fluid_in', face: 'east', cell: [1, 0] });
  port(b, 'fire', { kind: 'firebox', face: 'south', cell: [1, 0] });
  itemExit(b, 'out', OUT);

  // brick: the hearth behind, the boiler's foot in front, the chimney in its corner
  brick(b, 'hearth', { palette: 'red', from: [-11.9, 6, -20], to: [23, 15, -8], seed: 3, soot: [[7, 14, -20, 10]], proud: 3, clear: [[[0, 3, -23], [14, 14, -19]], [[-12.2, 3, -25], [-8, 16, -7]], [[22, 3, -9], [25, 16, -7]]] });
  brick(b, 'hearth_step', { palette: 'red', from: [-11.9, 3, -21], to: [23, 6, -8], seed: 13, openings: [[[0.8, 2, -22], [13.2, 8, -20]]] });
  b.box('hearth_top', [-11.9, 15, -20.6], [23.6, 16, -8], frame);
  // ash door of the hearth, on the back
  b.box('ash_frame', [1, 3.6, -20.8], [13, 13.2, -20], frame); b.box('ash_door', [2.4, 4.8, -21.5], [11.6, 12, -20.8], metal('gm', 2, (s, face) => { if (face === 'north') for (const y of [2, 4]) s.shr(2, y, s.w - 4, 1, -2).shr(2, y + 1, s.w - 4, 1, 1); }));
  for (const y of [5.6, 10]) b.box(`ash_hinge${y > 8 ? 2 : 1}`, [10.4, y, -22], [13.6, y + 1.2, -20.82], steel); b.box('ash_latch', [1.6, 7.6, -22.1], [4.2, 9, -20.81], brass);
  brick(b, 'foot', { palette: 'red', from: [-23.4, 6, 9], to: [-8.4, 15, 21.6], seed: 5, soot: [[-8, 14, 20, 9]], proud: 2 });
  brick(b, 'foot_step', { palette: 'red', from: [-24, 3, 9], to: [-8.4, 6, 22.6], seed: 15 });
  b.box('foot_top', [-23.8, 15, 8.4], [-8.02, 16, 22.2], frame);
  chimney(b, 'chimney', { at: [-17.9, -17.9], y0: 3, y1: 47.8, w: 7, top: 'crown', palette: 'red', from: 'hearth', cause: 'fire', door: 'north', seed: 4 });
  b.box('strap', [-22.6, 38.8, -22.6], [-13.2, 40.2, -13.2], frame);

  // the vat
  oct(b, 'bed', [0, 16.5, 0], 18, 1, 'y', iron);
  ring(b, 'pan', [0, 0], 17, 25, 17, 2.4, sheet); ring(b, 'rim', [0, 0], 24.6, 27, 18.2, 4, hoop);
  b.group('bath', [0, 17, 0], () => oct(b, 'liquor', [0, 20.03, 0], 15, 5.94, 'y', M.liquid('brine')));
  // the salt lies on the bottom: it shows when the brine has boiled down
  for (let i = 0; i < 15; i++) { const a = i * 2.4, r = 4 + 7 * Math.sqrt(hsh(i, 1, 3)), w = 2 + 2 * hsh(i, 2, 3); b.box(`salt#${i + 1}`, [Math.cos(a) * r - w, 17.02, Math.sin(a) * r - w * 0.7], [Math.cos(a) * r + w, 20.7 + 1.5 * hsh(i, 5, 1), Math.sin(a) * r + w * 0.7], M.salt, { hide: ['down'] }); }

  // the two rams, each on the block of a port
  for (const [s, n] of [[-1, 'w'], [1, 'e']]) {
    const x = (a, c) => (s > 0 ? [a, c] : [-c, -a]), bx = (name, [x0, x1], y0, y1, z, mat) => b.box(name, [x0, y0, -z], [x1, y1, z], mat);
    bx(`ram_seat_${n}`, x(18.2, 23.8), 16, 17.4, 4.6, frame);
    bx(`ram_cyl_${n}#1`, x(18.6, 23.4), 17.4, 29.4, 3, enamel);
    bx(`ram_cyl_${n}#2`, x(18.4, 23.7), 22, 23.6, 3.3, frame); bx(`ram_cyl_${n}#3`, x(18.4, 23.7), 27.8, 29.42, 3.3, brass);
  }

  b.group('bell', [0, 27, 0], () => {
    oct(b, 'skirt', [0, 28.4, 0], 18.2, 2.6, 'y', hoop); oct(b, 'dome1', [0, 31, 0], 16.4, 3.6, 'y', V.bell); oct(b, 'dome2', [0, 33.6, 0], 13, 2.4, 'y', V.bell);
    b.box('cross#1', [-23.9, 34.4, -2.6], [23.9, 37.4, 2.6], orange); b.box('cross#2', [-4.5, 34.2, -4.5], [4.5, 37.9, 4.5], frame);
    for (const [s, n] of [[-1, 'w'], [1, 'e']]) {
      b.box(`rod_${n}`, [s * 21 - 1.6, 17.45, -1.6], [s * 21 + 1.6, 34.4, 1.6], steel); b.box(`shoe_${n}`, [s * 21 - 2.8, 33.4, -3.2], [s * 21 + 2.8, 34.6, 3.2], frame);
      b.box(`cross#${s > 0 ? 4 : 3}`, [s * 13.5 - 1.4, 34.1, -3.2], [s * 13.5 + 1.4, 37.8, 3.2], frame);
    }
    b.box('eye', [-1.9, 27.4, 17.7], [1.9, 32.8, 20.3], metal('gm', 4.6, rivets(4)));
    // the safety valve: a copper neck out of the bell, a cap on it, and a lever with a weight that holds the cap down
    b.box('safety_neck', [-5.4, 34.6, 6.8], [-1, 35.8, 11.2], metal('cu', 3.5)); b.box('safety_seat', [-5.8, 35.4, 6.4], [-0.6, 36.2, 11.6], brass); b.box('safety_hole', [-4.6, 36.2, 7.6], [-1.8, 36.24, 10.4], dark);
    b.box('safety_post', [-9.4, 34.6, 7], [-6.8, 36.9, 11], frame);
    b.group('weight', [-8, 37, 9], () => { b.box('safety_cap', [-5, 36.25, 7.2], [-1.4, 36.9, 10.8], brass); b.box('safety_lever#1', [-9.2, 36.4, 7.6], [6, 37.9, 10.4], steel); b.box('safety_lever#2', [2.4, 35.1, 7.2], [5.8, 37.8, 10.8], metal('or', 3)); });
  });
  // a bolt holds the bell down under pressure: it runs through two lugs of the rim and the eye of the bell between them
  for (const [i, x] of [-4.6, 4.6].entries()) b.box(`lug${i}`, [x - 1.5, 24.8, 18.1], [x + 1.5, 32.6, 20.4], metal('gm', 4.2, rivets(5)));
  b.group('bolt', [0, 30.6, 19.2], () => {
    b.box('bolt#1', [-7.2, 29.7, 18.4], [7, 31.6, 20.1], brass); b.box('bolt#2', [7, 28.9, 17.9], [8.8, 32.4, 20.7], metal('rd', 3.5)); b.box('bolt#3', [7.3, 29.9, 20.7], [8.5, 31.4, 22.6], steel);
  });

  // the boiler, on its foot
  oct(b, 'boiler', [BOIL[0], 21.7, BOIL[1]], 4.5, 11.4, 'y', copper); for (const y of [16.75, 26]) oct(b, `boiler_hoop${y > 20 ? 2 : 1}`, [BOIL[0], y, BOIL[1]], 5, 1.4, 'y', brass);
  oct(b, 'boiler_top', [BOIL[0], 28.2, BOIL[1]], 3.7, 1.8, 'y', copper); b.box('steam_dome', [BOIL[0] - 2.5, 29, BOIL[1] - 2.5], [BOIL[0] + 2.5, 33.4, BOIL[1] + 2.5], copper); b.box('steam_dome_cap', [BOIL[0] - 3, 33.4, BOIL[1] - 3], [BOIL[0] + 3, 34.6, BOIL[1] + 3], brass);
  gauge(b, 'dial', DIAL);

  // steam in: one level from the boiler to each ram; steam out: the right ram's lid, the left one's draught in the chimney
  pipe(b, 'main', { path: [[BOIL[0] + 4.5, PY, BOIL[1]], [-10.9, PY, BOIL[1]], [-10.9, PY, FZ], [RX, PY, FZ], [RX, PY, 3]], r: 1.3, carries: 'steam', from: 'boiler', to: 'ram_cyl_e', cause: 'fire', clear: [[0, PY, FZ]] });
  pipe(b, 'branch', { path: [[-RX, PY, 11.95], [-RX, PY, 3]], r: 1.3, carries: 'steam', from: 'boiler', to: 'ram_cyl_w', cause: 'fire' });
  exhaust(b, 'spent', SPENT);
  pipe(b, 'spent_run', { path: [[RX, 21, -3], [RX, 21, -12.6]], r: 1.4, carries: 'steam', from: 'ram_cyl_e', to: 'spent', cause: 'bell' });
  pipe(b, 'draught', { path: [[-RX, 21, -3], [-RX, 21, -14]], r: 1.4, carries: 'steam', from: 'ram_cyl_w', to: 'chimney', cause: 'bell' });
  valve(b, 'stop', { at: [0, PY, FZ], face: 'up', pipe: 'main', r: 1.3, wheel: 2.5 });

  // the tap reaches over the steam main and pours, in plain view, into the trough on the exit: the liquor sets inside and
  // comes out below as a cake
  b.box('tap#1', [13.6, 20.9, 9.4], [16.8, 23.5, 23.2], brass); b.box('tap#2', [14, 19.8, 21.6], [16.4, 20.9, 23.2], brass); b.box('tap#3', [14.5, 23.5, 19], [15.9, 24.3, 20.4], steel); b.box('tap#4', [13, 24.3, 19], [17.4, 25.3, 20.4], metal('rd', 3.5));
  const [tx0, tx1, tz0, tz1] = [12.2, 18.2, 20.9, 23.9];
  b.box('trough#1', [tx0, 16, tz0], [tx1, 16.5, tz1], brass); b.box('trough#2', [tx0, 16.5, tz1 - 0.6], [tx1, 17.4, tz1], brass); b.box('trough#3', [tx0, 16.5, tz0], [tx1, 17.4, tz0 + 0.6], brass); b.box('trough#4', [tx0, 16.5, tz0 + 0.6], [tx0 + 0.8, 17.4, tz1 - 0.6], brass); b.box('trough#5', [tx1 - 0.8, 16.5, tz0 + 0.6], [tx1, 17.4, tz1 - 0.6], brass);
  b.box('puddle', [tx0 + 0.8, 16.5, tz0 + 0.6], [tx1 - 0.8, 17.1, tz1 - 0.6], M.liquid('bone'));
  b.group('pour', [15.2, 19.8, 22.5], () => b.box('stream', [14.2, 17.1, 21.9], [16.2, 19.8, 23.1], M.liquid('bone')));

  // the kit's exhaust is 5 px too tall to rise with the bell, so this outlet is declared by hand
  b.meta.pipes.push({ name: 'safety', carries: 'steam', from: 'dome2', to: 'air', cause: 'weight', when: [[0.4, 2.7]] });

  clips(b);
}

function clips(b) {
  const lift = (t) => [0, UP * pulse(t, 3.4, 4.7, ...DOWN), 0], slide = (t) => [THROW * pulse(t, 2.8, 3.35, 7.42, 7.95), 0, 0];
  const boil = (t) => pulse(t, 4.5, 6, 7.42, 7.98), rattle = (t) => (t > 0.3 && t < 2.8 ? 3 + 2.5 * Math.abs(Math.sin((t - 0.3) * Math.PI * 1.6)) : 0) * pulse(t, 0.3, 0.5, 2.6, 2.8);
  const level = (t) => 0.62 + 0.2 * ramp(t, 0, 3.2) - 0.42 * ramp(t, 3.4, 4.7) + 0.22 * ramp(t, 4.9, 8), run = (t) => { const k = pulse(t, 1.4, 1.6, 2.8, 3); return k < 0.03 ? HIDDEN : [k, 1, k]; };
  const T = (fn, len = L) => keysOf(fn, 0, len), hold = (v, len) => [[0, v], [len, v]];
  b.anim('working', L, { ...beltTracks(b, 'in', { kind: 'item_in', face: 'west', cell: [1, 0] }, L),
    ...fireTracks('fire', L), bell: { position: T(lift) }, weight: { rotation: T((t) => [0, 0, rattle(t)]) }, stop_wheel: { rotation: T((t) => [0, 180 * pulse(t, 3, 3.5, 5.7, 6.05), 0]) },
    bolt: { position: T(slide) },
    bath: { scale: T((t) => [1, 1 - 0.45 * boil(t), 1]) },  pour: { scale: T(run) },
    ...exhaustTracks(b, 'spent', SPENT, L), ...exitTracks(b, 'out', OUT, { L, t0: 3.7, gone: 7.6 }), ...gaugeTracks(b, 'dial', DIAL, L, level),
  });
  const quiet = (len) => ({ pour: { scale: hold(HIDDEN, len) }, out_item: { scale: hold(HIDDEN, len) } });
  b.anim('idle', 2, { ...quiet(2), ...fireTracks('fire', 2, () => false), ...gaugeTracks(b, 'dial', DIAL, 2, () => 0.05) });
  b.anim('start', 4, { ...quiet(4), ...fireTracks('fire', 4, (t) => t > 0.4), ...gaugeTracks(b, 'dial', DIAL, 4, (t) => 0.05 + 0.57 * ramp(t, 1, 3.9)) }); b.anims.at(-1).loop = 'hold';
  b.anim('blocked', 2, { ...quiet(2), ...fireTracks('fire', 2), weight: { rotation: T((t) => [0, 0, 4.5 + 1.5 * Math.sin(2 * Math.PI * t * 2)], 2) }, ...gaugeTracks(b, 'dial', DIAL, 2, (t) => 0.94 + 0.03 * Math.sin(2 * Math.PI * t * 2)) });
  b.anim('stop', 4, { ...quiet(4), ...fireTracks('fire', 4, (t) => t < 1.6), ...gaugeTracks(b, 'dial', DIAL, 4, (t) => 0.05 + 0.57 * (1 - ramp(t, 0.6, 3.8))) }); b.anims.at(-1).loop = 'hold';
  const steam = (o) => ({ kind: 'steam', ...o }), at = [-3.2, 36.4, 13.4], [smoke] = b.meta.fx.filter((f) => f.id === 'chimney_smoke');
  b.meta.fx.push(
    steam({ id: 'safety', at, rise: 16, spread: 0.7, life: 0.9, count: 9, size: 0.9, when: [[0.4, 2.7]], anims: ['working'] }), steam({ id: 'safety_blocked', at, rise: 20, spread: 1, life: 0.67, count: 10, size: 1.1, anims: ['blocked'] }),
    ...[-1, 1].map((q) => steam({ id: `vat${q}`, at: [11, 27.4, q * 11], rise: 9, spread: 2.4, life: 1.2, count: 7, size: 1, when: [[4, 6]], anims: ['working'] })),
    steam({ id: 'draught_steam', at: smoke.at, rise: 30, spread: 2.4, life: 1, count: 8, size: 1.3, when: SPENT.when, anims: ['working'] }),
    { ...smoke, id: 'smoke_blocked', anims: ['blocked'] }, { ...smoke, id: 'smoke_start', anims: ['start'], when: [[0.8, 4]] }, { ...smoke, id: 'smoke_stop', anims: ['stop'], when: [[0, 1.6]] });
}
