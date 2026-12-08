# Ember, the robot fox (pet, walker): fit sheet

| Field | Value |
|---|---|
| Size | 5 x 7 px body, an 8 x 6 px head (chibi), stepped ears to 13 px: about a fox kit |
| Gait | trot: diagonal pairs, duty 0.6. Nominal speed 16 px/s for one 0.4 s cycle; the mod scales playback by actual speed / 16 |
| Legs | thigh 2 px + shin 2.5 px, hip at 4 px, knees back. Keyframes from two-link IK (`tools/wardrobe/gait.mjs`) |
| Follow states | `idle` 4 s (looks around, blinks, ear flick, tail sway, the wind-up key turns), `walk`, `happy` 2 s (head tilt, squint, fast wag) |
| Ability | `night_vision`, amplifier 0, while Ember is out: a fox hunts at dusk |
| Budget | 15 animated bones of 16 (warning above 80%) |

Checks: pass 1 failures were a half-pixel muzzle, shin limits, feet dipping below ground and the head leaving the
envelope during its yaw. Review pass 1 (4/10): ears read as antennae, the head floated, fur flecks read as noise.
Ears are now 2 px deep, the head sits 1 px lower on a cream chest bib, fur is clean bands with a lit rim, and a brass
wind-up key on the back carries the clockwork theme. Pass 2 (6/10): the key
bow now faces sideways so it reads in profile, the tail tip and muzzle use mid ivory tones instead of the brightest.
