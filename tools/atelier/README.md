# Atelier 3D

A viewer for our machine models: gallery, one sheet per machine, animations, side-by-side comparison. The interface is
in French because the owner uses it.

```sh
npm run atelier         # builds out/atelier/
npm run atelier:check   # opens the build in a sandboxed iframe, plays everything, screenshots in out/atelier/shots/
npm run atelier:check -- phone v1-bell   # one part (desktop, phone or faults), one machine; CI runs the parts in parallel
```

On NixOS, `CHROME_PATH=$(which google-chrome-stable) npm run atelier:check`.

| Output | Use |
|---|---|
| `out/atelier/index.html` | one self-contained page, no request at all |
| `out/atelier/site/` | static site for any web server; it reads `catalogue.json` and `models/` when it opens |

## Add a model
1. Put the Blockbench JSON in `models/`.
2. Add one entry in `catalogue.json`, or one version in an existing entry. `moments` is optional: the second of the
   `working` animation where each step happens, which links the steps to the timeline.
   A version may carry its own `status` and `decision`, for a proposal next to the version in the game.
3. An animation needs a French name in `clips`, in `catalogue.json`. `working`, `idle`, `start`, `stop`, `blocked`, and
   the `packaged` and `deploy` of multiblocks from tier 2, are there. The tests fail on a name that is not.
4. `npm run atelier`. On the self-hosted site, editing `site/catalogue.json` and `site/models/` is enough.

A version listed before its file exists is left out of the build with a warning. Pictures are drawn from the models in
the browser. An effect (`arffornia.fx`) with an `anims` or `clips` list plays only during those animations.
`when` is a list of `[start, end]` periods in seconds; an effect without a valid `at` or `when` stops the model from loading.

Links: `#v1-bell` (latest version), `#v1-bell@v1`, `#comparer/v1-bell@v1/p3-flywheel`.

## Other formats
GLB and STL are not supported yet. Everything today assumes one JSON file per model, so a new format needs:
- `src/loaders.js`: an entry in `LOADERS` that returns the object described in the header, and a `readContent` that does
  not parse a binary file as JSON;
- `build.mjs`: another way to embed a binary file in the single page, for example base64;
- `catalogue.test.mjs` and `check.mjs`: they read `animations` and `arffornia` from the JSON file.
