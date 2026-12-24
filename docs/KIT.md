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
| `port` | `kind`: `item_in`, `energy_in`, `fluid_in`, `fluid_out`, `kinetic_in`, `firebox`; `face`; `cell`; `depth` (16) | The very block the player places, a whole block of 16 px. Leave its cell empty. `depth` from 7 to 10.6 draws only the front of `fluid_in` or `energy_in`, for a mechanism that needs the rest of the cell. The other ports are slanted, move or have details finer than a texel, and stay whole. `kinetic_in` turns the bone `<name>_gear` about the axis of its face; `firebox` holds coals and tongues of flame with real depth, which burn with `fireTracks(name, L, lit?)`. Only `item_in` is meant for `face: 'up'`. `item_in` carries a belt at 45 degrees with pale slats on the bone `<name>_belt`. |
| `beltTracks` | the port's name and options, then `L`, `spans` (`[[0, L]]`), `beat` (0.5 s a slat) | The belt of an `item_in` runs during each span. Put it in every clip where goods go in; without it the belt stands still. |
| `itemExit` | `face`, `cell`, `closing`: `curtain` or `flap`, `item`: `{ size: [across, height, along], metal: [ramp, level], hot }`; or `shallow: true` alone | The Item Output Port with a real mouth. Needs the cell behind its front free. Its sill closes the floor under the chute, level with the kerb of `floor` (3 cubes; `sill: false` leaves it out). Largest item: 8 x 2.4 x 4.4, smallest: 2 x 0.5 x 2; the kit refuses any other. `hot: true`: the item comes out glowing and cools on the chute, in two steps. `shallow: true`: the same rim round a mouth 3 px deep, open at the top, for a machine that needs the rest of the cell. The machine drops its own product behind the upper bar, on the tray (up to 11.4 px across, between 0.8 and 2.7 px behind the face); no `exitTracks`. |
| `exitTracks` | same options, then `{ L, t0, gone, ready, g }` | The item is there at full size, hidden, `ready` s before `t0`; pushed from `t0`; it speeds up on the chute; taken away at `gone`. Start the mould or press so that it ends just before `t0 - ready`. The clip lasts until the pusher is back: `L` is at least `t0 + 2.15`. |
| `brick` | `from`, `to`, `cut` (cut corners, every side stays 3 px or longer), `palette`: `orange`, `red`, `fire`; `seed`, `hide`, `openings`: `[[from, to], ...]`; `soot`: `[[x, y, z, radius], ...]`; `proud`: how many bricks stand out by 1 px, one cube each (refused when the wall has no room for them); `clear`: boxes where none may | One fired colour per brick, in five shades, on every face and round the corners: 72 normal, 24 light and 4 almost black bricks in a hundred (`MIX`, the same everywhere). A lit upper row, a shaded lower one, and about four bricks in ten flawed: a corner knocked off, set back in the wall's shadow, coming forward, burnt at an end. A flaw is two texels or more, never a dot. The joint under a brick is in its shadow. `openings` are boxes left empty, for the cells of the ports the wall goes round. A wall is 3 px thick or more, or a brick could not turn its corners. Heights in multiples of 3 end on a joint. Put `soot` above each fire. A machine near 400 cubes leaves `proud` out: the shading costs no cube. |
| `arch` | `at` (middle of its foot, on the wall), `face`, `w` (10 or more), `h` (3), `palette` (`orange`), `seed` | Bricks on edge and a keystone over an opening. 3 cubes. |
| `floor` | `variant`: `slabs`, `deck`, `brick`; `holes`: cells of the ports; `grates`: cells with an open grating (`deck`); `tone`: `dark` (slate and black iron, not for `brick`); `palette`, `seed` | Covers the footprint, 3 px high: the machine starts at y = 3. On 3 x 3 blocks `deck` takes 31 cubes, `slabs` 38; with several `holes`, `slabs` takes fewer. |
| `chimney` | `at` [x, z], `y0`, `y1`, `w` (8), `top`: `crown`, `cowl`, `pot`; `palette`, `door` (a face), `bands`, `foot`, `from`, `cause`, `when` if the fire goes out | Real flue, smoke included. `from` is the part it stands on or touches, `cause` the fire. A door needs 8.5 px of brickwork between the foot and the head; the bands stay above it, as many as fit. |
| `pipe` | `path`: points at right angles, `r` (1.5), `carries`: `steam`, `water`, `smoke`; `from`, `to`, `cause`; `clear`: centres of the valves on it | Copper and brass carry steam, blue carries water, dark iron carries smoke. `from` and `to` name the parts it touches. It is painted in lengths of 3 to 7 px, each with its tone, seams, patches, and green at the joints of copper: nothing to add by hand. |
| `exhaust`, `exhaustTracks` | `at` [x, z], `y0`, `y1`, `r`, `face`, `carries`, `from`, `cause`, `when`: `[[t0, t1], ...]`, `clip` (`'working'`): the clip, or list of clips, where it lets go | Open end with a lid that the pressure lifts. `cause` is the bone that moves just before each puff. The steam comes out in `clip` only, and `when` is in its time: put `exhaustTracks` in the same clip. A clip the machine does not have is an error. |
| `valve`, `valveTracks` | `at` (centre of the pipe), `pipe` (its name), `face` (`up` too: the wheel lies on top), `r`, `wheel` (half its width), `stem` (0: how much further out the wheel stands when the pipe is out of sight); then `L` and the spans when the liquid runs | The bone `<name>_wheel` opens in the 0.4 s before the liquid and closes in the 0.5 s after it. |
| `gauge`, `gaugeTracks` | `at` (centre of its back), `face`; then `value(t)` from 0 to 1 | |
| `lamp`, `lampTracks` | `at`, `face`, `colour`: `amber`, `red`, `white`; then `[[t0, t1], ...]` when lit | |
| `portal`, `panel` | `from`, `to`, `post`; `from`, `to`, `face`, `ramp` (`iv` by default; keep orange for exits and blue for entries) | Iron frame with feet and gussets; raised enamel panel. |
| `fallen(t, g)`, `keysOf(fn, t0, t1)` | | Motion of a part let go, and its keyframes, for anything else that falls. |
| `metal(ramp, level, deco)`, `rivets(step)`, `plated(mean)` | ramps `gm` frame, `st` bare steel, `bl` blue (in), `or` orange (out), `br` brass, `cu` copper; level 0 to 6 | The paint of the hand-placed blocks, for the parts the kit does not have. `plated` on every metal face of 20 texels or more. |

