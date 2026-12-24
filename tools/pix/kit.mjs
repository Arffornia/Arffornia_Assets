// The shared parts every machine is made of (docs/KIT.md, owner's request K6 of 2026-12-23): a part is judged once and
// every machine uses it. Metal, enamel and brass are painted with the recipe of the hand-placed blocks
// (concepts/hand-blocks/v3/recipe.md), so a machine and the ports the player puts on it are one family.
//
// Every part is `part(b, name, options)`, options are plain JSON. It draws its cubes, adds its ports, joints and effects
// to `b.meta`, and writes itself down in `b.meta.kit`: the lint builds it again from there and compares.
// Units: px, 16 px = 1 block, origin at the footprint centre, y up. A part with a `face` is drawn facing south.
import { rgb } from '../../concepts/hand-blocks/kit.mjs';
import { bolt, Face, material } from '../../concepts/hand-blocks/v3/material.mjs';
import { blockPart, blockTexture, cannotCut, cutPlate, facePoint } from './blockpart.mjs';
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
// strip of dark leather: worn paler down its middle, a stitched hem at its foot
const leather = (i) => ({ paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.put(x, y, rgb(`bronze:${(i % 2 ? 0.9 : 1.25) + (y === c.h - 1 ? 0.8 : y === c.h - 2 ? -0.5 : 0) - (c.w > 1 && x === c.w - 1 ? 0.45 : 0)}`)); } });
export const dark = { paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.put(x, y, rgb(`gm:${c.face === 'up' && (x >> 1) + (y >> 1) & 1 ? 0.5 : 0}`)); } };
// rivets along the long side of every face wide enough
export const rivets = (step = 4) => (s) => { const tall = s.h > s.w, L = tall ? s.h : s.w, T = tall ? s.w : s.h; if (T < 2 || L < 6) return; for (let a = 2; a < L - 1; a += step) tall ? bolt(s, T >> 1, a) : bolt(s, a, (T - 1) >> 1); };

// sheet iron on a wide face: plates of unequal length, each with its own tone, a seam, bolts at its ends and now and then
// a drip under a bolt. Use it on any metal face of 20 texels or more: plain metal repeats itself there
export const plated = (mean = 9) => (s, face, c) => {
  if (face === 'down' || Math.min(s.w, s.h) < 3) return rivets(6)(s);
  const tall = s.h > s.w * 1.4, L = tall ? s.h : s.w, T = tall ? s.w : s.h, set = (a, b, k) => (tall ? s.sh(b, a, k) : s.sh(a, b, k)), head = (a, b) => (tall ? bolt(s, b, a) : bolt(s, a, b));
  const rows = !tall && T > 14 ? 2 : 1, H = Math.floor(T / rows);
  for (let q = 0; q < rows; q++) for (let a = 0, n = 0; a < L; n++) {
    const h = (k) => hsh(n, q, (c?.seed || 0) + face.length * 5 + k); let len = Math.round(mean * (0.65 + h(1) * 0.8)); if (L - a - len < 4) len = L - a;
    const tone = (h(2) - 0.5) * 0.9, b0 = q * H, b1 = q === rows - 1 ? T : b0 + H;
    for (let i = a; i < a + len; i++) for (let b = b0; b < b1; b++) set(i, b, tone + (i === a && a ? 0.6 : i === a + len - 1 && a + len < L ? -1.4 : 0) + (q && b === b0 ? -1.3 : 0));
    const edge = T > 5 ? [b0 + 1, b1 - 3] : [b0 + ((b1 - b0 - 1) >> 1)]; for (const b of edge) { if (len > 4) head(a + 1, b); if (len > 7) head(a + len - 3, b); }
    if (!tall && T > 6 && h(3) < 0.5 && len > 6) for (let k = 0; k < 2 + Math.floor(h(4) * 3); k++) s.sh(a + 1, b0 + 3 + k, -0.8);
    a += len;
  }
};

// ------------------------------------------------------------------ frame: a part drawn facing south, turned to its face
const TURNS = { south: ([x, y, z]) => [x, y, z], east: ([x, y, z]) => [z, y, -x], north: ([x, y, z]) => [-x, y, -z], west: ([x, y, z]) => [-z, y, x], up: ([x, y, z]) => [x, z, -y] };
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
// Owner, 2026-12-23 (K3, K4): bricks of several colours, a dark brick is dark on all its faces, no black dots. 2026-12-24 (R8, F1,
// F2): flat bricks are too perfect; he picked the small painted brick (5 x 2 texels, joint of 1), with more light bricks among
// the orange ones and a few almost black. So a brick has one fired colour in five shades, lit from above, its mortar lies in its
// shadow, and some bricks are flawed. `tones`: normal, light and dark bricks; `MIX`: how many of each in a hundred.
export const MIX = [72, 24, 4];
export const BRICKS = {
  orange: { mortar: '#6b4736', tones: [['#b25c36', '#a04e2f', '#c26c42', '#8a4027'], ['#dc9468', '#cf8a5c'], ['#33262a']] },
  red: { mortar: '#5c3a30', tones: [['#93392a', '#a5462f', '#7f3024', '#a94d35'], ['#cc8460', '#c0744f'], ['#2f2226']] },
  fire: { mortar: '#7a6048', tones: [['#c9a571', '#b99160', '#a67c50'], ['#d8ba87', '#e6d0a4'], ['#5e4836']] },
};
const LONG = 5, SHORT = 2, PITCH = LONG + 1, COURSE = 3;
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

