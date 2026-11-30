// Placed blocks and belt items of the home hero, as Blockbench models built from the real Minecraft and Create
// block models and textures, so they render through the same camera and lights as the machines and the arms.
// node blocks.mjs <outdir>   with MC_JAR (the 1.21.1 client jar) and CREATE_JAR (Create 6.0.x)
// Writes <outdir>/<block>.bbmodel and <outdir>/item_<item>.bbmodel. The outputs are committed: the hero build
// reads them and never needs the jars.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const JARS = { minecraft: process.env.MC_JAR, create: process.env.CREATE_JAR };

// name -> block model (namespace:path) or a builder. `light` blocks keep the renderer's glow on bright texels.
const BLOCKS = {
  minecraft_packed_mud: { model: 'minecraft:block/packed_mud' },
  minecraft_mud_bricks: { model: 'minecraft:block/mud_bricks' },
  minecraft_cobbled_deepslate: { model: 'minecraft:block/cobbled_deepslate' },
  minecraft_deepslate_bricks: { model: 'minecraft:block/deepslate_bricks' },
  minecraft_tuff_bricks: { model: 'minecraft:block/tuff_bricks' },
  minecraft_shroomlight: { model: 'minecraft:block/shroomlight', light: true },
  minecraft_crafting_table: { model: 'minecraft:block/crafting_table' },
  minecraft_barrel: { model: 'minecraft:block/barrel' },
  minecraft_lantern: { model: 'minecraft:block/lantern', light: true },
  create_copper_casing: { model: 'create:block/copper_casing' },
  create_fluid_tank: { model: 'create:block/fluid_tank/block_single_window' },
  create_fluid_tank_bottom: { model: 'create:block/fluid_tank/block_bottom_window' },
  create_fluid_tank_top: { model: 'create:block/fluid_tank/block_top_window' },
  minecraft_chest: { chest: 'minecraft:entity/chest/normal' },
  // the day room (light theme)
  minecraft_calcite: { model: 'minecraft:block/calcite' },
  minecraft_smooth_stone: { model: 'minecraft:block/smooth_stone' },
  minecraft_polished_diorite: { model: 'minecraft:block/polished_diorite' },
  minecraft_birch_planks: { model: 'minecraft:block/birch_planks' },
  minecraft_stripped_birch_log: { model: 'minecraft:block/stripped_birch_log' },
  minecraft_glass: { model: 'minecraft:block/glass' },
  minecraft_smooth_sandstone: { model: 'minecraft:block/smooth_sandstone' },
  minecraft_cut_sandstone: { model: 'minecraft:block/cut_sandstone' },
  minecraft_sandstone: { model: 'minecraft:block/sandstone' },
  minecraft_stripped_oak_log: { model: 'minecraft:block/stripped_oak_log' },
  minecraft_polished_andesite: { model: 'minecraft:block/polished_andesite' },
  minecraft_quartz_bricks: { model: 'minecraft:block/quartz_bricks' },
  minecraft_oak_planks: { model: 'minecraft:block/oak_planks' },
  minecraft_stone_bricks: { model: 'minecraft:block/stone_bricks' },
  minecraft_white_terracotta: { model: 'minecraft:block/white_terracotta' },
  minecraft_polished_tuff: { model: 'minecraft:block/polished_tuff' },
  minecraft_spruce_planks: { model: 'minecraft:block/spruce_planks' },
};
const ITEMS = ['raw_iron', 'raw_copper', 'coal', 'iron_ingot', 'copper_ingot'];

