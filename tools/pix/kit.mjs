// The shared parts every machine is made of (docs/KIT.md, owner's request K6 of 2026-12-23): a part is judged once and
// every machine uses it. Metal, enamel and brass are painted with the recipe of the hand-placed blocks
// (concepts/hand-blocks/v3/recipe.md), so a machine and the ports the player puts on it are one family.
//
// Every part is `part(b, name, options)`, options are plain JSON. It draws its cubes, adds its ports, joints and effects
// to `b.meta`, and writes itself down in `b.meta.kit`: the lint builds it again from there and compares.
// Units: px, 16 px = 1 block, origin at the footprint centre, y up. A part with a `face` is drawn facing south.
import { rgb } from '../../concepts/hand-blocks/kit.mjs';
import { bolt, Face, material } from '../../concepts/hand-blocks/v3/material.mjs';
import { blockPart, blockTexture, facePoint } from './blockpart.mjs';
import { hsh } from './pix.mjs';

export const PARTS = {};
const define = (part, make) => {
  PARTS[part] = make;
  return (b, name, o = {}) => {
    const outer = !b.kitDepth; b.kitDepth = (b.kitDepth || 0) + 1;
    try {
      if (outer) (b.meta.kit ||= []).push({ part, name, o: JSON.parse(JSON.stringify(o)) });
      return make(b, name, o);
    } finally { b.kitDepth--; }
  };
};
const declare = (b, key, more) => { b.meta[key] = { ...b.meta[key], ...more }; };
const allow = (b, ...more) => { b.meta.lint = { ...b.meta.lint, allow: [...(b.meta.lint?.allow || []), ...more] }; };
const push = (b, key, ...more) => { b.meta[key] = [...(b.meta[key] || []), ...more]; };

// ------------------------------------------------------------------ materials
// A metal of the hand-placed blocks: gm dark frame, st bare steel, bl blue enamel (in), or orange enamel (out),
// br brass, cu copper; `level` is its tone. deco(skin, face) adds marks: rivets, seams, slots.
export const metal = (ramp = 'gm', level = 3, deco) => ({ paint(c) {
  const s = material(new Face(c.w, c.h, `${ramp}:${level}`), ramp, level + (c.face === 'up' ? 0.5 : c.face === 'down' ? -1 : 0), c.seed % 16);
  deco?.(s, c.face, c);
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.put(x, y, rgb(s.at(x, y)));
} });
// strip of pale canvas with a steel hem: it has to read in the shade of the mouth
const canvas = (i) => ({ paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.put(x, y, rgb(c.h > 2 && y === c.h - 1 ? 'st:2' : `iv:${(i % 2 ? 4.5 : 6) - (x === c.w - 1 && c.w > 1 ? 1 : 0)}`)); } });
export const dark = { paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.put(x, y, rgb(`gm:${c.face === 'up' && (x >> 1) + (y >> 1) & 1 ? 0.5 : 0}`)); } };
// rivets along the long side of every face wide enough
export const rivets = (step = 4) => (s) => { const tall = s.h > s.w, L = tall ? s.h : s.w, T = tall ? s.w : s.h; if (T < 2 || L < 6) return; for (let a = 2; a < L - 1; a += step) tall ? bolt(s, T >> 1, a) : bolt(s, a, (T - 1) >> 1); };

