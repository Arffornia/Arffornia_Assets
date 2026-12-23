// usage: node v4/export.mjs: writes the changed and new blocks into v4/pack, and the two controller proposals into v4/controllers/<b|c>,
// under the names the mod gives them. Prints what each one costs. Equal textures are written once
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Pack } from '../kit.mjs';
import { writePart } from '../v3/part.mjs';
import { CHANGED } from './blocks.mjs';
import { CONTROLLERS } from './controllers.mjs';

const HERE = import.meta.dirname, LEVELS = [0, 1, 2, 3, 4];
const PORTS = [
  ['energy_input_port', 'energy_in'], ['fluid_input_port', 'fluid_in'], ['fluid_output_port', 'fluid_out'], ['gas_input_port', 'gas_in'], ['gas_output_port', 'gas_out'],
  ['item_input_port_working', 'item_in'], ['item_input_port_plugged_working', 'item_in', { plugged: true }], ['item_output_port_plugged', 'item_out', { plugged: true }], ['firebox', 'firebox'], ['firebox_working', 'firebox', { working: true }],
  ['pipe_valve', 'valve'], ['pipe_valve_open', 'valve', { open: true }], ...LEVELS.map((level) => [`pressure_gauge_${level}`, 'gauge', { level }]),
];
const packs = { pack: PORTS.map(([name, k, o = {}]) => [name, () => CHANGED[k](o)]) };
for (const c of ['b', 'c']) packs[`controllers/${c}`] = ['smelter', 'assembler'].flatMap((m) => [['', {}], ['_working', { working: true }]].map(([s, o]) => [`${m}_controller${s}`, () => CONTROLLERS[c](m, o)]));
for (const [dir, list] of Object.entries(packs)) {
  const root = path.join(HERE, dir); fs.rmSync(root, { recursive: true, force: true });
  const pack = new Pack(path.join(root, 'assets'), 'arffornia'), T = path.join(root, 'assets/arffornia/textures/block'), B = path.join(root, 'assets/arffornia/models/block'), seen = new Map();
  for (const [name, make] of list) {
    writePart(pack, name, make(), { fit: true });
    const file = path.join(B, `${name}.json`), model = JSON.parse(fs.readFileSync(file));
    for (const [k, id] of Object.entries(model.textures)) {
      const png = path.join(T, `${id.split('/').pop()}.png`); if (!fs.existsSync(png)) { model.textures[k] = seen.get(id) || id; continue; }
      const sum = crypto.createHash('sha1').update(fs.readFileSync(png)).digest('hex'), first = seen.get(sum);
      if (first && first !== id) { fs.rmSync(png); model.textures[k] = first; seen.set(id, first); } else seen.set(sum, id);
    }
    fs.writeFileSync(file, JSON.stringify(model));
  }
  if (dir === 'pack') { // the belt at rest is the first drawing of the moving one
    for (const name of ['item_input_port', 'item_input_port_plugged']) {
      const file = path.join(B, `${name}_working.json`), model = JSON.parse(fs.readFileSync(file)), moving = model.textures.a, still = 'arffornia:block/item_input_port_still';
      const src = path.join(T, `${moving.split('/').pop()}.png`), { execFileSync } = await import('node:child_process');
      if (name === 'item_input_port') execFileSync('magick', [src, '-crop', '64x64+0+0', '+repage', '-strip', '-define', 'png:exclude-chunks=date,time', path.join(T, 'item_input_port_still.png')]);
      fs.writeFileSync(path.join(B, `${name}.json`), JSON.stringify({ ...model, textures: { ...model.textures, a: still } }));
      fs.writeFileSync(file, JSON.stringify({ parent: `arffornia:block/${name}`, textures: { a: moving } }));
    }
  }
  const px = (f) => { const b = fs.readFileSync(path.join(T, f)); return b.readUInt32BE(16) * b.readUInt32BE(20); };
  console.log(`\n${dir}`);
  for (const f of fs.readdirSync(B).sort()) { const m = JSON.parse(fs.readFileSync(path.join(B, f))); console.log(`${f.slice(0, -5)}: ${m.elements ? `${m.elements.length} boxes, ${m.elements.reduce((n, e) => n + Object.keys(e.faces).length, 0)} faces` : `parent ${m.parent}`}; ${Object.entries(m.textures).filter(([k]) => k !== 'particle').map(([k, t]) => `${k}=${t.split('/').pop()}`).join(' ')}`); }
  const files = fs.readdirSync(T).filter((f) => f.endsWith('.png')); console.log(`textures: ${files.length}, ${files.reduce((n, f) => n + px(f), 0)} texels, animated ${fs.readdirSync(T).filter((f) => f.endsWith('.mcmeta')).map((f) => f.split('.')[0]).join(', ')}`);
}
