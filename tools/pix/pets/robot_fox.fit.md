# Ember, the robot fox (pet, walker): fit sheet

| Field | Value |
|---|---|
| Size | 7 x 5 x 7 px body, a 10 x 8 x 6 px head (chibi, as big as the body) with a 2 px snout and cheek ruffs, ears to 19 px |
| Face | hand-drawn grid (`FACE`, `LENS` in the model): 3 x 4 teal lenses with a highlight, dark lids, cream cheeks, dark nose on the snout tip |
| Gait | trot: diagonal pairs, duty 0.6. Nominal speed 16 px/s for one 0.4 s cycle; the mod scales playback by actual speed / 16 |
| Legs | thigh 2 px + shin 2.5 px, hip at 4 px, knees back, 3 px thighs and 4 px gunmetal boots with brass cuffs. Keyframes from two-link IK (`tools/wardrobe/gait.mjs`) |
| Follow states | `idle` 4 s (looks around, blinks, ear flick, tail sway), `walk`, `happy` 2 s (head tilt, squint, fast wag) |
| Ability | `night_vision`, amplifier 0, while Ember is out: a fox hunts at dusk |
| Budget | 14 animated bones of 16 (warning above 80%), 36 elements |

Checks: the envelope bounds the happy pose: the neck tilt is 8° and the ear wave 3° so the ears stay inside x ±8, and
the tail wags by roll (z) so its depth never passes z 9.

Art passes 2026-12-08 (fresh reviewer each pass, given the concept, our renders and two benchmark pets): 4, 5, 5, 4
out of 10. The front view reads as the concept (face, snout, cheeks, ears with brass caps); the side and back views
stay below the references: the head dominates a short body, and the tail is a stack of boxes rather than a curved
brush. Reviewers disagreed on texture (pass 1 asked for fur noise, pass 2 for two clean tones); the texture is clean
form shading (lit top rows, darker edges and bottom rows) plus designed marks, at variation 0.41.
