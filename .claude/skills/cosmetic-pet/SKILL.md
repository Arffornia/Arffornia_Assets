---
name: cosmetic-pet
description: Design and build an Arffornia cosmetic (head, back or aura slot) or pet as a GeckoLib model written in code, proven by the wardrobe lint (fit on the player rig, loops, dangles, gait, palette, budgets, pet ability caps), rendered headless and shown to Brian in the Wardrobe gallery. Use when asked to add, change, animate or review a hat, backpack, aura, pet or companion, or to give a pet an ability.
---

# Cosmetic or pet

Pipeline and reasons for every rule: `docs/COSMETICS-PIPELINE.md`. Mod and website side: `docs/COSMETICS-GAME-DESIGN.md`.
The quality bar comes from real mods: read `docs/COSMETICS-BENCHMARK.md` (measured references, visual rules, the
lint's `detail` floors and the perf budget) and look at `out/wardrobe/bench/sheet_*.png`
(`node tools/wardrobe/bench/render.mjs`) before your first item.

## Rules from Brian (2026-12-08)

- Our own cosmetics and pets only. No pack asset is copied or retextured.
- Every pet has **one small ability matching its animal or shape** (speed, jump, soft landing, night vision, item
  magnet...), never OP. Cosmetics have none.
- Everything is earnable free to play; supporters get a few exclusives, also given at events.
- No capes or cape look-alikes; nothing hides another player's face.
- Nothing reaches Brian untested: lint at 0 errors, renders looked at by you first.

## Phases

Every item goes through the shared model phases in `docs/MODEL-PHASES.md`, the same as machines: P0 concept (Brian
picks), P1 blockout (clay: silhouette, fit and physics), P2 shape (proportions against the concept), P3 texture,
P4 rig and animation, P5 in game (GeckoLib export, true-size renders, perf budget), P6 Brian review. Run each with
`node tools/pix/phase.mjs <pet|cosmetic> <id> P<n>`; it writes `out/<kind>/<id>/P<n>/` (sheet, phase.json, .bbmodel to
open in Blockbench) and the ledger `tools/pix/<pets|cosmetics>/<id>.phases.json`. A phase passes with 0 errors and a
fresh reviewer's 7/10 or more (brief in the standard), 3 loops at most, then stop and ask Brian. Beyond the wardrobe
lint, the runner applies the machine physics to wearables: parts interpenetrating at rest or passing through each
other while animating, and for a walking pet that it stands (connected, centre of mass over its feet). Declare
joints that seat one part in another in `meta.lint.allow` with a reason, like a machine hinge. Steps 1 to 3 below are
P0, step 4 is P1 to P4 (shape first in clay, then paint, then motion), step 8 is P6.

## Add an item

1. **Brief**: slot (head, back, aura) or pet; the Arffornia idea (orbital factory, space elevator, smelters,
   arcane branch); how it is earned (`earn`); for a pet the animal or shape and the ability it suggests. Write it
   as `brief.md` per the agent-kit `/arffornia:visual-tournament` skill: 3-6 references including one approved
   cosmetic of the same slot, 5-8 yes/no criteria. A separate agent critiques it; fix blocking items first.
2. **Concept first**: model from a picked concept, not from text. Run a round of 6 to 8 images per subject with
   `THEME=wardrobe tools/pix/round.sh <round>` (rows in `tools/pix/rounds/<round>.tsv`, groups in
   `<round>.groups.json`), look at every image, drop broken ones, keep at most 6, and rank them with the blind
   pairwise tournament of that skill (both orders, the approved cosmetic as reference). Brian picks: the top 2
   or 3 come first with images and the judge's agreement figure; the others stay visible unless the judge is
   calibrated. Record his pick and why in `<round>.picks.json` (the gallery shows the round), and as calibration
   pairs (his pick against each finalist he passed over) in agent-kit `evals/judge-pairs/owner-verdicts.json`
   through an agent-kit PR. Set `meta.concept` and, when an item replaces another, `meta.replaces` (the gallery then shows
   v1/v2 of the old item above the new strip from `out/wardrobe/history/`). Compare as you model with
   `node tools/wardrobe/closeup.mjs <id> out/concepts/<round>/<ref>.png` (concept next to two close-ups).
3. **Fit sheet** `tools/pix/cosmetics/<id>.fit.md` or `tools/pix/pets/<id>.fit.md` (copy an existing one): anchor,
   envelope, helmet rule, motions and triggers, dangles, gait or flight, ability, budget. Validate it yourself
   (3 loops at most, then ask Brian with two or three directions).
4. **Model** `tools/pix/cosmetics/<id>.mjs` or `tools/pix/pets/<id>.mjs`: `export const meta` and
   `export function build(b, P)`. Start from the closest example:
   - `hard_hat` (head: crossed-box shell, a hinged part, glow lens),
   - `brass_jetpack` (back: octagonal tanks, the y 12 to 22 band, flicker on free joints),
   - `robot_fox` (walker, IK legs, blink, a spinning key),
   - `puff_sparrow` (flier, hover that only rises, a whole-body twirl on a free joint).
   The four earlier items (tether_crown, cargo_frame, capsule_pup, bip_drone) are in git history.
   Paint with `mat(ramp, design, o)` from `tools/wardrobe/paint.mjs` and the 8-tone house ramps only: `plum`,
   `sig`, `enamel`, `brass`, `gun`, `ivory`, `leather`, `copper`, glow `lamp` and `hot` (5 tones). The base shades
   every face; `design.side/top/north...` add the details (`seamH`, `rivets`, `panel`, `plate`, `glass`, `gem`,
   `eye`, `cells`, `stripes`, `cut` for shaped faces). Keep 2 or 3 main ramps plus accents, glow as an accent,
   and remove detail that competes at game distance. Pets need a face (2x2 eyes with a highlight, a big head) and
   idle quirks; `waveTrack(axis, amp, period, { length })` repeats a short wave over a longer animation.
   Set `atlasMin` (32 or 64) so the texture fits the budget. Fill `meta.fr` (title, note, earn,
   ability) for the catalogue.
5. **Build** (the quick inner loop inside a phase; `phase.mjs` gates it): `CHROME_PATH=/etc/profiles/per-user/brian/bin/google-chrome-stable node tools/wardrobe/build.mjs <id>`
   (unset `DISPLAY` and `WAYLAND_DISPLAY`: never open a window). It writes the model, lints, exports GeckoLib and
   renders. `--no-render` while iterating on the lint. `--all` also checks head + back outfits together.
6. **Fix until 0 errors** (`detail` fails a flat-coloured item). A warning is a decision: fix it or write why in the fit sheet.
7. **Look**: open `out/wardrobe/<id>/sheet.png` and read it as Brian would. Silhouette readable at 1 block? Theme
   obvious? Glow tasteful? A walking pet's GIF: do the feet stay put on the scrolling floor?
8. **Gallery**: `node tools/wardrobe/gallery.mjs`, then hand `out/wardrobe/gallery/` (index.html plus the files in
   `files.json`) to whoever publishes the Wardrobe artifact.
9. **Tests**: `node --test tools/wardrobe/lint.test.mjs` (it also builds every example and requires 0 errors).
   A finding that the lint missed becomes a new rule with a test that fails without it.

## Conventions the lint enforces

- Player space, px, feet at 0, the face looks to -z. Head [-4, 24, -4] to [4, 32, 4]; body [-4, 12, -2] to
  [4, 24, 2]; arms at x 4 to 8 (slim 4 to 7). Model the item where it sits on a standing player.
- One root group: `head_root` or `back_root` with pivot [0, 24, 0], `aura_root` or `pet_root` at [0, 0, 0].
  Snake_case unique bone names, every cube in a group, depth 6 at most.
- Sizes in whole pixels (no element under 1 px); 16 px per block; no rotated UVs.
- Every animated bone in `meta.joints` (`revolute` with axis and limits, `prismatic`, `free` with a `why` and
  `respawn: true` for a piece that vanishes and reappears while scaled under 5%). Spinners: `spin: true`, keys from
  `spinTrack` (whole turns), centre of mass on the axis.
- Dangles: `meta.dangles: [{ bone, axis, length, stiffness, damping, min, max, restitution }]`, never keyframed.
  Rough tuning for a free pendulum (no spring, no stop): damping about sqrt(512 / length) x 1.2 settles within 1.5 s; stops and a spring let it go lower. Put the stops where the part would touch the body.
- Pets: `gait: { anim: 'walk', speed, feet }` with keys from `gaitTracks` (two-link IK, bind pose from
  `standAngles`), or `gait: { flies: true }` with 4 px clearance. `ability: { id, ...params, fits }` from
  `rules.json` `abilities`.
- Back items stay between y 12 and 22 and within x ±3.5: the head covers the top of the body and sweeps behind the
  neck when looking up; sprinting arms swing behind the body at x 4 to 8 (`arms_back`); sprinting legs swing back
  80° and reach z 14 behind the hips, so nothing hangs below y 12 (flames, tails, parcels).
- The render stage uses Minecraft entity lighting by default (`look: 'mc'`: flat ambient plus two top lights, no tone
  mapping). On `sig`, tone 5 is the saturated orange; 6 and up read peach, keep them for highlights.
- Head items: `fit.helmet` `hide` or `over`; the eyes-to-chin zone stays clear.
- No dark bar under a beak or muzzle, no dark rings around the eyes: they read as a frowning face. Put catchlights in the outer corners.

## Iteration loop with Brian

- Concept rounds as for machines (`tools/pix/round.sh`, lab, Concept Picker) with a `slot` column; prompts say
  "worn on a Minecraft player, blocky, 16 px per block" and the palette. The image lab needs the GPU: check it is
  free first.
- Batch: show Brian several items at once in the Wardrobe gallery (cards, live fitting, check matrix), never one at
  a time. Record his keep, maybe, no per item and each remark; a remark that generalises becomes a lint rule or a
  line in this skill.
- Track per round: items kept, review loops before a keep, lint findings on old items when a rule is added.

## Do not

- Tune a threshold in `rules.json` to make your item pass without saying why in the PR (a threshold change is a
  design decision, like the machine rules).
- Add an ability outside the allowlist, raise a cap, or give a cosmetic an ability.
- Copy models or textures from pack mods (Tiny Dragons, Familiars, Mekanism...): assets are ARR or bought.
- Run the game for a preview unless strictly needed; then
  `timeout 25m flock /home/brian/Documents/arffornia/ops/night-2026-12-08/mc.lock nix develop -c <cmd>` in Arffornia_Mods.
