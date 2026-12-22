#!/usr/bin/env bash
# In-game proof of the ten blocks (needs a mod branch where the blocks still have their old look: Arffornia_Mods#277) and their motion, and their frame times against vanilla stone, on the GPU.
# Run only when the game client is free. The pack goes in as uncommitted files and is always taken out again.
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
W=$(realpath "${1:?usage: run.sh <Arffornia_Mods worktree>}")
PACK=$HERE/pack/assets/arffornia RES=$W/src/main/resources/assets/arffornia UNIT=arf-hand-blocks
exec 9> /run/user/"$(id -u)"/arffornia-mc.lock
flock -w 240 9 || { echo "the game lock is busy"; exit 1; }
exec 8> /tmp/arffornia-client.lock
flock -w 240 8 || { echo "the client lock is busy"; exit 1; }
status=$(git -C "$W" status --porcelain)
[ -z "$status" ] || { echo "worktree not clean: $W"; exit 1; }
[ "$(free -g | awk '/Mem:/{print $7}')" -ge 8 ] || { echo "less than 8 GB available"; exit 1; }
for t in "$PACK"/textures/block/*; do
  [ ! -e "$RES/textures/block/$(basename "$t")" ] || { echo "texture already in the mod: $t"; exit 1; }
done
KEEP=$(mktemp -d) TOUCHED=()
for m in "$PACK"/models/block/*.json; do TOUCHED+=("$RES/models/block/$(basename "$m")"); done
for t in "$PACK"/textures/block/*; do TOUCHED+=("$RES/textures/block/$(basename "$t")"); done
undo() { # every step runs whatever happens to the others, and a file someone edited meanwhile is never overwritten
  local code=$? f
  trap '' INT TERM HUP
  set +e
  systemctl --user stop "$UNIT" 2>/dev/null
  for f in "${TOUCHED[@]}"; do
    [ -e "$f" ] || continue
    if [ -e "$KEEP/$(basename "$f")" ] && ! cmp -s "$f" "$KEEP/$(basename "$f")"; then echo "changed during the run, left as is: $f"; continue; fi
    if git -C "$W" ls-files --error-unmatch "$f" >/dev/null 2>&1; then git -C "$W" show "HEAD:${f#"$W"/}" > "$KEEP/head" && cat "$KEEP/head" > "$f"; else rm -f "$f"; fi
  done
  rm -rf "$KEEP"
  if ! left=$(git -C "$W" status --porcelain) || [ -n "$left" ]; then echo "worktree not back to clean, check $W: $left"; [ "$code" -ne 0 ] || code=1; fi
  exit "$code"
}
trap undo EXIT
trap 'exit 130' INT TERM HUP
mkdir -p "$RES/textures/block"
cp "$PACK"/models/block/*.json "$RES/models/block/"
cp "$PACK"/textures/block/* "$RES/textures/block/"
# STILL=1 freezes the animated textures, to price them against the same scene
[ -z "${STILL:-}" ] || sed -i 's/"frames":.*/"frames":[0]}}/' "$RES"/textures/block/{item_in,firebox,fluid_out}_a.png.mcmeta
for f in "${TOUCHED[@]}"; do cp "$f" "$KEEP/$(basename "$f")"; done
systemd-run --user --wait --collect --pipe --unit="$UNIT" -p MemoryMax=8G -p RuntimeMaxSec=880 --working-directory="$W" \
  -E PATH="$PATH" -E HOME="$HOME" nix develop -c make scene SCENE=hand_blocks SCENE_LANG=fr_fr SCENE_OUT="$HERE/images${STILL:+-still}" \
  XVFB_RUN="$W/tools/perf/gpu-run.sh"
cat "$HERE/images${STILL:+-still}/fps.txt"
