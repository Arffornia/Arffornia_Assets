# Detector, third version

Concept B of the owner's choice, in depth (spec 039 in docs, requests 212, 214 and 225). Nothing here is exported to the game.

| File | What |
|---|---|
| `study.mjs` | Three grey volumes. The middle one, `study_b`, was kept: every layer is a frame with something in it |
| `../../tools/pix/machines/accel_detector.mjs` | The model. `node tools/pix/build.mjs accel_detector --no-render` builds and lints it |
| `world.mjs`, `hall.mjs`, `stage.js`, `engine.js` | The small world of the pictures |
| `jobs.mjs` | The list of pictures: concept B, version three and today from the same viewpoints, the five states, 16 blocks, night |
| `render.mjs`, `run.sh`, `loop.mjs` | Pictures from a list of jobs, headless and under 4 GB. `loop.mjs` writes the jobs of one clip |
| `page.mjs` | The review page in French |

What the machine says is on the desk and on the four heads at the top, one bone per state: `say_run`, `say_weak`, `say_strong`, `say_gold`; idle is painted on the screens. `say_gold` means the right setting.
Clips: `idle`, `working`, `too_weak`, `too_strong`, `packaged`, `deploy`. The west half shows the texels of the east half
turned over (`twin` in `tools/da/kit.mjs`).
