#!/usr/bin/env node
// Assembles the ground modules round the tower and writes models/c6_ground.bbmodel. `ground(b)` is what the full rocket imports.  node c6_ground.mjs
import fs from 'node:fs';
import path from 'node:path';
import { Model } from '../../tools/da/kit.mjs';
import { pack } from './c5_kit.mjs';
import { cull, place } from './c6_ground_kit.mjs';
import { BARRIERS, DOCK_Y, LAMPS, PORT_SIDE, POST, SITES, STANDS, STAND_YAW } from './c6_ground_spec.mjs';
import { barrier, plot } from './c6_fence.mjs';
import { floor } from './c6_floor.mjs';
import { post } from './c6_post.mjs';
import { lamp } from './c6_lamp.mjs';
import { quay, pallet } from './c6_quay.mjs';

export function ground(b) {
  STANDS.forEach((at, i) => { place(b, `stand${i}`, at, STAND_YAW[i], (l) => quay(l, i, PORT_SIDE[i])); place(b, `pal${i}`, at, STAND_YAW[i], (l) => pallet(l, i)); });
  floor(b); place(b, 'post', POST, 0, (l) => post(l, DOCK_Y)); for (const { n, at, yaw } of BARRIERS) place(b, n, at, yaw, (l) => barrier(l, n));
  for (const n of ['winch', 'fuel', 'power']) place(b, `plot_${n}`, SITES[n].at, SITES[n].yaw, (l) => plot(l, n));
  for (const { n, at, yaw, ...o } of LAMPS) place(b, `lp_${n}`, at, yaw, (l) => lamp(l, `lp_${n}`, o));
}
if (import.meta.url === `file://${process.argv[1]}`) {
  const HERE = path.dirname(new URL(import.meta.url).pathname), b = new Model('c6_ground', { kind: 'machine', status: 'concept', texelsPerBlock: 16, tier: 1, joints: {} }); ground(b); const gone = cull(b), r = pack(b);
  const by = new Map(b.elements.map((e) => [e.uuid, e])), count = {}, tally = (g, k) => { for (const c of g.children) { if (typeof c !== 'string') { tally(c, k); continue; } const e = by.get(c), t = /^port_block/.test(e.name) ? 'ports' : k; count[t] = (count[t] || 0) + Object.values(e.faces).filter((f) => f.texture !== null).length; } };
  for (const g of b.root) tally(g, g.name.replace(/^(lp_).*/, 'lamps').replace(/\d+$/, '')); const all = Object.values(count).reduce((s, v) => s + v, 0);
  fs.writeFileSync(path.join(HERE, 'models/c6_ground.bbmodel'), JSON.stringify(r.bbmodel)); console.log(`${b.elements.length} cubes, ${all} faces (${gone} hidden dropped), texture ${r.atlas.join(' x ')} (${r.used} %)`, JSON.stringify(count));
}
