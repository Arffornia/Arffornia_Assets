// The rules of the shared kit (docs/KIT.md, owner's K7 of 2026-12-23): what kept going wrong from one machine to the
// next, as checks. They run on a model whose meta says `kit: [...]` (tools/pix/kit.mjs writes it), and on any model with
// `node tools/lint/kit-report.mjs`.
import * as THREE from 'three';
import { Model } from '../da/kit.mjs';
import { readPng } from '../pix/png.mjs';
import { faceUv, hasBlock } from '../pix/blockpart.mjs';
import { brickAt, BRICKS, PARTS, port, portBox, shades, toneOf } from '../pix/kit.mjs';
import { PX, TOL, skeleton, poseAt, obbs, aabb, sat, stemOf } from './geom.mjs';

const glob = (pat) => new RegExp(`^${pat.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}$`);
const px = (blocks) => (blocks / PX).toFixed(1);
const at = (t) => `${t.toFixed(2)} s`;
const NORMAL = { north: [0, 0, -1], south: [0, 0, 1], west: [-1, 0, 0], east: [1, 0, 0], up: [0, 1, 0], down: [0, -1, 0] };
const PIPE_NAME = /(^|_)(pipe|vent|exhaust|duct|tube|flue|chimney|stack|riser|manifold)(?=(?:s|es)?(?:_|\d|#|-|$))|(^|_)(main|outlet|feed|branch|safety|ex)(s|es)?([_-]?\d+)?(?=#|$)|^(main|branch|feed)_(run|fl|elbow)|^(safety|ex)_(lip|mouth|elbow|box)/i;

function texels(json) {
  const url = json.textures?.[0]?.source || ''; if (!url.startsWith('data:image/png;base64,')) return null;
  const img = readPng(Buffer.from(url.slice(22), 'base64')), k = json.textures[0].width / json.resolution.width;
  return (f) => { const x0 = Math.round(Math.min(f.uv[0], f.uv[2]) * k), y0 = Math.round(Math.min(f.uv[1], f.uv[3]) * k), w = Math.round(Math.abs(f.uv[2] - f.uv[0]) * k), h = Math.round(Math.abs(f.uv[3] - f.uv[1]) * k); return { w, h, get: (x, y) => { const o = ((y0 + y) * img.w + x0 + x) * 4; return (img.data[o] << 16) | (img.data[o + 1] << 8) | img.data[o + 2]; } }; };
}
const drawn = (el) => Object.entries(el.faces || {}).filter(([, f]) => f && f.texture !== null && f.texture !== undefined && f.uv);

// onWaived(entry) is told of each entry of meta.lint.allow and meta.contacts that silenced something here, or that a part of
// the kit wrote itself: its author cannot remove it
export function lintKit(json, rules, only, onWaived = () => {}) {
  const meta = json.arffornia || {}, out = [], read = texels(json), parts = meta.kit || [];
  const add = (check, msg, names = [], extra = {}) => { if (!only || only.includes(check)) out.push({ check: `kit-${check}`, level: 'error', msg, parts: names, ...extra }); };
  const ctx = { json, meta, rules, add, onWaived, read, parts, sk: skeleton(json), made: new Set() };
  checkCopies(ctx); checkPorts(ctx); checkCutPorts(ctx); checkBrick(ctx); checkFloor(ctx); checkPipes(ctx); checkThrough(ctx); checkItems(ctx);
  return out;
}

// A part that says it comes from the kit is the part the kit makes: built again from its options, same cubes, same texels.
function checkCopies({ json, meta, add, read, parts, made, onWaived }) {
  if (!parts.length || !read) return;
  const { kit, ports, joints, lint, fx, masonry, pipes, contacts, sources, fires, ...own } = meta, b = new Model(json.name, own);
  for (const p of parts) { if (!PARTS[p.part]) { add('copy', `${p.name}: the kit has no part called ${p.part}.`); continue; } b.kitDepth = 1; try { PARTS[p.part](b, p.name, p.o); } catch (e) { add('copy', `the kit refuses ${p.part} ${e.message}.`, [p.name]); } }
  for (const c of b.meta.contacts || []) { const own = (meta.contacts || []).find((q) => q.a === c.a && q.b === c.b && q.why === c.why); if (own) onWaived(own); }
  const fresh = b.build().bbmodel, readFresh = texels(fresh), mine = new Map(json.elements.map((e) => [e.name, e])), same = (a, c) => (a || []).length === (c || []).length && (a || []).every((v, i) => Math.abs(v - c[i]) < 1e-3), wrong = new Map();
  for (const e of fresh.elements) {
    made.add(e.name); const m = mine.get(e.name), owner = parts.find((p) => e.name === p.name || e.name.startsWith(`${p.name}_`) || e.name.startsWith(`${p.name}#`) || e.name.startsWith(`port_${p.name}`))?.name || e.name;
    let why = !m ? 'is missing' : !same(m.from, e.from) || !same(m.to, e.to) || !same(m.rotation, e.rotation) || !same(m.origin, e.origin) ? 'was moved or resized' : null;
    if (!why) for (const [face, f] of drawn(e)) { const g = m.faces[face]; if (!g?.uv || g.texture === null) { why = `lost its ${face} face`; break; } const A = readFresh(f), B = read(g); let bad = A.w !== B.w || A.h !== B.h; for (let y = 0; y < A.h && !bad; y++) for (let x = 0; x < A.w && !bad; x++) bad = A.get(x, y) !== B.get(x, y); if (bad) { why = `was repainted on its ${face} face`; break; } }
    if (why && !wrong.has(owner)) wrong.set(owner, `${e.name} ${why}`);
  }
  const stems = new Set([...made].map(stemOf)), known = new Set();
  for (const e of json.elements) { if (stems.has(stemOf(e.name)) && (!made.has(e.name) || known.has(e.name))) add('copy', `${e.name} is not a cube the kit makes, but has the name of one. Give it a name of its own.`, [e.name]); known.add(e.name); }
  for (const [owner, why] of wrong) add('copy', `${owner} says it comes from the kit, but ${why}. Change its options, or the kit itself.`, [owner]);
}

// Ports are the blocks the player places (K2).
function checkPorts({ meta, add, parts }) {
  const made = new Set(parts.filter((p) => p.part === 'port' || p.part === 'itemExit').map((p) => p.name));
  for (const p of meta.ports || []) if (!made.has(p.id)) add('ports', `port ${p.id} (${p.kind}, ${p.face}) is not from the kit${p.block && hasBlock(p.block) ? `: it copies ${p.block} by hand` : ': it does not look like the block the player places'}. Use port() or itemExit().`, [`port_${p.id}`]);
}

// A port cut to its front: seen from the front it is the whole block, pixel for pixel; it is closed at the back; and
// nothing else stands in, or moves through, the part that is drawn.
function checkCutPorts({ json, meta, add, read, parts, sk }) {
  for (const { name, o } of parts.filter((p) => p.part === 'port' && p.o.depth !== undefined && p.o.depth !== 16)) {
    const { ports, kit, ...own } = meta, b = new Model('whole', { ...own, lint: {}, joints: {} }); try { port(b, name, { ...o, depth: 16 }); } catch { continue; } // refused: checkCopies says why
    const whole = b.build().bbmodel, readWhole = texels(whole), [lo, hi] = portBox({ meta }, o.face, o.cell, o.depth), k = NORMAL[o.face].findIndex((v) => v), s = NORMAL[o.face][k], [u, v] = [0, 1, 2].filter((i) => i !== k), front = s > 0 ? hi[k] : lo[k];
    const mine = json.elements.filter((e) => e.name.startsWith(`port_${name}#`)), over = (e, p) => p[u] > e.from[u] && p[u] < e.to[u] && p[v] > e.from[v] && p[v] < e.to[v];
    const seen = (list, get, p) => {
      const e = list.filter((q) => over(q, p) && q.faces[o.face]?.uv && q.faces[o.face].texture !== null).sort((q, r) => (s > 0 ? r.to[k] - q.to[k] : q.from[k] - r.from[k]))[0]; if (!e) return null;
      const t = get(e.faces[o.face]), [x, y] = faceUv[o.face](p, e.from, e.to); return t.get(Math.min(t.w - 1, Math.floor(x * t.w)), Math.min(t.h - 1, Math.floor(y * t.h)));
    };
    let wrong = 0, open = 0; const back = front - s * (o.depth - 0.3);
    for (let i = 0; i < 64; i++) for (let j = 0; j < 64; j++) {
      const p = [0, 0, 0]; p[u] = lo[u] + (i + 0.5) / 4; p[v] = lo[v] + (j + 0.5) / 4;
      if (read && seen(mine, read, p) !== seen(whole.elements, readWhole, p)) wrong++;
      if (!mine.some((e) => over(e, p) && back > e.from[k] && back < e.to[k])) open++;
    }
    if (wrong) add('ports', `port ${name}: ${((100 * wrong) / 4096).toFixed(1)}% of its front is not the block the player places.`, [name]);
    if (open) add('ports', `port ${name}: cut at ${o.depth} px, ${((100 * open) / 4096).toFixed(1)}% of it is open at the back, so the player sees through it.`, [name]);
    const box = { c: new THREE.Vector3(...lo.map((q, i) => ((q + hi[i]) / 2) * PX)), e: lo.map((q, i) => ((hi[i] - q) / 2) * PX), u: [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)] }, hits = new Map();
    for (const an of json.animations?.length ? json.animations : [null]) for (let i = 0, L = an?.length || 0; i <= L * 40; i++) {
      if (an) poseAt(sk, Math.min(i / 40, Math.max(0, L - 1e-6)), an.name); else sk.root.updateMatrixWorld(true);
      for (const q of obbs(sk)) { if (q.name.startsWith(`port_${name}#`) || Math.max(...q.e) < 0.1 * PX) continue; const pen = sat(q, box); if (pen > PX + TOL && pen > (hits.get(q.name)?.pen || 0)) hits.set(q.name, { pen, t: i / 40, clip: an?.name || 'rest' }); }
    }
    for (const [n, h] of hits) add('ports', `port ${name}: ${n} goes ${px(h.pen)} px into the ${o.depth} px that are drawn (${h.clip}, ${at(h.t)}).`, [name, n]);
  }
}

// One brick, one fired colour on all its faces, in its five shades; mortar where a corner is chipped (K3, K4, R8).
function checkBrick({ json, meta, add, read, made }) {
  if (!read) return;
  const walls = meta.masonry || [], owned = new Set();
  const family = (tone) => new Set(shades(tone).map((c) => parseInt(c.slice(1), 16)));
  for (const w of walls) {
    const mortar = family(BRICKS[w.palette || 'orange'].mortar), seen = new Map(), bad = new Set(), V = [w.from[0], w.to[0], w.from[2], w.to[2]];
    for (const el of json.elements.filter((e) => e.name.startsWith(`${w.name}#`))) {
      owned.add(el.name);
      const a = ((el.rotation?.[1] || 0) * Math.PI) / 180, turn = ([X, Y, Z]) => [X * Math.cos(a) + Z * Math.sin(a), Y, Z * Math.cos(a) - X * Math.sin(a)];
      for (const [face, f] of drawn(el)) {
        const t = read(f), n = turn(NORMAL[face]), proud = /#p(\d+)_(.+)$/.exec(el.name); // a brick that stands out is one cube
        for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) {
          const p0 = pointOn(face, (x + 0.5) / t.w, (y + 0.5) / t.h, el.from, el.to), q = a ? turn(p0.map((v, i) => v - el.origin[i])).map((v, i) => v + el.origin[i]) : p0;
          const o = [q[0] + n[0] * 0.1, q[2] + n[2] * 0.1]; if (w.hollow && !NORMAL[face][1] && Math.min(o[0] - V[0], V[1] - o[0], o[1] - V[2], V[3] - o[1]) > 0) continue; // the sooty inside of a flue
          const k = proud ? { id: `${proud[1]}:${proud[2]}`, tone: toneOf(w, Number(proud[1]), proud[2]) } : brickAt(w, q, n), id = k.joint ? 'joint' : k.id, col = t.get(x, y); if (!seen.has(id)) seen.set(id, k.joint ? mortar : family(k.tone)); if (!seen.get(id).has(col) && !mortar.has(col)) bad.add(id);
        }
      }
    }
    if (bad.size) add('brick', `${w.name}: ${bad.size} of ${seen.size - 1} bricks show a colour that is not theirs. A brick has the shades of one fired colour on all its faces.`, [w.name]);
  }
  // brickwork painted by hand: dark joints every 3 to 5 texels on a red or orange face
  const stems = new Map();
  for (const el of json.elements) {
    if (owned.has(el.name) || made.has(el.name) || el.name.startsWith('port_')) continue;
    for (const [face, f] of drawn(el)) {
      if (NORMAL[face][1]) continue; const t = read(f), g = courses(t); if (!g) continue;
      const s = stems.get(stemOf(el.name)) || { bricks: 0, mixed: 0 }; s.bricks += g.bricks; s.mixed += g.mixed; stems.set(stemOf(el.name), s);
    }
  }
  const list = [...stems].filter(([, s]) => s.bricks >= 4), sum = list.reduce((a, [, s]) => [a[0] + s.bricks, a[1] + s.mixed], [0, 0]);
  if (list.length) add('brick', `brick painted by hand on ${names(list.map(([n]) => n))}: ${Math.round((100 * sum[1]) / sum[0])}% of its ${sum[0]} bricks have several colours. Use brick(): its bricks keep their fired colour round the corners.`, list.map(([n]) => n));
}
const names = (list) => `${list.slice(0, 6).join(', ')}${list.length > 6 ? ` (+${list.length - 6})` : ''}`;
function courses(t) {
  if (t.w < 6 || t.h < 6) return null;
  const lum = (c) => 0.3 * (c >> 16) + 0.59 * ((c >> 8) & 255) + 0.11 * (c & 255), row = (y) => { let s = 0; for (let x = 0; x < t.w; x++) s += lum(t.get(x, y)); return s / t.w; }, rows = Array.from({ length: t.h }, (_, y) => row(y));
  let red = 0; for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) { const c = t.get(x, y); if ((c >> 16) > 1.6 * (c & 255) && (c >> 16) > 70) red++; }
  if (red < 0.4 * t.w * t.h) return null;
  for (const period of [3, 4, 5]) for (let ph = 0; ph < period; ph++) {
    const J = rows.filter((_, y) => y % period === ph), B = rows.filter((_, y) => y % period !== ph); if (J.length < 2) continue;
    const mean = B.reduce((a, v) => a + v, 0) / B.length; if (J.reduce((a, v) => a + v, 0) / J.length > 0.72 * mean || Math.max(...J) > 0.95 * mean) continue;
    // running bond: most courses have dark ends, and not above those of the next course
    const ends = []; for (let y0 = ph + 1; y0 + period - 1 <= t.h; y0 += period) { const e = new Set(); for (let x = 1; x < t.w - 1; x++) { let dark = true; for (let y = y0; y < y0 + period - 1; y++) dark &&= lum(t.get(x, y)) < mean * 0.62; if (dark) e.add(x); } ends.push(e); }
    const bond = ends.slice(1).filter((e, i) => e.size && e.size < t.w / 3 && ends[i].size && ![...e].some((x) => ends[i].has(x))).length; if (ends.length < 2 || bond < 0.5 * (ends.length - 1)) continue;
    // bricks: texels between joints; a brick is mixed when it holds more than one colour
    const cut = mean * 0.62, seen = new Set(); let bricks = 0, mixed = 0;
    for (let y = 0; y < t.h; y++) for (let x = 0; x < t.w; x++) {
      if (y % period === ph || seen.has(y * t.w + x) || lum(t.get(x, y)) < cut) continue;
      const stack = [[x, y]], cols = new Set(); let n = 0; seen.add(y * t.w + x);
      while (stack.length) { const [i, j] = stack.pop(); n++; cols.add(t.get(i, j)); for (const [a, b] of [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]]) if (a >= 0 && b >= 0 && a < t.w && b < t.h && b % period !== ph && !seen.has(b * t.w + a) && lum(t.get(a, b)) >= cut) { seen.add(b * t.w + a); stack.push([a, b]); } }
      if (n >= 3) { bricks++; if (cols.size > 1) mixed++; }
    }
    if (bricks >= 2) return { bricks, mixed };
  }
  return null;
}
const pointOn = (f, s, t, a, b) => ({ north: [b[0] - s * (b[0] - a[0]), b[1] - t * (b[1] - a[1]), a[2]], south: [a[0] + s * (b[0] - a[0]), b[1] - t * (b[1] - a[1]), b[2]], west: [a[0], b[1] - t * (b[1] - a[1]), a[2] + s * (b[2] - a[2])], east: [b[0], b[1] - t * (b[1] - a[1]), b[2] - s * (b[2] - a[2])], up: [a[0] + s * (b[0] - a[0]), b[1], a[2] + t * (b[2] - a[2])], down: [a[0] + s * (b[0] - a[0]), a[1], b[2] - t * (b[2] - a[2])] }[f]);