// The brick under point p of wall w, seen from `normal`: { id, tone, colour } or { joint, colour }. The lint uses it too.
export function brickAt(w, p, normal) {
  const V = outline(w), n = V.length, up = normal[1] > 0.5, down = normal[1] < -0.5, whole = (v) => Math.max(1, Math.round(v));
  const edges = V.map((v, k) => { const q = V[(k + 1) % n], len = Math.hypot(q[0] - v[0], q[1] - v[1]), d = [(q[0] - v[0]) / len, (q[1] - v[1]) / len]; return { k, len, d, u: (p[0] - v[0]) * d[0] + (p[2] - v[1]) * d[1], in: (p[0] - v[0]) * d[1] - (p[2] - v[1]) * d[0], out: [-d[1], d[0]] }; });
  const height = whole(w.to[1] - w.from[1]), row = up ? 0 : down ? Math.floor((height - 1) / COURSE) : Math.min(height - 1, Math.max(0, Math.floor(w.to[1] - p[1]))), course = up || down ? row : Math.floor(row / COURSE), j = up || down ? 0 : row - course * COURSE;
  const joint = (deep) => ({ joint: true, colour: jointOf(w, p, deep) });
  const name = (id, i, len, mid) => { const tone = toneOf(w, course, id), colour = shadeOf(tone, (q) => hsh(key(id), course, (w.seed || 0) + 40 + q), up ? 'up' : down ? 'down' : 'side', i, len, j, sootAt(w, mid), id[0] !== 'c'); return { id: `${course}:${id}`, tone, chip: !colour, colour: colour || jointOf(w, p, false) }; };
  if (!up && !down && j === COURSE - 1) return joint(true);
  let e;
  if (up || down) {
    e = edges.reduce((a, q) => (Math.abs(q.in) < Math.abs(a.in) ? q : a));
    const depth = Math.floor(Math.abs(e.in));
    if (depth === SHORT + 1) return joint(false);
    if (depth > SHORT + 1) { const r = Math.floor((p[2] + 400) / (SHORT + 1)), x = Math.floor(p[0] + 400 + (r % 2 ? COURSE : 0)); return Math.floor(p[2] + 400) % (SHORT + 1) === SHORT || x % PITCH === LONG ? joint(false) : name(`i${r}.${Math.floor(x / PITCH)}`, x % PITCH, LONG, [Math.floor(p[0]) + LONG / 2 - (x % PITCH), p[1], Math.floor(p[2] + 400) - 400 - (Math.floor(p[2] + 400) % (SHORT + 1)) + SHORT / 2]); }
  } else e = edges.reduce((a, q) => (q.out[0] * -normal[0] + q.out[1] * -normal[2] > a.out[0] * -normal[0] + a.out[1] * -normal[2] ? a : q));
  const L = whole(e.len), u = Math.max(0, Math.min(L - 1, Math.floor((e.u / e.len) * L))), bricks = courseOf(e.k, n, L, course), i = bricks.findLastIndex(([s]) => s <= u), end = i < bricks.length - 1 ? bricks[i + 1][0] - 1 : L;
  if (u === end) return joint(false);
  let id = bricks[i][1];
  // a brick right across the next edge is one brick for both its corners
  if (id[0] === 'c') { const c = parseInt(id.slice(1), 10), span = (q) => { const g = edges[(q + n) % n]; return courseOf(g.k, n, whole(g.len), course).length === 1; }; id = span(c) ? `c${c}` : span(c - 1) ? `c${(c - 1 + n) % n}` : `c${c}`; }
  // one brick, one dose of smoke: measured at its middle, or at the corner it turns
  const mid = id[0] === 'c' ? V[parseInt(id.slice(1), 10)] : [0, 1].map((q) => V[e.k][q] + (e.d[q] * e.len * (bricks[i][0] + end)) / 2 / L);
  return name(id, u - bricks[i][0], end - bricks[i][0], [mid[0], w.to[1] - course * COURSE - SHORT / 2, mid[1]]);
}
export function toneOf(w, course, id) {
  const { tones } = BRICKS[w.palette || 'orange'], r = (q) => hsh(key(id), course, (w.seed || 0) + q), at = r(3) * 100, kind = at < MIX[0] ? 0 : at < MIX[0] + MIX[1] ? 1 : 2;
  return tones[kind][Math.floor(r(4) * tones[kind].length)];
}
// Five shades of one fired colour, darkest first: shadows lean to violet, lights to yellow.
const RAMP5 = [[0.52, 0.48, 0.55], [0.84, 0.79, 0.84], [1, 1, 1], [1.17, 1.17, 1.1], [1.33, 1.33, 1.18]];
export const shades = (tone) => RAMP5.map((m) => `#${hexRgb(tone).map((v, i) => Math.min(255, Math.round(v * m[i])).toString(16).padStart(2, '0')).join('')}`);
// how black the smoke or the fire left the wall at p: 0 to 1. w.soot: [[x, y, z, radius], ...]
const sootAt = (w, p) => (w.soot || []).reduce((a, [x, y, z, r]) => Math.max(a, 1 - Math.hypot(p[0] - x, (p[1] - y) * (p[1] > y ? 0.6 : 1.4), p[2] - z) / r), 0);
// the joint under a course lies in the shadow of the bricks above, the upright ones catch some light
const jointOf = (w, p, deep) => shades(BRICKS[w.palette || 'orange'].mortar)[deep ? (hsh(Math.floor((p[0] + p[2] + 400) / 3), Math.floor(p[1] + 400), 71) < 0.3 ? 1 : 0) : sootAt(w, p) > 0.4 ? 0 : 1];
// The light on one brick: a lit upper row, a shaded lower one, a darker right end. Then its flaw, if it has one, always two texels
// or more and in its own shades, never a dot: a corner knocked off (null: the mortar shows), a brick that sits back in the shadow
// of the wall, one that comes forward, one burnt at an end. Smoke blackens whole bricks.
export function shadeOf(tone, r, side, i, len, j, smoke, chips) {
  let k = side === 'up' ? 3 : side === 'down' ? 0 : j === 0 ? 3 : 1;
  if (side === 'side') {
    const flaw = r(3), left = r(4) < 0.5, d = left ? i : len - 1 - i;
    if (j === 0 && r(1) < 0.45 && i < 2 + r(2) * 2) k = 4;
    if (len > 3) {
      if (flaw < 0.12) { if (chips && d < 2 && j === 0) return null; }
      else if (flaw < 0.22) k = j === 0 ? 1 : 2;
      else if (flaw < 0.32) k = j === 0 ? 4 : 2;
      else if (flaw < 0.42) { if (d < 2) k = j === 0 ? 2 : 0; }
    }
  }
  if (r(7) < smoke * 1.3) k -= 1;
  return shades(tone)[Math.max(0, k)];
}
// where a texel of a (turned) cube is in the model, and where its face looks
export function texelWorld(c, x, y, el) {
  const p = facePoint[c.face]((x + 0.5) / c.w, (y + 0.5) / c.h, el.from, el.to), a = ((el.rotation?.[1] || 0) * Math.PI) / 180, [cs, sn] = [Math.cos(a), Math.sin(a)], turn = ([X, Y, Z]) => [X * cs + Z * sn, Y, Z * cs - X * sn];
  if (!a) return [p, FACES[c.face]];
  const q = turn(p.map((v, i) => v - el.origin[i]));
  return [q.map((v, i) => v + el.origin[i]), turn(FACES[c.face])];
}
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// what is left of box [from, to] without the box `hole`, in at most six boxes
function without([a, z], [h0, h1]) {
  if ([0, 1, 2].some((k) => h0[k] >= z[k] - 1e-6 || h1[k] <= a[k] + 1e-6)) return [[a, z]];
  const out = []; let lo = [...a], hi = [...z];
  for (const k of [1, 0, 2]) {
    if (h1[k] < hi[k]) { const f = [...lo]; f[k] = h1[k]; out.push([f, [...hi]]); hi = [...hi]; hi[k] = h1[k]; }
    if (h0[k] > lo[k]) { const t = [...hi]; t[k] = h0[k]; out.push([[...lo], t]); lo = [...lo]; lo[k] = h0[k]; }
  }
  return out;
}
// the faces of box i that lie wholly against another box of the list: nobody sees them
function buried(list, i) {
  const [a, z] = list[i];
  return Object.entries(FACES).filter(([, n]) => {
    const k = n.findIndex((v) => v), [u, v] = [0, 1, 2].filter((q) => q !== k), plane = n[k] > 0 ? z[k] : a[k];
    let left = [[a, z]]; for (const [j, [p, q]] of list.entries()) if (j !== i && (n[k] > 0 ? p[k] <= plane + 0.03 && q[k] > plane + 0.03 : q[k] >= plane - 0.03 && p[k] < plane - 0.03)) { const f = [...p], t = [...q]; f[k] = a[k] - 1; t[k] = z[k] + 1; left = left.flatMap((r) => without(r, [f, t])); }
    return !left.some(([p, q]) => q[u] - p[u] > 0.03 && q[v] - p[v] > 0.03);
  }).map(([f]) => f);
}
// Bricks that stand out of the wall, one cube each, painted as the brick they are. o.proud: how many; o.clear: [[from, to], ...]
// where none may stand (bands, frames, ports)
function proud(b, name, o, wall) {
  const V = outline(o), all = [], H = o.to[1] - o.from[1], out = 1;
  V.forEach((v, k) => {
    const q = V[(k + 1) % V.length], len = Math.hypot(q[0] - v[0], q[1] - v[1]), d = [(q[0] - v[0]) / len, (q[1] - v[1]) / len]; const slant = Math.abs(d[0] * d[1]) > 1e-6;
    const L = Math.round(len); for (let c = 0; (c + 1) * COURSE - 1 <= H; c++) { const list = courseOf(k, V.length, L, c); list.forEach(([s, id], i) => { if (id[0] === 'c') return; const e = i < list.length - 1 ? list[i + 1][0] - 1 : L; all.push({ k, c, id, s: (s * len) / L, e: (e * len) / L, v, d, slant, n: [-d[1], d[0]], r: hsh(key(id), c, (o.seed || 0) + 90) }); }); }
  });
  const taken = []; let n = 0;
  for (const q of all.sort((x, y) => x.r - y.r)) {
    if (n >= o.proud) break; const y1 = o.to[1] - q.c * COURSE, y0 = y1 - (COURSE - 1), at = (u, t) => [q.v[0] + q.d[0] * u + q.n[0] * t, q.v[1] + q.d[1] * u + q.n[1] * t], P = at(q.s, 0), Q = at(q.e, out);
    const f = [Math.min(P[0], Q[0]), y0, Math.min(P[1], Q[1])], t = [Math.max(P[0], Q[0]), y1, Math.max(P[1], Q[1])], mid = at((q.s + q.e) / 2, 0), hits = ([a, z]) => [0, 1, 2].every((i) => a[i] < t[i] + 0.4 && z[i] > f[i] - 0.4);
    if ([...(o.clear || []), ...(o.openings || [])].some(hits) || taken.some(([k, c, s]) => k === q.k && (c === q.c ? Math.abs(s - q.s) < 9 : Math.abs(c - q.c) < 2 && Math.abs(s - q.s) < 5))) continue;
    taken.push([q.k, q.c, q.s]); n++;
    // on a cut corner the brick is a cube facing south, turned with the wall
    const h = (q.e - q.s) / 2, el = q.slant ? { from: [mid[0] - h, y0, mid[1]], to: [mid[0] + h, y1, mid[1] + out], origin: [mid[0], y0, mid[1]], rotation: [0, (Math.atan2(q.n[0], q.n[1]) * 180) / Math.PI, 0] } : { from: f, to: t };
    const face = q.slant ? 'south' : faceOf([q.n[0], 0, q.n[1]].map((x) => Math.round(x))), back = q.slant ? 'north' : faceOf([-q.n[0], 0, -q.n[1]].map((x) => Math.round(x))), tone = toneOf(wall, q.c, q.id), m = shades(tone);
    b.box(`${name}#p${q.c}_${q.id}`, el.from, el.to, { paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const [pt] = texelWorld(c, x, y, el), g = c.face === face ? brickAt(wall, pt, [q.n[0], 0, q.n[1]]) : null; c.put(x, y, hexRgb(g ? (g.joint || g.chip ? tone : g.colour) : m[c.face === 'up' ? 4 : c.face === 'down' ? 0 : 1])); } } }, { ...(q.slant ? { origin: el.origin, rotation: el.rotation } : {}), hide: [back] });
  }
  if (n < o.proud) throw new Error(`${name}: room for ${n} bricks that stand out, not ${o.proud}`);
}
// a mass of brick. o: from, to, cut (size of the cut corners), palette, seed, soot, proud, clear, hide (world faces), openings [[from, to], ...]:
// boxes left empty, for the cells of the ports a wall is built round
export const brick = define('brick', (b, name, o) => {
  if (o.cut && Math.min(o.cut * Math.SQRT2, o.to[0] - o.from[0] - 2 * o.cut, o.to[2] - o.from[2] - 2 * o.cut) < 3) throw new Error(`${name}: cut ${o.cut} leaves a side under 3 px, too short for a brick to turn the corner`);
  if (!o.cut && Math.min(o.to[0] - o.from[0], o.to[2] - o.from[2]) < 3 - 1e-6) throw new Error(`${name}: a wall under 3 px is too thin for a brick to turn its corners`);
  const { from: [x0, y0, z0], to: [x1, y1, z1], cut = 0 } = o, hide = o.hide || ['down'], wall = { ...o, name };
  push(b, 'masonry', wall); if (o.proud) proud(b, name, o, wall);
  const put = (n, from, to, more = {}) => { const el = { from, to, ...more }; b.box(`${name}#${n}`, from, to, { paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.put(x, y, hexRgb(brickAt(wall, ...texelWorld(c, x, y, el)).colour)); } }, { ...more, hide: [...hide, ...(more.hide || [])] }); };
  if (o.hollow) { // a flue: four walls round a real hole, sooty inside
    const t = o.hollow, w = (n, from, to, f) => { const el = { from, to }; b.box(`${name}#${n}`, from, to, { paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.put(x, y, c.face === f ? rgb(`gm:${y < 2 ? 0.8 : 0}`) : hexRgb(brickAt(wall, ...texelWorld(c, x, y, el)).colour)); } }, { hide: [...hide, ...(n > 2 ? ['north', 'south'] : [])] }); };
    w(1, [x0, y0, z1 - t], [x1, y1, z1], 'north'); w(2, [x0, y0, z0], [x1, y1, z0 + t], 'south'); w(3, [x0, y0, z0 + t], [x0 + t, y1, z1 - t], 'east'); w(4, [x1 - t, y0, z0 + t], [x1, y1, z1 - t], 'west');
    return;
  }
  const s = cut / Math.SQRT2;
  if (o.openings) {
    const masses = cut ? [[[x0 + cut, y0, z0], [x1 - cut, y1, z1]], [[x0, y0, z0 + cut], [x1, y1 - 0.01, z1 - cut]]] : [[o.from, o.to]];
    const cuts = masses.map((m) => o.openings.reduce((list, h) => list.flatMap((q) => without(q, h)), [m])), all = cuts.flat(); let n = 0;
    // the ends of the two masses lie behind the cut corners
    const ends = ([f, t], i) => (!cut ? [] : i < cuts[0].length ? [f[0] === x0 + cut && 'west', t[0] === x1 - cut && 'east'] : [f[2] === z0 + cut && 'north', t[2] === z1 - cut && 'south']).filter(Boolean);
    all.forEach((q, i) => put(++n, ...q, { hide: [...buried(all, i), ...ends(q, i)] }));
    // the cut corners are slabs: a full one would reach into the openings
    if (cut) [[x1 - cut / 2, z1 - cut / 2, 45], [x1 - cut / 2, z0 + cut / 2, 135], [x0 + cut / 2, z0 + cut / 2, 225], [x0 + cut / 2, z1 - cut / 2, 315]].forEach(([x, z, a]) => put(++n, [x - s, y0, z - 1.5], [x + s, y1 - 0.02, z], { origin: [x, y0, z], rotation: [0, a, 0], hide: ['north', 'east', 'west'] }));
    return;
  }
  if (!cut) return put(1, o.from, o.to);
  put(1, [x0 + cut, y0, z0], [x1 - cut, y1, z1], { hide: ['east', 'west'] });
  put(2, [x0, y0, z0 + cut], [x1, y1 - 0.01, z1 - cut], { hide: ['north', 'south'] });
  [[x1 - cut, z1 - cut, 45], [x1 - cut, z0 + cut, 135], [x0 + cut, z0 + cut, 225], [x0 + cut, z1 - cut, 315]].forEach(([x, z, a], i) => put(3 + i, [x - s, y0, z - s], [x + s, y1 - 0.02, z + s], { origin: [x, y0, z], rotation: [0, a, 0], hide: ['north', 'east', 'west'] }));
});

