# Smelter S1 (tier 0, stepped coal kiln): process sheet

Redone 2026-12-09 after Brian reviewed the readable build in the 3D viewer: angular instead of round, few large flat
colour areas per part with wear only on the edges, no crane and no side bin (ore goes in at the top), no dial, no
electric socket (tier 0 burns coal; a later tier is the same furnace with an electric input), and the tap moved low.
The earlier storyboard (`docs/storyboards/smelter/`) still holds for the hatch, the tap and the slag pot.

| Step | What happens | Real-world basis | Part in the model | Animation |
|---|---|---|---|---|
| Load | ore is tipped into the hopper on the crown and falls into the crucible | charging a kiln through the crown | square iron hopper with an ore heap (`hopper#*`, `ore#*`) | none (the heap stays) |
| Fire | coal burns in the firebox behind the hatch at the foot of the front | coal-fired crucible furnace | iron fire hatch with a sight glass (`window#*`), stoke holes on the west, east and north faces, a joint round the drum | hatch, stoke holes and joint glow, chimney smokes (in game) |
| Output | the tap hole low on the east side pours into an iron mould on the plinth; cold ingots wait beside it, at the output port | tap hole and casting bed | tap frame and spout (`tap#*`), mould with three cavities, ingot stack, `port_out` | two pours per loop, a glowing ingot in the mould |
| Byproduct | slag runs off into a pot | slag notch | slag spout and pot in front, right of the hatch | dark drip |

Idle: no glow anywhere, nothing pours, no smoke.

Checks: the material path reads from outside (hopper, hatch, tap, mould, port); molten metal only touches iron and
stone and flows downhill; tier 0 is one unit.

Kept on purpose: the bare share (about 0.7) is above the 0.55 target. Brian asked for fewer, larger flat colour areas;
the detail comes from the steps, bands, hatch, holes and the pour, not from texture noise. The `texel` warning comes
from the narrow bands and hopper walls.

Not yet matched in Arffornia_Mods: the multiblock still declares an item input on the west, an energy port on the
north and the output on the middle east cell, and the machine still runs on FE. The model now says top hopper, coal
hatch and a low east output.
