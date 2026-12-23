"""The sounds of the four machines. The working loops have the length of the `working` clip of the model and start with it, so each knock
falls on the movement that makes it. The times of those movements are copied from the model sources (docs/SOUNDS.md says which)."""
from __future__ import annotations

from collections.abc import Callable

import numpy as np

from rocket import iron
from synth import RATE, Tape, band, bubble, contact, drift, moving_noise, noise, points, puff, reed, rng, strike, thud, times, tooth, warped

FADE = 0.3


def wood(r: np.random.Generator, hz: float = 300, life: float = 0.12) -> np.ndarray:
    return strike([(hz, life, 1), (hz * 1.58, life * 0.6, 0.5), (hz * 2.4, life * 0.35, 0.25)], r, life * 1.4, 0.0015, 0.006)


def clink(r: np.random.Generator, hz: float = 640, life: float = 0.25) -> np.ndarray:
    return contact(strike([(hz, life, 1), (hz * 1.47, life * 0.8, 0.6), (hz * 2.09, life * 0.5, 0.3), (hz * 0.5, life * 0.5, 0.5)], r, life * 1.3, 0.0012, 0.004), r, 0.15)


def creak(r: np.random.Generator, seconds: float, low: float, high: float) -> np.ndarray:
    """Wood or iron under load: a stick-slip buzz that climbs."""
    t = times(seconds)
    hz = points(t, (0, low), (seconds * 0.7, high), (seconds, high * 0.9)) * (1 + 0.05 * (drift(len(t), r, 12, 0.5) - 1))
    return reed(t, hz, 1.1, 8) * np.sin(np.pi * t / seconds) ** 1.5 * drift(len(t), r, 25, 0.35)


def crackles(p: Tape, r: np.random.Generator, per_second: float, gain: float, amount: Callable[[float], float] = lambda t: 1.0) -> None:
    for _ in range(int(per_second * p.t[-1])):
        at = r.uniform(0, p.t[-1])
        p.put(at, tooth(r, r.uniform(520, 1500), 0.022), gain * r.lognormal(-0.5, 0.6) * amount(at))


def fire(p: Tape, r: np.random.Generator, breath: np.ndarray, gain: float) -> None:
    p.bed(noise(p.n, r, [(20, -30), (70, -3), (160, 0), (420, -4), (1200, -18), (5000, -50)]), gain * breath * drift(p.n, r, 7, 0.16))
    p.bed(noise(p.n, r, band(760, 1.4, 12)), gain * 0.30 * breath**2 * drift(p.n, r, 11, 0.3))


# ---------------------------------------------------------------- great wheel: one turn, one plate, 6 s

TURN = 6.0
TEETH = 48


def _wheel(p: Tape, r: np.random.Generator, clock: Callable[[np.ndarray], np.ndarray]) -> None:
    t, dt = p.t, 1 / RATE
    turn = clock(t)
    u = np.mod(turn, TURN)
    # the wheel gives its force to the plate and slows, exactly as in the model
    squeeze = np.exp(-(((u - 3.75) / 0.42) ** 2))
    speed = np.clip(np.gradient(turn, dt), 0, 1) * (1 - 0.3 * squeeze)
    p.bed(noise(p.n, r, [(20, -30), (50, -3), (90, 0), (170, -3), (420, -16), (1500, -44)]), 0.12 * speed**1.2 * (1 + 0.18 * np.cos(2 * np.pi * turn / TURN * 2)))
    p.bed(noise(p.n, r, band(420, 1.4, 12)), 0.018 * speed**1.5)
    p.bed(reed(t, 66 * np.maximum(speed, 0.2), 1.5, 7), 0.09 * speed**1.5)
    marks = np.arange(0, max(1, int(round(turn[-1] / TURN))) * TEETH) * TURN / TEETH
    for i, at in enumerate(warped(clock, t, list(marks))):
        k = float(np.interp(at, t, speed))
        p.put(at + r.uniform(-0.006, 0.006), wood(r, 235 if i % 4 else 200, 0.09), (0.28 if i % 4 else 0.46) * k**0.6)
        p.put(at + 0.012, tooth(r, r.uniform(480, 540), 0.045), 0.10 * k)
    for at in warped(clock, t, [2.48]):
        p.put(at, clink(r, 590, 0.22), 0.34)
        p.put(at + 0.09, clink(r, 640, 0.12), 0.13)
    for at in warped(clock, t, [3.05]):
        p.put(at, creak(r, 0.85, 62, 104), 0.24)
    for at in warped(clock, t, [3.93]):
        p.put(at, thud(128, 44, 0.75), 1.9)
        p.put(at, iron(r, 1.1, 0.45, 1.0), 1.05)
        p.put(at, puff(r, 0.1, 1500, 500, 0.002, 2.0), 0.35)
        p.put(at + 0.16, puff(r, 0.6, 1500, 700, 0.04), 0.16)