// A flat arch of bricks on edge over an opening, with a keystone. o: at (middle of its foot, on the wall), face, w (10 or more), h (3), palette, seed
export const arch = define('arch', (b, name, o) => {
  const f = framed(b, o.face, o.at), { w, h = 3, palette = 'orange', seed = 1 } = o, key = 2;
  if (w < 10) throw new Error(`${name}: an arch ${w} px wide has no room for a brick on each side of its keystone`);
  const stones = (n) => ({ paint(c) {
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
      const k = n === 3 ? 90 : Math.floor(x / 3), tone = toneOf({ palette, seed }, n, `s${k}`), m = shades(tone), side = c.face !== 'up' && c.face !== 'down';
      const lv = n === 3 ? (c.face === 'up' ? 4 : c.face === 'down' ? 0 : y === 0 ? 4 : y >= c.h - 1 ? 1 : x === c.w - 1 ? 2 : 3) : c.face === 'up' ? 3 : c.face === 'down' ? 0 : y === 0 ? 3 : y === c.h - 1 ? 1 : 2;
      c.put(x, y, hexRgb(n < 3 && c.w > 3 && x % 3 === 2 ? shades(BRICKS[palette].mortar)[side ? 1 : 2] : m[lv]));
    }
  } });
  f.box(`${name}#1`, [-w / 2, 0, -0.4], [-key, h, 0.8], stones(1), { hide: ['north'] }); f.box(`${name}#2`, [key, 0, -0.4], [w / 2, h, 0.8], stones(2), { hide: ['north'] });
  f.box(`${name}#3`, [-key, -0.5, -0.4], [key, h + 0.6, 1.2], stones(3), { hide: ['north'] });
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
  const c = cellCentre(b, o.face, o.cell);
  return { ...p, at: cellCentre(b, o.face, o.cell, p.pull), clip: [c.map((v) => v - 8), c.map((v) => v + 8)] };
}
// Ports whose front stays pixel for pixel the same when only it is drawn. The others are slanted, move, or have details
// finer than a texel behind the rim
const CUTS = ['fluid_in', 'energy_in'];
// The cell of a port, or only its front `depth` px: [low corner, high corner]
export function portBox(b, face, cell, depth = 16) {
  const c = cellCentre(b, face, cell), n = FACES[face], lo = c.map((v, k) => v - 8 + (n[k] > 0 ? 16 - depth : 0)), hi = c.map((v, k) => v + 8 - (n[k] < 0 ? 16 - depth : 0));
  return [lo, hi];
}
// o: kind (a key of PORTS), face, cell, depth (16: the whole block; less: only its front, for a machine whose mechanism
// needs the rest of the cell). The kinetic port has its gear on the bone `<name>_gear`, which turns about the
// port's axis; the firebox burns while `<name>_fire` has its full size.
export const port = define('port', (b, name, o) => {
  const cut = o.depth !== undefined && o.depth !== 16, why = cut && PORTS[o.kind] && (CUTS.includes(o.kind) ? cannotCut(PORTS[o.kind].block, o.depth) : `${o.kind} is only drawn whole, only ${CUTS.join(' and ')} can be cut`);
  if (why) throw new Error(`${name}: ${why}`);
  const p = declarePort(b, name, o), stem = `port_${name}`;
  if (cut) cutPlate(b, `${stem}#0`, p.block, o.face, p.at, o.depth, metal('gm', 1.5));
  const keep = { firebox: (el, i) => i !== 0 && i !== 5, item_in: (el, i) => !UNDER_BELT.includes(i) }[o.kind];
  blockPart(b, stem, p.block, o.face, p.at, { clip: cut ? portBox(b, o.face, o.cell, o.depth) : p.clip, ...(keep ? { keep } : {}) });
  if (o.kind === 'fluid_out') allow(b, { a: `${stem}#*`, check: 'floating', why: 'a cube of the hand-placed block, drawn as in the block' });
  if (o.kind === 'kinetic_in') {
    const f = framed(b, o.face, p.at), axis = f.axis('z');
    b.group(`${name}_gear`, p.at, () => blockPart(b, `${stem}_gear`, 'kinetic_input_port_gear', o.face, p.at));
    declare(b, 'joints', { [`${name}_gear`]: { type: 'revolute', axis } });
    push(b, 'sources', { bone: `${name}_gear`, why: 'turned by the shaft the player connects' });
  }
  if (o.kind === 'firebox') fire(b, name, o.face, p.at);
  if (o.kind === 'item_in') belt(b, name, o.face, p.at);
});
// The belt of the Item Input Port. The block paints it on rollers nearly flat, where a player standing below sees none of it. Here it
// climbs at 45 degrees, and pale slats run up it under the rubber strips, on the bone `<name>_belt`. The slats are
// alike: the bone goes one SLAT_STEP up and starts again, with the first slat behind the lip and the last behind the strips.
export const SLAT_STEP = 2.6;
const UNDER_BELT = [5, 13, 14, 15, 16], HEEL = [-6.5, 5], UP = Math.SQRT1_2;
const rubber = { paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.put(x, y, rgb(x === 0 || x === c.w - 1 ? 'st:2.5' : `gm:${(x + y * 2) % 5 === 0 ? 1.4 : 0.7}`)); } };
const slat = { paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.put(x, y, rgb(c.face === 'south' || c.face === 'down' ? 'st:2.5' : (x >> 1) % 3 === 1 ? 'st:5' : 'st:6')); } };
// a point of the belt: `s` px up it from its heel, `n` px off its face
export const onBelt = (s, n = 0) => [HEEL[0] + (s + n) * UP, HEEL[1] + (n - s) * UP];
function belt(b, name, face, at) {
  const f = framed(b, face, at);
  // drawn lying flat, then tipped up: along the belt is -z, off its face is +y
  const lying = (n, half, s, h, mat, more) => { const [y, z] = onBelt(0), o = [0, y, z]; f.box(n, [-half, y + h[0], z - s[1]], [half, y + h[1], z - s[0]], mat, { origin: o, rotation: [45, 0, 0], ...more }); };
  lying(`port_${name}#31`, 5.4, [-0.2, 7.6], [-1, 0], rubber, { hide: ['down', 'north', 'east', 'west'] });
  lying(`port_${name}#32`, 5.6, [-0.8, 0.6], [-1, 0.16], metal('st', 3.5), { hide: ['down'] });
  f.group(`${name}_belt`, [0, ...onBelt(0)], () => [0, 1, 2].forEach((i) => lying(`port_${name}_slat#${i + 1}`, 4.9, [i * SLAT_STEP - 1.1, i * SLAT_STEP - 0.1], [-0.2, 0.8], slat, { hide: ['down'] })));
  declare(b, 'joints', { [`${name}_belt`]: { type: 'free', light: true, drawing: true, why: 'the slats of the belt: all alike, so it starts again after one pitch' } });
}
// The belt runs during each [t0, t1] of a clip of L seconds, in whole pitches of about `beat` seconds
export function beltTracks(b, name, o, L, spans = [[0, L]], beat = 0.5) {
  const up = framed(b, o.face, [0, 0, 0]).dir([0, SLAT_STEP * UP, -SLAT_STEP * UP]), home = [0, 0, 0], keys = [];
  for (const [t0, t1] of spans) { const n = Math.max(1, Math.round((t1 - t0) / beat)), T = (t1 - t0) / n; for (let i = 0; i < n; i++) keys.push([+(t0 + i * T).toFixed(4), home], [+(t0 + (i + 1) * T - 0.01).toFixed(4), up]); keys.push([+t1.toFixed(4), home]); }
  if (!keys.length || keys[0][0] > 0) keys.unshift([0, home]); if (keys.at(-1)[0] < L) keys.push([L, home]);
  return { [`${name}_belt`]: { position: keys.filter(([t], i) => !i || t > keys[i - 1][0]) } };
}
// The fire of the Firebox, with depth: a hearth set back, a bed of coals, and tongues of flame behind the bars, in three bones
// that stretch and lean out of step.
const FLAME = ['#fff0b0', '#ffd25e', '#ff9c2a', '#ee6418', '#b8320f'];
const tongue = (k0, k1) => ({ paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
  const edge = x === 0 || x === c.w - 1, k = c.face === 'up' ? k1 : c.face === 'down' ? k0 : k1 + ((k0 - k1) * (y + 0.5)) / c.h + (edge && c.w > 2 ? 0.8 : 0), col = hexRgb(FLAME[Math.max(0, Math.min(4, Math.round(k)))]);
  c.put(x, y, col); c.glow(x, y, col);
} } });
const coals = { paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const h = hsh(x, y, c.seed), hot = h > (c.face === 'up' ? 0.3 : 0.5), col = hot ? hexRgb(FLAME[h > 0.85 ? 2 : 3]).map((v) => v * 0.85) : rgb(`gm:${h < 0.2 ? 0 : 0.6}`); c.put(x, y, col); } } };
// [bone, x, z, width, height] of each tongue; z looks out of the mouth, 0.9 is just behind the bars
const TONGUES = [[0, -3.6, 0, 2.8, 5], [0, 3.2, -2.6, 3, 6.4], [1, -0.4, -0.4, 3.4, 7.2], [1, -3, -3, 2.8, 6.6], [2, 3.5, 0.1, 2.6, 5.6]];
function fire(b, name, face, at) {
  const f = framed(b, face, at), FOOT = -2.4;
  f.box(`${name}_hearth`, [-6, -6, -5.6], [6, 6, -5], metal('gm', 0.8), { hide: ['up', 'down', 'east', 'west'] });
  f.box(`${name}_coals`, [-5.8, -3, -4.9], [5.8, FOOT, 1.4], coals, { hide: ['down', 'east', 'west', 'north'] });
  [0, 1, 2].forEach((i) => f.group(`${name}_fire${i}`, [0, FOOT, -1.4], () => TONGUES.filter(([q]) => q === i).forEach(([, x, z, w, h], n) => {
    const r = w / 2, t = r * 0.52, id = (k) => `${name}_flame${i}#${n * 2 + k}`;
    f.box(id(1), [x - r, FOOT - 0.4, z - r * 0.8], [x + r, FOOT + h * 0.56, z + r * 0.8], tongue(0, 2.2), { hide: ['down'] });
    f.box(id(2), [x - t + 0.3, FOOT + h * 0.56, z - t * 0.8], [x + t + 0.3, FOOT + h, z + t * 0.8], tongue(1.8, 3.4), { hide: ['down'] });
  })));
  declare(b, 'joints', Object.fromEntries([0, 1, 2].map((i) => [`${name}_fire${i}`, { type: 'free', light: true, drawing: true, why: 'tongues of flame' }])));
  allow(b, { a: `${name}_flame*`, check: 'thin', why: 'fire, not a driving part' });
  allow(b, { a: `${name}_coals`, check: 'cantilever', why: 'coals on the grate of the block' });
  push(b, 'fires', { name, bones: [0, 1, 2].map((i) => `${name}_fire${i}`) });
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
// the flames stretch and lean, each bone at its own whole number of beats so that a loop of L seconds closes
export function fireTracks(name, L, lit = () => true) {
  const n = Math.max(8, Math.round(L * 10)), beats = (hz) => Math.max(1, Math.round(hz * L)), wave = (hz, t, shift) => Math.sin(2 * Math.PI * ((beats(hz) * t) / L + shift));
  return Object.fromEntries([0, 1, 2].map((q) => {
    const height = (t) => 0.95 + 0.22 * wave(1.6 + q * 0.45, t, q / 3) + 0.13 * wave(3.1 - q * 0.3, t, q * 0.21), scale = [], position = [];
    for (let i = 0; i <= n; i++) {
      const t = (i * L) / n, on = lit(i === n ? 0 : t), was = i ? lit(((i - 1) * L) / n) : on, y = height(t), wide = 1.06 - (y - 0.95) * 0.3, at = +t.toFixed(4);
      if (on !== was) scale.push([+(t - 0.01).toFixed(4), was ? scale.at(-1)[1] : HIDDEN]);
      scale.push([at, on ? [wide, y, wide].map((v) => +v.toFixed(3)) : HIDDEN]); position.push([at, [0.35 * wave(0.9 + q * 0.3, t, q * 0.4), 0, 0.2 * wave(1.3, t, q / 3)].map((v) => +v.toFixed(3) + 0)]);
    }
    return [`${name}_fire${q}`, { scale: scale.filter(([, v], i, a) => !(i && i < a.length - 1 && v === HIDDEN && a[i - 1][1] === HIDDEN && a[i + 1][1] === HIDDEN)), position }];
  }));
}

// The clips of the fire alone, `fire` (loop), `light`, `die` and `cold`: the mod plays them for as long as fuel burns,
// whether or not the machine works. `also(clip)` adds the tracks of whatever glows with it.
export function fireClips(b, name, also = () => ({})) {
  const FIRE = 3, flames = fireTracks(name, FIRE), smooth = (t) => t * t * (3 - 2 * t);
  const grow = (from, to, D) => Object.fromEntries(Object.entries(flames).map(([bone, { scale }]) => [bone, { scale: Array.from({ length: 21 }, (_, i) => {
    const k = from + (to - from) * smooth(i / 20), [w, h] = scale[0][1];
    return [+((i * D) / 20).toFixed(4), k < 0.03 ? HIDDEN : [w * (0.5 + 0.5 * k), h * k, w * (0.5 + 0.5 * k)].map((v) => +v.toFixed(3))];
  }) }]));
  const once = (clip, D, tracks) => { b.anim(clip, D, { ...tracks, ...also(clip) }); b.anims.at(-1).loop = 'once'; };
  b.anim('fire', FIRE, { ...flames, ...also('fire') });
  once('light', 1, grow(0, 1, 1)); once('die', 1.5, grow(1, 0, 1.5));
  b.anim('cold', 1, { ...Object.fromEntries(Object.keys(flames).map((bone) => [bone, { scale: [[0, HIDDEN], [1, HIDDEN]] }])), ...also('cold') });
}

// ------------------------------------------------------------------ item exit (M4)
// The Item Output Port with a real mouth. The product is made inside, behind a curtain, at its full size; a pusher slides
// it out through the curtain; it tips over the edge, speeds up on the chute and waits on the stop at its foot.
// o: face, cell, closing 'curtain' | 'flap', item { size: [across, height, along], metal: [ramp, level], hot: true if it comes
// out glowing and cools on the chute }. `shallow: true` is the exit of a machine that needs the cell: see shallowExit.
const HEAT = { warm: ['#3c1a16', '#7c2614', '#c4481f'], hot: ['#8a2410', '#ffb83c', '#fff2c4'] }; // [edge, next, middle]
const EDGE = [1, 0.648], SHELF = 5.8, STRIP = 3.1; // edge of the shelf, on the line of the chute: [y, z] from the block's centre
export const itemExit = define('itemExit', (b, name, o) => {
  if (o.shallow) return shallowExit(b, name, o);
  const p = declarePort(b, name, { ...o, kind: 'item_out' }), stem = `port_${name}`, f = framed(b, o.face, p.at), [w, h, l] = itemOf(o).size;
  if (w > 8 || h > 2.4 || l > 4.4) throw new Error(`${name}: an item of ${[w, h, l].join(' x ')} does not go through the mouth (8 x 2.4 x 4.4)`);
  if (w < 2 || h < 0.5 || l < 2) throw new Error(`${name}: an item of ${[w, h, l].join(' x ')} is too small, it would come loose on the edge (at least 2 x 0.5 x 2)`);
  blockPart(b, stem, p.block, o.face, p.at, { keep: (el, i) => i !== 0 && i !== 9, clip: p.clip });
  const inside = metal('gm', 1), shelf = metal('st', 3);
  // owner, 2026-12-24 (E7): the chute ends over a sill of the machine, not over the ground. It carries on the kerb of the floor
  if (o.sill !== false) {
    f.box(`${name}_sill#1`, [-8, -8, 2.5], [8, -7, 9.02], metal('gm', 2.4, (s, face) => { if (face === 'up') for (let x = 1; x < s.w; x += 3) s.shr(x, 1, 1, s.h - 3, -1.2); }), { hide: ['down'] });
    for (const u of [-1, 1]) f.box(`${name}_sill#${u > 0 ? 3 : 2}`, [Math.min(u * 6.2, u * 8), -7, 6.65], [Math.max(u * 6.2, u * 8), -5, 9.02], metal('gm', 2.2), { hide: ['down'] });
  }
  f.box(`${name}_tunnel#1`, [-6, -6, -6.3], [6, EDGE[0] - 0.8, EDGE[1] - 0.8], inside);
  f.box(`${name}_tunnel#2`, [-4.6, EDGE[0] - 0.8, -SHELF], [4.6, EDGE[0], EDGE[1]], shelf);
  f.box(`${name}_tunnel#3`, [-6, 4.6, -6.3], [6, 6, -0.5], inside);
  for (const s of [-1, 1]) f.box(`${name}_tunnel#${s > 0 ? 5 : 4}`, [s * 4.6, EDGE[0] - 0.8, -6.3], [s * 6, 4.6, -0.5], inside);
  f.box(`${name}_tunnel#6`, [-6, -6, -6.9], [6, 6, -6.3], dark);
  f.group(`${name}_pusher`, [0, 2, -SHELF], () => { f.box(`${name}_pusher#1`, [-3.4, EDGE[0], -SHELF - 0.3], [3.4, 4.2, -SHELF + 1], metal('st', 4, rivets(3))); });
  const n = o.closing === 'flap' ? 1 : 4, W = 9, hinge = [4.4, 0.3], bone = `${name}_${o.closing === 'flap' ? 'flap' : 'curtain'}`;
  f.group(bone, [0, ...hinge], () => { for (let i = 0; i < n; i++) {
    const x0 = -W / 2 + (i * W) / n, x1 = x0 + W / n;
    f.box(`${bone}#${i + 1}`, [x0 + 0.08, hinge[0] - STRIP + (n > 1 && i % 2 ? 0.12 : 0), hinge[1] - (i % 2 ? 0.3 : 0.4)], [x1 - 0.08, hinge[0], hinge[1] + (i % 2 ? 0.3 : 0.4)], n === 1 ? metal('st', 4, rivets(3)) : leather(i));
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
    if (itemOf(o).hot) for (const [stage, tones] of Object.entries(HEAT)) b.group(`${name}_${stage}`, f.to(start), () => {
      const e = stage === 'hot' ? 0.08 : 0.04, glow = { paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const q = Math.min(x, y, c.w - 1 - x, c.h - 1 - y), col = hexRgb(tones[q > 1 ? 2 : q]); c.put(x, y, col); c.glow(x, y, col); } } };
      f.box(`${name}_${stage}#1`, [-w / 2 - e, EDGE[0] + 0.01, start[2] - l / 2 - e], [w / 2 + e, EDGE[0] + h * 0.6 + e, start[2] + l / 2 + e], glow, { hide: ['down'] });
      f.box(`${name}_${stage}#2`, [-w / 2 + 0.6 - e, EDGE[0] + h * 0.6, start[2] - l / 2 + 0.6 - e], [w / 2 - 0.6 + e, EDGE[0] + h + e, start[2] + l / 2 - 0.6 + e], glow, { hide: ['down'] });
    });
  });
  if (itemOf(o).hot) { declare(b, 'joints', Object.fromEntries(Object.keys(HEAT).map((k) => [`${name}_${k}`, { type: 'free', light: true, drawing: true, why: 'the glow of the item while it cools' }]))); allow(b, { a: `${name}_hot*`, check: 'thin', why: 'a glow' }, { a: `${name}_warm*`, check: 'thin', why: 'a glow' }); }
  declare(b, 'joints', { [`${name}_item`]: { type: 'free', item: true, respawn: true, why: 'the finished item: made inside, pushed out, then taken away' }, [`${name}_pusher`]: { type: 'prismatic', axis: f.axis('z') }, [bone]: { type: 'revolute', axis: f.axis('x') } });
  allow(b, { a: `${name}_item*`, check: 'cantilever', why: 'a loose item that tips over the edge' }, { a: `${name}_item*`, check: 'thin', why: 'the item, not a driving part' }, ...(n === 1 ? [{ a: `${bone}*`, check: 'thin', why: 'a flap, nothing is driven by it' }] : []), { a: `${name}_pusher*`, check: 'thin', why: 'a plate as high as the item, on a hidden slide' });
  push(b, 'contacts', { a: `${bone}#*`, b: `${name}_item#*`, why: 'the curtain rubs on the item as it goes out' }, { a: `${bone}#*`, b: `${name}_rod`, why: 'the curtain hangs from this rod' });
});
// The same rim, brought to the front of the cell, round a mouth 3 px deep and open at the top: the machine drops its own product
// behind the upper bar, on the tray. Free for the product, from the centre of the cell: 11.4 px across, from 2.7 (back) to 0.8
// (front) px behind the face, its foot 5.2 px below the centre.
function shallowExit(b, name, o) {
  if (o.item || o.closing) throw new Error(`${name}: a shallow exit has no item and no curtain of its own, the machine drops its product in it`);
  const { block } = declarePort(b, name, { ...o, kind: 'item_out' }), c = cellCentre(b, o.face, o.cell), f = framed(b, o.face, c), stem = `port_${name}`, at = f.to([0, 0, 5.6]).map((v) => +v.toFixed(4));
  const span = (z) => { const p = f.to([-8, -8, z]), q = f.to([8, 8, 8]); return [p.map((v, k) => Math.min(v, q[k])), p.map((v, k) => Math.max(v, q[k]))]; };
  blockPart(b, stem, block, o.face, at, { keep: (el, i) => i > 1 && i < 9, clip: span(5) }); blockPart(b, stem, block, o.face, at, { keep: (el, i) => i === 1, clip: span(7.2) });
  f.box(`${name}_back`, [-6, -6, 5], [6, 8, 5.3], metal('gm', 0.7), { hide: ['down', 'east', 'west'] });
  f.box(`${name}_tray`, [-6, -6, 5.3], [6, -5.2, 7.9], metal('st', 3.5, rivets(3)), { hide: ['down', 'north', 'east', 'west'] });
  const enamel = metal('or', 3.2, rivets(4)); // orange, as every exit
  for (const s of [-1, 1]) f.box(`${name}_trim#${s > 0 ? 2 : 1}`, [Math.min(s * 6, s * 7.8), -5, 7.6], [Math.max(s * 6, s * 7.8), 5, 7.95], enamel, { hide: ['north'] });
  f.box(`${name}_trim#3`, [-5, -7.8, 7.6], [5, -6, 7.95], enamel, { hide: ['north'] }); f.box(`${name}_trim#4`, [-5, 6, 7.6], [5, 7.8, 7.95], enamel, { hide: ['north'] });
  f.box(`${name}_fringe`, [-6, 4.4, 7.25], [6, 6, 7.6], { paint(k) { for (let y = 0; y < k.h; y++) for (let x = 0; x < k.w; x++) k.put(x, y, rgb(`bronze:${x % 3 === 2 ? 0 : (x / 3 | 0) % 2 ? 0.9 : 1.3}`)); } }, { hide: ['up', 'east', 'west'] });
}
const itemOf = (o) => ({ size: [5.6, 2.2, 4.4], metal: ['st', 4], ...o.item });
// Tracks of an exit for one item. t0: the item is pushed; it is there, hidden, `ready` seconds before, and is taken away
// at `gone`. Merge the result into the machine's clip. o is the option object the exit was made with.
export function exitTracks(b, name, o, { L, t0, gone = Math.min(L - 0.2, t0 + 3), ready = 0.6, g = 90 }) {
  const f = framed(b, o.face, [0, 0, 0]), [, h, l] = itemOf(o).size, travel = SHELF - 1 - l / 2 + EDGE[1], PUSH = 1.1, BACK = PUSH + 1.05, v = 5.4, S = Math.SQRT1_2, end = 9.15 - 0.55 - l / 2;
  const T1 = t0 + PUSH, sOf = (t) => (t <= t0 ? -travel : t <= T1 ? -travel + travel * smooth((t - t0) / PUSH) : Math.min(end, (t - T1) * v * 0.35 + fallen(t - T1, g * S)));
  const tilt = (s) => 45 * smooth(s / 1.4), at = (t) => {
    const s = sOf(t), a = (tilt(s) * Math.PI) / 180, c = [EDGE[0] - Math.max(0, s) * Math.sin(a), EDGE[1] + s * Math.cos(a)];
    return { s, a: tilt(s), d: [0, c[0] - EDGE[0], c[1] - EDGE[1] + travel] };
  };
  const slide = Math.ceil(((end / (0.5 * g * S)) ** 0.5 + 0.05) * RATE) / RATE, T2 = Math.min(L, T1 + slide), hid = [Math.max(0, t0 - ready), gone];
  const pos = [[0, f.dir([0, 0, 0])], ...keysOf((t) => f.dir(at(t).d), t0, T2), [gone, f.dir(at(T2).d)], [Math.min(L, gone + 0.0125), f.dir([0, 0, 0])]], rot = [[0, [0, 0, 0]], ...keysOf((t) => f.dir([at(t).a, 0, 0]), t0, T2), [gone, f.dir([45, 0, 0])], [Math.min(L, gone + 0.0125), [0, 0, 0]]];
  if (gone < T2 || gone >= L) throw new Error(`${name}: the item is still on its way at ${T2.toFixed(2)} s, so t0 must be earlier or the clip longer (gone ${gone.toFixed(2)}, clip ${L} s)`);
  if (L < t0 + BACK - 1e-6) throw new Error(`${name}: the pusher is back at ${(t0 + BACK).toFixed(2)} s, after the end of the clip (${L} s), so t0 must be earlier or the clip longer`);
  const step = (list) => { const out = [[0, list[0][1]]]; for (const [t, val] of list.slice(1)) out.push([t - 0.0125, out.at(-1)[1]], [t, val]); out.push([L, out.at(-1)[1]]); return out; };
  // a strip lies on the item while the item is under it: the angle that lifts its foot above the item's top
  const lift = (t) => {
    const { s, a } = at(t), r = (a * Math.PI) / 180, front = EDGE[1] + (s + l / 2) * (s > 0 ? Math.cos(r) : 1) + (s > 0 ? h * Math.sin(r) : 0), back = EDGE[1] + (s - l / 2) * (s > 0 ? Math.cos(r) : 1);
    if (t < t0 || front < -0.3 || back > 3.4) return 0;
    const top = EDGE[0] + h * Math.cos(r) + Math.max(0, l / 2 - s) * Math.sin(r), need = Math.acos(clamp01((4.4 - top - 0.4) / STRIP)) * (180 / Math.PI), near = smooth((front + 0.3) / 1.6);
    const reach = Math.min(1, near), leave = 1 - smooth((back - 0.6) / 2.8); return need * reach * leave;
  };
  const swing = (t) => { const late = t - T1 - 0.45, sway = late > 0 ? 9 * Math.exp(-3.2 * late) * Math.sin(9 * late) * clamp01(late * 6) : 0; return f.dir([-(lift(t) + Math.max(-6, sway)), 0, 0]); };
  const settle = Math.min(L, T1 + 2.2), push = (t) => f.dir([0, 0, travel - l / 2 > 0 ? (travel - 0.2) * (t < T1 ? smooth((t - t0) / PUSH) : 1 - smooth((t - T1 - 0.15) / 0.9)) : 0]);
  const cool = T2 + 0.45 * (gone - T2);
  return {
    ...(itemOf(o).hot ? { [`${name}_hot`]: { scale: step([[0, SHOWN], [T2 + 0.15, HIDDEN], [gone, SHOWN]]) }, [`${name}_warm`]: { scale: step([[0, SHOWN], [cool, HIDDEN], [gone, SHOWN]]) } } : {}),
    [`${name}_item`]: { position: pos, rotation: rot, scale: step([[0, HIDDEN], [hid[0] || 0.0125, SHOWN], [hid[1], HIDDEN]]) },
    [`${name}_pusher`]: { position: [[0, [0, 0, 0]], ...keysOf(push, t0, Math.min(L, T1 + 1.1)), [L, [0, 0, 0]]] },
    [`${name}_${o.closing === 'flap' ? 'flap' : 'curtain'}`]: { rotation: [[0, [0, 0, 0]], ...keysOf(swing, t0, settle), [Math.min(L, settle + 0.1), [0, 0, 0]], [L, [0, 0, 0]]] },
  };
}

