// node check.mjs : lists every object that breaks Minecraft's rules, for each place and each small stage. Exit code 1 when there is one.
import { PLACES, STAGES } from './scenes.js';
let bad = 0; for (const [kind, set] of [['décor', PLACES], ['scène', STAGES]]) for (const [id, f] of Object.entries(set)) { const w = f(), l = w.check(); bad += l.length; console.log(`${kind} ${id} : ${w.b.size} cases, ${w.machines.length} machines, ${w.players.length} joueurs, ${l.length} défaut(s)`); l.slice(0, 12).forEach((t) => console.log('  - ' + t)); }
process.exit(bad ? 1 : 0);