def _plate_out(p: Tape, r: np.random.Generator) -> None:
    p.put(0.53, clink(r, 520, 0.3), 0.40)
    for k in range(5):
        p.put(1.42 + 0.07 * k, tooth(r, r.uniform(700, 900), 0.05), 0.12)
    p.put(1.45, clink(r, 470, 0.25), 0.2)


def wheel_working() -> Tape:
    r, p = rng("wheel_working"), Tape(TURN, loop=True)
    _wheel(p, r, lambda t: t)
    _plate_out(p, r)
    p.room(r, 0.7, 0.28, 1300)
    return p


SPIN = 9.0


def _spin(t: np.ndarray) -> np.ndarray:
    """The start clip of the model: slow for a long time, full speed at 9 s, one plate on the way."""
    s, m = np.minimum(1, t / SPIN), SPIN / TURN
    return TURN * ((3 - m) * s**2 + (m - 2) * s**3) + np.maximum(0, t - SPIN)


def wheel_start() -> Tape:
    r, p = rng("wheel_start"), Tape(SPIN + FADE)
    p.put(0.02, wood(r, 170, 0.25), 0.8)
    p.put(0.05, creak(r, 1.6, 48, 82), 0.26)
    _wheel(p, r, _spin)
    p.put(0.62, puff(r, 1.0, 700, 300, 0.12), 0.25)
    p.room(r, 0.7, 0.28, 1300)
    return p


def wheel_stop() -> Tape:
    r, p = rng("wheel_stop"), Tape(SPIN + FADE)
    _wheel(p, r, lambda t: TURN - _spin(np.maximum(0, SPIN - t)))
    _plate_out(p, r)
    p.put(7.6, creak(r, 1.3, 74, 46), 0.22)
    p.put(8.85, wood(r, 150, 0.25), 0.55)
    p.room(r, 0.7, 0.28, 1300)
    return p


def wheel_idle() -> Tape:
    r, p = rng("wheel_idle"), Tape(8.0, loop=True)
    p.bed(noise(p.n, r, band(210, 2.0, 10)), 0.025 * drift(p.n, r, 0.4, 0.3))
    p.put(1.4, creak(r, 1.3, 52, 70), 0.20)
    p.put(5.3, creak(r, 0.9, 64, 58), 0.13)
    p.put(6.4, wood(r, 210, 0.1), 0.35)
    p.room(r, 0.7, 0.3, 1000)
    return p


# ---------------------------------------------------------------- bell vat: one cook, one bell, 8 s

BELL = [(131, 3.2, 0.45), (262, 2.4, 1.0), (314, 1.7, 0.55), (393, 1.3, 0.35), (524, 1.2, 0.5), (660, 0.7, 0.18), (786, 0.6, 0.16), (1048, 0.4, 0.08)]


def bell(r: np.random.Generator, seconds: float = 3.0, life: float = 1.0) -> np.ndarray:
    return strike([(hz, d * life, a) for hz, d, a in BELL], r, seconds, 0.004, 0.0015)


def boil(p: Tape, r: np.random.Generator, per_second: float, amount: Callable[[float], float], gain: float = 0.3) -> None:
    for _ in range(int(per_second * p.t[-1])):
        at = r.uniform(0, p.t[-1])
        much = amount(at)
        if r.uniform() < much:
            p.put(at, bubble(r, 190 * 2 ** r.uniform(0, 1.9)), gain * r.lognormal(-0.3, 0.45) * (0.5 + 0.5 * much))