// ------------------------------------------------------------------ floor (K1)
// Covers the footprint, 3 px high, except the `holes` (cells where a port stands). The kerb follows every free edge.
// o: variant 'slabs' (stone slabs in an iron kerb), 'deck' (steel beams, sunk tread plates, open gratings over a pit) or
// 'brick' (a brick kerb round fired tiles); holes [[i, j], ...]; grates [[i, j], ...] cells with a grating; palette, seed;
// tone 'dark' for slate and black iron ('slabs' and 'deck').
export const FLOOR = 3;
// a cut stone: one flat tone, a lit edge, and at most one chip or crack. No strokes: they read as wood
const stone = (level, seed) => ({ paint(c) {
  const s = new Face(c.w, c.h, `stone:${level + (c.face === 'up' ? 0.3 : 0)}`), r = (k) => hsh(seed, k, 9);
  s.shr(0, 0, s.w, 1, 0.7); if (c.face === 'up') s.shr(0, 1, 1, s.h - 1, 0.4).shr(0, s.h - 1, s.w, 1, -0.6).shr(s.w - 1, 1, 1, s.h - 2, -0.6);
  if (c.face === 'up' && s.w > 4 && s.h > 4) {
    if (r(1) < 0.5) { const x = r(2) < 0.5 ? 0 : s.w - 2, y = r(3) < 0.5 ? 0 : s.h - 2; s.shr(x, y, 2, 2, -0.9); }
    if (r(4) < 0.15) { let x = 2 + Math.floor(r(5) * (s.w - 4)); for (let y = 0; y < Math.min(s.h - 1, 5); y++) { s.sh(x, y, -1.1); if (y % 2) { x += r(6) < 0.5 ? 1 : -1; s.sh(x, y, -1.1); } } }
    if (r(7) < 0.6) s.shr(2 + Math.floor(r(8) * (s.w - 6)), 2 + Math.floor(r(9) * (s.h - 4)), 3, 1, r(8) < 0.5 ? 0.4 : -0.4);
  }
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.put(x, y, rgb(s.at(x, y)));
} });
export const floor = define('floor', (b, name, o = {}) => {
  const [w, d] = b.meta.footprint, holes = new Set((o.holes || []).map(String)), grates = new Set((o.grates || []).map(String)), seed = o.seed || 1, has = (i, j) => i >= 0 && j >= 0 && i < w && j < d && !holes.has(`${i},${j}`);
  const X = (i) => (i - w / 2) * 16, Z = (j) => (j - d / 2) * 16, E = 0.02; let n = 0;
  const put = (from, to, mat, more) => b.box(`${name}#${++n}`, from, to, mat, more), D = o.tone === 'dark' ? 1 : 0, K = { slabs: 2.4, deck: 2, brick: 5 }[o.variant || 'slabs'];
  if (!K) throw new Error(`${name}: no floor called ${o.variant}`);
  if (o.tone && (o.tone !== 'dark' || o.variant === 'brick')) throw new Error(`${name}: the only tone is 'dark', for slabs and deck`);
  // runs of free edge, [side, line, start, end]
  const runs = [];
  for (const [side, di, dj] of [['north', 0, -1], ['south', 0, 1], ['west', -1, 0], ['east', 1, 0]]) {
    const across = side === 'north' || side === 'south', [A, B] = across ? [d, w] : [w, d];
    for (let q = 0; q < A; q++) for (let t = 0, from = null; t <= B; t++) { const [i, j] = across ? [t, q] : [q, t], free = t < B && has(i, j) && !has(i + di, j + dj); if (free && from === null) from = t; if (!free && from !== null) { runs.push({ side, across, q, from, to: t }); from = null; } }
  }
  const kerb = (r) => {
    const line = r.across ? Z(r.q + (r.side === 'south' ? 1 : 0)) : X(r.q + (r.side === 'east' ? 1 : 0)), into = r.side === 'south' || r.side === 'east' ? -1 : 1, at = r.across ? X : Z;
    // the runs along x own the corners; a run along z stops at the kerb it meets
    const meets = (t, step) => { const inside = has(r.q, step < 0 ? t : t - 1) && !has(r.q, step < 0 ? t - 1 : t); return !r.across && inside; };
    const a = at(r.from) + (meets(r.from, -1) ? K : 0), z = at(r.to) - (meets(r.to, 1) ? K : 0);
    return (u0, u1, v0, v1, y0, y1) => { const [p, q] = [line + into * v0, line + into * v1]; return r.across ? [[Math.max(a, a + u0), y0, Math.min(p, q)], [Math.min(z, a + u1), y1, Math.max(p, q)]] : [[Math.min(p, q), y0, Math.max(a, a + u0)], [Math.max(p, q), y1, Math.min(z, a + u1)]]; };
  };
  runs.forEach((r, ri) => {
    const at = kerb(r), L = (r.to - r.from) * 16;
    if (o.variant === 'brick') { const [f, t] = at(0, L, 0, K, 0, FLOOR); brick(b, `${name}_kerb${ri}`, { from: f, to: t, palette: o.palette || 'red', seed: seed + ri }); return; }
    if (o.variant === 'deck') { // a steel beam seen from the side: two flanges, a web set back with its stiffeners
      put(...at(0, L, 0, K, 0, 0.8), metal('gm', 3.5 - D)); put(...at(0, L, 0, K, 2.2, FLOOR), metal('gm', 4 - D, rivets(4)));
      put(...at(0, L, 0.9, K - E, 0.8, 2.2), metal('gm', 1.5 - D * 0.5, (s, face) => { if (face !== 'up' && face !== 'down') for (let x = 7; x < s.w - 1; x += 8) s.shr(x, 0, 1, s.h, 2.2).shr(x + 1, 0, 1, s.h, -0.8); }));
      return;
    }
    put(...at(0, L, 0, K, 0, FLOOR), metal('gm', 3.5 - D * 1.3, (s, face) => { if (face === 'up' || face === 'down') return rivets(8)(s); for (let x = 7; x < s.w - 1; x += 8) s.shr(x, 0, 1, s.h, -1.5).shr(x + 1, 0, 1, s.h, 0.5); }));
  });
  const corner = (i, j, x, z) => { if (!has(i, j)) return; const c = 4, X0 = X(i) + (x ? 16 - c : 0), Z0 = Z(j) + (z ? 16 - c : 0), g = o.variant === 'brick' ? 0 : E; put([X0 + (x ? 0 : g), 0, Z0 + (z ? 0 : g)].map((v, k) => (k === 1 ? 0 : v)), [X0 + c - (x ? g : 0), FLOOR + 0.5, Z0 + c - (z ? g : 0)], metal('st', 3.5 - D, (s, f) => { if (f === 'up') bolt(s, 1, 1).rect(2, 2, 1, 1, 'st:2'); })); };
  if (o.variant !== 'brick') { corner(0, 0, 0, 0); corner(w - 1, 0, 1, 0); corner(0, d - 1, 0, 1); corner(w - 1, d - 1, 1, 1); }
  for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) {
    if (!has(i, j)) continue;
    const x0 = X(i) + (has(i - 1, j) ? 0 : K), x1 = X(i + 1) - (has(i + 1, j) ? 0 : K), z0 = Z(j) + (has(i, j - 1) ? 0 : K), z1 = Z(j + 1) - (has(i, j + 1) ? 0 : K), r = (k) => hsh(i * 7 + k, j * 13 + 1, seed);
    // cells side by side along x with the same edges share the plate under them, and the beam across them on a deck
    const same = (a, c) => has(c, j) && has(a, j - 1) === has(c, j - 1) && has(a, j + 1) === has(c, j + 1) && grates.has(`${a},${j}`) === grates.has(`${c},${j}`), first = !same(i, i - 1);
    let e = i; while (same(e, e + 1)) e++; const xe = X(e + 1) - (has(e + 1, j) ? 0 : K);
    if (o.variant === 'deck') {
      const grate = grates.has(`${i},${j}`);
      if (first) {
        put([x0, 0, z0], [xe, grate ? 0.6 : 1.4, z1], metal('gm', 0.5), { hide: ['down'] });
        if (grate) { // bars over a real pit
          const count = Math.round((z1 - z0) / 2.6), step = (z1 - z0) / count;
          for (let q = 0; q < count; q++) put([x0, 1.4, z0 + q * step + 0.5], [xe, FLOOR - E, z0 + q * step + 1.9], metal('st', 3 - D), { hide: ['down'] });
          for (let q = i; q <= e; q++) put([X(q) + 7.3, 0.6, z0], [X(q) + 8.7, 2.2, z1], metal('gm', 2.5), { hide: ['down'] });
        } else put([x0, 1.4, (z0 + z1) / 2 - 0.9], [xe, FLOOR - E, (z0 + z1) / 2 + 0.9], metal('gm', 3.5 - D, rivets(5)), { hide: ['down'] });
      }
      if (grate) continue;
      const seam = r(2) < 0.5 ? 0.5 + (r(3) < 0.5 ? -0.13 : 0.13) : 0, alt = r(4) < 0.4;
      put([x0 + 0.35, 1.4, z0 + 0.35], [x1 - 0.35, FLOOR - 0.35 - (alt ? 0 : 0.25), z1 - 0.35], metal('st', 2 - D * 0.8 + (alt ? 0.6 : 0), (s, f) => {
        if (f !== 'up') return; const cut = seam ? Math.round(s.w * seam) : -9;
        for (let y = 2; y < s.h - 2; y++) for (let x = 2; x < s.w - 2; x++) if (y % 3 === 0 && (x + (y % 2) * 2) % 4 < 2 && Math.abs(x - cut) > 1) s.sh(x, y, 1.2);
        if (seam) s.shr(cut, 0, 1, s.h, -2).shr(cut + 1, 0, s.w - cut - 1, s.h, 0.35);
        for (const [x, y] of [[1, 1], [s.w - 2, 1], [1, s.h - 2], [s.w - 2, s.h - 2]]) bolt(s, x, y);
      }), { hide: ['down'] });
      continue;
    }
    if (first) put([x0, 0, z0], [xe, 1.6, z1], { paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.put(x, y, rgb(`gm:${[0, 1, 1, 2][Math.floor(hsh(x >> 1, y, seed + 17) * 4)]}`)); } }, { hide: ['down'] });
    if (o.variant === 'brick') {
      const nx = Math.max(1, Math.round((x1 - x0) / 5.4)), nz = Math.max(1, Math.round((z1 - z0) / 5.4)), sx = (x1 - x0) / nx, sz = (z1 - z0) / nz;
      for (let p = 0; p < nx; p++) for (let q = 0; q < nz; q++) { const h = hsh(p + i * 9, q + j * 9, seed + 4); put([x0 + p * sx + 0.3, 1.6, z0 + q * sz + 0.3], [x0 + (p + 1) * sx - 0.3, FLOOR - (h < 0.3 ? 0.5 : h < 0.65 ? 0.25 : 0.02), z0 + (q + 1) * sz - 0.3], metal(h > 0.85 ? 'cu' : 'stone', h > 0.85 ? 2 : 0.8 + h * 1.6), { hide: ['down'] }); }
      continue;
    }
    // slabs of three sizes, each at its own height, with an open joint
    const lying = r(5) < 0.5, along = (u0, u1, v0, v1) => { const T = (u, a, z) => a + (z - a) * u; return lying ? [T(u0, x0, x1), T(v0, z0, z1), T(u1, x0, x1), T(v1, z0, z1)] : [T(v0, x0, x1), T(u0, z0, z1), T(v1, x0, x1), T(u1, z0, z1)]; }, a = r(6) < 0.5 ? 0.38 : 0.62;
    [along(0, 1, 0, 0.5), along(0, a, 0.5, 1), along(a, 1, 0.5, 1)].forEach(([p, q, t, v], k) => { const h = r(10 + k); put([p + 0.3, 1.6, q + 0.3], [t - 0.3, FLOOR - (h < 0.3 ? 0.8 : h < 0.6 ? 0.4 : 0), v - 0.3], stone((D ? 0.1 : 0.7) + h * (D ? 1.3 : 2), seed + i * 31 + j * 17 + k), { hide: ['down'] }); });
  }
});

