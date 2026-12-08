# Pip, the puffball sparrow (pet, flier): fit sheet

| Field | Value |
|---|---|
| Size | body stepped 6-8-6-4 px (teal ring, crossed-box core, cap tier, crown), 9 px tall; stubby legs on two forward toes each, toes at y 4; wings hinged at the shoulder and held out 20°; antenna leaning 15° with a plus tip, to 19 px |
| Flight | hovers at the owner's shoulder; `hover` is prismatic y and only rises (0 to 0.8 px) so the feet keep 4 px of ground clearance in every pose |
| Follow states | `idle` 2 s (bob, blink, wing flutter, antenna sway), `twirl` 1.5 s (one turn about y on a free joint, fast wingbeats) |
| Ability | `slow_falling`, amplifier 0, cooldown 20 s: a bird glides |
| Budget | 6 animated bones |

Checks: pass 1 failures were a twirl pivot in the air (now a free joint with a reason), 3.5 px clearance, and the
eyes reading as sunglasses. Review pass 1 (6/10): cube silhouette, brow over the eyes, no teal. Pass 2 (4/10): an extra top tier made an onion
dome and z-fought with the body top; removed. Now: crossed-box ball with one crown, 2x2 eyes with catchlights under
the cap line, a teal ring, forward brass feet, a tail tab and two-row wings.
