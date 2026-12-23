# What the mod has to change for round 4

Source: `node v4/export.mjs` (ports in `v4/pack`, controllers in `v4/controllers/b` screen and `v4/controllers/c` showcase). Numbers are
the exporter's. Nothing here was loaded in the game or timed: that is the first check of the mod's PR.

## Files to copy, no code
Into `src/main/resources/assets/arffornia`, from `v4/pack/assets/arffornia`.

| Block | Models | Textures added | Textures to delete | Boxes / faces, was |
|---|---|---|---|---|
| Energy input | `energy_input_port` | `energy_input_port_b` | `energy_in_b` | 50 / 280, was 23 / 125 |
| Fluid input | `fluid_input_port` | `fluid_input_port_b` | `fluid_in_b` | 45 / 252, was 234 faces |
| Fluid output | `fluid_output_port` | `fluid_output_port_b` | `fluid_out_a` + `.mcmeta`, `fluid_out_b`, `fluid_out_still` | 45 / 252, was 40 / 227 |
| Item input | `item_input_port`, `item_input_port_working` | `item_input_port_working_a` + `.mcmeta`, `item_input_port_working_b`, `item_input_port_still` | `item_in_a` + `.mcmeta`, `item_in_b`, `item_in_still` | 29 / 156, was 30 / 160 |
| Firebox | `firebox`, `firebox_working` | `firebox_b`, `firebox_working_a` + `.mcmeta`, `firebox_working_b` | `firebox_a` + `.mcmeta`, the old `firebox_b`, `firebox_still` | empty 22 / 116, lit 33 / 154, was 23 / 122 |

- `firebox_working` is now a whole model, not a child of `firebox`: the fire exists only there. The blockstate file does not change.
- `fluid_output_port_working` goes away: point both `working` values of `blockstates/fluid_output_port.json` at `fluid_output_port`.
- Item models inherit from the block models and need no change.
- Flames and coals carry `neoforge_data` (`block_light`, `sky_light`), so they stay bright in the dark. This is not a glow.

## Small code changes
1. **Controllers**: add `WORKING` to `ControllerBlock` (default false), 8 variants per blockstate file, and set it in
   `BuiltBlocksRenderer.draw` next to the `PortBlock` case. Delete `smelter_controller_b` and `assembler_controller_b` of today.
   Screen: 13 boxes, 57 faces. Showcase: Smelter 24 / 117, Assembler 19 / 87. Today: 24 / 131.
2. **Light of the fire**: `BuiltBlocksRenderer` sets `working` on the client only, so the level gets no light from it. The floor lit at
   night on the review page needs `WORKING` written in the level, or a light level on the machine's master block.
3. **Something plugged into an item port**: a `plugged` property on the two item ports, updated in `updateShape` from the neighbour
   in front, with models `item_input_port_plugged`, `item_input_port_plugged_working`, `item_output_port_plugged` and their textures.
   True for a neighbour that is not a full block and exposes no belt or funnel; start with a block tag (AE2 cable bus, Mekanism
   logistical transporter). For a formed machine the renderer must read the same neighbour.

## New blocks, when a machine needs them
| Block | State | Models | Work |
|---|---|---|---|
| Gas input, gas output | `facing`, as the other ports | `gas_input_port`, `gas_output_port`, 35 / 187 | `PortKind.GAS_INPUT`, `GAS_OUTPUT`, a chemical tank in the machine, Mekanism's chemical capability as a soft dependency |
| Pipe valve | `axis`, `open` | `pipe_valve`, `pipe_valve_open`, 46 / 258 | block entity that passes fluid between its two ends when open, right click to turn |
| Pressure gauge | `axis`, `level` 0 to 4 | `pressure_gauge_0` to `_4`, 49 / 271, one texture | block entity that passes fluid and writes the level when it changes a step, never every tick |

Each also needs a name in `en_us` and `fr_fr`, an item model, a recipe, a loot table, the pickaxe tag and the guide page. Both pipe models run along x.

## Animations
| Texture | Size of a drawing | Drawings | Time each | Loop |
|---|---|---|---|---|
| `firebox_working_a` | 128 x 128 | 8 | 3 ticks | 1.2 s |
| `item_input_port_working_a`, and its `plugged` twin | 64 x 64 | 4 | 3 ticks | 0.6 s |
| `smelter_controller_working_a`, `assembler_controller_working_a` | 64 x 64 | 8 | 3 ticks | 1.2 s |

- No moving model, no renderer, no ticking block entity for any of them: texture animation only, paid once per texture whatever the
  number of blocks. No value is sent to the client beyond the `working` flag the machines already sync.
- Texture memory of the ports pack and the showcase together: 1.0 million texels, about 4 MB before mipmaps. Today's versions of the
  same blocks: about 0.55 million.
- To measure in the PR: `make perf-models`, and the `hand_blocks` scene against stone.

## Other things that follow
- `HandBlocksScene`, the Ponder scenes and the guide texts name the tap and the lever: look at them again, French and English.
- The machine kit (`tools/pix/kit.mjs`, #42) builds its ports from the look of #38. After the owner accepts this one, its source blocks
  change, the box indexes it drops from the firebox no longer match, and every machine on the kit must be exported again.
