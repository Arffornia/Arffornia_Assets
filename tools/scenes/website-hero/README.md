# Website hero: the factory loop

The animated hero of the website home page (design direction 6, see `docs/website/`): an isometric
Minecraft workshop where Create-style arms pick ore from chests, belts carry it to a smelter, and
ingots come out the other side. Two variants: `kiln` (the S3 kiln) and `beehive` (the beehive kiln).
Each is an 8 s seamless loop at 15 fps.

Everything in the room is a Blockbench model, drawn by `scene3d.js` in one three.js scene through one orthographic
camera (pitch 31.7°) with Minecraft's face shading (top 100 %, north/south 80 %, east/west 60 %): the machine, the
Create-style arms and conveyors, and every placed block and item. Blocks and items are built from the real
Minecraft and Create block models and textures (`blocks.mjs`), so a chest, a lantern or a fluid tank is the 3D
block the game shows, never a flat inventory icon; one depth buffer puts a claw over a chest or a barrel in front of
an arm's base in the right order. `factory.js` holds the scene data and timing and composes the 3D layers with what
is not a model: contact shadows under everything that stands on the floor (Minecraft's smooth lighting), light
pools and glows, and chimney smoke, square Minecraft-style puffs that leave the chimney opening near black, then
rise, grow, turn grey, drift and fade. Item positions come from the arms' grab and release times, so an ore that
leaves a chest in a claw rides the belt and is picked again exactly where the belt ends; the claw holds the same
item model as the belt, square to the world, so nothing changes at a hand-off.

Each scene is lit two ways: `night` for the site's dark theme (dark brick room, lamp light) and `day` for the light
theme (a daylit room of warm stone and wood with windows, shadows cast by the sun, no lamp glow, and the page's light colour,
`--ui-bg` of the site's `theme.css`, around it).
Only the room blocks and the lighting differ (`day` in `SCENES`, `THEMES` in `factory.js`); the machines, arms,
items and camera are the same. Open `scene.html?...&theme=day` to see the day room.

Each variant is framed twice, for the two places the website shows it:

- `wide` (2.4:1, 3840x1600 master) behind the desktop copy, `object-fit: cover` at `object-position: 70% 50%`;
- `tall` (13:10, 1248x960 master) above the copy on phones.

## Rebuild

```sh
npm ci
CHROME_PATH=$(command -v google-chrome-stable) tools/scenes/website-hero/build.sh
```

`CHROME_PATH` is optional where Playwright's own Chromium runs (not on NixOS). About ten minutes. Steps:

1. With `MC_JAR` (the Minecraft 1.21.1 client jar) and `CREATE_JAR` (Create 6.0.x) set, `blocks.mjs` rebuilds the
   block and item models into `scenes/website-hero/blocks/*.bbmodel` (committed, so the build does not need the
   jars otherwise). It reads the game's block model JSON, follows parents and texture variables, and keeps the
   first frame of animated textures; the chest is built from its entity texture; items are the 16x16 sprite
   extruded one texel thick, as Minecraft draws them.
2. `parts.mjs` builds the arm and conveyor models into `scenes/website-hero/parts/*.bbmodel` (committed); each arm
   holds its line's item model.
3. `validate.mjs` checks the models, the supports, the physics, the targets, the smoke and the framing. Any
   violation stops the build before anything is rendered.
4. `render-scene.cjs` renders `scene.html` (`factory.js` + `scene3d.js`) frame by frame at the master size into
   `out/website-hero/frames/<variant>-<layout>/`.
5. ffmpeg encodes `out/website-hero/hero/<variant>/<layout>-<width>.{webm,mp4,webp}` (night) and the same names in
   `hero/<variant>/day/` (day): AV1 in WebM, H.264 in MP4
   for browsers without an AV1 decoder, and the first frame as the still (poster and reduced motion). Widths:
   wide 3840, 2560 and 1920; tall 1248 and 832.

Copy `out/website-hero/hero/beehive` to Arffornia_Website `public/images/hero/beehive` to publish (the
site no longer shows `kiln`; `line` comes from `tools/scenes/assembly-line/build.sh hero`), and bump `hero_version` in its
`config/site.php` so browsers drop the old files. Everything under `out/` is
ignored: the repo's size policy (docs/SPEC.md D3) keeps video out of git here.

Other knobs: `OUT` (output root), `CRF_AV1` (default 34), `CRF_H264` (default 22), `VARIANTS` (default
`kiln beehive`), `THEMES` (default `night day`). Open `tools/scenes/website-hero/scene.html?v=kiln&comp=wide&live` from a served repo root
(`npx serve .`) to watch a variant live.
`npm run hero:check` runs the validator alone; `npm test` includes its tests.

## Add a factory variant

1. Add an entry to `SCENES` in `factory.js`: `grid`, `frames` (scale and anchor per layout), `floor`, `walls`,
   the `machine` (name, model file, yaw, footprint `box`, `height`, glow, and `smoke` emitters naming their
   chimney element; its `working` animation must divide 8 s), the `blocks` (`blocks.mjs` names, `at: [x, y, z]`;
   arms take from and put into chests and barrels only), and the `lines`. A line is a source (an arm picking
   from a container `block`, or a machine `port`), its belt cells and the item `path` through their centres,
   the Minecraft `item`, and a sink (an arm loading a machine `inlet`, a `port`, or a container `block`).
2. If it needs an arm with new pick or drop points or another item, add it to `parts.mjs` (offsets in px from
   the arm base: the item's resting surface + 1.2, so `BELT`, `CHEST` and `BARREL`). Conveyor kinds are generic.
3. Add any new block or item to `blocks.mjs` and rebuild the models with the jars, and add the variant to the
   `for v` loop of `build.sh`.
4. Run the build. The validator names each violation; fix the scene data or the part, not the check. It also
   prints the room left inside each website crop: use it to set `frames`.

## Rules (`validate.mjs`)

The scene is checked in world coordinates with the renderer's maths (`render/bbmodel.js`), sampling each
arm's real animation. `violations-before.txt` is what it caught on the first version of direction 6;
`violations-v1.txt` is what the target, smoke and framing rules catch on the loops the site served until v2
(an arm dropping ingots into a chest the 1920 px crop hides, coal picked from coal blocks, smoke off the chimney).

- **model**: every placed block (floor, walls, pillars, lamps and props) and every belt item is a 3D model in
  `scenes/website-hero/blocks/`; a flat item sprite placed as a block, or any inventory `icon` in the scene,
  fails. Each arm carries its own line's item.
- **day room**: the day floor and walls pass the same `model` and `support` rules.
- **support**: everything stands on something. A block on the ground has a floor block under it (the wall line
  counts as ground), a stacked block has a full block under it, and an arm's base starts at its model's floor,
  covers at least 14x14 px of its tile and stands on a floor block. No two objects share a cell.
- **timing**: every arm cycle is 2 s and grabs/releases at the scene's `PICK`/`DROP` times; phase
  offsets sit on the 15 fps frame grid. Every period dividing the 8 s loop is a convention of
  `factory.js`, not a check: keep it when adding a machine.
- **timing** (machine): the machine's `working` animation divides the 8 s loop.
- **reach**: each target is within the boom's inverse kinematics range, and the claw is within about
  1 px of it at the grab and the release.
- **yaw**: the turret faces the target at the grab and the release.
- **attach**: the claw is still across the grab and release instants (no snatching or flinging), and
  carries exactly one item per cycle.
- **path**: the turret takes the shortest turn, no back-and-forth sweep, and ends the cycle where it
  started. The long way round must name the obstacle it avoids.
- **speed**: turret slew stays under 360°/s.
- **collision**: the claw never passes through a block, a belt, an arm base or the machine.
- **belt**: cells are adjacent, axis-aligned, of the right kind for their place (input end, straight,
  turntable, output end), move the way the items move at the items' speed, and items do not overlap.
  Turntables spin the way items turn, by a multiple of their symmetry per loop so they never jump.
- **target**: at each grab and release, what is physically under the claw (from the arm's own animation, not
  from the line's declared ends) must be a container's top face, the end cell of the arm's own belt, or the
  machine inlet. A coal block, a bare floor or another line's belt is a pick from or a drop onto nothing.
  Both targets lie within the boom's reach, and no arm bone may be moved by position keys.
- **smoke**: each emitter sits on the top face of the chimney element it names in the machine model (within half
  a pixel), starts no wider than the opening, and that top is not capped by another element.
- **framing**: every machine, arm (all its elements, every frame), source and target block, belt and the smoke
  plume (while visible) stays inside the part of each website crop that the copy, its shade, the bottom fade and
  the scene switcher leave clear (`CROPS`: desktop 1280 to 2560 wide and phones, plus 1024 and 3440 wide inside
  the frame only). Keep `CROPS` in step with Arffornia_Website `public/css/pages/home.css`.
- **continuity**: every line has a source and a sink; items appear at a container or a machine port
  and leave the belt into one; each hand-off happens where the previous carrier left the item.
