# Assembly line scene

One scene for every place that shows our factory: ore goes in on the left, a rocket takes off on the right.
It replaces `scenes/factory-line.json` once the places below have switched.

| File | Role |
|---|---|
| `tools/scenes/assembly-line/parts.mjs` | builds the arms, the rocket and the small machines into `scenes/assembly-line/*.bbmodel` |
| `scenes/assembly-line/machines/` | copies of the Smelter, the Great wheel press and the Settling vat; refresh them when a machine changes |
| `tools/scenes/assembly-line/arm.js` | arm linkage: two links, two hydraulic cylinders, a wrist that keeps the tool where it is asked |
| `tools/scenes/assembly-line/scene.js` | who does what and when, a pure function of time |
| `tools/scenes/assembly-line/check.mjs` | proves reach, cylinder travel, no part through another and a closed loop; runs in `npm test` |
| `tools/scenes/assembly-line/render.mjs` | frames with a transparent background, one camera per place in `stage.js` |
| `tools/scenes/assembly-line/tiles.py` | layers for the first game window, which can only paint pictures |

Two clocks: the loop (8 s, one rocket per loop) and `--one`, which follows a single rocket from 0 to 100 %.

```bash
node tools/scenes/assembly-line/parts.mjs
node tools/scenes/assembly-line/check.mjs --fps 40
node tools/scenes/assembly-line/render.mjs out/line --view hero --size 960x400 --theme day --fps 20 --gpu
```

The written size is twice `--size`. Views: `wide`, `early`, `splash`, `title`, `hero`, `tall`, `login`, `banner`.
No glow, no bloom, no belt.
