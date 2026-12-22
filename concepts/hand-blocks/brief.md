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
`ingame/run.sh` puts the exported blocks in the mod for a screenshot and frame time run, then takes them out.

## Round 2 (2026-12-22): the owner's verdict on A and what follows
Relayed by the coordinator: A is the base, rated 5 to 6 out of 10. Too uniform, arrows too big. Wanted: a use and a
direction one understands at once, blue for input and orange for output, metal structure blocks, richer and prettier
models. He liked two directions without naming them. This is correction round 1 of 2.

Principles taken from the reference mods (nothing copied; textures and models of Create, Oritech, Immersive Engineering
and Mekanism were looked at on disk, Modern Industrialization only through its public file list):
- Create: one metal frame around a different heart per block; the mechanism itself is modelled (funnel, chute, spout).
- Oritech: few saturated accents on dark metal, so the accent carries the meaning.
- Immersive Engineering: visible fasteners, ribs and grilles tell the material; each side of a device states in or out.
- Mekanism: the valve is the casing plus one coloured opening, so it stays part of the wall.
- Modern Industrialization: ports are the machine's own casing with a small overlay, item and fluid each have one.

Rules of the round: an intake is hollow (flared mouth, dark throat, guard bars), an outlet stands out (slide, lifted flap).
Square = item, round bolted flange = fluid. Brass and a red lever belong to the controller only. No arrow.

Takes, in `v2/` (`node v2/sheet.mjs <take> close,wall,built`, then `v2/board.sh`; same variables as `sheet.mjs`):
- `cage`: full girder frame, the mechanism sits in the opening; ribbed steel casing.
- `silhouette`: a low riveted base carries the mechanism, which gives the block its outline; strapped boiler casing.
- `trappe`: a thick enamel surround carries the colour around a hatch; stamped panel casing.

Results (blind, images only):
- `tourney/v2r1`, hero blocks: silhouette 6/6, cage 3/6, trappe 3/6, A 0/6. One pair flipped with the order (cage, trappe).
- Silhouette was then rebuilt as the full demo set, `v2/final.mjs` (`mecanique` in `v2/sheet.mjs`): a collar fills the
  block's opening, the mechanism stands out of it, so one model serves the six facings.
- Two separate evaluators without labels (`tourney/v2-evaluations.md`), on two successive versions: 6.5 against 5 for A both times. The second named all ten blocks
  and got every direction right, though it says pipe, energy and rotation lean on the colour. Both asked for flush seating.
- `tourney/v2r2`, after the collar: the final and the version before it each beat A in both orders. Between the two the
  verdict flips with the order, so it says nothing. Later touch, not judged: calmer slide, one gusset removed.
- No evaluator gave the 8 that would mean "ready for a top mod".

In game (`ingame/run.sh`, casing and item input): walls join and match the offline renders. Two needs found there: the port
must be `noOcclusion`, and its shape must not be a full cube, or the game lights its straight faces from inside the next
casing and they turn black. 144 cubes of 27 blocks: 0.49 ms a frame against 0.31 ms in vanilla stone (RTX 5080).

For the game: the ports have a front, while PortBlock has none today. They need a purely visual six-way facing.

## Round 3 (2026-12-22): accepted by the owner
Accepted in the evening ("looks rather good, put it in the game"). `v3/`: `recipe.md` says what each material gets, `blocks.mjs`
draws the ten blocks, `sheet.mjs` and `motion.mjs` render them, `export.mjs` writes `ingame/pack`, which is what the mod ships.
A block is still in the world: `<name>.json` uses frame 0 of its animated texture (`<name>_still`), and `<name>_working.json`
plays it. The verdict files of the round 3 judges were not kept, only their results in the pull request.
The rails of the item output slide pass the front by one texel: accepted as drawn.
