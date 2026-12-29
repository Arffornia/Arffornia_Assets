"""The same facts for the game's own sounds, read from a local copy of its assets. Prints numbers, copies nothing."""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path

from measure import facts, line

ASSETS = Path(os.environ.get("MC_ASSETS", Path.home() / ".gradle/caches/neoformruntime/assets"))
FAMILIES = {
    "roar": ["fireworks/launch1", "item/elytra/elytra_loop", "minecart/inside", "random/explode1", "mob/blaze/breathe1"],
    "far": ["fireworks/largeblast_far1", "fireworks/blast_far1", "ambient/weather/thunder1", "ambient/weather/thunder2"],
    "metal": ["random/anvil_land", "block/iron_trapdoor/close1", "block/vault/open_shutter", "block/copper_door/toggle1", "block/smithing_table/smithing_table1"],
    "machine": ["tile/piston/out", "tile/piston/in", "block/crafter/craft", "block/grindstone/grindstone1", "minecart/base", "block/beacon/ambient", "ui/stonecutter/cut1"],
    "liquid": ["block/brewing_stand/brew1", "block/bubble_column/upwards_ambient1", "liquid/lavapop", "liquid/lava", "random/fizz"],
    "fire": ["block/furnace/fire_crackle1", "block/furnace/fire_crackle3", "block/blastfurnace/blastfurnace1", "fire/fire"],
    "bell": ["block/bell/bell_use01", "block/bell/resonate", "note/bell"],
    "horn": ["item/goat_horn/call0", "item/goat_horn/call3", "event/raid/raidhorn_01"],
    "click": ["random/click", "random/wood_click", "note/hat"],
}


def main() -> None:
    index = next(iter(sorted((ASSETS / "indexes").glob("*.json"))), None)
    if index is None:
        sys.exit(f"no game assets in {ASSETS}: set MC_ASSETS")
    objects = json.loads(index.read_text())["objects"]
    for family, names in FAMILIES.items():
        for name in names:
            entry = objects.get(f"minecraft/sounds/{name}.ogg")
            if entry:
                print(line(f"{family}: {name}", facts(ASSETS / "objects" / entry["hash"][:2] / entry["hash"])))


if __name__ == "__main__":
    main()
