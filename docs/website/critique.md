# Self-review

Only direction 6, the approved one, is kept in this repo: `direction-6/*.html` (open straight from disk, they share `assets/`) and `direction-6/screenshots/`. The other directions and the staging screenshots were not kept.

## Today's staging

- The 390 px captures are 1992 px wide on home, rules, shop, profile and wiki: the site does not fit phones, the nav overflows and blocks overlap.
- The rules-page look, a black panel with a thick orange rounded border, is reused on the wiki, profile and streak card. With the default light theme you get white margins and an orange-framed black box, nothing in common with the game.
- The pages with a deliberate style are the progression graph (`/progression`: Chakra Petch stage headers, mod chips, Ctrl K search, legend, a dark plum theme from the tokens) and, outside the site, the in-game title screen (plum, isometric grid, honeycomb menu). `/stages` is the older graph, with orange rings on a light grid. The design tokens in `public/css/tokens.css` already encode the plum, orange and Chakra Petch family, but most pages ignore them.

## Direction 1 – Foundry (industrial)

Holds up: the hero with the transparent Smelter render and callouts, the conveyor-belt "how it works" line, the riveted chamfered plates, and the MC-style tooltip on the recipe output. The wiki has every benchmark feature: a gating badge linked to the graph, a recipe grid with a total raw breakdown, layer tabs with an exploded isometric view, processing and "used in" tables, an infobox and a table of contents.
Weak: condensed uppercase everywhere gets loud on long wiki pages. The chamfer clip-path cuts the 1 px border at the corners. Against the AE2 guide and the Minecraft Wiki it is the least readable for dense text.

## Direction 2 – Clean modern dark (Linear / Modrinth)

Holds up: the most readable, close to the Modrinth and Linear standard. The real progression graph shows in a browser frame in the hero, the bento grid explains the pitch, and the wiki header card puts the render and stats side by side. Tooltips are rich popovers with a mini recipe, and recipes sit under tabs. Profile KPIs and the GitHub-style calendar read instantly.
Weak: it is generic. Remove the logo and it could be any SaaS site, which misses "integrated with the game". Orange is used only for accents, so the brand feels thinner.

## Direction 3 – Game HUD (title-screen continuity)

Holds up: it is the same visual language as the in-game title screen: the honeycomb menu, the ARFFORNIA gradient wordmark, a Minecraft splash line, the isometric plum grid, and keyboard hints. Wiki recipes render as plum crafting GUIs with genuine Minecraft tooltips in Monocraft, processing recipes look like JEI cards, and the layer buttons look like Minecraft buttons. The profile reads as an in-game player card: the streak is a hotbar, milestones are advancement toasts with an XP-style bar, and privacy uses Minecraft option buttons (ON/OFF). It stands next to the AE2 guide on game fidelity and goes beyond it on brand.
Weak: hex clip-paths and the pixel font must stay limited to labels, tooltips and badges, or it turns into a theme park. The honeycomb nav needs a non-hex fallback for keyboard and screen-reader users. The palette is plum-black, which is what the tokens and the title screen use, rather than pure black.

## Open gaps, all directions

- The stage names on the D3 rail, the Smelter energy and speed figures, and the "Hot Metal" milestone are illustrative placeholders. The real stage names in the fixture are still placeholders too.
- The rotatable 3D scene is shown as a still render with a "drag to rotate" hint. The model and the three.js stage exist in Arffornia_Assets, so it is buildable.
- Tag cycling in recipe slots, the Ctrl K palette and the version picker are drawn but not wired.

## Direction 4 – the mix

The palette comes from tokens.css, plum warmed toward pink-brown, with Foundry's orange buttons and contrasts. Inner pages use Modern's layout with pill and rounded shapes. Hexagons are the signature: layer pickers, streak days, rank badges, avatar and icon buttons. Icons are pixel art: keys, flame, trophy. Progress bars combine the gold-to-orange gradient with a moving zebra stripe. The home hero is a canvas isometric micro-factory built from the game's own block renders and the Smelter and Space Elevator Blockbench renders. There are 2 variants, picked at random. The copy is calm, in EN and FR. The real progression tree is shown as an image, and a podium sits under the news.
Holds up: the hero reads as "our game" in one glance, and the wiki and profile are as readable as Direction 2.
Weak: the second variant, the Elevator line, is sparser and its belts are partly hidden behind blocks. Belts are drawn shapes, not Create textures. The Smelter render's camera angle is close to, but not exactly, the Minecraft GUI angle.

