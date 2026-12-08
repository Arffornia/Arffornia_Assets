# Bip, the cargo drone (pet, flier): fit sheet

| Field | Value |
|---|---|
| Size | 16 px rotor span, 10 px tall with its antenna |
| Flight | `gait.flies`: no feet; 4 px ground clearance in the model, the follower holds it at shoulder height (about 22 px) |
| Motion | `idle` 2 s: hover bob ±0.5 px, the eye glances left and right, the antenna sways, rotors 4 turns per second, opposite pairs counter-rotating. `curious` 2 s: the visor lifts, the eye looks side to side, faster bob |
| Dangles | none (the hanging crate of v1 was cut after review: it was extra story and hid the body) |
| Ability | `magnet`: pulls dropped items within 3 blocks to the owner, once a second. A cargo drone fetches loose cargo |
| Follow | stays 2 to 3 blocks behind the shoulder, banks into turns (mod side) |

Checks: loop 3 passed. Loop 1: the crate kept swinging 1.75 s after a sprint stop (damping 6 raised to 8). Loop 2: 3.9 px clearance (lifted 1 px).
