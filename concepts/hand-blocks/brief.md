# Brief: hand-placed machine blocks (2026-12-22, v2 after an independent critique)

**Context.** In Arffornia (NeoForge 1.21.1, tech server) a player builds a machine from 18 to 27 blocks placed by
hand (casings, vanilla bricks, ports, one controller), then clicks the controller: the blocks turn into one animated
machine. These blocks are the first thing a player crafts and holds. Today they reuse vanilla textures (smooth stone,
lapis, crafting table) and the owner finds them "encore très proto/temporaire" (2026-12-22).

**Goal.** One beautiful, coherent block family at the level of Create, Oritech and Immersive Engineering.

**References**
- `refs/reference.png`: Create, Oritech and Immersive Engineering blocks in the same light. Front row, left to right:
  andesite, brass, copper and railway casing, gearbox (Create). Back row: machine and iron plating (Oritech), blast brick
  (Immersive Engineering), industrial iron (Create). Smooth stone, grass and the player are scale only. Compare the blocks, not
  the background or light. Copy: few flat tones, strong
  2 px frame, lit top-left edge. Same kind, but not owner-approved Arffornia assets: none of this kind exists yet.
- `refs/smelter.png`, `refs/assembler.png`: the current formed machines. Copy: red brick, riveted gunmetal, orange plates, grey
  slab plinth, port collars (orange item, blue fluid, brass energy). Another kind (whole machines): lineage only.
- `refs/console_c3.jpg`: the owner's pick for the Elevator block. Take only its white, graphite and orange palette and its dial, not
  its shape, nor the lit lamps behind it.

**Hard constraints.** 16 px per block; everything inside the block; no emissive texture; every quad of a side culled with that
side. The kit checks that no relief of a single block cuts into the next side. Joined casings are exempt: their open edges
continue in the neighbour. They need the `arffornia:connected` loader of Arffornia_Mods (branch `feat/connected-casing`).

**Fixed for every round 1 candidate.** Machine recipes (the brick body and the iron bars are part of today's recipe), camera, light. Item is
a square orange collar, fluid a round blue one, energy a yellow bolt, kinetic a steel cog, firebox a barred grate. In is a deep dark
mouth, out is a pale spout standing out of its recess, its lip at most flush with the block face. Energy, kinetic and the
firebox only exist as inputs. Only the controller carries a white badge and a handle; orange alone never identifies it.

**Every candidate shows the same thing.** Ten ports, casings and controllers one by one; an unformed Smelter and Assembler with
vanilla bricks, smooth stone, Create casings and a player; 3x3 casing walls in three materials with the Elevator console; the
same two machines before and after forming. **Free to vary:** casing material, frame, palette, relief, how a port is mounted,
the control face.

**Acceptance criteria**: `criteria.txt`, one yes/no question per line.

**Non-goals.** The formed machines, the Elevator console (Assets#34), changing recipes, GUI. Showing
the consumed mods is the job of the formed machine, not of these blocks.

**Owner verdicts that shaped it** (owner, chat; mostly not in the log's Art direction section). No glow, nothing cheap-looking (2026-11-08); no boxes painted flat, no featureless faces
(2026-11-06); no painted arrows; no screens-and-panels futurism (2026-11-07); explicit ports per role (2026-11-08).

## Rounds (2026-12-22)

- r1, four directions: exo 6/6, blindage 4/6, ceramique and pierre 1/6. 1 of 6 pairs flipped with the order.
- r2, exo and blindage against their corrected versions: both corrections won, no flips.
- Two `ux-evaluator` runs on images only. The first read in and out backwards on both sets, so v3 carries arrows. That
  goes against "no painted arrows", which the owner said of a machine's drum, so he also gets the same set without them
  (`exo_plain`). The second read the way correctly at 60% confidence and preferred blindage (6.5 to 5.5).
- r3, v2 against v3: 2 of 6 pairs flipped, ranking not trusted. exo beat blindage in every version and both orders.
- `*_final` answers three defects named after r3: the lever stands flush with the frame, the hammer has a margin, the blue ring is
  even. Not judged again.
- The evaluators' reports and the calibration run are not in this folder.

The judge was calibrated earlier the same day on the owner's past verdicts, 8 of 10. The owner has not picked yet.
Judge job folders are not kept: they are copies of `boards/` and `refs/`.

Render from the repository root with `node concepts/hand-blocks/sheet.mjs [all | id,id] [shots]`, output in `OUT`. Inputs that are
not in this repository: `MC_ASSETS` (extracted `<ns>/{models,textures}` of Minecraft, Create, Oritech and Immersive
Engineering), `ELEVATOR_ASSETS` (the `assets` folder of the mod), `ASSEMBLER` (its `.bbmodel`). `SMELTER` has a default.
`ingame/run.sh` puts one casing and one port of direction A in the mod for a screenshot and frame time run, then takes them out.
