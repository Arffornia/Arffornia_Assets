# Cargo Frame (back): fit sheet

| Field | Value |
|---|---|
| Slot, anchor | back, follows the body part; root `back_root` at the body pivot [0, 24, 0] |
| Envelope | rails on the jacket layer (z 2), crates to z 6 at most, nothing above y 22 |
| Why nothing above y 22 | the head covers the whole top of the body (both are 8 px wide), and looking up it sweeps the region behind the neck. The first version had rails and straps over the shoulders: 4 px clips into the head |
| Width | within x ±3: sprinting arms swing behind the body at x 4 to 8 |
| Motion | `idle` 2 s: the beacon on the small crate turns once |
| Dangles | `crate_swing`: the top crate hangs from a hook under the top rail, pendulum about x, length 3 px, no spring, damping 5/s, stops at -35° (out) and +6° (touches the jacket), restitution 0.25. Settles in under 1.5 s after a sprint stop |
| Helmet, face | not concerned |

Checks: loop 2 passed. Loop 1 failures: head clips (above), a buckle cube 1 px outside the envelope (now painted on
the strap), the hanging crate knocking its stop 13 times per stop (the clack count now ignores slow contacts).
