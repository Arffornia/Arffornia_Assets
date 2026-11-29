#!/usr/bin/env bash
# Builds the website hero loops: parts -> physics gate -> sprites -> composed frames -> video and stills.
# Usage: tools/scenes/website-hero/build.sh   (CHROME_PATH=... on NixOS; see README.md)
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/../../.." && pwd)
PARTS=$ROOT/scenes/website-hero/parts
OUT=${OUT:-$ROOT/out/website-hero}
HERO_OUT=${HERO_OUT:-$OUT/hero}
SPRITES=$OUT/sprites
SU=${SPRITE_U:-128} # sprite px per block: 2x the native 64 so the 3840 px frames never upscale a sprite
mkdir -p "$HERO_OUT"

node "$HERE/parts.mjs" "$PARTS"
MODELS=$PARTS node "$HERE/validate.mjs"

# r <bbmodel> <sprite name> <frames> <camera height in blocks> <loop s> [yaw]
r() {
  CAM="{\"target\":[0,0,0],\"height\":$4,\"yaw\":${6:-0},\"pitch\":31.7}" \
    node "$HERE/render-sprites.cjs" "$1" "$SPRITES/$2" "$3" "$5" $(($4 * SU)) $(($4 * SU)) 2>&1 | grep -v -e stall || true
}
if [ "${SKIP_SPRITES:-0}" != 1 ]; then
  rm -rf "$SPRITES"
  for k in x z in_x out_x in_z out_z xn in_xn out_xn zn in_zn out_zn corner; do r "$PARTS/conv_$k.bbmodel" "conv_$k" 6 2 0.4; done
  for k in arm_in arm_coal_x arm_out arm_out_n arm_coal_en; do r "$PARTS/$k.bbmodel" "$k" 30 6 2; done
  for k in arm_loader_kiln arm_loader_bh; do r "$PARTS/$k.bbmodel" "$k" 30 9 2; done
  r "$ROOT/concepts/pix/smelter_kiln_s3/smelter_kiln_s3.bbmodel" kiln 120 9 8 90
  r "$ROOT/concepts/pix/smelter_beehive_s1/smelter_beehive_s1.bbmodel" beehive 60 8 4
fi

# One master per layout, then the sizes the site serves. AV1 in WebM for browsers that decode it, H.264 in MP4 for
# the rest (Safari without an AV1 decoder); the still (frame 0) is the poster and the reduced-motion image.
enc() { # <frames dir> <out base> <w> <h>
  local vf="scale=$3:$4:flags=lanczos,format=yuv420p"
  ffmpeg -loglevel error -y -framerate 15 -i "$1/f%03d.png" -vf "$vf" -c:v libsvtav1 -preset 4 -crf "${CRF_AV1:-34}" -g 120 -svtav1-params tune=0 -an "$2.webm"
  ffmpeg -loglevel error -y -framerate 15 -i "$1/f%03d.png" -vf "$vf" -c:v libx264 -preset veryslow -crf "${CRF_H264:-22}" -tune animation -g 120 -profile:v high -movflags +faststart -an "$2.mp4"
  ffmpeg -loglevel error -y -i "$1/f000.png" -vf "scale=$3:$4:flags=lanczos" -c:v libwebp -quality 82 "$2.webp"
}
for v in ${VARIANTS:-kiln beehive}; do
  for comp in wide tall; do
    F=$OUT/frames/$v-$comp
    rm -rf "$F"
    SPRITES=$SPRITES SPRITE_U=$SU node "$HERE/render-scene.cjs" "$v" "$comp" "$F" 15 | grep -v console
  done
  mkdir -p "$HERO_OUT/$v"
  for s in 3840x1600 2560x1066 1920x800; do enc "$OUT/frames/$v-wide" "$HERO_OUT/$v/wide-${s%x*}" ${s%x*} ${s#*x}; done
  for s in 1248x960 832x640; do enc "$OUT/frames/$v-tall" "$HERO_OUT/$v/tall-${s%x*}" ${s%x*} ${s#*x}; done
done
ls -la "$HERO_OUT"/*
