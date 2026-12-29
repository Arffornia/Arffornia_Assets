# Smelter S1 (tier 0, stepped coal kiln): process sheet

Redone 2026-12-09 after Brian reviewed the readable build in the 3D viewer: angular instead of round, few large flat
colour areas per part with wear only on the edges, no crane and no side bin (ore goes in at the top), no dial, no
electric socket (tier 0 burns coal; a later tier is the same furnace with an electric input), and the tap moved low.
The earlier storyboard (`docs/storyboards/smelter/`) still holds for the hatch, the tap and the slag pot.

| Step | What happens | Real-world basis | Part in the model | Animation |
|---|---|---|---|---|
| Load | ore is tipped into the hopper on the crown and falls into the crucible | charging a kiln through the crown | square iron hopper with an ore heap (`hopper#*`, `ore#*`) | none (the heap stays) |
| Fire | coal burns in the firebox behind the hatch at the foot of the front | coal-fired crucible furnace | iron fire hatch with a sight glass (`window#*`), stoke holes on the west, east and north faces, a joint round the drum | hatch, stoke holes and joint glow, chimney smokes (in game) |
| Output | the tap hole low on the east side pours into an iron mould on the plinth; the mould runs up to the output port; cold ingots are stacked beside it | tap hole and casting bed | tap frame and spout (`tap#*`), mould with three cavities, ingot stack, `port_out` | two pours per loop, a glowing ingot in the mould |
| Byproduct | slag runs off into a pot | slag notch | slag spout and pot in front, right of the hatch | dark drip |

Idle: no glow anywhere, nothing pours, no smoke.

Checks: the material path reads from outside (hopper, hatch, tap, mould, port); molten metal only touches iron and
stone and flows downhill; tier 0 is one unit.

Kept on purpose: the textures are few large flat areas, as Brian asked; the bare share (0.47) stays under 0.55 through
structure (brick courses, slab bevels, bolts), not noise. The `texel` warning comes from the narrow bands and hopper
walls.

Arffornia_Mods (#234, #235) matches the model: the item input is the top middle block, under the crown hopper,
whose rim stands on the top face so a vanilla hopper set there pours into it; a firebox sits in the hatch, the
output port low in the middle of the east side, and there is no energy port. One middle-layer brick may be a fluid
output port for wood tar; the model shows no part for it.

## Second finish (`smelter_beehive_s2`, 2026-12-23, waits for the owner)

Same kiln, same steps, same ports. The owner asked for finer and less uniform textures, a base that is less square, the
hand-placed blocks found again on the machine, the Firebox block's fire, and more smoke. This replaces the
2026-12-09 wish for few flat colour areas. The first finish stays until he approves this one.

| Step | Part in the model | Animation |
|---|---|---|
| Load | the Item Input Port's own blue mouth is the hopper (`port_in#*`), ore heap | none |
| Fire | the Firebox block in the middle of the front (`firebox#*`), coal on its grate; the same fire behind the bars of two stoke holes, west and north | three flame drawings from the block's texture, glowing coal |
| Melt and pour | the melt sits above the fire; tap over the output side (`tap#*`), mould on top of the output port (`mould#*`) | two pours per loop, the mould fills and sets |
| Output | the Item Output Port with its chute (`port_out#*`) | the ingot slides down the chute |
| Byproduct | slag notch, spout and pot, right of the fire | dark drip |
| Exhaust | chimney at the back with a cleaning door | smoke, `meta.fx` |

The east stoke hole and the glowing joint round the drum are gone: neither had a source the player could see.

## Third finish (`smelter_beehive_s3`, 2026-12-23, waits for the owner)

The owner's points M3 to M5: it hardly read as brick, the ingot grew from nothing and slid at a constant speed, and the
top input was far too imposing. Every shared part now comes from the kit (`docs/KIT.md`). The first finish stays in the
game until he approves this one.

| Step | Part in the model | Animation (6 s loop, one ingot) |
|---|---|---|
| Load | the Item Input Port sunk in the crown, its rim under 3 px above the brick; ore in its mouth | none |
| Fire | the Firebox in the middle of the front; the kit's coals and flames in it; the same fire behind two stoke holes, west and north | flame drawings, flicker |
| Pour | tap in the wall above the output side, mould on rails on an iron bench over the output port | 0.3 to 1.7 s: the metal runs and rises in the mould |
| Unmould | open hood beside the mould | the mould rolls under it (2.2 to 2.95 s), a puff of steam, the ingot drops through the mould's floor into the port, the mould comes back empty |
| Output | the kit's item exit with its curtain, just below the hood | pushed from 3.3 s, through the curtain, faster and faster down the chute, taken at 5.85 s |
| Byproduct | slag notch and pot, right of the fire | hot slag trickles while the fire burns (`glow` bone, the budget has no bone left for a drip) |
| Exhaust | brick flue from the dome to the kit's chimney, which stands on the floor | smoke |

The kiln's lower wall and crown go round three port blocks: `brick()` with `openings`. The ingot comes out hot and cools on
the chute (`item.hot`).

Export it with `node tools/pix/geckolib.mjs smelter_beehive_s3 --name smelter --prune`.

### Brick and back (2026-12-24, owner's points R8, F1, F2 and E7)

| Part | Why it is there |
|---|---|
| `plinth`, and the bricks that stand out of the drum, the rings and the crown | the wall has relief of its own, in the game's light too, which casts no shadow |
| `out_sill` | the floor goes on under the chute of the output port |
| `arch_fire`, `arch_n`, `arch_w` | bricks on edge carry the wall over each opening |
| `stay0`, `stay1` | iron posts hold the hot wall between the two hoops |
| `soot_door`, the chimney's cleaning door | where the soot of the dome and of the flue is taken out |

No bone, clip or port changed.
