# Brief: chemistry vessel and heavy press (concept round `vessel-press`), v1

Stage: concept only. Nothing here is a final Blockbench model. The processes are fixed (D7 (a) for both, playable
slice plan); the look is the owner's pick on images.

## Player context
Stage 2 of the pack. The player already owns a Smelter (stepped brick kiln, 3x3x3) and an Assembler (long open
workshop, 5x2x4). The **vessel** turns farm and forest waste into chemistry: bones into glue, bark into tannin, brine
into salt. The vessel's tanned leather then seals the **press**, which makes hard parts and hot-pressed plates. Both are
multiblocks the player walks around; they must say what they do from ten blocks away and explain how at two.

## References
| Image | Copy | Avoid |
|---|---|---|
| `refs/smelter.png` (accepted, in game) | angular stepped masses, large calm bricks, one iron, visible fire | a third square brick pyramid |
| `refs/assembler.png` (accepted v8) | process readable along the front, orange livery on panels, straight stacks | its size and its roof: both new machines are smaller |

## Hard constraints (checked by script or lint)
- True block grid, 16 texels per block, footprint and 3-block height respected through the whole animation.
- Real mechanics: linkages are solved, not drawn; gears mesh; pistons stay in their cylinders.
- No belts, no moving part under 3 px, no glow or bloom, no sealed box, no elbowed chimneys.
- One collared port per role, on the boundary, centred on a block cell.

## Acceptance criteria, vessel (`criteria-vessel.txt`) and press (`criteria-press.txt`)
Each file holds yes/no questions a picture can answer.

## Forced differences
Vessel: how the lid opens and how the product leaves. Press: what drives the knee and where the part travels.

## Non-goals
Final textures, GUI, item models, names. Colour variants of one shape are not candidates.

## Owner verdicts that shaped it
- 2026-11-07 / 11-08: process visible from outside, varied footprints, explicit ports, mechanics proven.
- 2026-12-09: angular rather than round, few large flat colour areas, wear on edges only.
- 2026-12-16: no glow or lighting effects. 2026-12-18: upper fairings on pillars, never opaque walls; motion visible
  from every side; side faces need relief. 2026-12-19: straight stacks.

## Candidates and their processes
Shared vessel process: bones or bark and water go in, a brick fire under the copper heats them under pressure, a
weighted valve lets the excess steam off, the liquor leaves by a tap. For salt, the vessel works open: brine boils down
and white crust is left. Shared press process: fire, boiler, steam cylinder, knee, moving platen, plate drops out.

| Vessel | Idea | How it opens | How the product leaves | Grid |
|---|---|---|---|---|
| V1 Bell | wide round pan, heavy copper bell between two steam lifts | the bell rises straight up | tap and stone trough at the front | 3x3x3 |
| V2 Crane | upright pot, the lid carries an iron basket of bones | a ram crane lifts lid and basket, swings them to a drain table | drain table and tap | 4x3x3 |
| V3 Salt line | riveted horizontal digester on the firebox, long salt pan on its flue | both modes side by side, always visible | rake pushes the salt to a chute | 5x2x3 |
| V4 Tilting kettle | kettle on trunnions over an open hearth, big gear and pinion | the lid swings back | the whole kettle tips and pours | 3x3x3 |
| V5 Globe | eight-sided copper globe turning on hollow trunnions, steam fed through the axle | flat pan on top of the firebox | drains into a trough under the globe | 4x2x3 |

| Press | Idea | What drives the knee | Path of the part | Grid |
|---|---|---|---|---|
| P1 Lying knee | long low frame, four tie bars, one knee | upright steam cylinder under the knee | drops in from above, falls out below | 5x2x3 |
| P2 Two knees | low portal, one knee on each side of the ram | an upright steam cylinder under each knee | drops in from above, falls out in front | 5x3x3 |
| P3 Flywheel | big flywheel, long connecting rod | crank | drops in from above, falls out in front | 4x3x3 |
| P4 Accumulator | weight box in a tower feeds a cylinder on the knee | falling dead weight | drops in, falls out in front | 4x3x3 |
| P5 Turret | four dies on a turntable, a lying knee presses into them | steam cylinder | load, heat, press, eject, a quarter turn each | 5x3x3 |

## v2: answers to the separate critique (`critique.md`)
- **Pressing axis (P2, P3).** D7 (a) is a lying toggle press. All five press on a horizontal axis now; P2 closes from both
  sides on a central die, P3 cranks a knee that lies flat.
- **Height.** Grids are width x depth x height. Everything, stack included, stays within 3 blocks.
- **Opening height (V1, V2).** Checked by the footprint lint over the whole animation, not by hand.
- **P4 power path.** Firebox, boiler, steam pump, then a loaded crate that sinks slowly on its plunger. No drop.
- **P5 reaction force.** The die presses on a fixed centre post; tie bars join that post to the knee's back head.
  Grid widened to 5x3x3.
- **Open pan (V3, V5).** A second, always-open pan on the same fire is allowed as a variant of the open-pan mode; the owner
  sees that difference in the caption. The criterion asks where brine is boiled in the open.
- **Views.** Every candidate gets the same board: front, back, and four moments of the loop.
- **V5.** The boiler is part of the machine and carries the weighted valve; the shell carries none.
- Forced differences, partly missed: P2, P3 and P4 share the part path (in from above, out in front), and P1, P2 and P5 share the
  drive (upright steam cylinder). They differ by the number of knees, the layout and the boiler.
- Not taken: V1 and V4 keep a 3x3 footprint (their silhouettes differ from the Smelter's); no outside mechanical
  reference images were added.

| | Held shut by | Heated by |
|---|---|---|
| V1 | four hooked dogs, weighted valve | fire under the pan |
| V2 | three dogs, weighted valve | fire under the pot |
| V3 | yoke and screw on the round door | fire under the drum, flue under the pan |
| V4 | bar across the lid | open hearth |
| V5 | barred hatch | steam through the axle |
| P1 to P4 | knee dead straight | steam-heated dies |
| P5 | knee dead straight | brick hearth at the second stop |
