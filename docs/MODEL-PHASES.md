# Model phases: one standard for machines, cosmetics and pets

Every 3D model in Arffornia goes through the same seven phases, whether it is a machine (Blockbench multiblock,
`.claude/skills/machine-model`) or a cosmetic or pet (GeckoLib, `.claude/skills/cosmetic-pet`). Each phase has a
gate: what it produces, which automated checks must pass, which image proves it, and who validates it. Nothing moves
to the next phase until its gate passes, and Brian only sees concepts (P0) and finished 3D results (P6).

Why (Brian, 2026-12-08): "like the 3D models, real phases where we can check the physics; Blockbench or equivalent;
the same, to have a standard". The machine pipeline already had a concept round, a process sheet, physics lint and
review rounds; the wardrobe had its own lint and gallery. This file merges them into one sequence with one runner.

## The phases

| Phase | Produces | Automated checks that gate it (machines / wearables) | Image that proves it | Validated by |
|---|---|---|---|---|
| **P0 concept** | 6 to 10 concept images per subject (`tools/pix/round.sh`), a pick and why. Machines also need a validated process sheet (`<id>.process.md`); wearables a fit sheet (`<id>.fit.md`) | sheet rules (machine skill, 4 checks, 3 loops max) | the picked concept (`P0/concept.png`) | **Brian** picks in the Concept Picker, the blind pairwise tournament's top 2-3 first (agent-kit `visual-tournament`); Claude validates the sheets alone |
| **P1 blockout** | silhouette only: the masses, the moving bones, the joints, untextured | structure and fit: bones, pivots, export, mixels, budget. Machines: overlap, floating, stability, footprint, ports, cantilever. Wearables: envelope, fit on the player rig in every pose, helmet, face cover, ability caps, and the machine physics applied to them (parts interpenetrating, a walking pet standing: connected, centre of mass over its feet, feet on the ground) | clay turntable and clay views from the front, side, back and top (`P1/sheet.png`, `P1/turntable.gif`) | **Claude reviewer**, score 7/10 or more |
| **P2 shape** | proportions checked against the concept | P1 checks again | the concept next to clay close-ups in the concept's own views, plus black silhouettes from front, side, back and top (`P2/sheet.png`) | **Claude reviewer**, 7/10 or more |
| **P3 texture** | every face painted | P1 checks plus texture: texel density, UVs, house palette, glow share, the benchmark's detail floors (colours, tones per ramp, variation, flat share), z-fighting. Machines: bare share 0.55 at most | textured views from every side, close-ups under the concept's light, the benchmark references below (`P3/sheet.png`) | **Claude reviewer**, 7/10 or more |
| **P4 rig and animation** | the loops and reactions: machines `working` (and `packaged`/`deploy` from tier 2); pets `idle`, gait, one personality animation | P3 checks plus motion: joints declared and respected, loops close, no jumps, spinners turn whole turns, dangles settle, gait (planted feet do not slide, a foot always down), parts never pass through each other while moving (sweep). Machines: drivetrain, gears and belts, thin moving parts, deploy | 6 frames of every animation (`P4/sheet.png`) and one GIF per animation (`P4/<anim>.gif`) | **Claude reviewer**, 7/10 or more |
| **P5 in game** | the GeckoLib export (`P5/geckolib/`) and, when the mod side exists, an in-game screenshot (`--ingame`) | P4 checks plus the GeckoLib export and the perf budget (elements, bones, animated bones, texture pixels) | the model at true pixel size at about 5, 10 and 20 m next to a player (`P5/sheet.png`) | **Claude reviewer**: readable at 10 m, nothing flickers, the budget holds |
| **P6 Brian review** | the batch shown in the Concept Picker (machines) or the Wardrobe gallery (cosmetics, pets) | P5 checks again | the P3, P4 and P5 sheets stacked (`P6/sheet.png`) | **Brian**: keep, maybe or no, recorded with `--review keep` |

Checks of an earlier phase keep running in every later phase: a texture pass must not break the fit, an animation
must not break the envelope. Checks of a later phase run too but only report (the `deferred` list), so a blockout is
not failed for its flat colours.

## Gates and loops

- A phase **fails** while any gating check has an error. Warnings are decisions: fix them or write why in the
  process or fit sheet.
- With 0 errors the phase **awaits review**. The reviewer is a fresh agent each loop (no memory of the previous
  verdict), given only the images and the brief below. A score of **7/10 or more passes** the phase.
- Below 7, fix the top defects and run the phase again: that is one loop. After **3 loops** below 7 the phase is
  **blocked**: stop and report to Brian what blocks, with two or three directions to choose from. Whoever the
  phase escalated to may grant more loops with `--extend <n> --by <who> --notes "<why>"`; the extension is recorded
  in phase.json (`extensions`, `maxLoops`).