def bell_working() -> Tape:
    r, p = rng("bell_working"), Tape(8.0, loop=True)
    t = p.t
    fire(p, r, np.full(p.n, 0.8), 0.035)
    boil(p, r, 34, lambda a: 0.85 if 0.2 < a < 2.9 else 1.0 if 4.4 < a < 6.1 else 0.35)
    # the weight dances on the pressure
    for k in range(5):
        p.put(0.3 + 0.625 * k, clink(r, 780 + 20 * (k % 2), 0.10), 0.16)
        p.put(0.32 + 0.625 * k, puff(r, 0.3, 1500, 900, 0.03), 0.09)
    for _ in range(26):
        p.put(r.uniform(1.4, 2.95), bubble(r, r.uniform(520, 980)), 0.10)
    p.put(3.0, creak(r, 0.5, 150, 190), 0.06)
    p.put(3.33, clink(r, 430, 0.18), 0.32)
    p.put(3.4, puff(r, 1.6, 1250, 620, 0.35, 1.8), 0.36)
    p.put(3.75, clink(r, 560, 0.15), 0.14)
    p.put(6.2, puff(r, 1.4, 1150, 480, 0.14, 1.8), 0.42)
    p.put(7.4, bell(r), 0.95)
    p.put(7.4, thud(120, 62, 0.3), 0.7)
    p.put(7.9, clink(r, 430, 0.12), 0.24)
    p.room(r, 0.8, 0.3, 1400)
    return p


def bell_start() -> Tape:
    r, p = rng("bell_start"), Tape(4.0 + FADE)
    p.put(0.03, clink(r, 430, 0.14), 0.4)
    p.put(0.4, puff(r, 0.9, 620, 260, 0.06, 2.0), 0.6)
    p.put(0.4, thud(110, 60, 0.35), 0.5)
    fire(p, r, points(p.t, (0, 0), (0.4, 0), (0.9, 1.1), (4.3, 0.8)), 0.05)
    boil(p, r, 34, lambda a: max(0.0, (a - 0.9) / 3.4) ** 1.3)
    p.put(2.9, clink(r, 780, 0.1), 0.12)
    p.put(3.5, clink(r, 800, 0.1), 0.15)
    p.room(r, 0.8, 0.3, 1400)
    return p


def bell_stop() -> Tape:
    r, p = rng("bell_stop"), Tape(4.0 + FADE)
    fire(p, r, points(p.t, (0, 0.8), (1.0, 0.8), (1.7, 0.1), (4.3, 0)), 0.05)
    boil(p, r, 34, lambda a: max(0.0, 1 - a / 3.6) ** 1.6)
    p.put(0.5, puff(r, 2.4, 1100, 380, 0.15, 1.8), 0.42)
    p.put(2.5, bell(r, 1.8, 0.6), 0.32)
    p.put(3.3, clink(r, 700, 0.12), 0.1)
    p.room(r, 0.8, 0.3, 1400)
    return p


def bell_idle() -> Tape:
    r, p = rng("bell_idle"), Tape(7.0, loop=True)
    p.bed(noise(p.n, r, band(240, 1.8, 10)), 0.02 * drift(p.n, r, 0.4, 0.3))
    for at, hz in ((0.9, 520), (3.1, 610), (3.26, 820), (5.6, 480)):
        p.put(at, bubble(r, hz), 0.5)
    p.put(4.7, clink(r, 700, 0.1), 0.12)
    p.room(r, 1.0, 0.5, 1400)
    return p


# ---------------------------------------------------------------- Smelter: two breaths of the fire, one ingot, 6 s

def smelter_working() -> Tape:
    r, p = rng("smelter_working"), Tape(6.0, loop=True)
    t = p.t
    # in quickly, out slowly, never silent
    phase = np.mod(t / 3.0, 1)
    breath = 0.42 + 0.75 * np.where(phase < 0.35, np.sin(np.pi * phase / 0.7), np.cos(np.pi * (phase - 0.35) / 1.3)) ** 2
    fire(p, r, breath, 0.17)
    crackles(p, r, 9, 0.24)
    p.bed(noise(p.n, r, band(540, 1.2, 14)), 0.075 * points(t, (0, 0), (0.3, 0), (0.55, 1), (1.6, 0.8), (1.95, 0), (6, 0)) * drift(p.n, r, 9, 0.4))
    for _ in range(9):
        p.put(r.uniform(0.4, 1.7), bubble(r, r.uniform(170, 300)), 0.28)
    for a, b in ((2.2, 2.95), (3.45, 4.4)):
        p.bed(noise(p.n, r, band(260, 1.2, 14)), 0.09 * np.clip(np.sin(np.pi * np.clip((t - a) / (b - a), 0, 1)), 0, 1))
        p.put(b, iron(r, 0.6, 0.25, 0.4), 0.22)
    p.put(2.97, puff(r, 0.7, 1500, 700, 0.03), 0.30)
    p.put(3.2, iron(r, 0.62, 0.4, 0.6), 0.75)
    p.put(3.2, thud(150, 78, 0.25), 0.7)
    for k in range(4):
        p.put(3.42 + 0.08 * k, tooth(r, r.uniform(650, 850), 0.05), 0.14)
    p.room(r, 0.6, 0.3, 1200)
    return p


