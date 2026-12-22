import { Art } from './kit.mjs';
import { G, KIND, PICTO, INK, badge, lever } from './glyphs.mjs';

const isPipe = (kind) => /^(item|fluid)_/.test(kind);
const edges = (k) => ({ top: k === 'single' || k === 'horizontal', side: k === 'single' || k === 'vertical', dot: k === 'inner' });
// strap: the border drawn only on the outline of a connected wall
function outline(a, k, r, depth = 0, [hi, mid, lo, out] = [4, 3, 1, 1]) {
  const e = edges(k);
  if (e.side) a.rect(0, 0, 1, 16, `${r}:${mid}`, depth).rect(1, 0, 1, 16, `${r}:${hi - 1}`, depth).rect(14, 0, 1, 16, `${r}:${mid}`, depth).rect(15, 0, 1, 16, `${r}:${out}`, depth);
  if (e.top) { a.rect(0, 0, 16, 1, `${r}:${hi}`, depth).rect(0, 1, 16, 1, `${r}:${mid - 1}`, depth).rect(0, 14, 16, 1, `${r}:${mid}`, depth).rect(0, 15, 16, 1, `${r}:${out}`, depth); }
  if (e.side && e.top) a.rect(0, 0, 1, 15, `${r}:${hi}`).rect(1, 1, 1, 14, `${r}:${mid - 1}`).rect(14, 1, 1, 14, `${r}:${mid}`).rect(15, 1, 1, 15, `${r}:${out}`);
  if (e.dot) for (const [x, y] of [[0, 0], [14, 0], [0, 14], [14, 14]]) a.bevel(x, y, 2, 2, r, depth, [mid, mid, out]);
  return a;
}
const rivets = (a) => { for (const [x, y] of [[1, 1], [14, 1], [1, 14], [14, 14]]) a.px(x, y, 'iron:0'); return a; };

// corner angle iron: an L of two pixels, not a block
const angle = (a, r, n = 4, d = 0) => {
  for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (Math.min(i, j) > 1) continue; const x = sx ? 15 - i : i, y = sy ? 15 - j : j;
    a.px(x, y, `${r}:${y === 0 || x === 0 ? 4 : x === 15 || y === 15 ? 1 : 3}`, d); if (i === 1 && j === 1) a.px(x, y, `${r}:0`);
  } return a;
};

