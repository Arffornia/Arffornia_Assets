import { kiln, metaOf } from './alloy_kiln.mjs';

export const meta = metaOf('zinc');
export const build = (b) => kiln(b, 'zinc');
