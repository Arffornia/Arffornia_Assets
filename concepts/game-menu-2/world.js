// A small Minecraft world for menu pictures: real block states on whole coordinates, and the rules that say what may stand where.
// No three.js here: check.mjs runs it in Node, bake.js draws the same data.
export const hash = (i, j = 0, k = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7 + 17.3) * 43758.5453; return v - Math.floor(v); };
const DIR = { north: [0, 0, -1], south: [0, 0, 1], west: [-1, 0, 0], east: [1, 0, 0], up: [0, 1, 0], down: [0, -1, 0] };
const PARTIAL = /fence|wall$|pane|bars|lantern|chain|torch|ladder|door|carpet|lever|poppy|dandelion|bluet|tulip|short_grass|fern|wheat|carrots|campfire|poster|banner|slab|stairs|lectern|anvil|grindstone|bell|candle|water|rail|button|pressure|flower_pot|chest|dirt_path|farmland|stonecutter|composter|cauldron|brewing|rod/;
const NEEDS_FLOOR = /torch$|carpet|poppy|dandelion|bluet|tulip|short_grass|fern|wheat|carrots|banner$|lectern|pressure|flower_pot|candle|rail$/, PLANT = /^(poppy|dandelion|azure_bluet|orange_tulip|short_grass|fern)$/;
const SIZE = { furnace: [3, 3, 3], wheel: [4, 3, 3], assembler: [5, 4, 2], bell: [3, 3, 3], kettle: [3, 3, 3], turret: [5, 3, 3], crane: [4, 3, 3], globe: [4, 3, 2], smelter_beehive_s2: [3, 3, 3], conv_x: [1, 1, 1], conv_z: [1, 1, 1], conv_corner: [1, 1, 1], arm_in: [1, 1, 1], arm_out: [1, 1, 1] };
const key = (x, y, z) => `${x},${y},${z}`;
export const parse = (s) => { const m = /^([a-z0-9_]+)(?:\[(.*)\])?$/.exec(s); return { name: m[1], props: Object.fromEntries((m[2] || '').split(',').filter(Boolean).map((p) => p.split('='))) }; };