// The machine stands on a floor of the kit (K1).
function checkFloor({ json, meta, add, parts }) {
  if (meta.kind === 'scenery' || parts.some((p) => p.part === 'floor') || (meta.footprint || [1, 1]).reduce((a, v) => a * v, 1) < 2) return;
  const low = json.elements.filter((e) => e.from[1] < 0.1 && e.to[1] <= 5 && (e.to[0] - e.from[0]) * (e.to[2] - e.from[2]) > 64);
  add('floor', `no floor from the kit${low.length ? ` (today: ${names([...new Set(low.map((e) => stemOf(e.name)))])})` : ''}. Use floor(), with a hole where a port stands.`, low.map((e) => e.name));
}

// Every pipe says what it carries, from where to where, and why it flows; an open end lets something out when that happens (M1).
function checkPipes({ json, meta, add, sk, made, onWaived }) {
  const pipes = meta.pipes || [], known = (n) => pipes.some((p) => n === p.name || n.startsWith(`${p.name}_`)), stems = [...new Set(json.elements.map((e) => stemOf(e.name)))], ours = new Set([...made].map(stemOf)), allow = (meta.lint?.allow || []).filter((w) => w.check === 'kit-pipes'), waived = (n) => { const w = allow.find((q) => glob(q.a).test(n)); if (w) onWaived(w); return !!w; }, mute = stems.filter((n) => !n.startsWith('port_') && !ours.has(n) && PIPE_NAME.test(n) && !known(n) && !waived(n));
  if (mute.length) add('pipes', `${names(mute)}: nothing says what goes through, from where and why. Use pipe(), exhaust() or chimney(), or declare it in meta.pipes.`, mute);
  if (!pipes.length) return;
  const bones = new Set(sk.bones.keys()), rest = (() => { for (const g of sk.bones.values()) { const r = g.userData.rest; g.position.copy(r.p); g.rotation.copy(r.r); g.scale.copy(r.s); } sk.root.updateMatrixWorld(true); return obbs(sk); })();
  const of = (n) => rest.filter((o) => o.name === n || o.name.startsWith(`${n}#`) || o.name.startsWith(`${n}_`) || o.name.startsWith(`port_${n}`));
  for (const p of pipes) {
    const miss = ['carries', 'from', 'to', 'cause'].filter((k) => !p[k]); if (miss.length) { add('pipes', `pipe ${p.name} does not say its ${miss.join(', ')}.`, [p.name]); continue; }
    const mine = of(p.name), lost = (p.clips || []).filter((c) => !(json.animations || []).some((a) => a.name === c)); if (lost.length) add('pipes', `pipe ${p.name} works in the clip ${lost.join(', ')}, which the machine does not have.`, [p.name]);
    for (const end of ['from', 'to']) if (p[end] !== 'air' && !of(p[end]).some((o) => mine.some((m) => sat(o, m) >= -0.5 * PX))) add('pipes', `pipe ${p.name} does not touch ${p[end]}, where it says it ${end === 'from' ? 'starts' : 'ends'}.`, [p.name, p[end]]);
    const fire = (meta.fires || []).find((q) => q.name === p.cause);
    const movers = [...bones].filter((n) => n === p.cause || n.startsWith(`${p.cause}_`)), anims = (json.animations || []).filter((a) => (p.clips ? p.clips.includes(a.name) : /working/.test(a.name)));
    if (!movers.length && !fire) { add('pipes', `pipe ${p.name}: its cause ${p.cause} is not a moving part of the machine.`, [p.name]); continue; }
    if (p.to !== 'air' || !anims.length) continue;
    const box = mine.map(aabb), near = (f) => box.some((q) => f.at.every((v, k) => v * PX > q.min[k] - 4 * PX && v * PX < q.max[k] + 4 * PX)), fx = (meta.fx || []).filter(near);
    if (!fx.length) { add('pipes', `${p.name} opens to the air but nothing ever comes out of it.`, [p.name]); continue; }
    if (fire) { checkFire({ sk, add }, p, fire, anims); continue; }
    // what comes out does so while its cause is at work: the cause moves in the second before each puff
    // a pipe that says no moments flows all the time, so its cause has to work all the time
    for (const an of anims) for (const [t0] of p.when || Array.from({ length: Math.max(1, Math.floor(an.length)) }, (_, i) => [i + 1])) {
      const from = Math.max(0, t0 - 1), set = new Set(movers), idx = sk.elements.map((e, i) => i).filter((i) => { let n = sk.elements[i].obj.parent; while (n) { if (set.has(n.name)) return true; n = n.parent; } return false; });
      // against the pose at the start, not the sample before: a slow turn adds up
      poseAt(sk, from, an.name); const first = obbs(sk); let moved = 0; for (let t = from; t <= Math.min(t0 + 0.2, an.length); t += 0.05) { poseAt(sk, t, an.name); const now = obbs(sk); for (const i of idx) moved = Math.max(moved, now[i].c.distanceTo(first[i].c), ...[0, 1, 2].map((k) => 1 - Math.abs(now[i].u[k].dot(first[i].u[k]))), Math.abs(now[i].e[0] - first[i].e[0])); }
      if (moved < 1e-3) add('pipes', `${an.name}: ${p.name} lets go at ${at(t0)}, but ${p.cause} does not move in the second before.`, [p.name], { t: t0 });
    }
  }
}

