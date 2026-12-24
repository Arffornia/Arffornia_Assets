#!/usr/bin/env node
// Puts one slim rocket in place of the present one: node look_use.mjs trio   (back again: git checkout c5_spec.mjs models/c6_rocket.bbmodel models/c6_groups.json)
// Afterwards commit, then `make rocket-model ASSETS=<this checkout>` in the mod bakes it as usual. Bones and groups keep their names.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const HERE = path.dirname(new URL(import.meta.url).pathname), look = process.argv[2], SPEC = path.join(HERE, 'c5_spec.mjs');
const { SPECS } = await import('./look_specs.mjs');
if (!SPECS[look]) throw new Error(`usage: look_use.mjs ${Object.keys(SPECS).join('|')}`);
const env = { ...process.env, LOOK: look, BASE: '' }, run = (...a) => execFileSync('node', a, { cwd: HERE, env, stdio: 'inherit' });
run('c5_build.mjs'); run('c6_groups.mjs', '--write');
for (const f of ['rocket.bbmodel', 'groups.json']) fs.copyFileSync(path.join(HERE, `models/look_${look}_${f}`), path.join(HERE, `models/c6_${f}`));
fs.writeFileSync(SPEC, fs.readFileSync(SPEC, 'utf8').replace(/process\.env\.LOOK \?\? '\w*'/, `process.env.LOOK ?? '${look}'`));
console.log(`${look} is now the rocket of this folder`);
