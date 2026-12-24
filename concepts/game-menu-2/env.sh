# source env.sh : tools for the pictures. S is a scratch folder with the client jar's block files in $S/jar.
export S=${S:-/tmp/claude-1000/s/225773581382/scratchpad/menu-3} CHROME_PATH=${CHROME_PATH:-/etc/profiles/per-user/brian/bin/google-chrome-stable}
export OUT=$S/out; mkdir -p "$OUT"; D="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# every browser under a hard limit, one at a time. Without the DBUS part Chrome leaves the limit.
lim() { flock "$S/browser.lock" systemd-run --user --scope -q -p MemoryMax=5G -p MemorySwapMax=0 env DBUS_SESSION_BUS_ADDRESS=unix:path=/dev/null timeout 280 "$@"; }
bake() { lim node "$D/bake.mjs" "$@"; }; shots() { lim node "$D/shots.mjs" "$@"; }
sheets() { (cd "$OUT"; magick montage place-{line,beehive,mill,cave}.webp -tile 1x -resize 1296x -geometry +4+4 ../p.jpg; magick montage stage-{play,solo,news,mile,mods,options,quit}.webp -background '#33283a' -tile 4x -geometry 400x+4+4 ../s.jpg); }
