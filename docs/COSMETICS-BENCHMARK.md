# Cosmetics and pets benchmark

What "good" looks like for a Minecraft cosmetic or pet, measured on real mods, and the bar our items must clear.
The bar is enforced by the wardrobe lint (`detail` check, thresholds in `tools/wardrobe/rules.json` `quality`) and
the perf budget by its `budget` check.

Reproduce:

```
node tools/wardrobe/bench/measure.mjs      # fetch references into ~/.cache/arffornia/wardrobe-bench, write out/wardrobe/bench/metrics.json
node tools/wardrobe/bench/render.mjs       # out/wardrobe/bench/<id>.png strips and sheet_{head,back,pet}.png
```

References come from the pack's mod jars (`Arffornia_Provisioning/config/launcher/modList.lock.json`) and from
open-source mods on GitHub (`tools/wardrobe/bench/refs.json`). Downloads are read as data only (`unzip -p`, PNG
decode), never executed. They are all rights reserved: we measure and look, we never copy a texel or a cube.

## 1. Measured references

Metrics come from `tools/wardrobe/texstats.mjs`, computed on the texels the faces actually use:

- **cubes, bones**: element and group counts. Backpacked bags include their strap, frame and wheel parts.
- **tpb**: texels per block. SimpleHats are measured worn, at scale 0.625.
- **colours**: distinct RGB values.
- **ramps**: hue groups holding 5% or more of the texels.
- **steps**: median count of distinct lightness levels per ramp. These are the shading steps.
- **hue°**: median hue shift along a ramp, from dark to light.
- **var**: share of neighbouring texel pairs that differ, within one face. It measures noise and detail.
- **flat**: share of faces of 4 texels or more painted in one colour.
- **rim**: share of faces of 3x3 or more whose rim differs from the core. These are outlines and bevels.
- **glow**: emissive share.
- **anims**: animation count.

