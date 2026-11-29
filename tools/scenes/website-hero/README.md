# Website hero: the factory loop

The animated hero of the website home page (design direction 6, see `docs/website/`): an isometric
Minecraft workshop where Create-style arms pick ore from chests, belts carry it to a smelter, and
ingots come out the other side. Two variants: `kiln` (the S3 kiln) and `beehive` (the beehive kiln).
Each is an 8 s seamless loop at 15 fps.

Everything that moves is a sprite sequence rendered from a Blockbench model with one fixed orthographic camera
(pitch 31.7°, the Minecraft inventory icon angle). `factory.js` composes the sprites on a canvas; item positions
come from the arms' grab and release times, so an ore that leaves a chest in a claw rides the belt and is picked
again exactly where the belt ends. Chimney smoke is drawn on top: square Minecraft-style puffs that leave the
chimney opening near black, then rise, grow, turn grey, drift and fade.

Each variant is framed twice, for the two places the website shows it:

- `wide` (2.4:1, 3840x1600 master) behind the desktop copy, `object-fit: cover` at `object-position: 70% 50%`;
- `tall` (13:10, 1248x960 master) above the copy on phones.

## Rebuild

```sh
npm ci
CHROME_PATH=$(command -v google-chrome-stable) tools/scenes/website-hero/build.sh
```

`CHROME_PATH` is optional where Playwright's own Chromium runs (not on NixOS). About ten minutes. Steps:

1. `parts.mjs` builds the arm and conveyor models into `scenes/website-hero/parts/*.bbmodel` (committed).
2. `validate.mjs` checks the physics, the targets, the smoke and the framing. Any violation stops the build
   before anything is rendered.
3. `render-sprites.cjs` renders each part and the two machines (`concepts/pix/smelter_kiln_s3`,
   `concepts/pix/smelter_beehive_s1`) through `render/stage.html` into `out/website-hero/sprites/`, at 128 px per
   block (`SPRITE_U`) so the 3840 px master never enlarges a sprite.
4. `render-scene.cjs` composes `scene.html` frame by frame into `out/website-hero/frames/<variant>-<layout>/`.
5. ffmpeg encodes `out/website-hero/hero/<variant>/<layout>-<width>.{webm,mp4,webp}`: AV1 in WebM, H.264 in MP4
   for browsers without an AV1 decoder, and the first frame as the still (poster and reduced motion). Widths:
   wide 3840, 2560 and 1920; tall 1248 and 832.

Copy `out/website-hero/hero/*` to Arffornia_Website `public/images/hero/` to publish. Everything under `out/` is
ignored: the repo's size policy (docs/SPEC.md D3) keeps video out of git here.

Other knobs: `OUT` (output root), `CRF_AV1` (default 34), `CRF_H264` (default 22), `VARIANTS` (default
`kiln beehive`), `SKIP_SPRITES=1` (recompose from existing sprites after a scene-only change). Open
`scene.html?v=kiln&comp=wide&su=128&live` from a served repo root (`npx serve .`) to watch a variant live.
`npm run hero:check` runs the validator alone; `npm test` includes its tests.

## Add a factory variant

1. Add an entry to `SCENES` in `factory.js`: `grid`, `frames` (scale and anchor per layout), `floor`, `walls`,
   the `machine` (sprite name, model file and camera yaw, frame count, period dividing 8 s, footprint `box`,
   `height`, glow, and `smoke` emitters naming their chimney element), the `blocks` (inventory icons; arms take
   from and put into chests and barrels only), and the `lines`. A line is a source (an arm picking from a
   container `block`, or a machine `port`), its belt cells and the item `path` through their centres,
   the item icon, and a sink (an arm loading a machine `inlet`, a `port`, or a container `block`).
2. If it needs an arm with new pick or drop points, add it to `parts.mjs` (offsets in px from the arm
   base; belt top y = 5, chest top y = 16). Conveyor kinds are generic.
3. Render the new machine sprite in `build.sh` with the same camera, and add the variant to the `for v`
   loop. Copy any new block or item icon into `icons/`.
4. Run the build. The validator names each violation; fix the scene data or the part, not the check. It also
   prints the room left inside each website crop: use it to set `frames`.

## Physics rules (`validate.mjs`)

The scene is checked in world coordinates with the renderer's maths (`render/bbmodel.js`), sampling each
arm's real animation. `violations-before.txt` is what it caught on the first version of direction 6;
`violations-v1.txt` is what the target, smoke and framing rules catch on the loops the site served until v2
(an arm dropping ingots into a chest the 1920 px crop hides, coal picked from coal blocks, smoke off the chimney).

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