// ------------------------------------------------------------------ pipes and what flows in them (M1)
// Every pipe says what it carries, where it comes from and where it goes: `carries`, `from`, `to` ('air' for an open end),
// `cause` (the bone or port whose work makes it flow). Copper with brass flanges carries steam, dark iron carries smoke or
// spent steam, blue enamel carries water or brine.
const carry = (b, name, o) => push(b, 'pipes', { name, carries: o.carries, from: o.from, to: o.to, cause: o.cause, ...(o.when ? { when: o.when } : {}), ...(o.clip ? { clips: [o.clip].flat() } : {}) });
const PIPE = { steam: ['cu', 3, 'br', 3.5], smoke: ['gm', 3, 'st', 3], water: ['bl', 3, 'st', 4] };
// Owner, 2026-12-24 (E8): a pipe that looks the same all along reads as wallpaper. It is made of lengths of sheet, 3 to 7 px, each
// with its own tone and a seam at its end; now and then a length is a newer one, or carries a riveted patch, and copper turns
// green where a flange sweats. The marks sit at the same place on every side, so they go round the pipe.
const VERDIGRIS = [98, 142, 122];
function lengths(lo, hi, seed) {
  const out = []; for (let a = Math.floor(lo), n = 0; a < hi; n++) { const h = (q) => hsh(n, q, seed), len = 3 + Math.floor(h(1) * 5), z = hi - a - len < 3 ? Math.ceil(hi) : a + len; out.push({ a, z, tone: [-0.7, 0, 0.9][(n + Math.floor(h(2) * 2)) % 3], patch: h(4) < 0.35 && z - a > 3, green: h(5) < 0.5 }); a = z; }
  return out;
}
const tube = (skin, level, k, f, t, seed, green) => ({ paint(c) {
  const list = lengths(f[k], t[k], seed), along = (x, y) => facePoint[c.face]((x + 0.5) / c.w, (y + 0.5) / c.h, f, t)[k], at = (v) => list.find((q) => v < q.z) || list.at(-1), across = k === 1 || (k === 2 && (c.face === 'up' || c.face === 'down')) ? (x) => x : (x, y) => y;
  const wide = Math.min(c.w, c.h), skinned = metal(skin, level, (s) => { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
    const v = along(x, y), q = at(v), last = q === list.at(-1), inside = v - q.a > 1 && q.z - v > 1.5;
    s.sh(x, y, q.tone + (!last && q.z - v < 1 ? -1.1 : v - q.a < 1 && q !== list[0] ? 0.6 : 0) + (q.patch && inside ? (wide > 2 && across(x, y) === 0 ? 1.8 : 0.9) : 0));
  } });
  skinned.paint(Object.assign(Object.create(c), { put(x, y, col) {
    const v = along(x, y), end = Math.min(v - f[k], t[k] - v), q = at(v), n = green && (end < 2.6 || (q.green && q.z - v < 2.6 && q !== list.at(-1))) && hsh(Math.floor(v / 2), across(x, y) >> 1, seed + 5) < 0.7, light = (col[0] + col[1] + col[2]) / 340;
    c.put(x, y, n ? col.map((w, i) => Math.round(w * 0.3 + VERDIGRIS[i] * light * 0.7)) : col);
  } }));
} });
const run = (put, p, q, r, skin, seed) => { // a round pipe as three crossed boxes
  const k = [0, 1, 2].findIndex((i) => Math.abs(p[i] - q[i]) > 1e-6), [u, v] = [0, 1, 2].filter((i) => i !== k);
  [[1, 0.46], [0.46, 1], [0.8, 0.8]].forEach(([a, c], n) => { const e = n * 0.01, f = [...p], t = [...q], lo = Math.min(p[k], q[k]) + e, hi = Math.max(p[k], q[k]) - e; f[k] = lo; t[k] = hi; f[u] -= r * a; t[u] = p[u] + r * a; f[v] -= r * c; t[v] = p[v] + r * c; put(f, t, tube(skin[0], skin[1], k, f, t, seed, skin[0] === 'cu'), { hide: [['west', 'east'], ['down', 'up'], ['north', 'south']][k] }); });
};
const ring = (put, c, axis, r, thick, mat) => { const k = AXES.indexOf(axis), f = c.map((v, i) => v - (i === k ? thick / 2 : r)), t = c.map((v, i) => v + (i === k ? thick / 2 : r)); put(f, t, mat); };
// o: path [[x, y, z], ...] with right angles, r (half width, 1.5), carries, from, to, cause, clear [[x, y, z], ...]:
// where a valve sits, so no flange is drawn inside it. Flanges at both ends and every 12 px
export const pipe = define('pipe', (b, name, o) => {
  const { path, r = 1.5 } = o, skin = PIPE[o.carries] || PIPE.steam, flange = metal(skin[2], skin[3], (s) => { if (s.w > 3 && s.h > 3) for (const [x, y] of [[0, 0], [s.w - 1, 0], [0, s.h - 1], [s.w - 1, s.h - 1]]) s.sh(x, y, 1.5); }); let n = 0;
  const put = (f, t, mat, more) => b.box(`${name}#${++n}`, f, t, mat, more);
  path.slice(1).forEach((q, i) => {
    const p = path[i], k = [0, 1, 2].findIndex((a) => Math.abs(p[a] - q[a]) > 1e-6), s = Math.sign(q[k] - p[k]), L = Math.abs(q[k] - p[k]), at = (d) => p.map((v, a) => (a === k ? v + s * d : v)), first = i === 0, last = i === path.length - 2;
    run(put, at(0), at(L), r - i * 0.02, skin, key(name) + i); // a hair thinner each time: no face shared at a bend
    const marks = [...(first ? [0.6] : []), ...(last ? [L - 0.6] : [])]; for (let d = 12; d < L - 6; d += 12) if (!(o.clear || []).some((c) => Math.hypot(...at(d).map((v, a) => v - c[a])) < r + 3.5)) marks.push(d);
    for (const d of marks) ring(put, at(d), AXES[k], r + 0.9, 1.2, flange);
    if (!last) { const R = r + 0.55 - (i % 3) * 0.03; ring(put, q, AXES[k], R, R * 2, metal(skin[0], skin[1] + 0.5)); }
  });
  carry(b, name, o);
});
// An open end that lets steam out: a foot bolted on what it empties, a pipe and a lid that the pressure lifts, so its
// use reads even when nothing comes out. o: at [x, z], y0, y1, r, carries, from, cause, when [[t0, t1], ...] of `clip`
export const exhaust = define('exhaust', (b, name, o) => {
  const { at: [x, z], y0, y1, r = 1.8 } = o, skin = PIPE[o.carries === 'steam' ? 'steam' : 'smoke'], f = framed(b, o.face || 'south', [x, 0, z]), R = r + 1; let n = 0;
  const put = (a, t, mat, more) => f.box(`${name}#${++n}`, a, t, mat, more), bolts = (s, face) => { if (face === 'up') for (const [q, y] of [[0, 0], [s.w - 1, 0], [0, s.h - 1], [s.w - 1, s.h - 1]]) s.px(q, y, 'st:5'); };
  put([-R - 0.7, y0, -R - 0.7], [R + 0.7, y0 + 1.2, R + 0.7], metal('gm', 3.5, bolts)); put([-R + 0.1, y0 + 1.2, -R + 0.1], [R - 0.1, y0 + 2.4, R - 0.1], metal(skin[2], skin[3]));
  run(put, [0, y0 + 2.4, 0], [0, y1 - 2.4, 0], r, skin, key(name));
  for (let y = y0 + 9; y < y1 - 6; y += 8) ring(put, [0, y, 0], 'y', r + 0.6, 1, metal(skin[2], skin[3]));
  // a real mouth: four lips round a hole
  put([-r, y1 - 2.4, -r], [r, y1 - 1.8, r], dark);
  for (const [a, t] of [[[-R, y1 - 2.4, R - 1.1], [R, y1, R]], [[-R, y1 - 2.4, -R], [R, y1, -R + 1.1]], [[-R, y1 - 2.4, -R + 1.1], [-R + 1.1, y1, R - 1.1]], [[R - 1.1, y1 - 2.4, -R + 1.1], [R, y1, R - 1.1]]]) put(a, t, metal(skin[2], skin[3]));
  put([-1, y1 - 1.2, -R - 1], [1, y1 + 0.6, -R], metal('st', 4));
  f.group(`${name}_lid`, [0, y1 + 0.5, -R - 0.4], () => { f.box(`${name}_lid#1`, [-R - 0.3, y1, -R - 0.4], [R + 0.3, y1 + 1, R + 0.5], metal('st', 4, bolts)); f.box(`${name}_lid#2`, [-0.9, y1 + 1, -0.9], [0.9, y1 + 2, 0.9], metal('br', 4)); f.box(`${name}_lid#3`, [-0.8, y1 + 0.1, -R - 2.6], [0.8, y1 + 1.7, -R - 1], metal('gm', 4)); });
  declare(b, 'joints', { [`${name}_lid`]: { type: 'revolute', axis: f.axis('x') } });
  allow(b, { a: `${name}_lid*`, check: 'thin', why: 'a lid that steam lifts, not a driving part' });
  carry(b, name, { carries: 'steam', to: 'air', ...o });
  const clips = [o.clip || 'working'].flat();
  push(b, 'fx', { id: `${name}_steam`, kind: 'steam', at: f.to([0, y1 + 0.6, R + 1.3]), anims: clips, when: o.when, rise: 22, spread: 1.2, life: 0.9, count: 9, size: 0.95 });
});
export const exhaustTracks = (b, name, o, L) => {
  const f = framed(b, o.face || 'south', [0, 0, 0]), open = (t) => { let k = 0; for (const [a, z] of o.when) k = Math.max(k, clamp01((t - a + 0.1) / 0.15) * (1 - smooth((t - z - 0.2) / 0.35))); return k * (52 + 5 * Math.sin(t * 38)); };
  return { [`${name}_lid`]: { rotation: keysOf((t) => f.dir([-open(t), 0, 0]), 0, L) } };
};
// A stop valve with a hand wheel, on a pipe that runs along x or z of the part. o: at (centre of the pipe), pipe (its name),
// face (the wheel's side), r, wheel (half its width, r + 2.4), stem (0: how much further out the wheel stands, on a longer
// spindle, when the pipe is out of sight). Animate `<name>_wheel` only if it opens in the clip, and then waive its `thin` warning
export const valve = define('valve', (b, name, o) => {
  const f = framed(b, o.face, o.at), r = o.r || 1.5, B = r + 1.3, W = o.wheel || r + 2.4, z = B + 1.8 + (o.stem || 0);
  f.box(`${name}#1`, [-B, -B, -B], [B, B, B], metal('br', 3, rivets(3))); for (const s of [-1, 1]) f.box(`${name}#${s > 0 ? 3 : 2}`, [s * B, -r - 0.9, -r - 0.9], [s * (B + 1.2), r + 0.9, r + 0.9], metal('br', 4));
  f.box(`${name}#4`, [-1.6, -1.6, B], [1.6, 1.6, B + 1], metal('gm', 3));
  f.group(`${name}_wheel`, [0, 0, o.stem ? B + 1 : z], () => { // a long spindle turns in the body, not at the wheel
    f.box(`${name}_wheel#1`, [-1, -1, B + 0.6], [1, 1, z + 1.4], metal('st', 5));
    const red = metal('rd', 3.5); [[-W, W - 1.5, W, W], [-W, -W, W, -W + 1.5], [-W, -W + 1.5, -W + 1.5, W - 1.5], [W - 1.5, -W + 1.5, W, W - 1.5]].forEach(([a, c, d, e], i) => f.box(`${name}_wheel#${2 + i}`, [a + (i < 2 ? 1 : 0), c, z - 0.5], [d - (i < 2 ? 1 : 0), e, z + 1], red));
    if (W > 3) { f.box(`${name}_wheel#6`, [-W + 1.5, -0.6, z - 0.2], [W - 1.5, 0.6, z + 0.7], red); f.box(`${name}_wheel#7`, [-0.6, -W + 1.5, z - 0.19], [0.6, W - 1.5, z + 0.69], red); } // a small wheel has no room for spokes
  });
  declare(b, 'joints', { [`${name}_wheel`]: { type: 'revolute', axis: f.axis('z') } });
  allow(b, { a: `${name}#*`, b: `${o.pipe}#*`, check: 'overlap', why: 'the pipe runs through the valve' });
  push(b, 'contacts', { a: `${name}_wheel#1`, b: `${name}#*`, why: 'the stem turns in the body' });
});
// The wheel opens in the 0.4 s before each [t0, t1] the liquid runs, and closes in the 0.5 s after it
export const valveTracks = (b, name, o, L, spans, turn = 270) => ({ [`${name}_wheel`]: { rotation: keysOf((t) => framed(b, o.face, [0, 0, 0]).dir([0, 0, turn * spans.reduce((k, [a, z]) => Math.max(k, Math.min(smooth((t - a + 0.4) / 0.4), 1 - smooth((t - z) / 0.5))), 0)]), 0, L) } });
// A round dial with a needle. o: at (centre of its back, on a wall), face
export const gauge = define('gauge', (b, name, o) => {
  const f = framed(b, o.face, o.at);
  f.box(`${name}#1`, [-4, -2.5, 0], [4, 2.5, 2.2], metal('br', 3.5)); f.box(`${name}#2`, [-2.5, -4, 0.01], [2.5, 4, 2.19], metal('br', 3.5)); f.box(`${name}#3`, [-3.4, -3.4, 0.02], [3.4, 3.4, 2.18], metal('br', 4));
  f.box(`${name}#4`, [-3, -3, 2.1], [3, 3, 2.5], { paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const u = x - (c.w - 1) / 2, v = (c.h - 1) / 2 - y, q = Math.hypot(u, v); c.put(x, y, rgb(u > 2 && v > -1.5 ? 'rd:3.5' : v < -2 ? 'iv:3.5' : 'iv:5.5')); } } });
  f.group(`${name}_needle`, [0, -0.6, 2.6], () => { f.box(`${name}_needle#1`, [-0.4, -1.2, 2.5], [0.4, 2.3, 2.9], metal('dk', 2)); f.box(`${name}_needle#2`, [-0.8, -1.4, 2.51], [0.8, 0.2, 3.1], metal('br', 5)); });
  declare(b, 'joints', { [`${name}_needle`]: { type: 'revolute', axis: f.axis('z') } });
  allow(b, { a: `${name}_needle#*`, check: 'thin', why: 'a needle' });
});
// needle of a gauge: value(t) from 0 (empty) to 1 (red)
export const gaugeTracks = (b, name, o, L, value) => ({ [`${name}_needle`]: { rotation: keysOf((t) => framed(b, o.face, [0, 0, 0]).dir([0, 0, 110 - 200 * clamp01(value(t))]), 0, L) } });
// A caged work lamp, lit while `<name>_light` has its full size. o: at (centre of its back), face, colour 'amber' | 'red' | 'white'
const LIGHT = { amber: ['#c9701c', '#f7b04a', '#ffe9ae'], red: ['#8a1f1f', '#e2503a', '#ffb08e'], white: ['#9fb0b8', '#dfeaea', '#ffffff'] };
export const lamp = define('lamp', (b, name, o) => {
  const f = framed(b, o.face, o.at), L = LIGHT[o.colour || 'amber'];
  f.box(`${name}#1`, [-2.8, -3.2, 0], [2.8, 3.2, 1], metal('gm', 4, rivets(4))); f.box(`${name}#2`, [-2, -2.2, 1], [2, 2.2, 1.6], metal('st', 3));
  f.box(`${name}#3`, [-1.4, -1.7, 1.6], [1.4, 1.7, 4], { paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.put(x, y, hexRgb(L[0]).map((v) => v * (y ? 0.36 : 0.5))); } });
  f.box(`${name}#4`, [-2.2, 1.7, 1.6], [2.2, 2.5, 4.9], metal('st', 4)); f.box(`${name}#5`, [-2.2, -2.5, 1.6], [2.2, -1.7, 4.9], metal('st', 3));
  f.box(`${name}#6`, [-0.45, -1.7, 4.1], [0.45, 1.7, 4.9], metal('st', 4));
  f.group(`${name}_light`, [0, 0, 2.8], () => f.box(`${name}_glass`, [-1.46, -1.7, 1.62], [1.46, 1.7, 4.06], { paint(c) { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) { const col = hexRgb(L[y === 0 ? 1 : (x + y) % 3 ? 1 : 2]); c.put(x, y, col); c.glow(x, y, col); } } }, { hide: ['up', 'down', 'north'] }));
  declare(b, 'joints', { [`${name}_light`]: { type: 'free', light: true, drawing: true, why: 'the light of the lamp, on or off' } });
});
// lit [[t0, t1], ...]
export const lampTracks = (name, L, lit) => { const on = (t) => lit.some(([a, z]) => t >= a && t < z), keys = [[0, on(0) ? SHOWN : HIDDEN]]; for (const t of [...new Set(lit.flat())].filter((q) => q > 0 && q < L).sort((p, q) => p - q)) keys.push([t - 0.0125, keys.at(-1)[1]], [t, on(t) ? SHOWN : HIDDEN]); keys.push([L, keys.at(-1)[1]]); return { [`${name}_light`]: { scale: keys } }; };