// ------------------------------------------------------------------ frame: a part drawn facing south, turned to its face
const TURNS = { south: ([x, y, z]) => [x, y, z], east: ([x, y, z]) => [z, y, -x], north: ([x, y, z]) => [-x, y, -z], west: ([x, y, z]) => [-z, y, x] };
const AXES = 'xyz';
const FACES = { north: [0, 0, -1], south: [0, 0, 1], west: [-1, 0, 0], east: [1, 0, 0], down: [0, -1, 0], up: [0, 1, 0] };
const faceOf = (n) => Object.keys(FACES).find((f) => FACES[f].every((v, i) => v === n[i] + 0));
export function framed(b, face, at) {
  const T = TURNS[face], to = (p) => T(p).map((v, i) => v + at[i] + 0), dir = (v) => T(v).map((k) => k + 0), world = Object.fromEntries(Object.keys(FACES).map((f) => [f, faceOf(T(FACES[f]))])), local = Object.fromEntries(Object.entries(world).map(([a, q]) => [q, a]));
  return {
    to, dir, world,
    axis: (a) => AXES[dir([+(a === 'x'), +(a === 'y'), +(a === 'z')]).findIndex((v) => v !== 0)],
    box: (name, f, t, mat, o = {}) => b.box(name, to(f), to(t), { paint: (c) => mat.paint(Object.assign(Object.create(c), { face: local[c.face] })) }, {
      ...o, hide: (o.hide || []).map((q) => world[q]), ...(o.rotation ? { origin: to(o.origin), rotation: dir(o.rotation) } : {}) }),
    group: (name, pivot, fn) => b.group(name, to(pivot), fn),
  };
}

// ------------------------------------------------------------------ brick
// Owner, 2026-12-23 (K3, K4): the brick of the Assembler's chimney, one colour per brick on all its faces, no speckles.
// A brick is 5 x 2 texels with a joint of 1. Colours: [share, colour]; the joint is the last entry.
export const BRICKS = {
  orange: { joint: '#3a1a10', tones: [[30, '#b25c36'], [24, '#a04e2f'], [18, '#c26c42'], [12, '#8a4027'], [12, '#dc9468'], [7, '#4b302a']] },
  red: { joint: '#2c1310', tones: [[30, '#93392a'], [24, '#a5462f'], [18, '#7f3024'], [12, '#b85a3d'], [8, '#c97b57'], [8, '#432726']] },
  fire: { joint: '#4a3524', tones: [[32, '#c9a571'], [26, '#b99160'], [18, '#d8ba87'], [12, '#a67c50'], [6, '#e6d0a4'], [6, '#6e5038']] },
};
const LONG = 5, SHORT = 2, PITCH = 6, COURSE = 3;
// Corners of a wall seen from above, counter-clockwise from the south-west, with cut corners if asked.
const outline = ({ from: [x0, , z0], to: [x1, , z1], cut = 0 }) => (cut
  ? [[x0 + cut, z1], [x1 - cut, z1], [x1, z1 - cut], [x1, z0 + cut], [x1 - cut, z0], [x0 + cut, z0], [x0, z0 + cut], [x0, z1 - cut]]
  : [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]);
// One course of edge k: where each brick starts and which brick it is. The brick at a corner belongs to both edges.
function courseOf(k, n, len, row) {
  const a = `c${k}`, z = `c${(k + 1) % n}`;
  if ((row + k) % 2 === 0) { // long ends
    const mid = len - 2 * LONG - 2;
    if (mid < 2) return halves(len, a, z, 0);
    return [[0, a], ...split(LONG + 1, mid, k), [len - LONG, z]];
  }
  const mid = len - 2 * SHORT - 2;
  if (mid < 3) return n > 4 ? halves(len, a, z, 2) : [[0, a]]; // a pier: one brick right across, so both corners are the same brick
  return [[0, a], ...split(SHORT + 1, mid, k), [len - SHORT, z]];
}
const halves = (len, a, z, shift) => { const half = Math.max(1, Math.ceil((len - 1) / 2) - shift); return [[0, a], [half + 1, z]]; };
const split = (start, mid, k) => { const n = Math.max(1, Math.round((mid + 1) / PITCH)); return Array.from({ length: n }, (_, i) => [start + Math.round((i * (mid + 1)) / n), `${k}.${i}`]); };
const key = (s) => { let h = 11; for (const c of s) h = (h * 33 + c.charCodeAt(0)) | 0; return h & 0xffff; };

