// The slim rockets: same bones, hold, ports and collars as the fourth version, on a body whose outline follows real launchers.
import { X, mk, mkc, plate, chrome, steel, lamp, cyl, cone, onto, range, pick, grating, chequer } from './c6_kit.mjs';
import { LOOK, PAD, BX, RS, RB, FROST, HOSE_Y, LEVELS } from './c5_spec.mjs';
import { unit } from './c5_model.mjs';
import { shipEngines, boosterEngine } from './c6_engines.mjs';
import { plumb, lattice } from './c6_skins.mjs';
import { flat, ribs, gridSkin, shield, grime, bySide } from './look_skins.mjs';
import { SPECS } from './look_specs.mjs';

const L = SPECS[LOOK], o = [0, 0], P = (y) => PAD + y, UD = ['up', 'down'], EW = ['east', 'west'], RAD = Math.PI / 180, R = RS, T = R * Math.tan(Math.PI / 12), dark = flat('crb', 2);
const open = { cap: 'none' };
// tangent ogive softened by the exponent e: 1 is a pointed arch, 0.6 a round fairing
const ogive = (u, len, r) => { const rho = (r * r + len * len) / (2 * r); return (Math.sqrt(Math.max(0, rho * rho - (u * len) ** 2)) + r - rho) / r; };
// `lean` moves the point sideways, as on boosters whose cones bend towards the core
function nose(b, n, [cx, cz], y0, y1, r, m, e, lean = 0) {
  const N = 8, len = y1 - y0, tip = 5, at = (u) => Math.max(tip, r * ogive(u, len, r) ** e), us = range(N + 1).map((i) => 1 - (1 - i / N) ** 1.35), end = us.findIndex((u) => r * ogive(u, len, r) ** e <= tip + 0.6);
  const k = end < 0 ? N : end; for (let i = 0; i < k; i++) cone(b, `${n}${i}`, [cx + lean * us[i], cz], y0 + us[i] * len, y0 + us[i + 1] * len, at(us[i]), at(us[i + 1]), m, { hide: UD }); cyl(b, `${n}t`, [cx + lean * us[k], cz], y0 + us[k] * len - 1, y0 + us[k] * len + 1.2, tip - 0.4, m, { sides: 8, cap: 'up' });
}
// soft frost: upright pale streaks that start at uneven heights and join lower down; no icicles
const STREAK = [22, 7, 34, 12, 48, 5, 28, 16, 40, 9, 60, 14];
const rime = mk((d) => d.fill((x, y) => { if (!d.side) return null; const n = x >> 1, a = STREAK[(n * 5) % 12], b = STREAK[(n * 7 + 3) % 12]; if (y < a * 0.5) return null; if (y < 70 && y > a * 0.5 + 14 && y < a * 0.5 + 14 + b * 0.5) return null; return ['ice', y > 120 && (y + n * 3) % 61 === 0 ? 3 : 4]; }));
const port = (r) => mk((d) => { d.fill(() => ['tnk', 2]); d.hl(0, 0, d.w, 'tnk', 4); d.hl(0, d.h - 1, d.w, 'tnk', 0); if (d.w > 12 && d.h > 12) d.fill((x, y) => { const q = Math.hypot(x - d.w / 2 + 0.5, y - d.h / 2 + 0.5); return q < 6 ? (q > 4 ? [r, 3] : ['blk', 1]) : null; }); });
// door skin: the hull with a thin dark joint round each leaf, a quiet lining inside
const lining = mk((d) => d.fill((x, y) => ['tnk', x % 12 === 0 ? 1 : y % 24 === 0 ? 3 : 2])), leaf = (edge) => pick({ north: lining, east: dark, west: dark, up: dark, down: dark, all: { paint(c) { L.skin.paint(c); for (let x = 0; x < c.w; x++) for (const y of [0, c.h - 1]) c.put(x, y, [74, 80, 88]); if (edge(c)) for (let y = 0; y < c.h; y++) c.put(edge(c) > 0 ? c.w - 1 : 0, y, [74, 80, 88]); } } });
const fin = (ramp) => gridSkin(ramp);

function rows(b, n, list, back) { list.forEach(([y0, y1, r0, r1, m, plain], j) => { if (y1 - y0 < 1) return; const q = back && !plain ? { back } : {}; if (r0 === r1) cyl(b, `${n}${j}`, o, P(y0), P(y1), r0, m, { ...open, ...q }); else cone(b, `${n}${j}`, o, P(y0), P(y1), r0, r1, m, { ...q, hide: UD }); }); }

