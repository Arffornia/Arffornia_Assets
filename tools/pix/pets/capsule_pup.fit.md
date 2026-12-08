# Capsule Pup (pet, walker): fit sheet

| Field | Value |
|---|---|
| Size | 4 x 7 px hull, head 3 px, 10 px tall with the antenna: about a cat |
| Gait | trot: diagonal pairs (front-left with back-right), duty 0.6, so two feet are always down. Nominal speed 16 px/s (1 block/s) for one 0.5 s cycle; the mod scales playback by actual speed / 16 |
| Legs | thigh 3 px + shin 3 px, hip at 5 px, knees bent backwards (robot dog). Keyframes come from two-link IK (`tools/wardrobe/gait.mjs`): a planted foot moves backwards at exactly the walking speed |
| Follow states | idle (head nod, antenna and tail wag), walk. To add: sit after 10 s idle, a gallop above 3 blocks/s (declare `gait.airborne`) |
| Ability | `soft_landing`: cancels one fall's damage up to 10 blocks, every 30 s. A capsule is built to come down the tether gently |
| Budget | 11 animated bones of 12: one more joint needs a budget decision |

Checks: loop 1 passed after one finding: the rotated 1 px feet dipped 0.37 px into the ground (tolerance raised to
0.5 px, the corner dip of a 1 px foot; an ankle bone would cost 4 animated bones).
