# Light blocks, third round: mirror foot, boiler, detector

Concept models for the owner to pick from (requests 212 to 214, specs 022 and 037 in docs). Nothing here is exported to the game.

| File | What |
|---|---|
| `mirrors.mjs`, `boilers.mjs`, `detectors.mjs` | The models, made with `tools/pix/kit.mjs`. `detector_<letter><stage>`, stages 8 to 11 |
| `base.mjs` | Paints, helpers, players, trees |
| `scenes.mjs`, `stage.js`, `engine.js`, `render.mjs` | The pictures. `TMP_LUM=<dir> ./run.sh [name...]`, `N=16` for a draft. Chrome runs under 4 GB |
| `overlay.sh` | Overlap of the silhouettes, after `./run.sh shape` |
| `texts.mjs`, `page.mjs`, `view.mjs` | The page in French, and its check wide and on a phone. It takes last round's pictures from the workspace's `ops` folder |
| `tournament/` | Criteria and ranking of the blind comparison. It ran before the correction round, with a judge that is not calibrated on the owner |

`three`, `esbuild` and `playwright` come from the folder in `LIB` (default `../../../wt-assets-atelier`).

The mirror's pointer turns by notches of 15 degrees, as the ray does. The plates place themselves halfway between the sun
and the pointer, so they turn by half of it.
