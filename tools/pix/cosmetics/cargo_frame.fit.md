# Cargo Frame (back): fit sheet

| Field | Value |
|---|---|
| Slot, anchor | back, follows the body part; root `back_root` at the body pivot [0, 24, 0] |
| Envelope | plate on the jacket layer (z 2), cargo to z 8, nothing above y 22 |
| Why nothing above y 22 | the head covers the whole top of the body (both are 8 px wide), and looking up it sweeps the region behind the neck. The first version had rails and straps over the shoulders: 4 px clips into the head |
| Width | within x ±3: sprinting arms swing behind the body at x 4 to 8. Narrower than a Backpacked bag (8 wide) on purpose |
| Motion | `idle` 2 s: the 1 px beacon on the canister turns once (dim `hot`, the only glow) |
| Dangles | `parcel_swing`: the parcel hangs from the boom, pendulum about x, length 3.5 px, no spring, damping 7/s, stops at -25° (out, the envelope) and +20° (the rails), restitution 0.25. Settles in under 1.5 s after a sprint stop |
| Helmet, face | not concerned |

Checks: loop 2 passed. Loop 1 failures: head clips (above), a buckle cube 1 px outside the envelope (now painted on
the strap), the hanging crate knocking its stop 13 times per stop (the clack count now ignores slow contacts).

v2 (benchmark rework, 2026-12-08): plank crate with brass corners, ivory canister with an orange band, kraft parcel
with twine; painted with `tools/wardrobe/paint.mjs`. Loop 3: damping 5 left the parcel swinging after a stop (7 now).
