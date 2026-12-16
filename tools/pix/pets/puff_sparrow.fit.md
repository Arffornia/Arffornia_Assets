# Pip, the puffball sparrow (pet, flier): fit sheet

| Field | Value |
|---|---|
| Size | an egg 9 px wide at the belly: teal skirt (5 px), two crossed-box tiers (9 then 8 px), a two-step dome (6, 4 px), 9 px tall; two legs on three-toed feet pointing forward, toes at y 4; wings hinged at the belly and held out 40° with a stepped tip; a hip satchel with a teal jar; antenna leaning 15° with a plus tip, to 19 px |
| Flight | hovers at the owner's shoulder; `hover` is prismatic y and only rises (0 to 0.8 px) so the feet keep 4 px of ground clearance in every pose |
| Follow states | `idle` 2 s (bob, blink, wing flutter, antenna sway), `twirl` 1.5 s (one turn about y on a free joint, fast wingbeats) |
| Ability | `slow_falling`, amplifier 0, cooldown 20 s: a bird glides |
| Budget | 6 animated bones, 30 elements. Wing joints ±85°: the 40° rest plus the 35° twirl wingbeat reaches 75° |

Checks: pass 1 failures were a twirl pivot in the air (now a free joint with a reason), 3.5 px clearance, and the
eyes reading as sunglasses. Review pass 1 (6/10): cube silhouette, brow over the eyes, no teal. Pass 2 (4/10): an extra top tier made an onion
dome and z-fought with the body top; removed. Now: crossed-box ball with one crown, 2x2 eyes with catchlights under
the cap line, a teal ring, forward brass feet, a tail tab and two-row wings.
- 2026-12-09 P1 reopened (`--extend 2`): two legs on three-toed feet, an egg body (9 px belly, two-step dome), wings
  hinged at the belly and held out, a hip satchel with its teal jar. Reviewer: 6, then 6. **Blocked again.** Met: the
  feet, the satchel, overall proportions. Open: the sides are still straight (widest mid-height, no inset under the
  belly), the wings read as raised arms, the side profile steps in like a pyramid.
- 2026-12-09 Brian, in the 3D viewer: "almost perfect", keep the shape. P1 and P2 passed on his verdict. P3 paint:
  orange hood down the sides and back, darker brass feet, a riveted back panel, grain.
  Reviewer: 5, then 6. Stopped after 2 loops. Open: the front is still cream below the eye line, the eyes read as
  goggles, the grain is blotchy, the brass needs a 3-step ramp. (Face items closed on 2026-12-16 below.)
- 2026-12-16 Face fix after the owner read the face as frowning: the dark beak bar and the eye rings are gone, the
  orange hood runs down past the eyes, the eyes are warm-dark with catchlights in the outer corners. Evaluator 7/10.
  The antenna tip's second bar sits at z +-0.51, so the 2 `zfight` warnings are gone (0 errors, 0 warnings).
  **Awaiting owner confirmation of the face fix.** The shape stays as approved on 2026-12-09.
