# Website hero: the factory loop

The animated hero of the website home page (design direction 6, see `docs/website/`): an isometric
Minecraft workshop where Create-style arms pick ore from chests, belts carry it to a smelter, and
ingots come out the other side. Two variants: `kiln` (the S3 kiln) and `beehive` (the beehive kiln).
Each is an 8 s seamless loop at 15 fps.

Everything that moves is a sprite sequence rendered from a Blockbench model with one fixed camera
(64 px per block, pitch 31.7°, the Minecraft inventory icon angle). `factory.js` composes the sprites
on a canvas; item positions come from the arms' grab and release times, so an ore that leaves a chest
in a claw rides the belt and is picked again exactly where the belt ends.

## Rebuild

```sh
npm ci
CHROME_PATH=$(command -v google-chrome-stable) tools/scenes/website-hero/build.sh
```

`CHROME_PATH` is optional where Playwright's own Chromium runs (not on NixOS). About a minute. Steps:

1. `parts.mjs` builds the arm and conveyor models into `scenes/website-hero/parts/*.bbmodel` (committed).
2. `validate.mjs` checks the physics. Any violation stops the build before anything is rendered.
3. `render-sprites.cjs` renders each part and the two machines (`concepts/pix/smelter_kiln_s3`,
   `concepts/pix/smelter_beehive_s1`) through `render/stage.html` into `out/website-hero/sprites/`.
4. `render-scene.cjs` composes `scene.html` frame by frame into `out/website-hero/frames/<variant>/`.
5. ffmpeg encodes `out/website-hero/hero/<variant>.webp` (loop) and `<variant>-still.webp` (frame 0,
   for reduced motion).

Everything under `out/` is ignored. The loops are 2.5 to 5 MB, above the repo's size policy
(docs/SPEC.md D3: small files in git, video on GitHub Releases), so only the stills are committed,
in `docs/website/direction-6/hero/`. To see the mockup with motion, write the loops next to it:
`HERO_OUT=docs/website/direction-6/hero tools/scenes/website-hero/build.sh` (the loops are gitignored there).

Other knobs: `OUT` (output root), `Q_HERO` (webp quality, default 80), `SKIP_SPRITES=1` (recompose
from existing sprites after a scene-only change). Open `scene.html?v=kiln&live` from a served repo root
(`npx serve .`) to watch a variant live.

## Add a factory variant

1. Add an entry to `SCENES` in `factory.js`: `grid`, `view`, `floor`, `walls`, the `machine` (sprite
   name, frame count, period dividing 8 s, footprint `box`, `height`, inlets and glow/smoke), the
   decorative `blocks` (inventory icons), and the `lines`. A line is a source (an arm picking from a
   container `block`, or a machine `port`), its belt cells and the item `path` through their centres,
   the item icon, and a sink (an arm loading a machine `inlet`, a `port`, or a container `block`).
2. If it needs an arm with new pick or drop points, add it to `parts.mjs` (offsets in px from the arm
   base; belt top y = 5, chest top y = 16). Conveyor kinds are generic.
3. Render the new machine sprite in `build.sh` with the same camera, and add the variant to the `for v`
   loop. Copy any new block or item icon into `icons/`.
4. Run the build. The validator names each violation; fix the scene data or the part, not the check.

## Physics rules (`validate.mjs`)

The scene is checked in world coordinates with the renderer's maths (`render/bbmodel.js`), sampling each
arm's real animation. `violations-before.txt` is what it caught on the first version of direction 6.

- **timing**: every arm cycle is 2 s and grabs/releases at the scene's `PICK`/`DROP` times; phase
  offsets sit on the 15 fps frame grid. Every period dividing the 8 s loop is a convention of
  `factory.js`, not a check: keep it when adding a machine.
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
- **continuity**: every line has a source and a sink; items appear at a container or a machine port
  and leave the belt into one; each hand-off happens where the previous carrier left the item.
