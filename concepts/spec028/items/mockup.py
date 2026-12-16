"""Inventory mockup per icon set: python3 mockup.py I1 [I2 ...] -> <set>/mockup.png and <set>/zoom.png.

mockup.png: a Minecraft-style inventory at GUI scales 1, 2 and 3, the 12 icons mixed with look-alikes from other
mods (Mekanism steel and bronze, Create brass and zinc, IE steel and creosote bucket). zoom.png: the 13 textures
at 4x on slot grey, no look-alikes.

refs/confuse/ holds other mods' textures and is not committed: fetch them first (sources in brief.md, Family 1
references: Create, Mekanism and Immersive Engineering item textures on GitHub).
"""
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
REFS = HERE.parent / "refs" / "confuse"
ITEMS = ["wood_tar_bucket", "tarred_plank", "bushed_hub", "blister_steel_ingot", "steel_gear", "crucible_steel_ingot",
         "gunmetal_ingot", "waxed_wire", "thermopile", "crusher_jaw", "galena_crystal", "crystal_detector"]
LOOKALIKES = ["mek_ingot_steel", "mek_ingot_bronze", "brass_ingot", "ie_metal_ingot_steel", "zinc_ingot",
              "ie_fluid_containers_bucket_creosote"]
# Fixed mixed order, the same for every set, so sets compare slot for slot.
ORDER = [ITEMS[3], "mek_ingot_steel", ITEMS[5], ITEMS[6], "mek_ingot_bronze", ITEMS[4], ITEMS[0], ITEMS[1], ITEMS[2],
         "brass_ingot", ITEMS[7], ITEMS[8], "ie_metal_ingot_steel", ITEMS[9], ITEMS[10], "zinc_ingot", ITEMS[11],
         "ie_fluid_containers_bucket_creosote"]


def load(set_dir, name):
    path = set_dir / f"{name}.png" if name in ITEMS or name == "wood_tar_still" else REFS / f"{name}.png"
    return Image.open(path).convert("RGBA")


def inventory(set_dir, scale, cols=9):
    rows = (len(ORDER) + cols - 1) // cols
    pad, slot = 7 * scale, 18 * scale
    img = Image.new("RGBA", (2 * pad + cols * slot, 2 * pad + rows * slot), (198, 198, 198, 255))
    for i, name in enumerate(ORDER):
        x, y = pad + (i % cols) * slot, pad + (i // cols) * slot
        img.paste((139, 139, 139, 255), (x, y, x + slot, y + slot))
        img.paste((55, 55, 55, 255), (x, y, x + slot, y + scale))
        img.paste((55, 55, 55, 255), (x, y, x + scale, y + slot))
        img.paste((255, 255, 255, 255), (x, y + slot - scale, x + slot, y + slot))
        img.paste((255, 255, 255, 255), (x + slot - scale, y, x + slot, y + slot))
        icon = load(set_dir, name).resize((16 * scale, 16 * scale), Image.NEAREST)
        img.alpha_composite(icon, (x + scale, y + scale))
    return img


def build(set_name):
    set_dir = HERE / set_name
    panels = [inventory(set_dir, s) for s in (1, 2, 3)]
    w = sum(p.width for p in panels) + 16 * (len(panels) + 1)
    h = max(p.height for p in panels) + 32
    out = Image.new("RGBA", (w, h), (60, 60, 64, 255))
    x = 16
    for p in panels:
        out.alpha_composite(p, (x, 16))
        x += p.width + 16
    out.save(set_dir / "mockup.png")
    names = ITEMS + ["wood_tar_still"]
    zoom = Image.new("RGBA", (len(names) * 72 + 8, 80), (139, 139, 139, 255))
    for i, name in enumerate(names):
        zoom.alpha_composite(load(set_dir, name).resize((64, 64), Image.NEAREST), (8 + i * 72, 8))
    zoom.save(set_dir / "zoom.png")


if __name__ == "__main__":
    for arg in sys.argv[1:]:
        build(arg)
