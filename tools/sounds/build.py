"""Makes every sound, twice the same: sounds/*.ogg, then sounds/facts.json with what was measured on the files.

python3 build.py            all of them
python3 build.py rocket/horn ...   only these
"""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy import ndimage

import machines
import rocket
from measure import decode, facts, line, loudness, seam, true_peak
from synth import RATE, Tape, colour

OUT = Path(__file__).resolve().parents[2] / "sounds"
CEILING = -1.5
RECIPES = {**rocket.SOUNDS, **machines.SOUNDS}


def limit(x: np.ndarray, loop: bool) -> np.ndarray:
    """Turns down the few places over the ceiling, over 5 ms on each side, instead of cutting them."""
    top = 10 ** ((CEILING - 0.4) / 20)
    mode = "wrap" if loop else "nearest"
    need = np.minimum(1, top / np.maximum(np.abs(x), 1e-9))
    w = int(0.005 * RATE)
    return x * ndimage.uniform_filter1d(ndimage.minimum_filter1d(need, 2 * w + 1, mode=mode), w, mode=mode)


def master(p: Tape, target: float) -> np.ndarray:
    # nothing useful under 28 Hz, nothing harsh at the very top
    pad = 0 if p.loop else RATE // 2
    x = colour(np.pad(p.x, (0, pad)), [(14, -40), (28, 0), (5000, 0), (9000, -6), (16000, -40)])[: p.n]
    if not p.loop:
        x *= np.clip(p.t / 0.002, 0, 1) * np.clip((p.t[-1] - p.t) / min(0.25, p.t[-1] * 0.25), 0, 1)
    for _ in range(4):
        x = limit(x * 10 ** ((target - loudness(x, p.loop)) / 20), p.loop)
    return x


def turn_to_calm(x: np.ndarray) -> np.ndarray:
    """An engine has no first moment, so its loop is cut where the wave is flattest: the codec makes its small errors at the ends."""
    w = int(0.004 * RATE)
    rough = ndimage.uniform_filter1d(np.abs(x) + 8 * np.abs(np.gradient(x)), w, mode="wrap")
    return np.roll(x, -int(rough.argmin()))


def encode(x: np.ndarray, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-map_metadata", "-1", "-c:a", "libvorbis", "-q:a", "5",
                    "-flags:a", "+bitexact", "-fflags", "+bitexact", str(path)], input=x.astype(np.float32).tobytes(), check=True)


def main() -> None:
    names = sys.argv[1:] or list(RECIPES)
    report_file = OUT / "facts.json"
    report = json.loads(report_file.read_text()) if report_file.exists() and sys.argv[1:] else {}
    for name in names:
        recipe, target = RECIPES[name]
        tape = recipe()
        path = OUT / f"{name}.ogg"
        x = master(tape, target)
        encode(turn_to_calm(x) if name.startswith("rocket/roar") else x, path)
        f = facts(path, tape.loop)
        x, _ = decode(path)
        # ffmpeg may skip the first 128 samples of a file that starts softly; the game does not (GameDecode.java). A loop must be exact for both
        assert len(x) == tape.n or (not tape.loop and tape.n - len(x) == 128), f"{name}: {len(x)} samples decoded, {tape.n} made"
        report[name] = {"loop": tape.loop, "target": target, **{k: round(v, 4) for k, v in f.items()}, **({"seam": {k: round(v, 4) for k, v in seam(x).items()}} if tape.loop else {})}
        print(line(name, f), ("  seam " + " ".join(f"{k}={v:.3g}" for k, v in seam(x).items())) if tape.loop else "")
    report_file.write_text(json.dumps({k: report[k] for k in RECIPES if k in report}, indent=1) + "\n")
    print(f"{len(report)} sounds, {sum(r['kb'] for r in report.values()):.0f} kB")


if __name__ == "__main__":
    main()
