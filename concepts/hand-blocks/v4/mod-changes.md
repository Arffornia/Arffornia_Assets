# What the mod has to change for round 4

Source: `node v4/export.mjs`, output in `v4/pack`. Numbers are the exporter's. The mod's main still has the blocks of v3 (checked at
`3dec3d24`), so this list goes from v3 to the third pass of 2026-12-24 in one step. Nothing here was loaded in the game or timed: that
is the first check of the mod's PR.

## Files to copy, no code
Into `src/main/resources/assets/arffornia`, from `v4/pack/assets/arffornia`.

| Block | Models | Textures added | Textures to delete | Boxes / faces, was |
|---|---|---|---|---|
| Energy input | `energy_input_port` | `energy_input_port_b`, `energy_input_port_t` | `energy_in_b` | 40 / 158, was 23 / 125 |
| Fluid input | `fluid_input_port` | `fluid_input_port_b` | `fluid_in_b` | 45 / 252, was 234 faces |
| Fluid output | `fluid_output_port` | `fluid_output_port_b` | `fluid_out_a` + `.mcmeta`, `fluid_out_b`, `fluid_out_still` | 45 / 252, was 40 / 227 |
| Item input | `item_input_port`, `item_input_port_working` | `item_input_port_working_a` + `.mcmeta`, `item_input_port_working_b`, `item_input_port_still` | `item_in_a` + `.mcmeta`, `item_in_b`, `item_in_still` | 29 / 156, was 30 / 160 |
| Firebox | `firebox`, `firebox_working` | `firebox_b`, `firebox_working_a` + `.mcmeta`, `firebox_working_b` | `firebox_a` + `.mcmeta`, the old `firebox_b`, `firebox_still` | empty 22 / 116, lit 33 / 154, was 23 / 122 |
| Smelter controller | `smelter_controller`, `smelter_controller_working` | `smelter_controller_b` (replaced), `smelter_controller_working_a` + `.mcmeta`, `smelter_controller_working_b` | none | idle 40 / 164, working 57 / 231, was 24 / 131 |
| Assembler controller | `assembler_controller`, `assembler_controller_working` | `assembler_controller_b` (replaced), `assembler_controller_working_a` + `.mcmeta`, `assembler_controller_working_b` | none | idle 42 / 165, working 70 / 297, was 24 / 131 |

- The sides of the ports are quiet: no arrow, no sign. Only the energy port keeps one drawing, a bolt on its two flanks. Blue collar in, orange collar out.
- `firebox_working` is now a whole model, not a child of `firebox`: the fire exists only there. The blockstate file does not change.
- `fluid_output_port_working` goes away: point both `working` values of `blockstates/fluid_output_port.json` at `fluid_output_port`.
- No box without a face: Minecraft refuses the whole model for one and draws the purple checkerboard. The energy port had two, each
  gauge level three; the writer (`v3/part.mjs`) now leaves them out and `tools/pix/hand-blocks.test.mjs` fails on one. The mod's copy of
  the energy port (Arffornia_Mods PR 296) is already corrected and equals this export.
- Item models inherit from the block models. The mod adds a `firstperson_righthand` display to those of the energy port, the two fluid
  ports and the two controllers, to show their front in hand: keep it when copying.
- Flames, the hot part, the lamp and the inside of a working controller carry `neoforge_data` (`block_light`, `sky_light`), so they stay
  readable in the dark. This is not a glow.

## Voltage tiers later: one ring
The copper ring round the ceramic of the energy port is drawn from a texture of its own, `#t` (`energy_input_port_t`). Another tier is a
child model of three lines and a recoloured copy of that texture; nothing else on the block changes:
`{ "parent": "arffornia:block/energy_input_port", "textures": { "t": "arffornia:block/energy_input_port_t_<tier>" } }`

## Small code changes
1. **Controllers**: add `WORKING` to `ControllerBlock` (default false) and 8 variants per blockstate file, as `PortBlock` has.
   **Open point**: a formed Smelter or Assembler is drawn by `MultiblockMachineRenderer` as one model without its controller, so today the
   window is seen only before the machine is formed, where nothing works. Either the block plays its working model as soon as it is placed
   (a demonstration of the machine, blockstates only, the recommended first step), or the formed machine keeps its controller visible
   (a change in both machine models). `BuiltBlocksRenderer` needs no change for these two: it does not draw them.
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
| Pipe valve | `axis`, `open` | `pipe_valve`, `pipe_valve_open`, 80 / 376; the open one is animated | block entity that passes fluid between its two ends when open, right click to turn. The bubbles in the glass mean open, not a flow that is measured |
| Pressure gauge | `axis`, `level` 0 to 4 | `pressure_gauge_0` to `_4`, 82 / 366, two textures | block entity that passes gas and writes the level when it changes a step, never every tick. The dial is lit from level 1 |

Each also needs a name in `en_us` and `fr_fr`, an item model, a recipe, a loot table, the pickaxe tag and the guide page. Both pipe models run along x.

## Animations
| Texture | Size of a drawing | Drawings | Time each | Loop |
|---|---|---|---|---|
| `firebox_working_a` | 128 x 128 | 8 | 3 ticks | 1.2 s |
| `item_input_port_working_a`, and its `plugged` twin | 64 x 64 | 4 | 3 ticks | 0.6 s |
| `smelter_controller_working_a`, `assembler_controller_working_a` | 128 x 128 | 16 | 2 ticks | 1.6 s |
| `pipe_valve_open_a` | 64 x 64 | 8 | 2 ticks | 0.8 s |

- The ram of the press is a stack of slices half a pixel high; each drawing shows the slices where the ram is and leaves the others clear, so
  it has a front, sides, a top and an underside at every height. The flames of the small kiln work the same way. The model must keep the `cutout` render type.
- No moving model, no renderer, no ticking block entity for any of them: texture animation only, paid once per texture whatever the
  number of blocks. No value is sent to the client beyond the `working` flag the machines already sync.
- Texture memory of the whole pack: 1.3 million texels, about 5 MB before mipmaps. Today's versions of the
  same blocks: about 0.55 million.
- To measure in the PR: `make perf-models`, and the `hand_blocks` scene against stone.

## Other things that follow
- `HandBlocksScene`, the Ponder scenes and the guide texts name the tap and the lever: look at them again, French and English.
- The machine kit (`tools/pix/kit.mjs`, #42) builds its ports from the look of #38. After the owner accepts this one, its source blocks
  change, the box indexes it drops from the firebox no longer match, and every machine on the kit must be exported again. Until then the
  formed Smelter and Assembler keep the ports of v3 inside their models, except the energy port of the Assembler, which the game draws as the block itself.