def smelter_start() -> Tape:
    r, p = rng("smelter_start"), Tape(3.0 + FADE)
    p.put(0.02, iron(r, 0.8, 0.3, 0.5), 0.45)
    for k in range(3):
        p.put(0.25 + 0.09 * k, tooth(r, 900, 0.03), 0.3)
    p.put(0.55, puff(r, 1.3, 760, 240, 0.09, 2.2), 0.55)
    p.put(0.55, thud(105, 54, 0.5), 0.6)
    fire(p, r, points(p.t, (0, 0), (0.5, 0), (0.95, 1.2), (1.9, 0.7), (3.3, 0.8)), 0.24)
    crackles(p, r, 14, 0.22, lambda a: min(1.0, a / 1.5))
    p.room(r, 0.6, 0.3, 1200)
    return p


def smelter_stop() -> Tape:
    r, p = rng("smelter_stop"), Tape(3.5)
    fire(p, r, points(p.t, (0, 0.6), (0.4, 0.95), (2.0, 0.12), (3.5, 0)), 0.18)
    crackles(p, r, 12, 0.22, lambda a: max(0.15, 1 - a / 3))
    p.put(0.9, puff(r, 1.8, 620, 230, 0.3, 1.8), 0.45)
    for at in (2.0, 2.35, 2.95):
        p.put(at, clink(r, r.uniform(760, 960), 0.12), 0.22)
    p.room(r, 0.6, 0.3, 1200)
    return p


def smelter_idle() -> Tape:
    r, p = rng("smelter_idle"), Tape(7.0, loop=True)
    # the draught in a cold chimney
    p.bed(noise(p.n, r, band(190, 1.4, 12)), 0.07 * drift(p.n, r, 0.5, 0.45))
    p.bed(noise(p.n, r, band(392, 0.25, 30)), 0.018 * drift(p.n, r, 0.6, 0.7))
    p.put(2.3, clink(r, 880, 0.1), 0.10)
    p.put(5.5, tooth(r, 420, 0.06), 0.25)
    p.room(r, 1.0, 0.4, 900)
    return p


# ---------------------------------------------------------------- Assembler: two steps of the beam, one gear, 5 s

STEP = 2.5


def chuff(r: np.random.Generator, bright: float = 1.0) -> np.ndarray:
    return puff(r, 0.3, 760 * bright, 330, 0.018, 1.8)


def servo(seconds: float, r: np.random.Generator) -> np.ndarray:
    """The beam in motion: a geared hum that rises, holds and comes down with the arm."""
    t = times(seconds)
    speed = np.sin(np.pi * t / seconds) ** 0.8
    out = reed(t, 98 + 98 * speed, 1.4, 8) * speed * 0.55
    turns = np.cumsum(speed) / RATE * 17
    for k in range(1, int(turns[-1]) + 1):
        i = int(np.searchsorted(turns, k))
        knock = tooth(r, 460, 0.04)[: len(t) - i]
        out[i: i + len(knock)] += knock * 0.45 * speed[i]
    return out


