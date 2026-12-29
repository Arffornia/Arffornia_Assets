# Alloy Furnace, round 1 (2026-12-24)

The player melts two or three metals (copper + tin, copper + tin + zinc) and gets one alloy. The Alloy Furnace comes after the
Smelter: a kiln melts one metal, a pot mixes them.

**What the game asks today** (Arffornia_Mods `data/arffornia/multiblock/alloy_furnace.json`): a one-block pot, two to four kilns of
3 x 3 x 3 blocks, one to sixteen blocks of runner, placed by the player as they like. So the look is a set of parts, not one model.
A kiln has an item input on one flank, an item output on the other, a firebox (or energy or Create port) at the back, its tap in front.

**References**: the accepted Smelter `smelter_beehive_s3` (copy: brick, hoops, ports), the accepted Assembler (copy: motion with a
cause). Avoid: one box per function, thin moving parts, a mechanism nobody drives.

**Concepts**: A beehive kilns, a wheel in the rising heat turns the paddle. B bottle kilns, the pot tips by its own weight.
C tall iron-banded cupolas, the metals mix by falling from basin to basin. D one mass of brick under a shared hood (needs another structure).

Criteria: `criteria.txt`. The pictures are blocked models: same camera, light and kit.
