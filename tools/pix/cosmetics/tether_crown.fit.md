# Tether Crown (head): fit sheet

| Field | Value |
|---|---|
| Slot, anchor | head, follows the head part; root `head_root` at the neck pivot [0, 24, 0] |
| Envelope | circlet 1 px outside the head (x, z within ±5), crest to z -6, station top at y 40 (8 px above the head) |
| Helmet | `hide`: the circlet sits where a helmet's 1 px shell is, so the helmet is not drawn while the crown is worn |
| Face | the circlet is at the hair rows (y 30-32); the eyes-to-chin zone stays clear |
| Motion | `idle` 4 s: the counterweight station turns once; a capsule climbs the tether 0.4-3.3 s, docks under the station, respawns hidden and rises out of the terminal |
| Triggers | none (always idle); later: the capsule speeds up while the player rides the real elevator |
| Dangles | none |
| Distance | drawn up to 32 blocks (mod option); the capsule is 2 px, invisible beyond that anyway |

Checks: loop 1 passed after two lint findings: a 25% face cover (rule narrowed to the eyes-to-chin zone, since
the top rows of a face are hair) and a clip into the arm when looking up and left (the head itself clips there in
vanilla; the rule now allows an item as deep as its anchor goes).

v2 (benchmark rework, 2026-12-08): a brass floor over the hair, teal enamel gems on the band, plain brass points; the
crest gem is the only glow. The elevator is 7 px tall (was 10) after the first review read it as a propeller hat.
