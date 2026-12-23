# The kit: shared parts of every machine

Owner, 2026-12-23 (K1 to K7): a part is judged once and every machine uses it. Code: `tools/pix/kit.mjs`. The metal is painted
with the recipe of the hand-placed blocks, so ports and machine are one family.

```js
import { brick, exitTracks, fireTracks, itemExit, port } from '../kit.mjs';

export function build(b) {
  port(b, 'ore', { kind: 'item_in', face: 'north', cell: [1, 0] });
  port(b, 'fire', { kind: 'firebox', face: 'south', cell: [1, 0] });
  const OUT = { face: 'east', cell: [1, 0], closing: 'curtain' };
  itemExit(b, 'out', OUT);
  brick(b, 'wall', { from: [-16, 3, -8], to: [16, 20, 8], palette: 'orange' });
  b.anim('working', 8, { ...exitTracks(b, 'out', OUT, { L: 8, t0: 2, gone: 6 }), ...fireTracks('fire', 8) });
}
```

Options are plain JSON: a part writes itself in `b.meta.kit`, and the lint builds it again from there. A part also adds its own
ports, joints, waivers and effects to `b.meta`. **Do not declare them a second time in `meta`.** Names are free, one per part.

| Part | Options | Notes |
|---|---|---|
| `port` | `kind`: `item_in`, `energy_in`, `fluid_in`, `fluid_out`, `kinetic_in`, `firebox`; `face`; `cell` | The very block the player places, a whole block of 16 px. Leave its cell empty. `kinetic_in` turns the bone `<name>_gear` about the axis of its face; `firebox` burns with `fireTracks(name, L, lit?)`. Only `item_in` is meant for `face: 'up'`. |
| `itemExit` | `face`, `cell`, `closing`: `curtain` or `flap`, `item`: `{ size: [across, height, along], metal: [ramp, level] }` | The Item Output Port with a real mouth. Needs the cell behind its front free. Largest item: 8 x 2.4 x 4.6. |
| `exitTracks` | same options, then `{ L, t0, gone, ready, g }` | The item is there at full size, hidden, `ready` s before `t0`; pushed from `t0`; it speeds up on the chute; taken away at `gone`. Start the mould or press so that it ends just before `t0 - ready`. |
| `brick` | `from`, `to`, `cut` (cut corners), `palette`: `orange`, `red`, `fire`; `seed`, `hide` | One flat colour per brick, on every face and round the corners. Heights in multiples of 3 end on a joint. |
| `fallen(t, g)`, `keysOf(fn, t0, t1)` | | Motion of a part let go, and its keyframes, for anything else that falls. |
| `metal(ramp, level, deco)`, `rivets(step)` | ramps `gm` frame, `st` bare steel, `bl` blue (in), `or` orange (out), `br` brass, `cu` copper; level 0 to 6 | The paint of the hand-placed blocks, for the parts the kit does not have. |
