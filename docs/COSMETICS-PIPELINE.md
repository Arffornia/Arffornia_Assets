# Cosmetics and pets pipeline

How Arffornia makes its own cosmetics (head, back, aura) and pets for GeckoLib on NeoForge 1.21.1: model as code,
a lint that proves fit and motion headless, renders, a gallery for Brian's picks. It is the machine pipeline
(`docs/MACHINE-PIPELINE.md`) with a player rig added. How to add an item: `.claude/skills/cosmetic-pet/SKILL.md`.
The mod and website side: `docs/COSMETICS-GAME-DESIGN.md`.

Decisions it follows (Brian, 2026-12-08): our own cosmetics and pets only, no Mekanism Robit skin; every pet has
one small ability matching its animal or shape, never OP; ownership lives in the website database; emotes come
from an existing mod.

## 1. State of the art, in short

Sources accessed 2026-12-08. Public material on big-server production is thin; where nothing was found it says so.

**GeckoLib.** Groups are bones and only groups animate, so every cube sits in a group under a single root
([wiki: making models](https://github.com/bernie-g/geckolib/wiki/Making-Your-Models-(Blockbench))). Bones are keyed
by name. Controllers run every frame in registration order; keep the default transition ticks, give every
controller a unique name, and re-trigger with `resetCurrentAnimation()`
([controllers](https://github.com/bernie-g/geckolib/wiki/The-Animation-Controller-(Geckolib4))). One-shot
animations go through `triggerableAnim` and are fired server-side
([triggerable animations](https://github.com/bernie-g/geckolib/wiki/Triggerable-Animations-(Geckolib4))).
`GeoArmorRenderer` expects the armor template's bones and must stay in client sources
([armor](https://github.com/bernie-g/geckolib/wiki/Geckolib-Armor-(Geckolib4))); we do not use it (section 2.4).
GeckoLib never supported rotated face UVs: the Bedrock schema has no field for it
([issue 479](https://www.github.com/bernie-g/geckolib/issues/479)). GeckoLib 5 rewrote the armor renderer; our
4.7.x docs and code do not carry over ([5.0 notes](https://modrinth.com/mod/geckolib/version/5.0-alpha1)). No
published bone-count or render-distance guidance was found: we set our own budgets and measure.

**Blockbench conventions.** A block is 16 px; one texture pixel per model unit, never stretched; no element under
1 px and no heavy inflate, or you get mixels; slants are rotated elements, not stairs
([Minecraft style guide](https://www.blockbench.net/wiki/guides/minecraft-style-guide)). For us that means 16 px per
block exactly, the player skin's density, not the 32 of the early machine rule.

**Big servers.** Hypixel and Wynncraft publish nothing on their cosmetic production; the visible mechanism is
resource-pack models selected by custom model data ([example](https://cosmeticscore.devs.beer/adding-content/creating-a-model)).
MCC Island ships hats, accessories, trails and auras, recolour packs ("Chroma") and variants built from a
blueprint plus components ([Dot Esports](https://dotesports.com/minecraft/news/mcc-island-cosmetics-and-customization)),
but no QA or budget numbers are public. The most concrete public rubric is Roblox's UGC accessory spec: one
mesh, at most 4,000 triangles, a named attachment per slot (`HatAttachment`, `BodyBackAttachment`), a bounding box
per slot centred on the attachment, head items that must touch the visible head, an automated validator before
upload ([accessory spec](https://create.roblox.com/docs/art/accessories/specifications),
[texture spec](https://create.roblox.com/docs/art/modeling/texture-specifications)). We copy the idea: a root per
slot, an envelope per slot, budgets, a validator that gates.

**Procedural and AI-assisted voxel 3D.** Blockbench MCP servers let an LLM drive Blockbench
([blockbench-mcp-plugin](https://github.com/jasonjgardner/blockbench-mcp-plugin)); research has LLMs write code
that builds voxel scenes ([VoxelCode](https://arxiv.org/pdf/2604.02580), [T2BM](https://arxiv.org/abs/2406.08751v1),
with a repair step) and diffusion on Minecraft voxels ([Dream-Cubed](https://arxiv.org/html/2604.22847v1)), which
"cannot guarantee functionality" ([DreamCraft](https://arxiv.org/pdf/2404.15538v1)). Our answer is the same as for
machines: code writes the model, a validator rejects what is wrong, the agent loops on its messages.

**Automated checks elsewhere.** Gait work splits each foot cycle into stance and swing and locks the stance foot
in world space ([TongSim procedural animation](https://bigai-ai.github.io/tongsim/guides/procedural_animation)).
No published automated foot-slide, clipping or spring-bone test was found: the checks below are ours.

**Emotes.** The pack has playerAnimator 2.0.1, a library with no emotes and no UI
([Modrinth](https://modrinth.com/mod/playeranimator)). Emotecraft has a NeoForge 1.21.1 build (2.4.12, August
2025), GPL-3.0, with an emote wheel, server sync, an authoring format and emote packs
([Modrinth](https://modrinth.com/mod/emotecraft), [source](https://github.com/KosmX/emotes)). **Recommendation:
add Emotecraft, do not build emotes.** Before adding it: test it next to the standalone playerAnimator jar (its
NeoForge build may bundle its own copy), check its default emotes, and confirm GPL-3.0 is fine for a pack mod we
do not modify. Our own playerAnimator code is only worth it for gameplay poses (the launch salute when a capsule
leaves), later.

## 2. The pipeline

### 2.1 Steps

| Step | What | Tool |
|---|---|---|
| Brief | slot, theme, how it is earned; for a pet its animal or shape and its ability | round TSV with a `slot` column, as for machines |
| Concepts | image lab rounds, Brian picks (needs the GPU) | `tools/pix/lab.sh`, Concept Picker |
| Fit sheet | anchor, envelope, helmet rule, motions, dangles, gait, ability | `tools/pix/cosmetics/<id>.fit.md`, `tools/pix/pets/<id>.fit.md` |
| Model as code | `meta` + `build(b, P)` in player space, house palette | `tools/pix/cosmetics/<id>.mjs`, `tools/pix/pets/<id>.mjs` |
| Build, lint, export, render | one command | `node tools/wardrobe/build.mjs <id>` (or `--all`) |
| Gallery | the live 3D fitting room, cards, the check matrix | `node tools/wardrobe/gallery.mjs` |
| In game | wardrobe scene under xvfb (not built yet) | section 4 |

Outputs: `concepts/wardrobe/<id>/` (committed: `.bbmodel`, texture, glowmask), `out/wardrobe/<id>/`
(`lint.json`, `geckolib/` for the mod, `sheet.png`, `turntable.gif`, one GIF per animation), `out/wardrobe/gallery/`.

### 2.2 Conventions

- **Player space**: Blockbench px, feet at 0, the face looks to -z. Head box [-4, 24, -4] to [4, 32, 4], body
  [-4, 12, -2] to [4, 24, 2] (`tools/wardrobe/rig.mjs`). An item is modelled where it sits on a standing player.
- **One root group per item**: `head_root` and `back_root` with their pivot on the part's pivot [0, 24, 0],
  `aura_root` and `pet_root` at [0, 0, 0]. Pets face -z, their origin on the ground under them.
- **16 px per block**, power-of-two textures sized to the item (`meta.atlasMin`), house ramps only
  (`tools/wardrobe/palette.mjs`: 8-tone plum, signal orange, teal enamel, brass, gunmetal, ivory, leather, copper,
  and the glow ramps lamp and hot). Paint faces with the wardrobe painter (`tools/wardrobe/paint.mjs`, `mat(ramp,
  design, o)`): it shades every face (gradient, bevel, clusters, wear) the way the references in
  `docs/COSMETICS-BENCHMARK.md` do, then runs the item's designed details.
- **Joints** declared for every moving bone (`meta.joints`, the machine format, plus `spin: true` for whole turns).
  **Dangles** (`meta.dangles`) are simulated, never keyframed. **Gait** (`meta.gait`): `{ anim, speed, feet }` or
  `{ flies: true }`. **Ability** (`meta.ability`) for pets only.
- `meta.fr` carries the French catalogue text (title, note, how it is earned, ability).

### 2.3 Renders

`tools/wardrobe/render.mjs` (headless SwiftShader Chromium, `CHROME_PATH`, no window) dresses a neutral station
worker, not a Mojang skin, built from the same `rig.mjs` the lint uses, so the poses rendered are the poses checked:
a pose sheet (front, back, slim arms, sprint, sneak, looking up or down, aiming, sitting), a 48-frame turntable and
one GIF per animation. Walking pets are filmed from the side with the floor scrolling at their gait speed: a
sliding foot is visible.

### 2.4 How it reaches the game

`out/wardrobe/<id>/geckolib/` holds `<id>.geo.json`, `<id>.animation.json`, the texture and the glowmask, written
by the existing exporter (`tools/pix/geckolib.mjs`). The mod draws worn items with a player render layer that
applies the anchor part's transform and then the model shifted by the root pivot; pets are client-side
followers. Details: `docs/COSMETICS-GAME-DESIGN.md`.

## 3. The lint

`tools/wardrobe/lint.mjs`, thresholds in `tools/wardrobe/rules.json`, tests in `tools/wardrobe/lint.test.mjs`
(each check has a model built to break it). `npm run lint` routes every `arffornia.kind` cosmetic or pet to it, so
CI gates them with the machines.

| Check | Rule | Why |
|---|---|---|
| `bones` | one root group named `<slot>_root` on the anchor pivot; no loose cubes; unique snake_case names; depth 6 at most | GeckoLib keys bones by name and animates groups only; the render layer attaches the root to the part |
| `export` | the GeckoLib export succeeds (no rotated face UVs, only linear or catmullrom keys, no duplicate bones) | what fails to export never reaches the game |
| `mixel` | no element under 1 px; inflate 0.5 px at most | half-pixel parts next to 1 px texels |
| `texel`, `texture` | 16 px per block within 25%; UVs inside; power-of-two texture | the skin's density; other densities read as pasted on |
| `palette` | texels within 18 RGB of a house ramp (0.5% tolerance); 6 material ramps at most; glow on 15% of texels at most | thirty cosmetics read as one family; no walking lamps at night |
| `kinematics`, `loop` | every animated bone has a joint; hinges turn about their axis within limits; loops close within 0.5 px; no jump over 2 px in 1/80 s except a hidden respawn; idle and walk loop | the machine kinematics, reused unchanged |
| `pivot` | a spinner's centre of mass lies within 0.5 px of its axis, and it makes whole turns per loop | a wobbling rotor or a seam at the loop |
| `dangle` | a damped pendulum per dangling bone, driven by sprint start and stop, jump, strafe, walking back (60 Hz, hard stops): no blow-up, settled 1.5 s after the motion, no repeated knocks against a stop; its pivot on a hook | soft parts must be proven like mechanics; the mod runs the same integrator |
| `envelope` | rest, every animation sample and dangles at their stops stay in the slot box (head: 10 px above, 3 px around; back: 8 px behind) | crowding other players and the camera |
| `fit` | 24 poses (idle, 8 sprint phases, sneak, look up/down/sideways, aim, swing, sit, emote arms) x wide and slim arms x animation samples x dangle stops: no item cube enters another body part deeper than the 0.5 px overlay, or than the anchor part itself already does; on its own part it sits on the overlay. Clips that happen only in extreme poses (looking straight up, arms up) are warnings | the cosmetic version of "gears collide" |
| `helmet` | head items declare `fit.helmet`: `hide` (the helmet is not drawn) or `over` (the item clears the helmet's 1 px shell, checked) | z-fighting with armour is the commonest cosmetic bug |
| `face` | rays from the eyes-to-chin zone: at most 10% covered for a head item, 15% for an aura | players must see each other's faces |
| `gait` | walkers: in the bind pose feet on the ground; during stance a foot moves with the ground within 0.5 px per step at the declared speed; a foot is always down (unless `airborne`); nothing 0.5 px under the ground. Fliers: 4 px clearance | sliding feet and floating bodies make a pet look cheap |
| `ability` | pets have one, from the allowlist, within caps (Speed I, Jump Boost I, magnet 4 blocks, soft landing 12 blocks and 20 s cooldown...), with a sentence on why it fits; cosmetics have none | never OP; new abilities are a design decision |
| `detail` | the benchmark's quality bar per slot: distinct colours, tones per material ramp, neighbour variation, share of flat one-colour faces; pets ship idle, their gait and a personality animation (`rules.json` `quality`) | good cosmetic and pet mods shade every face; flat colours read as placeholders (`docs/COSMETICS-BENCHMARK.md`) |
| `budget` | per slot: elements, bones, animated bones, texture pixels (head and back 48 / 12 / 4-6 / 64x64; pet 64 / 24 / 16 / 128x64), about the most detailed reference of the slot | twenty players on screen multiply every cost |
| `outfit` (build `--all`) | a head item and a back item together, in every pose: warning if they meet | a brim and a tall backpack meet when the player looks up |

What it does not check yet: self-collision inside an item; the follower's steering (a Java unit test, mod side);
in-game rendering (section 4); a pet's centre of mass over its feet.

## 4. Why such pipelines fail, and what prevents it here

| Failure | Prevention |
|---|---|
| Style drift between items | house palette and ramp count in the lint; one fit sheet format; Brian picks in rounds |
| Mixels, texel mismatch | `mixel` and `texel` rules at 16 px per block |
| Pivots and hierarchy wrong, a bone that never moves | `bones`, `pivot`, joint declarations, export in the lint |
| Rotated UVs lost on export | the exporter refuses them, the lint reports it |
| Loop pops | `loop`; spinners keyed every quarter turn (`gait.mjs spinTrack`) |
| Clipping with the body or armour | `fit` over 24 poses and both arm widths, `helmet` |
| Soft parts that jitter or never settle | `dangle`, with the mod using the same integrator and parameters |
| Pets that skate | IK-generated keys (`gait.mjs`) and the `gait` check |
| Many players, low frame rate | `budget` per slot; mod-side distance culling and a client option to hide others' cosmetics |
| Tooling not used | `npm run lint` and CI gate wearables; the skill makes the loop the default |
| Emotes rebuilt by hand | use Emotecraft |
| Abilities creep into pay-to-win | allowlist with caps in `rules.json`, cosmetics never get one |

Not done yet: an in-game proof. The plan is a `make cosmetic-preview` scene in Arffornia_Mods (xvfb, fake players
wearing each item, pets on a scripted path, shots compared for magenta textures, GeckoLib log errors and pixels in
the slot's screen box), once the render layer exists.
