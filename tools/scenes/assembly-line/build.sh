#!/usr/bin/env bash
# Every file each place needs, into out/assembly-line/ (not in git: docs/SPEC.md D3 keeps video out of the repo).
# Usage: tools/scenes/assembly-line/build.sh [hero] [launcher] [login] [splash] [banner] [game]   (all by default; CHROME_PATH on NixOS; THEMES=day for the light loops of the site and launcher only)
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/../../.." && pwd)
OUT=${OUT:-$ROOT/out/assembly-line}
F=$OUT/frames
ROOM=${ROOM-atelier} # the room round the line for the site, the launcher and the login page; ROOM= builds them without one
declare -A PAGE=([night]=161017 [day]=f0e4d0)
# A room weighs more than an empty page: these keep each file within 20 % of the line alone (crf for videos, quality for pictures)
declare -A Q=()
GOP=150 WEBP=()
if [ -n "$ROOM" ]; then GOP=200; WEBP=(-define webp:method=6); Q=(
  [website/line/wide-1920.webp]=60 [website/line/wide-2560.webp]=60 [website/line/wide-3840.webp]=68 [website/line/tall-832.webp]=68
  [website/line/tall-1248.webp]=76 [website/line/wide-1920.webm]=38 [website/line/wide-2560.webm]=38 [website/line/wide-3840.webm]=38
  [launcher/line.webp]=44 [launcher/line.mp4]=24 [website/line/day/wide-1920.webp]=60 [website/line/day/wide-2560.webp]=60
  [website/line/day/wide-3840.webp]=60 [website/line/day/tall-832.webp]=60 [website/line/day/tall-1248.webp]=60 [website/line/day/wide-1920.webm]=38
  [website/line/day/wide-2560.webm]=38 [website/line/day/wide-3840.webm]=38 [website/line/day/tall-832.webm]=38 [launcher/line-day.webp]=32
  [launcher/line-day.mp4]=24 [splash/line.webp]=44 [splash/smelter.webm]=42 [splash/assembler.webm]=42
  [splash/crates.webm]=42 [login/login.night.jpg]=70 [login/login.maquette.jpg]=70
); fi
START=${START:-7.2} # videos start here and it is their poster: every machine works, one crate is being filled and one is closed

node "$HERE/check.mjs"

frames() { # <name> <view> <WxH, half the written size> <theme> <fps> [render.mjs options]
  rm -rf "${F:?}/$1"
  node "$HERE/render.mjs" "$F/$1" --view "$2" --size "$3" --theme "$4" --fps "$5" ${GPU:+--gpu} "${@:6}"
}
room() { [ -z "$ROOM" ] || printf -- '--room %s --page #%s' "$ROOM" "$1"; } # <page colour>
crf() { # <out>: CRF_AV1 and CRF_H264 win over the table
  local set=; case $1 in *.webm) set=${CRF_AV1:-};; *.mp4) set=${CRF_H264:-};; esac
  if [ -z "$set" ] && [ -n "${Q[${1#"$OUT/"}]:-}" ]; then printf -- '-crf %s' "${Q[${1#"$OUT/"}]}"; fi
}
# <frames> <fps> <page colour> <WxH> <out> <encoder options>: the loop on the colour of the page it sits in
video() {
  ffmpeg -loglevel error -y -framerate "$2" -i "$F/$1/f%04d.png" -f lavfi -i "color=c=0x$3:s=$4:r=$2" \
    -filter_complex "[0]premultiply=inplace=1,scale=${4/x/:}:flags=lanczos[a];[1][a]overlay=shortest=1:format=rgb:alpha=premultiplied,format=yuv420p" -an "${@:6}" $(crf "$5") "$5"
}
AV1=(-c:v libsvtav1 -preset 4 -crf "${CRF_AV1:-36}" -g "$GOP" -svtav1-params "tune=0:lp=${AV1_LP:-2}") # lp: a 4K loop on every core takes more than 5 GB
H264=(-c:v libx264 -preset veryslow -crf "${CRF_H264:-23}" -tune animation -g "$GOP" -profile:v high -movflags +faststart)
VP9=(-c:v libvpx-vp9 -b:v 0 -crf "${CRF_VP9:-50}" -row-mt 1 -g 200)
still() { # <frames> <page colour> <WxH> <out>
  magick "$F/$1/f0000.png" -background "#$2" -flatten -filter Lanczos -resize "$3!" "${WEBP[@]}" -quality "${Q[${4#"$OUT/"}]:-84}" "$4"
}

