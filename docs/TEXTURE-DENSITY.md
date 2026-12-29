# Texture density: the specification every machine follows

Status: **proposed**, waits for the owner's approval with the second finish of the Smelter. Date: 2026-12-23.

Owner, 2026-12-23, in front of the assembled Smelter: the textures are "very big", "not very detailed" and above all
"very uniform", on the metal floor and on the kiln. He asked for a specification that holds for every machine. This
replaces the 2026-12-09 direction for the Smelter ("few large flat colour areas"). It does not change the texel size:
**16 px per block**, like vanilla. Density comes from what is drawn on the texels.

## The rule

| # | Rule | Checked by |
|---|---|---|
| 1 | **No smooth patch.** At most 40% of the drawn texels lie in one-colour patches of more than 20 texels. | lint `density`, `flat` |
| 2 | **No wallpaper.** On faces 20 texels wide or more, at most 70% of the texels equal the texel a fixed step further, for the best step from 4 to 12. | lint `density`, `repeat` |
| 3 | **No noise.** At most 12% of the texels stand alone, with no neighbour of their colour. | lint `density`, `lone` |
| 4 | **Every mark has a cause**: a joint, a rivet, a chipped corner, rust under a rivet or on a lower edge, soot above a fire. | reviewer |
| 5 | **Every material has a unit** (brick, plate, plank) and each unit has its own tone. One in ten differs clearly. | reviewer |
| 6 | **Wear follows use**: soot over the fire and at the crown, rust and soot on the floor in front of the openings. | reviewer |
| 7 | **No wall is a plain square.** A mass wider than a block has cut corners, a step, a post or a band. | lint `relief`, reviewer |
| 8 | **The player's blocks are found again.** Each port or firebox placed by hand is on the assembled machine, in its own cell, with its own shape and texels. | lint `ports` with `block`: it exists, stands in its cell and its front is at the boundary. Shape and texels: reviewer |
| 9 | **Every energy has a visible, linked source**: fire, shaft, cable or pipe, followed by eye from the port to the part it drives. | reviewer |

Rules 1 to 3 are errors for a model whose `meta` says `density: true`. Every new machine declares it: the lint warns when
a machine does not, and the older ones keep that warning until they are repainted. They gate from phase P3.

## Where the numbers come from

`node tools/pix/density.mjs <file.bbmodel>`, measured on 2026-12-23:

| Model | Owner's verdict | flat | repeat | lone |
|---|---|---|---|---|
| Smelter, first finish | too uniform | 0.50 | 0.95 | 0.03 |
| Space Elevator | smooth, cheap rings | 0.51 | 0.85 | 0.07 |
| Bell vessel, version 1 | not judged on texture | 0.44 | 0.81 | 0.05 |
| Bell vessel, version 2 | liked | 0.38 | 0.65 | 0.05 |
| Great wheel press, version 2 | liked | 0.39 | 0.61 | 0.05 |
| Assembler | accepted | 0.28 | 0.64 | 0.11 |
| Smelter, second finish | to be judged | 0.24 | 0.55 | 0.08 |

`flat` and `repeat` sit between the liked and the disliked models. `lone` does not separate them: it is a ceiling just
above the grainiest accepted model, against noise added to pass the other two. Six models are a small sample: when the owner's verdict and
the numbers disagree, his verdict is right and the limit moves. The bare share does not separate them (great wheel
0.59, first Smelter 0.57), so it stays a hint. The numbers cannot see ugliness: they only stop a smooth, a wallpapered
or a noisy model from reaching a reviewer.

## How to meet it

- `tools/pix/detail.mjs`: `brick` (bond with a tone per brick, chips, soot), `iron` (seams, rivets, rust), `deck`
  (plates of unequal length, treads), `cutBox` (a mass with cut corners). Give `brick` the height on the machine, so the courses
  line up over the cubes of a wall, and a seed per cube (`cutBox` passes its number), so no two sides are copies.
- `tools/pix/blockpart.mjs`: `blockPart(b, name, block, face, centre)` puts a hand-placed block on the machine with its
  own texels. Declare it as `ports: [{ ..., block: '<block model>' }]`: the lint then measures the whole block, not one collar.
  The front may lie up to 1.1 px behind the boundary: some blocks are recessed, and a lip that would leave the
  footprint (the Output Port's chute) is pulled in by that much. Declare the input port and the firebox too.
- A flame is drawn frame by frame: three thin faces that take turns, joints with `light: true, drawing: true`.
- Look at it at 16, 5 and 1.5 blocks. Far away the shape reads, close up each unit differs.