// The brick under point p of wall w, seen from `normal`: { id, colour } or { joint }. The lint uses it too.
export function brickAt(w, p, normal) {
  const V = outline(w), n = V.length, up = normal[1] > 0.5, down = normal[1] < -0.5, whole = (v) => Math.max(1, Math.round(v));
  const edges = V.map((v, k) => { const q = V[(k + 1) % n], len = Math.hypot(q[0] - v[0], q[1] - v[1]), d = [(q[0] - v[0]) / len, (q[1] - v[1]) / len]; return { k, len, d, u: (p[0] - v[0]) * d[0] + (p[2] - v[1]) * d[1], in: (p[0] - v[0]) * d[1] - (p[2] - v[1]) * d[0], out: [-d[1], d[0]] }; });
  const height = whole(w.to[1] - w.from[1]), row = up ? 0 : down ? Math.floor((height - 1) / COURSE) : Math.min(height - 1, Math.floor(w.to[1] - p[1])), course = up || down ? row : Math.floor(row / COURSE), joint = { joint: true, colour: BRICKS[w.palette || 'orange'].joint };
  const name = (id) => ({ id: `${course}:${id}`, colour: toneOf(w, course, id) });
  if (!up && !down && row % COURSE === COURSE - 1) return joint;
  let e;
  if (up || down) {
    e = edges.reduce((a, q) => (Math.abs(q.in) < Math.abs(a.in) ? q : a));
    const depth = Math.floor(Math.abs(e.in));
    if (depth === SHORT + 1) return joint;
    if (depth > SHORT + 1) { const r = Math.floor((p[2] + 400) / COURSE), x = Math.floor(p[0] + 400 + (r % 2 ? COURSE : 0)); return Math.floor(p[2] + 400) % COURSE === 2 || x % PITCH === LONG ? joint : name(`i${r}.${Math.floor(x / PITCH)}`); }
  } else e = edges.reduce((a, q) => (q.out[0] * -normal[0] + q.out[1] * -normal[2] > a.out[0] * -normal[0] + a.out[1] * -normal[2] ? a : q));
  const L = whole(e.len), u = Math.max(0, Math.min(L - 1, Math.floor((e.u / e.len) * L))), bricks = courseOf(e.k, n, L, course), i = bricks.findLastIndex(([s]) => s <= u);
  if (i < bricks.length - 1 && bricks[i + 1][0] === u + 1) return joint;
  let id = bricks[i][1];
  // a brick right across the next edge is one brick for both its corners
  if (id[0] === 'c') { const c = parseInt(id.slice(1), 10), span = (q) => { const g = edges[(q + n) % n]; return courseOf(g.k, n, whole(g.len), course).length === 1; }; id = span(c) ? `c${c}` : span(c - 1) ? `c${(c - 1 + n) % n}` : `c${c}`; }
  return name(id);
}
function toneOf(w, course, id) {
  const { tones } = BRICKS[w.palette || 'orange'], total = tones.reduce((s, [q]) => s + q, 0);
  let r = hsh(key(id), course, (w.seed || 0) + 3) * total;
  for (const [q, c] of tones) { if (r < q) return c; r -= q; }
  return tones[0][1];
}
// where a texel of a (turned) cube is in the model, and where its face looks
function texelWorld(c, x, y, el) {
  const p = facePoint[c.face]((x + 0.5) / c.w, (y + 0.5) / c.h, el.from, el.to), a = ((el.rotation?.[1] || 0) * Math.PI) / 180, [cs, sn] = [Math.cos(a), Math.sin(a)], turn = ([X, Y, Z]) => [X * cs + Z * sn, Y, Z * cs - X * sn];
  if (!a) return [p, FACES[c.face]];
  const q = turn(p.map((v, i) => v - el.origin[i]));
  return [q.map((v, i) => v + el.origin[i]), turn(FACES[c.face])];
}
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// a mass of brick. o: from, to, cut (size of the cut corners), palette, seed, hide (world faces)
export const brick = define('brick', (b, name, o) => {
  const { from: [x0, y0, z0], to: [x1, y1, z1], cut = 0 } = o, hide = o.hide || ['down'], wall = { ...o, name };
  push(b, 'masonry', wall);
  const put = (n, from, to, more = {}) => { const el = { from, to, ...more }; b.box(`${name}#${n}`, from, to, { paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.put(x, y, hexRgb(brickAt(wall, ...texelWorld(c, x, y, el)).colour)); } }, { ...more, hide: [...hide, ...(more.hide || [])] }); };
  if (!cut) return put(1, o.from, o.to);
  const s = cut / Math.SQRT2;
  put(1, [x0 + cut, y0, z0], [x1 - cut, y1, z1], { hide: ['east', 'west'] });
  put(2, [x0, y0, z0 + cut], [x1, y1 - 0.01, z1 - cut], { hide: ['north', 'south'] });
  [[x1 - cut, z1 - cut, 45], [x1 - cut, z0 + cut, 135], [x0 + cut, z0 + cut, 225], [x0 + cut, z1 - cut, 315]].forEach(([x, z, a], i) => put(3 + i, [x - s, y0, z - s], [x + s, y1 - 0.02, z + s], { origin: [x, y0, z], rotation: [0, a, 0], hide: ['north', 'east', 'west'] }));
});