// A fire has no mechanism: it is at work when it burns, that is when its flames are seen and move. So smoke needs a fire that
// is lit in the second before each puff, and is still lit in the last second of it.
function checkFire({ sk, add }, p, fire, anims) {
  const flames = fire.bones.map((n) => sk.bones.get(n)).filter(Boolean), STEP = 0.05; if (!flames.length) { add('pipes', `pipe ${p.name}: its fire ${fire.name} has no flames.`, [p.name]); return; }
  for (const an of anims) {
    const N = Math.max(1, Math.round(an.length / STEP)), seen = Array.from({ length: N + 1 }, (_, i) => { poseAt(sk, Math.min(i * STEP, an.length - 1e-6), an.name); return flames.map((g) => { g.updateWorldMatrix(true, false); const m = g.matrixWorld.elements; return { size: Math.hypot(m[4], m[5], m[6]), key: [...m].map((v) => v.toFixed(4)).join() }; }); });
    const burns = (i) => i > 0 && seen[i].some((f, k) => f.size > 0.3 && seen[i - 1][k].size > 0.3 && f.key !== seen[i - 1][k].key), within = (t) => { const z = Math.min(N, Math.round(t / STEP)); for (let i = Math.max(1, Math.min(z, Math.round((t - 1) / STEP))); i <= z; i++) if (burns(i)) return true; return false; };
    const when = p.when || [[0, an.length]], cold = when.flatMap(([a, z]) => { const out = []; for (let t = Math.max(a, STEP); t < z; t++) out.push(t); return [...out, Math.min(z, an.length)]; }).find((t) => !within(t));
    if (cold === undefined) continue;
    const lit = seen.some((q) => q.some((f) => f.size > 0.3));
    add('pipes', `${an.name}: ${p.name} smokes at ${at(cold)}, but ${lit && !seen.some((_, i) => burns(i)) ? `the flames of ${fire.name} stand still, like a picture. Use fireTracks()` : `${fire.name} has not burned in the second before`}.`, [p.name], { t: cold });
  }
}

