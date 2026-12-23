# Round 2, what the two evaluators wrote

Fresh agents, images only, no labels, sets under neutral names. Set P and set N are direction A, set Q and set M the new blocks.
The second one saw the blocks after the first one's defects were fixed, before the collar.

# First evaluator

**Set Q is better, by about 1.5 points: Q 6.5/10, P 5/10. Neither is ready to ship (8).** Q wins on shape and richness. P is easier to decode for electricity and in/out.

## Set P, cold read

| # | Function | Flow | Conf. | What told me |
|---|---|---|---|---|
| 1 | Liquid | OUT | 70% | Blue, round plate, up arrow |
| 2 | Structure | neither | 90% | Plain ribbed panel |
| 3 | Solid items | IN | 70% | Square orange recess, down arrow |
| 4 | Rotation | unclear | 50% | Gear shape on top; the three side bars say nothing |
| 5 | Heat control | neither | 80% | Flame icon, lever |
| 6 | Solid items | OUT | 70% | Raised orange plate, up arrow |
| 7 | Fuel, firebox | IN | 80% | Grate with an ember behind it |
| 8 | Liquid | IN | 75% | Blue round hole, down arrow |
| 9 | Hammer or press control | neither | 70% | Hammer icon, lever |
| 10 | Electricity | unclear | 95% | Yellow bolt |

The arrows could also mean "up" and "down". Only the raised or sunken plate suggests out or in.

**Scores**
- Beauty and richness: 4.5
- Casing as metal: 4. It reads as brown painted planks.
- Family coherence: 8
- Distinct shapes: 4. It is one cube with swapped icons.
- Next to the reference: 5
- **Overall: 5**

## Set Q, cold read

| # | Function | Flow | Conf. | What told me |
|---|---|---|---|---|
| 1 | Liquid | OUT | 75% | Tap body and handwheel; shape only, orange misleads |
| 2 | Structure | neither | 90% | Riveted plate and strap |
| 3 | Solid items | IN | 60% | Funnel shape; blue and bars also suggest a water intake |
| 4 | Rotation | IN | 75% | Toothed hub on an axle; direction is a guess |
| 5 | Heat control | neither | 85% | Flame icon, slider, buttons |
| 6 | Solid items | OUT | 85% | Sloped chute under a hood |
| 7 | Fuel, firebox | IN | 75% | Open door, grate bars |
| 8 | Liquid | IN | 65% | Bolted pipe flange; direction only guessed from blue |
| 9 | Hammer or press control | neither | 75% | Hammer icon on the same console |
| 10 | Electricity | IN | 45% | Ribbed white insulators; could be rollers or teeth |

Colour seems to mean blue for in and orange for out. A first-time player will read blue as water, which hurts 3 and 10.

**Scores**
- Beauty and richness: 7
- Casing as metal: 6.5. Rivets, worn edges and straps work.
- Family coherence: 6.5
- Distinct shapes: 8.5
- Next to the reference: 6.5. Its shapes are richer than the reference cubes, but its surfaces are flatter.
- **Overall: 6.5**

## Five defects to fix in Q

1. **Electricity is not recognisable** (`set_q/block_10.png`). The cream blocks on a blue plate have no electrical cue. Add a copper terminal or cable stub and a small bolt mark, and drop the blue plate.
2. **The colour code fights the meaning** (`set_q/block_3.png`, `set_q/block_1.png`). The item hopper is water blue and the liquid tap is item orange. Give liquid and solid their own colours, and show direction by shape or a small arrow.
3. **Attachments do not sit in the machine** (`set_q/machines.png`). The housings are half as deep as the casing, so the top row steps back. The console and firebox leave dark notches beside the bricks and casing. Add a full-width base or collar flush with neighbouring blocks.
4. **The firebox is dark and its fire hidden** (`set_q/block_7.png`). The door covers most of the grate, only a sliver of red shows, and the blue foot has no readable purpose. Open the door wider, add a visible glow, and remove or explain the blue.
5. **Large surfaces are flat** (`set_q/block_3.png`, `set_q/block_6.png`). The hopper and chute are big single-colour bands that look like painted plastic beside the riveted casing. Add rivets, seams and worn edges at the density of `set_q/block_2.png`.

## Rendering faults

**Set Q**
- `set_q/block_6.png`: hatched flicker pattern where the right orange cheek meets the grey housing, around pixel (458, 208). Two surfaces overlap.
- `set_q/block_1.png`: similar speckled patch on the front rim of the handwheel, around (219, 186).
- `set_q/block_3.png`: see-through hole at the lower left of the funnel, around (180, 400), with the ground visible inside. The gap also shows in `set_q/machines.png`.
- `set_q/block_3.png`: the funnel's outer right side ends in a ragged step with a dark gap near (440, 205).

**Set P**
- No holes, flicker or floating parts seen.

## Not verified

- No image shows the back of any block, or a full side view.
- Flicker is inferred from still images.

# Second evaluator

**Set M is better, 6.5 to 5, but neither set is ready to ship.** The shots show no back view and only still frames, so I could not check the backs or flicker.

## Set M

