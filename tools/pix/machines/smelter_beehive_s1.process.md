# Smelter S1 (tier 0, beehive kiln): process sheet

Redone 2026-12-09 after the in-game evaluation scored the first build 4/10 (four identical ports, no visible power,
idle window glowing). Storyboard: `docs/storyboards/smelter/` (`tools/pix/machines/smelter_beehive_s1.storyboard.mjs`),
scored by an independent evaluator before modelling.

The model lines up with the multiblock in Arffornia_Mods: the controller is the front (south, +z), the item input
port is west (-x), the item output port east (+x), the energy port north (-z), all three on the middle layer.

| Step | What happens | Real-world basis | Part in the model | Animation |
|---|---|---|---|---|
| Power in | FE arrives by cable from a separate generator block | early resistance furnaces | copper socket with two terminal studs and a lamp on the back (`port_energy`), copper bus bar down into the base | lamp lights, window shows the coils glowing |
| Load | raw ore piped into the west port heaps in an open hopper | charging a crucible kiln through the crown | timber hopper with ore on top (`port_in`), jib crane with an iron bucket | bucket dips, swings over the dome, ore drops into the mouth |
| Heat | the coils under the crucible melt the charge | crucible furnace | heat window on the front, temperature dial, glowing mouth on the crown, chimney | window and mouth glow, needle swings hot, smoke |
| Output | the tap pours metal into an ingot mould; a cooled ingot slides into the east port | tap hole and casting bed | tap spout, iron mould with three cavities on a stone bench, stone output port (`port_out`) | stream, ingot glows then cools, slides into the port |
| Byproduct | slag runs off into a pot | slag notch | slag spout and pot on the south-east | dark drip |

Idle: no glow anywhere (window dark glass, mouth dark, lamp off, needle cold, no smoke, crane parked over the hopper).

Checks: the material path reads from outside (hopper, bucket, mouth, tap, mould, port); power enters through its own
port from a separate block; molten metal only touches iron and stone and flows downhill; tier 0 is one unit.