export function lookShip(b) {
  const rb = L.rBase || R;
  b.group('ship', [0, PAD, 0], () => {
    shipEngines(b);
    if (!L.fins) cyl(b, 'skirt', o, P(6), P(45), (L.rBase || R) + 0.6, L.foot, open); cyl(b, 'engine_bay', o, P(12), P(16), (L.fins ? R : rb) - 1, plumb, { cap: 'down' });
    for (const a of [45, 135, 225, 315]) { const q = { origin: [0, PAD, 0], rotation: [0, a, 0] }; b.box(`aft${a}c`, [-6, P(-1), Math.min(R, rb) - 1], [6, P(5), R + 23], steel('alu'), { ...q, hide: ['up'] }); b.box(`aft${a}a`, [-4, P(5), Math.min(R, rb) - 2], [4, P(26), R + 8], flat(L.fins ? 'crb' : 'tnk', 2), { ...q, hide: ['north', 'down'] }); }
    // fuelling plate at the back, reached by the two hoses
    const lids = []; for (const s of [-1, 1]) { const a = 180 - s * 26, m = s > 0 ? 'oxy' : 'cop'; onto(b, `port${s}`, o, a, R - 4, 17, 16, HOSE_Y - 9, HOSE_Y + 9, port(m), { hide: ['north'] }); lids.push([s, a, [Math.sin(a * RAD) * 50, Math.cos(a * RAD) * 50], m]); }
    b.group('mv_lid', [0, HOSE_Y + 10, lids[0][2][1]], () => { for (const [s, a, p, m] of lids) b.box(`port_lid${s}`, [p[0] - 8, HOSE_Y - 8, p[1] - 0.9], [p[0] + 8, HOSE_Y + 10, p[1] + 0.9], plate(m, { s: 40 }), { origin: [p[0], HOSE_Y + 10, p[1]], rotation: [0, a, 0] }); });
    LEVELS.forEach((l, i) => b.group(`mv_l${i}`, [0, PAD, 0], () => level(b, i, l)));
    b.group('sg_top', [0, P(234), 0], () => top(b));
    const z = rb + 0.35; b.group('nm_long', [0, P(84), z], () => onto(b, 'decal_name', o, 0, z - 1, 1.9, 15, P(84), P(208), X.blank, { hide: ['north', ...EW, ...UD] })); b.group('nm_short', [0, P(58), z], () => onto(b, 'decal_name2', o, 0, (L.fins ? 40.35 : z) - 1, 1.9, 11, P(60), P(124), X.blank, { hide: ['north', ...EW, ...UD] }));
    b.group('soot_ship', [0, PAD, 0], () => cyl(b, 'soot_s', o, P(46), P(80), rb + 0.4, grime(false), open));
    b.group('frost_ship', [0, FROST.ship[0], 0], () => cyl(b, 'frost_s', o, FROST.ship[0], FROST.ship[0] + FROST.ship[1], rb + 0.25, rime, open));
  });
}
function level(b, i, l) {
  const n = `v${i}_`, t = l.top; rows(b, n + 'b', L.body[i], L.back);
  if (L.nose) { const [y0, y1, r, m, e] = L.nose[i]; nose(b, n + 'n', o, P(y0), P(y1), r, m, e); if (L.spire) { cone(b, n + 'spc', o, P(y1 - 3), P(y1 + 10), 6.5, 3.6, m, { sides: 8, hide: UD }); cyl(b, n + 'spm', o, P(y1 + 9), P(y1 + L.spire), 3.6, flat('hul', 3), { sides: 8 }); } }
  if (L.capsule) capsule(b, n, ...L.capsule[i]);
  if (L.fins) { const W = i ? 44 : 40; cyl(b, n + 'sk', o, P(6), P(45), W, flat('crb', 2), open); for (const a of [45, 135, 225, 315]) for (const [k, y0, y1, r1] of [[0, 26, 74, 10], [1, 26, 56, 17]]) b.box(`${n}fin${a}${k}`, [-2 + k * 0.3, P(y0), W - 2 + k * 11], [2 - k * 0.3, P(y1), W + r1], flat('hul', 3), { origin: [0, PAD, 0], rotation: [0, a, 0], hide: ['north'] }); }
  if (L.strakes) for (const a of [45, 135, 225, 315]) b.box(`${n}strake${a}`, [-2, P(30), R - 1], [2, P(i ? 104 : 80), R + 7], flat('crb', 2), { origin: [0, PAD, 0], rotation: [0, a, 0], hide: ['north'] });
  // fins of the first stage stand straight out, as they do in flight
  if (L.gridfins && i) for (const a of [45, 135, 225, 315]) { const y = P(L.gridfins(t, i)), q = { origin: [0, y, 0], rotation: [0, a, 0] }; b.box(`${n}gf${a}`, [-11, y, R + 3], [11, y + 5, R + 22], pick({ up: fin('sst'), down: fin('sst'), all: flat('crb', 3) }), q); b.box(`${n}gfr${a}`, [-4, y - 2, R - 1], [4, y + 7, R + 4], flat('crb', 2), { ...q, hide: ['north'] }); }
  if (L.flaps) { wing(b, n + 'nf', L.nose[i][0] - 6, 34, 18, [0, 0], [52, 24]); const y = i > 1 ? 404 + t : i ? 200 + t : 10; wing(b, n + 'af', y, 35, 22, [0, 0], [84, 40]); }
  if (L.pods && i === 1) for (const s of [-1, 1]) { const q = [s * 51, 0]; cone(b, `${n}podb${s}`, q, P(-2), P(10), 9, 5, flat('gun', 1), { sides: 8, hide: ['up'] }); cyl(b, `${n}pod${s}`, q, P(10), P(130), 14, L.booster.skin, { sides: 8, cap: 'down' }); nose(b, `${n}podn${s}`, q, P(130), P(182), 14, L.booster.skin, 1.1, -s * 8); }
}
// a flap cut in 3 px columns: its lower and upper edges run straight from the root to the tip
function wing(b, n, y, x0, w, low, high) { const N = Math.round(w / 3); for (const s of [-1, 1]) for (let k = 0; k < N; k++) { const u = k / (N - 1), a = low[0] + (low[1] - low[0]) * u, c = high[0] + (high[1] - high[0]) * u; b.box(`${n}${s}${k}`, [s * (x0 + k * 3), P(y + a), -8], [s * (x0 + k * 3 + 3), P(y + c), -4], pick({ north: shield, all: flat('crb', 2) }), { hide: k ? [s > 0 ? 'west' : 'east'] : [s > 0 ? 'west' : 'east'] }); } }
const truss = mk((d) => d.fill((x, y) => { const n = d.w, v = y % (2 * n), t = v < n ? v : 2 * n - 1 - v; return x < 2 || x > n - 3 ? ['hul', x === 0 || x === n - 2 ? 4 : 2] : Math.abs(x - t) < 1.4 ? ['hul', 3] : y % n === 0 ? ['hul', 4] : null; }));
const cabin = mkc((d, c) => { d.fill((x, y) => ['alu', y % 14 === 0 ? 1 : 3]); if (d.side && +(c.name.split('#')[1] || 1) % 3 === 2 && d.w > 9) { const m = d.w >> 1; d.r(m - 3, 14, 6, 7, 'crb', 1); d.r(m - 2, 15, 4, 5, 'gls', 2); d.p(m - 2, 15, 'gls', 4); } });
// adapter, service module, capsule, escape tower: 218 px high on every rocket
function capsule(b, n, y0, y1) {
  const h = (y1 - y0) / 218, y = (v) => P(y0 + v * h), w = L.skin; cone(b, n + 'sla', o, y(0), y(72), R, 24, w, { hide: UD }); cyl(b, n + 'smr', o, y(72), y(76), 24.4, flat('crb', 2), open); cyl(b, n + 'sm', o, y(76), y(112), 24, flat('alu', 3), open); cyl(b, n + 'smb', o, y(111), y(114), 24.6, flat('hul', 3), { cap: 'both' });
  cone(b, n + 'cap', o, y(114), y(146), 23, 8, cabin, { hide: UD }); cyl(b, n + 'capt', o, y(145), y(149), 7.6, flat('hul', 3), { sides: 8, cap: 'up' }); b.box(n + 'twr', [-6, y(149), -6], [6, y(182), 6], truss, { hide: UD }); cyl(b, n + 'mot', o, y(182), y(210), 5.4, flat('hul', 3), { sides: 8 }); cone(b, n + 'tip', o, y(210), y(218), 5.4, 1.6, flat('crb', 2), { sides: 8, hide: UD });
}