// ---------------------------------------------------------------- A. masonry: dressed stone, everything is set into it
const slab = (a, x, y, w, h, r) => {
  a.bevel(x, y, w, h, r, null, [4, 3, 1]); a.px(x + w - 1, y, `${r}:3`).px(x, y + h - 1, `${r}:2`).px(x + 1, y + h - 1, `${r}:2`).px(x + 1, y + 1, `${r}:4`).px(x + w - 2, y + h - 2, `${r}:2`).px(x + w - 3, y + h - 2, `${r}:2`).px(x + w - 2, y + h - 3, `${r}:2`);
};
const ashlar = (r) => { const a = new Art(`${r}:0`); slab(a, 0, 0, 16, 8, r); slab(a, -8, 8, 16, 8, r); slab(a, 8, 8, 16, 8, r); return a; };
const stoneCasing = (r) => (k) => { const a = ashlar(r); if (k === 'single') angle(a, 'iron', 4); return a; };
const pierre = {
  body: 'stone', casing: stoneCasing,
  port(kind) { const a = new Art('stone:3'); a.ring(0, 0, 16, 16, 3, 'stone', 0, [4, 3, 1]); a.rect(2, 2, 12, 12, 'stone:1', 1); angle(a, 'iron', 3); G[kind](a, 0); return a; },
  fire() { const a = new Art('brick:0'); for (let y = 0; y < 16; y += 4) for (let x = (y >> 2) % 2 ? -4 : 0; x < 16; x += 8) { a.rect(x, y, 7, 3, 'brick:3').rect(x, y, 7, 1, 'brick:4').rect(x, y + 2, 7, 1, 'brick:2'); } angle(a, 'iron', 4); G.grate(a, 0); return a; },
  control(m, r) { // an iron stove door: badge above, pull bar below
    const a = new Art(`${r}:3`); a.ring(0, 0, 16, 16, 2, r, 0, [4, 3, 1]); a.rect(2, 1, 12, 13, 'iron:1', 1).ring(2, 1, 12, 14, 1, 'iron', 0, [4, 3, 1]); badge(a, 4, 2, m, 0); lever(a, 3, 11, 10, 0); return a;
  },
};
// ---------------------------------------------------------------- B. armour: iron frame, one enamel plate per block, colour first
const plateCasing = (r) => (k) => {
  const a = new Art(`${r}:2`), e = edges(k);
  a.rect(0, 0, 16, 1, `${r}:3`).rect(0, 15, 16, 1, `${r}:1`).rect(0, 0, 1, 16, `${r}:3`).rect(15, 0, 1, 16, `${r}:1`);
  for (const y of [6, 9]) a.rect(0, y, 16, 1, `${r}:3`).rect(0, y + 1, 16, 1, `${r}:1`);
  if (e.side && e.top) for (const [x, y] of [[3, 3], [12, 3], [3, 12], [12, 12]]) a.px(x, y, `${r}:4`).px(x, y + 1, `${r}:0`);
  outline(a, k, 'iron'); if (e.side && e.top) rivets(a); return a;
};
const plate = (r, d = 1) => { const a = new Art(`${r}:2`, d); a.rect(2, 2, 12, 1, `${r}:4`).rect(2, 2, 1, 12, `${r}:3`).rect(2, 13, 12, 1, `${r}:1`).rect(13, 3, 1, 11, `${r}:1`); a.ring(0, 0, 16, 16, 2, 'iron', 0, [4, 3, 1]); return rivets(a); };
const blindage = {
  body: 'steel', casing: plateCasing,
  port(kind) { const a = plate(KIND[kind]); if (kind === 'fluid_in') G.fluid_plate(a); else G[kind](a, 1, false); if (isPipe(kind)) G.way(a, kind); return a; },
  fire() { const a = plate('brick'); G.grate(a, 0); return a; },
  control(m) { const a = plate('white'); a.ring(2, 2, 12, 12, 1, 'graph', 1, [1, 1, 1]).rect(3, 3, 10, 8, 'white:4').rect(3, 10, 10, 1, 'white:2').map(5, 4, PICTO[m], INK); a.rect(2, 11, 12, 3, 'graph:0', 2).bevel(3, 11, 10, 3, 'orange', 0, [4, 2, 1]).rect(3, 11, 1, 3, 'steel:3').rect(12, 11, 1, 3, 'steel:1'); return a; },
};
// ---------------------------------------------------------------- C. exoskeleton: proud riveted girders, the works sit deep inside
const cageCasing = (r) => (k) => {
  const a = new Art(`${r}:2`, 2), e = edges(k);
  for (const x of [0, 8]) a.rect(x, 0, 1, 16, `${r}:1`).rect(x + 1, 0, 1, 16, `${r}:3`);
  outline(a, k, 'iron', 0, [4, 3, 1, 1]);
  if (e.side && e.top) { for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (let i = 2; i < 6; i++) for (let j = 2; j < 6 - i + 1; j++) { const x = sx ? 15 - i : i, y = sy ? 15 - j : j; a.px(x, y, `iron:${i + j === 6 ? 1 : 2}`, 1); } for (const [x, y] of [[3, 3], [12, 3], [3, 12], [12, 12]]) a.px(x, y, 'iron:4'); }
  return a;
};
const cage = (r) => { const a = new Art(`${r}:1`, 2); a.ring(0, 0, 16, 16, 2, 'iron', 0, [4, 3, 1]); for (const [x, y] of [[2, 2], [13, 2], [2, 13], [13, 13]]) a.px(x, y, 'iron:3', 0); for (const [x, y] of [[1, 1], [14, 1], [1, 14], [14, 14]]) a.px(x, y, 'iron:0'); return a; };
const exo = {
  body: 'bronze', casing: cageCasing,
  port(kind, arrows = true) { const a = cage('bronze'); (G[kind.replace('_in', '_funnel')] || G[kind])(a, 1); if (arrows && isPipe(kind)) G.way(a, kind); return a; },
  fire() { const a = cage('brick'); G.grate(a, 1); return a; },
  control(m) { // tall lever beside the badge, like a crane driver's post
    const a = cage('iron'); a.rect(2, 2, 12, 12, 'soot:1', 1); badge(a, 3, 4, m, 0);
    a.rect(12, 6, 1, 6, 'steel:3', 0).rect(12, 11, 2, 1, 'steel:2', 0).rect(12, 12, 2, 1, 'steel:1', 0).rect(12, 3, 2, 1, 'orange:4', 0).rect(12, 4, 2, 1, 'orange:3', 0).rect(12, 5, 2, 1, 'orange:1', 0); return a;
  },
};
// ---------------------------------------------------------------- D. white ceramic on graphite, the Elevator's lineage
const ceramicCasing = (r) => (k) => {
  const a = new Art(`${r}:3`), e = edges(k);
  a.rect(0, 0, 16, 1, `${r}:4`).rect(0, 15, 16, 1, `${r}:1`).rect(15, 0, 1, 16, `${r}:2`);
  a.rect(9, 10, 4, 1, `${r}:1`).rect(9, 12, 4, 1, `${r}:1`);
  if (e.side) a.rect(0, 0, 1, 16, 'graph:3').rect(1, 0, 1, 16, 'graph:2').rect(14, 0, 1, 16, 'graph:2').rect(15, 0, 1, 16, 'graph:1');
  if (e.top) a.rect(0, 0, 16, 1, 'graph:4').rect(0, 1, 16, 1, 'graph:2').rect(0, 13, 16, 1, 'orange:2').rect(0, 14, 16, 1, 'graph:2').rect(0, 15, 16, 1, 'graph:1');
  if (e.dot) for (const [x, y] of [[0, 0], [14, 0], [0, 14], [14, 14]]) a.rect(x, y, 2, 2, 'graph:2');
  if (e.side && e.top) chamfer(a); return a;
};
const chamfer = (a, d = 0) => { for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (let i = 0; i < 5; i++) for (let j = 0; j < 5 - i; j++) { const x = sx ? 15 - i : i, y = sy ? 15 - j : j; a.px(x, y, `graph:${y === 0 ? 4 : x === 0 ? 3 : x === 15 || y === 15 ? 1 : 2}`, d); } return a; };
const shell = (d = 1) => { const a = new Art('white:3', d); a.rect(2, 2, 12, 1, 'white:4').rect(2, 13, 12, 1, 'white:1').rect(13, 3, 1, 10, 'white:2').ring(0, 0, 16, 16, 2, 'graph', 0, [4, 2, 1]); return chamfer(a); };
const ceramique = {
  body: 'white', casing: ceramicCasing,
  port(kind) { const a = shell(); G[kind](a, 0); return a; },
  fire() { const a = shell(); G.grate(a, 0, 'graph'); return a; },
  control(m) { // the console of the Elevator laid flat: graphite desk, white badge, one orange push button
    const a = shell(); a.rect(2, 2, 12, 9, 'graph:1', 0).rect(3, 2, 10, 1, 'graph:3').rect(2, 10, 12, 1, 'orange:2').px(2, 2, 'graph:2').px(13, 2, 'graph:2'); badge(a, 4, 2, m, 0); a.rect(4, 11, 8, 3, 'graph:0', 2).bevel(5, 11, 6, 3, 'orange', 0, [4, 2, 1]); return a;
  },
};

