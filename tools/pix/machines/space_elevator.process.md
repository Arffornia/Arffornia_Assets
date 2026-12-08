# Space Elevator: process sheet

Concept: round r8-elevator, **A3** (Brian, 2026-12-08), with the floating lit rings of C1, C3 and C4 added per
opened stage. One Elevator per team; it is the delivery point for milestones (spec 025), not a processing machine.

| Step | What happens | Real-world basis | Part in the model | Animation |
|---|---|---|---|---|
| Power in | the tether field is fed by the Elevator's own storage and the team's grid through the controller | maglev launch track fed from a substation | controller console at the front (`port_in`), violet conduits on the lattice | rings glow (`idle`) |
| Load | the delivered items are packed into a capsule that waits on the cradle in front of the bay | cargo pod on a launch cradle | `pod` on the two cradle rails, between the console and the bay | none at rest |
| Inject | the capsule slides through the violet portal into the bay, under the hub | airlock / loading bay | bay housing with the portal (`portal`) | `launch` 0-2.2 s: portal flares, pod slides in |
| Climb | the capsule rides the magnetic field up the hollow core of the lattice mast, through the hub and every ring | linear-motor maglev (ring coils accelerate a carrier) | hollow lower core, hub opening, mast core, the 8 coil rings (`glow_1..8`) | `launch` 2.2-7.1 s: pod accelerates; each ring flashes as it passes |
| Release | the capsule leaves through the muzzle at the crown | launch muzzle | crown deck, pillars, muzzle ring, `burst` | `launch` 7.1-7.9 s: burst above the muzzle |
| Upgrade | each opened stage adds a floating field ring around the mast | stacked field coils, levitated (C1, C3, C4) | `halo_2..halo_5` with their lit bands | `stage_up_<n>`: the ring descends, spins in and lights |

Checks:
- The player follows the capsule from the console to the sky: cradle, portal, bay, core, hub, mast, muzzle. Every
  step is a visible part, and the launch moves through all of them.
- Power comes in through the controller port; the Elevator holds no generator.
- Plausibility: the capsule never passes through structure (the bay roof, the hub and the crown have openings, the
  lattice is hollow), it rides the field like a maglev carrier. The halos levitate in the field: declared as such in
  `meta.lint` (floating), never by switching the check off.
- Tier: the Elevator is placed from the start of the game (stage 0 kit, spec 025), so it is tier 1 for the deploy
  rule; its build phases (foundation, tower, crown) replace the packaged/deploy unfold.
