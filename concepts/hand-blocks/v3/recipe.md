# Material recipe, round 3

One page. Used by `material.mjs` (what every face gets) and `blocks.mjs` (what each part adds). No texture was copied: the
reference blocks were only measured and looked at.

## What the references do (16 px faces, measured)

| | Texels that differ from their right neighbour | Jumps above 24 luma | 5 % to 95 % luma |
|---|---|---|---|
| Create casings | 0.61 to 0.84 | 0.27 to 0.37 | 32-65 to 140-232 |
| Oritech plating | 0.40 | 0.27 to 0.35 | 87-103 to 198-212 |
| Immersive Engineering sheet, steel | 0.88 to 0.94 | 0.05 | 62 to 92-101 |
| Our wall, round 2 | **0.09** | 0.09 | 33 to 142 |

- Our faces were smooth because nothing happened between two bold marks. The references change tone on most texels, but
  most of these changes are tiny. The big jumps sit on frames, corners and bolts.
- Light comes from the upper left. A lit edge is not one flat line, but it breaks once or twice, not on every texel.
- Shade changes hue, not only brightness: Create brass goes from pale yellow to red-brown, Oritech orange to magenta.
- A bolt is two texels: a light one and the shadow under it.

## Rules
1. **Half steps.** Ramps keep their 7 tones. Marks inside a face and along an edge move by half a tone, edges by 1, holes by 3.
   First try: edges flared by a full tone every 2 to 4 texels. Two blind judges and an evaluator called it noise, and the
   round 2 casing beat it. One run of half a tone per edge and one bright corner fixed it.
2. **Every texel is a thing**: rolled stroke, dented edge, seam, bolt, chip, drip, soot, ash. No speckle, no dithering.
   Strokes are at least 3 texels long and follow the part.
   A mark that sits alone in the middle of a face is taken out: detail comes from relief first (gussets, sheds, hinges).
3. **Contact shadow** is baked from the real neighbours: one tone where a part above hides the light, half a tone in corners.
4. **Wear goes where something rubs**: slide foot, roller cheeks, lips, tooth tips, wheel rim, hearth.
5. **On a wall, what repeats stays at half a tone.** Full steps are for the outline. One flush rivet every 8 texels, twice as many on the end blocks only.
6. Brass is for the controller only: it is the block to click.

## Materials
| Material | Body | Light | Shade | Marks |
|---|---|---|---|---|
| Blue enamel (in) | `bl:3` | one stepped reflection, +0.5 | towards navy violet | chips to bright steel with a dark step under them, bolts, dirty foot |
| Orange enamel (out) | `or:3` to `4` | pale yellow edge | towards wine red | same, bare steel only on the last row of the slide |
| Bare steel | `st:3` to `4` | warm white, +2 on rubbed spots | cold blue grey | rolled strokes 3 to 6 texels, half a tone; grease at tooth roots |
| Dark frame | `gm:3` | sand-coloured worn edge | near black violet | no strokes on large faces (they read as wood), pressed tray, bolts |
| Brass | `br:3` to `4` | near white yellow where a hand goes | brown | screws at the ends of each bar |
| Copper | `cu:3.5` | pink cream | wine brown | one spot of verdigris at the foot |