function top(b) {
  const Z = 14, shelf = pick({ up: chequer('gun'), down: grating, all: plate('gun') }), hull = L.skin, back = L.back || hull, xw = 29.4;
  for (const i of range(9)) { const a = 60 + i * 30; b.box(`bay_hull#${(i + 2) % 12 + 1}`, [-T, P(234), R - 2], [T, P(334), R], L.belly ? (a > 61 && a < 299 ? back : hull) : hull, { origin: [0, PAD, 0], rotation: [0, a, 0], hide: UD }); }
  cyl(b, 'hold_top', o, P(333), P(335), R - 0.6, dark, { cap: 'both' }); cyl(b, 'hold_base', o, P(233), P(235), R - 0.6, dark, { cap: 'both' });
  b.box('hold_back', [-xw, P(236), -4], [xw, P(332), -2], lining, { hide: ['north', ...UD, ...EW] }); for (const s of [-1, 1]) { b.box(`hold_side${s}`, [s * xw, P(236), -2], [s * (xw - 1), P(332), 19], lining, { hide: ['north', ...UD, s > 0 ? 'east' : 'west'] }); b.box(`lit_hold_s${s}`, [s * 28.4, P(240), 18], [s * 27.9, P(328), 19.6], lamp('lampW2'), { hide: ['north', 'south', ...UD, s > 0 ? 'east' : 'west'] }); }
  for (const i of range(4)) b.box(`hold_shelf${i}`, [-28, P(235.6 + i * 24), -2], [28, P(238.8 + i * 24), 24], shelf, { hide: ['north', ...EW] }); b.box('lit_hold', [-22, P(330), 14], [22, P(332.6), 19], lamp('lampW2'), { hide: ['up'] });
  range(12).forEach((i) => b.group(`load${i}`, [0, P(239 + Math.floor(i / 3) * 24), Z], () => unit(b, `load_box${i}`, Math.floor(i / 3), ((i % 3) - 1) * 18.2, P(239 + Math.floor(i / 3) * 24), Z)));
  const hx = R * 0.732 - 0.4; for (const s of [-1, 1]) b.group(s > 0 ? 'door_r' : 'door_l', [s * hx, P(234), hx], () => {
    b.box(`door_side${s}#${s > 0 ? 2 : 12}`, [-T, P(235), R - 2], [T, P(333), R + 0.3], leaf(() => s), { origin: [0, PAD, 0], rotation: [0, s * 30, 0] }); b.box(`door_front${s}#1`, [0, P(235), R - 2], [s * T, P(333), R + 0.32], leaf(() => -s));
    if (s > 0) b.group('mv_dlatch', [5, P(284), R + 1], () => { for (const y of [262, 306]) b.box(`door_latch${y}`, [-4, P(y - 1.5), R + 0.3], [5, P(y + 1.5), R + 1.3], flat('tnk', 2), { hide: ['north'] }); });
  });
  // four small lugs carry the ship on the cradle
  for (const a of [35, 76, -35, -76]) onto(b, `lug${a}`, o, a, R - 1, 9, 7, P(356), P(361), steel('alu'), { hide: ['north'] });
  if (!L.body.wide) b.box('decal_emblem', [-12, P(300), 0], [12, P(324), 1], X.blank, { origin: [0, PAD, 0], rotation: [0, 0, 0], hide: ['north', ...EW, ...UD] }); { const e = b.elements.at(-1); e.from[2] = R - 0.7; e.to[2] = R + 0.5; e.from[1] = P(366); e.to[1] = P(390); }
  // flights and stages reached: two short rows of painted marks under the lugs
  for (const i of range(5)) b.group(`badge${i}`, [0, P(346), R], () => onto(b, `badge_p${i}`, o, -30, R - 0.5, 1, 5, P(367 + i * 6), P(371 + i * 6), flat('acc', 2), { hide: ['north'] }));
  for (const i of range(10)) b.group(`mark${i}`, [0, P(346), R], () => { const e = onto(b, `mark_p${i}`, o, 30, R - 0.5, 1, 2, P(367 + (i % 5) * 6), P(371 + (i % 5) * 6), flat('crb', 3), { hide: ['north'] }), d = i < 5 ? -2.5 : 1.5; e.from[0] += d; e.to[0] += d; });
  for (const s of [-1, 1]) b.group(s > 0 ? 'flap_r' : 'flap_l', [s * R, P(L.flap === 'grid' ? 204 : 210), L.flap === 'grid' ? 0 : -6], () => {
    if (L.flap === 'grid') { b.box(`flap${s}`, [s * (R + 1), P(195), -6.5], [s * (R + 5), P(213), 6.5], fin('gun')); b.box(`flap_root${s}`, [s * (R - 1), P(200), -3], [s * (R + 2), P(208), 3], flat('gun', 2), { hide: [s > 0 ? 'west' : 'east'] }); }
    else if (L.flap === 'vane') b.box(`flap${s}`, [s * (R - 1), P(192), -2], [s * (R + 15), P(218), 2], flat('crb', 3), { hide: [s > 0 ? 'west' : 'east'] });
    else b.box(`flap${s}`, [s * (R - 1), P(216), -5], [s * (R + 3), P(226), 5], flat('tnk', 2), { hide: [s > 0 ? 'west' : 'east'] });
  });
}