| id | mod | slot | cubes | bones | tex | tpb | colours | ramps | steps | hue° | var | flat | rim | glow | anims |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ars_starbuncle | Ars Nouveau | pet | 20 | 14 | 32x32 | 16 | 24 | 2 | 10 | 13.7 | 0.58 | 0.15 | 0.61 | 0 | 4 |
| ars_wixie | Ars Nouveau | pet | 19 | 11 | 64x64 | 16 | 36 | 2 | 6 | 10.5 | 0.45 | 0.21 | 0.16 | 0 | 3 |
| ars_drygmy | Ars Nouveau | pet | 26 | 12 | 32x32 | 16 | 17 | 1 | 11 | 29.8 | 0.54 | 0.31 | 0.16 | 0 | 3 |
| ars_whirlisprig | Ars Nouveau | pet | 10 | 10 | 32x32 | 16 | 19 | 2 | 7 | 2.0 | 0.55 | 0.41 | 0.50 | 0 | 2 |
| ars_book_wyrm | Ars Nouveau | pet | 20 | 15 | 64x64 | 16 | 15 | 2 | 5.5 | 16.6 | 0.56 | 0.15 | 0.42 | 0 | 1 |
| tinydragon | RPG Companions: Tiny Dragons | pet | 46 | 19 | 32x32 | 16 | 101 | 1 | 20 | 10.0 | 0.98 | 0.28 | 0.92 | 0.01 | 7 |
| fam_mage_pet | Alshanex's Familiars | pet | 16 | 7 | 64x64 | 16 | 15 | 3 | 5 | 16.8 | 0.48 | 0.10 | 0.75 | 0.30 | 7 |
| fam_blue_bird | Alshanex's Familiars | pet | 12 | 7 | 64x64 | 16 | 7 | 3 | 2 | 12.8 | 0.66 | 0.06 | 0.91 | 0.99 | 2 |
| fam_cleric_pet | Alshanex's Familiars | pet | 16 | 8 | 64x64 | 16 | 12 | 2 | 5 | 29.4 | 0.60 | 0.13 | 0.38 | 0.58 | 7 |
| occ_familiar_devil | Occultism | pet | 13 | 9 | 128x128 | 16 | 28 | 2 | 5.5 | 1.3 | 0.27 | 0.48 | 0.40 | 0 | 4 |
| ars_witch_hat | Ars Nouveau | head | 4 | 1 | 32x32 | 16 | 10 | 2 | 4.5 | 7.3 | 0.47 | 0.25 | 0.25 | 0 | – |
| sh_astronaut | SimpleHats | head | 4 | – | 32x32 | 25.6 | 21 | 1 | 10 | 0 | 0.36 | 0 | 0.75 | 0 | – |
| sh_minerhat | SimpleHats | head | 45 | – | 64x64 | 25.6 | 15 | 1 | 7 | 0 | 0.18 | 0.52 | 0.61 | 0 | – |
| sh_propelhat | SimpleHats | head | 4 | – | 32x128 | 51.2 | 21 | 5 | 3 | 4.7 | 0.36 | 0.29 | 0.50 | 0 | – |
| sh_camera | SimpleHats | head | 4 | – | 64x64 | 20.6 | 77 | 2 | 8.5 | 8.6 | 0.35 | 0.46 | 0.55 | 0 | – |
| sh_crown | SimpleHats | head | 14 | – | 32x32 | 16.2 | 22 | 2 | 5.5 | 16.0 | 0.61 | 0.14 | 0 | 0 | – |
| sh_antlers | SimpleHats | head | 18 | – | 32x32 | – | 20 | 2 | 8 | 0.5 | 0.52 | 0 | 0 | 0 | – |
| sh_bicorne | SimpleHats | head | 9 | – | 64x64 | 25.3 | 8 | 2 | 4 | 0.2 | 0.05 | 0.80 | 0.06 | 0 | – |
| bp_rocket | Backpacked | back | 9 | – | 32x16 | 16 | 9 | 2 | 4.5 | 8.8 | 0.62 | 0.08 | 0.44 | 0 | – |
| bp_cogwheel | Backpacked | back | 14 | – | 32x32 | 16 | 42 | 2 | 12 | 1.9 | 0.72 | 0 | 0.83 | 0 | – |
| bp_honey_jar | Backpacked | back | 7 | – | 32x16 | 16 | 31 | 3 | 3 | 16.8 | 0.66 | 0.10 | 0.82 | 0 | – |
| bp_standard | Backpacked | back | 17 | – | 32x16 | 16 | 11 | 1 | 8 | 10.3 | 0.59 | 0.14 | 0.82 | 0 | – |
| bp_mini_chest | Backpacked | back | 6 | – | 16x16 | 16 | 25 | 2 | 9 | 6.7 | 0.76 | 0 | 1.00 | 0 | – |
| bp_end_crystal | Backpacked | back | 7 | – | 32x16 | 16 | 18 | 2 | 6.5 | 2.3 | 0.89 | 0 | 0.88 | 0 | – |
| create_backtank | Create | back | 5 | – | 32x32 | 16 | 23 | 2 | 9.5 | 4.3 | 0.78 | 0 | 0.79 | 0 | – |

Tinted (greyscale, dyed in game) SimpleHats and the Create goggles were measured and then dropped. Their texture is
not what the player sees.

Distributions (min / median / max):

| slot | cubes | colours | steps | var | flat (median) | rim (median) | hue° (median) |
|---|---|---|---|---|---|---|---|
| head (8) | 4 / 6.5 / 45 | 8 / 20.5 / 77 | 3 / 6.3 / 10 | 0.05 / 0.36 / 0.61 | 0.27 | 0.38 | 2.6 |
| back (7) | 5 / 7 / 17 | 9 / 23 / 42 | 3 / 8 / 12 | 0.59 / 0.72 / 0.89 | 0 | 0.82 | 6.7 |
| pet (10) | 10 / 17.5 / 46 | 7 / 18 / 101 | 2 / 5.8 / 20 | 0.27 / 0.56 / 0.98 | 0.18 | 0.46 | 13 |

Pets have a median of 10.5 bones (max 19) and 3.5 animations (2 to 7). Every reference is 16 texels per block,
except the worn SimpleHats at about 20 to 25.

The renders are in `out/wardrobe/bench/sheet_{head,back,pet}.png`; labels are in the matching `.txt` files.

## 2. Visual rules seen on the references

