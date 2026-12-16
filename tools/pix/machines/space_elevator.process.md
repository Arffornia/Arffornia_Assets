# Space Elevator: process sheet

Concept: round r8-elevator, **A3** (Brian, 2026-12-08), with the floating lit rings of C1, C3 and C4 added per
opened stage. One Elevator per team; it is the delivery point for milestones (spec 025), not a processing machine.
P2 loop 4 (2026-12-09, option B): the base is traced from A3, and a climber on rails carries the capsule up the mast.
P2 loop 5: slim single hoops, visible rails and climber, wide open bay, solid core shaft, port end blocks, spire.
P2 loop 6 (Brian, 2026-12-09): the tower is 55 blocks (was 41), the same twelve hoop slots spread over the longer
mast, and every third slot an accent hoop (thicker, stepped orange flange) marking the sections. P3: A3 palette
(graphite legs with white panels, white lattice, orange at joints and feet only, saturated violet bands).
The process parts are listed in `meta.process` and must read on the reviewer's sheet (`tools/pix/visibility.mjs`).

| Step | What happens | Real-world basis | Part in the model | Animation |
|---|---|---|---|---|
| Load | milestone items go into the capsule through the capsule port; module items go to the Noyau port | cargo pod loaded from a feed line | `port_capsule` (west edge) and `port_noyau` (east edge): a 16 px end block on the grid edge and an open roller trough on short legs to a hatch in each annex (west: into the bay, east: into the Noyau hopper); the capsule (`pod`) on the cradle at the open bay front | none at rest |
| Lift | the capsule slides back under the lift and rises up the core shaft through the deck | lift shaft | the wide open bay, the violet field at its back (`portal`), the solid banded core shaft with guides inside, the roof and deck open over the lift | `launch` 0.8-4.5 s: portal flares, capsule slides back, then rises |
| Transfer | inside the mast base, the capsule steps forward through the open south bay into the climber | transfer airlock | the lowest south bay of the mast has no braces; the `climber` parked on the twin rails two blocks above the deck, its window shows the capsule | `launch` 4.6-5.2 s |
| Climb | the climber carries the capsule up the twin rails on the south face, through the slim coil hoops | rack or linear-motor climber on a tower rail (the hoops are its coils) | `rail_south*` (5 x 4 px, dark), the climber, `ring_1..8` with their lit bands (`glow_1..8`); guide rails on the other three faces | `launch` 5.3-11.3 s: each hoop flashes as the climber passes |
| Release | under the crown the climber releases the capsule into the field; the beacon on the spire flashes | payload release at the top station | crown deck, banded spire, `burst` (beacon on the tip) | `launch` 11.3-12.3 s: capsule fades in the climber, beacon flash; the climber comes back down (12-15.2 s), a new capsule appears in the bay |
| Upgrade | each opened stage adds a floating field ring around the mast | stacked field coils, levitated (C1, C3, C4) | `halo_2..halo_5`: every third slot of the twelve evenly spaced hoop slots, 4 px outside the coil hoops | `stage_up_<n>`: the ring descends lit and spins in |

Checks:
- The player follows the capsule from the ports to the sky: trough, bay, core, deck, climber, rails, hoops, spire.
  Every step is a visible part, and the launch moves through all of them.
- Power: the Elevator needs none at stage 1 (spec 025); the field is the Elevator's own. It holds no generator.
- Plausibility: the capsule never passes through structure (bay roof, deck and mast base have openings; the
  two south bays it crosses have no braces; once released and hidden it returns down the axis), and the climber stays clear of the hoops (the sweep proves it) along the taper.
  The halos levitate in the field: declared in `meta.lint` (floating), never by switching the check off.
- Tier: the Elevator is placed from the start of the game (stage 0 kit, spec 025), so it is tier 1 for the deploy
  rule; its build phases (foundation, tower, crown) replace the packaged/deploy unfold.
