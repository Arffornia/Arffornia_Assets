# Brief: Space Elevator console (round r1)

## Goal and player context
The console is the one block a team places from the Elevator kit; the 55-block tower is built behind it. The player
walks up to it, right-clicks to open the Elevator screen (choose the milestone, load the capsule, press Launch), or
throws a lever / sends a redstone pulse to launch. Today it is a blue-green glowing cube that looks out of place in
front of the white, graphite and orange base (owner, 2026-12-16). It must read as a sturdy operator console that
belongs to the Elevator.

## References
- `refs/elevator_base.jpg`: the Elevator base the console stands in front of (owner-approved 2026-12-09, "a very, very
  good base"). Copy its materials: white ceramic panels, graphite plates, orange only at joints, feet and trims.
- `refs/alloy_carousel_l1.jpg`: an owner-approved Arffornia machine model, used for texture density only (framed
  panels, bolts, light map, no flat faces). Not its brick, copper or warm glow.
- `refs/current_controller_ingame.png`: the block being replaced (the cyan cube in front of the bay). Avoid its glow,
  its cyan, and its look of a generic modded cube.
No owner-approved console of the same kind exists yet; the base is the closest same-family reference.

## Light and accents
The base's violet portal, cyan light bar and lamps are the Elevator's own powered parts; the console takes none of
them. No light at all on the console: gauges are painted (white faces, dark needles), not lit. Orange stays a trim
colour, about 15% of the visible surface at most.

## Orientation and scale
The console faces the player, away from the tower (its back is to the bay). It is one block plus 4 px: next to the
55-block tower it is small, so the candidate images show it close up in situ, front three-quarter views from both
sides, with the base behind.

## Hard constraints (checked by script)
- Fits x and z 0..16 px, y 0..20 px (the controller block plus 4 px of the console cell above). Lint: 0 errors.
- Ramps: the Elevator's wht, gph and sig only; no glow ramp, no emissive texture.
- Vanilla block model (Minecraft's JSON block format, which only allows rotations on one axis in 22.5 degree steps).
- The 4 px above the block are the console cell's existing collision (Arffornia_Mods `SpaceElevatorPartBlock`).

## Acceptance criteria (yes/no from the image)
1. Does the block read as a control console (an operator desk or panel with gauges or switches) from the render?
2. Does it use the same materials and palette as the Elevator base behind it (white panels, graphite, orange trims)?
3. Is it free of lit or glowing parts (no lamps, no screens, no neon)?
4. Is it low, with no tall or busy structure on top?
5. Can you name its mechanical parts (a lever, a desk with gauges, a conduit) and do they look heavy and plausible?
6. Is its detail density close to the Elevator base's (no large flat faces)?
7. Does it look like the control point of the structure behind it (same family, facing the player)?

## Non-goals
No animation (the controller is a vanilla block model), no screen, no change to the block's collision.

## Owner verdicts that shaped it
- 2026-12-16: restyle the blue-green block; "orange on green is ugly"; no glow; no tall busy structure on top; realistic
  mechanics, no magic; machine GUIs move to the vanilla grey frame.
- 2026-12-09: the Elevator base and its palette are approved.
