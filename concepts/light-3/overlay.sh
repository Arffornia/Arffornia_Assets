#!/usr/bin/env bash
# overlap of the silhouettes, two by two: shared black over all black. Under 0.85 they are different shapes
cd "${TMP_LUM:?}/img" || exit 1
for k in mirror boiler detector; do
  for p in "a b" "a c" "b c" "a d" "b d" "c d"; do read -r i j <<<"$p"; [ -f "shape_${k}_$j.png" ] || continue
    both=$(magick "shape_${k}_$i.png" "shape_${k}_$j.png" -compose Lighten -composite -negate -format '%[fx:mean]' info:); any=$(magick "shape_${k}_$i.png" "shape_${k}_$j.png" -compose Darken -composite -negate -format '%[fx:mean]' info:)
    echo "$k $i$j $(awk "BEGIN{printf \"%.2f\", $both/$any}")"; done
done
