"""Building blocks. A `Tape` is a stretch of silence that sounds are laid on; a looping tape is a ring, so whatever runs past its end
comes back at its start and the join is as smooth as any other place."""
from __future__ import annotations

import zlib
from collections.abc import Callable, Sequence

import numpy as np

RATE = 44100
Curve = Sequence[tuple[float, float]]


def rng(name: str) -> np.random.Generator:
    return np.random.default_rng(zlib.crc32(name.encode()))


def times(seconds: float) -> np.ndarray:
    return np.arange(int(round(seconds * RATE))) / RATE


def points(t: np.ndarray, *at: tuple[float, float]) -> np.ndarray:
    """A curve through (time, value) with soft corners."""
    ts, vs = zip(*at)
    i = np.clip(np.searchsorted(ts, t, "right") - 1, 0, len(ts) - 2)
    a, b = np.asarray(ts)[i], np.asarray(ts)[i + 1]
    u = np.clip((t - a) / (b - a), 0, 1)
    u = u * u * (3 - 2 * u)
    return np.asarray(vs)[i] * (1 - u) + np.asarray(vs)[i + 1] * u


def colour(x: np.ndarray, curve: Curve) -> np.ndarray:
    """Filter by a drawn response, (Hz, dB) points. The array is taken as a ring."""
    f = np.maximum(np.fft.rfftfreq(len(x), 1 / RATE), 1)
    hz, db = zip(*curve)
    gain = 10 ** (np.interp(np.log2(f), np.log2(hz), db) / 20)
    gain[0] = 0
    return np.fft.irfft(np.fft.rfft(x) * gain, len(x))


def band(centre: float, octaves: float = 1.0, slope: float = 18) -> Curve:
    """A hump: flat over `octaves`, then `slope` dB per octave on both sides."""
    lo, hi = centre * 2 ** (-octaves / 2), centre * 2 ** (octaves / 2)
    return [(lo / 16, -4 * slope), (lo, 0), (hi, 0), (hi * 16, -4 * slope)]


def noise(n: int, r: np.random.Generator, curve: Curve) -> np.ndarray:
    x = colour(r.standard_normal(n), curve)
    return x / (np.sqrt((x**2).mean()) + 1e-12)


def moving_noise(t: np.ndarray, r: np.random.Generator, centre: np.ndarray, octaves: float = 1.2, slope: float = 14) -> np.ndarray:
    """Noise whose colour moves: `centre` is in Hz at each sample. Fixed bands a third of an octave apart are faded into each other."""
    white = r.standard_normal(len(t))
    pos = np.log2(centre) * 3
    out = np.zeros(len(t))
    for k in range(int(np.floor(pos.min())), int(np.ceil(pos.max())) + 1):
        weight = np.clip(1 - np.abs(pos - k), 0, 1)
        if weight.any():
            x = colour(white, band(2 ** (k / 3), octaves, slope))
            out += x / (np.sqrt((x**2).mean()) + 1e-12) * np.sqrt(weight)
    return out


def drift(n: int, r: np.random.Generator, hz: float, depth: float) -> np.ndarray:
    """A slow random wander around 1, periodic over the array."""
    f = np.fft.rfftfreq(n, 1 / RATE)
    x = np.fft.irfft(np.fft.rfft(r.standard_normal(n)) * ((f > 0) & (f <= hz)), n)
    return np.exp(x / (x.std() + 1e-12) * depth)


def strike(modes: Sequence[tuple[float, float, float]], r: np.random.Generator, seconds: float, attack: float = 0.0015, beat: float = 0.003) -> np.ndarray:
    """A struck body: (Hz, seconds to die by 60 dB, loudness). Each mode is a close pair, as in anything not perfectly round."""
    t = times(seconds)
    out = np.zeros(len(t))
    for hz, life, loud in modes:
        for side in (-1, 1):
            out += 0.5 * loud * np.sin(2 * np.pi * hz * (1 + side * beat * r.uniform(0.4, 1)) * t + r.uniform(0, 0.6)) * np.exp(-6.9 * t / life)
    return out * np.clip(t / attack, 0, 1)


def contact(body: np.ndarray, r: np.random.Generator, gain: float) -> np.ndarray:
    """The instant two bodies touch, a few thousandths of a second of dull noise: without it a knock sounds like a note."""
    touch = puff(r, 0.03, 2600, 1300, 0.001, 1.6)
    body[: len(touch)] += touch[: len(body)] * gain
    return body


