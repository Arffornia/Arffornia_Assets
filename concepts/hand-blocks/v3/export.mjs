// usage: node v3/export.mjs: writes the ten blocks into ../ingame/pack under the names the mod gives them. A block with an
// animated texture is still, and gets a <name>_working model that plays it
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { Pack } from '../kit.mjs';
import { build } from './blocks.mjs';

const NAMES = { casing: 'machine_casing', item_in: 'item_input_port', item_out: 'item_output_port', fluid_in: 'fluid_input_port', fluid_out: 'fluid_output_port', energy_in: 'energy_input_port', firebox: 'firebox', smelter_controller: 'smelter_controller', assembler_controller: 'assembler_controller', kinetic_in_static: 'kinetic_input_port', kinetic_in_gear: 'kinetic_input_port_gear' };
const root = path.join(import.meta.dirname, '../ingame/pack/assets'), pack = new Pack(root, 'arffornia');
build(pack);
const models = path.join(root, 'arffornia/models/block'), textures = path.join(root, 'arffornia/textures/block'), used = new Set();
for (const file of fs.readdirSync(models)) {
  const name = NAMES[path.basename(file, '.json')], from = path.join(models, file); let json = fs.readFileSync(from, 'utf8');
  fs.rmSync(from); if (!name) continue;
  const model = JSON.parse(json), moving = model.textures?.a;
  if (moving) {
    const strip = path.join(textures, `${path.basename(moving)}.png`), still = moving.replace(/_a$/, '_still'), size = execFileSync('magick', ['identify', '-format', '%w', strip], { encoding: 'utf8' });
    execFileSync('magick', [strip, '-crop', `${size}x${size}+0+0`, '+repage', '-strip', '-define', 'png:exclude-chunks=date,time', path.join(textures, `${path.basename(still)}.png`)]);
    const { animation } = JSON.parse(fs.readFileSync(`${strip}.mcmeta`, 'utf8'));
    if (animation.frames.every(Number.isInteger) && !animation.frames.includes(0)) { // the game warns about a drawing no frame shows
      execFileSync('magick', [strip, '-crop', `${size}x0+0+${size}`, '+repage', '-strip', '-define', 'png:exclude-chunks=date,time', strip]);
      fs.writeFileSync(`${strip}.mcmeta`, JSON.stringify({ animation: { ...animation, frames: animation.frames.map((i) => i - 1) } }));
    }
    fs.writeFileSync(path.join(models, `.${name}_working`), `${JSON.stringify({ parent: `arffornia:block/${name}`, textures: { a: moving } })}\n`);
    used.add(path.basename(moving)); model.textures.a = still; json = JSON.stringify(model);
  }
  for (const [, t] of json.matchAll(/arffornia:block\/([\w/]+)/g)) used.add(t);
  fs.writeFileSync(path.join(models, `.${name}`), json);
}
for (const file of fs.readdirSync(models)) fs.renameSync(path.join(models, file), path.join(models, `${file.slice(1)}.json`));
for (const file of fs.readdirSync(textures)) if (!used.has(file.split('.')[0])) fs.rmSync(path.join(textures, file), { recursive: true });
