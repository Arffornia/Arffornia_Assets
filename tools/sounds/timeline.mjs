// When each sound of a launch plays, computed from the rocket's own motion so that the two cannot drift apart.
// node timeline.mjs <folder of c5_motion.mjs>   -> sounds/rocket_timeline.json
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const dir = resolve(process.argv[2] ?? '../../concepts/space-elevator-2');
const { timing, launchPose, WARM, SHIP_WARM } = await import(`${dir}/c5_motion.mjs`);
const LEVEL = 2, B = 16, round = (v, d = 2) => +v.toFixed(d);
// the three launches differ by what is laid on the same engine, not by three sets of files
const LAYERS = [{ 'rocket.roar_near': 0.7 }, { 'rocket.roar_near': 0.9, 'rocket.roar_deep': 0.9 }, { 'rocket.roar_near': 1, 'rocket.roar_deep': 1, 'rocket.roar_crackle': 1 }];

function launch(grade) {
  const G = timing(grade, LEVEL), { F, I, C, S, Ts, end, hug, down, hoses, fuel } = G, quick = !grade, cues = [], loops = [];
  const cue = (t, sound, volume, pitch, source, why) => cues.push({ t: round(t), sound, volume, pitch, source, why }), loop = (from, to, sound, volume, pitch, source, why) => loops.push({ from: round(from), to: round(to), sound, volume, pitch, source, why });
  cue(0.25, 'rocket.horn', quick ? 0.5 : 0.9, 1, 'tower', 'the crane rises');
  if (grade === 2) cue(3.1, 'rocket.horn', 0.8, 1.335, 'tower', 'second call, a fourth higher');
  for (let k = Math.floor(F); k > F - I; k--) cue(F - k, 'rocket.countdown_tick', 1, k <= 3 ? 1.12 : 1, 'pad', `${k} s before lift-off`);
  cue(I - (quick ? 1.2 : 2.6), 'rocket.vent', 0.8, 1, 'pad', 'the hoses let go');
  if (!quick) { cue(F - 3.6, 'rocket.arms_close', 0.8, 1.06, 'tower', 'the arms swing away'); cue(I - 2.2, 'rocket.vent', 0.6, 0.7, 'pad', 'the water curtain falls'); }
  cue(I, 'rocket.ignition', quick ? 0.7 : 1, 1, 'ship', 'the engines light');
  cue(F, 'rocket.metal_catch', 0.45, 1.25, 'pad', 'the clamps let go');
  if (G.boosters) {
    cue(Ts, 'rocket.separation', 1, 1, 'boosters', 'the boosters leave'); cue(Ts + 2, 'rocket.relight', 0.5, 1.1, 'boosters', 'short burn to turn back');
    cue(C - WARM - 0.6, 'rocket.sonic_knock', 1, 1, 'boosters', 'they fall faster than sound'); cue(C - WARM, 'rocket.relight', 0.9, 1, 'boosters', 'braking burn');
    cue(C, 'rocket.metal_catch', 0.9, 1.1, 'tower', 'right booster caught'); cue(C + 0.45, 'rocket.metal_catch', 0.9, 1.02, 'tower', 'left booster caught');
    cue(C + 2.5, 'rocket.cooldown_ticks', 0.8, 1.05, 'tower', 'hot metal in the arms');
    loop(hug[0], hug[1] - 1.8, 'rocket.arms_move', 0.8, 1, 'tower', 'the arms bring the boosters in'); cue(hug[1] - 1.8, 'rocket.arms_close', 0.9, 1, 'tower', 'they lock against the ship');
  }
  cue(S - SHIP_WARM - 1, 'rocket.sonic_knock', quick ? 0.6 : 1, 0.94, 'ship', 'the ship falls faster than sound'); cue(S - SHIP_WARM - 0.4, 'rocket.relight', quick ? 0.7 : 1, 0.92, 'ship', 'braking burn');
  cue(S, 'rocket.metal_catch', quick ? 0.8 : 1, 0.9, 'tower', 'the cradle closes on the ship'); cue(S + 1.6, 'rocket.cooldown_ticks', 0.8, 0.95, 'tower', 'hot metal in the cradle');
  loop(down[0], down[1], 'rocket.arms_move', 0.9, 0.84, 'tower', 'the winch lowers everything'); cue(down[1], 'rocket.delivery_clunk', 1, 0.7, 'pad', 'the rocket stands on its pad');
  cue(hoses[1] - 0.27, 'rocket.delivery_clunk', 0.6, 1.2, 'pad', 'the hoses are back'); loop(fuel[0], fuel[1], 'rocket.pump_loop', 0.9, 1, 'pad', 'filling, from pitch 0.9 to 1.1');
  cue(fuel[1], 'rocket.vent', 0.9, 1, 'pad', 'full: the valve blows off'); cue(end - 0.4, 'rocket.horn', 0.35, 1.5, 'tower', 'ready again');
  // what the engines do: [seconds, ship power, ship height, booster power, booster height], heights in blocks over the pad
  const engines = [];
  for (let i = 0; i <= end * 5; i++) {
    const t = i / 5, { bones, sig } = launchPose(grade, t, 0, LEVEL), of = (k) => sig.flames.find((f) => f.on === k)?.k ?? 0, y = (k) => Math.round(Math.max(0, (bones[k].p?.[1] ?? 0) / B)), s = of('ship'), b = of('r');
    if (s || b) engines.push([t, round(s), s ? y('ship') : 0, round(b), b ? y('booster_r') : 0]);
  }
  // where the rocket is, twice a second while it moves: [seconds, ship height, booster height]
  const path = [];
  for (let i = 0; i <= end * 2; i++) { const { bones } = launchPose(grade, i / 2, 0, LEVEL), y = (k) => Math.min(999, Math.round(Math.max(0, (bones[k].p?.[1] ?? 0) / B))), row = [i / 2, y('ship'), y('booster_r')], last = path.at(-1); if (!last || last[1] !== row[1] || last[2] !== row[2] || i / 2 === end) path.push(row); }
  const marks = { ignition: I, liftoff: F, separation: G.boosters ? Ts : null, boosters_caught: G.boosters ? C : null, ship_caught: S, lowering: down[0], seated: down[1], hug: hug ? hug[0] : null, fuel: fuel[0], full: fuel[1], end };
  return { id: G.id, marks: Object.fromEntries(Object.entries(marks).map(([k, v]) => [k, v === null ? null : round(v)])), layers: LAYERS[grade], cues: cues.sort((a, b) => a.t - b.t), loops, engines, path };
}
const source = execFileSync('git', ['-C', dir, 'log', '-1', '--format=%h', '--', 'c5_motion.mjs', 'c5_spec.mjs'], { encoding: 'utf8' }).trim();
const out = { from: `concepts/space-elevator-2/c5_motion.mjs at ${source}`, blocks_per_second_of_sound: 90, launches: [0, 1, 2].map(launch) };
writeFileSync(new URL('../../sounds/rocket_timeline.json', import.meta.url), `${JSON.stringify(out, null, 1).replace(/\[\s+([-\d.,\s]+?)\s+\]/g, (_, v) => `[${v.replace(/\s+/g, ' ')}]`)}\n`);
for (const l of out.launches) { console.log(l.id, JSON.stringify(l.marks)); console.log(l.cues.map((c) => `${c.t}:${c.sound.slice(7)}`).join(' ')); }
