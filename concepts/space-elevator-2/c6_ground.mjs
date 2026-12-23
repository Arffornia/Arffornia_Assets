#!/usr/bin/env node
// Assembles the ground modules round the tower and writes models/c6_ground.bbmodel. `ground(b)` is what the full rocket imports.  node c6_ground.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Model } from '../../tools/da/kit.mjs';
import { pack } from './c5_kit.mjs';
import { cull, place } from './c6_ground_kit.mjs';
import { BARRIERS, DOCK_Y, LAMPS, PORT_SIDE, POST, SITES, STANDS, STAND_YAW } from './c6_ground_spec.mjs';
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
  STANDS.forEach((at, i) => { place(b, `stand${i}`, at, STAND_YAW[i], (l) => quay(l, i, PORT_SIDE[i])); place(b, `pal${i}`, at, STAND_YAW[i], (l) => pallet(l, i)); });
  // what a quay still misses: one bone shrinks towards y = 60 over the screen, the lamp's lenses and the post's column
  STANDS.forEach((at, i) => b.group(`miss${i}`, [at[0], 60, at[1]], () => { const l = LAMPS.find((q) => q.quay === i); place(b, `ms_a${i}`, at, STAND_YAW[i], (m) => screenCover(m, i)); place(b, `ms_b${i}`, l.at, l.yaw, (m) => lampCover(m, i)); place(b, `ms_c${i}`, POST, 0, (m) => postCover(m, [1, 0, 3, 2][i], i)); }));
  for (const s of [-1, 1]) place(b, `lm_${s > 0 ? 'r' : 'l'}`, [s * 144, 182], 0, (l) => flood(l, s));
  floor(b); place(b, 'post', POST, 0, (l) => post(l, DOCK_Y)); for (const { n, at, yaw } of BARRIERS) place(b, n, at, yaw, (l) => barrier(l, n));
  for (const [k, fn] of [['winch', winch], ['fuel', depot], ['power', power], ['reserve', reserve]]) place(b, `in_${k}`, SITES[k].at, SITES[k].yaw, fn); b.group('farm', [0, 0, 0], () => farm(b)); b.group('pipes_winch', [0, 0, 0], () => ropeRun(b)); b.group('pipes_fuel', [0, 0, 0], () => fuelLines(b)); b.group('pipes_reserve', [0, 0, 0], () => reserveLine(b)); b.group('pipes_power', [0, 0, 0], () => line(b, [-96, 113, -298], [-54, 302, -142]));
  for (const n of ['winch', 'fuel', 'power']) place(b, `plot_${n}`, SITES[n].at, SITES[n].yaw, (l) => plot(l, n));
  for (const { n, at, yaw, ...o } of LAMPS) place(b, `lp_${n}`, at, yaw, (l) => lamp(l, `lp_${n}`, o));
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const HERE = path.dirname(new URL(import.meta.url).pathname), b = new Model('c6_ground', { kind: 'machine', status: 'concept', texelsPerBlock: 16, tier: 1, joints: {} }); ground(b); const gone = cull(b);
  // faces no place of c6_seen.mjs ever sees are dropped; --full keeps them for the next measure
  const print = crypto.createHash('sha1').update(b.elements.map((e) => [e.name, e.from, e.to, e.rotation].join()).join()).digest('hex'), file = path.join(HERE, 'c6_seen.json'), ORDER = ['north', 'south', 'east', 'west', 'up', 'down']; b.meta.print = print;
  if (!process.argv.includes('--full') && fs.existsSync(file)) { const s = JSON.parse(fs.readFileSync(file, 'utf8')); if (s.print !== print) console.log('! c6_seen.json is for another shape, run c6_seen.mjs'); else { const bits = Buffer.from(s.seen, 'base64'), dead = new Set(), on = (i, k) => (bits[(i * 6 + k) >> 3] >> ((i * 6 + k) & 7)) & 1;
    // the slabs of a round body share their ends: each shows only a corner, too small to count alone. Paving keeps its thin sides
    const ends = new Map(); b.elements.forEach((e, i) => { const [n, q] = e.name.split('#'); if (q) ORDER.forEach((f, k) => { if (on(i, k)) ends.set(`${n}|${f}`, 1); }); }); const axis = new Map(); for (const e of b.elements) if (e.name.endsWith('#2') && e.rotation) axis.set(e.name.split('#')[0], [['east', 'west'], ['up', 'down'], ['north', 'south']][e.rotation.findIndex((v) => v)]);
    b.elements.forEach((e, i) => { const n = e.name.split('#')[0]; ORDER.forEach((f, k) => { if (!on(i, k) && !/^(gr_|kb_)/.test(e.name) && !(axis.get(n)?.includes(f) && ends.has(`${n}|${f}`))) e._hide.add(f); }); if (e._hide.size === 6) dead.add(e.uuid); }); b.elements = b.elements.filter((e) => !dead.has(e.uuid)); const clean = (l) => l.filter((g) => typeof g !== 'string' || !dead.has(g)).map((g) => { if (typeof g !== 'string') g.children = clean(g.children); return g; }); b.root = clean(b.root); } }
  const r = pack(b);
  const by = new Map(b.elements.map((e) => [e.uuid, e])), count = {}, tally = (g, k) => { for (const c of g.children) { if (typeof c !== 'string') { tally(c, k); continue; } const e = by.get(c), t = /^port_block/.test(e.name) ? 'ports' : k; count[t] = (count[t] || 0) + Object.values(e.faces).filter((f) => f.texture !== null).length; } };
  for (const g of b.root) tally(g, g.name.replace(/^(lp_).*/, 'lamps').replace(/\d+$/, '')); const all = Object.values(count).reduce((s, v) => s + v, 0), last = b.root.reduce((q, g) => { const deep = (h) => h.children.reduce((v, k) => v + (typeof k !== 'string' ? deep(k) : Object.values(by.get(k).faces).filter((f) => f.texture !== null).length), 0); return q + (/^plot_|^kerb_\d_[0-2]$/.test(g.name) ? 0 : deep(g)); }, 0);
  fs.writeFileSync(path.join(HERE, 'models/c6_ground.bbmodel'), JSON.stringify(r.bbmodel)); const names = new Set(), dup = []; const look = (g) => { for (const c of g.children) if (typeof c !== 'string') { if (names.has(c.name)) dup.push(c.name); names.add(c.name); look(c); } }; look({ children: b.root }); if (dup.length) throw new Error(`two bones called ${dup}`); console.log(`${b.elements.length} cubes, ${all} faces, about ${last} at the last level (${gone} hidden dropped), texture ${r.atlas.join(' x ')} (${r.used} %)`, JSON.stringify(count));
}
