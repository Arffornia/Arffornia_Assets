# Assembler (tier 1, spec 028): process sheet, round 2

Role: a small 1800s parts shop that takes raw stock round a fixed loop of tools (fire, hammer, press, warm bath) and
hands out one finished part per cycle. Brief: `concepts/spec028/v2/brief.md`. Candidates: `asm2_c1`..`asm2_c4`.
Footprint 3 wide x 2 deep, front I K O, back D F C. One part at a time, one trip = one craft (200 ticks, 10 s).

| Step | What happens | Real-world basis | Part in the model | Animation |
|---|---|---|---|---|
| Power in | the drive block D (back left) turns one shaft; drawn: the firebox, its fire in brick | Newcomen's engine (spec 028), line-shaft workshops | firebox: brick, iron fire door on the west face, chimney stub | shaft turns |
| Transmit | a low line shaft along the back carries the hammer cam, the press eccentric, the pot cam and a bevel pair to the transport | 19th c. line shafting, cams and bevel gears, no belts | shaft in bearing posts, two-lobe cam, eccentric, bevel pair | shaft turns, 1 rev/s |
| Transport | indexes the part from stop to stop, dead stop at each | Geneva indexing table (C1), tong arm on a face cam (C2), walking beam (C3), meshing star wheels (C4) | table, arm, beam or wheels | one step per 1.67 s |
| Load | stock drops from I onto the cradle; the cold second part (cogwheel, shaft, gunmetal) drops to the press magazine | gravity chutes | chute lip from I; magazine | part lands |
| Heat | the part sits in a brick muffle open onto the firebox: beside the fire, never in it | rivet hearth, muffle furnace | brick hood, embers painted on its back wall | bars turn orange (painted, no glow) |
| Hammer | a timber helve, lifted by the cam, falls on the hot part on the anvil | belly-helve tilt hammer, 18th-19th c. forges | anvil post, helve on its pin and posts, iron head | head rises with the lobe and drops, two blows |
| Press | the magazine pusher sets the cold part; the eccentric pulls the lever and the ram squeezes | lever press; shrink fit (railway tyres); hot riveting | column, beam, ram, magazine | cog slides in, ram down and up |
| Bath | tar or wax pot lifts round the part (plank, hub, wire only) | Stockholm tar dipping; beeswax insulation | two pots on a brick bench warmed by the muffle's flue | pots rise (not for the gear) |
| Out | a pusher shoves the part into the chute to O; hot parts cool in air | chute | out lip, port | part slides out |
| Byproduct | smoke from the firebox chimney | | chimney stub | (smoke later) |

Recipe routes (stop numbers: 0 load, 1 heat, 2 hammer, 3 press, 4 bath, 5 out): plank 0-4-5; bushed hub 0-2-3-4-5;
steel gear 0-1-2-3-5; waxed wire 0-1-3-4-5 (drawn through a plate on the press stroke); crusher jaw 0-1-2-3-5;
thermopile and crystal detector 0-3-5. A tool the recipe does not need stays propped (tilt hammers were propped up).

Checks: fire only in brick; at least 16 px from the hearth mouth to an open pot; one power input, every moving part
linked to the shaft; nothing above 36 px but the chimney stub; no belts, no glow; tier 1 materials.
Round 1 (A1-A6, line shaft overhead with belts) was rejected by the owner on 2026-12-16; this sheet replaces it.
