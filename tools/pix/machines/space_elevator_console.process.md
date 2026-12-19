# Space Elevator console: function sheet

Owner decision (Brian, 2026-12-16): the blue-green controller block standing in front of the Elevator base looks out
of place; restyle it as a sturdy control console in the Elevator's lineage. No glow, no tall structure on top, the
Elevator's materials and palette (white ceramic, graphite, orange at joints and feet), realistic mechanics.

## What it does for the player

The console is the Elevator's interface (spec 025). It is the block the player places from the kit; the tower is
built behind it.

| Player action | What happens | Part that tells it |
|---|---|---|
| Right-click | opens the Elevator screen: pick the target milestone, load the capsule, press Launch | an instrument desk facing the player: a round gauge with a needle and an orange launch button read as "this is where you operate it" |
| Launch by redstone | a pulse on the console launches the selected target (a lever across the base) | a heavy launch lever on the console itself, so the player sees launching is a physical act here |
| Read the state | the screen shows the bars; the block only says "controls" | a painted, unlit gauge (white face, dark needle); no screen, no lamp |
| Link to the tower | the console commands the bay behind it | an armoured conduit from the back of the console down into its plinth, towards the tower |

## Where it sits

The controller is the front-middle cell of the 19 x 19 footprint (local `(0, 0, 0)`, 9 blocks in front of the mast
axis), facing the player who placed it; the console cell above it is part of the same model (the controller's
vanilla model draws up to 20 px, the console block draws nothing). The model stays inside the existing bounds:
x and z 0..16, y 0..20, so the controller's shape (full block on four corner feet) and the console's shape
(y 16..20) are unchanged and no code in Arffornia_Mods moves.

## Parts

Form: the r1 runner-up c3, a lectern on a foot pad (Brian's pick, 2026-12-18, over the c1 operator desk that scored 6/10).
Second pass, same day: Brian chose "c3 exactly, orange pad included" (option 2). He accepts going over the brief's ~15%
orange guideline for this block only, and wants the launch lever tilted again, like the c1 desk's lever.

| Part | Real-world basis | Material |
|---|---|---|
| foot pad | a two-step base plate: a black and grey plate with an orange ledge, an orange tray slab with a peach rim and graphite clamp notches, as in c3 | graphite, grey, orange |
| column | a pedestal cabinet: an orange nameplate over two short vent lines and a white sill on the front (a dark slot down to the pad read as a doorway), light inset panels on the sides | white ceramic |
| instrument desk | a lectern top tilted 22.5 degrees towards the player on a bracket bolted into the column head | graphite with a mid-grey inner frame, a round white gauge (orange red zone, black needle from the centre) and one orange launch button; the front edge shows an orange row over a black one, the sides stay graphite |
| launch lever | a heavy throw lever in a hub on the pad, 3 px thick, thrown forward 22.5 degrees about its pivot (the c1 desk's angle) beside the desk's left edge | dark grey hub (Brian, 2026-12-19), graphite arm, orange knob |
| conduit | armoured cable from the column down into the pad, towards the bay | graphite pipe with a graphite port at the column |

The controller is a vanilla block model without the lever. The lever (`lever_arm`, `lever_knob`) is exported as its own
model and drawn by the mod's Space Elevator renderer, which swings it smoothly from its 22.5 degree rest to the launch
position and back when a launch fires (Brian, 2026-12-19: "bascule fluide (rendu dedie)"); the knob stays inside the
block cell at both ends. The item model keeps the whole console, lever at rest. The mod keeps its hand-tuned `display`
transforms on the block and item models when it takes a new export. Export:

```
node tools/pix/blockmodel.mjs space_elevator_console --texture arffornia:block/space_elevator/console --max-height 20 --except lever_arm,lever_knob
node tools/pix/blockmodel.mjs space_elevator_console --texture arffornia:block/space_elevator/console --max-height 20 --only lever_arm,lever_knob --name space_elevator_console_lever
node tools/pix/blockmodel.mjs space_elevator_console --texture arffornia:block/space_elevator/console --max-height 20 --name space_elevator_console_item
```

## Checks

- The player reads "operator console" from 10 m: a desk at hand height facing them, a lever.
- No glow, no emissive texture, no screen. Orange: the c3 pad, the desk front edge, the column nameplate, the gauge red zone, the launch button and the lever grip; over the ~15%
  guideline by the owner's decision of 2026-12-18 (no lint rule measures it).
- Nothing taller than 20 px; the top is the desk, not a mast.
- Same ramps as `space_elevator.mjs` (wht, gph, sig) and comparable detail density to the base.