def assembler_working() -> Tape:
    r, p = rng("assembler_working"), Tape(2 * STEP, loop=True)
    p.bed(noise(p.n, r, [(20, -30), (60, -2), (120, 0), (300, -8), (1200, -36)]), 0.035)
    for k in range(8):
        p.put(k * 0.625, chuff(r, 1.0 if k % 2 else 0.86), 0.24 if k % 2 else 0.31)
    for at in (0.0, STEP):
        p.put(at + 0.02, servo(1.2, r), 0.42)
        p.put(at + 1.24, wood(r, 260, 0.1), 0.40)
    p.put(1.77, clink(r, 610, 0.2), 0.32)
    # two blows of the tilt hammer on hot iron
    for at, gain in ((1.31, 0.8), (1.96, 0.62)):
        p.put(at, iron(r, 0.62, 0.3, 0.5), gain * 0.8)
        p.put(at, wood(r, 180, 0.16), gain * 0.7)
    for k in range(5):
        p.put(2.05 + 0.13 * k, bubble(r, r.uniform(210, 380)), 0.17)
    p.put(2.39, wood(r, 170, 0.12), 0.30)
    p.put(2.80, puff(r, 0.25, 1300, 800, 0.015), 0.18)
    p.put(3.5, clink(r, 500, 0.3), 0.42)
    # the stamp
    p.put(4.86, thud(135, 58, 0.42), 1.35)
    p.put(4.86, iron(r, 0.85, 0.4, 0.8), 0.95)
    p.put(4.86, puff(r, 0.08, 1500, 600, 0.002, 2.0), 0.32)
    p.room(r, 0.5, 0.25, 1500)
    return p


def _engine(p: Tape, r: np.random.Generator, speed: np.ndarray) -> None:
    turns = np.cumsum(speed) / RATE / 0.625
    p.bed(noise(p.n, r, [(20, -30), (60, -2), (120, 0), (300, -8), (1200, -36)]), 0.045 * speed)
    for k in range(int(turns[-1]) + 1):
        i = int(np.searchsorted(turns, k + 1e-6))
        if i < p.n:
            p.put(i / RATE, chuff(r, 0.86 if k % 2 == 0 else 1.0), 0.45)
            p.put(i / RATE + 0.05, tooth(r, 430, 0.05), 0.22)


def assembler_start() -> Tape:
    r, p = rng("assembler_start"), Tape(STEP + FADE)
    p.put(0.02, clink(r, 420, 0.15), 0.4)
    p.put(0.1, puff(r, 0.9, 1250, 600, 0.08), 0.42)
    _engine(p, r, points(p.t, (0, 0.1), (0.3, 0.35), (STEP, 1), (STEP + FADE, 1)))
    p.put(1.3, servo(1.2, r), 0.35)
    p.room(r, 0.5, 0.25, 1500)
    return p


def assembler_stop() -> Tape:
    r, p = rng("assembler_stop"), Tape(3.0)
    _engine(p, r, points(p.t, (0, 1), (1.9, 0.12), (2.0, 0), (3.0, 0)))
    p.put(0.1, servo(0.9, r), 0.3)
    p.put(1.0, wood(r, 240, 0.12), 0.45)
    p.put(1.75, puff(r, 1.1, 1300, 420, 0.06), 0.45)
    p.put(2.25, clink(r, 420, 0.15), 0.25)
    p.room(r, 0.5, 0.25, 1500)
    return p


def assembler_idle() -> Tape:
    r, p = rng("assembler_idle"), Tape(6.0, loop=True)
    p.bed(noise(p.n, r, band(230, 1.6, 10)), 0.02 * drift(p.n, r, 0.5, 0.3))
    for at in (0.8, 2.9, 4.6):
        p.put(at, puff(r, 0.5, 900, 520, 0.05), 0.10)
    for at in (1.9, 5.2):
        p.put(at, tooth(r, 560, 0.07), 0.30)
    p.room(r, 0.7, 0.35, 1100)
    return p


SOUNDS = {f"machine/{name}": recipe for name, recipe in {
    "great_wheel_idle": (wheel_idle, -40), "great_wheel_working": (wheel_working, -21), "great_wheel_start": (wheel_start, -20), "great_wheel_stop": (wheel_stop, -22),
    "bell_vat_idle": (bell_idle, -40), "bell_vat_working": (bell_working, -22), "bell_vat_start": (bell_start, -21), "bell_vat_stop": (bell_stop, -23),
    "smelter_idle": (smelter_idle, -40), "smelter_working": (smelter_working, -22), "smelter_start": (smelter_start, -21), "smelter_stop": (smelter_stop, -23),
    "assembler_idle": (assembler_idle, -40), "assembler_working": (assembler_working, -21), "assembler_start": (assembler_start, -22), "assembler_stop": (assembler_stop, -23),
}.items()}