- A phase passes for one build of the model (`build` in phase.json is a hash of the .bbmodel). If an earlier phase's
  shapes change later, re-run that phase's checks; a change of silhouette at P3 or later goes back through P1 and P2.

## Where everything goes

```
out/<kind>/<id>/P<n>/          kind: machine, cosmetic or pet (git-ignored, rebuilt by the runner)
  phase.json                   status, the checks that ran and their findings, deferred checks, stats, reviews
  sheet.png                    the contact sheet of the phase
  <id>.bbmodel                 the model at this phase: open it in Blockbench (File > Open), textures embedded
  turntable.gif (P1), <anim>.gif (P4), geckolib/ (P5), concept.png (P0), ingame.png (P5)
tools/pix/<machines|cosmetics|pets>/<id>.phases.json
                               the ledger, tracked in git: per phase its status, errors, loops, last score and notes
```

`phase.json` fields: `kind`, `id`, `phase`, `name`, `reviewer` (claude or brian), `status` (`fail`, `awaiting-review`,
`revise`, `pass`, `blocked`), `build`, `bbmodel`, `images`, `stats`, `checks` (`run`, `errors`, `warnings`, `findings`
with their `source`: `lint`, `physics` or `render`, `deferred`), `passScore`, `maxLoops`, `reviews` (each with `score`, `pass`,
`by`, `notes`, `build`, `date`).

## The runner

```
CHROME_PATH=/etc/profiles/per-user/brian/bin/google-chrome-stable \
  node tools/pix/phase.mjs <machine|cosmetic|pet> <id> <P0..P6> [--concept <png>] [--ingame <png>] [--no-render]
node tools/pix/phase.mjs <kind> <id> <Pn> --review <0-10 | keep | maybe | no> --by <reviewer> --notes "..."
```

`--no-render` skips the images and the process visibility gate; from P2 a machine with `arffornia.process` then fails
with a `process` error, so use it only to iterate on lint.

It builds the model with the existing builders (`tools/pix/build.mjs` for machines, `tools/wardrobe/build.mjs` for
wearables), runs the existing lints (`tools/lint/checks.mjs`, `tools/wardrobe/lint.mjs`), sorts their findings into
phases, renders headless (never a window: unset `DISPLAY` and `WAYLAND_DISPLAY`) and writes the files above. Exit code
1 when the phase fails. Unknown checks gate from P1, so a new lint rule is never skipped.

Physics for wearables: the runner applies the machine lint's overlap and sweep to cosmetics and pets, and floating
and stability to walking pets. Joints legitimately seat one part in another (a hip, a knee); declare those like a
machine hinge, with a reason: `meta.lint.allow: [{ a: 'thigh_*_box', b: 'torso#*', check: 'overlap', why: '...' }]`
(a sweep waiver also accepts an `overlap` waiver). A compound shape made of crossed boxes is named `part#1`, `part#2`.

## Reviewer brief

Give a fresh agent the images only (no code), with this brief. Fill in the phase line and the previous defects.

> You are an independent art reviewer for Minecraft mod models (boxes, 16 px per block). Judge only from the images.
> 1. The picked concept: `out/concepts/<round>/<ref>.png`.
> 2. References from good mods, for the quality bar: pets `out/wardrobe/bench/ars_starbuncle.png` and
>    `ars_wixie.png`; heads and backs `out/wardrobe/bench/sheet_head.png`, `sheet_back.png`; machines the Oritech
>    renders in `out/bench/<target>/ref/`.
> 3. Our model at phase P<n> (<name>): `out/<kind>/<id>/P<n>/sheet.png`.
>
> What this phase judges: P1 silhouette and massing from every view (clay, ignore colour) / P2 proportions against
> the concept / P3 colour, materials, detail density and the face at game distance / P4 motion: weight, timing,
> follow-through, feet planted, nothing passing through / P5 readability at true size.
> The previous version scored n/10 because: <defects>. Say for each whether it is fixed, better or still a problem.
> Constraints the model keeps: <budget, envelope or footprint>.
> Answer in under 250 words: SCORE n/10 (7 = good enough for the next phase), PREVIOUS DEFECTS, TOP DEFECTS (up to 3,
> each with a concrete fix: which part, which direction, how many px), WORKS.

Record the verdict with `--review <score> --by claude-reviewer --notes "<top defects>"`.

## Blockbench

Each phase from P1 on writes the `.bbmodel`, so Brian or an artist can open any phase in Blockbench and see exactly
what was checked. The source of truth stays the code module (`tools/pix/<machines|cosmetics|pets>/<id>.mjs`): a fix
made in Blockbench is ported back into the module (the .bbmodel shows the exact coordinates), then the phase is run
again. A model that is maintained by hand in Blockbench instead is not supported by the runner yet.
