#!/usr/bin/env node
// .bbmodel (free format, per-face UV) -> GeckoLib: <name>.geo.json, <name>.animation.json, <name>.png, <name>_glowmask.png
//   node tools/pix/geckolib.mjs <id> [--name <asset name>] [--out <dir>] [--prune] [--pack]
// --prune leaves out the cubes and faces nobody can see (prune.mjs). --pack then moves the faces that are left into the
// smallest texture that holds them, texel for texel (pack.mjs).
// Reads concepts/pix/<id>/ (written by build.mjs) and writes out/geckolib/<id>/ by default.
// The conversion follows Blockbench's own Bedrock codec, so GeckoLib renders what the viewer and Blockbench show:
// x is mirrored (Bedrock space), up/down UVs are stored from their far corner with a negative size, and keyframe
// values are already in Blockbench's keyframe signs (the kit converts world sense when it records them).
import fs from 'node:fs';
import path from 'node:path';
import { pack } from './pack.mjs';
import { prune } from './prune.mjs';

const LOOP = { loop: true, hold: 'hold_on_last_frame', once: false };
const LERP = new Set(['linear', 'catmullrom']);
const round = (v) => Math.round(v * 1e4) / 1e4 + 0;
const vec = (a) => a.map(round);
// GeckoLib searches a channel key by key on every frame: a key the line between its neighbours already gives is left out.
// The tolerance is per axis, in the channel's unit (px, degrees, factor)
const THIN = { position: 0.01, rotation: 0.02, scale: 0.001 };
function thin(keys, tolerance) {
  const kept = [];
  for (let i = 0; i < keys.length;) {
    kept.push(keys[i]);
    let next = i + 1;
    const [t0, v0] = keys[i], straight = (end) => keys.slice(i + 1, end).every(([t, v]) => v.every((c, k) => Math.abs(v0[k] + (keys[end][1][k] - v0[k]) * ((t - t0) / (keys[end][0] - t0)) - c) <= tolerance));
    while (next + 1 < keys.length && straight(next + 1)) next++;
    i = next;
  }
  return kept;
}
// GeckoLib plays keys in file order, and a JavaScript object lists "1" before "0.5" but not "1.0"
const at = (t) => (Number.isInteger(t) ? t.toFixed(1) : String(t));
const mirrorX = (p) => [round(-p[0]), round(p[1]), round(p[2])];
const mirrorRot = (r) => [round(-r[0]), round(-r[1]), round(r[2])];
const isZero = (v) => !v || v.every((x) => Math.abs(x) < 1e-9);

function cube(el) {
  if (el.type && el.type !== 'cube') throw new Error(`${el.name}: only cubes export to GeckoLib, not ${el.type}`);
  const size = el.to.map((v, i) => v - el.from[i]);
  const out = { origin: [round(-el.to[0]), round(el.from[1]), round(el.from[2])], size: vec(size) };
  if (el.inflate) out.inflate = el.inflate;
  if (!isZero(el.rotation)) { out.pivot = mirrorX(el.origin); out.rotation = mirrorRot(el.rotation); }
  const uv = {};
  for (const [face, f] of Object.entries(el.faces || {})) {
    if (f.texture === null || f.texture === undefined || !f.uv) continue;
    if (f.rotation) throw new Error(`${el.name}.${face}: rotated face UVs are not exported`);
    let u = [f.uv[0], f.uv[1]], s = [f.uv[2] - f.uv[0], f.uv[3] - f.uv[1]];
    if (face === 'up' || face === 'down') { u = [u[0] + s[0], u[1] + s[1]]; s = [-s[0], -s[1]]; }
    uv[face] = { uv: vec(u), uv_size: vec(s) };
  }
  out.uv = uv;
  return out;
}