// ------------------------------------------------------------------ chimney (K5)
// o: at [x, z], y0, y1 (top of the head), w (8), palette, top 'crown' | 'cowl' | 'pot', door (face of the cleaning door),
// from (what it empties), cause (the fire: a port or a bone), foot (default true: a wider base course), when [[t0, t1], ...] if the fire is not lit all the time
export const chimney = define('chimney', (b, name, o) => {
  const { at: [x, z], y0, y1, w = 8, palette = 'orange', top = 'crown' } = o, sq = (g, a, c) => ({ from: [x - w / 2 - g, a, z - w / 2 - g], to: [x + w / 2 + g, c, z + w / 2 + g] }), H = { crown: 7.8, cowl: 9.4, pot: 8 }[top], yb = y1 - H, seed = o.seed || 1, black = [[x, y1, z, 15]];
  if (!H) throw new Error(`${name}: no chimney top called ${top}`);
  const box = (id, { from, to }, mat, more) => b.box(`${name}_${id}`, from, to, mat, more), ringOf = (id, g, t, a, c, mat, inner = mat) => { const { from: [X0, , Z0], to: [X1, , Z1] } = sq(g, a, c); let n = 0; const p = (f, q, side) => b.box(`${name}_${id}#${++n}`, f, q, { paint: (k) => (k.face === side ? inner : mat).paint(k) }); p([X0, a, Z1 - t], [X1, c, Z1], 'north'); p([X0, a, Z0], [X1, c, Z0 + t], 'south'); p([X0, a, Z0 + t], [X0 + t, c, Z1 - t], 'east'); p([X1 - t, a, Z0 + t], [X1, c, Z1 - t], 'west'); };
  const base = o.foot === false ? y0 : y0 + 6;
  if (base > y0) { brick(b, `${name}_foot`, { ...sq(1.5, y0, base - 0.8), palette, seed: seed + 1 }); box('sill', sq(2, base - 0.8, base + 0.4), metal('gm', 3.5, rivets(4))); }
  brick(b, `${name}_body`, { ...sq(0, base + (base > y0 ? 0.4 : 0), yb), palette, seed, soot: black });
  const strap = metal('gm', 3.5, rivets(4)), tall = yb - base, DOOR = 8; let bands = o.bands ?? Math.max(0, Math.round(tall / 16)), low = base;
  if (o.door && tall < DOOR + 0.5) throw new Error(`${name}: ${tall.toFixed(1)} px of brickwork is too short for a door (at least ${DOOR + 0.5})`);
  // a band has the depth of the door: when the first one would cross it, all of them share the wall above the door
  if (o.door && bands && tall / (bands + 1) - 0.8 <= DOOR) { low = base + DOOR; bands = Math.max(0, Math.min(bands, Math.floor((yb - low) / 2.4) - 1)); }
  for (let i = 1; i <= bands; i++) { const y = low + ((yb - low) * i) / (bands + 1); box(`band${i}`, sq(0.5, y - 0.8, y + 0.8), strap); }
  if (bands) allow(b, { a: `${name}_band*`, b: `${name}_body#*`, check: 'overlap', why: 'an iron band round the brickwork' });
  if (o.door) { const f = framed(b, o.door, [x, base + 5, z]), D = w / 2; f.box(`${name}_door#1`, [-2.6, -3, D - 0.4], [2.6, 3, D + 0.5], metal('gm', 4, (s, q) => { if (q !== 'up' && q !== 'down') s.shr(1, 2, s.w - 2, 1, -2).shr(1, 4, s.w - 2, 1, -2); })); f.box(`${name}_door#2`, [1.2, -0.8, D + 0.5], [2, 0.8, D + 1.3], metal('br', 5)); for (const y of [-2, 2]) f.box(`${name}_door#${y > 0 ? 4 : 3}`, [-3.4, y - 0.5, D - 0.3], [-2, y + 0.5, D + 0.9], metal('st', 4)); }
  const soot = metal('gm', 0.6), t = w / 2 - 2;
  let mouth = y1;
  if (top === 'crown') { // the brick steps out twice, then a stone ring
    brick(b, `${name}_step1`, { ...sq(1, yb, yb + 3), palette, seed: seed + 2, soot: black, hide: [] });
    brick(b, `${name}_step2`, { ...sq(2, yb + 3, yb + 6), palette, seed: seed + 3, soot: black, hollow: t + 2, hide: [] });
    box('hole', sq(0.2 - t, yb + 3, yb + 3.4), dark); ringOf('rim', 2.6, t + 1.3, yb + 6, y1, metal('stone', 2.4), soot);
  } else if (top === 'cowl') { // an iron collar, four legs and a lid: rain stays out, smoke leaves on the sides
    box('collar#1', sq(0.9, yb, yb + 1.4), metal('gm', 4, rivets(3))); ringOf('collar_top', 0.5, 1.4, yb + 1.4, yb + 3, metal('st', 3), soot); box('hole', sq(-0.9, yb + 1.4, yb + 1.7), dark);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(`${name}_leg${sx}${sz}`, [x + sx * (w / 2 - 0.3) - 0.8, yb + 3, z + sz * (w / 2 - 0.3) - 0.8], [x + sx * (w / 2 - 0.3) + 0.8, yb + 6, z + sz * (w / 2 - 0.3) + 0.8], metal('gm', 4));
    box('lid#1', sq(1.8, yb + 6, yb + 7.2), metal('gm', 4, rivets(4))); box('lid#2', sq(-0.6, yb + 7.2, yb + 8.4), metal('gm', 4.5)); box('lid#3', sq(-w / 2 + 1, yb + 8.4, y1), metal('br', 4)); mouth = yb + 4.5;
  } else { // a fired pot on a stone slab, round and hollow
    box('slab', sq(1.6, yb, yb + 1.8), metal('stone', 3)); let n = 0;
    const tube = (r, th, a, c, mat, shut = ['down']) => { const half = r * Math.tan(Math.PI / 8); for (let i = 0; i < 8; i++) { const ang = i * 45; b.box(`${name}_pot#${++n}`, [x - half, a + (i % 2) * 0.01, z + r - th], [x + half, c - (i % 2) * 0.01, z + r], { paint: (k) => (k.face === 'north' ? soot : mat).paint(k) }, { hide: ['east', 'west', ...shut], ...(ang ? { origin: [x, a, z], rotation: [0, ang, 0] } : {}) }); } };
    const R = w / 2 - 0.4; b.box(`${name}_pot_hole`, [x - R * 0.7, yb + 1.8, z - R * 0.7], [x + R * 0.7, yb + 2.2, z + R * 0.7], dark); tube(R, 1.1, yb + 1.8, y1 - 1.4, metal('cu', 3)); tube(R + 0.7, 1.6, y1 - 1.6, y1, metal('cu', 4), []);
  }
  carry(b, name, { carries: 'smoke', from: o.from, to: 'air', cause: o.cause, when: o.when });
  const smoke = { kind: 'smoke', anims: ['working'], rise: 46, spread: 3, drift: 8, size: 1.6, count: 13, life: 3.4, ...(o.when ? { when: o.when } : {}) }, side = w / 2 + 3;
  if (top === 'cowl') for (const s of [-1, 1]) push(b, 'fx', { ...smoke, id: `${name}_smoke${s}`, at: [x + s * side, mouth, z], drift: s * 8, spread: 2, size: 1.2, count: 8 });
  else push(b, 'fx', { ...smoke, id: `${name}_smoke`, at: [x, mouth, z] });
});

