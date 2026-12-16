# Brief v2: the Assembler, function first (spec 028, Assets#26, round 2)

v1 was critiqued by a separate agent (verdict FIX, 3 blocking items, `brief-review.md`); v2 resolves them.

Round 1 (`../brief.md`, A1-A6) was rejected by the owner on 2026-12-16. His words, condensed: "I want a production
line: you really see something step by step, a logical chain, not just an arm, a belt or everything at once. A1 is far
too complex on top, lots of tall structures; I fear how it renders in game. I like A2, the rotary one. First define
what the machine does, which steps, which elements, and how it works as a line. If it needs heating it goes to the
coal; if it needs hammering it goes onto the anvil under a hammer that strikes, not by magic. Realistic logic."
He liked the L1 alloy crucible carousel (`out/pix/alloy_carousel_l1/`, process sheet
`tools/pix/machines/alloy_carousel_l1.process.md`): that sheet is the template for this one.

## 1. What the Assembler is for

**Role, one sentence: the Assembler is a small 1800s parts shop that takes raw stock round a fixed loop of tools
(fire, hammer, press, warm bath) and hands out one finished part per cycle.**

It does not melt (the Smelter and Alloy Furnace do) and it does not make bulk material. It shapes and joins.

### What the recipes really ask (Mods#226 and #230, merged; spec 028 table "The items")

| Part | Inputs (merged recipe) | Real-world way to make it | Operations |
|---|---|---|---|
| Tarred plank x4 | 4 planks + 100 mB wood tar | soak timber in warm Stockholm tar, let it drain | dip |
| Bushed hub | 1 Create shaft + 2 copper ingots + 50 mB tar | beat the copper cold into a strip, close it round the shaft as a sleeve, grease with tar | hammer, press, dip |
| Steel gear | 3 blister steel ingots + 1 Create cogwheel | heat the bars, forge-weld them into a ring and cut the teeth, shrink the hot ring onto the cogwheel (as railway tyres were fitted) | heat, hammer, press |
| Waxed wire x4 | 1 copper ingot + 1 string + 1 honeycomb | anneal the copper, swage it to rod, wind the thread on, dip in melted beeswax | heat, hammer, dip |
| Thermopile | 2 waxed wire + 1 iron ingot + 1 gunmetal ingot | rivet copper-iron junction pairs, close them in the gunmetal case | press |
| Crusher jaw | 2 crucible steel ingots + 1 gunmetal ingot | heat the steel, forge the toothed jaw, hot-rivet it to the gunmetal pivot | heat, hammer, press |
| Crystal detector | 1 galena crystal + 1 waxed wire + 1 gunmetal ingot | seat the crystal in a gunmetal cup and clamp the whisker; no blow (galena shatters) | press |
| Combos (constantan thermopile x2, certus detector x2) | as their base part | same as the base part | press |

Operations needed, and only these: **heat, hammer, press, dip**. Rejected:
- **quench**: no water input. Hot steel into tar starts a fire. Hot parts cool in air on the way out (normalising),
  which is how wrought and blister steel parts were often left.
- **cut or saw**: no recipe needs it. The plank stays a plank.
- **separate wind station**: the thread for waxed wire is wound at the dip station as the coil turns in the wax
  (a simplification, stated so no one draws a spinning machine for it).

### The loop (every part takes the same path; a station that the recipe does not need stays still)

The **main stock** (what gets heated or shaped: bars, ingots, copper, planks) rides the transport. The **cold
second part** of a join (cogwheel, Create shaft, gunmetal pivot or case) never goes through the fire: it drops from I
down a gravity chute under the deck into a small **magazine beside the press**, and the press pusher sets it under
the ram just before the stroke.

