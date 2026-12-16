# Tournament record, spec 028 concepts (2026-12-16)

Every pairwise verdict is in the JSON files here; `key.json` maps each randomized image to [left, right]
(items: [top, bottom]). `rank.py <key> <verdicts>` replays the ranking. Judge images: `judge-view/` (not
committed; rebuilt with `pairs.py`).

| Round | Candidates | Judge | Images | Swap-inconsistent pairs | Result |
|---|---|---|---|---|---|
| Assembler r0, seed pick | 2 seeds x 6 directions | sonnet | 12 | 0/6 | A1-1, A2-1, A3-1, A4-2, A5-2, A6-2 |
| Assembler r1, round robin + anchor (r4 B4) | 6 + anchor | sonnet | 42 | 0/21 | A1 > A4 > A5 > A3 > A2 > A6 > anchor |
| Assembler r1, same images | 6 + anchor | opus | 42 | 0/21 | A1 > A5 > A4 > A2 > A6 > A3 > anchor |
| Items, round robin | I1, I2, I3 | sonnet | 6 | 0/3 | I1 > I3 > I2 |

Finalists: Assembler A1, A4, A5 (both judges' top 3); items I1, I3.

Caveats, to fix in the next run of the loop:
- The sonnet r1 judge admitted scoring each concept once and deriving the pairs, which is absolute scoring in
  disguise. The opus r1 judge wrote mirrored reasons for both orders: in one context it recognised the
  duplicate pair. Zero inconsistency is therefore not evidence of low position bias. Fix: one judge context per
  order (or per pair batch without duplicates).
- The anchor (r4 B4, a Smelter) lost every pair because the criteria are Assembler-specific. A same-subject
  anchor is needed; there is none yet.
- All judges are Claude models; the icon painters were opus too (self-preference risk on items is reduced by
  the sonnet judge, not removed).
