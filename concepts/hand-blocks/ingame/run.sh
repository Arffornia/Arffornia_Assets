#!/usr/bin/env bash
# In-game proof of the model technique on one casing and one port, and its frame time against vanilla stone, on the GPU.
# Run only when the game client is free. The pack goes in as uncommitted files and is always taken out again.
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
W=$(realpath "${1:?usage: run.sh <Arffornia_Mods worktree>}")
PACK=$HERE/pack/assets/arffornia RES=$W/src/main/resources/assets/arffornia UNIT=arf-hand-blocks
exec 9> /run/user/"$(id -u)"/arffornia-mc.lock
flock -w 60 9 || { echo "the game lock is busy"; exit 1; }
status=$(git -C "$W" status --porcelain)
[ -z "$status" ] || { echo "worktree not clean: $W"; exit 1; }
[ "$(free -g | awk '/Mem:/{print $7}')" -ge 8 ] || { echo "less than 8 GB available"; exit 1; }
for t in "$PACK"/textures/block/*.png; do
  [ ! -e "$RES/textures/block/$(basename "$t")" ] || { echo "texture already in the mod: $t"; exit 1; }
done
undo() {
  systemctl --user stop "$UNIT" 2>/dev/null || true
  for t in "$PACK"/textures/block/*.png; do rm -f "$RES/textures/block/$(basename "$t")"; done
  for m in "$PACK"/models/block/*.json; do
    f=$RES/models/block/$(basename "$m")
    if cmp -s "$m" "$f"; then git -C "$W" checkout -q -- "$f" || echo "restore by hand: $f"; else echo "changed during the run, left as is: $f"; fi
  done
}
trap undo EXIT
trap 'exit 130' INT TERM HUP
mkdir -p "$RES/textures/block"
cp "$PACK"/models/block/*.json "$RES/models/block/"
cp "$PACK"/textures/block/*.png "$RES/textures/block/"
systemd-run --user --wait --collect --pipe --unit="$UNIT" -p MemoryMax=8G -p RuntimeMaxSec=880 --working-directory="$W" \
  -E PATH="$PATH" -E HOME="$HOME" nix develop -c make scene SCENE=hand_blocks SCENE_LANG=fr_fr SCENE_OUT="$HERE/images" \
  XVFB_RUN="$W/tools/perf/gpu-run.sh"
cat "$HERE/images/fps.txt"
