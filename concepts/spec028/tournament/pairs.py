"""Build pairwise judge images with randomized names and both orders.

python3 pairs.py <family> <out-dir> name=path [name=path ...]
Writes <out-dir>/<random>.png (left | right, a gap between) and <out-dir>/key.json mapping each file to
[left, right]. The judge only sees the images; key.json stays with the orchestrator.
"""
import itertools
import json
import random
import secrets
import sys
from pathlib import Path

from PIL import Image


def side_by_side(a, b, height=720, gap=40):
    ims = []
    for p in (a, b):
        im = Image.open(p).convert("RGB")
        ims.append(im.resize((round(im.width * height / im.height), height), Image.NEAREST if im.height < height else Image.LANCZOS))
    out = Image.new("RGB", (ims[0].width + ims[1].width + gap, height), (30, 30, 30))
    out.paste(ims[0], (0, 0))
    out.paste(ims[1], (ims[0].width + gap, 0))
    return out


def main():
    family, out_dir, *specs = sys.argv[1:]
    out = Path(out_dir)
    out.mkdir(parents=True, exist_ok=True)
    cands = dict(s.split("=", 1) for s in specs)
    jobs = []
    for a, b in itertools.combinations(cands, 2):
        jobs += [(a, b), (b, a)]
    random.shuffle(jobs)
    key = {}
    for left, right in jobs:
        name = f"{family}-{secrets.token_hex(3)}.png"
        side_by_side(cands[left], cands[right]).save(out / name)
        key[name] = [left, right]
    (out / "key.json").write_text(json.dumps(key, indent=1))
    print(f"{len(key)} images in {out}")


if __name__ == "__main__":
    main()
