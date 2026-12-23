# Predicted owner picks (round `vessel-press`)

Written 2026-12-22 by the agent that made the models, before any tournament result.

| Machine | First | Second | Why |
|---|---|---|---|
| Vessel | V4 Tilting kettle | V2 Crane | He picks processes you can follow with your eyes (lava runnel, crucible carousel) and likes a big gear on a small one. V4 pours in front of the player and is geared. V2 shows the bones themselves. Risk: V4 has the Smelter's footprint. |
| Press | P3 Flywheel | P5 Turret | A big toothed wheel turning all the time reads from far, and he liked the pinion and gear drives of the forge line. P5 echoes the crucible carousel he picked (r4). Risk: P3 hides part of the knee behind its back head. |

Owner's pick: _pending_. Hit rate: fill in when he answers, and add the pairs to agent-kit
`evals/judge-pairs/owner-verdicts.json`.

## After the tournament (2026-12-22, same agent)

Blind pairs, both orders, 20 calls per round. Ranks in `tourney/*/rank-*.txt`; job images are not committed.

| Round | Judge | Ranking | Order flips |
|---|---|---|---|
| vessel | opus | V3, V2, V1, then V4 = V5 | 1/10 |
| vessel | sonnet | V3, V2, V1, V4, V5 | 2/10 |
| press-r1 | opus | P1 = P2, P3, P5, P4 | 3/10, not trusted |
| press-r2 | opus | P1, P2, then P3 = P5 | 1/10 |
| press-r2 | sonnet | P1 = P2, P3, P5, P4 | 4/10, not trusted |

Limits:
- Calibration (opus only): 8/10 owner pairs, exactly the 80% gate, 95% CI 49-94%. Six of the ten pairs share one winner
  and none shows this kind of model. Sonnet is not calibrated.
- press-r2 is not independent of r1: P3 and P5 were reworked from the r1 judges' remarks, and every press got a rack of
  finished plates. P1 and P2 led both rounds.
- Third place of the press (P3 over P5) is not separated: opus ties them. P3 is kept as the most different from P1 and P2.
- Changed after the judging, so not seen by the judges: V1's strip frames and hero moment, V3's lead screw (thicker, iron,
  slower), P3's framing, and P5's ram, which touched the plate in press-r1 but stopped 1.4 to 2.3 px short of it in press-r2, after my rework.

Finalists: V3, V2, V1 and P1, P2, P3. My first vessel prediction, V4, is not among them, so it counts as a miss unless the
owner asks for V4. Second prediction, among the finalists only: vessel V2, press P3. The judges' favourites are V3 and P1.
