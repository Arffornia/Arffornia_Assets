# Bip, the cargo drone (pet, flier): fit sheet

| Field | Value |
|---|---|
| Size | 13 px rotor span, 8 px tall with its crate |
| Flight | `gait.flies`: no feet; 4 px ground clearance in the model, the follower holds it at shoulder height (about 22 px) |
| Motion | `idle` 1 s: hover bob ±0.5 px, rotors 4 turns per second, opposite pairs counter-rotating |
| Dangles | `crate_line`: the crate on a 1 px line, pendulum about x, length 2.5 px, spring 30/s², damping 8/s, stops ±30°. Swings back when Bip starts, forward when it stops |
| Ability | `magnet`: pulls dropped items within 3 blocks to the owner, once a second. A cargo drone fetches loose cargo |
| Follow | stays 2 to 3 blocks behind the shoulder, banks into turns (mod side) |

Checks: loop 2 passed. Loop 1: the crate kept swinging 1.75 s after a sprint stop (damping 6 raised to 8).
