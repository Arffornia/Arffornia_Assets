#!/usr/bin/env node
// The bones of the two draws, for the export of the game. Which ones move is measured over the loading and the three flights, not guessed from names.
// node c6_groups.mjs [--write]   writes models/c6_groups.json
import { MODEL } from './c5_spec.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { GROUND, LEVEL_ONLY, isBone } from './c6_bones.mjs';
import { timing, idlePose, launchPose } from './c6_motion.mjs';

const HERE = path.dirname(new URL(import.meta.url).pathname), j = JSON.parse(fs.readFileSync(path.join(HERE, `models/${MODEL}_rocket.bbmodel`), 'utf8')), by = new Map(j.elements.map((e) => [e.uuid, e]));
const info = new Map(), faces = (e) => Object.values(e.faces).filter((f) => f.texture !== null && f.texture !== undefined).length;
const walk = (nodes, chain) => { let own = 0; for (const n of nodes) { if (typeof n === 'string') { own += faces(by.get(n)); continue; } const q = { name: n.name, chain, rot: (n.rotation || [0, 0, 0]).map((v) => +(+v).toFixed(2)) }; info.set(n.name, q); q.faces = walk(n.children, [...chain, n.name]); own += q.faces; } return own; };
walk(j.outliner, []);
const key = (b) => JSON.stringify([b?.p, b?.r, b?.s].map((v, i) => (v || (i === 2 ? [1, 1, 1] : [0, 0, 0])).map((x) => Math.round(x * 500) / 500)));
const hid = (b) => b?.s && b.s[0] < 0.011, LEVELS = [0, 1, 2, 3], moves = LEVELS.map(() => new Set()), seen = LEVELS.map(() => new Set());
for (const L of LEVELS) { const first = new Map(), look = (B) => { for (const n of info.keys()) { const k = key(B[n]); if (!hid(B[n])) seen[L].add(n); if (!first.has(n)) first.set(n, k); else if (first.get(n) !== k) moves[L].add(n); } };
  for (let i = 0; i <= 60; i++) { look(idlePose(i / 60, i * 0.7, 0, L).bones); look(idlePose(1, i * 0.7, i / 60, L).bones); }
  for (const g of [0, 1, 2]) { const G = timing(g, L); for (let t = 0; t <= G.end + 5; t += 0.5) look(launchPose(g, t, 0, L).bones); } }
// frost and soot follow the state of the site, not the clock: the game scales them too
for (const n of info.keys()) if (/^(frost|soot2?)_/.test(n)) for (const L of LEVELS) moves[L].add(n);
const under = (n, L) => info.get(n).chain.every((c) => seen[L].has(c)) && seen[L].has(n), moving = [...info.keys()].filter((n) => LEVELS.some((L) => moves[L].has(n))), out = { core: [], ground: [] };
for (const n of moving) { const q = info.get(n), g = GROUND.test(n) ? 'ground' : 'core', parent = [...q.chain].reverse().find((c) => moving.includes(c)) || null, rest = q.chain.slice(parent ? q.chain.indexOf(parent) + 1 : 0).filter((c) => info.get(c).rot.some(Boolean)); out[g].push({ name: n, parent, levels: LEVELS.filter((L) => moves[L].has(n) && under(n, L)).map((l) => l + 1), ...(q.rot.some(Boolean) ? { rotation: q.rot } : {}), ...(rest.length ? { turnedBy: rest } : {}) }); }
const levelOnly = [...info.keys()].filter((n) => !moving.includes(n) && LEVELS.some((L) => !under(n, L)) && LEVELS.some((L) => under(n, L)) && !info.get(n).chain.some((c) => LEVELS.some((L) => !seen[L].has(c)))).map((n) => ({ name: n, levels: LEVELS.filter((L) => under(n, L)).map((l) => l + 1) }));
for (const g of ['core', 'ground']) console.log(g.padEnd(7), out[g].length, 'bones, per level', LEVELS.map((L) => out[g].filter((b) => b.levels.includes(L + 1)).length).join(' '));
const cross = [...out.core, ...out.ground].filter((b) => b.parent && GROUND.test(b.parent) !== GROUND.test(b.name)); if (cross.length) console.log('! parent in the other draw:', cross.map((b) => `${b.name}<${b.parent}`).join(' '));
const wrong = moving.filter((n) => LEVEL_ONLY.test(n)); if (wrong.length) console.log('! moves but listed as level only:', wrong.join(' ')); const missing = moving.filter((n) => !isBone(n)); if (missing.length) console.log('! moves but not listed:', missing.join(' '));
// faces on screen at each level, fixed and moving, in each draw
const count = { core: LEVELS.map(() => [0, 0]), ground: LEVELS.map(() => [0, 0]) }, tally = (nodes, chain) => { for (const n of nodes) { if (typeof n !== 'string') { tally(n.children, [...chain, n.name]); continue; } const f = faces(by.get(n)), g = meta.has(n) ? 'ground' : 'core', m = chain.some((c) => moving.includes(c)) ? 1 : 0; LEVELS.forEach((L) => { if (chain.every((c) => seen[L].has(c))) count[g][L][m] += f; }); } }, meta = new Set(j.elements.slice(j.arffornia.anchors.ground).map((e) => e.uuid)); tally(j.outliner, []);
for (const g of ['core', 'ground']) console.log(`faces ${g}`.padEnd(13), 'fixed', count[g].map((v) => v[0]).join(' '), ' moving', count[g].map((v) => v[1]).join(' ')); console.log('faces both   ', 'fixed', LEVELS.map((L) => count.core[L][0] + count.ground[L][0]).join(' '), ' moving', LEVELS.map((L) => count.core[L][1] + count.ground[L][1]).join(' '));
const idle = [...info.keys()].filter((n) => isBone(n) && !LEVEL_ONLY.test(n) && !moving.includes(n)); console.log('listed, never moves:', idle.join(' '));
// the 18 classes a game shader switches, the longest prefix wins; cd_on and tl_on are the countdown, badges and marks are chosen once per flight
const CLASSES = ['red', 'fl', 'arm', 'ca', 'lever', 'house', 'dock', 'sign', 'guide', 'stand', 'yard', 'plot', 'gauge', 'cap', 'bay', 'go', 'warn', 'other'];
const lamps = {}; for (const e of j.elements) if (/^lit_/.test(e.name)) { const k = e.name.slice(4).replace(/[-#\d].*/, ''), c = CLASSES.filter((q) => k.startsWith(q)).sort((a, b) => b.length - a.length)[0] || (/^(cd|tl)$/.test(k) ? 'countdown' : 'other'); (lamps[c] ||= new Set()).add(k); } for (const [c, v] of Object.entries(lamps)) lamps[c] = [...v]; console.log('lamp classes:', CLASSES.length, JSON.stringify(lamps));
if (process.argv.includes('--write')) fs.writeFileSync(path.join(HERE, `models/${MODEL}_groups.json`), JSON.stringify({ ...out, levelOnly, lampClasses: CLASSES, lamps }, null, 1) + '\n');
