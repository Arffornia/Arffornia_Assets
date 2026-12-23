// Everything that stands on the ground round the tower, one module per file.
import { cull, place } from './c6_ground_kit.mjs';
import { BARRIERS, DOCK_Y, LAMPS, PORT_SIDE, POST, PYLON, SITES, STANDS, STAND_YAW } from './c6_ground_spec.mjs';
import { barrier, plot } from './c6_fence.mjs';
import { floor } from './c6_floor.mjs';
import { fuelLines, reserveLine, ropeRun } from './c6_pipes.mjs';
import { line, power } from './c6_power.mjs';
import { depot, farm, reserve } from './c6_tank.mjs';
import { winch } from './c6_winch.mjs';
import { post, postCover } from './c6_post.mjs';
import { flood, lamp, lampCover } from './c6_lamp.mjs';
import { pallet, quay, screenCover } from './c6_quay.mjs';

export function ground(b) {
  const before = b.root.length;
  STANDS.forEach((at, i) => { place(b, `stand${i}`, at, STAND_YAW[i], (l) => quay(l, i, PORT_SIDE[i])); place(b, `pal${i}`, at, STAND_YAW[i], (l) => pallet(l, i)); });
  // what a quay still misses: one bone shrinks towards y = 60 over the screen, the lamp's lenses and the post's column
  STANDS.forEach((at, i) => b.group(`miss${i}`, [at[0], 60, at[1]], () => { const l = LAMPS.find((q) => q.quay === i); place(b, `ms_a${i}`, at, STAND_YAW[i], (m) => screenCover(m, i)); place(b, `ms_b${i}`, l.at, l.yaw, (m) => lampCover(m, i)); place(b, `ms_c${i}`, POST, 0, (m) => postCover(m, [1, 0, 3, 2][i], i)); }));
  for (const s of [-1, 1]) place(b, `lm_${s > 0 ? 'r' : 'l'}`, [s * 144, 182], 0, (l) => flood(l, s));
  floor(b); place(b, 'post', POST, 0, (l) => post(l, DOCK_Y)); for (const { n, at, yaw } of BARRIERS) place(b, n, at, yaw, (l) => barrier(l, n));
  for (const [k, fn] of [['winch', winch], ['fuel', depot], ['power', power], ['reserve', reserve]]) place(b, `in_${k}`, SITES[k].at, SITES[k].yaw, fn); b.group('farm', [0, 0, 0], () => farm(b)); b.group('pipes_winch', [0, 0, 0], () => ropeRun(b)); b.group('pipes_fuel', [0, 0, 0], () => fuelLines(b)); b.group('pipes_reserve', [0, 0, 0], () => reserveLine(b)); b.group('pipes_power', [0, 0, 0], () => line(b, PYLON));
  for (const n of Object.keys(SITES)) place(b, `plot_${n}`, SITES[n].at, SITES[n].yaw, (l) => plot(l, n));
  for (const { n, at, yaw, ...o } of LAMPS) place(b, `lp_${n}`, at, yaw, (l) => lamp(l, `lp_${n}`, o));
  cull(b, b.root.slice(before));
}
