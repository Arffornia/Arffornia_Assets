#!/usr/bin/env node
// Builds the model and its clips, then the one-file page. ROCKET=c5 gives concept 5, the default is the close-up version c6.
// node c5_build.mjs [--page out/index.html] [--esbuild path] [--full]
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { Model } from '../../tools/da/kit.mjs';
import { clip, range } from './lib.mjs';
import { PAD, LEVELS } from './c5_spec.mjs';
import { pack } from './c5_kit.mjs';
import { GRADES, timing, idlePose, launchPose, lampBones, cues } from './c6_motion.mjs';
import { launchFx, idleFx, peakAlive, CAPS } from './c5_fx.mjs';

const SRC = process.env.ROCKET || 'c6', { build, meta } = await import(`./${SRC}_model.mjs`), ID = process.env.LOOK ? `look_${process.env.LOOK}${process.env.BASE ? `_${process.env.BASE}` : ''}` : SRC;
const HERE = path.dirname(new URL(import.meta.url).pathname), ROOT = path.resolve(HERE, '../..'), arg = (k) => { const i = process.argv.indexOf(k); return i < 0 ? null : process.argv[i + 1]; };
const b = new Model(`${ID}_rocket`, { kind: 'machine', status: 'concept', texelsPerBlock: 16, tier: 1, joints: {}, ...meta }); build(b);
// clips sampled from the same functions the page runs
const bake = (name, len, at, loop) => { const keys = {}; for (const t of range(41).map((i) => (len * i) / 40)) for (const [k, v] of Object.entries(at(t))) for (const c of ['p', 'r', 's']) if (v[c]) (keys[k] ||= new Set()).add(c); const CH = { p: 'position', r: 'rotation', s: 'scale' }, REST = { p: [0, 0, 0], r: [0, 0, 0], s: [1, 1, 1] }, memo = new Map(), get = (t) => memo.get(t) || memo.set(t, at(t)).get(t);
  clip(b, name, len, Object.fromEntries(Object.entries(keys).map(([k, cs]) => [k, Object.fromEntries([...cs].map((c) => [CH[c], (t) => (get(t)[k]?.[c] || REST[c]).map((v) => (c === 's' ? Math.max(0.01, v) : v))]))])), loop); };
