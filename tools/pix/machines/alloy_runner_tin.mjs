import { metaOf, runner } from './alloy_runner.mjs';

export const meta = metaOf('tin');
export const build = (b) => runner(b, 'tin');