// Nothing passes through anything in any clip (M2). Unlike the `sweep` check, a waiver for the pose at rest does not cover
// the movement: a contact is declared in meta.contacts [{ a, b, why }]. Between two samples no part moves more than 1 px.
function checkThrough({ json, meta, rules, add, sk, onWaived }) {
  const EMBED = rules.embedPx * PX, contacts = [...(meta.contacts || []), ...((meta.lint || {}).allow || []).filter((w) => w.check === 'sweep' || w.check === 'clip')].map((c) => ({ from: c, ra: glob(c.a), rb: glob(c.b || '*') }));
  for (const c of meta.contacts || []) if (!c.why) add('through', `contact ${c.a} / ${c.b} has no "why".`);
  const joints = meta.joints || {}, light = sk.elements.map((e) => { let n = e.obj.parent; while (n) { if (joints[n.name]) return !!joints[n.name].light; n = n.parent; } return false; }), n = sk.elements.length, pairs = new Map();
  for (const an of json.animations || []) {
    const L = an.length || 0, step = 1 / rules.sweepHz;
    const look = (t) => { poseAt(sk, Math.max(0, Math.min(t, L - 1e-6)), an.name); const O = obbs(sk); return { t, O, B: O.map(aabb) }; };
    const test = ({ t, O, B }) => {
      for (let i = 0; i < n; i++) { const mi = sk.elements[i].mover; if (light[i] || Math.max(...O[i].e) < 0.1 * PX) continue;
        for (let j = 0; j < n; j++) {
          const mj = sk.elements[j].mover; if (i === j || light[j] || Math.max(...O[j].e) < 0.1 * PX || mi === mj || !mi || (mj && j < i)) continue;
          if (![0, 1, 2].every((k) => B[i].min[k] < B[j].max[k] - EMBED && B[j].min[k] < B[i].max[k] - EMBED)) continue;
          const pen = sat(O[i], O[j]); if (pen <= EMBED + TOL) continue;
          const [a, b] = [O[i].name, O[j].name]; const known = contacts.find((c) => (c.ra.test(a) && c.rb.test(b)) || (c.ra.test(b) && c.rb.test(a))); if (known) { onWaived(known.from); continue; }
          const key = `${stemOf(a)}|${stemOf(b)}`, h = pairs.get(key); if (!h || pen > h.pen + 1e-6) pairs.set(key, { a, b, pen, t: h ? h.t : t, clip: h ? h.clip : an.name });
        } }
    };
    let last = look(0); test(last);
    for (let t = step; t <= L + 1e-9; t += step) {
      const now = look(t); let far = 0; for (let i = 0; i < n; i++) if (sk.elements[i].mover && !light[i]) far = Math.max(far, now.O[i].c.distanceTo(last.O[i].c));
      const cuts = Math.min(8, Math.ceil(far / PX)); for (let k = 1; k < cuts; k++) test(look(last.t + ((now.t - last.t) * k) / cuts)); test(now); last = now;
    }
  }
  const list = [...pairs.values()].sort((a, b) => b.pen - a.pen);
  for (const h of list) add('through', `${h.clip}: ${h.a} passes ${px(h.pen)} px into ${h.b} (first at ${at(h.t)}). Clear it or declare the contact.`, [h.a, h.b], { t: h.t });
}

