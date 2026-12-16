# Brief: spec 028 concepts (Assets#26), v2

v1 was reviewed by a separate agent (verdict FIX, 7 blocking items, `brief-review.md`); v2 resolves them.

Stage: concept only (visual-quality pipeline stage 1). Nothing here is final art. Brian picks directions,
then the winners go through the normal model phases (Assembler) and icon polish (items).
Sources: spec 028 "The technology story", "The items", "The Assembler"; `docs/PIPELINE.md`; machine-model
skill (process sheet, Brian's review rules); agent-kit#21 (storyboard); owner feedback in the workspace memory.

## Family 1: the 12 item icons and the wood tar fluid

### Player context
The player meets these in the inventory, JEI and the Assembler GUI, at 16x16 (GUI scale 2 to 4: 32 to 64
screen px). They sit next to vanilla, Create, Mekanism and IE items. Each icon must say "Arffornia made this"
and tell its material story: fire gives tar, tar seals the wheel, steel makes the gears, heat becomes
current, current becomes signal.

### The story each icon tells (one visual hook each)
| # | Item | Story | Visual hook to show |
|---|---|---|---|
| 1 | Wood tar bucket (+ fluid still/flow) | Birch and Stockholm tar, the oldest human-made material | vanilla bucket, glossy near-black brown tar with an amber highlight, a drip over the rim |
| 2 | Tarred plank | A plank soaked in tar does not rot in water | plank shape, dark tarred wood with grain still visible, a glossy band |
| 3 | Bushed hub | A shaft in a copper sleeve greased with tar | Create andesite shaft end-on through a copper ring, dark tar line |
| 4 | Blister steel ingot | Iron that took carbon from charcoal: blistered skin | rough, bubbled grey bar, darker scale, uneven top |
| 5 | Steel gear | Steel teeth on a Create cogwheel | Create cog centre (andesite or wood) with bright steel teeth |
| 6 | Crucible steel ingot | Blister steel melted in a clay crucible: even, hard through | smooth, rounded cast form, cool blue-steel sheen, clearly "better" than blister |
| 7 | Gunmetal ingot | Copper, tin and zinc: cannons, valves, bearings | olive-gold cast metal, not orange bronze and not yellow brass |
| 8 | Waxed wire | Copper wire wound in thread and beeswax | small coil of copper with pale wax-yellow thread wrap |
| 9 | Thermopile | Copper and iron junctions in a gunmetal case: current from heat | a gunmetal block with alternating copper and iron fins, a hot (amber) end and a cold end |
| 10 | Crusher jaw | Crucible steel jaw on a gunmetal pivot | toothed jaw plate, steel teeth, gunmetal pivot boss |
| 11 | Galena crystal | Lead sulfide: cubic, metallic grey crystals | stepped cubic crystal cluster, silver-grey with blue-grey facets (cubic, not a pointed gem) |
| 12 | Crystal detector | A cat's whisker on a galena crystal in a gunmetal holder | galena nugget in a cup, a thin wire arm touching it, a gunmetal base |

### References
- Create item textures (style anchor: soft hue-shifted outlines, chunky 3/4 forms, 4 to 6 shades per material):
  `refs/create-sheet.png`, source https://github.com/Creators-of-Create/Create/tree/mc1.21.1/dev/src/main/resources/assets/create/textures/item
  Copy: volume and soft coloured outlines. Avoid: Create's brass yellow for gunmetal.
- Oritech item textures (CC0; anchor for saturation and contrast): `refs/oritech-sheet.png`,
  https://github.com/Rearth/Oritech/tree/HEAD/src/main/resources/assets/oritech/textures/item
  Copy: strong ramps, crisp highlights. Avoid: Oritech's colour identity (Brian: "too close to Oritech").
- Confusion set (must stay distinct from): `refs/confuse-sheet.png`: Create brass and zinc, Mekanism steel,
  bronze, tin, lead, osmium, IE steel, constantan, IE creosote bucket (the nearest fluid to wood tar).
- Prior Arffornia icons: `tools/pix/items/components.mjs` (stage 1-3 components, provenance rule).
- Anti-reference: current placeholders `refs/placeholders.png` (flat fills, no outline, no light, generic forms).

### Hard constraints (checkable by code)
- 16x16 PNG, transparent background, no semi-transparent pixels.
- At most 16 opaque colours per icon.
- Every item icon covers at least 40 and at most 75 percent of the 16x16 cell, so none looks tiny or crammed.
- The wood tar fluid is shown at concept stage as one static 16x16 still tile per set (full tile, exempt from
  the coverage rule). The animated flow texture is out of scope until a direction is picked.
- A set uses one outline rule for all 12 (all dark outlines, or all hue-shifted soft outlines).
- Colours come from the Arffornia ramps (`tools/pix/pix.mjs` RAMPS and `items/icon.mjs` ITEM_RAMPS) plus at
  most three new ramps per set (tar, gunmetal, galena), each 5 hue-shifted shades.

### Acceptance criteria (binary; tag says who answers)
1. `code` Silhouette uniqueness: no two of the 9 non-ingot item masks have IoU above 0.85, and no ingot mask
   has IoU above 0.85 with a non-ingot. Ingots against each other are judged by colour and surface (2, 3):
   I1 tests on purpose whether a shared ingot shape is enough. Script: `check_icons.py`.
2. `judge` At 1x on inventory grey (#8b8b8b), the three steels and gunmetal are told apart without zoom.
3. `judge` None of the four Arffornia ingots is confused with an ingot of the confusion set at 1x.
4. `judge` Blister steel reads rougher and cheaper than crucible steel at 4x.
5. `judge` The bushed hub shows a Create shaft and the steel gear a Create cogwheel (provenance).
6. `judge` The 12 read as one family (same top-left light, outline, detail density) in the inventory mockup.
7. `owner` Each icon tells its story in a word (Brian can name it without the tooltip).

### Directions for generation (3 full sets, forced diversity)
Each set is a complete 12-icon family, painted with the `Icon` painter (no AI images, no noise). They differ in
structure, not only colour:
- **I1 "Vanilla-plus"**: vanilla item grammar. Ingots share the vanilla ingot outline; materials differ by
  colour and surface marks; dark 1 px outline; flat 3/4 view. Lowest risk, closest to the pack.
- **I2 "Cast forms"**: every material has its own cast shape (blister bar is a rough flat billet, crucible
  steel a rounded crucible button or "cake", gunmetal a trapezoid pig with a sprue). Soft hue-shifted
  outlines and chunky volume, Create-like.
- **I3 "Workshop tags"**: parts drawn larger and more mechanical, high contrast, each part carries a tiny
  small, slightly desaturated signal-orange Arffornia mark (a 2 to 4 px paint dab or tag, never a frame) as the
  family signature; materials as stamped bars with a distinct end face.

### Non-goals and open questions
- No final texture polish, no animated textures, no 3D item models.
- Open: should the steels follow the spec 003 tier colours? (Assumed no: these are stage 1 materials.)

## Family 2: the Assembler (3 x 2 x 3 multiblock) and its drive blocks

### Player context and story
The first Arffornia machine that joins parts: a small 1800s line-shaft manufactory. Up to 4 items and 1 fluid
come in, one part comes out. It runs on coal (firebox), FE (energy port) or Create rotation (kinetic port),
plugged at the drive position. Era: tiers 0 to 2, heavy industry: warm anthracite riveted iron, timber,
chipped signal-orange panels, copper, amber fire glow, smoke. The player must see a workshop at work.

### Structure (spec 028, fixed)
```text
Layer 1 (floor)   Layer 2 (front I K O, back D F C)   Layer 3 (top): iron bar frame R x6
```
I item input (front left), K controller (front middle), O item output (front right), D drive (back left),
F fluid input, tar (back middle). Three stations left to right: tar dip tank, riveting press head, bench and
output chute. The overhead line shaft lives in the top layer frame.

### Process storyboard (agent-kit#21, required in every concept)
Full sheet: `tools/pix/machines/assembler.process.md` (the skill's process-sheet file).
| Step | What happens | Real basis | Part that shows it | While working |
|---|---|---|---|---|
| Power in | coal fire, FE cable or Create shaft at D | Newcomen engine, line shaft workshops | firebox door glow + chimney, or a shaft coupling | glow, smoke puffs, shaft turns |
| Transmit | line shaft along the top | 19th c. manufactories | overhead shaft on bearings in the iron frame | shaft turns, drops to stations |
| Load | parts enter at I | hopper or tray | input tray left front | item appears |
| Station 1 | dip in wood tar | Stockholm tar dipping | open tar tank fed from F | part dips, tar drips |
| Station 2 | rivet or press together | riveting press, drop press | press head above an anvil | head strokes |
| Station 3 | bench, slide to chute | finishing bench | bench and chute to O | part slides out |
| Output | part leaves at O | chute | output collar right front | item exits |

Distinct look per port role: input tray (wood and iron), fluid inlet (copper pipe flange), drive (firebox
brick and iron, or shaft coupling), output (chute).

### Owner rules that constrain the concepts
- Process visible from outside; no sealed box, no screens-and-panels futurism (r4 picks).
- Power from a separate block through shafts or a fuel door, never a built-in wheel or windmill (r5).
- **No belts** (F3 review): transmit with a line shaft and bevel gears, gears, cams or chains. The spec text
  says "belts"; this brief overrides it with Brian's later rule. At most one concept may test leather belts
  as a labelled risk.
- No thin moving parts (>= 3 px); wood for big mechanical parts at tiers 0-2.
- Not Oritech's colours; house signal-orange panels, anthracite, copper.
- The firebox and kinetic port must also read on the Smelter and Alloy Furnace kilns: they are drive blocks
  with their own identity, not part of the Assembler's body.
- **Drive variant drawn: the firebox**, in every concept (the neutral source). It is drawn as its own block at the
  back-left cell: brick and iron, fire door, short chimney, visibly a different material from the casing. FE and
  kinetic variants come after the pick. No direction may depend on steam or the firebox (the drive is swappable).
- **Fire and tar**: the tar tank (station 1) never touches the firebox. A brick firewall or one full cell of
  casing stands between them; the firebox door opens to the back or the side, away from the tank.

### References
- Oritech Assembler (CC0), quality anchor: `refs/oritech-assembler.png`. Copy: few shapes, rich paint, glow
  accents. Avoid: its colours, its sealed workbench look.
- Create Mechanical Press and Deployer, https://wiki.createmod.net/users/blocks/mechanical-press : the process is
  the animation; andesite and brass read as provenance.
- Immersive Engineering Metal Press and Assembler (manual: https://github.com/BluSunrize/ImmersiveEngineering/wiki):
  multiblocks of placed blocks that become one model.
- Mekanism Metallurgic Infuser: compact single block, opposite of what we want (anti-reference for openness).
- Brian's r4 picks: `refs/r4picks.png`, left to right A1, A5, B4, D1. Copy: the lab rendering style, visible fire,
  the falling hammer of B4, process seen from outside. Avoid: A1's built-in water wheel (breaks rule r5) and D1's
  cyan screens and glass pipes (futurism). B4 is the lab-image anchor in the tournament, next to Oritech.

### Hard constraints
- Footprint 3 wide x 2 deep x 3 high; the controller on the front face, middle cell.
- Era text for every prompt (between round.sh's tier 1 "primitive" and tier 2 "heavy industry"): "Early industrial
  era: timber and wrought iron frame, warm anthracite riveted plates, a few chipped signal-orange painted panels,
  copper pipes with flanges, a brick firebox with amber glow, smoke." Glow only for fire and hot metal.
- Lab image: three-quarter view, whole machine in frame, plain light background, no text.

### Acceptance criteria (binary)
1. `judge` From the image alone, a viewer names where items go in, the three stations in order, and where
   the part comes out.
2. `judge` The power source is a distinct block at one end (fire and chimney, or a shaft coupling).
3. `judge` The transmission is mechanical and plausible (shaft, gears, cams), with no free-floating parts.
4. `judge` Reads as about 3 x 2 x 3 blocks, not a 1-block machine or a tower.
5. `judge` Pairwise against the anchors: lab image r4 B4 (same medium) for composition and readability; the
   Oritech render only for detail density and colour blocking, since a lab image and a Blockbench render are
   not the same medium.
6. `owner` Brian would accept it as "a workshop at work", not "a box".

### Directions for generation (4 to 6, structurally different)
- **A1 Line-shaft workshop**: the spec, literal. Open iron frame on top with a turning shaft, bevel gears and
  vertical drops to three stations.
- **A2 Indexing carousel**: a round turntable carries each part through the three stations around a central
  column, driven from the top frame by a vertical shaft and bevel gear.
- **A3 Travelling crane**: a sturdy overhead trolley (thick, chain hoist) carries the part from the tar tank to
  the press to the bench.
- **A4 Trip hammer**: one hero, a heavy timber trip hammer lifted by cams on the line shaft, flanked by the tar
  tank and the bench. Drive-agnostic: the shaft turns whatever the drive.
- **A5 Pusher line**: a stepping pusher bar (walking beam) shoves parts along an iron rail through the three
  stations; a camshaft above drives the dip arm and the press. No belt or slat conveyor.
- **A6 Gravity cascade (risk)**: vertical flow. Parts enter high, dip, drop to the press on the middle level,
  then slide down the chute to the output. The silhouette steps down from left to right.

### Cost and time to log
Wall time per step, judge calls, images generated.
