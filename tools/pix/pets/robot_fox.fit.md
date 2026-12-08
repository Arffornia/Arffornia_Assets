# Ember, the robot fox (pet, walker): fit sheet

Rebuilt through the model phases (`docs/MODEL-PHASES.md`); progress in `robot_fox.phases.json`.

| Field | Value |
|---|---|
| Size | chibi: a 10 x 6 x 4 head (cheek ruffs to 14 px wide) over a short pear body (5 px chest, 7 px hips), split by a 4 px collar; wedge snout; ears tapered fins (4, 2, 1 px) with an inner fin, splayed 10°, to 19.5 px; a three-mass brush tail to one side, to z 10.5 |
| Face | P3 work: teal lens eyes with a highlight, dark lids on the brow ridge, cream mask, nose on the snout tip |
| Gait | trot: diagonal pairs, duty 0.6. Nominal speed 16 px/s for one 0.2 s cycle; the mod scales playback by actual speed / 16. The short stride lets short legs stand nearly straight and still reach |
| Legs | thigh 1.5 px + boot 1.5 px, hip at 2.75 px, knees back; front legs 3 px apart under the chest, hind legs under haunch pads. Keyframes from two-link IK (`tools/wardrobe/gait.mjs`) |
| Follow states | `idle` 4 s (looks around, blinks, ear flick, tail sway), `walk`, `happy` 2 s (head tilt, squint, fast wag) |
| Ability | `night_vision`, amplifier 0, while Ember is out: a fox hunts at dusk |
| Budget | 14 animated bones of 16 (warning above 80%), 41 elements |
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
- 2026-12-08 P1 reopened by the coordinator for 2 more loops (`--extend 2`) with explicit shape rules (two masses
  with a neck notch, pear body, plump three-mass tail, splayed fin ears, wedge snout, front legs together, haunches):
  5, 6. **Blocked again.** Met: the front reads as a chibi fox, the back silhouette matches the concept, the ears are
  fins. Open: from the side the body is an upright column with no rounded rump or haunch mass; the tail base reads
  as a crate from the back three-quarter; the snout and inner ear step barely show from the front. Next step proposed:
  a human blockout in Blockbench from `out/pet/robot_fox/P1/robot_fox.bbmodel`.
