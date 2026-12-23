# Atelier 3D

A viewer for our machine models: gallery, one sheet per machine, animations, side-by-side comparison. The interface is
in French because the owner uses it.

```sh
npm run atelier         # builds out/atelier/
npm run atelier:check   # opens the build in a sandboxed iframe, plays everything, screenshots in out/atelier/shots/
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
3. `npm run atelier`. On the self-hosted site, editing `site/catalogue.json` and `site/models/` is enough.

A version listed before its file exists is left out of the build with a warning. Pictures are drawn from the models in
the browser. An effect (`arffornia.fx`) with an `anims` or `clips` list plays only during those animations.

Links: `#v1-bell` (latest version), `#v1-bell@v1`, `#comparer/v1-bell@v1/p3-flywheel`.

## Other formats
`src/loaders.js` is the only file that knows a format. Its header describes the object a loader returns. GLB and STL are
not supported yet: add an entry to `LOADERS`.
