#!/usr/bin/env bash
# Generate a concept round from a TSV (group, ref, title, tier, mechanism, predict) into out/concepts/<round>/<ref>.png.
#   tools/pix/round.sh tools/pix/rounds/r4-smelter.tsv [only-refs-regex]
#   THEME=magic tools/pix/round.sh tools/pix/rounds/r6-magic.tsv   (arcane branch prompts)
#   THEME=landmark tools/pix/round.sh tools/pix/rounds/r6-elevator.tsv   (giant multiblocks in a landscape, portrait)
#   THEME=pylon tools/pix/round.sh tools/pix/rounds/r7-elevator.tsv   (futuristic tripod pylon, tall portrait)
#   THEME=ringpylon tools/pix/round.sh tools/pix/rounds/r8-elevator.tsv   (lattice pylon on a tripod with rings, colours from the TSV)
# Existing images are skipped, so the script can be re-run after an interruption.
# To redo a bad image: delete its png and re-run with SEED_SHIFT=<n> and the ref as filter (the seed lands in prompts.tsv).
set -euo pipefail
cd "$(dirname "$0")/../.."
TSV=$1
FILTER=${2:-.}
ROUND=$(basename "$TSV" .tsv)
OUT=out/concepts/$ROUND
mkdir -p "$OUT"

STYLE="A modded Minecraft machine made in Blockbench, in the spirit of the Create and Immersive Engineering mods: blocky cube geometry, crisp 16x16 pixel-art textures. The working process is visible from outside, with clearly marked input and output ports. Three-quarter isometric view, whole machine in frame, plain light grey background, no text."
THEME=${THEME:-tech}
if [ "$THEME" = magic ]; then
  STYLE="A modded Minecraft arcane machine made in Blockbench, in the spirit of the Ars Nouveau and Botania mods mixed with Create craftsmanship: blocky cube geometry, crisp 16x16 pixel-art textures. The ritual or process is visible from outside, with clearly marked input and output points. Thin signal-orange accent bands tie it to the Arffornia machine family. Three-quarter isometric view, whole machine in frame, plain light grey background, no text."
  era() {
    case $1 in
      0|1|2|3) echo "Early arcane era: carved dark oak and mossy stone, brass fittings, small amethyst crystals, soft purple glow, floating dust particles." ;;
      4|5|6) echo "Arcane engineering era: polished brass and blackstone, large cut gems in brass cages, glowing glyph rings, liquid mana in glass vessels, orbiting motes of light." ;;
      7|8|9) echo "Void era: obsidian and pale bone-white stone, a tear in reality with starry void inside, levitating rune plates, cyan and violet energy, quantum shimmer." ;;
    esac
  }
fi
SUBJECT="The machine"
if [ "$THEME" = landmark ]; then
  STYLE="A giant multiblock landmark built in modded Minecraft, in the spirit of the Create and Immersive Engineering mods: blocky voxel geometry made of whole cubes, crisp 16x16 pixel-art block textures. It is a Space Elevator, a very tall tower that lifts cargo capsules into the sky, its top reaching the clouds, visible from far away. A tiny Minecraft player, one block wide and two blocks tall, stands next to the base for scale. Simple terrain: flat grass plains with a few blocky trees, clear blue sky. The whole structure in frame from base to top, three-quarter view from a distance, no text, no UI."
  SUBJECT="The structure"
  export LAB_W=${LAB_W:-896} LAB_H=${LAB_H:-1184}
  era() { echo "Early-game materials only: mostly grey stone bricks, cobblestone and light grey iron blocks, warm anthracite riveted iron beams, iron bars and chains, a few signal-orange painted iron plates with rivets, copper trims, warm amber lamps. No diamond, no glass dome, no neon."; }