- Warnings kept on purpose (MODEL-PHASES: warnings are decisions):
  - `cantilever` on the hoops while they turn, the rotor spokes and `crown` (seat load index under 150): the hoops
    sit on four bearing shoes and the crown deck on the corner posts, as A3 draws them.
  - `texel`: the leaning posts, braces and hoop segments are rotated boxes; their faces stretch a little off
    16 px/block, which the lattice hides at game distance.
  - `budget`: 20 animated bones, the huge budget's limit (2 hoop rotors, 8 lit bands, 2 arc rings, 4 halos, capsule, climber, beacon, portal); triangles and elements above 80%. The elevator is one per team; the
    mod draws the static parts as a baked model and only these bones each frame (Mods#209).
  - `thin` on `portal` (the violet field sheet, 1 px) and `climber_drive#1..2` (1 px housings): they move as one
    piece with what carries them and drive nothing; the sheet is a field, the housings are covers.

## P4: detail, lights and animation (Brian, 2026-12-09: "a very, very good base")

Brian reviewed the P3 build in the interactive viewer and asked for this pass directly (relayed by the
coordinator, 2026-12-09), so P4 starts while P3 sits at 5/10 on the ledger and with the silhouette grown by the
two rotor rims. The ledger still gates P4 on a Claude review; Brian's viewer pass decides in practice, and the
coordinator records that decision in the docs decisions log.


- Hoops: the four orange accent hoops stay; the 2nd and 4th of them from the bottom (`ring_3`, `ring_7`) carry a
  rotor rim: twelve spokes from the flange out to a 4 px rim 22 px tall with orange lips and a blue lit strip. They
  are the motif: they turn, carry the blue light and the launch lightning (`arc_3`, `arc_7`).
- Every hoop is now a rotor on four bearing shoes welded to the corner clamps (the clamps are part of the mast);
  the 12-gon only ever slides past the clamp ends, so the hoops can turn. The odd hoops share `rotor_cw`, the
  even ones `rotor_ccw` (one axis, two bones). The halo lit bands moved into their halo bones (budget).
- Lights: plain hoops carry a blue band, accent hoops a violet band above and below the flange; the rotor rims a
  blue strip. All are glowmask texels (`vio`, `cyn` ramps), so they glow in game.
- Base: bevelled plinths, bolted plates and stiffener ribs on the four foot pads, a hydraulic line strapped down
  each side of every leg, knee struts from the core under the deck, a bevelled apron with bollards at the bay.
- Animations:
  - `unpowered`: still; the hoop bands dimmed into their hoops. The halos, beacon, portal and small lamps keep their
    glow texels: the mod hides them by skipping the glow layer while unpowered (proposed on Mods#209). Switching
    from `idle` to another animation brings the hoops back to 0 deg; the mod blends the transition (Mods#209).
  - `idle` (powered, 20 s loop): the hoops turn a full turn, neighbours in opposite senses; the violet and blue
    bands breathe in a wave that climbs the mast; the halos turn and bob.
  - `launch` (18 s, once): as before, plus the hoops spin up two turns and wind down, lightning strikes round
    each rotor rim as the climber passes it and again at the release, and at the release a surge of light runs up
    the hoops from the deck to the crown.
  - `ring_sweep`: unchanged, with the lightning folded away. `stage_up_<n>`: the halo's lit band now moves with
    the halo (one bone, for the budget), so the ring arrives lit instead of lighting after it settles.

## Detail pass: a working loading bay, serviced legs (Brian, 2026-12-15)

Brian: the capsule bay "is not alive": flat, smooth, no intent, at the size of a simulator. The legs need small
details too (he suggested cables). Silhouette, proportions, mast, the twelve hoops and the crown stay as validated.

Storyboard first (`docs/storyboards/space_elevator/1_bay_loading.png`, top view), so the detail shows the process:

| Step | What the player sees | Part |
|---|---|---|
| Items in | milestone items enter the capsule port (west) and ride the open roller trough in crates to the annex hatch, under an amber lamp | `port_capsule`, `duct_west*`, `load_west*`, `annex_west*`, `bay_annex_lamp*` |
| Into the bay | each lot drops through the annex hatch (white frame, dark mouth, cyan status line, warning sill) onto a roller sill | `bay_inlet*`, `bay_sill`, `bay_crate*` |
| Into the capsule | a bridge crane on two wall runways is parked over the capsule, a crate on its hook; clamps on the cradle hold the capsule; a fill gauge on the back wall shows the load, a valve panel the other side | `bay_runway*`, `bay_bridge`, `bay_trolley`, `bay_hook`, `bay_cradle`, `bay_clamp*`, `bay_gauge`, `bay_valve` |
| To the lift | the capsule leaves the cradle clamps and glides back in the lift field between two guide tracks; chevrons on the deck plate point to the lift | `bay_floor`, `bay_track*` |
| Module items | violet cells ride the east trough through a hatch on the east annex into a violet hopper; they do not go into the capsule | `load_east*`, `annex_east*`, `bay_hopper*` |
| Around | warning apron at the opening, amber beacons on the roof corners, a console beside the door, service lamps under the lintel and on the side walls | `bay_apron`, `bay_beacon*`, `bay_console*`, `bay_lamps`, `bay_walllamp*` |

The capsule shell gets its own texture: hatch frame round the window, amber status lights, rivet columns, a
stencil, a framed cargo lid. The crane and crates are static: the model is at the animated-bone limit (20).

Legs, each: a hazard-striped foot with a bolted base flange; on the outer (upper) face, over the edges of the white panels, a
service ladder and a cable tray (moved from the inner face on Brian's pick, option 2 on Assets#29, so they read from tower
distance) with a violet power cable and an orange signal cable, strapped every
48 px, bolted to the widest collars and standing off the narrower sections higher up;
a junction box on each side of the knee collar; cyan service lamps on the two collars; a maintenance hatch with a
handle in the middle outer panel.

Budget: the hoop slabs no longer draw their tangential end faces (inside the neighbouring slab, never seen), which
pays for the new parts in triangles; elements stay under the huge budget's 1400.

Review (independent ux-evaluator, images only, `concepts/pix/space_elevator/review/detail/`): round 1 6/10 (the crane
hid behind the lintel, the trough was closed, the ladder read as teeth from afar); round 2 6/10 after opening the
roller troughs, an open lit west hatch, a lower crane with hoist lines, an open capsule lid and painted ladder stiles.
Still open: the east trough ends on a blank annex wall, the crane-to-capsule and capsule-to-lift steps do not read
from the front, the leg detail was on the inner faces and faded at tower distance (moved to the outer faces since, see below). Stopped after two rounds below
7/10 for Brian to choose the next step.

Brian picked option 2 on Assets#29 (2026-12-16): the ladder, cable tray and cables moved to the outer faces of the
legs so they read from tower distance. One information-only ux-evaluator pass: 7/10 (the facing leg reads as
ladder, tray and lamps from afar; side legs show it edge-on; the ladder stops above the foot pad; the front leg is
busier and paler than A3's dark legs; the bay crane is still small against the lift field).