/** Converts a parsed .bbmodel to { geo, animation } JSON objects for GeckoLib 4. */
export function toGeckoLib(bb, name) {
  const byUuid = new Map(bb.elements.map((e) => [e.uuid, e]));
  const bones = [], names = new Set();
  const addBone = (bone) => {
    if (names.has(bone.name)) throw new Error(`duplicate bone name ${bone.name}: GeckoLib keys bones by name`);
    names.add(bone.name); bones.push(bone); return bone;
  };
  const loose = bb.outliner.filter((c) => typeof c === 'string');
  if (loose.length) addBone({ name: 'body', pivot: [0, 0, 0], cubes: loose.map((u) => cube(byUuid.get(u))) });
  const looseEls = loose.map((u) => byUuid.get(u));
  // preview_* groups hold review stand-ins (an item on a locator bone): the mod draws the real thing there
  const dropped = new Set(), exported = [];
  const drop = (group) => { dropped.add(group.name); for (const c of group.children) if (typeof c === 'object') drop(c); };
  const walk = (group, parent) => {
    if (group.name.startsWith('preview_')) { drop(group); return; }
    const bone = { name: group.name, ...(parent ? { parent } : {}), pivot: mirrorX(group.origin || [0, 0, 0]) };
    if (!isZero(group.rotation)) bone.rotation = mirrorRot(group.rotation);
    const own = group.children.filter((c) => typeof c === 'string').map((u) => byUuid.get(u));
    exported.push(...own);
    const cubes = own.map(cube);
    if (cubes.length) bone.cubes = cubes;
    addBone(bone);
    for (const child of group.children) if (typeof child === 'object') walk(child, group.name);
  };
  for (const node of bb.outliner) if (typeof node === 'object') walk(node, null);
  for (const n of dropped) if (names.has(n)) throw new Error(`duplicate bone name ${n}: GeckoLib keys bones by name`);

  const kept = [...looseEls, ...exported];
  const allFrom = kept.map((e) => e.from), allTo = kept.map((e) => e.to);
  const min = [0, 1, 2].map((k) => Math.min(...allFrom.map((p) => p[k]))), max = [0, 1, 2].map((k) => Math.max(...allTo.map((p) => p[k])));
  const geo = {
    format_version: '1.12.0',
    'minecraft:geometry': [{
      description: {
        identifier: `geometry.${name}`, texture_width: bb.resolution.width, texture_height: bb.resolution.height,
        visible_bounds_width: Math.ceil(Math.max(max[0] - min[0], max[2] - min[2]) / 16) + 1,
        visible_bounds_height: Math.ceil((max[1] - min[1]) / 16) + 1,
        visible_bounds_offset: [0, round((max[1] + min[1]) / 32), 0],
      },
      bones,
    }],
  };

  const animations = {};
  for (const a of bb.animations || []) {
    if (!(a.loop in LOOP)) throw new Error(`animation ${a.name}: unknown loop mode ${a.loop}`);
    const boneTracks = {};
    for (const animator of Object.values(a.animators || {})) {
      if (animator.type && animator.type !== 'bone') continue;
      if (dropped.has(animator.name)) continue;
      if (!names.has(animator.name)) throw new Error(`animation ${a.name}: no bone named ${animator.name}`);
      const channels = {};
      for (const k of animator.keyframes) {
        if (!LERP.has(k.interpolation || 'linear')) throw new Error(`animation ${a.name}/${animator.name}: ${k.interpolation} keyframes are not exported`);
        const p = k.data_points[0];
        const v = [p.x, p.y, p.z].map(Number);
        const ch = (channels[k.channel] ||= {});
        ch[String(round(k.time))] = k.interpolation === 'catmullrom' ? { post: vec(v), lerp_mode: 'catmullrom' } : vec(v);
      }
      for (const [channel, ch] of Object.entries(channels)) {
        const all = Object.entries(ch).map(([t, v]) => [Number(t), v]).sort((x, y) => x[0] - y[0]);
        const sorted = all.every(([, v]) => Array.isArray(v)) ? thin(all, THIN[channel]) : all;
        for (const key of Object.keys(ch)) delete ch[key];
        for (const [t, v] of sorted) ch[at(t)] = v;
      }
      boneTracks[animator.name] = channels;
    }
    // a puff of steam belongs to a moment of the clip: a particle keyframe, its place (model px, as in the source) as the locator
    const puffs = {};
    for (const { kind, at: vent, anims, when } of (bb.arffornia?.fx || []).filter((f) => f.kind === 'steam' && f.when && f.anims.includes(a.name))) {
      for (const [t] of when) { let k = round(t); while (puffs[at(k)]) k = round(k + 0.001); puffs[at(k)] = { effect: kind, locator: vec(vent).join(' ') }; }
    }
    animations[`animation.${name}.${a.name}`] = { loop: LOOP[a.loop], animation_length: round(a.length), ...(Object.keys(puffs).length ? { particle_effects: puffs } : {}), bones: boneTracks };
  }
  return { geo, animation: { format_version: '1.8.0', animations } };
}

function main(args) {
  const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
  const id = args.find((a, i) => !a.startsWith('--') && !['--name', '--out'].includes(args[i - 1]));
  if (!id) { console.error('usage: geckolib.mjs <id> [--name <asset name>] [--out <dir>] [--prune] [--pack]'); process.exit(2); }
  const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
  const name = opt('--name', id), src = path.join(root, 'concepts/pix', id), out = opt('--out', path.join(root, 'out/geckolib', id));
  const full = JSON.parse(fs.readFileSync(path.join(src, `${id}.bbmodel`), 'utf8')), pruned = args.includes('--prune') ? prune(full).json : full;
  const files = [`${id}.png`, `${id}_glowmask.png`].map((f) => fs.readFileSync(path.join(src, f))), packed = args.includes('--pack') ? pack(pruned, ...files) : { json: pruned, texture: files[0], glowmask: files[1] }, bb = packed.json;
  const { geo, animation } = toGeckoLib(bb, name);
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, `${name}.geo.json`), JSON.stringify(geo, null, 1) + '\n');
  fs.writeFileSync(path.join(out, `${name}.animation.json`), JSON.stringify(animation, null, 1) + '\n');
  fs.writeFileSync(path.join(out, `${name}.png`), packed.texture);
  fs.writeFileSync(path.join(out, `${name}_glowmask.png`), packed.glowmask);
  const g = geo['minecraft:geometry'][0];
  console.log(`${id} -> ${path.relative(process.cwd(), out)}/${name}.*: ${g.bones.length} bones, ${g.bones.reduce((s, b) => s + (b.cubes || []).length, 0)} cubes, `
    + `animations ${Object.keys(animation.animations).map((k) => k.split('.').pop()).join(', ') || 'none'}, texture ${bb.resolution.width}x${bb.resolution.height}`);
}

if (import.meta.url === `file://${process.argv[1]}`) main(process.argv.slice(2));