export class World {
  constructor(ground = 0) { this.b = new Map(); this.machines = []; this.players = []; this.items = []; this.ground = ground; this.errors = []; this.near = false; }
  // what f places belongs to the front layer, drawn apart so that it can slide faster than the rest
  front(f) { this.near = true; f(this); this.near = false; return this; }
  set(state, x, y, z, o = {}) { if (![x, y, z].every(Number.isInteger)) this.errors.push(`${state} hors de la grille en ${key(x, y, z)}`); const k = key(x, y, z), old = this.b.get(k); if (old && !o.over) this.errors.push(`${state} dans ${old.state || old.machine} en ${k}`); this.b.set(k, { state, ...parse(state), x, y, z, near: this.near }); return this; }
  del(x, y, z) { this.b.delete(key(x, y, z)); return this; }
  get(x, y, z) { return this.b.get(key(x, y, z)); }
  fill(state, x0, y0, z0, x1, y1, z1, o) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) { const s = typeof state === 'function' ? state(x, y, z) : state; if (s) this.set(s, x, y, z, o); } return this; }
  // the lowest corner of its footprint, a quarter turn, whole blocks
  machine(id, x, y, z, yaw = 0, o = {}) { let [w, h, d] = SIZE[id]; if (yaw % 180) [w, d] = [d, w]; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) { const c = key(x + i, y + j, z + k), old = this.b.get(c); if (old) this.errors.push(`${id} dans ${old.state || old.machine} en ${c}`); this.b.set(c, { machine: id, name: id, x: x + i, y: y + j, z: z + k }); } this.machines.push({ id, at: [x + w / 2, y, z + d / 2], cells: [x, y, z, w, h, d], yaw, ...o }); return this; }
  player(skin, x, y, z, o = {}) { this.players.push({ skin, at: [x, y, z], near: this.near, ...o }); return this; }
  item(id, x, z, y = 0) { this.items.push({ id, at: [x, y, z] }); return this; }
  topOf(c) { if (!c) return 0; if (c.machine) return /^conv/.test(c.machine) ? 0.31 : 1; if (/slab/.test(c.name)) return c.props.type === 'bottom' || !c.props.type ? 0.5 : 1; if (/stairs/.test(c.name)) return 1; if (/dirt_path|farmland/.test(c.name)) return 0.9375; if (/chest/.test(c.name)) return 0.875; return PARTIAL.test(c.name) ? 0 : 1; }
  solid(c) { return !!c && (c.machine ? !/^conv/.test(c.machine) : !PARTIAL.test(c.name) || (/slab/.test(c.name) && c.props.type === 'top') || (/stairs/.test(c.name) && c.props.half === 'top')); }
  // every broken rule, in plain words
  check() {
    const out = [...this.errors], at = (c, d) => this.get(c.x + d[0], c.y + d[1], c.z + d[2]), say = (c, t) => out.push(`${c.state || c.machine} en ${key(c.x, c.y, c.z)} : ${t}`), holdsUp = (c) => this.solid(c) || (!!c && /fence$|wall$|dirt_path|farmland/.test(c.name));
    for (const c of this.b.values()) {
      if (c.machine) continue; const n = c.name, p = c.props, below = at(c, DIR.down), above = at(c, DIR.up);
      if (n === 'lantern') { if (p.hanging === 'true' ? !(this.solid(above) || /chain|fence|slab|bars/.test(above?.name)) : !holdsUp(below)) say(c, 'lanterne sans appui'); }
      else if (n === 'chain') { if (!(above && (this.solid(above) || /chain|fence|slab/.test(above.name)))) say(c, 'chaîne accrochée à rien'); }
      else if (/wall_torch|ladder|lever|^poster$/.test(n)) { const f = DIR[p.facing || 'north'], w = p.face === 'floor' ? below : at(c, f.map((v) => -v)); if (!this.solid(w)) say(c, 'accroché à rien'); }
      else if (/_door$/.test(n)) { const o = p.half === 'upper' ? below : above; if (!o || o.name !== n || o.props.half === p.half) say(c, 'porte coupée'); if (p.half === 'lower' && !this.solid(below)) say(c, 'porte sans sol'); }
      else if (NEEDS_FLOOR.test(n) && !holdsUp(below)) say(c, 'posé sur le vide');
      if (PLANT.test(n) && !/grass_block|dirt|podzol|moss|farmland/.test(below?.name || '')) say(c, 'plante sans terre'); if (/wheat|carrots/.test(n) && below?.name !== 'farmland') say(c, 'culture sans terre labourée');
      if (/^(sand|gravel|red_sand)$|concrete_powder|anvil/.test(n) && !below && c.y > this.ground) say(c, 'tomberait');
      if (n === 'water') for (const d of ['north', 'south', 'east', 'west', 'down']) if (!at(c, DIR[d])) { say(c, 'eau qui coulerait'); break; }
      if (n === 'dirt_path' && this.solid(above) && !above.machine) say(c, 'chemin sous un bloc plein');
    }
    // nothing floats: every block is joined to the ground by touching blocks
    const seen = new Set(), q = []; for (const [k, c] of this.b) if (c.y === this.ground) { seen.add(k); q.push(c); } while (q.length) { const c = q.pop(); for (const d of Object.values(DIR)) { const n = at(c, d); if (n) { const k = key(n.x, n.y, n.z); if (!seen.has(k)) { seen.add(k); q.push(n); } } } } for (const [k, c] of this.b) if (!seen.has(k)) say(c, 'flotte, relié à rien');
    // leaves live at most 6 blocks away from a log
    for (const c of this.b.values()) if (/leaves/.test(c.name)) { let ok = false, ring = [c], got = new Set([key(c.x, c.y, c.z)]); for (let i = 0; i < 6 && !ok; i++) { const next = []; for (const r of ring) for (const d of Object.values(DIR)) { const n = at(r, d); if (!n) continue; if (/_log$|_wood$/.test(n.name)) ok = true; const k = key(n.x, n.y, n.z); if (/leaves/.test(n.name) && !got.has(k)) { got.add(k); next.push(n); } } ring = next; } if (!ok) say(c, 'feuille sans tronc'); }
    for (const m of this.machines) { const [x, y, z, w, , d] = m.cells; for (let i = 0; i < w; i++) for (let k = 0; k < d; k++) if (!this.solid(this.get(x + i, y - 1, z + k))) out.push(`${m.id} : rien de plein sous la case ${key(x + i, y, z + k)}`); if (m.yaw % 90) out.push(`${m.id} : tournée de travers`); }
    for (const p of this.players) { const [x, y, z] = p.at, cx = Math.floor(x), cz = Math.floor(z), f = Math.floor(y - 1e-6), top = f + this.topOf(this.get(cx, f, cz)); if (Math.abs(top - y) > 0.01) out.push(`joueur ${p.skin} en ${p.at} : pieds à ${y}, sol à ${top}`); for (const h of [y + 0.1, y + 1.5]) { const c = this.get(cx, Math.floor(h), cz); if (this.solid(c)) out.push(`joueur ${p.skin} en ${p.at} : dans ${c.name}`); } for (const dx of [-0.3, 0.3]) for (const dz of [-0.3, 0.3]) for (const h of [y + 0.6, y + 1.5]) { const c = this.get(Math.floor(x + dx), Math.floor(h), Math.floor(z + dz)); if (this.solid(c)) out.push(`joueur ${p.skin} en ${p.at} : épaule dans ${c.name || c.machine}`); } }
    for (const i of this.items) { const [x, y, z] = i.at, c = this.get(Math.floor(x), Math.floor(y), Math.floor(z)); if (!c?.machine || !/^conv/.test(c.machine)) out.push(`${i.id} en ${i.at} : hors du tapis`); }
    return [...new Set(out)];
  }
}