export function lookBooster(b, s) {
  const k = s > 0 ? 'r' : 'l', x = s * BX, c = [x, 0], B = L.booster, mid = 217 + LEVELS[2].top, end = 217 + LEVELS[3].top, q = { ...open }, rCore = L.rBase || R;
  b.group(`booster_${k}`, [x, PAD, 0], () => {
    boosterEngine(b, s); cyl(b, `b_skirt${k}`, c, P(8), P(45), (B.base || RB) + (B.flare || 0.4), B.foot, q); cyl(b, `b_base${k}`, c, P(12), P(16), (B.base || RB) - 1, plumb, { cap: 'down' });
    // a tapered booster narrows from its foot to the collar, evenly at both lengths
    if (B.base) { const r = (y) => B.base + (RB - B.base) * Math.min(1, (y - 45) / (mid - 45)); for (const [i, y0, y1] of [[0, 45, 110], [1, 110, 190], [2, 190, mid]]) cone(b, `b_tank${k}${i}`, c, P(y0), P(y1), r(y0), r(y1), B.skin, { hide: UD }); }
    else cyl(b, `b_tank${k}`, c, P(45), P(mid), RB, B.skin, q); b.group(`bx_${k}`, [x, P(mid), 0], () => cyl(b, `b_tankx${k}`, c, P(mid), P(end), RB, B.skin, q));
    // everything above the tank rides on the level
    b.group(`bt_${k}`, [x, P(217), 0], () => {
      cyl(b, `b_neck${k}`, c, P(217), P(222), RB, B.skin, q); cyl(b, `b_collar${k}`, c, P(222), P(246), RB - 0.5, ribs('tnk', 2), q); cyl(b, `b_top${k}`, c, P(246), P(B.nose[0]), RB, B.top, q); nose(b, `b_nose${k}`, c, P(B.nose[0]), P(B.nose[1]), RB, B.noseSkin, B.nose[2], -s * (B.lean || 0));
      for (const i of range(4)) { const a = 45 + i * 90; b.group(`gf_yaw_${k}${i}`, [x, P(252), 0], () => { b.box(`gf_root${k}${i}`, [x - 4, P(246), RB - 1], [x + 4, P(251), RB + 1.8], flat('gun', 2), { hide: ['north'] }); b.group(`gridfin_${k}${i}`, [x, P(252), RB + 2], () => b.box(`gf${k}${i}`, [x - 9, P(252), RB - 0.2], [x + 9, P(270), RB + 2.2], fin(B.fins))); }, [0, a, 0]); }
      b.group(`clamp_${k}1`, [x, P(218), 0], () => { for (const z of [-11, 11]) b.box(`b_link${k}${z}`, [x - s * (RB - 1), P(217), z - 1.5], [s * (R + 0.8), P(220), z + 1.5], flat('tnk', 2), { hide: EW }); });
    });
    b.group(`clamp_${k}0`, [x, P(58), 0], () => { for (const z of [-9, 9]) b.box(`b_strut${k}${z}`, [x - s * (RB - 1), P(56), z - 1.5], [s * (rCore + 0.8), P(60), z + 1.5], flat('tnk', 2), { hide: EW }); });
    b.box(`decal_emblem_b${k}`, [x - 6.4, P(250), RB - 0.5], [x + 6.4, P(263), RB + 0.4], X.blank, { hide: ['north', ...EW, ...UD] }); { const e = b.elements.at(-1); e.from[1] = P(190); e.to[1] = P(203); }
    b.group(`soot_${k}`, [x, PAD, 0], () => B.base ? cone(b, `soot_b${k}`, c, P(46), P(110), B.base + 0.3, B.base - (B.base - RB) * 0.25 + 0.3, grime(false), { hide: UD }) : cyl(b, `soot_b${k}`, c, P(46), P(110), RB + 0.3, grime(false), q)); b.group(`soot2_${k}`, [x, PAD, 0], () => cyl(b, `soot_t${k}`, c, P(100), P(150), (B.base ? 20 : RB + 0.3), grime(true), q));
    b.group(`frost_${k}`, [x, FROST.boost[0], 0], () => cyl(b, `frost_b${k}`, c, FROST.boost[0], FROST.boost[0] + FROST.boost[1], B.base ? 20 : RB + 0.2, rime, q));
  });
  void lattice; void chrome;
}
