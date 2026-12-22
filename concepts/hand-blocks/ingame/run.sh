#!/usr/bin/env bash
# In-game proof of the model technique on one casing and one port, and its frame time against vanilla stone, on the GPU.
# Run only when the game client is free. The pack goes in as uncommitted files and is always taken out again.
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
W=$(realpath "${1:?usage: run.sh <Arffornia_Mods worktree>}")
PACK=$HERE/pack/assets/arffornia RES=$W/src/main/resources/assets/arffornia UNIT=arf-hand-blocks
exec 9> /run/user/"$(id -u)"/arffornia-mc.lock
flock -w 240 9 || { echo "the game lock is busy"; exit 1; }
exec 8> /tmp/arffornia-client.lock
flock -w 240 8 || { echo "the client lock is busy"; exit 1; }
BLOCKS=$W/src/main/java/fr/thegostsniperfr/arffornia/block/ModBlocks.java PORT=$W/src/main/java/fr/thegostsniperfr/arffornia/multiblock/PortBlock.java
status=$(git -C "$W" status --porcelain)
[ -z "$status" ] || { echo "worktree not clean: $W"; exit 1; }
[ "$(free -g | awk '/Mem:/{print $7}')" -ge 8 ] || { echo "less than 8 GB available"; exit 1; }
for t in "$PACK"/textures/block/*.png; do
  [ ! -e "$RES/textures/block/$(basename "$t")" ] || { echo "texture already in the mod: $t"; exit 1; }
done
undo() {
  git -C "$W" checkout -q -- "$BLOCKS" "$PORT"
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
# a full-cube collision shape makes the game light straight faces from inside the next casing: black
python3 -I - "$PORT" <<'PY'
import sys
path = sys.argv[1]
code = open(path).read()
anchor = "    public PortKind kind() {"
assert code.count(anchor) == 1
shape = "net.minecraft.world.phys.shapes.VoxelShape"
code = code.replace(anchor, f"""    @Override
    protected {shape} getShape(net.minecraft.world.level.block.state.BlockState state, net.minecraft.world.level.BlockGetter level,
                               net.minecraft.core.BlockPos pos, net.minecraft.world.phys.shapes.CollisionContext context) {{
        return Block.box(0, 0, 0.5, 16, 16, 16);
    }}

{anchor}""")
open(path, "w").write(code)
PY
# the port is no longer a full cube: its neighbours must keep the faces that look at it
sed -i '/private static PortBlock port(/,/}/s/requiresCorrectToolForDrops()/requiresCorrectToolForDrops().noOcclusion()/' "$BLOCKS"
grep -q 'requiresCorrectToolForDrops().noOcclusion());' "$BLOCKS" || { echo "ModBlocks.port not patched"; exit 1; }
cp "$PACK"/models/block/*.json "$RES/models/block/"
cp "$PACK"/textures/block/*.png "$RES/textures/block/"
systemd-run --user --wait --collect --pipe --unit="$UNIT" -p MemoryMax=8G -p RuntimeMaxSec=880 --working-directory="$W" \
  -E PATH="$PATH" -E HOME="$HOME" nix develop -c make scene SCENE=hand_blocks SCENE_LANG=fr_fr SCENE_OUT="$HERE/images" \
  XVFB_RUN="$W/tools/perf/gpu-run.sh"
cat "$HERE/images/fps.txt"
