# The kit: shared parts of every machine

Owner, 2026-12-23 (K1 to K7): a part is judged once and every machine uses it. Code: `tools/pix/kit.mjs`. The metal is painted
with the recipe of the hand-placed blocks, so ports and machine are one family.

```js
import { brick, exitTracks, fireTracks, floor, itemExit, port } from '../kit.mjs';

export const meta = { title: 'My machine', footprint: [3, 3], height: 2, tier: 0, density: true };
export function build(b) {
  floor(b, 'floor', { variant: 'slabs', holes: [[1, 0], [1, 2], [2, 1]] });
  port(b, 'ore', { kind: 'item_in', face: 'north', cell: [1, 0] });
  port(b, 'fire', { kind: 'firebox', face: 'south', cell: [1, 0] });
  const OUT = { face: 'east', cell: [1, 0], closing: 'curtain' };
  itemExit(b, 'out', OUT);
  brick(b, 'wall', { from: [-18, 3, -7.9], to: [7.9, 18, 7.9], palette: 'orange' });
  b.anim('working', 8, { ...exitTracks(b, 'out', OUT, { L: 8, t0: 2, gone: 6 }), ...fireTracks('fire', 8) });
}
```

Options are plain JSON: a part writes itself in `b.meta.kit`, and the lint builds it again from there. A part also adds its own
ports, joints, waivers and effects to `b.meta`. **Do not declare them a second time in `meta`.** Names are free, one per part.

| Part | Options | Notes |
|---|---|---|
| `port` | `kind`: `item_in`, `energy_in`, `fluid_in`, `fluid_out`, `kinetic_in`, `firebox`; `face`; `cell`; `depth` (16) | The very block the player places, a whole block of 16 px. Leave its cell empty. `depth` from 7 to 10.6 draws only the front of `fluid_in` or `energy_in`, for a mechanism that needs the rest of the cell. The other ports are slanted, move or have details finer than a texel, and stay whole. `kinetic_in` turns the bone `<name>_gear` about the axis of its face; `firebox` burns with `fireTracks(name, L, lit?)`. Only `item_in` is meant for `face: 'up'`. |
| `itemExit` | `face`, `cell`, `closing`: `curtain` or `flap`, `item`: `{ size: [across, height, along], metal: [ramp, level] }` | The Item Output Port with a real mouth. Needs the cell behind its front free. Largest item: 8 x 2.4 x 4.4, smallest: 2 x 0.5 x 2; the kit refuses any other. |
| `exitTracks` | same options, then `{ L, t0, gone, ready, g }` | The item is there at full size, hidden, `ready` s before `t0`; pushed from `t0`; it speeds up on the chute; taken away at `gone`. Start the mould or press so that it ends just before `t0 - ready`. The clip lasts until the pusher is back: `L` is at least `t0 + 2.15`. |
| `brick` | `from`, `to`, `cut` (cut corners, every side stays 3 px or longer), `palette`: `orange`, `red`, `fire`; `seed`, `hide` | One flat colour per brick, on every face and round the corners. A wall is 3 px thick or more, or a brick could not turn its corners. Heights in multiples of 3 end on a joint. |
| `floor` | `variant`: `slabs`, `deck`, `brick`; `holes`: cells of the ports; `grates`: cells with an open grating (`deck`); `palette`, `seed` | Covers the footprint, 3 px high: the machine starts at y = 3. |
| `chimney` | `at` [x, z], `y0`, `y1`, `w` (8), `top`: `crown`, `cowl`, `pot`; `palette`, `door` (a face), `bands`, `foot`, `from`, `cause`, `when` if the fire goes out | Real flue, smoke included. `from` is the part it stands on or touches, `cause` the fire. A door needs 8.5 px of brickwork between the foot and the head; the bands stay above it, as many as fit. |
| `pipe` | `path`: points at right angles, `r` (1.5), `carries`: `steam`, `water`, `smoke`; `from`, `to`, `cause` | Copper and brass carry steam, blue carries water, dark iron carries smoke. `from` and `to` name the parts it touches. |
| `exhaust`, `exhaustTracks` | `at` [x, z], `y0`, `y1`, `r`, `face`, `carries`, `from`, `cause`, `when`: `[[t0, t1], ...]`, `clip` (`'working'`): the clip, or list of clips, where it lets go | Open end with a lid that the pressure lifts. `cause` is the bone that moves just before each puff. The steam comes out in `clip` only, and `when` is in its time: put `exhaustTracks` in the same clip. A clip the machine does not have is an error. |
| `valve` | `at` (centre of the pipe), `pipe` (its name), `face`, `r` | The bone `<name>_wheel` turns if the clip opens it. |
| `gauge`, `gaugeTracks` | `at` (centre of its back), `face`; then `value(t)` from 0 to 1 | |
| `lamp`, `lampTracks` | `at`, `face`, `colour`: `amber`, `red`, `white`; then `[[t0, t1], ...]` when lit | |
| `portal`, `panel` | `from`, `to`, `post`; `from`, `to`, `face`, `ramp` (`iv` by default; keep orange for exits and blue for entries) | Iron frame with feet and gussets; raised enamel panel. |
| `fallen(t, g)`, `keysOf(fn, t0, t1)` | | Motion of a part let go, and its keyframes, for anything else that falls. |
| `metal(ramp, level, deco)`, `rivets(step)`, `plated(mean)` | ramps `gm` frame, `st` bare steel, `bl` blue (in), `or` orange (out), `br` brass, `cu` copper; level 0 to 6 | The paint of the hand-placed blocks, for the parts the kit does not have. `plated` on every metal face of 20 texels or more. |