// An item is made out of sight at its full size, and speeds up when it falls (M4). Items are joints with `item: true`;
// a free joint that respawns, or that is named like a product, counts too, so that old machines are judged.
const ITEM_NAME = /(^|_)(item|ingot|plate|billet|product|stock|piece|raw|done|board|sheet)(_|\d|$)/i;
const RAYS = []; for (let i = 0; i < 40; i++) { const y = 0.95 - (1.1 * i) / 39, r = Math.sqrt(1 - y * y), a = i * 2.39996; RAYS.push(new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a))); }
function hitBox(o, from, dir) {
  let lo = 0, hi = 1e3; const d = from.clone().sub(o.c);
  for (let k = 0; k < 3; k++) { const q = d.dot(o.u[k]), v = dir.dot(o.u[k]); if (Math.abs(v) < 1e-9) { if (Math.abs(q) > o.e[k]) return false; continue; } const a = (-o.e[k] - q) / v, c = (o.e[k] - q) / v; lo = Math.max(lo, Math.min(a, c)); hi = Math.min(hi, Math.max(a, c)); }
  return hi > lo;
}
function checkItems({ json, meta, add, sk }) {
  const joints = meta.joints || {}, items = Object.entries(joints).filter(([b, j]) => sk.bones.has(b) && !j.light && (j.item || j.respawn || (j.type === 'free' && ITEM_NAME.test(b)))).map(([b]) => b), grown = new Set(), seen = new Set(), flat = new Set();
  for (const bone of items) {
    const g = sk.bones.get(bone), idx = sk.elements.map((_, i) => i).filter((i) => { let n = sk.elements[i].obj.parent; while (n) { if (n === g) return true; n = n.parent; } return false; }); if (!idx.length) continue;
    const carried = joints[bone].carried || [];
    for (const an of json.animations || []) {
      const L = an.length || 0, dt = 1 / 80, N = Math.round(L / dt), shot = (t) => { poseAt(sk, Math.min(t, L - 1e-6), an.name); const s = new THREE.Vector3(); g.matrixWorld.decompose(new THREE.Vector3(), new THREE.Quaternion(), s); const c = new THREE.Vector3(); g.getWorldPosition(c); return { t, s: Math.max(s.x, s.y, s.z), c }; };
      const T = Array.from({ length: N + 1 }, (_, i) => shot(i * dt));
      const growing = T.find((q, i) => i > 1 && q.s > 0.08 && q.s < 0.92 && Math.abs(q.s - T[i - 1].s) > 1e-3 && T[i - 1].s > 0.03 && T[i - 1].s < 0.97);
      if (growing && !grown.has(bone)) { grown.add(bone); add('item', `${an.name}: ${bone} grows or shrinks in view at ${at(growing.t)}. Make it at its full size behind a wall or a curtain, then move it out: itemExit().`, [bone], { t: growing.t }); }
      // it appears where nobody can see it
      T.forEach((q, i) => {
        // a key between two samples shows one sample on the way up
        if (!i || q.s < 0.5 || T[i - 1].s >= 0.5 || Math.min(T[i - 1].s, T[Math.max(0, i - 2)].s) > 0.05 || seen.has(bone) || grown.has(bone)) return;
        shot(q.t); const O = obbs(sk), others = O.filter((_, k) => !idx.includes(k)); let clear = 0, all = 0;
        for (const k of idx) for (const dir of RAYS) { all++; if (!others.some((o) => o.e[0] > 0.1 * PX && hitBox(o, O[k].c, dir))) clear++; }
        if (clear / all > 0.12) { seen.add(bone); add('item', `${an.name}: ${bone} appears in view at ${at(q.t)} (${Math.round((100 * clear) / all)}% of the sky sees it). Make it behind a wall or a curtain.`, [bone], { t: q.t }); }
      });
      // a drop of 2 px or more: the last third is faster than the first
      for (let i = 1, from = 0; i <= N; i++) {
        const falls = i < N && T[i].s > 0.5 && T[i].c.y < T[i - 1].c.y - 1e-5; if (falls) continue;
        const a = T[from], z = T[i - 1], drop = (a.c.y - z.c.y) / PX, n = i - 1 - from;
        if (drop > 2 && n > 5 && !carried.some(([p, q]) => a.t >= p - 0.05 && z.t <= q + 0.05) && !flat.has(bone)) {
          const third = Math.max(1, Math.floor(n / 3)), v0 = (T[from].c.y - T[from + third].c.y) / third, v1 = (T[i - 1 - third].c.y - T[i - 1].c.y) / third;
          if (v1 < 1.3 * v0) { flat.add(bone); add('item', `${an.name}: ${bone} comes down ${drop.toFixed(1)} px at ${at(a.t)} without speeding up. Use fallen(), or say \`carried: [[from, to]]\` on the joint if the machine lowers it.`, [bone], { t: a.t }); }
        }
        from = i;
      }
    }
  }
}
