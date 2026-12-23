#!/usr/bin/env node
// Builds the atelier twice from the same sources:
//   out/atelier/index.html  one self-contained page (code, fonts and models inside), for a sandboxed viewer
//   out/atelier/site/       static site that reads catalogue.json and models/ at run time, for self-hosting
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../..');
const output = join(root, 'out/atelier');
const read = (path) => readFileSync(path, 'utf8');

const FONTS = [
  ['Chakra Petch', '500', 'ChakraPetch-Medium.ttf', 'truetype'],
  ['Chakra Petch', '700', 'ChakraPetch-Bold.ttf', 'truetype'],
  ['Montserrat', '400 800', 'Montserrat-400.woff2', 'woff2'],
];

export function presentCatalogue(catalogue, hasFile) {
  const missing = [];
  const models = catalogue.models.map((model) => ({
    ...model,
    versions: model.versions.filter((version) => hasFile(version.file) || (missing.push(version.file), false)),
  })).filter((model) => model.versions.length);
  return { catalogue: { ...catalogue, models }, missing };
}

// The MIT licence of three.js asks for its notice in every copy, and minifying drops it.
export const threeLicence = () => read(join(root, 'node_modules/three/LICENSE'));
const inScript = (json) => json.replaceAll('<', '\\u003c');

async function main() {
  const { catalogue, missing } = presentCatalogue(JSON.parse(read(join(here, 'catalogue.json'))), (file) => existsSync(join(here, 'models', file)));
  for (const file of missing) console.warn(`models/${file} is in the catalogue but not in the folder: version left out`);

  const bundle = await build({ entryPoints: [join(here, 'src/app.js')], bundle: true, minify: true, format: 'iife', target: 'es2022', write: false, legalComments: 'none', banner: { js: `/*!\n${threeLicence()}*/` } });
  const script = bundle.outputFiles[0].text.replaceAll('</script', '<\\/script');
  const fonts = FONTS.map(([name, weight, file, format]) =>
    `@font-face{font-family:"${name}";font-weight:${weight};font-display:swap;src:url(data:font/${format === 'woff2' ? 'woff2' : 'ttf'};base64,${readFileSync(join(root, 'ui/fonts', file)).toString('base64')}) format("${format}")}`).join('\n');
  const style = `<style>\n${fonts}\n${read(join(here, 'src/style.css'))}</style>`;
  const files = [...new Set(catalogue.models.flatMap((model) => model.versions.map((version) => version.file)))];
  const data = [`<script type="application/json" id="catalogue">${inScript(JSON.stringify(catalogue))}</script>`,
    ...files.map((file) => `<script type="application/json" id="model:${file}">${inScript(JSON.stringify(JSON.parse(read(join(here, 'models', file)))))}</script>`)].join('\n');
  const page = (embedded, code) => read(join(here, 'src/index.html'))
    .replace('<!-- styles -->', () => style).replace('<!-- data -->', () => embedded).replace('<!-- script -->', () => code);

  rmSync(output, { recursive: true, force: true });
  mkdirSync(join(output, 'site/models'), { recursive: true });
  writeFileSync(join(output, 'index.html'), page(data, `<script>${script}</script>`));
  writeFileSync(join(output, 'site/index.html'), page('', '<script src="app.js"></script>'));
  writeFileSync(join(output, 'site/app.js'), script);
  writeFileSync(join(output, 'site/catalogue.json'), JSON.stringify(catalogue, null, 2));
  for (const file of files) cpSync(join(here, 'models', file), join(output, 'site/models', file));
  console.log(`out/atelier/index.html: ${catalogue.models.length} machines, ${files.length} models, ${(Buffer.byteLength(read(join(output, 'index.html'))) / 1e6).toFixed(1)} MB`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
