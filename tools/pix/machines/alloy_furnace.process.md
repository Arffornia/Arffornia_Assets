# Alloy Furnace: process sheet (2026-12-24, second version, waits for the owner)

One kiln melts one metal, a cauldron takes them all, one ingot leaves. Child of the Smelter: same brick, hoop, chimney, ports; the new
job is the mixing. Round 1 of the concepts and its brief: `concepts/alloy-furnace/r1/`.

Owner, 2026-12-24 (G1): idea 1 liked, without the wheel and the stirrer, ugly and with no visible source of power. "It pours into a
cauldron, it cools down, the ingot drops." So nothing in the middle is driven any more: heat and gravity do the work.

It is a set of parts, because the player chooses where the kilns stand (`arffornia:linked_units` in Arffornia_Mods: one pot, two to
four kilns of 3 x 3 x 3, one to sixteen blocks of channel). `node tools/pix/alloy-scene.mjs <dir>` puts them together.

| Part | Module | Cell |
|---|---|---|
| Kiln, one per metal | `alloy_kiln`, `_tin`, `_zinc` (only colours change: melt, ingots, band and lintel) | 3 x 3 x 3, tap to the north |
| Channel | `alloy_runner`, `_tin`, `_zinc` (straight), `alloy_runner_corner`, `alloy_runner_exit` (no pier, above the chute when a fourth kiln stands on that side); `runner(b, metal, arms)` draws every other junction | the block at the height of the cauldron, its pier in the block below |
| Cauldron | `alloy_pot` | the crucible's block, the output port in the block below, its hood in the two blocks above |
| Floor under the spout | `alloy_apron` | the block in front of the output port. Left out when a conveyor stands there |
| For the structure of today | `alloy_kiln_today`, `_tin`, `_zinc` (output port on the west side), `alloy_pot_today` (closed mould at its foot) | same cells |

| Step | What happens | Real-world basis | Part | Animation (10 s, the time of a craft) |
|---|---|---|---|---|
| Power in | fuel | | the Firebox at the back of each kiln | flames |
| Load | one metal per kiln | | item input port, two ingots in its mouth | |
| Melt | the metal leaves by the tap | cupola tap and launder | tap, lip | 0.3 to 3.5 s |
| Carry | it runs down the open channel | foundry launder | channel on brick piers | a bright wave, half a second per block |
| Pour | the metals fall into the cauldron | | cauldron | the level rises, the iron turns red then orange, the hood lights up from below |
| Mix | they mix by themselves as they boil | melts of close density mix by convection | the bath, and a mica window in front: from the ground nobody sees the bath | copper and the pale metals turn round each other, gold grows where they meet (3.5 to 4.7 s) |
| Cool | the alloy sets | | bath, window, iron | from 4.8 to 6.2 s: bright gold, orange, dull gold like the ingot; steam leaves by the flue of the hood |
| Drop | the set alloy falls into the port | the bottom of the mould opens | the window empties at once | 6.2 to 6.5 s |
| Output | the ingot leaves through the curtain, slides down and lands on the tray | | item output port under the cauldron, tray | pushed at 6.5 s, on the tray at 8.45 s, taken at 9.9 s |

Copper glows, tin (232 °C) and zinc (420 °C) melt below red heat and stay silvery: each stream keeps the colour of its metal.

Clips: `idle`, `start`, `working`, `stop`, `jam` then `blocked` (output full: the last ingot stays on the chute), and the fire's own
`fire`, `light`, `die`, `cold` on the kiln. All parts share the same clock, so they are started together.
At 8.1 s the ingot changes hands at the foot of the chute, from `out_item` of the cauldron to `ingot` of the tray, in the same place.
The streaks and the window show copper, tin and zinc: with two metals the mod needs textures of its own colours.

Band and lintel of each kiln take the colour of its metal. The mod picks that texture by ingredient.

The brick is one constant, `BRICK` in `alloy_parts.mjs`. The kit draws it: after a change of the kit, build the parts again.
