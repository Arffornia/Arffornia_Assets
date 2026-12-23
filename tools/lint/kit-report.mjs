#!/usr/bin/env node
// What the kit rules say about any model, the ones made before the kit included.
//   node tools/lint/kit-report.mjs <file.bbmodel>...
import fs from 'node:fs';
import { lintKit } from './kit.mjs';

const rules = JSON.parse(fs.readFileSync(new URL('./rules.json', import.meta.url), 'utf8'));
for (const file of process.argv.slice(2)) {
  const found = lintKit(JSON.parse(fs.readFileSync(file, 'utf8')), rules), by = Object.entries(Object.groupBy(found, (f) => f.check));
  console.log(`\n${file.split('/').pop()}: ${found.length} to fix (${by.map(([k, l]) => `${k.slice(4)} ${l.length}`).join(', ') || 'none'})`);
  for (const f of found) console.log(`  ${f.check}: ${f.msg}`);
}
