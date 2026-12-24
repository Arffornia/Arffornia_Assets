// The same kiln for the structure of today, where the alloy is taken from the output port of a kiln
import { kiln, metaOf } from './alloy_kiln.mjs';

export const meta = metaOf('copper', true);
export const build = (b) => kiln(b, 'copper', { today: true });