// ------------------------------------------------------------------ frames and panels
// An iron portal: two posts and a beam, with feet, gussets and rivets. o: from, to (outer box, flat along x or z), post (3)
export const portal = define('portal', (b, name, o) => {
  const { from: [x0, y0, z0], to: [x1, y1, z1], post = 3 } = o, alongX = x1 - x0 > z1 - z0, [a0, a1, c0, c1] = alongX ? [x0, x1, z0, z1] : [z0, z1, x0, x1], P = (a, y, c) => (alongX ? [a, y, c] : [c, y, a]), iron = metal('gm', 3.5, (s, f) => { if (f === 'up' || f === 'down' || s.h < 8) return; for (const y of [2, s.h - 3]) bolt(s, s.w >> 1, y); s.shr(0, s.h >> 1, s.w, 1, -1.5).shr(0, (s.h >> 1) + 1, s.w, 1, 0.5); }); let n = 0;
  const put = (f, t, mat) => b.box(`${name}#${++n}`, f.map((v, i) => Math.min(v, t[i])), t.map((v, i) => Math.max(v, f[i])), mat);
  for (const [a, s] of [[a0, 1], [a1, -1]]) {
    put(P(a, y0 + 1.6, c0), P(a + s * post, y1 - post, c1), iron); put(P(a, y0, c0 - 0.01), P(a + s * (post + 1.4), y0 + 1.6, c1 + 0.01), metal('gm', 4, rivets(3)));
    put(P(a + s * post, y1 - post - 2.6, c0 + 0.4), P(a + s * (post + 1.4), y1 - post, c1 - 0.4), metal('gm', 4)); put(P(a + s * (post + 1.4), y1 - post - 1.3, c0 + 0.41), P(a + s * (post + 2.8), y1 - post, c1 - 0.41), metal('gm', 4));
  }
  put(P(a0 - 0.01, y1 - post, c0 - 0.4), P(a1 + 0.01, y1, c1 + 0.4), metal('gm', 4, plated(8)));
});
// A raised enamel panel with a riveted edge. o: from, to, face (its front), ramp 'iv' | 'or' | 'bl' | 'gm'. Orange and blue mark exits and entries: a plain panel is ivory
export const panel = define('panel', (b, name, o) => {
  const k = { east: 0, west: 0, up: 1, down: 1, north: 2, south: 2 }[o.face], out = o.face === 'east' || o.face === 'south' || o.face === 'up', f = [...o.from], t = [...o.to], mid = out ? t[k] - 0.8 : f[k] + 0.8, ef = [...f], et = [...t];
  if (out) t[k] = mid; else f[k] = mid; [0, 1, 2].filter((i) => i !== k).forEach((i) => { ef[i] += 1.2; et[i] -= 1.2; }); if (out) ef[k] = mid; else et[k] = mid;
  b.box(`${name}#1`, f, t, metal('gm', 3.5, (s, face) => { if (face === o.face) for (const [x, y] of [[0, 0], [s.w - 1, 0], [0, s.h - 1], [s.w - 1, s.h - 1]]) s.px(x, y, 'st:5'); }));
  b.box(`${name}#2`, ef, et, metal(o.ramp || 'iv', 4.5, (s, face) => { if (face === o.face && s.w > 7 && s.h > 5) { s.shr(1, s.h - 3, s.w - 2, 1, -1); s.shr(1, s.h - 2, s.w - 2, 1, 0.5); } }));
});
