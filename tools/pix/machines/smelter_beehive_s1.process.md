# Smelter S1 (tier 0, beehive kiln): process sheet

Redone 2026-12-09 after the in-game evaluation scored the first build 4/10 (four identical ports, no visible power,
idle window glowing). Storyboard: `docs/storyboards/smelter/` (`tools/pix/machines/smelter_beehive_s1.storyboard.mjs`),
scored 6/10 twice by independent evaluators. Brian reviewed it on 2026-12-09, approved the direction (keep the
crane; inputs and outputs already clear) and asked to go on to the model with the evaluator's fixes: an iron and
timber output rack with large ingots, a slag pot that reads as waste, an ore funnel on the inlet, panel shapes that
differ by role. That approval replaced a third storyboard round.

The model lines up with the multiblock in Arffornia_Mods: the controller is the front (south, +z), the item input
port is west (-x), the item output port east (+x), the energy port north (-z), all three on the middle layer.

| Step | What happens | Real-world basis | Part in the model | Animation |
|---|---|---|---|---|
| Power in | FE arrives by cable from a separate generator block | early resistance furnaces | copper socket with two terminal studs and a lamp on the back (`port_energy`), copper bus bar down into the base | lamp lights, window shows the coils glowing |
| Load | raw ore piped into the west port heaps in an open hopper | charging a crucible kiln through the crown | timber hopper with ore on top (`port_in`), jib crane with an iron bucket | bucket dips into the heap and fills, swings over the dome, empties at the mouth |
| Heat | the coils under the crucible melt the charge | crucible furnace | heat window on the front, fire holes on the west, east and north-east faces of the drum, a mortar joint round the drum, temperature dial, glowing mouth on the crown, chimney | window, fire holes, joint and mouth glow, needle swings hot, smoke |
| Output | the tap pours metal into an ingot mould; a cooled ingot slides into the east port | tap hole and casting bed | tap spout, iron mould with three cavities on a stone bench, stone output port (`port_out`) | stream, a glowing ingot grows in the mould and fades; cooled ingots wait on the rack |
| Byproduct | slag runs off into a pot | slag notch | slag spout and pot in front of the drum, right of the porthole | dark drip |

Idle: no glow anywhere (window dark glass, fire holes dark, mouth dark, lamp off, needle cold, no smoke, crane parked off the heap, over the dome shoulder).

Checks: the material path reads from outside (hopper, bucket, mouth, tap, mould, port); power enters through its own
port from a separate block; molten metal only touches iron and stone and flows downhill; tier 0 is one unit.

Lint warnings kept: `texel` (97 of 974 face axes off by more than 10%) comes from the prisms of the dome, hoops and
dial, whose faces cannot all map at 32 px/block; `budget` (10 animated bones, the medium limit) is the crane, bucket,
ore, stream, ingot, drip, needle, coils, melt and lamp, each one a step of the process.

Finish: every painted face gets the Refinery's treatment (`tools/da/kit.mjs`): a one-texel bevel lit on the top and
left edges and shaded on the bottom and right, and bare metal where paint chipped off iron and stone edges.
In game the chimney smoke is the website hero's (`arffornia:kiln_smoke`): near black at the mouth, greying and
growing as it rises.
