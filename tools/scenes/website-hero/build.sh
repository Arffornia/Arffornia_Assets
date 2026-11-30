#!/usr/bin/env bash
# Builds the website hero loops: (blocks) -> parts -> physics gate -> composed frames (three.js + canvas) -> video and stills.
# Usage: tools/scenes/website-hero/build.sh   (CHROME_PATH=... on NixOS; see README.md)
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/../../.." && pwd)
PARTS=$ROOT/scenes/website-hero/parts
BLOCKS=$ROOT/scenes/website-hero/blocks
OUT=${OUT:-$ROOT/out/website-hero}
HERO_OUT=${HERO_OUT:-$OUT/hero}
mkdir -p "$HERO_OUT"

# block and item models come from the game jars; they are committed, so only rebuild them when the jars are given
if [ -n "${MC_JAR:-}" ] && [ -n "${CREATE_JAR:-}" ]; then node "$HERE/blocks.mjs" "$BLOCKS"; fi
node "$HERE/parts.mjs" "$PARTS"
MODELS=$PARTS BLOCKS=$BLOCKS node "$HERE/validate.mjs"

# One master per layout, then the sizes the site serves. AV1 in WebM for browsers that decode it, H.264 in MP4 for
# the rest (Safari without an AV1 decoder); the still (frame 0) is the poster and the reduced-motion image.
enc() { # <frames dir> <out base> <w> <h>
  local vf="scale=$3:$4:flags=lanczos,format=yuv420p"
  ffmpeg -loglevel error -y -framerate 15 -i "$1/f%03d.png" -vf "$vf" -c:v libsvtav1 -preset 4 -crf "${CRF_AV1:-34}" -g 120 -svtav1-params tune=0 -an "$2.webm"
  ffmpeg -loglevel error -y -framerate 15 -i "$1/f%03d.png" -vf "$vf" -c:v libx264 -preset veryslow -crf "${CRF_H264:-22}" -tune animation -g 120 -profile:v high -movflags +faststart -an "$2.mp4"
  ffmpeg -loglevel error -y -i "$1/f000.png" -vf "scale=$3:$4:flags=lanczos" -c:v libwebp -quality 82 "$2.webp"
}
# night (dark theme) in hero/<variant>/, day (light theme) in hero/<variant>/day/
for v in ${VARIANTS:-kiln beehive}; do
  for theme in ${THEMES:-night day}; do
    dir=$HERO_OUT/$v; [ "$theme" = day ] && dir=$HERO_OUT/$v/day
    for comp in wide tall; do
      F=$OUT/frames/$v-$theme-$comp
      rm -rf "$F"
      THEME=$theme node "$HERE/render-scene.cjs" "$v" "$comp" "$F" 15 | grep -v console
    done
    mkdir -p "$dir"
    for s in 3840x1600 2560x1066 1920x800; do enc "$OUT/frames/$v-$theme-wide" "$dir/wide-${s%x*}" ${s%x*} ${s#*x}; done
    for s in 1248x960 832x640; do enc "$OUT/frames/$v-$theme-tall" "$dir/tall-${s%x*}" ${s%x*} ${s#*x}; done
  done
done
ls -laR "$HERO_OUT"