The example to copy is `tools/pix/machines/kit_corner.mjs`: a small steam hammer with every rule green.

## Rules the lint checks

They bind a model as soon as it uses one part of the kit. Code `tools/lint/kit.mjs`, tests with a failing example of each
`tools/lint/kit.test.mjs`. On a machine made before the kit: `node tools/lint/kit-report.mjs <file.bbmodel>`.

| Check | Rule | Why |
|---|---|---|
| `kit-copy` | A part that says it comes from the kit has the cubes and texels the kit makes. | A part is judged once. Change its options, or the kit for everybody. |
| `kit-ports` | Every port is made by `port` or `itemExit`. One cut with `depth` shows the whole block's front, pixel for pixel, is closed at the back, and nothing goes more than 1 px into it in any clip. | K2 |
| `kit-brick` | One brick, one colour on all its faces. No brickwork painted by hand. | K3, K4 |
| `kit-floor` | A machine of two blocks or more stands on `floor`. | K1 |
| `kit-pipes` | Every pipe or vent, by its name (`pipe`, `vent`, `steam_main`, `water_feed`...), says what it carries, `from`, `to` and `cause`; it touches both ends; an open end lets something out, and its cause moves in the second before, or all the time when `when` is not given. | M1 |
| `kit-through` | No part goes more than 1 px into another in any clip, checked at 80 Hz and in between. A wanted contact is declared: `meta.contacts: [{ a, b, why }]`. A waiver for the pose at rest does not count. | M2 |
| `kit-item` | The product never grows or shrinks in view, appears where nobody sees it, and speeds up when it falls. `carried: [[t0, t1]]` on its joint when the machine lowers it. | M4 |

## Where the four machines stand (2026-12-23)

| Machine | Ports | Brick | Floor | Pipes | Through | Item |
|---|---|---|---|---|---|---|
| Assembler v8 | 4 by hand | firebox, hearth | slate deck | 8 say nothing | 4 pairs | 4 grow in view |
| Smelter, second finish | right blocks, placed by hand | kiln and chimney | iron deck | chimney, door | none | ingot grows, and slides at a constant speed |
| Bell vessel v3 | 3 by hand | hearth, stack | slabs | 46 say nothing | 22 pairs | none |
| Great wheel v2 | 2 by hand | stack | slabs | 29 say nothing | 34 pairs, the rod through the knee and the tie rod first | none |

Many pairs of the bell and the wheel are pins in their holes: declare them. The others are real.
