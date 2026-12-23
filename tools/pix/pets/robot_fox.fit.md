# Ember, the robot fox (pet, walker): fit sheet

Rebuilt through the model phases (`docs/MODEL-PHASES.md`); progress in `robot_fox.phases.json`.

| Field | Value |
|---|---|
| Size | chibi: an 8 x 5 x 5.5 head, flat on top (crossed boxes, then a 6 px crown slab; cheek ruffs to 11 px wide) over a short pear body (5 px chest, 7 px hips, haunches over the hind feet), split by a 5 px collar; a flat-topped head with square ears (Face row); a brush tail rising from the top of the rump, widest in the middle, to z 9.5 |
| Face | head D, picked by Brian on 2026-12-09 out of four: a flat vanilla-fox face, no dome, a boxy low muzzle with a dark nose, 1x2 dark eyes with a highlight (flush, never lens cubes), square ears splayed 5° with the inner ear painted in |
| Gait | trot: diagonal pairs, duty 0.6. Nominal speed 16 px/s for one 0.2 s cycle; the mod scales playback by actual speed / 16. The short stride lets short legs stand nearly straight and still reach |
| Legs | thigh 1.5 px + boot 1.5 px, hip at 2.8 px (the most that still reaches the 1.92 px stride: sqrt(9 - 0.96²) = 2.84), knees back; front legs 3 px apart under the chest, hind legs under haunch pads. Keyframes from two-link IK (`tools/wardrobe/gait.mjs`) |
| Follow states | `idle` 4 s (looks around, blinks, ear flick, tail sway), `walk`, `happy` 2 s (head tilt, squint, fast wag) |
| Ability | `night_vision`, amplifier 0, while Ember is out: a fox hunts at dusk |
| Budget | 14 animated bones of 16 (warning above 80%), 43 elements |
| Envelope | pet z max widened from 9 to 11 (rules.json `$pet`): a brush tail that reads as a curve from the side needs depth behind the rump |

Physics (machine lint applied by the phase runner): hip seats are declared in `meta.lint.allow`; the ear roots now sit less than 1 px into the dome, so they need no waiver. The fox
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
- 2026-12-09 Brian: the head is too big, too flat and square on top. He does not model by hand: agents own the model.
  P1 reopened (`--extend 2`): head cut from 10 to 8 px wide (ruffs 14 to 10), domed skull, deeper collar,
  straighter legs, tail root raised. Reviewer: 6, then 5. **Blocked again.** Met: head size and chibi ratio, the
  snout wedge from the side. Open: the skull still reads flat between the ears, the tail climbs to ear height and
  hides the head from behind, the chest is a thin column under the jaw from the side.
- 2026-12-09 Brian, in the 3D viewer: likes the body and the tail; the head is really ugly, the eyes huge and bulging.
  Four head variants (`HEAD_VARIANTS` in robot_fox.mjs). One evaluator ranking: B 6, D 5, A 4, C 4 (none at 7); it
  said build on B and taper the ears with the inner ear painted in. Fixes applied after the ranking: same-side eye
  highlights (B), smaller nose and a bead highlight (A), thinner visor and a cream muzzle (C), no stray mask texels
  (D), inner-ear cubes replaced by paint, ears 0.5 px taller. Waiting for Brian's pick.
- 2026-12-09 Brian picked head D; the other three heads and the build-time switch are gone. P1 and P2 passed on his
  verdict (he likes the body and the tail). P3: deeper orange (sig base 4.1, tone 5 is the saturated one), brass knee
  bands, haunches offset 0.01 px from the hind thighs (coplanar faces flickered).
  Then a collar stud, a flank seam with rivets, a keyhole, flatter fur and a softer nose. Reviewer: 5, then 5.
  Stopped after 2 loops. Open: it reads as a plush, not clockwork (wants brass ear rims, leg cuffs, shoulder plates
  and one teal gem), blotchy clusters on the back, a violet nose and a grey-beige bib.
- 2026-12-16 Owner approved the fox as is, unconditionally. The "Open" notes above (plush look, blotchy back, nose and
  bib tones) are closed by that approval, not fixed. P3 passes.