def thud(top: float, low: float, life: float, seconds: float | None = None) -> np.ndarray:
    """A heavy soft body: a tone that falls from `top` to `low` as it dies."""
    t = times(seconds or life * 1.1)
    hz = low + (top - low) * np.exp(-t / (life * 0.09))
    return np.sin(2 * np.pi * np.cumsum(hz) / RATE) * np.exp(-6.9 * t / life) * np.clip(t / 0.002, 0, 1)


def puff(r: np.random.Generator, seconds: float, start: float, end: float, attack: float = 0.03, octaves: float = 1.6) -> np.ndarray:
    """A breath of steam or air: noise that opens fast, then darkens and dies."""
    t = times(seconds)
    env = np.clip(t / attack, 0, 1) ** 1.5 * np.exp(-4.5 * t / seconds) * np.clip((seconds - t) / (seconds * 0.2), 0, 1)
    return moving_noise(t, r, start * (end / start) ** (t / seconds), octaves) * env


def tooth(r: np.random.Generator, hz: float, life: float = 0.05) -> np.ndarray:
    """One gear tooth meeting another: a tiny dull knock."""
    return strike([(hz, life, 1), (hz * 1.62, life * 0.7, 0.45), (hz * 2.7, life * 0.4, 0.15)], r, life * 1.3, 0.001, 0.01)


def bubble(r: np.random.Generator, hz: float) -> np.ndarray:
    """A bubble rings like a small bell whose note rises as it nears the surface."""
    life = float(np.clip(40 / hz, 0.03, 0.16))
    t = times(life * 1.4)
    f = hz * (1 + 0.55 * (t / life))
    return np.sin(2 * np.pi * np.cumsum(f) / RATE) * np.exp(-5 * t / life) * np.clip(t / 0.004, 0, 1)


def reed(t: np.ndarray, hz: np.ndarray | float, softness: float = 1.4, count: int = 12) -> np.ndarray:
    """A warm steady tone: harmonics that fall quickly."""
    phase = 2 * np.pi * np.cumsum(np.broadcast_to(hz, t.shape)) / RATE
    return sum(np.sin(k * phase + 0.7 * k * k) / k**softness for k in range(1, count + 1))


class Tape:
    def __init__(self, seconds: float, loop: bool = False) -> None:
        self.t = times(seconds)
        self.n = len(self.t)
        self.loop = loop
        self.x = np.zeros(self.n)

    def put(self, at: float, sound: np.ndarray, gain: float = 1.0) -> None:
        i = int(round(at * RATE))
        if self.loop:
            np.add.at(self.x, (i + np.arange(len(sound))) % self.n, sound * gain)
        elif i < self.n:
            sound = sound[max(0, -i):]
            i = max(0, i)
            self.x[i: i + len(sound)] += sound[: self.n - i] * gain

    def bed(self, sound: np.ndarray, gain: np.ndarray | float = 1.0) -> None:
        self.x += sound * gain

    def room(self, r: np.random.Generator, life: float, wet: float, dark: float = 1800) -> None:
        """What the place gives back: a short dull tail."""
        n = min(self.n, int(life * RATE)) if self.loop else int(life * RATE)
        t = np.arange(n) / RATE
        tail = colour(r.standard_normal(n), [(60, -20), (150, 0), (dark, 0), (dark * 8, -48)]) * np.exp(-6.9 * t / life) * np.clip(t / 0.008, 0, 1)
        tail /= np.sqrt((tail**2).sum())
        size = self.n if self.loop else self.n + n
        self.x = self.x + wet * np.fft.irfft(np.fft.rfft(self.x, size) * np.fft.rfft(tail, size), size)[: self.n]

    def warm(self, drive: float) -> None:
        """Soft saturation, after bringing the loud places near 1."""
        self.x = np.tanh(self.x / (np.percentile(np.abs(self.x), 99.5) + 1e-9) * drive) / np.tanh(drive)


def warped(clock: Callable[[np.ndarray], np.ndarray], t: np.ndarray, marks: Sequence[float]) -> list[float]:
    """When a machine that follows its own clock reaches each mark; marks it never reaches are left out."""
    c = clock(t)
    return [float(t[np.searchsorted(c, m)]) for m in marks if c[0] <= m <= c[-1]]
