"""Hard checks for an icon set (brief criterion 1 and the constraints): python3 check_icons.py I1 [I2 ...]."""
import itertools
import sys
from pathlib import Path

from PIL import Image

ITEMS = ["wood_tar_bucket", "tarred_plank", "bushed_hub", "blister_steel_ingot", "steel_gear", "crucible_steel_ingot",
         "gunmetal_ingot", "waxed_wire", "thermopile", "crusher_jaw", "galena_crystal", "crystal_detector"]
INGOTS = {"blister_steel_ingot", "crucible_steel_ingot", "gunmetal_ingot"}


def mask(img):
    return {(x, y) for y in range(16) for x in range(16) if img.getpixel((x, y))[3] > 0}


def check(set_dir):
    problems, masks = [], {}
    for name in ITEMS + ["wood_tar_still"]:
        img = Image.open(set_dir / f"{name}.png").convert("RGBA")
        if img.size != (16, 16):
            problems.append(f"{name}: size {img.size}")
            continue
        alphas = {img.getpixel((x, y))[3] for y in range(16) for x in range(16)}
        if alphas - {0, 255}:
            problems.append(f"{name}: semi-transparent pixels")
        colours = {img.getpixel((x, y))[:3] for y in range(16) for x in range(16) if img.getpixel((x, y))[3]}
        if len(colours) > 16:
            problems.append(f"{name}: {len(colours)} colours")
        if name in ITEMS:
            m = masks[name] = mask(img)
            cover = len(m) / 256
            if not 0.40 <= cover <= 0.75:
                problems.append(f"{name}: coverage {cover:.2f}")
    worst = 0.0
    for a, b in itertools.combinations(masks, 2):
        if a in INGOTS and b in INGOTS:
            continue
        iou = len(masks[a] & masks[b]) / len(masks[a] | masks[b])
        worst = max(worst, iou)
        if iou > 0.85:
            problems.append(f"IoU {a} / {b} = {iou:.2f}")
    return problems, worst


if __name__ == "__main__":
    failed = False
    for arg in sys.argv[1:]:
        problems, worst = check(Path(__file__).parent / arg)
        print(f"{arg}: {'PASS' if not problems else 'FAIL'} (max IoU {worst:.2f})")
        for p in problems:
            print("  -", p)
        failed = failed or bool(problems)
    sys.exit(1 if failed else 0)
