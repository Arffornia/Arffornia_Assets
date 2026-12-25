# Particle detector: process sheet

Spec 039 in docs. The shape and the idea are those of concept B: two jaws face each other and close on a crystal.
Footprint 7 x 5, 5 high. The beam runs along x, in the middle of the third block. The front is south.

| Step | What happens | Real-world basis | Part in the model | Animation |
|---|---|---|---|---|
| Beam in, beam out | The beam crosses the gap | vacuum tube, flange | `mouth_*`, one on each end | the violet bar between the jaws |
| Load | A wafer stands on a fork | target holder | `fork`, `wafer`, in the slot of the plinth | it rises by half a block |
| Close | The jaws come to the beam only when it is safe | LHCb VELO: two halves that close on the beam | `jaw_*` on rails, moved by a screw with a left and a right thread | screw turns, jaws slide by 8 px |
| Steer | Copper coils in an iron frame bend the tracks | dipole magnet | `coil_*`, `yoke_*`, fixed | none |
| Hit | The wafer is hit in the open | ion implantation, tracks of a collision | `spark`, `burst`, `burst_big`, `wafer_lit` | three hits, one each second: small when too weak, coloured when right, long and hot when too strong |
| Read | The jaw on the wrong side lights up | hit pattern of a tracker | `hit_e`, `hit_w` | clips `too_weak` and `too_strong` |
| Say | The desk and the four heads show one sign | status display | `say_run`, `say_weak`, `say_strong`, `say_gold` | dash, ring, lower half, three bars, diamond |
| Cool | Water through the coils, air through the frame | water-cooled magnet | `cool_*`, `fan_*` | the fans turn |

Checks: the wafer is visible from the front and from both corners. Every movement has a cause: motor in the plinth, screw, nut,
jaw. Cables of the jaw slide in sleeves in the frame, so none stretches. Magnet and jaws are apart, as the coils weigh too much to move.
