# Space Elevator tower, second round: brief

Source: Arffornia/ops#30 (lot E, R33 and R38) with the owner's comments of 2026-12-23. Scope: the tower and its launch.
The screen is a separate job. These are concepts to choose from on images, not the final mod asset.

## Today's tower
Built in code by `tools/pix/machines/space_elevator.mjs`: 19 x 19 blocks, 55 high. Four clad legs, a deck at 16 blocks,
a loading bay under it, a lift core between the two, then a thin lattice mast with twelve hoops and a small capsule
on rails. The mod reads the same model and derives its collision cells from it.

## What stays
- The four legs and the lower trunk (R32, validated). Every concept takes them unchanged from today's model, bone by bone:
  legs, foot pads, lift core, deck, loading bay, the two conveyor lines with their ports.
- The livery: white panels, graphite, signal orange, copper where current flows.

## What he disliked, and the answer
| His words | Answer in every concept |
|---|---|
| Rings look cheap | No decorative ring. A band is there only if it holds, guides or carries current |
| The top is too thin | A heavy top that says how the launch works |
| Feet badly tied to the ground | Cast footing under each foot, anchor straps and bolts, ground beams between the four |
| Flat cabin | A vehicle with volume, windows, belts and its own drive |
| Useless, frozen portal | Removed. The freight path takes its place |
| Launch disappointing | Lightning, light, smoke, and the load really leaves, far up |

## Where the player delivers
The front edge of the footprint: a raised dock with today's console and a rail cart full of crates. At launch the cart
rolls into the bay, a freight pod goes up the lift core, and the vehicle leaves with it. Conveyors still feed the side ports.

## What moves
The cart, the freight pod, the drive of each concept, the vehicle, and the vehicle's return at the end.
Every movement has a visible part that causes it, every flash comes from something drawn as its source.

## Three grades of launch
Same machine, same order of events. The grade changes the charge time, the speed and the amount of light and smoke.

| Clip | When | Length |
|---|---|---|
| `launch` | ordinary delivery | 5 to 9 s |
| `launch_goal` | hard goal | 8 to 12 s |
| `launch_stage` | a stage opens | 13 to 17 s |

Seen by the team and by players nearby, never server-wide. Each clip ends with the vehicle back in its idle place. The
fork's capacitor weights, the ribbon's clamp arms and rollers end a little off it and need a short blend.

## The four concepts
| | Silhouette | Top | Vehicle | How it launches |
|---|---|---|---|---|
| C1 Lightning fork | two giant prongs | claws and copper electrodes | dart with copper shoes | capacitors on the ground discharge into the rails |
| C2 Great wheel | a wheel and a guide tower | open muzzle | capsule held by a claw | the wheel lets it go at full speed |
| C3 Ribbon | a flower on a trunk, a line into the sky | eight clamp arms | round cabin on driven rollers | climbs the ribbon to a station |
| C4 Return ship | ship and gantry | crane and lightning mast | the ship itself, two boosters | engines, then it lands again |

## Files
`clearance.mjs` checks that no fixed part stands in the way of a leaving vehicle.
`candidates/<id>.mjs` is the source, `models/<id>.bbmodel` the export, `renders/<id>/` the images. Rebuild with
`node concepts/space-elevator-2/render.mjs <id> final` (needs `CHROME_PATH`, uses the GPU, `SOFT=1` without one).
Smoke, sparks and lights are not Blockbench geometry: they are listed in the model's `arffornia.fx` for the mod to spawn.

## Concept 5, the rocket in the tower's arms
Built on C4 after the owner chose a reusable rocket. The tower holds the rocket, catches both boosters, one in each arm,
and the ship lands between them. Frost on the tanks is the progress gauge. Three grades: `launch`, `launch_goal`,
`launch_stage`; the stage launch burns teal. Clips: `idle`, `filling` (played by fill, not by time), `countdown`,
`ascent`, `return`, `restack` and the three grades.

| File | Role |
|---|---|
| `c5_spec.mjs`, `c5_kit.mjs`, `c5_model.mjs` | sizes, materials and texture packing, geometry |
| `c5_motion.mjs`, `c5_fx.mjs`, `c5_livery.mjs` | pose, puffs and colours, all pure functions of time |
| `c5_build.mjs` | writes `models/c5_rocket.bbmodel`, and the page with `--page <html> --esbuild <bin>` |
| `c5_seen.mjs`, `c5_seen.json` | faces a player can see; the rest is dropped. After a change of shape: build with `--full --page <tmp.html>`, run `c5_seen.mjs <tmp.html>`, build again |
| `c5_shots.mjs`, `c5_live.mjs` | pictures of any moment; a visitor's clicks with frames per second |
