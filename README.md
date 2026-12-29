# Arffornia assets

The 3D models of Arffornia (Blockbench `.bbmodel`) and the pipeline that turns each one into every
asset that shows it: icons, turntables, sprite sheets, animated SVG for the GitHub profile, glTF for
the launcher, title-screen loops and the early loading window. Change a model, push, and everything
made from it is re-exported.

```sh
npm ci
npm run render            # everything in pipeline.json  -> out/
npm run render:changed    # only what a model/scene change made stale
npm run check             # CI gate: fails if out/ is stale
node ui/render.mjs        # title/loading UI direction mock-ups -> out/ui/
sh early/run.sh           # early-window probes (static vs 20 fps animation) -> out/early/
npm test                  # model lint unit tests
npm run lint              # model lint (CI gate): plausibility, block grid, ports, sweeps, texels, budget -> out/lint/
npm run concepts          # rebuild the DA research concepts (concepts/) from tools/da/
npm run concepts:render   # their hero renders and silhouettes -> out/da/
npm run concepts:prompts  # concept image prompts (brief x machines x tiers) -> out/concepts/r1/prompts.md
npm run concepts:generate # render them through image-generation-lab (LAB_URL, LAB_TOKEN), see tools/concepts/README.md
npm run concepts:test     # prompt pack, lineage and lab-client tests
python3 tools/sounds/build.py  # sounds of the rocket and four machines, by synthesis -> sounds/, see docs/SOUNDS.md
npm run atelier           # 3D viewer of the machine models -> out/atelier/, see tools/atelier/README.md
npm run atelier:check     # opens that viewer and plays every model (CI gate)
node early/line.mjs       # round 3 early window: the assembly line as a 20 fps sheet -> out/early/
tools/scenes/assembly-line/build.sh # the assembly line for every place that shows it -> out/assembly-line/ (docs/ASSEMBLY-LINE.md)
tools/scenes/website-hero/build.sh  # website hero factory loops, physics-gated -> out/website-hero/
node early/window-line.mjs # early-window layers (backdrop, logo + wordmark overlay) at 1x, 2x, 4x -> out/early/
node early/scene.mjs      # spec 007 procedural factory for Arffornia_Mods: still + sprites + mattes + motion -> out/scene/<early|title>/
python3 early/scene_preview.py out/scene/early /tmp/prev 0 7 30   # what the mod draws, frame by frame
```

Open a model live: serve the repo root (`npx serve .`) and visit
`render/stage.html?model=space-elevator` or `render/stage.html?scene=factory-line&cam=title`.

- [Spec and decisions](docs/SPEC.md)
- [Moodboard: the DA library](moodboard/README.md)
- [Model rules (what the lint enforces and why)](docs/MODEL-RULES.md)
- [Art direction research: 5 machines × 3 directions + the synthesis](docs/DA.md) (round 1, rejected: see the pipeline)
- [Concept-to-model pipeline: concept images first, then Blockbench](docs/PIPELINE.md) and its tools in `tools/concepts/`
- [Website hero pipeline](tools/scenes/website-hero/README.md) and the approved site design, direction 6 (`docs/website/`)
- Concepts: `concepts/<direction>/<machine>/` (lint-gated). The game's models are here too: `concepts/pix/`
  (`smelter_beehive_s3`, `assembler`, `space_elevator`) and `concepts/hand-blocks/`.
- Models: `models/` (the six tier 0–3 machine mocks from the loading-screen previews: Miner,
  Smelter, Constructor, Foundry, Assembler, Space Elevator)

Rules: free tools only (Blockbench, three.js, Playwright, ffmpeg; GitHub-hosted CI on a public
repo). Fonts are OFL and vendored in `ui/fonts/`. The logo is `brand/crafting-table.png`.

## License

Code: [MIT](LICENSE), (c) Brian Perret and Arffornia contributors.
Original art: [CC BY 4.0](LICENSE-ASSETS); credit "Brian Perret and Arffornia contributors".
Minecraft material stays with Mojang and Microsoft. NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.
