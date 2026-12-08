# Twin-Tank Jetpack (back): fit sheet

| Field | Value |
|---|---|
| Slot, anchor | back, follows the body part; root `back_root` at the body pivot [0, 24, 0] |
| Envelope | pad on the jacket layer (z 2), tanks to z 6.5, gauge to z 8; y 12 to 22 |
| Why nothing above y 22 | looking up, the head sweeps the region behind the neck |
| Why nothing below y 12 | sprinting legs swing back 80° and reach z 14 behind the hips: anything hanging there (the concept's flames) clips. The flames are 1 px pilot flames inside the nozzle bells instead |
| Width | tanks 3 px wide at x 0.5 to 3.5 with a 1 px gap: in the `arms_back` pose a 4 px wide tank clips 1 px into the arm |
| Motion | `idle` 0.75 s: the two pilot flames flicker (free joints, `light`, scale only) |
| Dangles | none |

Checks: pass 1 failures were a sub-pixel gauge needle (now painted), a flame below the envelope and the leg sweep
(above). Review pass 1 (4/10): tanks too small, gauge off-centre, noisy band. Tanks now run the
full height with brass collars and 2 px gunmetal nozzles, a 1 px band, and a 4x4 gauge centred on a brass crossbar. Pass 2 (4/10): the tanks merged into one lump, so they are 3 px with a 1 px gap again, and the dial lost its red texel (it read as an eye).
