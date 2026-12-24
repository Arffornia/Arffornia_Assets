# Alloy Furnace: process sheet (2026-12-24, waits for the owner)

One kiln melts one metal, a pot mixes them, one ingot leaves. Child of the Smelter: same brick, hoop, chimney, ports; the new job is
the mixing. Round 1 and its brief: `concepts/alloy-furnace/r1/`.

It is a set of parts, because the player chooses where the kilns stand (`arffornia:linked_units` in Arffornia_Mods: one pot, two to
four kilns of 3 x 3 x 3, one to sixteen blocks of channel). `node tools/pix/alloy-scene.mjs <dir>` puts them together.

| Part | Module | Cell |
|---|---|---|
| Kiln, one per metal | `alloy_kiln`, `_tin`, `_zinc` (only colours change: melt, ingots, band and lintel) | 3 x 3 x 3, tap to the north |
| Channel | `alloy_runner` (straight), `alloy_runner_corner`, `alloy_runner_exit` (no pier, above the chute when a fourth kiln stands on that side); `runner(b, metal, arms)` draws every other junction | the block at the height of the pot, its pier in the block below |
| Pot | `alloy_pot` | the crucible's block, the output port in the block below, its frame and wheel in the two blocks above |
| For the structure of today | `alloy_kiln_today`, `_tin`, `_zinc` (output port on the west side), `alloy_pot_today` (closed mould at its foot) | same cells |

| Step | What happens | Real-world basis | Part | Animation (10 s, the time of a craft) |
|---|---|---|---|---|
| Power in | fuel | | the Firebox at the back of each kiln | flames |
| Load | one metal per kiln | | item input port, two ingots in its mouth | |
| Melt | the metal leaves by the tap | cupola tap and launder | tap, lip | 0.3 to 4.6 s |
| Carry | it runs down the open channel | foundry launder | channel on brick piers | a bright wave, half a second per block |
| Mix | the metals fall into the pot and are stirred | the smoke jack of old kitchens: hot air turns slanted vanes, the vanes turn the shaft | pot, wheel, paddle | the level rises, streaks of each metal wind round the shaft and melt into gold (4.6 to 6 s) |
| Pour | the pot empties by itself | a siphon, simplified: the metal stops a pixel under the elbow of the tube | bent tube with a slot, funnel | 6.1 to 7.3 s, the level falls |
| Output | the ingot leaves through the curtain | | item output port under the pot | pushed at 7.5 s, taken at 9.85 s |

Copper glows, tin (232 °C) and zinc (420 °C) melt below red heat and stay silvery: each stream keeps the colour of its metal.

Clips: `idle`, `start`, `working`, `stop`, `jam` then `blocked` (output full: the last ingot stays on the chute), and the fire's own
`fire`, `light`, `die`, `cold` on the kiln. All parts share the same clock, so they are started together. The wheel ends every clip where the next one takes it.
The streaks in the pot show copper, tin and zinc: with two metals the mod needs streaks of its own colours.

Band and lintel of each kiln take the colour of its metal. The mod picks that texture by ingredient.

The brick is one constant, `BRICK` in `alloy_parts.mjs`. The kit draws it: the brick of Assets#58 comes with the kit, nothing to change here.
