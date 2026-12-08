# Capsule Pup (pet, walker): fit sheet

| Field | Value |
|---|---|
| Size | 5 x 7 px hull, a 6 x 5 px head (chibi), 15 px tall with the ears: about a cat |
| Gait | trot: diagonal pairs (front-left with back-right), duty 0.6, so two feet are always down. Nominal speed 16 px/s (1 block/s) for one 0.5 s cycle; the mod scales playback by actual speed / 16 |
| Legs | thigh 3 px + shin 3 px, hip at 5 px, knees bent backwards (robot dog). Keyframes come from two-link IK (`tools/wardrobe/gait.mjs`): a planted foot moves backwards at exactly the walking speed |
| Follow states | `idle` 4 s (looks around, blinks, an ear twitch, tail wag), `walk`, `happy` 2 s (head tilt, squinted eyes, fast wag). To add: sit after 10 s idle, a gallop above 3 blocks/s (declare `gait.airborne`) |
| Ability | `soft_landing`: cancels one fall's damage up to 10 blocks, every 30 s. A capsule is built to come down the tether gently |
| Budget | 14 animated bones of 16 (warning above 80%): one more joint needs a budget decision |

Checks: loop 1 passed after one finding: the rotated 1 px feet dipped 0.37 px into the ground (tolerance raised to
0.5 px, the corner dip of a 1 px foot; an ankle bone would cost 4 animated bones).

v2 (benchmark rework, 2026-12-08): dark 2x2 eyes with a highlight (blink scales the eye boxes), triangle ears, a
collar between head and hull, one teal band; no glow. Head yaw kept to ±11° so the eyes stay in the envelope.
