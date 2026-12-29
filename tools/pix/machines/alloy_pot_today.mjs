// The pot for the structure of today: a closed mould at its foot, the alloy is taken from a kiln
import { metaOf, pot } from './alloy_pot.mjs';

export const meta = metaOf(true);
export const build = (b) => pot(b, { today: true });
