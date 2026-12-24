// Does the vehicle leave without cutting through anything? Every other cube against the column the vehicle sweeps.
//   node concepts/space-elevator-2/clearance.mjs
import fs from 'node:fs';
import path from 'node:path';
const DIR = path.join(path.dirname(new URL(import.meta.url).pathname), 'models');
// id: vehicle bones, bones that move out of the way or carry it, [x, z, half x, half z, from y]
const FLY = { c1_fork: [/^(dart|trace)$/, /^(ladder|tip|cross|sky|freight)/, [[0, 0, 20, 23, 432], [0, 0, 3, 31, 320]]], c2_wheel: [/^flyer$/, /^freight$/, [[230, 0, 16, 16, 560]]], c3_ribbon: [/^cabin$/, /^(petal|arm_root|pulse|freight|station)/, [[0, 0, 60, 60, 900]]], c4_ship: [/^(ship|booster)/, /^(swing|hold|freight)/, [[0, 0, 50, 50, 460], [0, 0, 118, 28, 460], [43, 0, 17, 80, 540], [-43, 0, 17, 80, 540]]] };
const OK = { c3_ribbon: /^(ribbon|line)/ };
const rad = (d) => (d * Math.PI) / 180;
const turn = (p, o, [rx, ry, rz]) => { let [x, y, z] = p.map((v, i) => v - o[i]); [y, z] = [y * Math.cos(rx) - z * Math.sin(rx), y * Math.sin(rx) + z * Math.cos(rx)]; [x, z] = [x * Math.cos(ry) + z * Math.sin(ry), -x * Math.sin(ry) + z * Math.cos(ry)]; [x, y] = [x * Math.cos(rz) - y * Math.sin(rz), x * Math.sin(rz) + y * Math.cos(rz)]; return [x + o[0], y + o[1], z + o[2]]; };
let bad = 0;
for (const [id, [own, free, cols]] of Object.entries(FLY)) {
  const m = JSON.parse(fs.readFileSync(path.join(DIR, `${id}.bbmodel`), 'utf8')), by = new Map(m.elements.map((e) => [e.uuid, e])), hits = new Set();
  const walk = (n, chain) => {
    if (typeof n !== 'string') { if (own.test(n.name) || free.test(n.name)) return; for (const c of n.children) walk(c, [n, ...chain]); return; }
    // points every 4 px through the cube, so a leaning bar is not judged by its bounding box
    const e = by.get(n); if (OK[id]?.test(e.name)) return; const s = [0, 1, 2].map((i) => Math.max(1, Math.ceil((e.to[i] - e.from[i]) / 4)));
    for (let i = 0; i <= s[0]; i++) for (let j = 0; j <= s[1]; j++) for (let k = 0; k <= s[2]; k++) { let p = [i / s[0], j / s[1], k / s[2]].map((u, q) => e.from[q] + (e.to[q] - e.from[q]) * u); if (e.rotation) p = turn(p, e.origin, e.rotation.map(rad)); for (const g of chain) if (g.rotation) p = turn(p, g.origin, g.rotation.map(rad)); if (cols.some(([x, z, hx, hz, y]) => p[1] > y && Math.abs(p[0] - x) < hx - 0.5 && Math.abs(p[2] - z) < hz - 0.5)) { hits.add(e.name); return; } }
  };
  for (const n of m.outliner) walk(n, []); console.log(`${id}: ${hits.size ? `in the way: ${[...hits].join(', ')}` : 'clear'}`); bad += hits.size;
}
process.exit(bad ? 1 : 0);
