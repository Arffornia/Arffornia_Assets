# Brief review, v1 (separate opus agent, fresh context, 2026-12-16 ~04:20, about 75k tokens, 50 s)

Verdict: **FIX**, 7 blocking items. All resolved in brief v2.

| # | Blocking item | Resolution in v2 |
|---|---|---|
| 1 | I1 (vanilla ingot outline) fails the silhouette IoU criterion by design | Criterion 1 now covers the 9 non-ingots and ingot-vs-non-ingot; ingots are judged on colour and surface; I1 kept as the explicit test of "shape not needed" |
| 2 | Fluid still/flow textures break the coverage rule; flow is animated | One static still tile per set, exempt; flow out of scope until the pick |
| 3 | "One light direction" listed as code-checkable with no script | Moved into judge criterion 6 |
| 4 | Tar dip tank next to the firebox (fire and flammable fluid) | Brick firewall or a casing cell between them; fire door faces away |
| 5 | Drive variant undefined in the concepts | Every concept draws the firebox as its own block; FE and kinetic after the pick; no direction may depend on steam |
| 6 | No process sheet file (`tools/pix/machines/<id>.process.md`) | Written: `tools/pix/machines/assembler.process.md` |
| 7 | Era text ambiguous (round.sh tiers 0-1 vs 2-3) | Explicit era sentence in the brief |

Direction changes: A4 "steam riveter" and A6 "beam engine" replaced (both tied the machine to steam, breaking
the swappable drive and the "no built-in generator" rule) by A4 trip hammer and A6 gravity cascade. A5 chain
slat conveyor (reads as a belt) became a pusher line. A2 carousel is driven from the top frame. A3 trolley thick.

Suggestions taken: annotate r4 picks, use a lab image (r4 B4) as same-medium anchor, small desaturated tag in I3.
Not taken: bare-share criterion (applies to textured models, not concepts); labelled ref sheets (captions are in
the brief and the judge prompt).
