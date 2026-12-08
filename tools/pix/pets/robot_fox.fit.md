# Ember, the robot fox (pet, walker): fit sheet

| Field | Value |
|---|---|
| Size | 7 x 5 x 7 px body, a stepped head (8 x 6 x 4 core, narrower crown, brow ridge, inset jaw and nape, cheek ruffs to 14 px wide) with a 2 px snout, ears to 18 px |
| Face | hand-drawn grid (`FACE`, `LENS` in the model): 3 x 4 teal lenses with a highlight, dark lids on the brow ridge, a darker blaze down the middle, cream mask, dark nose on the snout tip |
| Gait | trot: diagonal pairs, duty 0.6. Nominal speed 16 px/s for one 0.4 s cycle; the mod scales playback by actual speed / 16 |
| Legs | thigh 2 px + shin 2.5 px, hip at 4 px, knees back, 3 px thighs and 4 px gunmetal boots with brass cuffs. Keyframes from two-link IK (`tools/wardrobe/gait.mjs`) |
| Follow states | `idle` 4 s (looks around, blinks, ear flick, tail sway), `walk`, `happy` 2 s (head tilt, squint, fast wag) |
| Ability | `night_vision`, amplifier 0, while Ember is out: a fox hunts at dusk |
| Budget | 14 animated bones of 16 (warning above 80%), 40 elements |

Checks: the envelope bounds the happy pose: the neck tilt is 8° and the ear wave 3° so the ears stay inside x ±8, and
the tail wags by roll (z) so its depth never passes z 9.

Art passes 2026-12-08 (fresh reviewer each pass, given the concept, our renders and two benchmark pets): 4, 5, 5, 4
out of 10. The front view reads as the concept (face, snout, cheeks, ears with brass caps); the side and back views
stay below the references: the head dominates a short body, and the tail is a stack of boxes rather than a curved
brush. Reviewers disagreed on texture (pass 1 asked for fur noise, pass 2 for two clean tones); the texture is clean
form shading (lit top rows, darker edges and bottom rows) plus designed marks, at variation 0.41.

Head pass after Brian's review (head too big, too flat and square): about 15% smaller, stepped silhouette, drawn
fur marks on the sides and a blaze over the crown. Reviewer: 5/10, better than the previous version but the side and
back views still read boxy; the tail and the capped ears are the next defects.
