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
Built on C4 after the owner chose a reusable rocket. What the sections above say about launch lengths, `arffornia.fx`,
`renders/<id>/`, `render.mjs` and the freight pod is for C1 to C4 only.

- **Deliveries** go into the real item input port of one of four stands, slide out through a curtain and stay there as piles. When the goal is met the crane takes the four pallets into the hold.
- **Flight**: the tower catches both boosters, one in each arm. The ship stays in space.
- **Reassembly, 5 minutes** (hard goal and stage): boosters lowered, right one put back, left one, set down, trench washed, boosters refilled, ground tanks refilled, landing lights, then the ship lands between them. The ten lamps of the deck and the ten on the tower come back one by one, 30 s each. The stands stay open the whole time.
- **Ordinary delivery**: the ship alone, back after a minute.

Clips: `idle`, `filling` (play it by share delivered), `loading`, the three grades `launch`, `launch_goal`, `launch_stage`, and
`countdown`, `ascent`, `return`, `restack`, `landing` cut out of the stage launch.

1,669 cubes: 1,435 of the machine itself, 114 of the second booster, 120 of the four port blocks, which are real blocks in the game.
7,073 faces, one 1024 x 1024 texture, 11 clips. C4 has 1,285 cubes, 7,014 faces and a 4096 x 2048 texture.
The production lint does not look into this folder and C5 would not pass it (overlaps, footprint, budget).

| File | Role |
|---|---|
| `c5_spec.mjs`, `c5_kit.mjs`, `c5_model.mjs` | sizes, materials and texture packing, geometry |
| `c5_site.mjs` | what each level adds on the quay, left and right |
| `c5_port.mjs` | copies the item, fluid, energy and kinetic input ports from the block pack, texel for texel, on whole block cells |
| `c5_motion.mjs`, `c5_fx.mjs`, `c5_livery.mjs` | pose, puffs and colours, all pure functions of time |
| `c5_build.mjs` | writes `models/c5_rocket.bbmodel`, and the page with `--page <html> --esbuild <bin>` |
| `c5_page/` | source of that page: scene, model, puffs, sound, controls |
| `c5_seen.mjs`, `c5_seen.json` | faces a player can see; the rest is dropped. After a change of shape: build with `--full --page <tmp.html>`, run `c5_seen.mjs <tmp.html>`, build again |
| `c5_clear.mjs` | every moving part against all others over the loading and the flights, at the four levels; fails past 2.5 px |
| `c5_shots.mjs`, `c5_live.mjs` | pictures of any moment; a visitor's clicks with frames per second |

## Concept 6: the same rocket, every module rebuilt for close range

Same grid, pivots, bones, clips and cycle as C5. The two halves, rocket and ground, are one model since the third version.

| File | Role |
|---|---|
| `c6_kit.mjs`, `c6_skins.mjs` | materials: beams, plates, tubes, chrome; hull, tiles, frost, bands |
| `c6_legs`, `c6_deck`, `c6_tower`, `c6_crane`, `c6_arms`, `c6_umbilicals`, `c6_ship`, `c6_booster`, `c6_engines` | one module each |
| `c6_model.mjs`, `c6_motion.mjs` | puts them together; C5 motion plus the small moving parts |
| `c6_count.mjs`, `c6_views.mjs` | faces per module and level; close pictures per module |

| `c6_ground`, `c6_ground_spec`, `c6_ground_motion`, `c6_floor`, `c6_lamp`, `c6_pipes`, `c6_pipe_kit`, `c6_tank`, `c6_winch`, `c6_power`, `c6_fence`, `c6_goods` | the ground: quays around the tower, slab that grows with the level, installations left and right |
| `c6_heads.mjs` | the four tops of the ship: capsule, cabin, chequered needle, command dome |
| `c6_flicker.mjs` | finds two drawn faces in one plane, which flicker |
| `c6_bones.mjs`, `c6_groups.mjs`, `models/c6_groups.json` | the bones of the two draws; the list is measured, not guessed |
| `c5_page/near.js` | the stops of "Regarder de près" |

After a change of shape: build with `--full --page <tmp.html>`, `c5_seen.mjs <tmp.html>`, build again, then `c5_clear.mjs` and `c6_groups.mjs --write`.
Render with Vulkan (`--use-angle=vulkan`): gl-egl drops meshes at random. C5 alone no longer builds from this folder, its stands moved; the history keeps it.

## What the game export needs

A draw holds 127 matrices, so the model is two draws. `models/c6_groups.json` gives each moving bone with its parent, its levels and its rest rotation.

| Draw | Bones | At level 1, 2, 3, 4 |
|---|---|---|
| core: ship, boosters, deck, tower, crane, arms | 92 | 48, 50, 90, 90 |
| ground: quays, goods, barriers, winch, tanks, gauges | 60 | 26, 31, 54, 60 |

- No bone of one draw hangs from a bone of the other.
- `levelOnly` lists the groups that wait for a level and then never move: melt them into the fixed mesh of that level, or drop them.
- `turnedBy` names fixed parents with a rest yaw (stands, barriers, port gearbox): fold that yaw into the rest matrix of the moving child.
- `sheave` turns about its own slanted axle and needs the three angles of `sheaveTurn`, in z-y-x order. `psi` turns about x.
- On its way up a side pallet turns back by `-STAND_YAW`, so all four enter the hold straight.
- Lamps: 16 classes of the current export plus `go` (lights of the launch post) and `warn` (barrier beacons), 18 in all. `cd` and `tl` stay the two countdowns. The longest prefix wins, the rest is `other`.
- `badge*` and `mark*` are chosen once per flight count and never move.

## Slim rockets and other bases

`LOOK=trio|acier|lune|ariane|carotte` picks a slim rocket (`look_specs.mjs` holds the shapes, `look_ship.mjs` builds them), `BASE=fosse|butte` the pad it stands on (`look_pad.mjs`). Without them the fourth version is built, byte for byte.
Bones, pivots, groups and motion are the same for all. `node look_use.mjs trio` puts one in place of `models/c6_rocket.bbmodel`; the export of the mod then runs as usual. The two bases are sketches: the export does not know them yet, since the ground rises by `UP` and the tower keeps its height in the file.