// ------------------------------------------------------------------ ports: the very blocks the player places (K2)
export const PORTS = {
  item_in: { block: 'item_input_port', kind: 'item' }, item_out: { block: 'item_output_port', kind: 'item', pull: 1.05 },
  energy_in: { block: 'energy_input_port', kind: 'energy' }, fluid_in: { block: 'fluid_input_port', kind: 'fluid' }, fluid_out: { block: 'fluid_output_port', kind: 'fluid' },
  kinetic_in: { block: 'kinetic_input_port', kind: 'rotation' }, firebox: { block: 'firebox', kind: 'fuel' },
};
// centre of the cell a port stands in. cell: [the other horizontal axis, y] in blocks, [x, z] for the top
export function cellCentre(b, face, [i, j], pull = 0) {
  const [w, d] = b.meta.footprint, X = (k) => (k + 0.5 - w / 2) * 16, Z = (k) => (k + 0.5 - d / 2) * 16, y = j * 16 + 8;
  return { south: [X(i), y, d * 8 - 8 - pull], north: [X(i), y, 8 + pull - d * 8], east: [w * 8 - 8 - pull, y, Z(i)], west: [8 + pull - w * 8, y, Z(i)], up: [X(i), b.meta.height * 16 - 8 - pull, Z(j)] }[face];
}
function declarePort(b, name, o) {
  const p = PORTS[o.kind]; if (!p) throw new Error(`${name}: no port called ${o.kind}, use ${Object.keys(PORTS).join(', ')}`);
  push(b, 'ports', { id: name, kind: p.kind, face: o.face, cell: o.cell, block: p.block, kit: o.kind });
  return { ...p, at: cellCentre(b, o.face, o.cell, p.pull) };
}
// o: kind (a key of PORTS), face, cell. The kinetic port has its gear on the bone `<name>_gear`, which turns about the
// port's axis; the firebox burns while `<name>_fire` has its full size.
export const port = define('port', (b, name, o) => {
  const p = declarePort(b, name, o), stem = `port_${name}`;
  blockPart(b, stem, p.block, o.face, p.at, o.kind === 'firebox' ? { keep: (el, i) => i !== 5 } : {});
  if (o.kind === 'item_in' || o.kind === 'fluid_out') allow(b, { a: `${stem}#*`, check: 'floating', why: 'a cube of the hand-placed block, drawn as in the block' });
  if (o.kind === 'kinetic_in') {
    const f = framed(b, o.face, p.at), axis = f.axis('z');
    b.group(`${name}_gear`, p.at, () => blockPart(b, `${stem}_gear`, 'kinetic_input_port_gear', o.face, p.at));
    declare(b, 'joints', { [`${name}_gear`]: { type: 'revolute', axis } });
    push(b, 'sources', { bone: `${name}_gear`, why: 'turned by the shaft the player connects' });
  }
  if (o.kind === 'firebox') fire(b, name, o.face, p.at);
});
// The Firebox's own flame drawings, one bone each, that take turns; and the cold hearth behind them.
function fire(b, name, face, at) {
  const f = framed(b, face, at), t = blockTexture('firebox_a'), hide = ['north', 'up', 'down', 'east', 'west'];
  const drawing = (frame) => ({ paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const i = ((frame * 64 + 2 + Math.min(8, y)) * t.w + 2 + x) * 4, col = [t.data[i], t.data[i + 1], t.data[i + 2]]; c.put(x, y, col); if (col[0] > 90) c.glow(x, y, col); } } });
  f.box(`${name}_hearth`, [-6.4, -3.4, -0.8], [6.4, 5.6, -0.4], metal('gm', 1));
  [0, 1, 2].forEach((i) => { const z = -0.38 + i * 0.04; f.group(`${name}_fire${i}`, [0, -3, 0], () => f.box(`${name}_flame${i}`, [-6, -3.4, z], [6, 5.6, z + 0.02], drawing(i), { hide })); });
  declare(b, 'joints', Object.fromEntries([0, 1, 2].map((i) => [`${name}_fire${i}`, { type: 'free', light: true, drawing: true, why: 'one drawing of the flames' }])));
  allow(b, { a: `${name}_flame*`, check: 'thin', why: 'a drawing of fire' });
}

