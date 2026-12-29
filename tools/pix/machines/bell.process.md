# Settling vat ("la cloche"): process sheet

One loop of 8 s. Two jobs in the same copper vat: cook under pressure (bones or bark into liquor), then boil brine down to salt.

| Step | Time | What the player sees | Part |
|---|---|---|---|
| Heat | all | fire in the Firebox under the vat; its flue heats the boiler and goes to the chimney | `port_fire`, `boiler`, `chimney` |
| Load | | raw material in on the left, brine in on the right | `port_in`, `port_brine` |
| Cook | 0.3 to 2.8 s | the bell is down and bolted; vapour lifts the weighted lever and leaves under its cap | `weight`, `bolts_front` |
| Tap | 1.4 to 3 s | liquor runs from the tap, over the steam main, into the trough on the exit | `pour` |
| Steam in | 3 to 4.7 s | the bolt slides out, the hand wheel turns, the gauge drops: steam goes along the copper main into both rams and lifts the bell | `steam_valve`, `main`, `branch`, `bell` |
| Product | 3.7 to 5.5 s | the set cake comes through the curtain and slides down | `out_item` |
| Boil down | 4.5 to 6 s | the brine sinks and the salt on the bottom shows | `bath` |
| Steam out | 6.15 to 7.4 s | the bell comes down by its weight and pushes the steam out of the rams: on the right through a short copper pipe and a lid that opens, on the left into the chimney | `spent_run`, `spent`, `draught` |
| Close | 7.5 to 7.85 s | the lid drops shut, the bolt slides in | `spent_lid`, `bolts_front` |