The bricks a player lays before a machine forms are drawn from the same colours by `node tools/pix/brick-block.mjs`: four tiles
of 16 x 16 in `concepts/pix/brick_block/`, any of which joins any other. Run it again when `BRICKS` or `MIX` changes.

The example to copy is `tools/pix/machines/kit_corner.mjs`: a small steam hammer with every rule green.

## Rules the lint checks

They bind a model as soon as it uses one part of the kit. Code `tools/lint/kit.mjs`, tests with a failing example of each
`tools/lint/kit.test.mjs`. On a machine made before the kit: `node tools/lint/kit-report.mjs <file.bbmodel>`.

| Check | Rule | Why |
|---|---|---|
| `kit-copy` | A part that says it comes from the kit has the cubes and texels the kit makes. | A part is judged once. Change its options, or the kit for everybody. |
| `kit-ports` | Every port is made by `port` or `itemExit`. One cut with `depth` shows the whole block's front, pixel for pixel, is closed at the back, and nothing goes more than 1 px into it in any clip. | K2 |
| `kit-brick` | One brick keeps the shades of one fired colour on all its faces; only its own mortar shows where it is chipped. No brickwork painted by hand. | K3, K4, R8 |
| `kit-floor` | A machine of two blocks or more stands on `floor`. | K1 |
| `kit-pipes` | Every pipe or vent, by its name (`pipe`, `vent`, `steam_main`, `water_feed`...), says what it carries, `from`, `to` and `cause`; it touches both ends; an open end lets something out, and its cause moves in the second before, or all the time when `when` is not given. A fire has no mechanism: as a cause it is at work while its flames are lit and move, so smoke ends within a second of the fire. | M1 |
| `kit-through` | No part goes more than 1 px into another in any clip, checked at 80 Hz and in between. A wanted contact is declared: `meta.contacts: [{ a, b, why }]`. A waiver for the pose at rest does not count. | M2 |
| `kit-item` | The product never grows or shrinks in view, appears where nobody sees it, and speeds up when it falls. `carried: [[t0, t1]]` on its joint when the machine lowers it. | M4 |

## Cubes and bones: one limit

400 cubes and 48 bones for the model a machine shows in the world, whatever its size: the limits of spec 032, which
`make perf-models` checks in Arffornia_Mods (`tools/perf/budgets.json`). `budget` in the lint reads the same two numbers
(`tools/lint/rules.json`) and counts what the export keeps: not the `preview_*` groups, but the `body` bone it makes for cubes outside any group.

One exception, by name: `space_elevator`, 1,500 cubes and 80 bones (`budgetExceptions`). Another big structure does not get
it for its size. The coming rocket is not covered here either: 152 bones in two groups, drawn by its own renderer, with its
own budget in `ops/fusee-budget.md`.

Until 2026-12-23 the lint counted moving bones only, 6 to 14 with the size of the machine. That number came with the first
version of the lint (5928f1d) without a measurement, and one fire, one exit and one gauge of the kit already take 7. What the
client benchmark of spec 032 allows to say (RTX 5080): 50 Smelters of 50 cubes and 6 bones cost 5.72 ms, the Elevator of
1,387 cubes and 65 bones about 2.0 ms. That puts a cube near 0.9 microseconds and a bone at 11 at most, because all the fixed cost of
each machine is counted with its bones. A bone is therefore not free: below 48, still remove the ones that show nothing.