// ------------------------------------------------------------------ motion
export const HIDDEN = [0.02, 0.02, 0.02], SHOWN = [1, 1, 1];
const RATE = 20;
// keys of fn(t) every 1/20 s from t0 to t1, without the ones on a straight line
export function keysOf(fn, t0, t1) {
  const n = Math.max(1, Math.round((t1 - t0) * RATE)), all = Array.from({ length: n + 1 }, (_, i) => { const t = +(t0 + ((t1 - t0) * i) / n).toFixed(4); return [t, fn(t).map((v) => +v.toFixed(4) + 0)]; });
  return all.filter(([, v], i) => !i || i === n || v.some((q, k) => Math.abs(all[i - 1][1][k] + all[i + 1][1][k] - 2 * q) > 2e-4));
}
// distance after t seconds of a part let go: it speeds up, as every falling thing does. g is in px/s², lower than the
// real 157 so that the eye follows
export const fallen = (t, g = 90) => (t > 0 ? 0.5 * g * t * t : 0);
const clamp01 = (v) => Math.max(0, Math.min(1, v)), smooth = (v) => { const t = clamp01(v); return t * t * (3 - 2 * t); };
// turns taken by the three flame drawings for a loop of L seconds
export function fireTracks(name, L, lit = () => true) {
  const n = Math.max(3, Math.round(L * 4)), T = L / n, on = (i) => (i === n ? on(0) : (i * 2 + (i % 7 === 3 ? 1 : 0)) % 3);
  return Object.fromEntries([0, 1, 2].map((q) => { const keys = []; for (let i = 0; i < n; i++) { const v = on(i) === q && lit(i * T) ? SHOWN : HIDDEN; keys.push([+(i * T + (i ? 0.01 : 0)).toFixed(4), v], [+((i + 1) * T).toFixed(4), v]); } return [`${name}_fire${q}`, { scale: keys }]; }));
}