| # | Reading | Direction | Conf. | What told me |
|---|---|---|---|---|
| 1 | Solid items | Out | 70% | Orange chute sloping outward under a flap |
| 2 | Electricity | In (weak) | 90%, direction 45% | White insulators with copper tips, bolt plate |
| 3 | Liquid | In (weak) | 75%, direction 50% | Round bolted pipe flange, dark bore |
| 4 | Control, crafting or forging | Neither | 85% | Sloped desk, buttons, slider, hammer |
| 5 | Structure | Neither | 90% | Plain riveted frame |
| 6 | Fuel / firebox | Fuel in | 95% | Open door, grate, flames |
| 7 | Solid items | In | 60% | Blue hatch, strip curtain, floor rails |
| 8 | Control, heating | Neither | 90% | Same desk, flame |
| 9 | Liquid | Out | 70% | Tap body with handwheel |
| 10 | Rotation | In (weak) | 90%, direction 45% | Big gear and shaft end |

Shape alone gives the function. Direction rests on blue = in and orange = out, which a new player must guess.

| Criterion | Score |
|---|---|
| Beauty and richness up close | 7 |
| Casing as real metal | 6.5 |
| Family coherence | 6 |
| Distinct shape per block | 8.5 |
| Quality next to reference | 6.5 |
| **Overall** | **6.5** |

## Set N

| # | Reading | Direction | Conf. | What told me |
|---|---|---|---|---|
| 1 | Solid items (weak) | Out | 50% | Orange, square plate, up arrow |
| 2 | Electricity | Unknown | 95% | Yellow bolt, no direction cue |
| 3 | Liquid | In | 70% | Blue round port, down arrow |
| 4 | Control, crafting or forging | Neither | 75% | Hammer plate, lever |
| 5 | Structure | Neither | 85% | Plain ribbed panel |
| 6 | Fuel / firebox | Fuel in | 75% | Ember behind bars, dim |
| 7 | Solid items (weak) | In | 60% | Orange square recess, down arrow |
| 8 | Control, heating | Neither | 85% | Flame plate, lever |
| 9 | Liquid | Out | 60% | Blue round plate, up arrow |
| 10 | Rotation, or a vent or battery | Unknown | 40% | Three grey bars; the gear shows only on top |

Direction depends on arrows. "Up" can mean out, upward or "this side up". The colour code (orange = items, blue = liquid) is cleaner than M's, but nothing shows an item or a liquid.

| Criterion | Score |
|---|---|
| Beauty and richness up close | 5 |
| Casing as real metal | 4.5 (brown ribs read as planks or a shipping container) |
| Family coherence | 7.5 |
| Distinct shape per block | 4.5 (ten identical cubes with a changed icon) |
| Quality next to reference | 5 (tidy like Create casings, but flatter and icon-driven) |
| **Overall** | **5** |

## Comparison

M wins by 1.5 points. It shows real objects: a tap, gear, chute, firebox and insulators. N shows signs on boxes. N wins only on tidiness: its machines in `machines.png` have a clean, flush outline, while M's look like parts bolted on at different depths.

## Five defects to fix in M

1. **Parts do not sit in one volume** (`set_m/machines.png`, left machine). The hatch juts out and hides the right side of the control panel. The top edge is stepped. Give every block the same outer frame and limit how far parts stick out.
2. **The colour code is muddled** (`set_m/block_6.png`, `set_m/block_2.png`, `set_m/block_7.png`). Blue covers the firebox lining, the electric backing, the item hatch and the pipe. Keep blue and orange for direction only, and add one clear in/out cue.
3. **The hatch is the weakest object** (`set_m/block_7.png`). It reads as an empty blue doorway or a bed frame. The curtain is dark and half hidden. Make it a hopper mouth or a conveyor with visible rollers.
4. **Large flat toy-like colour areas** (`set_m/block_1.png`). The chute is four plain orange bands, and its side blocks look like stacked toy bricks. Add worn edges, a thinner lip and steel tones to match the good casing in `set_m/block_5.png`.
5. **Weak seating in a wall** (`set_m/wall.png`). The chute leaves an empty dark gap on its left, while the hatch touches the frame on its right. The pair looks off-centre and unfinished. Add a collar that fills the opening.

Also, `set_m/block_4.png` and `set_m/block_8.png` differ only by icon.

## Visible rendering faults

**Set M**
- `set_m/block_7.png`, right side behind the front post (about x 430-445, y 170-215): jagged blue and black slivers, like overlapping surfaces. This is the likeliest place for flicker.
- `set_m/block_7.png` and `set_m/wall.png`: the grey floor rails break into a zigzag where two pieces meet.
- `set_m/block_1.png`: the lower orange side blocks look barely attached to the body.
- No holes seen.

**Set N**
- `set_n/wall.png`, left vertical edge: the frame changes shade abruptly near the top and bottom, so the seams show.
- `set_n/block_4.png` and `set_n/block_8.png`: the lever is partly hidden by the right post at this angle.
- No holes or floating parts seen.

**Verdict: M is the base to keep, but both sets fail the 8/10 bar.**