## Direction 5 – revision of 4

- **Hero.** It plays a looping animated webp, with a still image when reduced motion is on. Each variant is drawn by `direction-5/scene/factory5.js`:
  - A room with deepslate and mud-brick walls, copper pillars, shroomlight lamps casting warm pools, tanks and vaults, and a packed-mud floor.
  - Brass mechanical arms pick from chests and drop onto belts with brass rails.
  - Minecraft-style square smoke and square sparks.
  - The machines are frame sequences rendered from the Blockbench models' `working` animations: the validated S3 kiln, which has a turning drum and flickering flames, and, in the second variant, the beehive kiln and the alloy carousel.
  - Every period divides the 8 s loop, so frame t=8 s is pixel-identical to t=0.
- **Copy.** It says Season 5 and drops NeoForge and any opening date.
- **Home sections.** Stat tiles share one structure. Also new: a "Why Arffornia" section, the tree image fading into coloured light with the counts, featured mods, a filterable mod list with real logos, mixed-size news, a hall of builders on casing plinths under light beams, and a longest-streaks board.
- **Look.** Corners are chamfered and ends are hexagonal across the site. Every eyebrow and the nav separator carry the hazard mark.
- **Profile.** A full skin on a banner that carries all the player facts, including the team. The heatmap is tighter and the icons are bigger.

Weak spots:
- The arms are small at desktop scale.
- The pinned popover on the wiki is clipped by the panel's chamfer.
- Smoke from the S3 flue starts slightly above the stack.
- The second variant's machines are tier 0/1 models from earlier concept rounds.

## Direction 6 – revision of 5

- **New Blockbench parts.** I built a Create-style mechanical arm and conveyor segments with the Arffornia_Assets kit (now `tools/scenes/website-hero/parts.mjs`). The arm has a brass turret, a two-link boom positioned by inverse kinematics, a claw and a carried item, on a 2 s cycle. The conveyors come as straight, reversed, input-end and output-end pieces, plus a turntable corner, on a 0.4 s cycle.
- **One camera for everything.** All parts and machines are rendered with a fixed camera at 64 px per block and a 31.7° pitch, which matches the item icons.
- **The S3 kiln is turned 90°.** That way its fuel and output ports face the viewer.
- **Item flows are coherent:**
  - Ore: chest, arm, belt, loader arm, hopper.
  - Coal: coal bunker, arm, belt, the fuel port on the kiln's north face.
  - Output: port, belt, turntable, arm, chest.
- **Timing.** Items are timed from the arms' drop and pick moments. The 8 s seam measures RMSE 0.
- **Home.** The tree is back inside the content width in a quiet panel with the counts. Sections share one vertical step, and two soft bands fade in and out. Featured mods link to a new /mods page that lists the 69 tagged mods with search and tag filters. The podium is now a 4-board carousel on properly stacked blocks, with name plates aligned under the plinths and soft beams.

Weak spots:
- The arm models are simple next to the kiln.
- Sprites are upscaled about 1.6x in the hero.
- In the beehive variant, the coal line sits partly under the copy.

## Direction 6 – physics pass

- **Static rules before rendering.** `direction-6/scene/build6.sh` builds the parts, runs `scene/validate.mjs` and stops on any violation. The validator poses the built .bbmodel arms with the renderer's conventions and checks in world XZ: yaw at pick and drop, claw on target, IK reach, shortest turn with 180° ties allowed (a long way only with a declared obstacle), slew under 360°/s, claw at rest around grab and release, claw sweep collisions, belt direction and speed per cell, turntable sense and symmetry. It then replays the 120 frames and accounts for every item: no spawn, vanish or double between frames.
- **Fixed.** The scene had the arm phase sign inverted, so the coal, output and coal_z arms grabbed or released out of sync. The grab and release times disagreed with the models by 0.05 to 0.1 s, the claw was still lifting at the grab, and belt items were drawn twice. The kiln loader passed through the kiln and the beehive loader through the dome. Turrets slewed at 450°/s, and the loader yaw flipped at the pick. The turntable spun the wrong way and jumped 30° every 0.4 s. Arm phases were also off the 15 fps grid.
