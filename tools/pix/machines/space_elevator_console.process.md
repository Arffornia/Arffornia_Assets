# Space Elevator console: function sheet

Owner decision (Brian, 2026-12-16): the blue-green controller block standing in front of the Elevator base looks out
of place; restyle it as a sturdy control console in the Elevator's lineage. No glow, no tall structure on top, the
Elevator's materials and palette (white ceramic, graphite, orange at joints and feet), realistic mechanics.

## What it does for the player

The console is the Elevator's interface (spec 025). It is the block the player places from the kit; the tower is
built behind it.

| Player action | What happens | Part that tells it |
|---|---|---|
| Right-click | opens the Elevator screen: pick the target milestone, load the capsule, press Launch | an instrument desk facing the player: a round gauge, a level gauge and push buttons read as "this is where you operate it" |
| Launch by redstone | a pulse on the console launches the selected target (a lever across the base) | a heavy launch lever on the console itself, so the player sees launching is a physical act here |
| Read the state | the screen shows the bars; the block only says "controls" | painted, unlit gauges (white faces, dark needles); no screen, no lamp |
| Link to the tower | the console commands the bay behind it | an armoured conduit from the back of the console down into its plinth, towards the tower |

## Where it sits

The controller is the front-middle cell of the 19 x 19 footprint (local `(0, 0, 0)`, 9 blocks in front of the mast
axis), facing the player who placed it; the console cell above it is part of the same model (the controller's
vanilla model draws up to 20 px, the console block draws nothing). The model stays inside the existing bounds:
x and z 0..16, y 0..20, so the controller's shape (full block on four corner feet) and the console's shape
(y 16..20) are unchanged and no code in Arffornia_Mods moves.

## Parts

Form: the r1 runner-up c3, a lectern on a foot pad (Brian's pick, 2026-12-18, over the c1 operator desk that scored 6/10).

| Part | Real-world basis | Material |
|---|---|---|
| foot pad | a stepped base plate like the Elevator's leg pads: graphite plinth, notched orange slab, a rimmed tray, corner clamps | graphite, orange |
| column | a pedestal cabinet with a nameplate and a louvred service panel | speckled white ceramic, graphite corner posts |
| instrument desk | a lectern top tilted 22.5 degrees towards the player on a bracket bolted into the column head | graphite with a round white gauge, a level gauge, push buttons and a guarded launch button; orange under-layer on the edges |
| launch lever | a heavy throw lever in a hub on the pad, 3 px thick, standing upright at rest beside the desk | graphite arm, orange knob |
| conduit | armoured cable from the column down into the pad, towards the bay | graphite pipe with flanges |

No moving parts are animated: the controller is a vanilla block model. The lever is drawn at rest.

## Checks

- The player reads "operator console" from 10 m: a desk at hand height facing them, a lever.
- No glow, no emissive texture, no screen; orange only as trims, toe band and the lever grip.
- Nothing taller than 20 px; the top is the desk, not a mast.
- Same ramps as `space_elevator.mjs` (wht, gph, sig) and comparable detail density to the base.
