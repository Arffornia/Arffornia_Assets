// The player's own input ports, cube for cube and texel for texel from the pack in use: what is placed by hand is what the finished machine shows.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const PACK = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../hand-blocks/ingame/pack/assets/arffornia');
function readPng(file) {
  const d = fs.readFileSync(file), at = {}, idat = []; for (let i = 8; i < d.length;) { const n = d.readUInt32BE(i), k = d.toString('latin1', i + 4, i + 8), v = d.subarray(i + 8, i + 8 + n); if (k === 'IDAT') idat.push(v); else at[k] = v; i += 12 + n; }
  const w = at.IHDR.readUInt32BE(0), h = at.IHDR.readUInt32BE(4), depth = at.IHDR[8], type = at.IHDR[9], ch = { 2: 3, 3: 1, 6: 4 }[type]; if (!ch || at.IHDR[12]) throw new Error(`png kind not read: ${file}`);
  const raw = zlib.inflateSync(Buffer.concat(idat)), row = Math.ceil((w * ch * depth) / 8), bpp = Math.max(1, (ch * depth) >> 3), px = Buffer.alloc(row * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < row; x++) { const f = raw[y * (row + 1)], a = x >= bpp ? px[y * row + x - bpp] : 0, b = y ? px[(y - 1) * row + x] : 0, c = x >= bpp && y ? px[(y - 1) * row + x - bpp] : 0, p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); px[y * row + x] = raw[y * (row + 1) + 1 + x] + [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f]; }
  return { w, h, get(x, y) { if (type === 3) { const bit = x * depth, i = (px[y * row + (bit >> 3)] >> (8 - depth - (bit & 7))) & ((1 << depth) - 1); return [...at.PLTE.subarray(i * 3, i * 3 + 3), at.tRNS?.[i] ?? 255]; } const o = y * row + x * ch; return [px[o], px[o + 1], px[o + 2], ch === 4 ? px[o + 3] : 255]; } };
}
const AXIS = { x: 0, y: 1, z: 2 }, KIND = { item: 'item_input_port', fluid: 'fluid_input_port', energy: 'energy_input_port', kinetic: 'kinetic_input_port', gear: 'kinetic_input_port_gear' }, read = {};
const load = (kind) => (read[kind] ||= (() => { const m = JSON.parse(fs.readFileSync(path.join(PACK, 'models/block', `${KIND[kind]}.json`), 'utf8')); return { m, tex: Object.fromEntries(['a', 'b'].filter((k) => m.textures[k]).map((k) => [`#${k}`, readPng(path.join(PACK, 'textures/block', `${m.textures[k].split('/').pop()}.png`))])) }; })());
function draw(b, kind, tag, [x, y, z]) {
  const { m, tex } = load(kind); m.elements.forEach((e, i) => {
    const off = [x - 8, y, z - 8], move = (p) => p.map((v, k) => v + off[k]);
    const paint = { paint(c) { const f = e.faces[c.face]; if (!f) return; const t = tex[f.texture], [u0, v0, u1, v1] = f.uv.map((v) => v / 16); for (let py = 0; py < c.h; py++) for (let qx = 0; qx < c.w; qx++) { const u = u0 + ((u1 - u0) * (qx + 0.5)) / c.w, v = v0 + ((v1 - v0) * (py + 0.5)) / c.h, p = t.get(Math.min(t.w - 1, Math.floor(u * t.w)), Math.min(t.h - 1, Math.floor(v * t.h))); c.put(qx, py, p, p[3]); } } };
    const rot = e.rotation && [0, 0, 0]; if (rot) rot[AXIS[e.rotation.axis]] = e.rotation.angle;
    b.box(`port_block${tag}_${i}`, move(e.from), move(e.to), paint, { ...(rot ? { origin: move(e.rotation.origin), rotation: rot } : {}), hide: ['north', 'south', 'east', 'west', 'up', 'down'].filter((f) => !e.faces[f]) });
  });
}
// centre of the block's floor at [x, y, z], mouth towards +z. The block fills one cell of the grid, so the real block can stand there.
export function port(b, name, kind, at) {
  if (at.some((v, i) => (i === 1 ? v % 16 : (v - 8) % 16))) throw new Error(`${name} is off the block grid: ${at}`);
  b.group(name, at, () => { draw(b, kind, name.slice(-1), at); if (kind === 'kinetic') b.group(`${name}_gear`, [at[0], at[1] + 8, at[2]], () => draw(b, 'gear', name.slice(-1) + 'g', at)); }, [0, 180, 0]);
}