| # | Station | Used by | Element | Why here |
|---|---|---|---|---|
| 0 | Load lip | all | a bare chute lip from I drops the stock on the cradle | front left, where the player puts items |
| 1 | Hearth | gear, jaw, wire | brick muffle in the Assembler body, open at the back onto the drive cell D: the part goes in beside the fire, never into it. It overhangs the transport like L1's coal hood | "if it needs heating, it goes to the coal"; the muffle stays when D is swapped for FE or rotation |
| 2 | Hammer | gear, jaw, hub | belly-helve tilt hammer: a timber helve pivoted at the back, lifted by a cam on the line shaft, falls by its own weight onto an anvil. A fixed anvil post under the work takes the blow, not the transport | right after the fire, while the metal is hot |
| 3 | Press | gear, jaw, hub, wire, thermopile, detector | lever press: an eccentric on the line shaft pulls a lever, its short arm drives the ram down slowly. A magazine beside it holds the cold second part. For wire, the ram stroke pulls the rod through a draw plate | fit and rivet while still warm; slow squeeze for the brittle galena |
| 4 | Warm bath | plank, hub, wire | two iron pots on a brick bench: tar (copper pipe from F) and wax (honeycomb melted). A cam lever lifts the pot round the part | at least 16 px (one block) from the hearth mouth, hammer and press between them; warmed by the muffle's flue gas in a brick duct under the bench, never by flame |
| 5 | Out lip | all | a cam pusher shoves the part off into a bare chute to O | front right; hot parts finish cooling in the chute |

Per recipe: plank 0-4-5; hub 0-2-3-4-5 (cold copper beaten, sleeve pressed on the shaft from the magazine, greased);
gear 0-1-2-3-5 (bars heated, ring forged, shrunk onto the cogwheel from the magazine); wire 0-1-3-4-5 (annealed,
drawn, waxed); jaw 0-1-2-3-5; thermopile and detector 0-3-5.

Simplifications stated, so nobody draws machines for them: the thread of waxed wire is wound on as the wire leaves the
draw plate (no winding station drawn); the gravity chute from I to the magazine runs under the deck (not drawn).

One part on the machine at a time, matching the game (one recipe at a time). One craft is 200 ticks = 10 s: the
animation is one trip round the loop, 6 stops of 1.67 s.

### Power and transport

- **One input.** The drive cell D (back left, layer 2; spec 028 fixed layout) hands a turning shaft to the machine at
  one point. Drawn: the firebox (neutral source; spec 028's Newcomen story, its inner engine is the drive block's
  business and is not drawn). FE and kinetic drives are swapped in later, as for the Smelter.
- **Deck top at 6 px. Line shaft low along the back at about 20 px**, never overhead. The hammer at full lift and
  the press frame stay under 34 px. It carries the hammer cam,
  the press eccentric, the bath cam and the transport drive. Every moving part has a visible link to it: cam, gear,
  crank, lever. No belts (owner rule, F3 review). Chains allowed but not needed.
- **Transport**: the thing each candidate varies (section 4). It must index, stop dead at each station, and be driven
  from the same shaft (Geneva wheel, cam, crank). A vertical axis (table, column, star wheel) takes its drive from
  the horizontal line shaft through a visible bevel pair.

### Heat and fuel rules (spec 028 "Power" and Q4)

- Fuel only in the firebox, a separate drive block of brick and iron (vanilla burn rate, one coal = 8 parts).
- Fire stays inside brick. Seen only through the firebox door and the hearth mouth, painted, not lit.
- Tar and wax are open only at the bath, one full cell from the fire. The tar line from F (back middle, next to the
  firebox) is a closed copper pipe behind a brick firewall.
- The muffle is part of the Assembler and opens onto D. With the firebox the fire heats it directly. Heat with the FE
  or kinetic drive is the same open question as the Smelter's kinetic port (Mods#226): out of scope here.
- Spec 028 lines 174-178 (overhead line shaft with belts, firebox glow, R frame of the overhead shaft) are
  superseded by the owner's rules of F3 (no belts), 2026-12-15 (no glow) and 2026-12-16 (low, no tall top). These
  three are not yet rows in the decisions log: the orchestrator adds them.

## 2. Constraints