hero() { # Arffornia_Website public/images/hero/line/
  for theme in ${THEMES:-night day}; do
    local dir=$OUT/website/line bg=${PAGE[$theme]}; [ "$theme" = day ] && dir=$dir/day; mkdir -p "$dir"
    frames "hero-$theme" hero 1920x800 "$theme" 15 --from "$START" $(room "$bg"); frames "tall-$theme" tall 624x480 "$theme" 15 --from "$START" $(room "$bg")
    for s in 3840x1600 2560x1066 1920x800; do video "hero-$theme" 15 "$bg" $s "$dir/wide-${s%x*}.webm" "${AV1[@]}"; video "hero-$theme" 15 "$bg" $s "$dir/wide-${s%x*}.mp4" "${H264[@]}"; still "hero-$theme" "$bg" $s "$dir/wide-${s%x*}.webp"; done
    for s in 1248x960 832x640; do video "tall-$theme" 15 "$bg" $s "$dir/tall-${s%x*}.webm" "${AV1[@]}"; video "tall-$theme" 15 "$bg" $s "$dir/tall-${s%x*}.mp4" "${H264[@]}"; still "tall-$theme" "$bg" $s "$dir/tall-${s%x*}.webp"; done
  done
}
launcher() { # Arffornia_Launcher src/renderer/src/assets/hero/line*: above the news, which starts at 70 % of the window
  mkdir -p "$OUT/launcher"
  for theme in ${THEMES:-night day}; do local name=line; [ "$theme" = day ] && name=line-day
    frames "launcher-$theme" launcher 1920x800 "$theme" 15 --from "$START" $(room "${PAGE[$theme]}"); video "launcher-$theme" 15 "${PAGE[$theme]}" 1920x800 "$OUT/launcher/$name.mp4" "${H264[@]}"; still "launcher-$theme" "${PAGE[$theme]}" 1920x800 "$OUT/launcher/$name.webp"; done
}
login() { # keycloak-theme-arffornia src/login/assets/da/
  mkdir -p "$OUT/login"
  for look in night maquette; do local theme=night; [ $look = maquette ] && theme=day; local bg=${PAGE[$theme]}
    frames "login-$look" login 720x720 "$theme" 20 --from "$START" $(room "$bg"); video "login-$look" 20 "$bg" 1440x1440 "$OUT/login/login.$look.webm" "${VP9[@]}"; still "login-$look" "$bg" 1440x1440 "$OUT/login/login.$look.jpg"; done
}
splash() { # Arffornia_Launcher src/renderer/splash/
  mkdir -p "$OUT/splash"
  frames splash splash 854x480 night 20 --from "$START" $(room 0b1116); video splash 20 0b1116 1708x960 "$OUT/splash/line.webm" "${AV1[@]}"; still splash 0b1116 1708x960 "$OUT/splash/line.webp"
  for card in smelter assembler crates; do frames "card-$card" "card_$card" 320x136 night 20 --from "$START" $(room 0b1116); video "card-$card" 20 0b1116 640x272 "$OUT/splash/$card.webm" "${AV1[@]}" -crf 46; still "card-$card" 0b1116 640x272 "$OUT/splash/$card.webp"; done
}
banner() { # Arffornia/docs profile/line.<theme>.webp: a sheet of 10 columns, read by scripts/profile_banner.py
  mkdir -p "$OUT/banner"
  for theme in dark light; do frames "banner-$theme" banner 620x400 "$([ $theme = dark ] && echo night || echo day)" 6; magick montage "$F/banner-$theme/f*.png" -tile 10x -geometry 620x400+0+0 -background none -define webp:method=6 -quality 50 "$OUT/banner/line.$theme.webp"; done
}
game() { # Arffornia_Mods, first window and title screen: exact tile layers, 10 pictures a second (TileLoop.PICTURES_PER_SECOND)
  frames early early 854x480 night 10; python3 "$HERE/tiles.py" "$F/early" "$OUT/game/early" --width 1281 --every 1
  frames title title 960x540 night 10; python3 "$HERE/tiles.py" "$F/title" "$OUT/game/title" --width 1920 --every 1
}
for what in ${*:-hero launcher login splash banner game}; do "$what"; done
rm -rf "$F"
find "$OUT" -type f -printf '%s %P\n' | sort -k2
