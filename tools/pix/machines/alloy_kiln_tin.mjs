import { kiln, metaOf } from './alloy_kiln.mjs';

export const meta = metaOf('tin');
export const build = (b) => kiln(b, 'tin');
