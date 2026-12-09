# Space Elevator: process sheet

Concept: round r8-elevator, **A3** (Brian, 2026-12-08), with the floating lit rings of C1, C3 and C4 added per
opened stage. One Elevator per team; it is the delivery point for milestones (spec 025), not a processing machine.
P2 loop 4 (2026-12-09, option B): the base is traced from A3, and a climber on rails carries the capsule up the mast.

| Step | What happens | Real-world basis | Part in the model | Animation |
|---|---|---|---|---|
| Load | milestone items go into the capsule through the capsule port; module items go to the Noyau port | cargo pod loaded from a feed line | `port_capsule` (west edge, hatch on the bay's west annex) and `port_noyau` (east edge, hopper on the east annex), each a ribbed trough to the bay; the capsule (`pod`) on the cradle in the open bay | none at rest |
| Lift | the capsule rises from the bay up the lattice core and through the deck | lift shaft | the bay roof and the deck open over the cradle, the hollow core lattice, the violet field at the back of the bay (`portal`) | `launch` 0.8-3.4 s: portal flares, capsule rises |
| Transfer | inside the mast base, the capsule steps forward through the open south bay into the climber | transfer airlock | the lowest south bay of the mast has no braces; the `climber` docked on the twin rails above the deck | `launch` 3.5-4.1 s |
| Climb | the climber carries the capsule up the twin rails on the south face, through the eight coil hoops | rack or linear-motor climber on a tower rail (the hoops are its coils) | `rail_south*`, the climber, `ring_1..8` with their lit bands (`glow_1..8`); guide rails on the other three faces | `launch` 4.2-10.4 s: each hoop flashes as the climber passes |
| Release | under the crown the capsule steps back into the mast and leaves through the muzzle | launch muzzle | the top south bay has no braces; crown deck, muzzle ring, `burst` | `launch` 10.5-11.8 s: burst above the muzzle; the climber comes back down, a new capsule appears in the bay |
| Upgrade | each opened stage adds a floating field ring around the mast | stacked field coils, levitated (C1, C3, C4) | `halo_2..halo_5` with their lit bands, between the hoops | `stage_up_<n>`: the ring descends, spins in and lights |

Checks:
- The player follows the capsule from the ports to the sky: trough, bay, core, deck, climber, rails, hoops, muzzle.
  Every step is a visible part, and the launch moves through all of them.
- Power: the Elevator needs none at stage 1 (spec 025); the field is the Elevator's own. It holds no generator.
- Plausibility: the capsule never passes through structure (bay roof, deck, mast base and crown have openings; the
  two south bays it crosses have no braces), and the climber stays clear of the hoops (the sweep proves it) along the taper.
  The halos levitate in the field: declared in `meta.lint` (floating), never by switching the check off.
- Tier: the Elevator is placed from the start of the game (stage 0 kit, spec 025), so it is tier 1 for the deploy
  rule; its build phases (foundation, tower, crown) replace the packaged/deploy unfold.
