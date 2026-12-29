// Alloy Furnace, runner above the output chute (fourth kiln): no pier, the block below stays free for a conveyor.
import { metaOf, runner } from './alloy_runner.mjs';
const base = metaOf('copper'), why = 'held by its two neighbours, the pot and the kiln or the next runner: this file is one block of a longer channel';
export const meta = { ...base, lint: { allow: [...base.lint.allow, ...['trough#*', 'yoke'].map((a) => ({ a, check: 'floating', why }))] } };
export const build = (b) => runner(b, 'copper', ['north', 'south'], { pier: false });
