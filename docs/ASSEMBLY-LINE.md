# Assembly line scene

One scene for every place that shows our factory. Iron ingots come up on the left, the Smelter makes blister steel, the
Assembler makes steel gears, two gears fill a crate, and the crate is closed, screwed and taken down on the right.
It replaces `scenes/factory-line.json` once the places below have switched.

Both steps are recipes of the mod: `smelter/blister_steel` (2 iron ingots and 1 charcoal give 2 ingots) and
`assembler/steel_gear`. Both are simplified: the charcoal waits in its bin and is never carried, and for a gear the game asks
for 3 ingots and a cogwheel where the scene shows the one ingot that the Assembler's own `working` clip carries.

| File | Role |
|---|---|
| `tools/scenes/assembly-line/layout.js` | where everything stands |
| `tools/scenes/assembly-line/parts.mjs` | builds the arms, feeders, crate and deck into `scenes/assembly-line/*.bbmodel` |
| `tools/scenes/assembly-line/room.mjs` | builds the room round the line into `room_<name>_<night or day>.bbmodel` |
| `tools/scenes/assembly-line/rooms.js` | where its walls stand, its lamps and its light |
| `tools/scenes/assembly-line/arm.js` | arm linkage: two links, two hydraulic cylinders, a wrist that keeps the tool where it is asked |
| `tools/scenes/assembly-line/scene.js` | who does what and when, a pure function of time |
| `tools/scenes/assembly-line/jumps.mjs` | no item teleports, loop join included |
| `tools/scenes/assembly-line/check.mjs` | proves reach, cylinder travel, no part through another, no cooled steel hot again and the check above; runs in `npm test` |
| `tools/scenes/assembly-line/render.mjs` | frames, one camera per place in `stage.js`; transparent round the line, or the room with `--room atelier` |
| `tools/scenes/assembly-line/build.sh` | every file each place needs, into `out/assembly-line/` (not in git) |
| `tools/scenes/assembly-line/tiles.py` | layers for the first game window, which can only paint pictures |

The Smelter and the Assembler are read from `concepts/pix/`, with their own clips, smoke and steam (`FILES` in `scene.js`).
There is no copy to refresh: change a machine, run the check, build again.

```bash
node tools/scenes/assembly-line/parts.mjs
node tools/scenes/assembly-line/check.mjs
CHROME_PATH=... tools/scenes/assembly-line/build.sh            # all places, or: build.sh hero login
node tools/scenes/assembly-line/render.mjs out/line --view hero --size 960x400 --theme day --fps 20 --gpu
```

The website, the launcher, its loading window and the login page show the line in the room `atelier`: the game menu's workshop with brick, windows
and a hearth. The banner and the game still take the line alone. Only the fire of its hearth moves. It melts into the
page colour (`--page`) under the titles (`quiet` in `stage.js`), and its day version is pale because the light theme writes dark
text over it. `halle` and `fonderie` are two other rooms that were compared: `room.mjs` builds them, git does not keep them.

The loop lasts 10 s and the machines turn twice in it. A video starts at 7.2 s, so its poster is its first frame. The written size is twice `--size`.
Every wide view uses the isometric angle of the other scenes (`ISO` in `stage.js`), so the scenes of one carousel match.
Views: `wide`, `early`, `splash`, `title`, `launcher`, `hero`, `tall`, `login`, `banner`, `card_smelter`, `card_assembler`, `card_crates`. No glow, no bloom, no belt.
