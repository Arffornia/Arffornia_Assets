// Bedrock/GeckoLib .geo.json (box UV) -> minimal .bbmodel for side-by-side reference renders (never shipped).
//   node tools/pix/geo2bb.mjs <geo.json> <texture.png> <out.bbmodel>
import fs from 'node:fs';
import path from 'node:path';

export function geoToBb(geoJson, tex) {
  const g = geoJson['minecraft:geometry'][0];
  const tw = g.description.texture_width, th = g.description.texture_height;
  let n = 0; const id = () => `00000000-0000-4000-8000-${String(n++).padStart(12, '0')}`;
  const elements = []; const groups = new Map(); const roots = [];
  const flipX = (p) => [-p[0], p[1], p[2]];
  for (const b of g.bones) {
    const node = { name: b.name, origin: flipX(b.pivot || [0, 0, 0]), uuid: id(), children: [] };
    if (b.rotation) node.rotation = [-b.rotation[0], -b.rotation[1], b.rotation[2]];
    groups.set(b.name, node);
    for (const c of b.cubes || []) {
      const [w, h, d] = c.size; const inf = c.inflate || 0;
      const from = [-(c.origin[0] + w) - inf, c.origin[1] - inf, c.origin[2] - inf];
      const to = [from[0] + w + 2 * inf, from[1] + h + 2 * inf, from[2] + d + 2 * inf];
      let faces;
      if (Array.isArray(c.uv)) {
        const [u, v] = c.uv; const mir = c.mirror;
        faces = { east: [u, v + d, u + d, v + d + h], north: [u + d, v + d, u + d + w, v + d + h], west: [u + d + w, v + d, u + 2 * d + w, v + d + h], south: [u + 2 * d + w, v + d, u + 2 * d + 2 * w, v + d + h], up: [u + d + w, v + d, u + d, v], down: [u + d + 2 * w, v, u + d + w, v + d] };
        if (mir) for (const k in faces) { const f = faces[k]; faces[k] = [f[2], f[1], f[0], f[3]]; }
      } else {
        // Bedrock stores up/down from their far corner with a negative size (Blockbench's codec): undo it
        faces = {}; for (const [k, f] of Object.entries(c.uv || {})) { const flip = k === 'up' || k === 'down'; const [u, v] = flip ? [f.uv[0] + f.uv_size[0], f.uv[1] + f.uv_size[1]] : f.uv; const [w, h] = flip ? [-f.uv_size[0], -f.uv_size[1]] : f.uv_size; faces[k] = [u, v, u + w, v + h]; }
      }
      const el = { name: `${b.name}_c`, from, to, uuid: id(), type: 'cube', faces: {} };
      for (const [k, uv] of Object.entries(faces)) el.faces[k] = { uv, texture: 0 };
      if (c.pivot || c.rotation) { el.origin = flipX(c.pivot || [0, 0, 0]); el.rotation = c.rotation ? [-c.rotation[0], -c.rotation[1], c.rotation[2]] : [0, 0, 0]; } else el.origin = node.origin;
      elements.push(el); node.children.push(el.uuid);
    }
}
for (const b of g.bones) { const node = groups.get(b.name); (b.parent && groups.get(b.parent) ? groups.get(b.parent).children : roots).push(node); }
return { meta: { format_version: '4.10', model_format: 'free', box_uv: false }, name: 'ref', resolution: { width: tw, height: th }, elements, outliner: roots, textures: [{ name: 't', source: tex }], animations: [], arffornia: {} };
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const [geoPath, pngPath, out] = process.argv.slice(2);
  const bb = geoToBb(JSON.parse(fs.readFileSync(geoPath, 'utf8')), `data:image/png;base64,${fs.readFileSync(pngPath).toString('base64')}`);
  fs.writeFileSync(out, JSON.stringify(bb));
  console.log(`${bb.elements.length} cubes, ${bb.outliner.length} root bones, ${bb.resolution.width}x${bb.resolution.height}`);
}
