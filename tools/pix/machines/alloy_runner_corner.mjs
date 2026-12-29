// The channel round a corner: from a kiln in the south to the east
import { metaOf, runner } from './alloy_runner.mjs';

export const meta = metaOf('copper', false);
export const build = (b) => runner(b, 'copper', ['south', 'east']);