// the same ports without the arrows, for the owner to compare
const exo_plain = { ...exo, port: (kind) => exo.port(kind, false) };

export const FAMILIES = { pierre, blindage, exo, exo_plain, ceramique };

export function buildFamily(id, pack) {
  const F = FAMILIES[id], out = {}, tank = id.startsWith('exo') ? 'brass' : 'copper';
  out.casing = pack.connected('casing', F.casing(F.body));
  out.tank_casing = pack.connected('tank_casing', F.casing(tank)); out.kiln_casing = pack.connected('kiln_casing', F.casing('deep'));
  for (const g of ['item_in', 'item_out', 'fluid_in', 'fluid_out', 'energy_in']) out[g] = pack.block(g, { all: F.port(g).shadow() });
  const axis = F.casing(F.body)('single'); G.kinetic_side(axis);
  out.kinetic_in = pack.block('kinetic_in', { end: F.port('kinetic_in').shadow(), side: axis });
  const lid = F.casing('iron')('single'); for (const y of [4, 7, 10]) lid.rect(4, y, 8, 2, 'soot:0', 3);
  out.firebox = pack.block('firebox', { side: F.fire().shadow(), end: lid });
  for (const [c, body] of [['smelter', F.body], ['assembler', F.body], ['tank', tank], ['kiln', 'deep']]) out[`${c}_controller`] = pack.block(`${c}_controller`, { north: F.control(c, body).shadow(), all: F.casing(body)('single') });
  return out;
}
