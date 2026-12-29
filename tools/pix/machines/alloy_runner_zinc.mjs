import { metaOf, runner } from './alloy_runner.mjs';

export const meta = metaOf('zinc');
export const build = (b) => runner(b, 'zinc');
