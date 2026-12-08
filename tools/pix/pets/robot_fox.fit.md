# Ember, the robot fox (pet, walker): fit sheet

Rebuilt through the model phases (`docs/MODEL-PHASES.md`); progress in `robot_fox.phases.json`.

| Field | Value |
|---|---|
| Size | body 7 x 6 x 5 px (three crossed boxes, an octagon from the side and the back) with an upright chest under the head; head 9 x 6 x 5 with crown, nape, brow ridge, a 2.5 px snout and cheek ruffs to 13 px wide; ears 3-tier fins to 19.5 px; brush tail offset 2 px to one side, to z 10 |
| Face | P3 work: teal lens eyes with a highlight, dark lids on the brow ridge, cream mask, nose on the snout tip |
| Gait | trot: diagonal pairs, duty 0.6. Nominal speed 16 px/s for one 0.3 s cycle; the mod scales playback by actual speed / 16. The short cycle lets the hip sit at 4.25 px so the legs stand nearly straight and still reach |
| Legs | thigh 2 px + shin 2.5 px, knees back, 3 px thighs, 4 px gunmetal boots. Keyframes from two-link IK (`tools/wardrobe/gait.mjs`) |
| Follow states | `idle` 4 s (looks around, blinks, ear flick, tail sway), `walk`, `happy` 2 s (head tilt, squint, fast wag) |
| Ability | `night_vision`, amplifier 0, while Ember is out: a fox hunts at dusk |
| Budget | 14 animated bones of 16 (warning above 80%), 46 elements |
| Envelope | pet z max widened from 9 to 11 (rules.json `$pet`): a brush tail that reads as a curve from the side needs depth behind the rump |

Physics (machine lint applied by the phase runner): hip and ear-hinge seats are declared in `meta.lint.allow`. The fox
stands: connected, centre of mass inside its four feet (the first rebuild failed `stability` with the big head ahead
of the front feet; the front legs moved under the chest and the tail counterweights it).

## History

- 2026-12-08 v3 art passes (before the phases): 4, 5, 5, 4, then 5/10 after Brian's head review. Front view fine;
  side and back boxy, tail a column, ears like cones, head too deep.
- 2026-12-08 phases, P1 blockout (clay), fresh reviewer each loop: 5, 6, 6. **Blocked after 3 loops.** Fixed on the
  way: tail column (now a brush sweeping back and up, offset so the head shows from the back), cone ears (now fins),
  deep head, plank body (upright chest, straighter legs). Still open at loop 3: from the front head and body are one
  slab of the same width; the tail is a stepped chain rather than a plump brush; the back is still a bit long.