const uuid = (s) => { const h = crypto.createHash('sha1').update(s).digest('hex'); return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`; };
const split = (id) => { const [ns, p] = id.includes(':') ? id.split(':') : ['minecraft', id]; return [ns, p]; };
function fromJar(ns, file) {
  if (!JARS[ns]) throw new Error(`blocks.mjs: set ${ns === 'create' ? 'CREATE_JAR' : 'MC_JAR'} to read ${ns}:${file}`);
  return execFileSync('unzip', ['-p', JARS[ns], `assets/${ns}/${file}`], { maxBuffer: 1 << 24 });
}
const modelJson = (id) => { const [ns, p] = split(id); return JSON.parse(fromJar(ns, `models/${p}.json`)); };
// Animated textures (lantern) stack their frames vertically: the first square frame is the still.
function texture(id) {
  const [ns, p] = split(id); const png = fromJar(ns, `textures/${p}.png`);
  const [w, h] = execFileSync('magick', ['png:-', '-format', '%w %h', 'info:'], { input: png }).toString().split(' ').map(Number);
  const still = h > w ? execFileSync('magick', ['png:-', '-crop', `${w}x${w}+0+0`, '+repage', '-define', 'png:exclude-chunks=date,time', 'png:-'], { input: png }) : png;
  return { id, w, h: Math.min(w, h), png: still };
}
function rgba(tex) { return execFileSync('magick', ['png:-', '-depth', '8', 'rgba:-'], { input: tex.png }); }

// Vanilla model -> elements in model px (0..16), with textures resolved through the parent chain.
function flatten(id) {
  let m = modelJson(id); const textures = { ...(m.textures || {}) }; let elements = m.elements;
  while (m.parent && !elements) { m = modelJson(m.parent); elements = m.elements; for (const [k, v] of Object.entries(m.textures || {})) if (!(k in textures)) textures[k] = v; }
  let p = m; while (p.parent) { p = modelJson(p.parent); for (const [k, v] of Object.entries(p.textures || {})) if (!(k in textures)) textures[k] = v; }
  const resolve = (ref) => { let r = ref; for (let i = 0; i < 8 && r.startsWith('#'); i++) r = textures[r.slice(1)]; if (!r || r.startsWith('#')) throw new Error(`${id}: unresolved texture ${ref}`); return r; };
  if (!elements) throw new Error(`${id}: no elements`);
  return elements.map((e) => ({ ...e, faces: Object.fromEntries(Object.entries(e.faces).map(([d, f]) => { if (f.rotation) throw new Error(`${id}: face uv rotation is not supported by render/bbmodel.js`); return [d, { ...f, texture: resolve(f.texture) }]; })) }));
}
// Minecraft's default face UVs when a model leaves them out
const autoUv = (d, [x0, y0, z0], [x1, y1, z1]) => ({ up: [x0, z0, x1, z1], down: [x0, 16 - z1, x1, 16 - z0], north: [16 - x1, 16 - y1, 16 - x0, 16 - y0], south: [x0, 16 - y1, x1, 16 - y0], west: [z0, 16 - y1, z1, 16 - y0], east: [16 - z1, 16 - y1, 16 - z0, 16 - y0] })[d];

// One bbmodel: model px are centred on the block (x and z -8..8, y up from 0), like the hero parts.
function bbmodel(name, elements, texList, extra = {}) {
  const res = { width: texList[0].w, height: texList[0].h };
  for (const t of texList) if (t.w !== res.width || t.h !== res.height) throw new Error(`${name}: textures of different sizes (${t.id})`);
  return {
    meta: { format_version: '4.10', model_format: 'free', box_uv: false }, name, model_identifier: name, resolution: res,
    elements: elements.map((e, i) => ({ name: e.name || `${name}_${i}`, from: e.from, to: e.to, origin: e.origin || [0, 0, 0], ...(e.rotation ? { rotation: e.rotation } : {}),
      uuid: uuid(`${name}/${i}`), type: 'cube', box_uv: false, rescale: false, autouv: 0, color: 0, faces: e.faces })),
    outliner: elements.map((_, i) => uuid(`${name}/${i}`)),
    textures: texList.map((t, i) => ({ path: '', name: `${t.id.replace(/[:/]/g, '_')}.png`, folder: '', namespace: '', id: String(i), width: t.w, height: t.h, uv_width: res.width, uv_height: res.height,
      particle: false, render_mode: 'default', render_sides: 'auto', visible: true, internal: true, saved: true, uuid: uuid(`${name}/tex/${t.id}`), source: `data:image/png;base64,${t.png.toString('base64')}` })),
    animations: [], arffornia: { kind: 'block', footprint: [1, 1], cutout: true, ...extra },
  };
}

function block(name, spec) {
  const els = flatten(spec.model); const texIds = [...new Set(els.flatMap((e) => Object.values(e.faces).map((f) => f.texture)))];
  const texList = texIds.map(texture);
  const elements = els.map((e) => {
    const rot = e.rotation && e.rotation.angle ? { rotation: ['x', 'y', 'z'].map((a) => (a === e.rotation.axis ? e.rotation.angle : 0)), origin: [e.rotation.origin[0] - 8, e.rotation.origin[1], e.rotation.origin[2] - 8] } : {};
    return { from: [e.from[0] - 8, e.from[1], e.from[2] - 8], to: [e.to[0] - 8, e.to[1], e.to[2] - 8], ...rot,
      faces: Object.fromEntries(Object.entries(e.faces).map(([d, f]) => [d, { uv: f.uv || autoUv(d, e.from, e.to), texture: texIds.indexOf(f.texture) }])) };
  });
  return bbmodel(name, elements, texList, { emissive: !!spec.light });
}

// The chest is a block entity: body, lid and latch from the entity texture (64x64, stored upside down since 1.15).
// It faces south, the side the hero camera sees.
function chest(name, spec) {
  const tex = texture(spec.chest);
  const flipV = ([u0, v0, u1, v1]) => [u0, v1, u1, v0];
  const box = (u, v, w, h, d) => ({ up: [u + d + w, v, u + d + 2 * w, v + d], down: [u + d, v, u + d + w, v + d], west: flipV([u, v + d, u + d, v + d + h]), north: flipV([u + d, v + d, u + d + w, v + d + h]),
    east: flipV([u + d + w, v + d, u + 2 * d + w, v + d + h]), south: flipV([u + 2 * d + w, v + d, u + 2 * d + 2 * w, v + d + h]) });
  const faces = (uvs) => Object.fromEntries(Object.entries(uvs).map(([d, uv]) => [d, { uv, texture: 0 }]));
  const elements = [
    { name: 'body', from: [-7, 0, -7], to: [7, 10, 7], faces: faces(box(0, 19, 14, 10, 14)) },
    { name: 'lid', from: [-7, 9, -7], to: [7, 14, 7], faces: faces(box(0, 0, 14, 5, 14)) },
    { name: 'latch', from: [-1, 7, 7], to: [1, 11, 8], faces: faces(box(0, 0, 2, 4, 1)) },
  ];
  return bbmodel(name, elements, [tex], { emissive: false });
}

// A held or dropped item: the 16x16 sprite extruded one texel thick (Minecraft's item model), lying flat.
// Each row of opaque texels is one cuboid; `size` is the item's width in model px.
function itemElements(tex, px, size, prefix = 'item') {
  const k = size / 16, out = [];
  for (let y = 0; y < 16; y++) {
    let x = 0;
    while (x < 16) {
      if (px[(y * 16 + x) * 4 + 3] < 128) { x++; continue; }
      let x1 = x; while (x1 < 16 && px[(y * 16 + x1) * 4 + 3] >= 128) x1++;
      const uvTop = [x, y, x1, y + 1];
      out.push({ name: `${prefix}_${y}_${x}`, from: [(x - 8) * k, 0, (y - 8) * k], to: [(x1 - 8) * k, k, (y + 1 - 8) * k],
        faces: { up: { uv: uvTop, texture: 0 }, down: { uv: uvTop, texture: 0 }, north: { uv: uvTop, texture: 0 }, south: { uv: uvTop, texture: 0 },
          west: { uv: [x, y, x + 1, y + 1], texture: 0 }, east: { uv: [x1 - 1, y, x1, y + 1], texture: 0 } } });
      x = x1;
    }
  }
  return out;
}
const ITEM_SIZE = 11; // px across: Create draws items on belts and in arm claws at about half a block

function item(name) {
  const tex = texture(`minecraft:item/${name}`); if (tex.w !== 16) throw new Error(`item ${name}: ${tex.w}px texture`);
  return bbmodel(`item_${name}`, itemElements(tex, rgba(tex), ITEM_SIZE), [tex], { emissive: false, item: true });
}

const out = process.argv[2];
if (!out) { console.error('usage: blocks.mjs <outdir>   (MC_JAR, CREATE_JAR)'); process.exit(2); }
fs.mkdirSync(out, { recursive: true });
for (const [name, spec] of Object.entries(BLOCKS)) fs.writeFileSync(path.join(out, `${name}.bbmodel`), JSON.stringify(spec.chest ? chest(name, spec) : block(name, spec)));
for (const name of ITEMS) fs.writeFileSync(path.join(out, `item_${name}.bbmodel`), JSON.stringify(item(name)));
console.log(Object.keys(BLOCKS).concat(ITEMS.map((i) => `item_${i}`)).join(' '));