// ------------------------------------------------------------------ item exit (M4)
// The Item Output Port with a real mouth. The product is made inside, behind a curtain, at its full size; a pusher slides
// it out through the curtain; it tips over the edge, speeds up on the chute and waits on the stop at its foot.
// o: face, cell, closing 'curtain' | 'flap', item { size: [across, height, along], metal: [ramp, level], hot }.
const EDGE = [1, 0.648], SHELF = 6.6, STRIP = 3.1; // edge of the shelf, on the line of the chute: [y, z] from the block's centre
export const itemExit = define('itemExit', (b, name, o) => {
  const p = declarePort(b, name, { ...o, kind: 'item_out' }), stem = `port_${name}`, f = framed(b, o.face, p.at), [w, h, l] = itemOf(o).size;
  blockPart(b, stem, p.block, o.face, p.at, { keep: (el, i) => i !== 0 && i !== 9 });
  const inside = metal('gm', 1), shelf = metal('st', 3);
  f.box(`${name}_tunnel#1`, [-6, -6, -7], [6, EDGE[0] - 0.8, EDGE[1] - 0.8], inside);
  f.box(`${name}_tunnel#2`, [-4.6, EDGE[0] - 0.8, -SHELF], [4.6, EDGE[0], EDGE[1]], shelf);
  f.box(`${name}_tunnel#3`, [-6, 4.6, -7], [6, 6, -0.5], inside);
  for (const s of [-1, 1]) f.box(`${name}_tunnel#${s > 0 ? 5 : 4}`, [s * 4.6, EDGE[0] - 0.8, -7], [s * 6, 4.6, -0.5], inside);
  f.box(`${name}_tunnel#6`, [-6, -6, -7.6], [6, 6, -7], dark);
  f.group(`${name}_pusher`, [0, 2, -SHELF], () => { f.box(`${name}_pusher#1`, [-3.4, EDGE[0], -SHELF - 0.3], [3.4, 4.2, -SHELF + 1], metal('st', 4, rivets(3))); });
  const n = o.closing === 'flap' ? 1 : 4, W = 9, hinge = [4.4, 0.3], bone = `${name}_${o.closing === 'flap' ? 'flap' : 'curtain'}`;
  f.group(bone, [0, ...hinge], () => { for (let i = 0; i < n; i++) {
    const x0 = -W / 2 + (i * W) / n, x1 = x0 + W / n;
    f.box(`${bone}#${i + 1}`, [x0 + 0.15, hinge[0] - STRIP, hinge[1] - 0.4], [x1 - 0.15, hinge[0], hinge[1] + 0.4], n === 1 ? metal('st', 4, rivets(3)) : canvas(i));
  } });
  f.box(`${name}_rod`, [-4.9, hinge[0] - 0.35, hinge[1] - 0.35], [4.9, hinge[0] + 0.5, hinge[1] + 0.35], metal('st', 4));
  // the stop at the foot of the chute: 45 degrees like the chute
  const S = Math.SQRT1_2, foot = [0, EDGE[0] - 9.15 * S, EDGE[1] + 9.15 * S], turned = { origin: foot, rotation: [45, 0, 0] };
  f.box(`${name}_stop`, [-3.6, foot[1] - 0.6, foot[2] - 0.55], [3.6, foot[1] + 1.1, foot[2] + 0.55], metal('st', 4), turned);
  const start = [0, EDGE[0], -SHELF + 1 + l / 2];
  f.group(`${name}_item`, start, () => {
    const [ramp, level] = itemOf(o).metal, skin = metal(ramp, level);
    f.box(`${name}_item#1`, [-w / 2, EDGE[0], start[2] - l / 2], [w / 2, EDGE[0] + h * 0.6, start[2] + l / 2], skin);
    f.box(`${name}_item#2`, [-w / 2 + 0.6, EDGE[0] + h * 0.6, start[2] - l / 2 + 0.6], [w / 2 - 0.6, EDGE[0] + h, start[2] + l / 2 - 0.6], skin, { hide: ['down'] });
  });
  declare(b, 'joints', { [`${name}_item`]: { type: 'free', item: true, respawn: true, why: 'the finished item: made inside, pushed out, then taken away' }, [`${name}_pusher`]: { type: 'prismatic', axis: f.axis('z') }, [bone]: { type: 'revolute', axis: f.axis('x') } });
  allow(b, { a: `${name}_item*`, check: 'cantilever', why: 'a loose item that tips over the edge' }, { a: `${name}_item*`, check: 'thin', why: 'the item, not a driving part' }, { a: `${bone}*`, check: 'thin', why: 'a curtain, nothing is driven by it' }, { a: `${name}_pusher*`, check: 'thin', why: 'a plate as high as the item, on a hidden slide' });
  push(b, 'contacts', { a: `${bone}#*`, b: `${name}_item#*`, why: 'the curtain rubs on the item as it goes out' }, { a: `${bone}#*`, b: `${name}_rod`, why: 'the curtain hangs from this rod' });
});
const itemOf = (o) => ({ size: [5.6, 2.2, 4.4], metal: ['st', 4], ...o.item });
// Tracks of an exit for one item. t0: the item is pushed; it is there, hidden, `ready` seconds before, and is taken away
// at `gone`. Merge the result into the machine's clip. o is the option object the exit was made with.
export function exitTracks(b, name, o, { L, t0, gone = Math.min(L, t0 + 3), ready = 0.6, g = 90 }) {
  const f = framed(b, o.face, [0, 0, 0]), [, h, l] = itemOf(o).size, travel = SHELF - 1 - l / 2 + EDGE[1], PUSH = 1.1, v = 5.4, S = Math.SQRT1_2, end = 9.15 - 0.55 - l / 2;
  const T1 = t0 + PUSH, sOf = (t) => (t <= t0 ? -travel : t <= T1 ? -travel + travel * smooth((t - t0) / PUSH) ** 1 : Math.min(end, (t - T1) * v * 0.35 + fallen(t - T1, g * S)));
  const tilt = (s) => 45 * smooth(s / 1.4), at = (t) => {
    const s = sOf(t), a = (tilt(s) * Math.PI) / 180, c = [EDGE[0] - Math.max(0, s) * Math.sin(a), EDGE[1] + s * Math.cos(a)];
    return { s, a: tilt(s), d: [0, c[0] - EDGE[0], c[1] - EDGE[1] + travel] };
  };
  const slide = Math.ceil(((end / (0.5 * g * S)) ** 0.5 + 0.05) * RATE) / RATE, T2 = Math.min(L, T1 + slide), hid = [Math.max(0, t0 - ready), gone];
  const pos = [[0, f.dir([0, 0, 0])], ...keysOf((t) => f.dir(at(t).d), t0, T2), [gone, f.dir(at(T2).d)], [Math.min(L, gone + 0.0125), f.dir([0, 0, 0])]], rot = [[0, [0, 0, 0]], ...keysOf((t) => f.dir([at(t).a, 0, 0]), t0, T2), [gone, f.dir([45, 0, 0])], [Math.min(L, gone + 0.0125), [0, 0, 0]]];
  const step = (list) => { const out = [[0, list[0][1]]]; for (const [t, val] of list.slice(1)) out.push([t - 0.0125, out.at(-1)[1]], [t, val]); out.push([L, out.at(-1)[1]]); return out; };
  // a strip lies on the item while the item is under it: the angle that lifts its foot above the item's top
  const lift = (t) => {
    const { s, a } = at(t), r = (a * Math.PI) / 180, front = EDGE[1] + (s + l / 2) * (s > 0 ? Math.cos(r) : 1) + (s > 0 ? h * Math.sin(r) : 0), back = EDGE[1] + (s - l / 2) * (s > 0 ? Math.cos(r) : 1);
    if (t < t0 || front < -0.3 || back > 3.4) return 0;
    const top = EDGE[0] + h * Math.cos(r) + Math.max(0, l / 2 - s) * Math.sin(r), need = Math.acos(clamp01((4.4 - top - 0.4) / STRIP)) * (180 / Math.PI), near = smooth((front + 0.3) / 1.6);
    const reach = Math.min(1, near), leave = 1 - smooth((back - 0.6) / 2.8); return need * reach * leave;
  };
  const swing = (t) => { const late = t - T1 - 0.45, sway = late > 0 ? 9 * Math.exp(-3.2 * late) * Math.sin(9 * late) * clamp01(late * 6) : 0; return f.dir([-(lift(t) + Math.max(-6, sway)), 0, 0]); };
  const settle = Math.min(L, T1 + 2.2), push = (t) => f.dir([0, 0, travel - l / 2 - 0 > 0 ? (travel - 0.2) * (t < T1 ? smooth((t - t0) / PUSH) : 1 - smooth((t - T1 - 0.15) / 0.9)) : 0]);
  return {
    [`${name}_item`]: { position: pos, rotation: rot, scale: step([[0, HIDDEN], [hid[0] || 0.0125, SHOWN], [hid[1], HIDDEN]]) },
    [`${name}_pusher`]: { position: [[0, [0, 0, 0]], ...keysOf(push, t0, Math.min(L, T1 + 1.1)), [L, [0, 0, 0]]] },
    [`${name}_${o.closing === 'flap' ? 'flap' : 'curtain'}`]: { rotation: [[0, [0, 0, 0]], ...keysOf(swing, t0, settle), [Math.min(L, settle + 0.1), [0, 0, 0]], [L, [0, 0, 0]]] },
  };
}
