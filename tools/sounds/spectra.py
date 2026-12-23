"""A sheet of spectrograms to look at. python3 spectra.py <out.png> <name=file.ogg>..."""
from __future__ import annotations

import sys
from pathlib import Path

import matplotlib
import numpy as np

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from scipy import signal

from measure import RATE, decode


def main() -> None:
    pairs = [a.split("=", 1) for a in sys.argv[2:]]
    columns = 4
    rows = -(-len(pairs) // columns)
    figure, axes = plt.subplots(rows, columns, figsize=(20, 2.9 * rows), squeeze=False)
    for axis in axes.flat[len(pairs):]:
        axis.axis("off")
    for axis, (name, file) in zip(axes.flat, pairs):
        x, _ = decode(Path(file))
        f, t, p = signal.spectrogram(x, RATE, nperseg=2048, noverlap=1536, window="hann")
        db = 10 * np.log10(p + 1e-14)
        axis.pcolormesh(t, f, db, vmin=db.max() - 75, vmax=db.max(), cmap="magma", shading="auto")
        axis.set_yscale("log")
        axis.set_ylim(35, 16000)
        axis.set_title(name, fontsize=9)
        wave = axis.twinx()
        n = max(1, len(x) // 800)
        wave.plot(np.arange(len(x) // n) * n / RATE, np.abs(x[: len(x) // n * n]).reshape(-1, n).max(axis=1), color="white", lw=0.6, alpha=0.8)
        wave.set_ylim(0, 1.6)
        wave.set_yticks([])
    figure.tight_layout()
    figure.savefig(sys.argv[1], dpi=65)


if __name__ == "__main__":
    main()
