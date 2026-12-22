#!/usr/bin/env bash
# In-game proof of direction A on one casing and one port, plus its frame time against vanilla stone.
# Run only when the game client is free. The look goes in as uncommitted files and is always taken out again.
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
W=$(realpath "${1:?usage: run.sh <Arffornia_Mods worktree>}")
RES=$W/src/main/resources/assets/arffornia
[ -z "$(git -C "$W" status --porcelain)" ] || { echo "worktree not clean: $W"; exit 1; }
[ "$(free -g | awk '/Mem:/{print $7}')" -ge 8 ] || { echo "less than 8 GB available"; exit 1; }
undo() {
  git -C "$W" checkout -q -- src/main/resources/assets/arffornia/models/block/{machine_casing,item_input_port}.json
  (cd "$HERE/pack/assets/arffornia/textures/block" && for t in *.png; do rm -f "$RES/textures/block/$t"; done)
}
for t in "$HERE"/pack/assets/arffornia/textures/block/*.png; do
  [ ! -e "$RES/textures/block/$(basename "$t")" ] || { echo "texture already in the mod: $t"; exit 1; }
done
trap undo EXIT
mkdir -p "$RES/textures/block"
cp "$HERE"/pack/assets/arffornia/models/block/*.json "$RES/models/block/"
cp "$HERE"/pack/assets/arffornia/textures/block/*.png "$RES/textures/block/"
flock -w 60 /run/user/1000/arffornia-mc.lock timeout 900 systemd-run --user --wait --collect --pipe --unit=arf-hand-blocks \
  -p MemoryMax=8G -p RuntimeMaxSec=880 --working-directory="$W" -E PATH="$PATH" -E HOME="$HOME" \
  nix develop -c make scene SCENE=hand_blocks SCENE_LANG=fr_fr SCENE_OUT="$HERE/images" \
  GRADLE_ARGS="--no-daemon -Dorg.gradle.jvmargs=-Xmx2g"
cat "$HERE/images/fps.txt"
