#!/usr/bin/env python3
"""Prepared layers for the first game window, which can only paint pictures.

    tiles.py <frames dir> <out dir> [--width 1708] [--every 2] [--colours 160]

Writes static.png (what never changes), atlas.png (each changed tile once) and tiles.json
(per frame, the tiles to paint), then paints every frame back and fails unless it is exact.
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

TILE = 16
COLUMNS = 64


def load(path: Path, width: int) -> Image.Image:
    image = Image.open(path).convert("RGBA")
    return image if image.width == width else image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("frames", type=Path)
    parser.add_argument("out", type=Path)
    parser.add_argument("--width", type=int, default=1708)
    parser.add_argument("--every", type=int, default=2)
    parser.add_argument("--colours", type=int, default=160)
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)

    images = [load(p, args.width) for p in sorted(args.frames.glob("f*.png"))[:: args.every]]
    strip = Image.new("RGBA", (images[0].width, images[0].height * 4))
    for i in range(4):
        strip.paste(images[i * len(images) // 4], (0, i * images[0].height))
    palette_source = strip.quantize(args.colours, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    palette = np.array(palette_source.getpalette("RGBA"), dtype=np.int32).reshape(-1, 4)[: args.colours]
    keys: dict[int, int] = {}

    def index(image: Image.Image) -> np.ndarray:
        pixels = np.array(image, dtype=np.int32)
        pixels[pixels[..., 3] < 12] = 0
        code = (pixels[..., 0] >> 2 << 18) | (pixels[..., 1] >> 2 << 12) | (pixels[..., 2] >> 2 << 6) | (pixels[..., 3] >> 2)
        unique, inverse = np.unique(code, return_inverse=True)
        missing = [int(u) for u in unique if int(u) not in keys]
        for start in range(0, len(missing), 4096):
            part = np.array(missing[start : start + 4096])
            colours = np.stack([part >> 18 & 63, part >> 12 & 63, part >> 6 & 63, part & 63], 1) * 4 + 2
            nearest = np.argmin(((colours[:, None] - palette[None]) ** 2 * [2, 4, 1, 3]).sum(2), 1)
            keys.update(zip(part.tolist(), nearest.tolist()))
        return np.array([keys[int(u)] for u in unique], dtype=np.uint8)[inverse].reshape(code.shape)

    frames = np.stack([index(image) for image in images])
    count, height, width = frames.shape
    # the picture that repeats most often, pixel by pixel, is the still layer
    still = np.empty((height, width), np.uint8)
    for y in range(height):
        row = frames[:, y].astype(np.int64) + np.arange(width) * 256
        still[y] = np.bincount(row.ravel(), minlength=width * 256).reshape(width, 256).argmax(1)

    atlas: list[np.ndarray] = []
    seen: dict[bytes, int] = {}
    table: list[list[int]] = []
    for frame in frames:
        row: list[int] = []
        for y in range(0, height, TILE):
            for x in range(0, width, TILE):
                tile = frame[y : y + TILE, x : x + TILE]
                if np.array_equal(tile, still[y : y + TILE, x : x + TILE]):
                    continue
                full = np.zeros((TILE, TILE), np.uint8)
                full[: tile.shape[0], : tile.shape[1]] = tile
                key = full.tobytes()
                if key not in seen:
                    seen[key] = len(atlas)
                    atlas.append(full)
                row += [y // TILE * (-(-width // TILE)) + x // TILE, seen[key]]
        table.append(row)

    rows = -(-len(atlas) // COLUMNS)
    sheet = np.zeros((rows * TILE, COLUMNS * TILE), np.uint8)
    for i, tile in enumerate(atlas):
        y, x = divmod(i, COLUMNS)
        sheet[y * TILE : (y + 1) * TILE, x * TILE : (x + 1) * TILE] = tile

    def save(name: str, data: np.ndarray) -> None:
        image = Image.fromarray(data, "P")
        image.putpalette(palette.astype(np.uint8).tobytes(), "RGBA")
        image.save(args.out / name, optimize=True)

    save("static.png", still)
    save("atlas.png", sheet)
    (args.out / "tiles.json").write_text(json.dumps({"width": width, "height": height, "tile": TILE, "columns": COLUMNS, "frames": table}, separators=(",", ":")))

    still_back, atlas_back = (np.array(Image.open(args.out / n).convert("RGBA")) for n in ("static.png", "atlas.png"))
    lookup = palette.astype(np.uint8)
    for n, row in enumerate(table):
        painted = still_back.copy()
        for cell, tile in zip(row[::2], row[1::2]):
            y, x = (v * TILE for v in divmod(cell, -(-width // TILE)))
            sy, sx = (v * TILE for v in divmod(tile, COLUMNS))
            h, w = painted[y : y + TILE, x : x + TILE].shape[:2]
            painted[y : y + h, x : x + w] = atlas_back[sy : sy + h, sx : sx + w]
        want = lookup[frames[n]]
        if not np.array_equal(painted[painted[..., 3] > 0], want[painted[..., 3] > 0]) or not np.array_equal(painted[..., 3], want[..., 3]):
            sys.exit(f"frame {n} is not painted back exactly")
    sizes = {p.name: p.stat().st_size for p in sorted(args.out.iterdir())}
    print(f"{count} frames of {width}x{height}, {len(atlas)} tiles, up to {max(len(r) // 2 for r in table)} tiles a frame, every frame exact; {sizes}")


main()