Hard (checkable from the model file or the render):
- Footprint 3 wide x 2 deep (48 x 32 px). Port cells as merged: front I K O (left to right), back D F C, layer 2.
  The controller K stays a front face.
- **Low silhouette**: nothing above 36 px (2.25 blocks) except the firebox chimney stub (at most 44 px). Layer 3 of
  the build (iron bars) is hidden by the formed model, not modelled as a frame.
- Readable at 4-8 blocks: each station is one chunky element at least 6 px wide; moving parts at least 3 px thick.
- No conveyor belts, no leather belts. No emissive glow, no light effects (owner, 2026-12-15): fire and hot metal
  are painted colours.
- Tier 1 materials only: timber, wrought iron, brick, copper. Signal-orange paint sparingly. No brass, no glass,
  no screens.
- One power input; every moving part traceable to it.

## 3. Acceptance criteria (yes/no from an image or the strip)

1. From the strip alone, a cold evaluator (ux-evaluator, strip only) names the stations in order and says where the
   part enters and leaves.
2. Two frames show the hammer raised with the cam lobe under the helve, then struck on the anvil.
3. The transport is mechanical and indexing (it stops at each station), driven from the single line shaft through a
   visible gear, bevel pair, cam or crank.
4. Silhouette: reads as a low 3 x 2 machine; nothing tall or busy on top (max 36 px, chimney stub 44 px).
5. Fire is inside brick; at least 16 px from the hearth mouth to an open pot.
6. The four tools (hearth, hammer, press, pots) are told apart in the hero view at 400 px wide (about 3-4 blocks)
   and still distinct in a copy shrunk to 120 px wide (about 8 blocks).
7. Same family as L1 minus its glow: chunky, riveted anthracite iron, brick, copper; process seen from outside.

## 4. Candidates (4 to 5, same function, different transport and layout)

| Id | Transport | Lineage | Cell map (front row I K O, back row D F C) |
|---|---|---|---|
| C1 | **Indexing table with a Geneva wheel**: a round table carries 6 cradles past the 6 stations, 60 degrees a step | A2 and L1 rotary | table centred; muffle hood over its back-left edge in F, hammer back right, press right, pots front right, load front left, out front middle to O |
| C2 | **Swinging tong arm**: a central column, Geneva-indexed, turns one arm with tongs; a face cam lifts and lowers it; stations stand still on the deck | A2 rotary, the owner's "arm that takes the object to each step" | column centred; stations in a ring round it, same order as C1 |
| C3 | **Walking beam through a muffle tunnel**: a beam lifts the part off fixed saddles, steps it one station right, sets it down and returns; the hearth is a brick tunnel the line runs through (a walking-beam reheating furnace) | linear transfer lines | line along the front half, left to right: load (I), tunnel open at the back onto D, hammer, press, pots, out (O) |
| C4 | **Twin star wheels**: a hot wheel (load, hearth, hammer) hands the part to a cold wheel (press, bath, out) where they mesh | rotary, bottling-line star wheels | hot wheel left, cold wheel right: the fire side and the tar side split by construction |

The strip for every candidate follows a **steel gear**, 6 frames: bars land on the cradle; bars in the hearth;
hammer raised (cam lobe up); hammer struck; ring pressed onto the cogwheel from the magazine; gear leaves (bath
idle). It uses the most stations and shows heat and hammer, the owner's two examples.

## 5. Tournament

- Reference (same kind, owner-liked): L1 render `out/pix/alloy_carousel_l1/view1.png`.
- Image per candidate: front and back three-quarter views (the back view shows the shaft, cams and muffle) above a
  6-frame strip, rendered with the same pix
  renderer as L1 (same medium as the reference). No text in the judged image; the French captions live on the page.
- Blind pairwise, both orders, fresh call per order (`visual-tournament` skill).

## 6. Non-goals, open questions

- Non-goals: final textures, Blockbench model, FE and kinetic drive looks, the GUI.
- Open: heat with the FE or kinetic drive (shared with the Smelter).
