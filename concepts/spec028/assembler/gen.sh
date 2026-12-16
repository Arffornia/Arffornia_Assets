#!/usr/bin/env bash
# Generate the Assembler concept candidates on the image lab: 2 seeds per direction (A1-A6), qwen21-q4.
#   concepts/spec028/assembler/gen.sh [only-regex]
set -euo pipefail
cd "$(dirname "$0")"
LAB=../../../tools/pix/lab.sh
STYLE="A modded Minecraft machine made in Blockbench, in the spirit of the Create and Immersive Engineering mods: blocky cube geometry, crisp 16x16 pixel-art textures. A multiblock workshop machine exactly 3 blocks wide, 2 blocks deep and 3 blocks high, three-quarter isometric view from the front left, whole machine in frame, plain light grey background, no text, no people."
ERA="Early industrial era: timber and wrought iron frame, warm anthracite riveted plates, a few chipped signal-orange painted panels, copper pipes with flanges, a brick firebox with amber glow, smoke."
COMMON="The process is readable from outside, left to right along the front: an input tray on the left, a tank of black glossy wood tar where the part is dipped, a heavy press head over an anvil in the middle, a workbench and a chute that drops the finished part out on the right. At the back left corner stands a separate small brick and iron firebox block with a glowing fire door facing sideways and a short square chimney with dark smoke, separated from the tar tank by a brick wall. No belts, no screens, no glass, no water wheel."
declare -A MECH=(
 [A1]="Line-shaft workshop: an open iron-bar frame on top carries one long turning wooden and iron line shaft on bearings; bevel gears and vertical iron shafts drop from it to each of the three stations."
 [A2]="Indexing carousel: a round iron turntable in the middle carries each part through the three stations arranged around a central column; a vertical shaft with a bevel gear comes down from the top frame to turn it."
 [A3]="Travelling crane: a sturdy overhead iron trolley runs on two rails along the top frame and carries the part on a thick chain hoist from the tar tank to the press and then to the bench."
 [A4]="Trip hammer: the hero is a heavy timber trip hammer in the middle, lifted by big wooden cams on a horizontal line shaft and falling onto an anvil; the tar tank on the left and the bench on the right."
 [A5]="Pusher line: a long iron rail runs along the front through the three stations; a stepping pusher bar shoves parts along it; a camshaft in the top frame drives a dip arm into the tar and the press head down."
 [A6]="Gravity cascade: the machine steps down from left to right; parts enter high on the left, are dipped in tar, drop down to a press on the middle level, then slide down an iron chute to the output at the bottom right."
)
for d in A1 A2 A3 A4 A5 A6; do
  i=$(( ${d#A} - 1 ))
  [[ $d =~ ${1:-.} ]] || continue
  for s in 1 2; do
    seed=$((28100 + i * 10 + s))
    [ -f "$d-$s.png" ] && continue
    "$LAB" "$seed" "raw/$d-$s" "$STYLE $ERA ${MECH[$d]} $COMMON"
    cp "$(ls -t raw/$d-$s/*.png | head -1)" "$d-$s.png"
  done
done
