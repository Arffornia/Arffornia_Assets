"""Facts about a sound file, for people and agents who judge it without hearing it.

python3 measure.py <file.ogg>...      one line per file
"""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy import signal

RATE = 44100


def decode(path: Path) -> tuple[np.ndarray, int]:
    """The samples a player hears, first channel only, and the number of channels."""
    probe = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=channels,sample_rate", "-of", "csv=p=0", str(path)], capture_output=True, text=True, check=True)
    rate, channels = (int(v) for v in probe.stdout.strip().split(","))
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    audio = np.frombuffer(raw, dtype=np.float32).reshape(-1, channels)[:, 0].astype(float)
    return (audio if rate == RATE else signal.resample_poly(audio, RATE, rate)), channels


def k_weighted(x: np.ndarray, rate: int = RATE) -> np.ndarray:
    """ITU-R BS.1770 weighting, its two filters rebuilt for any sample rate."""
    def biquad(kind: str, f0: float, q: float, gain: float = 0.0) -> tuple[np.ndarray, np.ndarray]:
        k = np.tan(np.pi * f0 / rate)
        if kind == "shelf":
            vh = 10 ** (gain / 20)
            vb = vh ** 0.4996667741545416
            a0 = 1 + k / q + k * k
            return np.array([vh + vb * k / q + k * k, 2 * (k * k - vh), vh - vb * k / q + k * k]) / a0, np.array([1, 2 * (k * k - 1) / a0, (1 - k / q + k * k) / a0])
        a0 = 1 + k / q + k * k
        return np.array([1.0, -2.0, 1.0]), np.array([1, 2 * (k * k - 1) / a0, (1 - k / q + k * k) / a0])
    y = signal.lfilter(*biquad("shelf", 1681.974450955533, 0.7071752369554196, 3.999843853973347), x)
    return signal.lfilter(*biquad("high", 38.13547087602444, 0.5003270373238773), y)


def loudness(x: np.ndarray, loop: bool = False) -> float:
    """Loudest 400 ms in LUFS. One short knock and a long roar are compared fairly by it; the integrated value is not made for that."""
    n = int(0.4 * RATE)
    padded = np.concatenate([x, x[:n]]) if loop else np.concatenate([np.zeros(n), x, np.zeros(n)])
    power = np.concatenate([[0.0], np.cumsum(k_weighted(padded) ** 2)])
    block = (power[n:] - power[:-n]) / n
    return -0.691 + 10 * np.log10(block.max() + 1e-12)


def true_peak(x: np.ndarray) -> float:
    return 20 * np.log10(np.abs(signal.resample_poly(x, 4, 1)).max() + 1e-12)


def colour(x: np.ndarray) -> dict[str, float]:
    f, p = signal.welch(x, RATE, nperseg=min(4096, len(x)))
    # what the ear gets, so that the deepest octave does not hide everything else (A weighting)
    a = (12194**2 * f**4) / ((f**2 + 20.6**2) * np.sqrt((f**2 + 107.7**2) * (f**2 + 737.9**2)) * (f**2 + 12194**2) + 1e-9) * 1.2589
    heard = p * a**2
    total = heard.sum() + 1e-20
    return {
        "centre": float((f * heard).sum() / total),
        "harsh": float(heard[(f >= 2500) & (f <= 6000)].sum() / total),
        "bright": float(heard[f > 6000].sum() / total),
        "small": loudness(signal.sosfilt(signal.butter(4, 180, "high", fs=RATE, output="sos"), x)) - loudness(x),
    }


def facts(path: Path, loop: bool = False) -> dict[str, float]:
    x, channels = decode(path)
    return {"seconds": len(x) / RATE, "channels": channels, "kb": path.stat().st_size / 1000, "lufs": loudness(x, loop), "peak": true_peak(x), **colour(x)}


def seam(x: np.ndarray) -> dict[str, float]:
    """How the join of a loop compares with every other place of the same loop. 100 % means the worst place of the loop."""
    n = len(x)
    ring = np.concatenate([x[-n // 2:], x[: n - n // 2]])
    at = n // 2
    steps = np.abs(np.diff(ring))
    click = np.abs(signal.sosfiltfilt(signal.butter(4, 5000, "high", fs=RATE, output="sos"), ring))
    w = int(0.002 * RATE)
    burst = np.sqrt(np.convolve(click**2, np.ones(w) / w, "same"))
    here = burst[at - w: at + w].max()
    windows = burst[w: len(burst) // (2 * w) * 2 * w - w].reshape(-1, 2 * w).max(axis=1)
    m = int(0.15 * RATE)
    level = [20 * np.log10(np.sqrt((s**2).mean()) + 1e-9) for s in np.array_split(ring, max(4, n // m))]
    moves = np.abs(np.diff(level))
    before, after = (20 * np.log10(np.sqrt((s**2).mean()) + 1e-9) for s in (ring[at - m: at], ring[at: at + m]))
    return {
        "jump": float(steps[at - 1]), "jump_rank": float((steps < steps[at - 1]).mean() * 100),
        "click_rank": float((windows < here).mean() * 100), "click_db": float(20 * np.log10((here + 1e-9) / np.sqrt((x**2).mean()))), "click_vs_median": float(20 * np.log10((here + 1e-9) / (np.median(windows) + 1e-9))),
        "level_change": float(abs(after - before)), "level_change_usual": float(np.percentile(moves, 95)),
    }


def line(name: str, f: dict[str, float]) -> str:
    return (f"{name:46s} {f['seconds']:6.2f}s {f['channels']}ch {f['kb']:6.1f}kB {f['lufs']:6.1f}LUFS peak {f['peak']:6.1f} "
            f"centre {f['centre']:6.0f}Hz 2.5-6k {f['harsh'] * 100:4.0f}% >6k {f['bright'] * 100:4.0f}% small {f['small']:5.1f}dB")


if __name__ == "__main__":
    for arg in sys.argv[1:]:
        print(line(Path(arg).name, facts(Path(arg))))
