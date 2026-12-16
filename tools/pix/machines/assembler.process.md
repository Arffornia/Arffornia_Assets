# Assembler process sheet (spec 028, P0)

Footprint 3 wide x 2 deep x 3 high. Front I K O, back D F C, top frame of iron bars.

| Step | What happens | Real-world basis | Part in the model | Animation |
|---|---|---|---|---|
| Power in | coal burns in the firebox (drive cell D, back left); or FE port, or Create shaft coupling | Newcomen's engine; line-shaft manufactories | firebox block: brick, iron door, short chimney, its own material | door glow flickers, square smoke puffs |
| Transmit | rotation rises to the top frame and turns the line shaft | 19th c. workshop line shafts | overhead shaft on bearings, bevel gears or cams down to each station (no belts) | shaft turns, cams lift |
| Load | parts arrive at the input port I (front left) | tray or hopper | input tray, wood and iron | item appears in the tray |
| Station 1 | the part is dipped in warm wood tar fed from F (back middle) | Stockholm tar dipping | open tar tank, copper inlet flange; brick firewall between it and the firebox | dip arm lowers, tar drips |
| Station 2 | parts are riveted or pressed together | riveting press, drop press, trip hammer | press head over an anvil, front middle above the controller | head strokes |
| Station 3 | finished part slides from the bench into the chute | finishing bench | bench and chute | part slides |
| Output | part leaves at O (front right) | chute | output collar | item exits |
| Byproduct | smoke only | | chimney | smoke |

Checks: material path I to O visible from the front three-quarter view; power from a separate block; tar never
touches fire; nothing turns without a link to the drive. Concept directions: `concepts/spec028/brief.md`.
