#!/usr/bin/env bash
# Website hero: build the parts, gate on the physics validator, render the sprites, compose both scenes, encode the loops.
#   tools/scenes/website-hero/build.sh            (from anywhere; paths resolve from this file)
# Env: OUT (default out/website-hero), HERO_OUT (where the loops go, default $OUT/hero),
#      Q_HERO (webp quality, 80), CHROME_PATH (browser for Playwright), SKIP_SPRITES=1 (reuse $OUT/sprites).
set -euo pipefail
HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
ROOT=$(cd "$HERE/../../.." && pwd)
PARTS=$ROOT/scenes/website-hero/parts
OUT=${OUT:-$ROOT/out/website-hero}
HERO_OUT=${HERO_OUT:-$OUT/hero}
SPRITES=$OUT/sprites
mkdir -p "$HERO_OUT"

node "$HERE/parts.mjs" "$PARTS"
MODELS=$PARTS node "$HERE/validate.mjs"

# r <bbmodel> <sprite name> <frames> <camera height in blocks> <loop s> <px> [yaw]
r() {
  CAM="{\"target\":[0,0,0],\"height\":$4,\"yaw\":${7:-0},\"pitch\":31.7}" \
    node "$HERE/render-sprites.cjs" "$1" "$SPRITES/$2" "$3" "$5" "$6" "$6" 2>&1 | grep -v -e stall || true
}
if [ "${SKIP_SPRITES:-0}" != 1 ]; then
  rm -rf "$SPRITES"
  for k in x z in_x out_x in_z out_z xn in_xn out_xn zn in_zn out_zn corner; do r "$PARTS/conv_$k.bbmodel" "conv_$k" 6 4 0.4 256; done
  for k in arm_in arm_coal_x arm_out arm_coal_z; do r "$PARTS/$k.bbmodel" "$k" 30 6 2 384; done
  for k in arm_loader_kiln arm_loader_bh; do r "$PARTS/$k.bbmodel" "$k" 30 10 2 640; done
  r "$ROOT/concepts/pix/smelter_kiln_s3/smelter_kiln_s3.bbmodel" kiln 120 12 8 768 90
  r "$ROOT/concepts/pix/smelter_beehive_s1/smelter_beehive_s1.bbmodel" beehive 60 8 4 512
fi

for v in kiln beehive; do
  F=$OUT/frames/$v
  rm -rf "$F"
  SPRITES=$SPRITES node "$HERE/render-scene.cjs" "$v" "$F" 15 1500 780 | grep -v console
  ffmpeg -loglevel error -y -framerate 15 -i "$F/f%03d.png" -vf scale=1440:749:flags=lanczos -c:v libwebp_anim -quality "${Q_HERO:-80}" -loop 0 "$HERO_OUT/$v.webp"
  ffmpeg -loglevel error -y -i "$F/f000.png" -vf scale=1440:749:flags=lanczos -c:v libwebp -quality 85 "$HERO_OUT/$v-still.webp"
done
ls -la "$HERO_OUT"
