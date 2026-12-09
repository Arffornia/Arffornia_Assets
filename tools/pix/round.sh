#!/usr/bin/env bash
# Generate a concept round from a TSV (group, ref, title, tier, mechanism, predict) into out/concepts/<round>/<ref>.png.
#   tools/pix/round.sh tools/pix/rounds/r4-smelter.tsv [only-refs-regex]
#   THEME=magic tools/pix/round.sh tools/pix/rounds/r6-magic.tsv   (arcane branch prompts)
#   THEME=wardrobe tools/pix/round.sh tools/pix/rounds/c1-wardrobe.tsv   (cosmetics and pets; tier unused)
# Existing images are skipped, so the script can be re-run after an interruption.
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
if [ "$THEME" = wardrobe ]; then
  STYLE="A Minecraft cosmetic or pet made in Blockbench for a modded server, blocky cube geometry like the vanilla mobs, crisp hand-painted 16x16 pixel-art textures with clear shading, cute and instantly readable, a character turnaround sheet showing the same item from the front three-quarter view and from the back three-quarter view side by side, plain light grey background, no text."
  era() { echo "Palette: warm signal-orange paint, polished brass, teal enamel and glass, dark gunmetal steel, deep plum accents, natural brown leather and cream ivory; a cosy industrial space-elevator factory theme."; }
fi
[ "$THEME" = magic ] || [ "$THEME" = wardrobe ] || era() {
  case $1 in
    0|1) echo "Primitive era: rough stone, clay, timber, leather and wrought iron, a few signal-orange painted iron plates with rivets, warm fire glow." ;;
    2|3) echo "Heavy industry era: warm anthracite riveted steel frame, chipped signal-orange painted panels, copper pipes with flanges, amber heat glow, smoke." ;;
    4|5) echo "Clean engineering era: brushed blue-grey steel, clean signal-orange enamel panels with seams, bolted covers, cable trays, gauges, white status LEDs, electric arcs." ;;
    6|7) echo "Control era: graphite structure, signal-orange panels with glass inserts, teal lights and screens, fluids visible in glass." ;;
    8|9) echo "Endgame era: polished graphite and white ceramic, smooth bevels, signal-orange accent bands, violet or cyan energy, levitating parts, transparent glass so the hot core is visible, never a sealed opaque shell. It must still read as a furnace that melts metal." ;;
  esac
}

seed=$(( $(cksum <<<"$ROUND" | cut -d" " -f1) % 100000 ))
while IFS=$'\t' read -r group ref title tier mech _; do
  [[ $group == \#* || -z $group ]] && continue
  seed=$((seed + 1))
  [[ $ref =~ $FILTER ]] || continue
  [ -f "$OUT/$ref.png" ] && continue
  subject="The machine"; [ "$THEME" = wardrobe ] && subject="The subject"
  prompt="$STYLE $(era "$tier") $subject: $title, $mech."
  tmp=$(mktemp -d)
  tools/pix/lab.sh "$seed" "$tmp" "$prompt" >/dev/null
  mv "$tmp"/*.png "$OUT/$ref.png"
  rmdir "$tmp"
  printf '%s\t%s\t%s\n' "$ref" "$seed" "$prompt" >> "$OUT/prompts.tsv"
  echo "$ref done"
done < "$TSV"