1. **Every face is shaded.** It gets a top-lit gradient or bevel: lighter top and left edge, darker bottom and right. Large flat faces are rare outside SimpleHats.
2. **Ramps shift hue.** Starbuncle goes from dark ochre and olive up to bright yellow. Pets shift about 13° along a ramp; equipment shifts less.
3. **Materials read at a glance.** Wood has grain lines and iron has a frame with rivets (Backpacked cogwheel). Glass is dark at the bottom with a diagonal glint. Cloth gets short darker strokes.
4. **Noise sits in clusters, not single texels.** Tiny Dragon uses painterly per-texel noise inside a strict ramp. The others use sparse 2-texel clusters one step off.
5. **Pets have a face.** Eyes are about 2x2 with a highlight texel, placed on a head that is big for the body. Ears, tails and antennae carry the idle quirks.
6. **Glow is an accent.** Most references have no emissive texture. The familiars that glow use it for magic, not for bodies.
7. **One or two accent colours on a main ramp, no more.** References use 2 or 3 ramps. The rest of the colour count comes from the shading steps.

## 3. Quality bar and perf budget

Quality floors sit near the lower quartile of the references. A new item cannot regress to flat colours, and it is
not pushed past what good mods do. The lint's `detail` check enforces these floors:

| slot | colours ≥ | steps per main ramp ≥ | every ramp ≥ (warn) | var ≥ | flat ≤ | animations |
|---|---|---|---|---|---|---|
| head | 20 | 5 | 3 | 0.30 | 30% | – |
| back | 20 | 5 | 3 | 0.45 | 30% | – |
| aura | 16 | 4 | 3 | 0.30 | 40% | – |
| pet | 18 | 5 | 3 | 0.40 | 30% | idle, gait and at least one personality animation (fliers: idle and one) |

Texel density stays at 16 per block, within ±25% (the `texel` check).

The perf budget is about the most detailed reference of each slot. Twenty players on screen multiply it. The
`budget` check enforces it and warns above 80%:

| slot | elements | bones | animated bones | texture pixels |
|---|---|---|---|---|
| head | 48 | 12 | 4 | 4096 (64x64) |
| back | 48 | 12 | 6 | 4096 |
| aura | 48 | 12 | 6 | 4096 |
| pet | 64 | 24 | 16 | 8192 (128x64) |

## 4. Our items, before and after

| item | v1 cubes / colours / steps / var / flat | v2 cubes / colours / steps / var / flat / anims |
|---|---|---|
| tether_crown (head) | 11 / 16 / 4 / 0.43 / 0.18 | 17 / 25 / 6 / 0.63 / 0.07 / 1 |
| cargo_frame (back) | 12 / 11 / 2 / 0.51 / 0.04 | 10 / 28 / 12 / 0.62 / 0.26 / 1 |
| bip_drone (pet, flier) | 14 / 14 / 3.5 / 0.47 / 0.17 | 37 / 29 / 11.5 / 0.46 / 0.18 / 2 |
| capsule_pup (pet) | 18 / 15 / 3.5 / 0.40 / 0.21 | 26 / 34 / 10 / 0.51 / 0.09 / 3 |

v3 (2026-12-08) replaced all four with items modelled from picked concepts (round `c1-wardrobe`, 28 images):
`hard_hat` replaces tether_crown, `brass_jetpack` replaces cargo_frame, `robot_fox` replaces capsule_pup and
`puff_sparrow` replaces bip_drone. Two findings drove it: v2 was modelled from text, so no one had judged a shape
before modelling it; and the stage's tone-mapped studio light washed the house orange to peach, so v2 was judged
under a light the game does not use. The stage now defaults to Minecraft entity lighting, and the bench strips
were re-rendered under it (v2 strips under the old light are kept in `out/wardrobe/history/`).

The cause of v1's flat look was structural. The old palette had 5 tones per ramp and at most 4 ramps, which capped
an item at about 20 colours. It also had no shading painter. v2 uses 8-tone ramps (`tools/wardrobe/palette.mjs`)
and the wardrobe painter (`tools/wardrobe/paint.mjs`). The painter applies rules 1 to 4 to every face: gradient,
bevel, clusters, and wear on the rims. Designed details come on top.

Independent art reviews of the renders (a fresh reviewer each pass, given only the images and this document) drove
three passes. Their main lessons, now rules for the next items: one strong mass with one accent, not several parts
of equal weight; glow on one small part at most; 2 or 3 main ramps; a pet's face (eyes with a highlight) must read
from the front at game distance; no single-texel alternation on small faces, it reads as dots or a checkerboard.