const all = (p) => ({ ...p.bones, ...lampBones(p.sig) });
// the full cycle for the middle of the game, and the launch of a hard goal for the three other sizes
bake('idle', 8, (t) => all(idlePose(0, (t * 2 * Math.PI) / (8 * 0.9))), true); bake('filling', 24, (t) => all(idlePose(t / 24))); bake('loading', 36, (t) => all(idlePose(1, 0, t / 36)));
for (const G of GRADES) bake(G.id, timing(G.g).end, (t) => all(launchPose(G.g, t)));
for (const L of LEVELS) if (L.i !== 2) { bake(`idle_${L.id}`, 1, () => all(idlePose(0, 0, 0, L.i)), true); bake(`launch_goal_${L.id}`, timing(1, L.i).end, (t) => all(launchPose(1, t, 0, L.i))); }
b.meta = { ...b.meta, pad: PAD, levels: LEVELS, grades: GRADES.map((g) => LEVELS.map((l) => { const { L, ...q } = timing(g.g, l.i); return q; })), cues: GRADES.map((g) => LEVELS.map((l) => cues(g.g, l.i))) };
// faces that no camera of c5_seen.mjs ever sees are not drawn; cubes left without a face are dropped
const print = crypto.createHash('sha1').update(b.elements.map((e) => [e.name, e.from, e.to, e.rotation].join()).join()).digest('hex'), seenFile = path.join(HERE, `${ID}_seen.json`), full = b.elements.length, ORDER = ['north', 'south', 'east', 'west', 'up', 'down'];
b.meta.print = print; b.oneSeed = SRC !== 'c5'; if (!process.argv.includes('--full') && fs.existsSync(seenFile)) { const s = JSON.parse(fs.readFileSync(seenFile, 'utf8')); if (s.print !== print) console.log(`! ${ID}_seen.json is for another shape, run c5_seen.mjs: nothing dropped`); else { const bits = Buffer.from(s.seen, 'base64'), gone = new Set(); b.elements.forEach((e, i) => { ORDER.forEach((f, k) => { const n = i * 6 + k; if (!((bits[n >> 3] >> (n & 7)) & 1)) e._hide.add(f); }); if (e._hide.size === 6) gone.add(e.uuid); }); b.elements = b.elements.filter((e) => !gone.has(e.uuid)); const clean = (l) => l.filter((g) => typeof g !== 'string' || !gone.has(g)).map((g) => { if (typeof g !== 'string') g.children = clean(g.children); return g; }); b.root = clean(b.root); } }
const count = (g) => g.children.reduce((s, c) => s + (typeof c === 'string' ? 1 : count(c)), 0), twin = count(b.root.find((g) => g.name === 'booster_l'));
const bare = [], look = (g) => { for (const c of g.children) if (typeof c !== 'string') { if (/^(load|unit|cur|tl_on|badge|mark|cd_on|frost_|soot|gridfin_|claw_|jaw_|finger_|fore_|sg_|bay\d|hold|fl_)/.test(c.name) && !count(c)) bare.push(c.name); look(c); } }; look({ children: b.root }); const still = b.anims.filter((a) => !Object.values(a.animators).some((x) => x.keyframes.length)).map((a) => a.name);
if (bare.length || still.length) throw new Error(`bones without a cube: ${bare.join(' ')}; clips without a key: ${still.join(' ')}`);
const r = pack(b), blocks = b.elements.filter((e) => /^port_block/.test(e.name)).length, shell = b.elements.filter((e) => /^(frost|soot)_/.test(e.name)).length, faces = b.elements.reduce((s, e) => s + Object.values(e.faces).filter((f) => f.texture !== null).length, 0);
fs.mkdirSync(path.join(HERE, 'models'), { recursive: true }); fs.writeFileSync(path.join(HERE, `models/${ID}_rocket.bbmodel`), JSON.stringify(r.bbmodel));
console.log(`${ID}_rocket: ${b.elements.length} cubes of ${full} (${twin} are the second booster, ${shell} frost and soot shells, ${blocks} are the seven real port blocks), ${faces} faces, texture ${r.atlas.join(' x ')} (${r.used} % used), ${b.anims.length} clips; most puffs alive at once, by level: ${LEVELS.map((l) => { const d = launchFx(1, CAPS.high, l.i); return `${l.id} ${peakAlive(d)} of ${d.misc.length / 4}`; }).join(', ')}`);

const page = arg('--page'); if (page) {
  const tmp = path.join(ROOT, 'out/space-elevator-2'); fs.mkdirSync(tmp, { recursive: true }); const js = path.join(tmp, 'c5.min.js');
  execFileSync(arg('--esbuild') || 'esbuild', [path.join(HERE, 'c5_page/main.js'), '--bundle', '--format=iife', '--target=es2022', '--minify', `--define:process.env.LOOK=${JSON.stringify(process.env.LOOK || '')}`, `--define:process.env.BASE=${JSON.stringify(process.env.BASE || '')}`, `--outfile=${js}`, '--log-level=warning'], { stdio: 'inherit' });
  const font = (f, n, w, t) => `@font-face{font-family:'${n}';font-weight:${w};src:url(data:font/${t};base64,${fs.readFileSync(path.join(ROOT, 'ui/fonts', f)).toString('base64')})}`, model = (id, f, drop) => { const j = JSON.parse(fs.readFileSync(path.join(HERE, 'models', f), 'utf8')); if (drop) { delete j.arffornia; } j.animations = []; return `<script type="application/json" id="m-${id}">${JSON.stringify(j).replace(/<\//g, '<\\/')}</script>\n`; };
  const head = fs.readFileSync(path.join(HERE, 'c5_page/head.html'), 'utf8').replace('/*FONTS*/', () => font('ChakraPetch-Bold.ttf', 'Chakra Petch', 700, 'ttf') + font('Montserrat-400.woff2', 'Montserrat', 400, 'woff2') + font('Montserrat-600.woff2', 'Montserrat', 600, 'woff2'));
  fs.mkdirSync(path.dirname(page), { recursive: true }); fs.writeFileSync(page, head + model('c5', `${ID}_rocket.bbmodel`) + `<script>${fs.readFileSync(js, 'utf8').replace(/<\/script/g, '<\\/script')}</script></body></html>\n`); console.log(`page ${page}: ${(fs.statSync(page).size / 1e6).toFixed(1)} MB`);
}