fi
if [ "$THEME" = pylon ]; then
  STYLE="A giant futuristic multiblock landmark built in modded Minecraft, in the spirit of the Create, Immersive Engineering and Mekanism mods: blocky voxel geometry made of whole cubes, crisp 16x16 pixel-art block textures. It is a Space Elevator like the one in Satisfactory: a medium-wide base standing on three massive angled legs forming a tripod, and from its centre a single pylon rises extremely high, ten times taller than the base, its tip above the clouds. At the foot of the pylon, between the legs, a glowing injection bay where conveyor belts feed item crates into the pylon. A tiny Minecraft player, one block wide and two blocks tall, stands next to a leg for scale. Simple terrain: flat grass plains with a few blocky trees. The whole structure in frame from the ground to the tip, three-quarter view from a distance, slightly low angle, no text, no UI."
  SUBJECT="The structure"
  export LAB_W=${LAB_W:-768} LAB_H=${LAB_H:-1344}
  era() { echo "Same art direction as the Arffornia machines: dark graphite and anthracite riveted steel plates, signal-orange enamel panels and accent bands, copper conduits, bright cyan energy glowing in rails, rings and glass tubes, white status lights. Futuristic and impressive, sharp and clean, not stone, not medieval."; }
fi
if [ "$THEME" = ringpylon ]; then
  # r7 images often grew a fourth leg: the tripod is spelled out as one leg toward the camera and two going back.
  STYLE="A giant futuristic multiblock landmark built in modded Minecraft, in the spirit of the Create, Immersive Engineering and Mekanism mods: blocky voxel geometry made of whole cubes, crisp 16x16 pixel-art block textures. It is a Space Elevator like the one in Satisfactory. Its base is a tripod with exactly three massive angled legs, no more: one leg comes straight toward the camera and two legs go back to the left and to the right, all three meeting at a hexagonal hub high above the ground. From the hub a single slender open lattice truss pylon of square steel girders with diagonal cross bracing rises extremely high, ten times taller than the base, with a capsule rail running up one face. Large glowing rings encircle the pylon at intervals. On the ground under the hub, between the three legs, a glowing injection bay where conveyor belts feed item crates into the pylon. A tiny Minecraft player, one block wide and two blocks tall, stands next to a leg for scale. Simple terrain: flat grass plains with a few blocky trees. The whole structure in frame from the ground to the tip, three-quarter view from a distance, slightly low angle, no text, no UI."
  SUBJECT="This design"
  export LAB_W=${LAB_W:-768} LAB_H=${LAB_H:-1344}
  era() { echo "Arffornia machine family: dark graphite and anthracite riveted steel girders, signal-orange enamel accent plates, copper conduits, white status lights, plus the accent colours named below. Futuristic, sharp and clean, not stone, not medieval."; }
fi
[ "$THEME" = magic ] || [ "$THEME" = landmark ] || [ "$THEME" = pylon ] || [ "$THEME" = ringpylon ] || era() {
  case $1 in
    0|1) echo "Primitive era: rough stone, clay, timber, leather and wrought iron, a few signal-orange painted iron plates with rivets, warm fire glow." ;;
    2|3) echo "Heavy industry era: warm anthracite riveted steel frame, chipped signal-orange painted panels, copper pipes with flanges, amber heat glow, smoke." ;;
    4|5) echo "Clean engineering era: brushed blue-grey steel, clean signal-orange enamel panels with seams, bolted covers, cable trays, gauges, white status LEDs, electric arcs." ;;
    6|7) echo "Control era: graphite structure, signal-orange panels with glass inserts, teal lights and screens, fluids visible in glass." ;;
    8|9) echo "Endgame era: polished graphite and white ceramic, smooth bevels, signal-orange accent bands, violet or cyan energy, levitating parts, transparent glass so the hot core is visible, never a sealed opaque shell. It must still read as a furnace that melts metal." ;;
  esac
}

seed=$(( $(cksum <<<"$ROUND" | cut -d" " -f1) % 100000 + ${SEED_SHIFT:-0} ))
while IFS=$'\t' read -r group ref title tier mech _; do
  [[ $group == \#* || -z $group ]] && continue
  seed=$((seed + 1))
  [[ $ref =~ $FILTER ]] || continue
  [ -f "$OUT/$ref.png" ] && continue
  prompt="$STYLE $(era "$tier") $SUBJECT: $title, $mech."
  tmp=$(mktemp -d)
  tools/pix/lab.sh "$seed" "$tmp" "$prompt" >/dev/null
  mv "$tmp"/*.png "$OUT/$ref.png"
  rmdir "$tmp"
  printf '%s\t%s\t%s\n' "$ref" "$seed" "$prompt" >> "$OUT/prompts.tsv"
  echo "$ref done"
done < "$TSV"
