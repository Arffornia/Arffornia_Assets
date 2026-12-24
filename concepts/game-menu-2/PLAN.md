# Title menu, second version: in-game plan

Prototype: `page.mjs` writes one self-contained page. Reference pictures: `shots.mjs`. Nothing is in the mod yet.
Base read: Arffornia_Mods `8ae89a34`, `client/screen/title/`.

## Decision
Places and stages are pictures baked here, drawn as textured quads. This is what `TitleFactory` already does.
Live 3D was counted and left out: 8 600 to 92 700 faces per place, for a view that never turns.

## Cost, measured on the prototype
| | Value | How |
|---|---|---|
| Shapes per frame | 149 (windmill) to 247 (gear line), plus about 590 letters | `bench.mjs` |
| Pixels covered | 5.5 to 6.6 screens, bounding boxes, so an upper bound | `bench.mjs` |
| GPU time for that many blended textured pixels | 0.045 ms at 1080p, 0.079 ms at 1440p, RTX 5080 | WebGL timer query, median of 8 |
| GTX 1060 class | **Estimate**: under 0.5 ms at 1080p. Taken as 5 to 10 times slower from its memory bandwidth (192 against 960 GB/s). Not measured on the card | calculation |
| Texture memory, mipmaps included | gear line 40 MB, kiln 45, windmill 14, workshop 46; stages 70 as baked | `bench.mjs` |
| Texture memory today | 75 MB (`textures/gui/title/factory/`) | file sizes |
| Jar | about 10 MB: JPEG backs and strips, PNG where alpha is needed | trial conversion |
| Faces if a stage were live | 297 to 2 228 | `bake.js` |

The GPU is not the limit. The limits are the memory and the CPU cost of one `drawWithShader` per shape.

### Budget the builder must hold
- 90 MB of textures at rest, 135 MB during the 0.9 s cross-fade. Drop the old place as soon as the fade ends.
- Stage strips at 12 frames and 320 x 350 px a frame: 14 MB for both instead of 56.
- Frame time of the title screen no worse than today's plus 0.5 ms of CPU. Measure both with `make scene-gpu` or `ScreenMotionRun` on the same machine.
- No decode on the render thread: STB decoding of the next place on a worker, upload on the render thread.

## Files to add in Arffornia_Mods
`src/main/java/fr/thegostsniperfr/arffornia/client/screen/title/`
| File | Role |
|---|---|
| `TitleLayout.java` | Pure. Window size to: scale, seven tiles, splash anchor, scene switch, footer. Port of `size()`, `tiles()`, `bar()` in `menu.js` |
| `TitlePlace.java` | Pure. Record and parser of `place.json`: size, focus x, regions, smoke points, front layer |
| `TitlePlaces.java` | Current place, cross-fade, 20 s slideshow, preload and release |
| `TitleTextures.java` | The STB loader taken out of `TitleFactory`, with a decode step that can run on a worker |
| `TitleTiles.java` | Plate, stage, lip, side faces, labels, key focus |

`src/main/resources/assets/arffornia/textures/gui/title/`
- `places/{line,beehive,mill,cave}/back.jpg` 2592 x 1080, `front.png` when there is one, `anim<n>.jpg`, `place.json`
- `stages/{play,solo,news,mile,mods,options,quit}.png`, `stages/{play,mods}_anim.png`, `stages/stages.json`
- `plates/{dark,hot,play,off}.png` and `plates/{dark,hot,play,off}_lip.png`, baked at 2x from `plate()`
- `shade.png`, the soft dark patch behind the title

`src/test/java/.../client/screen/title/`: `TitleLayoutTest`, `TitlePlaceTest`, `TitlePlacesTest`.

## Files to change
- `ArfTitleScreen.java`: keep the input, status and text code. Replace `drawBackground`, `drawPlate`, `drawSelector`, `drawLabel`, `drawBrand`. Remove the logo and the ghost tiles.
- `SplashLayout.java`: `ANGLE_DEGREES` becomes 21 clockwise. Today `drawSplash` passes `-ANGLE_DEGREES`, which turns the line the other way. The box is no longer "right of the wordmark":
  `centreX = wordRight - width("A") / 2`, `centreY = wordBottom + 5 + textWidth / 2 * sin(21) + textHeight / 2 * cos(21)`.
  Width 290, 31 px letters. The prototype wraps a 90 character line on five or six lines without touching anything; the mod may keep its own rule of three lines, then shrink. The pulse grows from the centre. Update `SplashLayoutTest` (free area, 90 characters).
- `TitleNavigation`: three more nodes, `prev`, `next`, `auto`. Left from Quit or News goes to the scene switch, right from it returns to Quit.
- `ClientConfig.java`: section `title`, `place` (enum LINE, BEEHIVE, MILL, CAVE) and `slideshow` (boolean, true). Save on click. The arrows of the switch keep the slideshow on and restart its clock.
- `en_us.json`, `fr_fr.json`: `gui.arffornia.title.place.{line,beehive,mill,cave}`, with the launcher's names, and `gui.arffornia.title.place.{prev,next,slideshow}` for narration; the two help lines of each tile, see `TEXT` in `menu.js`.
- `TitleFactory.java`, `FactoryScene.java`, `FactorySceneTest.java`, `textures/gui/title/factory/`: remove once nothing reads them. The early window has its own copy and stays.
- `src/test/screens/baselines/title.*`, `.claude/rules/gui.md`.

## Files to change here first
- `bake.mjs`: an `--game` output with JPEG and PNG, 12-frame strips, the plates and the shade, and the two JSON files.

## Steps, each ends with a commit
1. Game output of the bake. The physics check already runs in `npm test`.
2. `TitleTextures`, `TitlePlace`, `TitlePlaces`, with tests. Show one place under today's tiles.
3. `TitleLayout` and `SplashLayout`, with tests at 1920x1080, 1680x1050, 2560x1080, 3440x1440, 854x480: the splash touches neither the title nor a tile, no tile leaves the window.
4. `TitleTiles`, focus, scene switch, config.
5. Text in both languages, narration, `make screens`, new baselines read before approval.
6. Frame time and memory against today's title screen, on the same machine, then on a small PC.

## Settled by the prototype
- Scale is `min(w / 1920, h / 1080)`. The title holds to the left edge, the menu to the right edge; a wide window shows more of the place, never black bars.
- Mouse focus is an orange rim, keyboard focus a turquoise outline. Play dims when another tile is chosen. Solo is lit when the server is off.
- The Solo tile lights up on hover but does not rise or grow: its chimney already reaches the top of the window.
- Under 600 px of height: tile subtitles and key hints are hidden, texts keep 10 to 12 px.
- Smoke, dust and belts stay simple polygons.

## Open
- The early window still shows the night factory, so the first title frame changes place. Suggested: fade the first place in over 0.4 s. To judge in the game.
- Friends' heads, last world name and next milestone are sample data in the prototype. Milestones and news already reach `TitleStatus`. The other two need a source, or their line is left out.
- Reduced motion: no existing title option was found. Suggested: `slideshow = false` also stops the sway.
